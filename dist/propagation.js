const graph = document.querySelector('.graph');
const viewport = document.querySelector('.graph-viewport');
const zoomOut = document.querySelector('.zoom-out');
const zoomIn = document.querySelector('.zoom-in');
const zoomReset = document.querySelector('.zoom-reset');
const undoLink = document.querySelector('.undo-link');
const linkStatus = document.querySelector('.link-status');
const canvas = graph.querySelector('canvas');
const ctx = canvas.getContext('2d');
const wireColor = '#35332e';
const wireWidth = () => width <= 620 ? 5 : 8;
const nodeLayer = graph.querySelector('.graph-nodes');
const record = document.querySelector('.record');
const close = record.querySelector('button');
const recordFields = record.querySelector('.record-fields');
const usageNotes = new Map();
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const frameLayout = [
  { x: .25, y: .17, parents: [] },
  { x: .72, y: .16, parents: [] },
  { x: .16, y: .40, tall: true, parents: [0] },
  { x: .44, y: .36, parents: [0] },
  { x: .79, y: .39, tall: true, parents: [1] },
  { x: .27, y: .62, parents: [2, 3] },
  { x: .69, y: .64, parents: [4, 5] },
  { x: .47, y: .86, parents: [3, 5, 6] },
];

function blankFrame(layout, index) {
  return {
    ...layout,
    title: '画框 ' + String(index + 1).padStart(2, '0'),
  };
}

const nodes = frameLayout.map(blankFrame);

let timer;
let selected;
let drag;
let ignoreClick;
const placements = new Map();
const addedLinks = [];
let zoom = 1;
let hintPort;
let linkStart;
let linkPointer;
let portDrag;
let skipPortClick;
function createNode(node, index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.node = index;
  button.className = node.tall ? 'graph-node tall' : 'graph-node';
  button.classList.toggle("is-empty", !node.image && !node.note);
  button.setAttribute("aria-label", node.title);
  button.setAttribute('aria-controls', 'record');
  button.setAttribute('aria-expanded', 'false');
  const image = document.createElement(node.image ? 'img' : 'span');
  image.className = 'node-image';
  image.setAttribute('aria-hidden', 'true');
  if (node.image) {
    image.classList.add('node-import');
    preparePhoto(button, image, node.image);
  } else if (node.note) {
    image.classList.add('node-note');
    image.textContent = node.effect || node.title;
  }
  button.append(image);
  button.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch' || drag || linkStart) return;
    clearTimeout(timer);
    timer = setTimeout(() => showRecord(index), 800);
  });
  button.addEventListener('pointerleave', () => clearTimeout(timer));
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    clearTimeout(timer);
    ignoreClick = undefined;
    const point = graphPoint(event);
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      offsetX: point.x - button.offsetLeft,
      offsetY: point.y - button.offsetTop,
      tilt: placements.get(index)?.[2] ?? 0, rotate: event.shiftKey, moved: false,
    };
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      dismissRecord();
      button.classList.add('is-dragging');
    }
    const point = graphPoint(event);
    if (drag.rotate) {
      moveNode(index, button.offsetLeft, button.offsetTop, clamp(drag.tilt + dx / 3, -35, 35));
    } else {
      moveNode(index, point.x - drag.offsetX, point.y - drag.offsetY, drag.tilt);
    }
  });
  for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(eventName, event => {
      if (drag?.id !== event.pointerId) return;
      if (drag.moved) ignoreClick = index;
      drag = undefined;
      button.classList.remove('is-dragging');
    });
  }
  button.addEventListener('click', event => {
    if (event.detail && ignoreClick === index) return;
    if (linkStart) finishLink(ports[index][0]);
    else showRecord(index);
  });
  button.addEventListener('keydown', event => {
    const delta = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[event.key];
    if (!delta) return;
    event.preventDefault();
    const tilt = placements.get(index)?.[2] ?? 0;
    moveNode(index, button.offsetLeft + delta[0], button.offsetTop + delta[1], tilt);
  });
  nodeLayer.append(button);
  return button;
}

const buttons = nodes.map(createNode);
const ports = nodes.map((node, index) => [-1, 1].map(side => createPort(node, index, side)));

