/* NHẠC NỀN: tự phát ở thao tác đầu tiên của khách (trình duyệt cấm phát trước khi chạm),
   nút bật/tắt góc trái, gợi ý "Bấm để nghe nhạc", tạm dừng khi ẩn tab, hết bài thì lặp lại. */
App.initMusic = () => {
  const m = CONFIG.music, host = App.$('#music');
  if (!m.enabled || !m.src) return host.remove();

  const audio = new Audio(m.src);
  audio.preload = 'auto';
  audio.volume = Math.max(0, Math.min(1, m.volume));
  const toStart = () => { try { audio.currentTime = m.startAt || 0; } catch { /* chưa tải metadata */ } };
  if (m.startAt) audio.addEventListener('loadedmetadata', toStart, { once: true });
  audio.addEventListener('ended', () => { toStart(); audio.play().catch(() => {}); });

  host.innerHTML = `
    <button type="button" class="music-hint">Bấm để nghe nhạc<i></i></button>
    <button type="button" class="music-button"></button>`;
  const button = App.$('.music-button', host);
  let playing = false, userChose = false, everPlayed = false;
  const paint = () => {
    button.innerHTML = App.icon(playing ? 'soundOn' : 'soundOff', 18);
    button.classList.toggle('on', playing);
    button.title = playing ? 'Tắt nhạc' : 'Bật nhạc';
    button.setAttribute('aria-label', button.title);
  };
  const play = () => audio.play().then(() => { playing = everPlayed = true; hideHint(); paint(); }).catch(() => { playing = false; paint(); });
  const pause = () => { audio.pause(); playing = false; paint(); };
  paint();

  host.addEventListener('click', () => { userChose = true; hideHint(); playing ? pause() : play(); });

  /* ---------- Tự phát ---------- */
  const auto = (e) => {
    if (userChose || everPlayed || !m.autoPlay || host.contains(e?.target)) return;
    play();
  };
  for (const ev of ['click', 'touchstart', 'touchend', 'keydown', 'pointerdown']) addEventListener(ev, auto, { passive: true });
  App.on('opened', () => { auto(); scheduleHint(); });

  /* Điện thoại: vuốt cuộn KHÔNG được tính là "chạm" nên trình duyệt chặn nhạc.
     Lần vuốt đầu ta tự cuộn thay (preventDefault) để lúc nhả tay nhạc phát được. */
  let drag = null;
  const canCapture = (target) => !everPlayed && !userChose && m.autoPlay && !App.isLocked()
    && navigator.userActivation?.hasBeenActive !== true
    && !target.closest?.('input,textarea,.placing,.signature-pad,.lightbox,.dialog');
  addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    drag = e.touches.length === 1 && canCapture(e.target)
      ? { x: t.clientX, y: t.clientY, last: t.clientY, on: false, pts: [] } : null;
  }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (!drag || e.touches.length !== 1 || !e.cancelable) { drag = null; return; }
    const t = e.touches[0], dx = t.clientX - drag.x, dy = t.clientY - drag.y;
    if (!drag.on) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return;
      if (Math.abs(dx) > Math.abs(dy)) { drag = null; return; }
      drag.on = true;
    }
    e.preventDefault();
    scrollBy({ top: drag.last - t.clientY, behavior: 'instant' });
    drag.last = t.clientY;
    drag.pts.push([e.timeStamp, t.clientY]);
  }, { passive: false });
  addEventListener('touchend', (e) => {
    const pts = drag?.on ? drag.pts.filter((p) => e.timeStamp - p[0] <= 100) : [];
    drag = null;
    if (pts.length < 2) return;
    const [a, b] = [pts[0], pts[pts.length - 1]];
    let v = Math.max(-8, Math.min(8, (a[1] - b[1]) / Math.max(1, b[0] - a[0]))), prev = performance.now(), stop = false;
    addEventListener('touchstart', () => { stop = true; }, { once: true, passive: true });
    requestAnimationFrame(function glide(now) { // quán tính sau khi nhả tay
      const dt = Math.min(32, now - prev); prev = now;
      if (stop || Math.abs(v) < 0.02) return;
      scrollBy({ top: v * dt, behavior: 'instant' });
      v *= Math.pow(0.998, dt);
      requestAnimationFrame(glide);
    });
  }, { passive: true });

  /* ---------- Gợi ý bật nhạc: hiện sau 6s rảnh tay, lần 2 sau 20s, mỗi lần 7s ---------- */
  const waits = [6000, 20000];
  let timer = 0, shown = 0;
  function hideHint() { clearTimeout(timer); host.classList.remove('hinting'); }
  function scheduleHint() {
    if (everPlayed || userChose || shown >= waits.length || !m.autoPlay) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      shown++;
      host.classList.add('hinting');
      timer = setTimeout(() => { hideHint(); scheduleHint(); }, 7000);
    }, waits[shown]);
  }
  for (const ev of ['pointerdown', 'touchmove', 'wheel', 'keydown']) {
    addEventListener(ev, () => { if (App.isOpen && !host.classList.contains('hinting')) scheduleHint(); }, { passive: true });
  }

  /* ---------- Ẩn tab thì dừng ---------- */
  let resume = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { resume = playing; if (playing) pause(); }
    else if (resume) play();
  });
};
