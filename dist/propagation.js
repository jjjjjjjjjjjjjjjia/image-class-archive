const graph = document.querySelector('.graph');
const canvas = graph.querySelector('canvas');
const ctx = canvas.getContext('2d');
const nodeLayer = graph.querySelector('.graph-nodes');
const record = document.querySelector('.record');
const close = record.querySelector('button');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const nodes = [
  { title: '住宅原片', x: .25, y: .17, crop: 'left 37%', type: '原始记录', time: '拍摄时', use: '用整幅画面记录楼栋、窗格和住宅之间的距离。', next: '衍生出社交转发与窗格裁切两个版本。', parents: [] },
  { title: '拱廊原片', x: .72, y: .16, crop: 'right 32%', tint: '#6e8e9a96', type: '原始记录', time: '另一处地点的同批采集', use: '保留柱廊、入口与通行空间的关系。', next: '进入建筑专题，也为后续对照提供素材。', parents: [] },
  { title: '社交转发', x: .16, y: .40, crop: '6% 52%', tall: true, zoom: '270%', tint: '#74864c91', type: '转载', time: '原片发布后', use: '转发者在居住密度讨论中引用原片，并加上自己的图注。', next: '图注改变了观看重点，后来成为居住议题的配图。', parents: [0] },
  { title: '窗格局部', x: .44, y: .36, crop: '12% 30%', zoom: '305%', tint: '#b879407e', type: '裁切', time: '第一轮再编辑时', use: '将重复窗格放大，突出建筑外观的秩序。', next: '作为局部图加入居住议题与最终传播对照。', parents: [0] },
  { title: '建筑专题', x: .79, y: .39, crop: 'right 62%', tall: true, zoom: '255%', tint: '#618ab196', type: '编辑选图', time: '专题整理时', use: '编辑选用拱廊作为「公共入口」一节的题图。', next: '用于和住宅图像比较不同空间的通行方式。', parents: [1] },
  { title: '居住议题', x: .27, y: .62, crop: 'left 75%', zoom: '220%', tint: '#9d6f8e8a', type: '语境转换', time: '形成主题讨论后', use: '把转发图注与窗格局部并排，呈现同一画面被赋予的两种意义。', next: '并入传播对照，保留图像的来路。', parents: [2, 3] },
  { title: '空间准入', x: .69, y: .64, crop: '96% 45%', zoom: '295%', tint: '#a6975280', type: '并置解读', time: '专题与讨论交汇时', use: '对照拱廊入口与居住空间，提出「谁可以进入」的问题。', next: '作为传播对照中的一个观察角度。', parents: [4, 5] },
  { title: '传播对照', x: .47, y: .86, crop: 'center 47%', zoom: '105%', tint: '#82788662', type: '归档对照', time: '阶段性归档时', use: '将裁切、转发与专题再利用放回原始影像链，便于检索每次变化。', next: '可继续追踪新的转载、编辑和使用场景。', parents: [3, 5, 6] },
];

let timer;
let selected;
let drag;
let ignoreClick;
const placements = new Map();
const buttons = nodes.map((node, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = node.tall ? 'graph-node tall' : 'graph-node';
  button.setAttribute('aria-controls', 'record');
  button.setAttribute('aria-expanded', 'false');
  const image = document.createElement('span');
  image.className = 'node-image';
  image.setAttribute('aria-hidden', 'true');
  image.style.setProperty('--crop', node.crop);
  if (node.zoom) image.style.setProperty('--zoom', node.zoom);
  if (node.tint) image.style.setProperty('--tint', node.tint);
  const label = document.createElement('span');
  label.className = 'node-label';
  label.textContent = node.title;
  button.append(image, label);
  button.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch' || drag) return;
    clearTimeout(timer);
    timer = setTimeout(() => showRecord(index), 800);
  });
  button.addEventListener('pointerleave', () => clearTimeout(timer));
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    clearTimeout(timer);
    ignoreClick = undefined;
    const bounds = graph.getBoundingClientRect();
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      offsetX: event.clientX - bounds.left - button.offsetLeft,
      offsetY: event.clientY - bounds.top - button.offsetTop,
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
    const bounds = graph.getBoundingClientRect();
    if (drag.rotate) {
      moveNode(index, button.offsetLeft, button.offsetTop, clamp(drag.tilt + dx / 3, -35, 35));
    } else {
      moveNode(index, event.clientX - bounds.left - drag.offsetX, event.clientY - bounds.top - drag.offsetY, drag.tilt);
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
    showRecord(index);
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
});

