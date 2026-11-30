/* XEM ẢNH TOÀN MÀN HÌNH: vuốt/phím mũi tên để chuyển, lăn chuột hoặc chụm tay để phóng (1x-4x), kéo khi đã phóng. */
App.initLightbox = () => {
  const imgs = CONFIG.album;
  let box = null, index = 0, zoom = 1, pan = { x: 0, y: 0 };

  const stageImg = () => App.$('.lb-image', box);
  function apply(drag) {
    const el = stageImg();
    el.style.transition = drag ? 'none' : 'transform .1s ease-out';
    el.style.transform = `translate(${pan.x}px,${pan.y}px) scale(${zoom})`;
    App.$('.lb-percent', box).textContent = Math.round(zoom * 100) + '%';
    App.$('[data-a=out]', box).disabled = zoom <= 1;
    App.$('[data-a=in]', box).disabled = zoom >= 4;
    box.classList.toggle('zoomed', zoom > 1);
  }
  function setZoom(z) { zoom = Math.min(4, Math.max(1, z)); if (zoom === 1) pan = { x: 0, y: 0 }; apply(); }
  let swap = 0;
  function show(i) {
    index = (i + imgs.length) % imgs.length;
    zoom = 1; pan = { x: 0, y: 0 };
    const el = stageImg();
    el.classList.add('leaving');             // mờ + thu nhỏ 0.96 trong 0.2s rồi đổi ảnh
    clearTimeout(swap);
    swap = setTimeout(() => { if (!box) return; el.src = imgs[index]; apply(); el.classList.remove('leaving'); }, 200);
    App.$('.lb-count', box).textContent = `${index + 1} / ${imgs.length}`;
    App.$$('.lb-thumb', box).forEach((t, n) => t.classList.toggle('on', n === index));
    App.$$('.lb-thumb', box)[index].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }
  function close() {
    if (!box) return;
    const old = box; box = null;
    old.classList.add('closing');
    setTimeout(() => old.remove(), 250);
    App.lockScroll(false);
    removeEventListener('keydown', keys);
  }
  function keys(e) {
    const f = { Escape: close, ArrowLeft: () => zoom <= 1 && show(index - 1), ArrowRight: () => zoom <= 1 && show(index + 1),
      '+': () => setZoom(zoom + 0.5), '=': () => setZoom(zoom + 0.5), '-': () => setZoom(zoom - 0.5), 0: () => setZoom(1) }[e.key];
    if (f) f();
  }
  function open(i) {
    box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = `
      <div class="lb-top"><span class="lb-count"></span>
        <span class="lb-zoom"><button data-a="out" aria-label="Thu nhỏ">${App.icon('zoomOut', 18)}</button><span class="lb-percent">100%</span><button data-a="in" aria-label="Phóng to">${App.icon('zoomIn', 18)}</button></span>
        <button data-a="close" aria-label="Đóng">${App.icon('x', 24)}</button></div>
      <div class="lb-stage"><img class="lb-image" alt="Ảnh cưới" draggable="false"></div>
      <button class="lb-nav prev" data-a="prev" aria-label="Ảnh trước">${App.icon('left', 24)}</button>
      <button class="lb-nav next" data-a="next" aria-label="Ảnh sau">${App.icon('right', 24)}</button>
      <div class="lb-strip">${imgs.map((s, n) => `<button class="lb-thumb" data-n="${n}" aria-label="Ảnh ${n + 1}"><img src="${App.esc(s)}" alt="" loading="lazy"></button>`).join('')}</div>`;
    document.body.append(box);
    App.lockScroll(true);
    addEventListener('keydown', keys);
    stageImg().src = imgs[i];
    show(i);

    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.n) return show(+b.dataset.n);
      ({ close, prev: () => show(index - 1), next: () => show(index + 1), in: () => setZoom(zoom + 0.5), out: () => setZoom(zoom - 0.5) })[b.dataset.a]?.();
    });

    const stage = App.$('.lb-stage', box);
    stage.addEventListener('wheel', (e) => { e.preventDefault(); setZoom(zoom + (e.deltaY > 0 ? -0.5 : 0.5)); }, { passive: false });
    stage.addEventListener('dblclick', () => setZoom(zoom > 1 ? 1 : 2));
    let pts = new Map(), from = null, pinch = null;
    const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    stage.addEventListener('pointerdown', (e) => {
      stage.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { pinch = { d: dist(), z: zoom }; from = null; }
      else from = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
    });
    stage.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) return setZoom(pinch.z * (dist() / pinch.d));
      if (from && zoom > 1) { pan = { x: from.px + e.clientX - from.x, y: from.py + e.clientY - from.y }; apply(true); }
    });
    const end = (e) => {
      pts.delete(e.pointerId);
      if (pinch) { if (!pts.size) pinch = null; return; }
      if (from && zoom <= 1 && e.type === 'pointerup') {
        const dx = e.clientX - from.x, dy = e.clientY - from.y;
        if (Math.abs(dx) >= 50) show(index + (dx < 0 ? 1 : -1));
      }
      from = null;
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
  }
  App.$('#app').addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo]');
    if (b) open(+b.dataset.photo);
  });
};
