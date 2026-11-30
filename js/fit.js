/* Co chữ cho vừa khung (--fit-scale), căn ảnh theo điểm lấy nét, căn giữa logo chữ cái. */
(function () {
  /* ---------- Điểm lấy nét ---------- */
  const focusOf = (src) => CONFIG.focus[src.split('/').pop()] || [0.5, 0.5];
  function coverPosition([fx, fy], iw, ih, bw, bh) {
    if (!iw || !ih || !bw || !bh) return `${fx * 100}% ${fy * 100}%`;
    const s = Math.max(bw / iw, bh / ih);
    const pos = (f, size, box) => {
      const extra = size - box;
      return extra > 0.01 ? (Math.min(extra, Math.max(0, f * size - box / 2)) / extra) * 100 : 50;
    };
    return `${pos(fx, iw * s, bw).toFixed(2)}% ${pos(fy, ih * s, bh).toFixed(2)}%`;
  }
  function focalImage(img) {
    const update = () => {
      img.style.objectPosition = coverPosition(focusOf(img.getAttribute('src')),
        img.naturalWidth, img.naturalHeight, img.clientWidth, img.clientHeight);
    };
    img.addEventListener('load', update);
    new ResizeObserver(update).observe(img);
  }
  function focalBackground(el) {
    const src = el.dataset.focalBg, img = new Image();
    el.style.backgroundImage = `url("${src}")`;
    const update = () => {
      el.style.backgroundPosition = coverPosition(focusOf(src), img.naturalWidth, img.naturalHeight, el.clientWidth, el.clientHeight);
    };
    img.onload = update;
    img.src = src;
    new ResizeObserver(update).observe(el);
  }

  /* ---------- Co chữ ---------- */
  function ratio(el, gutter) {
    const cs = getComputedStyle(el);
    const avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const old = el.style.cssText;
    el.style.cssText += ';width:max-content;min-width:0;max-width:none;padding-left:0;padding-right:0;flex:0 0 auto;white-space:nowrap';
    const natural = el.clientWidth || el.offsetWidth;
    el.style.cssText = old;
    return avail > 0 && natural > 0 ? (avail * (1 - gutter)) / natural : 1;
  }
  function fit(host, items, { min = 0.55, gutter = 0.06 }) {
    host.style.setProperty('--fit-scale', '1');
    const scale = Math.max(min, Math.min(1, ...items.map((el) => ratio(el, gutter))));
    host.style.setProperty('--fit-scale', String(scale));
  }
  /* Tiêu đề có hai gạch hai bên: chỉ vẽ gạch khi còn chỗ */
  function flanked(host) {
    const text = host.firstElementChild;
    host.style.setProperty('--fit-scale', '1');
    const cs = getComputedStyle(host);
    const inner = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const r = inner / text.offsetWidth;
    if (r < 1 && r >= 0.8) host.style.setProperty('--fit-scale', String(r));
    const room = (inner - text.offsetWidth) / 2;
    host.toggleAttribute('data-title-rules', room >= 36);
    host.style.setProperty('--title-rule-room', Math.floor(room) + 'px');
  }
  function monogram() {
    const box = App.$('#monogram');
    if (!box) return;
    const ctx = document.createElement('canvas').getContext('2d');
    let left = Infinity, right = -Infinity;
    App.$$('.monogram-initial', box).forEach((el) => {
      const cs = getComputedStyle(el);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = ctx.measureText(el.textContent);
      left = Math.min(left, el.offsetLeft - m.actualBoundingBoxLeft);
      right = Math.max(right, el.offsetLeft + m.actualBoundingBoxRight);
    });
    box.style.setProperty('--monogram-ink-shift', (box.clientWidth / 2 - (left + right) / 2).toFixed(2) + 'px');
  }

  App.fitAll = () => {
    App.$$('[data-fit]').forEach((el) => fit(el, [el], JSON.parse(el.dataset.fit)));
    App.$$('[data-fit-group]').forEach((el) => fit(el, App.$$('[data-fit-item]', el), JSON.parse(el.dataset.fitGroup)));
    App.$$('[data-flanked]').forEach(flanked);
    monogram();
  };
  App.initFit = () => {
    App.$$('img[data-focal]').forEach(focalImage);
    App.$$('[data-focal-bg]').forEach(focalBackground);
    App.fitAll();
    document.fonts?.ready.then(App.fitAll);
    document.fonts?.addEventListener?.('loadingdone', App.fitAll);
    let w = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; App.fitAll(); } });
  };
})();
