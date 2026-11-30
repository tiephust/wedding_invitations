/* VÒNG PHIM: cuộn phim khép thành vòng tròn 3D, khung phim, lỗ răng và ảnh cùng quay.
   Tự quay, cuộn trang nhanh thì quay nhanh hơn, vuốt ngang để tự xoay. */
App.initFilm = () => {
  const box = App.$('.film-ring');
  if (!box) return;
  const { film } = CONFIG.album, N = Math.max(10, film.length), S = 5; // N khung, mỗi khung S lát
  const ring = App.$('.film-loop', box), total = N * S, parts = [];
  ring.innerHTML = Array.from({ length: total }, (_, i) => {
    const k = Math.floor(i / S), s = i % S;
    return `<i class="fs${s === 0 ? ' fs-a' : ''}${s === S - 1 ? ' fs-z' : ''}"><b style="background-image:url('${App.esc(film[k % film.length])}');background-position:${(s / (S - 1)) * 100}% 50%"></b><u></u></i>`;
  }).join('');
  ring.style.setProperty('--slices', S);
  const els = App.$$('.fs', ring);
  els.forEach((el) => parts.push(App.$('u', el)));

  let R = 0;
  const size = () => {
    const w = box.clientWidth, sw = Math.round((w * 0.38) / S);
    R = (sw / 2) / Math.tan(Math.PI / total);
    box.style.setProperty('--sw', sw + 'px');
    box.style.setProperty('--fh', Math.round(sw * S * 0.86) + 'px');
    els.forEach((el, i) => { el.style.transform = `rotateY(${(i * 360) / total}deg) translateZ(${R.toFixed(1)}px)`; });
  };
  size();
  addEventListener('resize', size);

  const base = 360 / (CONFIG.effects.filmSeconds * 1.9); // độ mỗi giây
  let a = 0, v = 0, last = 0, on = false, lastY = scrollY, drag = null;
  const paint = () => {
    ring.style.transform = `translateZ(${(-R * 0.9).toFixed(1)}px) rotateX(-9deg) rotateZ(-3deg) rotateY(${a.toFixed(2)}deg)`;
    for (let i = 0; i < total; i++) { // mặt sau mờ đi
      const c = Math.cos(((i * 360) / total + a) * (Math.PI / 180));
      parts[i].style.opacity = (c > 0.1 ? Math.max(0, 0.34 - c * 0.4) : 0.34 + 0.4 * (0.1 - c)).toFixed(2);
    }
  };
  function frame(now) {
    if (!on) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const dy = scrollY - lastY;
    lastY = scrollY;
    if (!drag) { v += Math.max(-40, Math.min(40, dy)) * -0.28; v *= Math.exp(-dt * 2.2); a += (-base + v) * dt; }
    paint();
    requestAnimationFrame(frame);
  }
  paint();
  if (App.reducedMotion()) return;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { on = true; last = performance.now(); lastY = scrollY; requestAnimationFrame(frame); } else if (!e.isIntersecting) on = false;
  }).observe(box);
  box.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, t: e.timeStamp }; });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dt = Math.max(8, e.timeStamp - drag.t);
    a += dx * 0.22;
    v = ((dx * 0.22) / dt) * 1000;
    drag = { x: e.clientX, t: e.timeStamp };
  }, { passive: true });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { drag = null; v = Math.max(-240, Math.min(240, v)); });
};