function showRecord(index) {
  clearTimeout(timer);
  if (selected !== undefined) buttons[selected].setAttribute('aria-expanded', 'false');
  selected = index;
  const node = nodes[index];
  buttons[index].setAttribute('aria-expanded', 'true');
  record.querySelector('h2').textContent = node.title;
  record.querySelector('.record-type').textContent = node.type;
  record.querySelector('.record-from').textContent = node.parents.map(parent => nodes[parent].title).join('、') || '原始影像采集';
  record.querySelector('.record-time').textContent = node.time;
  record.querySelector('.record-use').textContent = node.use;
  record.querySelector('.record-next').textContent = node.next;
  record.hidden = false;
  positionRecord();
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function moveNode(index, x, y, tilt) {
  const button = buttons[index];
  const angle = Math.abs(tilt) * Math.PI / 180;
  const halfWidth = (button.offsetWidth * Math.cos(angle) + button.offsetHeight * Math.sin(angle)) / 2 + 6;
  const halfHeight = (button.offsetHeight * Math.cos(angle) + button.offsetWidth * Math.sin(angle)) / 2 + 6;
  x = clamp(x, halfWidth, width - halfWidth);
  y = clamp(y, halfHeight, height - halfHeight);
  placements.set(index, [x / width, y / height, tilt]);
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
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') dismissRecord();
});

const start = performance.now();
let height;
let width;
const mobile = [[.22,.14],[.76,.15],[.17,.37],[.49,.31],[.81,.40],[.29,.58],[.73,.65],[.47,.85]];

function paint(now) {
  const points = nodes.map((node, index) => {
    const [x, y, tilt = 0] = placements.get(index) ?? (width <= 620 ? mobile[index] : [node.x, node.y]);
    const progress = reduceMotion.matches ? 1 : Math.min(1, Math.max(0, (now - start - index * 100) / 900));
    const depth = 1 - (1 - progress) ** 3;
    const point = { x: x * width, y: (y * height + 100) * depth - 100 };
    const button = buttons[index];
    button.style.left = point.x + 'px';
    button.style.top = point.y + 'px';
    button.style.setProperty('--tilt', tilt + 'deg');
    button.style.visibility = point.y > 12 ? 'visible' : 'hidden';
    return point;
  });

  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = 'round';
    points.forEach((point, index) => {
      ctx.strokeStyle = '#35332e';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(point.x, 0);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
      if (point.y < 12) return;

      for (const parent of nodes[index].parents) {
        const a = points[parent];
        const dy = (point.y - a.y) * .68;
        ctx.lineWidth = width <= 620 ? 5 : 8;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.bezierCurveTo(a.x, a.y + dy, point.x, point.y - dy, point.x, point.y);
        ctx.stroke();
      }

      ctx.strokeStyle = '#4a46407f';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(point.x + 7, point.y);
      ctx.bezierCurveTo(point.x + 45, point.y + 45, point.x - 26, height * .89, point.x + 10, height * .95);
      ctx.stroke();
    });
  }
  positionRecord();
}

function resize() {
  ({ width, height } = graph.getBoundingClientRect());
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  if (ctx) ctx.setTransform(scale, 0, 0, scale, 0, 0);
  paint(performance.now());
}

function animate(now) {
  paint(now);
  if (!reduceMotion.matches && now - start < 900 + (nodes.length - 1) * 100) requestAnimationFrame(animate);
}
window.addEventListener('scroll', positionRecord, { passive: true });
window.addEventListener('resize', positionRecord);
resize();
new ResizeObserver(resize).observe(graph);
requestAnimationFrame(animate);

