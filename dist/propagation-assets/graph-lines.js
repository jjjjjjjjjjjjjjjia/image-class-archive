(() => {
  const iconInset = 13; // The 24px icon box plus 1px of stroke clearance.

  function path(source, target, startInset = iconInset, endInset = iconInset, progress = 1) {
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    // Project onto the facing edge (or corner) of each square icon box.
    const extent = Math.max(Math.abs(dx), Math.abs(dy));
    if (!Number.isFinite(extent) || extent <= startInset + endInset) return "";

    const start = startInset / extent;
    const end = endInset / extent;
    const x1 = source.x + dx * start;
    const y1 = source.y + dy * start;
    const x2 = x1 + (target.x - dx * end - x1) * progress;
    const y2 = y1 + (target.y - dy * end - y1) * progress;
    return `M${x1},${y1} L${x2},${y2}`;
  }

  let started = false, progress = 1, redraw;

  function introduce(graph, draw) {
    redraw = draw;
    if (started) return;
    started = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const subtitleAt = 200, pause = 460, duration = 590;
    const start = performance.now() + pause;
    graph.classList.add('graph-intro', 'graph-source-only');
    progress = 0;
    redraw();
    function animate(now) {
      if (now >= start - pause + subtitleAt) graph.classList.remove('graph-source-only');
      const time = Math.max(0, Math.min(1, (now - start) / duration));
      progress = time * time * (3 - 2 * time);
      redraw();
      if (time < 1) requestAnimationFrame(animate);
      else {
        graph.classList.add('graph-arrival');
        graph.classList.remove('graph-intro');
        setTimeout(() => graph.classList.remove('graph-arrival'), 470);
      }
    }
    requestAnimationFrame(animate);
  }

  window.ArchiveGraphLines = { path, introduce, get progress() { return progress; } };
})();
