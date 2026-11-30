/* HẠT RƠI (tim, cánh hoa, tuyết...) vẽ trên canvas phủ toàn màn hình.
   chars: ký tự ('heart' = trái tim vẽ vector) · size: [nhỏ, lớn] px · speed: tốc độ rơi · drift: độ lượn ngang */
(function () {
  const TYPES = {
    hearts: { chars: ['♥', 'heart', '♡'], colors: ['#e8758a', '#d4546c', '#f0a0b0', '#c94060'], count: 20, size: [12, 24], speed: [0.6, 1.4], drift: [-0.4, 0.4], rotate: false, opacity: 0.7 },
    petals: { chars: ['✿', '❀', '🌸'], colors: ['#f9c1ce', '#f5a0b4', '#fab4c0', '#e8829a', '#fad0da'], count: 22, size: [10, 20], speed: [0.5, 1.2], drift: [-0.6, 0.6], rotate: true, opacity: 0.65 },
    rings: { chars: ['💍', '◯'], colors: ['#c9a84c', '#e2c060', '#d4af37', '#b8960c'], count: 14, size: [14, 22], speed: [0.4, 0.9], drift: [-0.3, 0.3], rotate: true, opacity: 0.6 },
    butterflies: { chars: ['🦋', '✦'], colors: ['#9b7fd4', '#c9a8e8', '#7a5cb0', '#b890d0'], count: 14, size: [14, 24], speed: [0.4, 0.8], drift: [-0.8, 0.8], rotate: false, opacity: 0.65 },
    snow: { chars: ['❄', '❅', '❆', '·', '•'], colors: ['#ffffff', '#e8f4ff', '#d0e8ff', '#c0d8f0'], count: 30, size: [8, 18], speed: [0.5, 1.1], drift: [-0.3, 0.3], rotate: true, opacity: 0.6 },
    stars: { chars: ['✦', '✧', '⋆', '✩', '★'], colors: ['#ffe066', '#ffd700', '#fff0a0', '#ffc060', '#fffacd'], count: 24, size: [8, 18], speed: [0.3, 0.8], drift: [-0.2, 0.2], rotate: true, opacity: 0.65 },
    leaves: { chars: ['🍂', '🍁'], colors: ['#d4811e', '#c06018', '#e8a040', '#b85010', '#e89030'], count: 18, size: [12, 22], speed: [0.5, 1.1], drift: [-0.5, 0.5], rotate: true, opacity: 0.7 },
  };
  const rand = (a, b) => Math.random() * (b - a) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  App.initEffects = () => {
    const opt = CONFIG.effects.falling, canvas = App.$('#falling');
    const base = TYPES[opt.type];
    if (!base || App.reducedMotion()) return canvas.remove();
    const t = { ...base, colors: opt.colors || base.colors, count: opt.count ?? base.count };
    const ctx = canvas.getContext('2d');
    const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    resize();
    addEventListener('resize', resize);

    const spawn = (first) => ({
      x: rand(0, canvas.width), y: first ? rand(-50, canvas.height) : rand(-120, -10),
      vx: rand(...t.drift), vy: rand(...t.speed), size: rand(...t.size),
      opacity: rand(t.opacity / 2, t.opacity), rotation: rand(0, Math.PI * 2),
      spin: t.rotate ? rand(-0.02, 0.02) : 0, char: pick(t.chars), color: pick(t.colors), fade: first ? 1 : 0,
    });
    const items = Array.from({ length: t.count }, () => spawn(true));

    (function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of items) {
        p.fade = Math.min(1, p.fade + 0.02);
        p.x += p.vx; p.y += p.vy; p.rotation += p.spin;
        p.vx = Math.max(2 * t.drift[0], Math.min(2 * t.drift[1], p.vx + rand(-0.01, 0.01)));
        if (p.y > canvas.height + 40) { Object.assign(p, spawn(false)); continue; }
        if (p.x < -40) p.x = canvas.width + 20;
        if (p.x > canvas.width + 40) p.x = -20;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity * p.fade;
        ctx.fillStyle = p.color;
        if (p.char === 'heart') {
          ctx.scale(1.1 * p.size, 1.1 * p.size);
          ctx.beginPath();
          ctx.moveTo(0, -0.21);
          ctx.bezierCurveTo(0, -0.57, -0.5, -0.57, -0.5, -0.16);
          ctx.bezierCurveTo(-0.5, 0.15, -0.2, 0.28, 0, 0.47);
          ctx.bezierCurveTo(0.2, 0.28, 0.5, 0.15, 0.5, -0.16);
          ctx.bezierCurveTo(0.5, -0.57, 0, -0.57, 0, -0.21);
          ctx.fill();
        } else {
          ctx.font = `${p.size}px serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.char, 0, 0);
        }
        ctx.restore();
      }
      requestAnimationFrame(frame);
    })();
  };
})();
