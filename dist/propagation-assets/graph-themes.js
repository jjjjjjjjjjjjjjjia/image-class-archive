(() => {
  const themes = [
    ['', 'Original'],
    ['mixed', '01 · Warm lines / ivory text'],
    ['ivory', '02 · Black & ivory'],
    ['amber', '03 · Warm amber'],
  ];
  const theme = new URLSearchParams(location.search).get('theme');
  if (themes.some(([id]) => id && id === theme)) document.documentElement.dataset.graphTheme = theme;

  document.addEventListener('DOMContentLoaded', () => {
    const label = document.createElement('label');
    label.className = 'graph-theme-picker';
    label.append('Palette');
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Graph palette preview');
    for (const [id, name] of themes) select.add(new Option(name, id));
    select.value = document.documentElement.dataset.graphTheme || '';
    select.addEventListener('change', () => {
      const url = new URL(location.href);
      if (select.value) {
        document.documentElement.dataset.graphTheme = select.value;
        url.searchParams.set('theme', select.value);
      } else {
        delete document.documentElement.dataset.graphTheme;
        url.searchParams.delete('theme');
      }
      history.replaceState(history.state, '', url);
    });
    label.append(select);
    document.body.append(label);
  });
})();
