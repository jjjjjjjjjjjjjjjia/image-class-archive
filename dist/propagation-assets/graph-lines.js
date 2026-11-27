(() => {
  const iconInset = 13; // The 24px icon box plus 1px of stroke clearance.

  function path(source, target, startInset = iconInset, endInset = iconInset) {
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    // Project onto the facing edge (or corner) of each square icon box.
    const extent = Math.max(Math.abs(dx), Math.abs(dy));
    if (!Number.isFinite(extent) || extent <= startInset + endInset) return "";

    const start = startInset / extent;
    const end = endInset / extent;
    const x1 = source.x + dx * start;
    const y1 = source.y + dy * start;
    const x2 = target.x - dx * end;
    const y2 = target.y - dy * end;
    return `M${x1},${y1} L${x2},${y2}`;
  }

  window.ArchiveGraphLines = { path };
})();