function showRecord(index) {
  clearTimeout(timer);
  if (buttons[index].classList.contains('is-empty')) return;
  if (selected !== undefined) buttons[selected].setAttribute('aria-expanded', 'false');
  selected = index;
  buttons[index].setAttribute('aria-expanded', 'true');
  const values = usageNotes.get(index) ?? nodes[index];
  for (const key of ['user', 'time', 'effect']) {
    recordFields.elements[key].value = values[key] ?? '';
  }
  record.hidden = false;
  photoAdjustments.showHistory(buttons[index]);
  positionRecord();
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function moveNode(index, x, y, tilt) {
  const button = buttons[index];
  const angle = Math.abs(tilt) * Math.PI / 180;
  const halfWidth = (button.offsetWidth * Math.cos(angle) + button.offsetHeight * Math.sin(angle)) / 2 + 6;
  const halfHeight = (button.offsetHeight * Math.cos(angle) + button.offsetWidth * Math.sin(angle)) / 2 + 24;
  x = clamp(x, halfWidth, width - halfWidth);
  y = clamp(y, halfHeight, height - halfHeight);
  placements.set(index, [x / width, y / baseHeight, tilt]);
  paint(performance.now());
}

function positionRecord() {
  if (selected === undefined || record.hidden) return;
  const bounds = buttons[selected].getBoundingClientRect();
  const padding = 12;
  const gap = 9;
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = document.documentElement.clientHeight;
  const above = Math.max(0, bounds.top - gap - padding);
  const below = Math.max(0, viewportHeight - bounds.bottom - gap - padding);
  const useAbove = above >= 100 || above >= below;
  record.style.maxHeight = Math.min(viewportHeight * .65, useAbove ? above : below) + 'px';
  const left = (bounds.left + bounds.right - record.offsetWidth) / 2;
  record.style.left = clamp(left, padding, viewportWidth - record.offsetWidth - padding) + 'px';
  record.style.top = (useAbove ? bounds.top - gap - record.offsetHeight : bounds.bottom + gap) + 'px';
}

function dismissRecord() {
  clearTimeout(timer);
  if (selected === undefined) return;
  if (record.contains(document.activeElement)) buttons[selected].focus({ preventScroll: true });
  buttons[selected].setAttribute('aria-expanded', 'false');
  selected = undefined;
  record.hidden = true;
}
close.addEventListener('click', dismissRecord);
recordFields.addEventListener('submit', event => event.preventDefault());
recordFields.addEventListener('input', () => {
  if (selected === undefined) return;
  usageNotes.set(selected, Object.fromEntries(['user', 'time', 'effect'].map(key => [key, recordFields.elements[key].value])));
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  cancelLink();
  dismissRecord();
});

const start = performance.now();
let height;
let width;
let baseHeight;
let sections = 2;
let canvasHeight;
let pixelScale;
const mobile = [[.22,.14],[.76,.15],[.17,.37],[.49,.31],[.81,.40],[.29,.58],[.73,.65],[.47,.85]];

function paint(now) {
  const points = nodes.map((node, index) => {
    const [x, y, tilt = 0] = placements.get(index) ?? (width <= 620 && mobile[index] ? mobile[index] : [node.x, node.y]);
    const progress = reduceMotion.matches || node.userAdded ? 1 : Math.min(1, Math.max(0, (now - start - index * 100) / 900));
    const depth = 1 - (1 - progress) ** 3;
    const point = { x: x * width, y: (y * baseHeight + 100) * depth - 100, tilt, visible: false };
    const button = buttons[index];
    button.style.left = point.x + 'px';
    button.style.top = point.y + 'px';
    button.style.setProperty('--tilt', tilt + 'deg');
    point.visible = point.y > 12 && !button.classList.contains('is-empty');
    button.style.visibility = point.visible ? 'visible' : 'hidden';
    return point;
  });

  if (ctx) {
    const origin = viewport.scrollTop / zoom;
    canvas.style.top = origin + "px";
    ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, -origin * pixelScale);
    ctx.clearRect(0, origin, width, canvasHeight);
    ctx.lineCap = 'round';
    points.forEach((point, index) => {
      if (!point.visible) return;
      ctx.strokeStyle = wireColor;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      const sectionTop = Math.floor(Math.max(0, point.y) / baseHeight) * baseHeight;
      ctx.moveTo(point.x, sectionTop);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
      for (const parent of nodes[index].parents) {
        const a = points[parent];
        if (!a.visible) continue;
        const dy = (point.y - a.y) * .68;
        ctx.lineWidth = wireWidth();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.bezierCurveTo(a.x, a.y + dy, point.x, point.y - dy, point.x, point.y);
        ctx.stroke();
      }

      ctx.strokeStyle = '#4a46407f';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(point.x + 7, point.y);
      ctx.bezierCurveTo(point.x + 32, point.y + 65, point.x - 14, point.y + 122, point.x + 10, point.y + 175);
      ctx.bezierCurveTo(point.x + 15, point.y + 190, point.x + 10, point.y + 203, point.x + 10, point.y + 225);
      ctx.lineTo(point.x + 10, height);
      ctx.stroke();
    });
  }
  paintPorts(points);
  positionRecord();
}

