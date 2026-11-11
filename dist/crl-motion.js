const entries = [
  [
    "Virgil Abloh",
    "\"Insert Complicated Title Here\"",
    "2017",
    "演讲",
    "从已有参考出发，通过微小的改动重新理解一件作品。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a15686fcfaf0adb9c0a690b_library-img-1.webp",
    "https://youtu.be/qie5VITX6eQ"
  ],
  [
    "Zane Lowe",
    "Inside Brian Eno's Studio",
    "2025",
    "访谈",
    "走进 Brian Eno 的工作室，看生成艺术如何融入日常创作。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a156879c77990796ece6789_library-img-2.webp",
    "https://youtu.be/nR4JAonAR4g"
  ],
  [
    "All Star Series",
    "Tyler Talk, Los Angeles",
    "2022",
    "访谈",
    "Tyler, The Creator 谈音乐、时装与创作动力。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a15688373837411eb565296_library-img-3.webp",
    "https://youtu.be/eAQUeUzcbNY"
  ],
  [
    "Aphex Twin",
    "Selected Ambient Works 85–92",
    "1992",
    "专辑",
    "用早期电子实验构建一组安静、层次丰富的声音空间。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a156893a99ada352a0400c1_library-img-4.webp",
    "https://apollorecords.bandcamp.com/album/selected-ambient-works-85-92"
  ],
  [
    "Rick Rubin",
    "The Creative Act: A Way of Being",
    "2019",
    "图书",
    "从观察、聆听和日常练习理解创作。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a15689aa99ada352a040504_library-img-5.webp",
    "https://www.amazon.com.au/Creative-ACT-Way-Being/dp/0593652886"
  ],
  [
    "Nujabes",
    "Modal Soul",
    "2005",
    "专辑",
    "以爵士采样与嘻哈节拍组织情绪和节奏。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a1568a33ae317a7293d8bcf_library-img-6.webp",
    "https://youtu.be/2ZBgLzcRSiw"
  ],
  [
    "David Lynch",
    "The Art Life",
    "2017",
    "纪录片",
    "从画室和个人记忆回看 David Lynch 的艺术实践。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a1568ac7a879207a8a0427f_library-img-7.webp",
    "https://youtu.be/_-8szoS3Wr0"
  ],
  [
    "Austin Kleon",
    "Steal Like an Artist",
    "2012",
    "图书",
    "通过收集、重组和实践建立自己的创作方法。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a1568b3630c94c18f6bbf40_library-img-8.webp",
    "https://www.amazon.com.au/Steal-Like-Artist-Things-Creative/dp/0761169253"
  ],
  [
    "Lofi Cinema",
    "Stop Chasing Original Ideas",
    "2025",
    "视频",
    "围绕原创性与借鉴展开的短片。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a1568b9630c94c18f6bc2b0_library-img-9.webp",
    "https://youtu.be/1hQLp2Cl49Q"
  ],
  [
    "Kanye West",
    "Charlie Rose Interview",
    "2005",
    "访谈",
    "一段关于音乐与个人创作经历的访谈。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a1568f488629679508f71b1_library-img-10.webp",
    "https://youtu.be/kNbyZWcp5Pw"
  ],
  [
    "Struthless",
    "Self Sabotage In This Economy?",
    "2025",
    "视频",
    "从创作者的视角讨论自我设限。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a1568fb5d0205a5d579ba40_library-img-11.webp",
    "https://youtu.be/k2mi3lt37W8"
  ],
  [
    "The Avalanches",
    "Since I Left You",
    "2000",
    "专辑",
    "把大量采样剪接为连续的听觉叙事。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a1569034c93ef2a3fbbccdf_library-img-12.webp",
    "https://open.spotify.com/album/4cSWbSVL31WoIcSBaSqyit"
  ],
  [
    "OMA",
    "Chill Hip-Hop Instrumental Mix",
    "2024",
    "混音",
    "以器乐演奏重组嘻哈作品的节奏与质感。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a15690b2bc9686063c50df3_library-img-13.webp",
    "https://youtu.be/fGuYM11qErk"
  ],
  [
    "Lofi Cinema",
    "Make Creative Work Feel Effortless",
    "2025",
    "视频",
    "关于如何让创作过程更流畅的短片。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a1569132bc9686063c51638_library-img-14.webp",
    "https://youtu.be/Zd-te30g5Sk"
  ],
  [
    "Steven Kotler",
    "How to Activate Flow",
    "2025",
    "视频",
    "围绕专注与心流状态的讨论。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a15691d23fa8b49e2074659_library-img-15.webp",
    "https://youtu.be/RZIn9tfeQ2I"
  ],
  [
    "Cookin Soul",
    "Whateva vol. 2",
    "2019",
    "混音",
    "一组以采样、鼓点和氛围为主的节拍。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a1569297a879207a8a09661_library-img-16.webp",
    "https://youtu.be/_ptACzS5e_Q"
  ],
  [
    "Freddie Gibbs",
    "Piñata",
    "2014",
    "专辑",
    "Freddie Gibbs 与 Madlib 合作的嘻哈专辑。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a1569311ff88a75640fe31e_library-img-17.webp",
    "https://open.spotify.com/album/4Qvh33TMiFWZIOoSMcM4PM"
  ],
  [
    "Abstract",
    "The Art of Design Season 2, Episode 6",
    "2019",
    "纪录片",
    "通过纪录片观察设计师的工作和思考过程。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a1569372e04f729dfab9446_library-img-18.webp",
    "https://www.dailymotion.com/video/x8kgp1c"
  ],
  [
    "Le Captain Nemo",
    "MF DOOM Special Dishes",
    "2025",
    "混音",
    "围绕 MF DOOM 作品编排的音乐选集。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a881b791e146a7c3d839d1e_library-img-19.webp",
    "https://youtu.be/Veq-gqyoi14"
  ],
  [
    "Creative Minds",
    "James Blake Creative Process Deep Dive",
    "2023",
    "访谈",
    "聚焦 James Blake 的创作过程与声音选择。",
    "https://cdn.prod.website-files.com/6a13e44d3e0ee4b4b4e78065/6a156945630c94c18f6c2665_library-img-20.webp",
    "https://youtu.be/YV21Mv7q5No"
  ]
];
const get = id => document.getElementById(id);
const stage = get("stage");
const panel = get("panel");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const colors = ["#534337","#3c5049","#4b454b","#535044","#64554c","#455359"];
const count = entries.length;
const number = index => String(index + 1).padStart(2, "0");
const wrap = index => ((index % count) + count) % count;
let position = 0;
let target = 0;
let active = -1;
let frame = 0;
let timer = 0;
let lastFrame = 0;
let gesture;
let suppressClick = false;
let mode = "wheel";
let size = { width: 0, height: 0 };

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

