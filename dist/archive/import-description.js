window.ArchiveImportDescription = (() => {
  const locations = {
    'Hong Kong': /\bhong[ _-]?kong\b|香港/i, 'Shanghai': /\bshanghai\b|上海/i,
    'Beijing': /\bbeijing\b|北京/i, 'Chengdu': /\bchengdu\b|成都/i,
    'Guangzhou': /\bguangzhou\b|广州|廣州/i, 'Shenzhen': /\bshenzhen\b|深圳/i,
    'Tokyo': /\btokyo\b|东京|東京/i, 'Seoul': /\bseoul\b|首尔/i,
    'Paris': /\bparis\b|巴黎/i, 'London': /\blondon\b|伦敦/i,
    'Berlin': /\bberlin\b|柏林/i, 'Lisbon': /\blisbon\b|里斯本/i,
    'Rome': /\brome\b|罗马/i, 'New York': /\bnew[ _-]?york\b|纽约/i,
    'Tianjin': /\btianjin\b|天津/i, 'Nanjing': /\bnanjing\b|南京/i,
    'Wuhan': /\bwuhan\b|武汉/i, 'Mumbai': /\bmumbai\b|孟买/i,
  };
  const subjects = [
    ['Housing', /\b(apartment|housing|residential|houses?|estate)s?\b/i, 'Residential Scene'],
    ['Architecture', /\b(building|architecture|facade|church|temple|tower|bridge)s?\b/i, 'Architectural Study'],
    ['Landscape', /\b(mountain|landscape|river|coast|forest|beach|lake|countryside)s?\b/i, 'Landscape Study'],
    ['Street life', /\b(street|market|sidewalk|pedestrian|traffic)s?\b/i, 'Street Scene'],
    ['Portraits', /\b(portrait|face|headshot|selfie)s?\b/i, 'Portrait Study'],
  ];
  let worker, sequence = 0, unavailable = false;

  function visualCaption(file, progress) {
    if (unavailable) return Promise.resolve('');
    return new Promise(resolve => {
      try {
        worker ??= new Worker('/archive/caption-worker.js', { type: 'module' });
        const id = ++sequence;
        const finish = caption => {
          clearTimeout(timer);
          worker?.removeEventListener('message', receive);
          worker?.removeEventListener('error', fail);
          resolve(caption);
        };
        const fail = () => {
          unavailable = true;
          finish('');
          worker?.terminate();
          worker = null;
        };
        const receive = ({ data }) => {
          if (data.id !== id) return;
          if (data.caption) finish(data.caption);
          else fail();
        };
        const timer = setTimeout(fail, 60000);
        worker.addEventListener('message', receive);
        worker.addEventListener('error', fail);
        progress('Reading image content… First use may take up to a minute.');
        worker.postMessage({ id, image: file });
      } catch { unavailable = true; resolve(''); }
    });
  }

  async function captureDate(file) {
    if (!/image\/jpeg/i.test(file.type)) return '';
    try {
      const data = new DataView(await file.slice(0, 1024 * 1024).arrayBuffer());
      if (data.getUint16(0) !== 0xffd8) return '';
      for (let at = 2; at + 12 < data.byteLength;) {
        const marker = data.getUint16(at), length = data.getUint16(at + 2);
        if (marker === 0xffda || length < 2 || at + 2 + length > data.byteLength) break;
        if (marker === 0xffe1 && data.getUint32(at + 4) === 0x45786966 && data.getUint16(at + 8) === 0) {
          const tiff = at + 10, little = data.getUint16(tiff) === 0x4949;
          const short = offset => data.getUint16(offset, little);
          const long = offset => data.getUint32(offset, little);
          const find = (offset, tag) => {
            const start = tiff + offset, count = short(start);
            for (let i = 0; i < count; i++) {
              const entry = start + 2 + i * 12;
              if (short(entry) === tag) return entry;
            }
            return 0;
          };
          const exif = find(long(tiff + 4), 0x8769);
          const date = exif && find(long(exif + 8), 0x9003);
          if (!date || short(date + 2) !== 2 || long(date + 4) < 10) return '';
          const start = tiff + long(date + 8);
          const value = new TextDecoder().decode(new Uint8Array(data.buffer, start, 10));
          return /^\d{4}:\d{2}:\d{2}$/.test(value) ? value.replaceAll(':', '-') : '';
        }
        at += 2 + length;
      }
    } catch {}
    return '';
  }

  async function colourSample(file) {
    try {
      const image = await createImageBitmap(file);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 24;
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0, 24, 24);
        const pixels = context.getImageData(0, 0, 24, 24).data;
        let considered = 0, muted = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i + 3] < 128) continue;
          considered++;
          if (Math.max(...pixels.slice(i, i + 3)) - Math.min(...pixels.slice(i, i + 3)) < 13) muted++;
        }
        return considered ? muted / considered > .94 ? 'predominantly monochrome' : 'in colour' : '';
      } finally { image.close(); }
    } catch { return ''; }
  }

  function draft({ name, width, height, date, caption, catalog, colour = '' }) {
    const stem = name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    const cameraCounter = /^(?:img|dsc|pxl|dcim|photo|image|screenshot|dji) \d{1,6}$/i.test(stem);
    const filenameYear = !cameraCounter && stem.match(/\b(?:19\d{2}|20\d{2})(?=\D|$)/)?.[0];
    const year = date.slice(0, 4) || filenameYear || '';
    const location = Object.entries(locations).find(([, pattern]) => pattern.test(stem))?.[0];
    const subject = subjects.find(([, pattern]) => pattern.test(caption)) ||
      subjects.find(([, pattern]) => pattern.test(stem));
    const categoryEn = subject?.[0] || 'Personal';
    const vocabulary = new Set(catalog.filter(photo => photo.categoryEn === categoryEn)
      .flatMap(photo => photo.tagsEn || []));
    const keywords = [subject?.[0], location].filter(Boolean);
    for (const word of vocabulary) {
      if (!/^\d/.test(word) && caption.toLowerCase().includes(word.toLowerCase())) keywords.push(word);
    }
    const namedStem = stem.replace(/\b(?:19|20)\d{2}(?:[ -]\d{2}){0,2}\b/g, '').trim();
    const generic = !namedStem || /^(?:img|dsc|pxl|dcim|photo|image|screenshot|dji)[ \d()]*$/i.test(namedStem) || !/[\p{L}]/u.test(namedStem);
    const captionTitle = caption.replace(/^(?:a|an|the)\s+/i, '').replace(/[.!?].*$/, '').split(/\s+/).slice(0, 7).join(' ');
    const visualTitle = captionTitle.replace(/^./u, c => c.toUpperCase());
    const title = [generic ? subject?.[2] || visualTitle || 'Untitled Photograph' : namedStem.replace(/^./u, c => c.toUpperCase()),
      generic ? location : '', year].filter(Boolean).join(' — ');
    const orientation = width > height ? 'Landscape' : width < height ? 'Portrait' : 'Square';
    const observation = caption ? caption.replace(/^./u, c => c.toUpperCase()).replace(/[.!?]*$/, '.') :
      `${orientation}-format photograph${colour ? ', ' + colour : ''}${subject ? ', catalogued under ' + categoryEn.toLowerCase() : ''}.`;
    const notes = [
      location && `Place indicated by filename: ${location}.`,
      date ? `Capture date from camera metadata: ${date}.` : year && `Year indicated by filename: ${year}.`,
    ].filter(Boolean);
    return { title, description: [observation, ...notes].join(' '), categoryEn,
      tagsEn: [...new Set(keywords.length ? keywords : ['Personal collection'])],
      dateRecorded: date || year, importDescription: caption ? 'visual' : 'metadata' };
  }

  return {
    draft,
    async describe(file, size, catalog, progress) {
      const [date, caption, colour] = await Promise.all([captureDate(file), visualCaption(file, progress), colourSample(file)]);
      return draft({ name: file.name, ...size, date, caption, catalog, colour });
    },
  };
})();
