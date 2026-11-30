/* TỰ CUỘN: chạy đều sau khi mở thiệp, tăng tốc mềm 0.7s, dừng khi khách thao tác,
   dừng hẳn khi tới cuối trang 2s. Đang mở hộp thoại, ký tên hoặc gõ chữ thì không cuộn. */
App.initAutoScroll = () => {
  const cfg = CONFIG.effects.autoScroll;
  if (!cfg.enabled || App.reducedMotion()) return;
  let raf = 0, timer = 0, running = false, done = false, opened = false;
  let pos = 0, last = 0, began = 0, endAt = 0;
  const max = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
  const busy = () => App.isLocked() || document.hidden || App.$('.guestbook-workflow')
    || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '');

  function step(now) {
    if (!running) return;
    if (!last) { last = began = now; pos = scrollY; raf = requestAnimationFrame(step); return; }
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (busy() || Math.abs(scrollY - pos) > 6) return pause(); // khách vừa tự cuộn
    const limit = max();
    if (pos >= limit - 2) {
      endAt = endAt || now;
      if (now - endAt >= 2000) { done = true; running = false; return; }
    } else endAt = 0;
    pos = Math.min(limit, pos + cfg.pxPerSecond * Math.min(1, (now - began) / 700) * dt);
    scrollTo({ top: pos, behavior: 'instant' });
    raf = requestAnimationFrame(step);
  }
  function start() {
    if (done || running) return;
    if (busy()) return later();
    running = true; last = endAt = 0;
    raf = requestAnimationFrame(step);
  }
  const later = () => { clearTimeout(timer); if (!done && opened) timer = setTimeout(start, cfg.resumeAfter); };
  App.holdScroll = () => { done = true; running = false; clearTimeout(timer); cancelAnimationFrame(raf); }; // dừng hẳn
  function pause() { running = false; cancelAnimationFrame(raf); later(); }

  App.on('opened', () => { opened = true; timer = setTimeout(start, cfg.startAfter); });
  const p = { passive: true };
  for (const ev of ['wheel', 'touchstart', 'touchmove']) addEventListener(ev, pause, p);
  addEventListener('scroll', () => { if (!running || Math.abs(scrollY - pos) > 6) pause(); }, p);
  addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) pause();
  });
  document.addEventListener('visibilitychange', pause);
};
