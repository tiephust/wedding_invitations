/* TUNG HOA: nhấn đúp vào chỗ trống trên màn hình thì hoa bung ra từ đó;
   lâu lâu hai bên màn hình tự tung một đợt. Chỉnh ở config.js → effects.toss. Gọi tay: App.toss(x, y) */
App.initToss = () => {
  const cfg = CONFIG.effects.toss || {};
  if (cfg.enabled === false || App.reducedMotion()) return;
  const rand = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  canvas.id = 'toss';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  /* ---------- Vẽ sẵn từng loại hoa ra ảnh nhỏ ---------- */
  const sprite = (draw) => {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const x = c.getContext('2d');
    x.translate(48, 48);
    draw(x);
    return c;
  };
  const petal = (a, b) => sprite((x) => {
    const g = x.createLinearGradient(0, -40, 0, 40);
    g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g;
    x.beginPath(); x.moveTo(0, 40); x.bezierCurveTo(-36, 20, -30, -26, 0, -40); x.bezierCurveTo(30, -26, 36, 20, 0, 40); x.fill();
    x.strokeStyle = 'rgba(90,4,20,.22)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, 32); x.quadraticCurveTo(5, 0, 0, -28); x.stroke();
  });
  const bloom = (n, a, b, heart) => sprite((x) => {
    for (let i = 0; i < n; i++) {
      x.save(); x.rotate((i / n) * TAU);
      const g = x.createLinearGradient(0, 0, 0, -44);
      g.addColorStop(0, a); g.addColorStop(1, b);
      x.fillStyle = g; x.strokeStyle = 'rgba(90,4,20,.18)'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-25, -12, -20, -42, 0, -44); x.bezierCurveTo(20, -42, 25, -12, 0, 0); x.fill(); x.stroke();
      x.restore();
    }
    x.fillStyle = heart;
    x.beginPath(); x.arc(0, 0, 8, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(Math.cos((i / 6) * TAU) * 11, Math.sin((i / 6) * TAU) * 11, 1.8, 0, TAU); x.fill(); }
  });
  const petals = [petal('#e0566a', '#a50f26'), petal('#f7c9cc', '#e58a96'), petal('#ffffff', '#f1dcdc'), petal('#c2122c', '#74091a')];
  const blooms = [bloom(5, '#c2122c', '#f0a0a8', '#f6d9a8'), bloom(6, '#f3c3c8', '#ffffff', '#c2122c'), bloom(5, '#8c1226', '#d84a5e', '#fff0e2')];

  let list = [], raf = 0, last = 0, D = 1, W = 0, H = 0;
  const size = () => {
    D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    canvas.width = W * D; canvas.height = H * D;
  };
  const frame = (now) => {
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    list = list.filter((p) => (p.t += dt) < p.life && p.y < H + 40);
    for (const p of list) {
      if (p.t < 0) continue;
      const drag = Math.exp(-dt * 1.9);
      p.vx *= drag; p.vy = p.vy * drag + 420 * dt; // bung nhanh rồi lả tả rơi
      p.x += (p.vx + Math.sin(p.t * p.f + p.o) * 34) * dt; p.y += p.vy * dt;
      const a = p.r + p.spin * p.t, s = p.s * Math.min(1, 0.3 + p.t * 5), flip = p.flat ? 1 : 0.35 + 0.65 * Math.abs(Math.cos(p.o + p.t * p.f));
      ctx.setTransform(D, 0, 0, D, p.x * D, p.y * D);
      ctx.rotate(a); ctx.scale(flip, 1);
      ctx.globalAlpha = Math.min(1, (p.life - p.t) * 1.6);
      ctx.drawImage(p.img, -s / 2, -s / 2, s, s);
    }
    raf = list.length ? requestAnimationFrame(frame) : 0;
    if (!raf) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  /* dir = hướng tung (radian), spread = độ xoè, power = lực */
  const burst = (x, y, n, dir, spread, power) => {
    if (list.length > 150) return;
    for (let i = 0; i < n; i++) {
      const whole = i % 4 === 0, a = dir + rand(-spread, spread), v = power * rand(0.35, 1), set = whole ? blooms : petals;
      list.push({
        img: set[Math.floor(Math.random() * set.length)], flat: whole, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: whole ? rand(20, 34) : rand(13, 23),
        r: rand(0, TAU), spin: rand(-3, 3), f: rand(1.6, 3.4), o: rand(0, TAU), t: -rand(0, 0.12), life: rand(2.6, 4.2),
      });
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  };
  App.toss = (x = innerWidth / 2, y = innerHeight * 0.55) => { burst(x, y, 22, 0, Math.PI, 420); burst(x, y, 16, -Math.PI / 2, 0.8, 760); };
  const cannons = () => {
    const k = Math.min(1.25, H / 760);
    burst(-6, H * 0.8, 20, -1.05, 0.34, 1050 * k);
    burst(W + 6, H * 0.8, 20, -Math.PI + 1.05, 0.34, 1050 * k);
  };
  size();
  addEventListener('resize', size);

  /* ---------- Nhấn đúp ---------- */
  if (cfg.doubleTap !== false) {
    const skip = 'a,button,input,textarea,select,label,.signature-board,.guestbook-workflow,.lightbox,.dialog,[role=dialog]';
    let down = null, prev = null;
    addEventListener('pointerdown', (e) => { down = e.isPrimary && !e.button ? { x: e.clientX, y: e.clientY, at: e.timeStamp } : null; }, { passive: true });
    addEventListener('pointerup', (e) => {
      const d = down;
      down = null;
      if (!d || App.isLocked() || e.target.closest?.(skip) || e.timeStamp - d.at > 350 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) { prev = null; return; }
      if (prev && e.timeStamp - prev.at < 380 && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 48) {
        prev = null;
        getSelection()?.removeAllRanges();
        App.toss(e.clientX, e.clientY);
      } else prev = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    }, { passive: true });
  }

  /* ---------- Lâu lâu tự tung ---------- */
  const every = Number(cfg.everySeconds) || 0;
  if (every) {
    const busy = () => document.hidden || App.isLocked() || App.$('.guestbook-workflow') || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '');
    App.on('opened', () => setInterval(() => { if (!busy()) cannons(); }, every * 1000));
  }
};