function resize() {
  width = viewport.clientWidth;
  graph.style.width = width + "px";
  baseHeight = Math.max(width <= 620 ? 760 : 670, viewport.clientHeight);
  sizeGraph();
  canvasHeight = Math.ceil(viewport.clientHeight / zoom) + 2;
  pixelScale = Math.min((devicePixelRatio || 1) * Math.max(1, zoom), 2);
  canvas.width = Math.round(width * pixelScale);
  canvas.height = Math.round(canvasHeight * pixelScale);
  canvas.style.height = canvasHeight + "px";
  paint(performance.now());
}

function sizeGraph() {
  height = Math.max(sections * baseHeight, Math.ceil(viewport.clientHeight / zoom) + baseHeight);
  graph.style.height = height + 'px';
}

let scrollFrame;
function onGraphScroll() {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(now => {
    scrollFrame = undefined;
    if (viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 320) {
      sections = Math.ceil(height / baseHeight) + 1;
      sizeGraph();
    }
    paint(now);
  });
}

function animate(now) {
  paint(now);
  if (!reduceMotion.matches && now - start < 900 + (nodes.length - 1) * 100) requestAnimationFrame(animate);
}
window.addEventListener('scroll', positionRecord, { passive: true, capture: true });
window.addEventListener('resize', positionRecord);
zoomOut.addEventListener("click", () => setZoom(zoom - .1));
zoomIn.addEventListener("click", () => setZoom(zoom + .1));
zoomReset.addEventListener("click", () => setZoom(1));
undoLink.addEventListener("click", () => {
  addedLinks.pop();
  undoLink.disabled = !addedLinks.length;
  linkStatus.textContent = "已撤销上一次新增连线。";
  if (selected !== undefined) showRecord(selected);
  paint(performance.now());
});
graph.addEventListener("pointermove", event => {
  if (!linkStart) return;
  linkPointer = graphPoint(event);
  paint(performance.now());
});
resize();
new ResizeObserver(resize).observe(viewport);
new ResizeObserver(positionRecord).observe(record);
viewport.addEventListener("scroll", onGraphScroll, { passive: true });
requestAnimationFrame(animate);


function graphPoint(event) {
  const bounds = graph.getBoundingClientRect();
  return { x: (event.clientX - bounds.left) / zoom, y: (event.clientY - bounds.top) / zoom };
}

function setZoom(next) {
  const anchor = (viewport.scrollTop + viewport.clientHeight / 2) / zoom;
  zoom = clamp(Math.round(next * 10) / 10, .5, 1.5);
  graph.style.zoom = zoom;
  zoomReset.textContent = Math.round(zoom * 100) + '%';
  zoomOut.disabled = zoom <= .5;
  zoomIn.disabled = zoom >= 1.5;
  resize();
  viewport.scrollTop = Math.max(0, anchor * zoom - viewport.clientHeight / 2);
  paint(performance.now());
}

function beginLink(port) {
  dismissRecord();
  linkStart = port;
  linkStatus.textContent = '请选择另一张照片来连接。';
  paint(performance.now());
}

function cancelLink() {
  if (!linkStart && !hintPort) return;
  linkStart = undefined;
  hintPort = undefined;
  linkPointer = undefined;
  linkStatus.textContent = '';
  paint(performance.now());
}

