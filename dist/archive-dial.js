const canvas = document.querySelector(".dial canvas");
const dial = canvas.parentElement;
const toggle = dial.querySelector(".dial-toggle");
const context = canvas.getContext("2d");
const inscription = "IMAGE / CLASS ARCHIVE   ·   SPACE / LABOR / CONSUMPTION   ·   ";

function drawDial() {
  const { width, height } = dial.getBoundingClientRect();
  if (!width || !height) return;
  const size = Math.ceil(Math.hypot(width, height)) + 4;
  canvas.style.width = size + "px";
  canvas.style.height = size + "px";
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(size * scale);
  canvas.height = canvas.width;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.translate(size / 2, size / 2);

  const spacing = Math.max(14, Math.min(width, height) / 35);
  const outerEdge = size / 2 + spacing;
  const fontSize = Math.min(18, spacing * .7);
  context.font = `${fontSize}px "IBM Plex Mono", "Courier New", monospace`;
  context.textAlign = "center";
  context.textBaseline = "middle";

  for (let ring = 1; ring * spacing < outerEdge; ring += 1) {
    const radius = ring * spacing;
    context.beginPath();
    context.setLineDash([1, 7]);
    context.strokeStyle = "#eeede540";
    context.arc(0, 0, radius, 0, Math.PI * 2);
    context.stroke();

    if (ring % 2 === 0) continue;

    const letters = Math.floor(2 * Math.PI * radius / (fontSize * .67));
    const gapOffset = ring * 11;
    for (let index = 0; index < letters; index += 1) {
      if ((index + gapOffset) % 49 < 7 || (index * 7 + ring * 13) % 37 === 0) continue;

      const angle = index / letters * Math.PI * 2 + ring * .49;
      const glyph = inscription[(index + gapOffset) % inscription.length];
      context.save();
      context.rotate(angle);
      context.translate(0, -radius);
      context.fillStyle = ring < 7 ? "#d2cfc3" : "#efede5";
      context.fillText(glyph, 0, 0);
      context.restore();
    }
  }
}

if (context) {
  drawDial();
  new ResizeObserver(drawDial).observe(dial);
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    const paused = dial.classList.toggle("is-paused");
    toggle.textContent = paused ? "Resume animation" : "Pause animation";
  });
}

