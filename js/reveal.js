/* HIỆN DẦN KHI CUỘN.
   reveal-ready  = đang ẩn ở vị trí xuất phát
   is-visible    = chạy transition về chỗ
   reveal-settled= đã xong, bỏ will-change cho nhẹ máy */
App.initReveal = (root = document) => {
  const cfg = CONFIG.effects.reveal;
  if (!cfg.enabled || App.reducedMotion() || !('IntersectionObserver' in window)) return;

  App.$$('.reveal:not(.reveal-ready)', root).forEach((el) => {
    if (el.getBoundingClientRect().bottom < 0) return; // đã cuộn qua rồi
    const ms = (name) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0;
    const wait = ms('--gb-reveal-delay') + ms('--gb-reveal-duration') + (el.dataset.reveal === 'stagger' ? 1100 : 180);
    el.classList.add('reveal-ready');

    const io = new IntersectionObserver(([entry]) => {
      const passed = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
      if (!entry.isIntersecting && !passed) return;
      io.disconnect();
      if (passed) return el.classList.add('is-visible', 'reveal-settled');
      requestAnimationFrame(() => requestAnimationFrame(() => {
        el.classList.add('is-visible');
        setTimeout(() => el.classList.add('reveal-settled'), wait);
      }));
    }, { threshold: cfg.threshold, rootMargin: cfg.rootMargin });
    io.observe(el);
  });

  // Bao lì xì: trượt lên kiểu lò xo khi vào khung nhìn 30%
  App.$$('[data-spring]:not(.spring-ready)', root).forEach((el) => {
    el.classList.add('spring-ready');
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      el.classList.add('spring-in');
    }, { threshold: 0.3 });
    io.observe(el);
  });
};