function finishLink(port) {
  if (port.index === linkStart.index) {
    linkStatus.textContent = '请选择另一张照片。';
    return;
  }
  const from = linkStart.index;
  const to = port.index;
  if (nodes[to].parents.includes(from) || nodes[from].parents.includes(to) ||
      addedLinks.some(([a, b]) => (a.index === from && b.index === to) || (a.index === to && b.index === from))) {
    cancelLink();
    linkStatus.textContent = '两张照片已有连线。';
    return;
  }
  addedLinks.push([linkStart, port]);
  cancelLink();
  linkStatus.textContent = nodes[from].title + ' 与 ' + nodes[to].title + ' 已连接。';
  undoLink.disabled = false;
}

function selectPort(port) {
  if (linkStart) finishLink(port);
  else beginLink(port);
}

function createPort(node, index, side) {
  const button = document.createElement('button');
  const port = { button, index, side };
  button.type = 'button';
  button.className = 'graph-port';
  button.dataset.node = index;
  button.dataset.side = side;
  labelPort(port, node.title);
  button.addEventListener('pointerenter', () => {
    hintPort = port;
    clearTimeout(timer);
    paint(performance.now());
  });
  button.addEventListener('pointerleave', () => {
    if (hintPort !== port) return;
    hintPort = undefined;
    paint(performance.now());
  });
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag || portDrag) return;
    skipPortClick = false;
    portDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove', event => {
    if (portDrag?.id !== event.pointerId) return;
    if (!portDrag.moved && Math.hypot(event.clientX - portDrag.x, event.clientY - portDrag.y) < 5) return;
    if (!portDrag.moved) {
      portDrag.moved = true;
      linkPointer = graphPoint(event);
      beginLink(port);
    }
  });
  button.addEventListener('pointerup', event => {
    if (portDrag?.id !== event.pointerId) return;
    const { moved } = portDrag;
    portDrag = undefined;
    if (!moved) return;
    skipPortClick = true;
    if (!linkStart) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-node]');
    if (target && Number(target.dataset.node) !== index) {
      finishLink(ports[Number(target.dataset.node)][target.dataset.side === '-1' ? 0 : 1]);
    } else {
      linkStatus.textContent = '点另一张照片或连接点完成连线，Esc 取消。';
    }
  });
  for (const eventName of ['lostpointercapture', 'pointercancel']) {
    button.addEventListener(eventName, event => {
      if (portDrag?.id !== event.pointerId) return;
      if (portDrag.moved) cancelLink();
      portDrag = undefined;
    });
  }
  button.addEventListener('click', event => {
    if (event.detail && skipPortClick) return;
    selectPort(port);
  });
  nodeLayer.append(button);
  return port;
}

function portPosition(port, points) {
  const { x, y, tilt } = points[port.index];
  const node = buttons[port.index];
  const angle = tilt * Math.PI / 180;
  const dx = node.offsetWidth * port.side * .13;
  const dy = node.offsetHeight / 2 + 10;
  return {
    x: x + dx * Math.cos(angle) - dy * Math.sin(angle),
    y: y + dx * Math.sin(angle) + dy * Math.cos(angle),
  };
}

function drawLink(from, to) {
  const bend = Math.max(18, Math.min(100, Math.hypot(to.x - from.x, to.y - from.y) * .35));
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.bezierCurveTo(from.x, from.y + bend, to.x, to.y + bend, to.x, to.y);
  ctx.stroke();
}

function paintPorts(points) {
  for (const pair of ports) {
    for (const port of pair) {
      const { x, y } = portPosition(port, points);
      port.button.style.left = x + 'px';
      port.button.style.top = y + 'px';
      port.button.style.visibility = points[port.index].visible ? 'visible' : 'hidden';
      port.button.classList.toggle('is-link-start', port === linkStart);
    }
  }
  if (!ctx) return;
  ctx.strokeStyle = wireColor;
  ctx.lineWidth = wireWidth();
  for (const [from, to] of addedLinks) {
    if (points[from.index].visible && points[to.index].visible) drawLink(portPosition(from, points), portPosition(to, points));
  }

  const preview = linkStart ?? hintPort;
  if (!preview) return;
  const from = portPosition(preview, points);
  const to = linkStart && linkPointer ? linkPointer : { x: from.x + preview.side * 28, y: from.y + 24 };
  ctx.strokeStyle = '#35332e77';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  drawLink(from, to);
  ctx.setLineDash([]);
}

