const canvas = document.querySelector(".dial canvas");
const context = canvas.getContext("2d");
const inscription = "IMAGE / CLASS ARCHIVE   ·   SPACE / LABOR / CONSUMPTION   ·   ";

function drawDial() {
  const { width, height } = canvas.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.translate(width * .51, height * .50);

  const spacing = Math.max(14, Math.min(width, height) / 35);
  const outerEdge = Math.hypot(width * .52, height * .51) + spacing;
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
  new ResizeObserver(drawDial).observe(canvas);
}

