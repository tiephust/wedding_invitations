/* CẢNH RIÊNG TỪNG PHẦN (mỗi cảnh chỉ xuất hiện một lần trong thiệp)
   App.scene('cau') cầu Ô Thước · App.scene('den') thả đèn trời · đôi bướm ở phần cô dâu chú rể · pháo hoa trang kết
   App.fx(...)      kiểu mở ảnh lớn: 'hoa' | 'phac' | 'lat' | 'voan' | 'quat' (khai báo ở album trong config.js) */
(function () {
  const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t), TAU = Math.PI * 2;
  const S = () => CONFIG.effects.scenes || {};

  /* ---------- HTML ---------- */
  const clouds = (cls) => {
    let c = '';
    for (let i = 0; i < 9; i++) {
      const x = i * 60, y = i % 2 ? 0 : -10, r = i % 2 ? 34 : 42;
      c += `<circle cx="${x}" cy="${y}" r="${r}"/><circle class="ln" cx="${x}" cy="${y}" r="${r - 8}"/><circle class="ln" cx="${x}" cy="${y}" r="${r - 16}"/>`;
    }
    return `<svg class="scene-cloud ${cls}" viewBox="0 0 480 60" preserveAspectRatio="none" aria-hidden="true">${c}</svg>`;
  };
  App.scene = (name) => S()[name]?.enabled === false ? '' : `
    <div class="scene scene-${name}" data-scene="${name}">
      <canvas aria-hidden="true"></canvas>${clouds('top')}${name === 'cau' ? clouds('bottom') : ''}
      <p class="scene-words">${App.esc(S()[name]?.words || '')}</p>
    </div>`;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const FX = {
    hoa: () => many(16, (i) => `<i style="--r:${i < 8 ? i * 45 : i * 45 + 22.5}deg;--k:${i < 8 ? 1 : 0.68};--d:${i < 8 ? 0 : 1}"></i>`) + '<b></b>',
    phac: () => '<canvas></canvas>',
    lat: () => many(30, (i) => `<i style="--d:${(i % 5) + Math.floor(i / 5)}"></i>`),
    voan: () => '<i></i><b></b>',
    quat: () => '<canvas></canvas>',
  };
  App.fx = (name) => FX[name] ? `<span class="fx" aria-hidden="true">${FX[name]()}</span>` : '';

  /* ---------- Mở ảnh lớn ---------- */
  // kiểu vẽ bằng canvas (js/sketch.js): chuẩn bị khi sắp cuộn tới, nhúc nhích khi chờ, diễn khi thấy rõ
  function canvasPhoto(el, make) {
    const canvas = App.$('canvas', el), img = App.$('img', el);
    let fx = null, seen = false, go = false, ready = false, t = 0, last = 0, done = false, preparing = false;
    const end = () => { done = true; near.disconnect(); view.disconnect(); el.removeAttribute('data-fx'); el.classList.remove('fx-wait'); App.$('.fx', el)?.remove(); };
    const frame = (now) => {
      if (done || !seen) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      if (go && ready) { t += dt; if (fx.play(t, dt)) return end(); } else fx?.idle(now / 1000);
      requestAnimationFrame(frame);
    };
    const prepare = () => {
      if (fx || done) return;
      img.loading = 'eager';
      if (preparing) return;
      preparing = true;
      const start = () => requestAnimationFrame(() => requestAnimationFrame(() => { // ảnh tải xong mới biết chính xác nó được cắt ở đâu
        if (done) return;
        fx = make(el, canvas);
        if (!fx) return end();
        fx.ready().then(() => { ready = true; });
        fx.idle(0);
        canvas.parentNode.classList.add('live');
      }));
      img.decode().then(start, start);
    };
    el.classList.add('fx-wait');
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) prepare(); }, { rootMargin: '1200px 0px' });
    const view = new IntersectionObserver((es) => {
      const e = es[es.length - 1];
      if (!e.isIntersecting && e.boundingClientRect.bottom < 0) return end();
      if (e.isIntersecting && !seen) { prepare(); if (done) return; seen = true; last = performance.now(); requestAnimationFrame(frame); } else if (!e.isIntersecting) seen = false;
      if (e.intersectionRatio > 0.5) go = true;
    }, { threshold: [0, 0.52] });
    near.observe(el); view.observe(el);
  }
  function photos() {
    for (const el of App.$$('.photo[data-fx]')) {
      if (App.reducedMotion() || !('IntersectionObserver' in window)) { el.removeAttribute('data-fx'); continue; }
      const make = App.fxCanvas[el.dataset.fx];
      if (make) { canvasPhoto(el, make); continue; }
      el.classList.add('fx-wait');
      const img = App.$('img', el); // ảnh đang bị che thì trình duyệt không tự tải: tải trước khi cuộn gần tới
      new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); img.loading = 'eager'; } }, { rootMargin: '1500px 0px' }).observe(el);
      new IntersectionObserver(([e], io) => {
        const passed = !e.isIntersecting && e.boundingClientRect.bottom < 0;
        if (!e.isIntersecting && !passed) return;
        io.disconnect();
        const end = () => { el.removeAttribute('data-fx'); el.classList.remove('fx-wait', 'fx-go'); App.$('.fx', el).remove(); };
        if (passed) return end();
        img.loading = 'eager';
        const go = () => { el.classList.add('fx-go'); setTimeout(end, 4200); };
        img.decode ? img.decode().then(go, go) : go();
      }, { threshold: 0.42 }).observe(el);
    }
  }

  /* ---------- Khung canvas: chỉ chạy khi đang nhìn thấy ---------- */
  function stage(box, canvas, make) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, on = false, last = 0, api = null;
    const size = () => {
      const d = Math.min(2, devicePixelRatio || 1);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const frame = (now) => {
      if (!on) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      ctx.clearRect(0, 0, W, H);
      api.draw(dt, now / 1000);
      requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) {
        if (!api) { size(); api = make(ctx, () => [W, H]); }
        on = true; last = performance.now(); requestAnimationFrame(frame);
      } else if (!e.isIntersecting) on = false;
    }).observe(canvas);
    addEventListener('resize', size);
    return { get api() { return api; } };
  }
  // sprite sáng tròn mờ
  const glow = (rgb, r = 64) => {
    const c = document.createElement('canvas');
    c.width = c.height = r * 2;
    const x = c.getContext('2d'), g = x.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.25, `rgba(${rgb},.5)`); g.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2);
    return c;
  };
  const starfield = (n, hMax) => Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random() * hMax, r: rand(0.5, 1.6), f: rand(0.6, 2.4), o: rand(0, TAU) }));
  function drawStars(ctx, list, W, H, t) {
    ctx.fillStyle = '#fff';
    for (const s of list) { ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * s.f + s.o)); ctx.fillRect(s.x * W, s.y * H, s.r, s.r); }
    ctx.globalAlpha = 1;
  }
  const heart = (a) => [16 * Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];

  /* ---------- CẦU Ô THƯỚC: đàn chim bay tới kết thành cầu theo nhịp cuộn, hai người bước tới gặp nhau ---------- */
  function bridge(box) {
    stage(box, App.$('canvas', box), (ctx, dim) => {
      const N = 92, G = glow('255,236,226'), R = glow('255,96,96'), stars = starfield(90, 0.8);
      const birds = Array.from({ length: N }, (_, i) => {
        const u = i / (N - 1);
        return { u: clamp(u + rand(-0.006, 0.006)), row: i % 3, delay: (0.5 - Math.abs(u - 0.5)) * 0.9 + rand(0, 0.12), side: i % 2 ? 1 : -1, sx: rand(0.1, 0.7), sy: rand(-0.35, 0.65), bend: rand(-0.4, 0.4), f: rand(9, 13), o: rand(0, TAU), s: rand(0.8, 1.2), w: rand(0, 1) };
      });
      const dust = Array.from({ length: 120 }, () => ({ u: Math.random(), v: rand(-1, 1) * Math.random(), r: rand(0.4, 1.5), s: rand(0.008, 0.03) }));
      const sparks = [];
      let p = 0, met = 0, burst = false;
      const deck = (u, W, H) => [W * (0.06 + 0.88 * u), H * 0.71 - Math.sin(Math.PI * u) * H * 0.2];

      function bird(x, y, s, flap, dir, color) {
        ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.moveTo(9, -1.5); ctx.quadraticCurveTo(4, -4.2, -4, -1); ctx.lineTo(-13, 1.6); ctx.quadraticCurveTo(-3, 3.6, 5, 1.6); ctx.closePath(); ctx.fill();
        const h = flap * 11;
        ctx.beginPath(); ctx.moveTo(4, -1.4); ctx.quadraticCurveTo(0, -h * 0.9 - 1, -7, -h - 1); ctx.quadraticCurveTo(-4, -h * 0.35, -4, -0.6); ctx.closePath(); ctx.fill();
        ctx.globalAlpha *= 0.65;
        ctx.beginPath(); ctx.moveTo(4, -1.4); ctx.quadraticCurveTo(3, -h * 0.8 - 1, -1, -h * 1.05 - 1); ctx.quadraticCurveTo(0, -h * 0.3, -2, -0.6); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      function person(x, y, isBride, step, face) {
        const bob = Math.abs(Math.sin(step)) * 1.6, sw = Math.sin(step) * 3, hand = -22 - met * 3;
        ctx.drawImage(isBride ? R : G, x - 34, y - 60, 68, 68);
        ctx.save(); ctx.translate(x, y - bob); ctx.scale(face * 1.12, 1.12);
        const main = isBride ? '#c2122c' : '#f4efed', dark = isBride ? '#8c0f22' : '#cfd5da';
        ctx.fillStyle = '#fff'; ctx.fillRect(-4 + sw * 0.5, -8, 3.2, 8); ctx.fillRect(1 - sw * 0.5, -8, 3.2, 8);
        ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-5, -29); ctx.quadraticCurveTo(-11 - sw, -14, -10 - sw, -3); ctx.lineTo(2, -4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = main; ctx.beginPath(); ctx.moveTo(-5.5, -31); ctx.quadraticCurveTo(0, -34, 5, -31); ctx.quadraticCurveTo(4, -22, 6 + sw * 0.6, -4); ctx.lineTo(-7, -4); ctx.quadraticCurveTo(-5, -20, -5.5, -31); ctx.fill();
        ctx.strokeStyle = main; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1, -28); ctx.quadraticCurveTo(5, -23, 10, hand); ctx.stroke();
        ctx.fillStyle = '#f6d9c8'; ctx.beginPath(); ctx.arc(0.5, -37, 5.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(10.5, hand, 1.7, 0, TAU); ctx.fill();
        ctx.fillStyle = '#2a0a0e'; ctx.beginPath(); ctx.arc(-0.5, -38.4, 5.3, Math.PI * 0.75, Math.PI * 1.95); ctx.fill();
        if (isBride) { // mấn
          for (const [c, w] of [['#e0263d', 2.6], ['#fbe6dc', 0.8]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(-0.5, -39, 8, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); }
        } else { ctx.fillStyle = '#b3122a'; ctx.fillRect(-5.6, -43.4, 11.4, 3.6); } // khăn đóng
        ctx.restore();
      }
      return { draw(dt, t) {
        const [W, H] = dim(), r = box.getBoundingClientRect(), vh = innerHeight;
        const goal = clamp((vh * 0.92 - r.top) / (vh * 0.36 + r.height * 0.55));
        p += (goal - p) * (1 - Math.exp(-dt * 2.2));
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#16030a'); bg.addColorStop(0.55, '#3c0613'); bg.addColorStop(1, '#6d0a1a');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        drawStars(ctx, stars, W, H, t);
        // sông Ngân
        ctx.fillStyle = '#e8d8dc';
        for (const d of dust) {
          d.u = (d.u + d.s * dt) % 1;
          ctx.globalAlpha = 0.5 * (1 - Math.abs(d.v));
          ctx.fillRect(d.u * W, H * (0.52 - d.u * 0.34) + d.v * H * 0.14, d.r, d.r);
        }
        // trăng lên
        const mx = W / 2, my = H * (0.48 - 0.11 * ease(p)), mr = Math.min(76, H * 0.17);
        ctx.globalAlpha = 0.5 + 0.3 * p; ctx.drawImage(G, mx - mr * 2.6, my - mr * 2.6, mr * 5.2, mr * 5.2); ctx.globalAlpha = 1;
        const mg = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
        mg.addColorStop(0, '#fffaf6'); mg.addColorStop(1, '#e6d5d2');
        ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(160,110,115,.13)';
        for (const [a, b, c] of [[-0.3, -0.2, 0.22], [0.25, 0.1, 0.3], [-0.1, 0.45, 0.16], [0.35, -0.45, 0.13]]) { ctx.beginPath(); ctx.arc(mx + a * mr, my + b * mr, c * mr, 0, TAU); ctx.fill(); }
        // chim
        const k = clamp(p / 0.68);
        for (const b of birds) {
          const q = ease(clamp((k * 1.5 - b.delay) / 0.75)), n = 1 - q, land = q > 0.995, [dx, dy] = deck(b.u, W, H);
          const sx = W / 2 + b.side * W * (0.6 + b.sx), sy = H * b.sy, cx = (sx + dx) / 2 + b.bend * W * 0.3, cy = Math.min(sy, dy) - H * 0.15 + b.bend * H * 0.4;
          const ty = dy + b.row * 8 + Math.sin(t * 1.7 + b.o) * 1.4;
          const x = n * n * sx + 2 * n * q * cx + q * q * dx, y = n * n * sy + 2 * n * q * cy + q * q * ty + n * Math.sin(t * 3 + b.o) * 5;
          const flap = land ? 0.25 + 0.3 * Math.max(0, Math.sin(t * 2.2 + b.o)) : Math.sin(t * b.f + b.o);
          ctx.globalAlpha = 0.96;
          bird(x, y, (0.75 + 0.35 * n) * b.s, flap, land ? (b.u < 0.5 ? 1 : -1) : -b.side, b.w < 0.72 ? (b.row ? '#d8dde2' : '#fbf4f1') : '#e98a92');
        }
        ctx.globalAlpha = 1;
        // hai người
        const w = ease(clamp((p - 0.56) / 0.36)), gap = 14.5 / (W * 0.88);
        met = clamp((w - 0.9) / 0.1);
        if (p > 0.5) {
          ctx.globalAlpha = clamp((p - 0.5) / 0.08);
          const u = 0.03 + (0.47 - gap) * w, st = w > 0.985 ? 0 : w * 46;
          const [xl, yl] = deck(u, W, H), [xr, yr] = deck(1 - u, W, H);
          person(xl, yl - 4, false, st, 1); person(xr, yr - 4, true, st, -1);
          ctx.globalAlpha = 1;
        }
        if (met > 0.95 && !burst) {
          burst = true;
          for (let i = 0; i < 70; i++) { const [hx, hy] = heart((i / 70) * TAU); sparks.push({ x: mx, y: H * 0.4, vx: hx * 9 + rand(-4, 4), vy: hy * 9 + rand(-4, 4), l: 1, c: i % 3 ? '#ff6b74' : '#fff' }); }
        }
        if (met < 0.3) burst = false;
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.l -= dt * 0.42;
          if (s.l <= 0) { sparks.splice(i, 1); continue; }
          s.vx *= 1 - dt * 1.5; s.vy *= 1 - dt * 1.5; s.vy += 6 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
          ctx.globalAlpha = s.l; ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, 1.2 + s.l * 1.4, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
        box.classList.toggle('lit', p > 0.86);
      } };
    });
  }

  /* ---------- ĐÈN TRỜI: chạm để thả thêm một ngọn mang lời chúc ---------- */
  function lanterns(box) {
    const wishes = S().den?.wishes || [];
    let wi = 0;
    const st = stage(box, App.$('canvas', box), (ctx, dim) => {
      const stars = starfield(70, 0.7), G = glow('255,120,84');
      const font = (n) => getComputedStyle(document.documentElement).getPropertyValue(n) || 'serif';
      const sprite = (word) => { // thân đèn vẽ sẵn
        const c = document.createElement('canvas');
        c.width = 120; c.height = 160;
        const x = c.getContext('2d'), g = x.createLinearGradient(0, 10, 0, 150);
        g.addColorStop(0, '#b8182c'); g.addColorStop(0.55, '#ea4a40'); g.addColorStop(1, '#ffd2a8');
        x.fillStyle = g; x.beginPath(); x.moveTo(60, 8); x.bezierCurveTo(104, 8, 116, 40, 108, 76); x.quadraticCurveTo(100, 112, 88, 146); x.quadraticCurveTo(60, 154, 32, 146); x.quadraticCurveTo(20, 112, 12, 76); x.bezierCurveTo(4, 40, 16, 8, 60, 8); x.fill();
        x.strokeStyle = 'rgba(110,6,20,.35)'; x.lineWidth = 1.4;
        for (const a of [30, 60, 90]) { x.beginPath(); x.moveTo(60, 8); x.quadraticCurveTo(a < 60 ? 14 : a > 60 ? 106 : 60, 70, 60 + (a - 60) * 0.72, 148); x.stroke(); }
        x.strokeStyle = '#7d1020'; x.lineWidth = 3; x.beginPath(); x.ellipse(60, 146, 28, 5, 0, 0, TAU); x.stroke();
        x.fillStyle = '#fff3e2'; x.beginPath(); x.ellipse(60, 138, 9, 12, 0, 0, TAU); x.fill();
        x.fillStyle = '#fff0e6'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = word === '囍' ? '700 46px serif' : `54px ${font('--font-mono')}`;
        x.fillText(word, 60, 72);
        return c;
      };
      const kinds = ['囍', ...CONFIG.monogram].map(sprite);
      const spawn = (y, o) => ({ x: rand(0.04, 0.96), y, z: rand(0.28, 1), o: rand(0, TAU), k: Math.floor(rand(0, kinds.length)), v: rand(16, 26), ...o });
      const list = Array.from({ length: 24 }, () => spawn(rand(0, 1.1))).sort((a, b) => a.z - b.z);
      const after = box.previousElementSibling?.matches('.scene-cau');
      const wordFont = '500 16px ' + getComputedStyle(box).fontFamily;
      return {
        add(px, py) {
          const [W, H] = dim();
          if (list.filter((l) => l.born !== undefined).length > 18) return;
          list.push(spawn(py / H, { x: px / W, z: 1.05, v: 34, born: 0, word: wishes.length ? wishes[wi++ % wishes.length] : '' }));
        },
        draw(dt, t) {
          const [W, H] = dim(), bg = ctx.createLinearGradient(0, 0, 0, H);
          bg.addColorStop(0, after ? '#6d0a1a' : '#1c030a'); if (after) bg.addColorStop(0.34, '#2b0510'); bg.addColorStop(0.6, '#42071a'); bg.addColorStop(1, '#5c0413');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
          drawStars(ctx, stars, W, H, t);
          for (let i = list.length - 1; i >= 0; i--) {
            const l = list[i];
            l.y -= (l.v * l.z * dt) / H;
            if (l.born !== undefined) l.born += dt;
            if (l.y > -0.2) continue;
            if (l.born !== undefined) list.splice(i, 1); else Object.assign(l, { x: rand(0.04, 0.96), y: 1.15 });
          }
          for (const l of list) {
            const w = 50 * l.z * (l.born === undefined ? 1 : ease(clamp(l.born / 0.8))), h = w * 1.333;
            const x = l.x * W + Math.sin(t * 0.5 + l.o) * 14 * l.z, y = l.y * H, a = 0.35 + 0.65 * Math.min(1, l.z);
            const gl = w * (1.9 + 0.12 * Math.sin(t * 7 + l.o * 3));
            ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.8 + l.o) * 0.07);
            ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.55; ctx.drawImage(G, -gl, -gl + h * 0.2, gl * 2, gl * 2);
            ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; ctx.drawImage(kinds[l.k], -w / 2, -h / 2, w, h);
            ctx.restore();
          }
          if (after) { // liền mạch với cảnh cầu phía trên: đèn bay tới đó thì tan vào quầng đỏ
            const top = ctx.createLinearGradient(0, 0, 0, 110);
            top.addColorStop(0, '#6d0a1a'); top.addColorStop(1, 'rgba(109,10,26,0)');
            ctx.globalAlpha = 1; ctx.fillStyle = top; ctx.fillRect(0, 0, W, 110);
          }
          // chân trời hoà vào nền chương ảnh
          const fade = ctx.createLinearGradient(0, H - 130, 0, H);
          fade.addColorStop(0, 'rgba(92,4,19,0)'); fade.addColorStop(0.75, 'rgba(92,4,19,.92)'); fade.addColorStop(1, '#5c0413');
          ctx.globalAlpha = 1; ctx.fillStyle = fade; ctx.fillRect(0, H - 130, W, 130);
          for (const l of list) {
            if (!l.word) continue;
            const w = 50 * l.z, h = w * 1.333, x = l.x * W + Math.sin(t * 0.5 + l.o) * 14 * l.z, y = l.y * H;
            ctx.globalAlpha = clamp(l.born * 1.2) * clamp((l.y + 0.1) * 5);
            ctx.font = wordFont; ctx.textAlign = 'center'; ctx.fillStyle = '#fff1ea';
            const half = ctx.measureText(l.word).width / 2 + 8;
            ctx.shadowColor = '#2b0409'; ctx.shadowBlur = 6; ctx.fillText(l.word, clamp(x, half, W - half), y + h / 2 + 22); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
          }
          ctx.globalAlpha = 1;
        },
      };
    });
    box.addEventListener('click', (e) => { const r = box.getBoundingClientRect(); st.api?.add(e.clientX - r.left, e.clientY - r.top); box.classList.add('touched'); });
  }

  /* ---------- ĐÔI BƯỚM (Lương Sơn Bá – Chúc Anh Đài): quấn quýt bay từ ảnh chú rể sang ảnh cô dâu ---------- */
  function butterflies(wrap) {
    const pics = App.$$('.person-photo', wrap);
    if (pics.length < 2) return;
    const wing = '<svg viewBox="0 0 40 60"><path class="w1" d="M1,30 C6,8 22,-2 34,3 C42,8 38,24 26,30 C16,34 8,33 1,31 Z"/><path class="w2" d="M1,31 C12,32 26,34 28,42 C30,52 18,58 11,52 C5,46 2,38 1,31 Z"/><path class="wl" d="M2,30 C12,20 20,10 32,6 M2,30 C14,24 24,20 34,16 M2,32 C12,36 18,42 19,52"/><circle class="wd" cx="31" cy="9" r="2"/><circle class="wd" cx="33" cy="16" r="1.5"/><circle class="wd" cx="20" cy="49" r="1.8"/></svg>';
    const layer = document.createElement('div');
    layer.className = 'fly-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = ['a', 'b'].map((c) => `<div class="fly fly-${c}"><div class="fly-in"><span class="wing l">${wing}</span><span class="wing r">${wing}</span><u></u></div></div>`).join('');
    wrap.append(layer);
    const flies = App.$$('.fly', layer).map((el, i) => ({ el, i, x: 0, y: 0, a: 0, dust: 0 }));
    let p = 0, on = false, last = 0, pts = [];
    const measure = () => {
      const x = [0, 0], y = [0, 0], [g, b] = pics, W = wrap.clientWidth;
      pics.forEach((e, i) => { for (let o = e; o && o !== wrap; o = o.offsetParent) { x[i] += o.offsetLeft; y[i] += o.offsetTop; } });
      pts = [[-40, y[0] + 10], [x[0] + g.offsetWidth * 0.35, y[0] - 14], [x[0] + g.offsetWidth * 0.9, y[0] + g.offsetHeight * 0.3], [W * 0.82, y[0] + g.offsetHeight * 0.82], [W * 0.42, y[0] + g.offsetHeight + 14],
        [W * 0.2, y[1] + b.offsetHeight * 0.35], [x[1] - 6, y[1] + b.offsetHeight * 0.62], [x[1] + b.offsetWidth * 0.3, y[1] + b.offsetHeight * 0.2], [x[1] + b.offsetWidth * 0.5, y[1] - 4]];
    };
    const at = (t) => { // đường cong Catmull-Rom
      const n = pts.length - 1, s = clamp(t) * n, i = Math.min(n - 1, Math.floor(s)), f = s - i;
      const [a, b, c, d] = [-1, 0, 1, 2].map((k) => pts[clamp(i + k, 0, n)]);
      return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3));
    };
    const frame = (now) => {
      if (!on) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016), t = now / 1000, r = wrap.getBoundingClientRect();
      last = now;
      const goal = clamp((innerHeight * 0.8 - r.top) / (r.height * 0.95));
      p += clamp(goal - p, -0.3 * dt, 0.3 * dt); // bay tà tà, không giật theo cuộn
      const rest = ease(clamp((p - 0.9) / 0.1)), [cx, cy] = at(p);
      for (const f of flies) {
        const s = f.i ? Math.PI : 0, o = (1 - rest) * 30;
        const x = cx + Math.cos(t * 1.9 + s) * o + rest * (f.i ? 30 : -30);
        const y = cy + Math.sin(t * 2.6 + s) * o * 0.7 + (1 - rest) * Math.sin(t * 9 + s) * 2.5 + rest * (f.i ? -3 : 5);
        const vx = x - f.x, sp = Math.hypot(vx, y - f.y) / dt;
        f.x = x; f.y = y;
        f.a += ((rest > 0.9 ? (f.i ? -18 : 20) : clamp(vx * 12, -55, 55)) - f.a) * (1 - Math.exp(-dt * 4));
        f.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${f.a.toFixed(1)}deg)`;
        f.el.classList.toggle('rest', rest > 0.95);
        f.dust -= dt;
        if (sp > 25 && f.dust < 0) {
          f.dust = 0.13;
          const d = document.createElement('s');
          d.className = f.i ? 'b' : 'a';
          d.style.cssText = `left:${x + rand(-8, 8)}px;top:${y + rand(-8, 8)}px`;
          layer.append(d);
          setTimeout(() => d.remove(), 1500);
        }
      }
      requestAnimationFrame(frame);
    };
    addEventListener('resize', measure);
    addEventListener('load', measure);
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { measure(); on = true; last = performance.now(); requestAnimationFrame(frame); } else if (!e.isIntersecting) on = false;
    }).observe(wrap);
  }

  /* ---------- PHÁO HOA trang kết: hoa cúc, trái tim, chữ T & A, liễu rủ. Chạm để bắn thêm ---------- */
  function fireworks(foot) {
    const canvas = document.createElement('canvas');
    canvas.className = 'fire';
    canvas.setAttribute('aria-hidden', 'true');
    App.$('.footer-overlay', foot).after(canvas);
    const st = stage(foot, canvas, (ctx, dim) => {
      const COL = ['#ff5a67', '#ffffff', '#ffd9d4', '#d7dee4', '#e0263d'], parts = [], shells = [];
      const letter = (ch) => {
        const c = document.createElement('canvas');
        c.width = c.height = 90;
        const x = c.getContext('2d'), out = [];
        x.font = '600 84px ' + getComputedStyle(document.documentElement).getPropertyValue('--font-g4-ergisa') + ',serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 45, 48);
        const d = x.getImageData(0, 0, 90, 90).data;
        for (let j = 0; j < 90; j += 4) for (let i = 0; i < 90; i += 4) if (d[(j * 90 + i) * 4 + 3] > 120) out.push([(i - 45) / 3, (j - 45) / 3]);
        return out;
      };
      const seq = ['cuc', 'tim', CONFIG.monogram[0], CONFIG.monogram[1], 'cuc', 'lieu'];
      let next = 0.3, n = 0;
      const launch = (x, y) => { shells.push({ tx: x, ty: y, t: 0, kind: seq[n % seq.length], c: COL[n % COL.length] }); n++; };
      const boom = (s) => {
        const add = (vx, vy, o) => parts.push({ x: s.tx, y: s.ty, px: s.tx, py: s.ty, vx, vy, l: 1, d: 0.55, c: s.c, g: 26, ...o });
        if (s.kind === 'tim') for (let i = 0; i < 64; i++) { const [a, b] = heart((i / 64) * TAU); add(a * 7.5, b * 7.5, { c: i % 4 ? '#ff4a5c' : '#fff', d: 0.42, g: 12 }); }
        else if (s.kind === 'lieu') for (let i = 0; i < 70; i++) { const a = rand(0, TAU), v = rand(30, 130); add(Math.cos(a) * v, Math.sin(a) * v, { d: 0.32, g: 46, c: '#ffe3da' }); }
        else if (s.kind === 'cuc') for (let i = 0; i < 84; i++) { const a = (i / 84) * TAU * 3, v = [70, 118, 165][i % 3]; add(Math.cos(a) * v, Math.sin(a) * v, { c: ['#ff8a8f', '#fff', s.c][i % 3] }); }
        else for (const [a, b] of letter(s.kind)) add(a * 8, b * 8, { d: 0.36, g: 5, c: '#fff4f0', dot: true });
      };
      return {
        launch,
        draw(dt) {
          const [W, H] = dim();
          next -= dt;
          if (next < 0 && parts.length < 420) { next = rand(1.1, 1.7); launch(W * rand(0.24, 0.76), rand(90, 225)); }
          ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
          for (let i = shells.length - 1; i >= 0; i--) {
            const s = shells[i];
            s.t += dt / 0.95;
            const e = 1 - (1 - clamp(s.t)) ** 2.4, y = H * 0.8 + (s.ty - H * 0.8) * e;
            ctx.globalAlpha = 0.9; ctx.strokeStyle = '#ffe6dd'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(s.tx, y); ctx.lineTo(s.tx + Math.sin(s.t * 14) * 1.5, y + 22 * (1 - e) + 5); ctx.stroke();
            if (s.t >= 1) { shells.splice(i, 1); boom(s); }
          }
          for (let i = parts.length - 1; i >= 0; i--) {
            const q = parts[i];
            q.l -= dt * q.d;
            if (q.l <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
            const k = Math.exp(-dt * 1.7);
            q.vx *= k; q.vy = q.vy * k + q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt;
            const lag = q.dot ? 0.75 : 0.18;
            q.px += (q.x - q.px) * lag; q.py += (q.y - q.py) * lag;
            ctx.globalAlpha = q.l < 0.35 ? (q.l / 0.35) * rand(0.6, 1) : 1; ctx.strokeStyle = q.c; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(q.px, q.py); ctx.lineTo(q.x, q.y + 0.1); ctx.stroke();
          }
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        },
      };
    });
    foot.addEventListener('click', (e) => { const r = canvas.getBoundingClientRect(); st.api?.launch(e.clientX - r.left, Math.min(e.clientY - r.top, 240)); });
  }

  App.initScenes = () => {
    photos();
    if (App.reducedMotion() || !('IntersectionObserver' in window)) return App.$$('.scene').forEach((e) => e.remove());
    App.$$('[data-scene="cau"]').forEach(bridge);
    App.$$('[data-scene="den"]').forEach(lanterns);
    if (S().buom !== false) App.$$('.groom-bride').forEach(butterflies);
    if (S().phaoHoa !== false) App.$$('.app-footer').forEach(fireworks);
  };
})();