const editor = document.querySelector('.node-editor');
const editorForm = editor.querySelector('form');
const editorError = editor.querySelector('.node-error');
const submitNode = editorForm.querySelector('[type="submit"]');

document.querySelector('.add-node').addEventListener('click', () => {
  cancelLink();
  dismissRecord();
  editor.showModal();
});
editor.querySelector('.node-cancel').addEventListener('click', () => editor.close());

editorForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitNode.disabled) return;
  const data = new FormData(editorForm);
  const title = data.get('title').trim();
  if (!title) {
    editorError.textContent = '请输入名称。';
    return;
  }
  const photo = data.get('photo');
  let image;
  submitNode.disabled = true;
  editorError.textContent = '';
  if (photo.size) {
    image = URL.createObjectURL(photo);
    const check = new Image();
    check.src = image;
    try {
      await check.decode();
    } catch {
      URL.revokeObjectURL(image);
      submitNode.disabled = false;
      editorError.textContent = '无法读取此照片，请选择其他图片。';
      return;
    }
  }
  if (!editor.open) {
    if (image) URL.revokeObjectURL(image);
    submitNode.disabled = false;
    return;
  }

  const index = nodes.length;
  const node = {
    title, image, note: !image, userAdded: true, parents: [],
    user: data.get('user').trim(),
    time: data.get('time').trim(),
    effect: data.get('note').trim(),
  };
  const columns = width <= 620 ? [.27, .73] : [.22, .5, .78];
  const y = (viewport.scrollTop + viewport.clientHeight * .55) / zoom;
  const x = columns[(index - mobile.length) % columns.length] * width;
  nodes.push(node);
  buttons.push(createNode(node, index));
  ports.push([-1, 1].map(side => createPort(node, index, side)));
  moveNode(index, x, y, 0);
  editorForm.reset();
  submitNode.disabled = false;
  editor.close();
  buttons[index].focus({ preventScroll: true });
});

function labelPort(port, title) {
  port.button.setAttribute('aria-label', title + (port.side < 0 ? '左下连接点' : '右下连接点'));
}

const frameSlots = frameLayout.map((_, index) => index);
const archiveSlots = new Map();
let readingArchive = false;

function readArchivePhotos() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('library-wheel');
    request.onupgradeneeded = () => request.transaction.abort();
    request.onerror = () => {
      if (request.error?.name === 'AbortError') resolve([]);
      else reject(request.error);
    };
    request.onsuccess = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('photos')) {
        db.close();
        resolve([]);
        return;
      }
      const hasDetails = db.objectStoreNames.contains('details');
      const transaction = db.transaction(hasDetails ? ['photos', 'details'] : ['photos']);
      const photos = transaction.objectStore('photos');
      const keys = photos.getAllKeys();
      const files = photos.getAll();
      const details = hasDetails ? transaction.objectStore('details') : null;
      const detailKeys = details?.getAllKeys();
      const detailValues = details?.getAll();
      transaction.onabort = () => {
        db.close();
        reject(transaction.error);
      };
      transaction.oncomplete = () => {
        db.close();
        const byKey = new Map(detailKeys?.result.map((key, index) => [key, detailValues.result[index]]));
        resolve(keys.result.flatMap((key, index) => {
          const file = files.result[index];
          if (file instanceof Blob) return [{ key, file, details: byKey.get(key) }];
          if (!file?.webUrl) return [];
          const url = URL.parse(file.webUrl);
          if (!url || !['https:', 'http:'].includes(url.protocol) || !/\.(avif|gif|jpe?g|png|webp|svg|bmp|ico)$/i.test(url.pathname)) return [];
          return [{ key, url: url.href, name: file.name, details: byKey.get(key) }];
        }));
      };
    };
  });
}

