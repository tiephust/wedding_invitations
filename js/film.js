/* BĂNG PHIM: một ảnh lớn chuyển mờ dần, dải phim bên dưới trượt theo, khung giữa là ảnh đang xem.
   Tự chạy khi nhìn thấy; chạm khung phim để xem ảnh đó, vuốt ngang để tua, chạm ảnh lớn để mở toàn màn hình. */
App.initFilm = () => {
  const box = App.$('.reel');
  if (!box) return;
  const slides = App.$$('.reel-slide', box), strip = App.$('.reel-strip', box), holes = App.$$('.reel-holes', box);
  const N = slides.length, M = Math.max(1, Math.ceil(9 / N)) * N; // ít ảnh thì lặp khung cho kín dải phim
  App.$('.reel-track', box).innerHTML = Array.from({ length: M }, (_, i) =>
    `<button type="button" class="reel-thumb" tabindex="-1" aria-label="Chuyển tới ảnh ${(i % N) + 1}"><i style="background-image:url('${App.esc(App.$('img', slides[i % N]).getAttribute('src'))}');background-position:${slides[i % N].dataset.at}"></i></button>`).join('');
  const thumbs = App.$$('.reel-thumb', box);
  const mod = (a, n) => ((a % n) + n) % n;
  const still = App.reducedMotion();
  const hold = Math.max(1.5, CONFIG.effects.filmSeconds) * 1000;

  let step = 88, pos = 0, target = 0, cur = -1, raf = 0, last = 0, seen = false, timer = 0, drag = null, moved = false;
  const paint = () => {
    thumbs.forEach((el, i) => {
      const d = mod(i - pos + M / 2, M) - M / 2, near = Math.max(0, 1 - Math.abs(d));
      el.style.transform = `translate3d(${(d * step).toFixed(2)}px,0,0) scale(${(1 + near * 0.13).toFixed(3)})`;
      el.style.visibility = Math.abs(d) * step > box.clientWidth / 2 + step ? 'hidden' : '';
      el.style.setProperty('--near', near.toFixed(3));
    });
    holes.forEach((h) => { h.style.backgroundPositionX = (-pos * step).toFixed(2) + 'px'; });
  };
  const show = (i) => {
    if (i === cur) return;
    slides.forEach((s, k) => {
      s.classList.toggle('leaving', k === cur);
      s.classList.toggle('active', k === i);
      s.tabIndex = k === i ? 0 : -1;
      s.setAttribute('aria-hidden', k !== i);
    });
    cur = i;
  };
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    pos += (target - pos) * (1 - Math.exp(-dt * 4.6));
    const rest = Math.abs(target - pos) < 0.002;
    if (rest) pos = target = mod(target, M);
    paint();
    raf = rest || drag ? 0 : requestAnimationFrame(tick);
  };
  const go = (t) => {
    target = Math.round(t);
    show(mod(target, N));
    if (still) { pos = target; return paint(); }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  };
  const play = () => {
    clearTimeout(timer);
    if (seen && !still && !drag) timer = setTimeout(() => { if (!App.isLocked() && !document.hidden) go(target + 1); play(); }, hold);
  };
  const size = () => { step = thumbs[0].offsetWidth * 1.14; box.style.setProperty('--pitch', step + 'px'); paint(); };
  size(); show(0);
  addEventListener('resize', size);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { size(); play(); } else clearTimeout(timer); }, { threshold: 0.25 }).observe(box);

  box.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    drag = { x: e.clientX, from: pos, onStrip: strip.contains(e.target) };
    moved = false;
    clearTimeout(timer);
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 7) moved = true;
    if (moved) { pos = drag.from - dx / (drag.onStrip ? step : box.clientWidth * 0.8); paint(); }
  }, { passive: true });
  const up = (e) => {
    if (!drag) return;
    const d = drag, dx = e.clientX - d.x;
    drag = null;
    // ảnh lớn: vuốt một cái = một ảnh; dải phim: thả ở đâu dừng ở khung đó
    if (moved && e.type === 'pointerup') go(d.onStrip ? pos : target + (Math.abs(dx) > 28 ? -Math.sign(dx) : 0)); else go(target);
    play();
  };
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, up);
  box.addEventListener('click', (e) => {
    if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; } // vừa vuốt thì không tính là chạm
    const i = thumbs.indexOf(e.target.closest('.reel-thumb'));
    if (i < 0) return;
    const p = Math.round(pos);
    go(p + mod(i - p + Math.floor(M / 2), M) - Math.floor(M / 2));
    play();
  }, true);
};
