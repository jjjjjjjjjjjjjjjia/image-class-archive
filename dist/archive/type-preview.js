(() => {
  const key = 'archive-typography-preview';
  const mode = new URLSearchParams(location.search).get('type');
  let preview = mode === 'gallery';
  try {
    if (mode === 'gallery') sessionStorage.setItem(key, 'gallery');
    else if (mode === 'original') sessionStorage.removeItem(key);
    else preview = sessionStorage.getItem(key) === 'gallery';
  } catch {
    // The explicit preview link still works if browser storage is unavailable.
  }
  if (preview) document.documentElement.dataset.archiveType = 'gallery';
})();