function extendFrames() {
  const index = nodes.length;
  const extra = frameSlots.length - frameLayout.length;
  const y = 1.22 + Math.floor(extra / 3) * .34;
  const frame = blankFrame({ x: [.22, .50, .78][extra % 3], y, parents: [], userAdded: true }, index);
  nodes.push(frame);
  buttons.push(createNode(frame, index));
  ports.push([-1, 1].map(side => createPort(frame, index, side)));
  frameSlots.push(index);
  sections = Math.max(sections, Math.ceil(y + .5));
  sizeGraph();
  return index;
}

function preparePhoto(button, image, src, photoId) {
  image.alt = '';
  image.draggable = false;
  image.referrerPolicy = 'no-referrer';
  function fit() {
    if (button.querySelector('.node-image') !== image || !image.naturalHeight) return;
    button.style.setProperty('--photo-ratio', image.naturalWidth / image.naturalHeight);
    button.classList.add('has-photo');
    button.classList.remove('is-empty');
    photoAdjustments.attach(button, image, photoId);
    paint(performance.now());
  }
  image.addEventListener('load', fit, { once: true });
  image.addEventListener('error', () => {
    if (button.querySelector('.node-image') !== image) return;
    button.classList.add('is-empty');
    if (selected === Number(button.dataset.node)) dismissRecord();
    paint(performance.now());
  }, { once: true });
  image.src = src;
}
function updateArchiveFrame(index, entry) {
  const old = nodes[index];
  const button = buttons[index];
  const { x, y, tall, parents, userAdded } = old;
  const node = blankFrame({ x, y, tall, parents, userAdded }, index);
  if (entry) {
    const details = entry.details;
    node.image = entry.file ? URL.createObjectURL(entry.file) : entry.url;
    node.title = details?.title || entry.name || entry.file?.name || node.title;
  }
  const image = document.createElement(entry ? 'img' : 'span');
  image.className = entry ? 'node-image node-import' : 'node-image';
  image.setAttribute('aria-hidden', 'true');
  button.querySelector('.node-image').replaceWith(image);
  if (entry) {
    const identity = entry.file
      ? [entry.key, entry.file.name, entry.file.lastModified, entry.file.size]
      : [entry.key, entry.url];
    preparePhoto(button, image, node.image, JSON.stringify(identity));
  } else {
    photoAdjustments.detach(button);
    button.classList.add('is-empty');
  }
  button.setAttribute('aria-label', node.title);
  for (const port of ports[index]) labelPort(port, node.title);
  nodes[index] = node;
  if (old.image?.startsWith('blob:')) URL.revokeObjectURL(old.image);
}

async function syncArchive() {
  if (readingArchive) return;
  readingArchive = true;
  try {
    const entries = await readArchivePhotos();
    const present = new Set(entries.map(entry => entry.key));
    for (const [key, slot] of archiveSlots) {
      if (present.has(key)) continue;
      archiveSlots.delete(key);
      usageNotes.delete(slot);
      if (selected === slot) dismissRecord();
      if (linkStart?.index === slot || hintPort?.index === slot) cancelLink();
      for (let index = addedLinks.length - 1; index >= 0; index--) {
        if (addedLinks[index].some(port => port.index === slot)) addedLinks.splice(index, 1);
      }
      undoLink.disabled = !addedLinks.length;
      updateArchiveFrame(slot, null);
    }

    const used = new Set(archiveSlots.values());
    for (const entry of entries) {
      let slot = archiveSlots.get(entry.key);
      if (slot === undefined) {
        const available = frameSlots.filter(index => !used.has(index));
        if (available.length) {
          const key = Number(entry.key) + 37;
          const hash = Math.imul(key ^ (key >>> 16), 0x45d9f3b);
          slot = available[(hash >>> 0) % available.length];
        } else {
          slot = extendFrames();
        }
        archiveSlots.set(entry.key, slot);
        used.add(slot);
      }
      updateArchiveFrame(slot, entry);
    }
    if (selected !== undefined) showRecord(selected);
    paint(performance.now());
  } catch (error) {
    console.warn('Unable to load archive photos', error);
  } finally {
    readingArchive = false;
  }
}

window.addEventListener('pageshow', syncArchive);
window.addEventListener('focus', syncArchive);
syncArchive();