const views = entries.map(([author, title, year, type, note, url], index) => {
  const button = element("button", "cover");
  button.setAttribute("aria-label", number(index) + " " + author + " — " + title);
  button.tabIndex = -1;
  button.style.setProperty("--cover-color", colors[index % colors.length]);
  const fallback = element("span", "fallback", title);
  const canvas = element("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = 480;
  canvas.height = 332;
  button.append(fallback, canvas, element("small", "mono", number(index)));
  const ctx = canvas.getContext("2d");
  const image = new Image();
  image.onload = requestRender;
  image.src = url;
  button.onclick = () => {
    if (suppressClick) return;
    if (index === active) showEntry(index);
    else goTo(index);
  };
  get("cards").append(button);

  const row = element("button", "row");
  row.append(element("span", "mono", number(index)), element("span", "", author),
    element("span", "", title), element("span", "mono", year), element("span", "", "↗"));
  row.onclick = () => { goTo(index); showEntry(index); };
  get("rows").append(row);
  return { button, canvas, ctx, image, row, bend: null };
});

// Draw the cropped cover in strips. Speed shifts the edge strips more than the center.
function paintCover(view, bend) {
  if (!view.image.naturalWidth || !view.ctx || view.bend === bend) return;
  view.bend = bend;
  const { canvas, ctx, image } = view;
  const width = canvas.width;
  const height = canvas.height;
  const scale = Math.max(width / image.naturalWidth, (height + 28) / image.naturalHeight);
  const cropW = width / scale;
  const cropH = (height + 28) / scale;
  const left = (image.naturalWidth - cropW) / 2;
  const top = (image.naturalHeight - cropH) / 2;
  ctx.clearRect(0, 0, width, height);
  for (let x = 0; x < width; x += 12) {
    const u = (x + 6) / width * 2 - 1;
    const offset = bend * (u * u - 0.4);
    ctx.drawImage(image, left + x / scale, top, 12 / scale, cropH, x, offset - 14, 12, height + 28);
  }
}

function updateSelection(index) {
  if (active === index) return;
  if (active >= 0) views[active].row.removeAttribute("aria-current");
  active = index;
  const [author, title, year, type] = entries[index];
  views[index].row.setAttribute("aria-current", "true");
  get("meta").textContent = number(index) + " / " + type + " / " + year;
  get("author").textContent = author;
  get("title").textContent = title;
  get("count").textContent = number(index) + " / " + count;
  const selection = get("selection");
  selection.classList.remove("change");
  void selection.offsetWidth;
  selection.classList.add("change");
}

function requestRender() {
  if (!frame) frame = requestAnimationFrame(render);
}

function render(time) {
  frame = 0;
  const elapsed = Math.min(40, time - (lastFrame || time - 16));
  lastFrame = time;
  const previous = position;
  position += (target - position) * (reduced.matches ? 1 : 1 - Math.exp(-elapsed / 105));
  if (Math.abs(target - position) < 0.001) position = target;
  updateSelection(wrap(Math.round(position)));
  if (mode === "wheel") {
    const { width, height } = size;
    const compact = width < 600;
    const cardWidth = Math.min(compact ? width * 0.42 : width * 0.19, 274, height * 0.4);
    const radius = cardWidth * (compact ? 2.3 : 2.8);
    const bend = reduced.matches ? 0 : Math.round(Math.max(-25, Math.min(25, (position - previous) * 110)));
    stage.style.setProperty("--w", cardWidth + "px");
    views.forEach((view, index) => {
      const delta = index - position;
      const angle = (delta - count * Math.round(delta / count)) * (Math.PI * 2 / count);
      const visible = Math.abs(angle) < 1.55;
      view.button.hidden = !visible;
      if (!visible) return;
      const x = width / 2 + Math.sin(angle) * radius;
      const y = height * (compact ? .65 : .62) + (1 - Math.cos(angle)) * radius;
      const scale = 1 - Math.abs(angle) * .16;
      view.button.style.transform = "translate(" + (x - cardWidth / 2) + "px," + (y - cardWidth * .345) + "px) rotate(" + angle + "rad) scale(" + scale + ")";
      view.button.style.opacity = String(1 - Math.abs(angle) * .36);
      view.button.style.zIndex = String(100 - Math.round(Math.abs(angle) * 50));
      paintCover(view, bend);
    });
  }
  if (position !== target || previous !== position) requestRender();
  else lastFrame = 0;
}

function goTo(index) {
  clearTimeout(timer);
  const offset = index - position;
  target = position + offset - count * Math.round(offset / count);
  if (mode === "list") {
    position = target;
    updateSelection(wrap(Math.round(position)));
  }
  requestRender();
}

function setMode(next) {
  mode = next;
  const list = next === "list";
  get("main").classList.toggle("list", list);
  get("list").hidden = !list;
  get("wheelMode").setAttribute("aria-pressed", String(!list));
  get("listMode").setAttribute("aria-pressed", String(list));
  if (!list) scrollTo(0, 0);
  requestRender();
}

function showEntry(index) {
  const [author, title, year, type, note, url, source] = entries[index];
  get("sheet-meta").textContent = number(index) + " / " + type + " / " + year;
  const heading = element("h2", "", author);
  heading.id = "panel-title";
  const figure = element("figure");
  const image = element("img");
  image.alt = "";
  image.onerror = () => { figure.hidden = true; };
  image.src = url;
  figure.append(image);
  const link = element("a", "text-link", source && index !== 17 ? "打开资源 ↗" : "查看原档案 ↗");
  link.href = index === 17 ? "https://crl-2026.webflow.io/library" : source;
  link.target = "_blank";
  link.rel = "noopener";
  get("sheet").replaceChildren(heading, element("h3", "", title), figure, element("p", "", note), link);
  panel.showModal();
  panel.scrollTop = 0;
}

get("about").onclick = () => {
  const heading = element("h2", "", "制作说明");
  heading.id = "panel-title";
  get("sheet-meta").textContent = "CRL / INTERACTION STUDY";
  get("sheet").replaceChildren(heading,
    element("p", "", "以单色底、紧凑标题、等宽编号和细分隔线建立档案感，彩色封面提供主要视觉变化。"),
    element("p", "", "转盘根据每条参考与当前索引的角度差计算位置和倾斜。滚轮与拖动更新同一目标值，每帧插值产生阻尼，松手后吸附到最近的条目。"),
    element("p", "", "Canvas 2D 将封面绘制成窄条，并随转速改变纵向偏移，模拟原页的 WebGL 网格弯曲。Wheel 和 List 共用索引，关闭详情后可从原位置继续浏览。"));
  panel.showModal();
  panel.scrollTop = 0;
};
get("close").onclick = () => panel.close();
panel.addEventListener("click", event => { if (event.target === panel) panel.close(); });
get("open").onclick = () => showEntry(active);
get("wheelMode").onclick = () => setMode("wheel");
get("listMode").onclick = () => setMode("list");
get("prev").onclick = () => goTo(Math.round(target) - 1);
get("next").onclick = () => goTo(Math.round(target) + 1);
get("reset").onclick = () => { setMode("wheel"); goTo(0); };
get("total").textContent = count;
document.addEventListener("keydown", event => {
  if (mode !== "wheel" || panel.open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].includes(event.key)) {
    event.preventDefault();
    goTo(Math.round(target) + (["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 1));
  }
});
stage.addEventListener("wheel", event => {
  if (mode !== "wheel" || event.ctrlKey || event.metaKey) return;
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (!delta) return;
  event.preventDefault();
  const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
  target += Math.max(-2, Math.min(2, delta * units / 115));
  clearTimeout(timer);
  timer = setTimeout(() => { target = Math.round(target); requestRender(); }, 145);
  requestRender();
}, { passive: false });

stage.addEventListener("pointerdown", event => {
  if (mode !== "wheel" || !event.isPrimary || event.button !== 0 || event.target.closest("button:not(.cover)")) return;
  clearTimeout(timer);
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, start: target, previous: target, time: event.timeStamp, velocity: 0, moved: false };
});
stage.addEventListener("pointermove", event => {
  if (!gesture || gesture.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  if (!gesture.moved && Math.hypot(dx, dy) < 7) return;
  if (!gesture.moved) stage.setPointerCapture(event.pointerId);
  gesture.moved = true;
  target = gesture.start - (Math.abs(dx) > Math.abs(dy) ? dx : dy) / (size.width < 600 ? 76 : 112);
  gesture.velocity = (target - gesture.previous) / Math.max(8, event.timeStamp - gesture.time);
  gesture.previous = target;
  gesture.time = event.timeStamp;
  requestRender();
});
function endDrag(event) {
  if (!gesture || gesture.id !== event.pointerId) return;
  if (gesture.moved) {
    const coast = event.type === "pointerup" && event.timeStamp - gesture.time < 80 && !reduced.matches;
    const momentum = coast ? Math.max(-3, Math.min(3, gesture.velocity * 125)) : 0;
    target = Math.round(target + momentum);
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 0);
    requestRender();
  }
  gesture = null;
}
stage.addEventListener("pointerup", endDrag);
stage.addEventListener("pointercancel", endDrag);
stage.addEventListener("lostpointercapture", endDrag);
new ResizeObserver(([entry]) => {
  size = { width: entry.contentRect.width, height: entry.contentRect.height };
  requestRender();
}).observe(stage);
updateSelection(0);
requestRender();
