/* HAI KIỂU MỞ ẢNH VẼ BẰNG CANVAS: 'phac' bút chì vẽ rồi lên màu · 'quat' quạt gấp lại lộ ảnh
   App.fxCanvas[kiểu](khung ảnh, canvas) trả về { ready, idle(t), play(t, dt) -> true khi xong }, t tính bằng giây. */
(function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), TAU = Math.PI * 2;
  const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
  const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

  /* ---------- BÚT CHÌ ---------- */
  const DRAW = 4.6, SHADE = 2.3; // giây: đi nét, đánh bóng
  function pencil(x, px, py, lift, tilt) { // đầu chì đặt tại (px, py)
    x.save();
    x.globalAlpha = 0.2; x.translate(px + 4 + lift * 0.5, py + 3 + lift); x.rotate(tilt + 0.1);
    x.fillStyle = '#43060f'; x.beginPath(); x.moveTo(0, 0); x.lineTo(20, -5); x.lineTo(112, -4); x.lineTo(112, 5); x.lineTo(20, 5); x.fill();
    x.restore();
    x.save(); x.translate(px, py - lift); x.rotate(tilt);
    const body = x.createLinearGradient(0, -7, 0, 7);
    for (const [o, c] of [[0, '#d2364a'], [0.34, '#d2364a'], [0.35, '#a5142a'], [0.68, '#a5142a'], [0.69, '#720b1b']]) body.addColorStop(o, c);
    x.fillStyle = body; x.fillRect(24, -6.5, 72, 13);
    x.fillStyle = '#e9cfae'; x.beginPath(); x.moveTo(6, -1.8); x.lineTo(25, -6.5); x.quadraticCurveTo(21, -3.5, 25, -2.2); x.quadraticCurveTo(21, 0, 25, 2.2); x.quadraticCurveTo(21, 4, 25, 6.5); x.lineTo(6, 1.8); x.closePath(); x.fill();
    x.fillStyle = '#2c2228'; x.beginPath(); x.moveTo(0, 0); x.lineTo(7, -2); x.lineTo(7, 2); x.closePath(); x.fill();
    const f = x.createLinearGradient(0, -7, 0, 7);
    f.addColorStop(0, '#f4f6f8'); f.addColorStop(0.5, '#b8c0c7'); f.addColorStop(1, '#8c959d');
    x.fillStyle = f; x.fillRect(96, -6.8, 10, 13.6);
    x.fillStyle = '#f3dcd9'; x.beginPath(); x.moveTo(106, -6); x.quadraticCurveTo(118, -6, 118, 0); x.quadraticCurveTo(118, 6, 106, 6); x.fill();
    x.restore();
  }

  function phac(el, canvas) {
    const img = App.$('img', el), src = img.getAttribute('src'), data = window.SKETCH?.[src.split('/').pop().replace(/\.\w+$/, '')];
    if (!data) return null;
    const d = Math.min(2, devicePixelRatio || 1), W = el.clientWidth, H = el.clientHeight, x = canvas.getContext('2d');
    canvas.width = W * d; canvas.height = H * d;
    const mask = mk(W * d, H * d), m = mask.getContext('2d'), tmp = mk(W * d, H * d), y = tmp.getContext('2d');
    // đặt bức chì trùng khít cách ảnh thật được cắt (object-fit: cover + object-position)
    const s = Math.max(W / data.w, H / data.h);
    const [fx, fy] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const ox = (W - data.w * s) * fx, oy = (H - data.h * s) * fy;
    const seg = []; // [x0, y0, x1, y1, tổng dài, nhấc bút]
    let total = 0, lx = null, ly = 0;
    for (const p of data.s) {
      const at = (i) => [ox + p[i] * s, oy + p[i + 1] * s], inside = ([a, b]) => a > -6 && a < W + 6 && b > -6 && b < H + 6;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const A = at(i), B = at(i + 2);
        if (!inside(A) && !inside(B)) continue;
        const gap = lx === null ? 0 : Math.hypot(A[0] - lx, A[1] - ly);
        if (gap > 1) { total += Math.min(50, gap * 0.35); seg.push([lx, ly, ...A, total, true]); }
        total += Math.hypot(B[0] - A[0], B[1] - A[1]);
        seg.push([...A, ...B, total, false]);
        [lx, ly] = B;
      }
    }
    // đánh bóng: gạch chéo qua lại phủ kín khung
    const zig = [], step = 17, zl = [0];
    for (let k = 0; k * step < W + H; k++) { const c = k * step, p = [Math.min(c, W), Math.max(0, c - W)], q = [Math.max(0, c - H), Math.min(c, H)]; zig.push(...(k % 2 ? [p, q] : [q, p])); }
    for (let i = 1; i < zig.length; i++) zl.push(zl[i - 1] + Math.hypot(zig[i][0] - zig[i - 1][0], zig[i][1] - zig[i - 1][1]));
    let pic = null, si = 0, zi = 1;
    const pen = { x: W * 0.56, y: H * 0.36, l: 10 };
    m.scale(d, d); m.lineCap = m.lineJoin = 'round';
    const blobs = Array.from({ length: 26 }, (_, i) => ({ x: W * (0.5 + 0.42 * Math.sin(i * 2.4) * Math.sqrt(i / 26)), y: H * (0.42 + 0.5 * Math.cos(i * 2.4) * Math.sqrt(i / 26)), t: i * 0.03, r: W * (0.34 + 0.2 * Math.abs(Math.sin(i * 7.1))) }));
    const paint = () => { // giấy + phần chì đã vẽ
      x.setTransform(d, 0, 0, d, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      x.fillStyle = '#fdfcfa'; x.fillRect(0, 0, W, H);
      if (!pic) return;
      x.globalAlpha = 0.07; x.drawImage(pic, ox, oy, data.w * s, data.h * s); x.globalAlpha = 1;
      y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'copy'; y.drawImage(mask, 0, 0);
      y.globalCompositeOperation = 'source-in'; y.setTransform(d, 0, 0, d, 0, 0); y.drawImage(pic, ox, oy, data.w * s, data.h * s);
      x.drawImage(tmp, 0, 0, W, H);
    };
    return {
      ready: () => Promise.all([load(src.replace(/\.\w+$/, '-chi.webp')), img.decode().catch(() => {})]).then(([i]) => { pic = i; }),
      idle(t) { paint(); pencil(x, pen.x, pen.y, 8 + Math.sin(t * 2.4) * 5, -0.75 + Math.sin(t * 1.7) * 0.04); },
      play(t, dt) {
        let target, lift = 0;
        if (t < DRAW) {
          const at = (total * t) / DRAW;
          m.strokeStyle = '#000'; m.lineWidth = 8.5;
          while (si < seg.length && seg[si][4] <= at) {
            const q = seg[si++];
            if (!q[5]) { m.beginPath(); m.moveTo(q[0], q[1]); m.lineTo(q[2], q[3]); m.stroke(); }
          }
          const q = seg[Math.min(si, seg.length - 1)];
          target = [q[0], q[1]]; lift = q[5] ? 5 : 0;
        } else if (t < DRAW + SHADE) {
          const at = zl[zl.length - 1] * ((t - DRAW) / SHADE);
          m.strokeStyle = 'rgba(0,0,0,.85)'; m.lineWidth = step * 1.9;
          m.beginPath(); m.moveTo(...zig[zi - 1]);
          let n = 0;
          while (zi < zig.length && zl[zi] <= at) { m.lineTo(...zig[zi++]); n++; }
          if (n) m.stroke();
          const i = Math.min(zi, zig.length - 1), k = clamp((at - zl[i - 1]) / (zl[i] - zl[i - 1] || 1));
          target = [0, 1].map((j) => zig[i - 1][j] + (zig[i][j] - zig[i - 1][j]) * k);
        } else { target = [W + 90, H + 60]; lift = 22; }
        const f = 1 - Math.exp(-dt * (t < DRAW ? 26 : t < DRAW + SHADE ? 60 : 5));
        pen.x += (target[0] - pen.x) * f; pen.y += (target[1] - pen.y) * f; pen.l += (lift - pen.l) * (1 - Math.exp(-dt * 12));
        paint();
        const c = t - DRAW - SHADE + 0.15; // loang màu như màu nước
        if (c > 0) {
          x.globalCompositeOperation = 'destination-out';
          for (const b of blobs) {
            const g = ease(clamp((c - b.t) / 1.25)) * b.r;
            if (g < 1) continue;
            const rg = x.createRadialGradient(b.x, b.y, g * 0.3, b.x, b.y, g);
            rg.addColorStop(0, '#000'); rg.addColorStop(0.75, 'rgba(0,0,0,.75)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
            x.fillStyle = rg; x.beginPath(); x.arc(b.x, b.y, g, 0, TAU); x.fill();
          }
          const all = ease(clamp((c - 1.1) / 0.8));
          if (all) { x.globalAlpha = all; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
          x.globalCompositeOperation = 'source-over';
        }
        if (pen.x < W + 70) pencil(x, pen.x, pen.y, pen.l, -0.75 + Math.sin(t * 9) * 0.05);
        return c > 1.95;
      },
    };
  }

  /* ---------- QUẠT ---------- */
  function quat(el, canvas) {
    const d = Math.min(2, devicePixelRatio || 1), W = el.clientWidth, H = el.clientHeight, x = canvas.getContext('2d');
    canvas.width = W * d; canvas.height = H * d;
    const N = 20, SPAN = 2.72, R0 = W * 0.455, A0 = -SPAN / 2, UP = -Math.PI / 2; // 20 nan, xoè 156 độ
    const Q = 5, art = mk(R0 * 2 * Q, R0 * Q * 1.1), a = art.getContext('2d'), cx = R0, cy = R0 * 1.02;
    const ring = (r, w, col) => { a.strokeStyle = col; a.lineWidth = w; a.beginPath(); a.arc(cx, cy, r, UP + A0, UP - A0); a.stroke(); };
    const paintArt = (branch) => {
      a.setTransform(Q, 0, 0, Q, 0, 0); a.clearRect(0, 0, R0 * 2, R0 * 1.2);
      const g = a.createRadialGradient(cx, cy, R0 * 0.36, cx, cy, R0);
      g.addColorStop(0, '#8c0f22'); g.addColorStop(0.6, '#b3122a'); g.addColorStop(1, '#c9203a');
      a.save();
      a.beginPath(); a.arc(cx, cy, R0, UP + A0, UP - A0); a.arc(cx, cy, R0 * 0.37, UP - A0, UP + A0, true); a.closePath();
      a.fillStyle = g; a.fill(); a.clip();
      if (branch) {
        const w = R0 * 1.02, h = w * 0.633;
        a.drawImage(branch, cx - R0 * 0.99, cy - R0 * 0.98, w, h);
        a.save(); a.translate(cx * 2, 0); a.scale(-1, 1); a.drawImage(branch, cx - R0 * 0.99, cy - R0 * 0.98, w, h); a.restore();
      }
      a.restore();
      ring(R0 - 2, 3, '#f6ebe8'); ring(R0 - 8, 0.9, '#f3cfcf'); ring(R0 * 0.37 + 2, 2, '#f6ebe8'); ring(R0 * 0.37 + 7, 0.8, '#f3cfcf');
      a.fillStyle = '#fdf3f0'; a.beginPath(); a.arc(cx, cy - R0 * 0.7, R0 * 0.17, 0, TAU); a.fill();
      a.strokeStyle = '#c2122c'; a.lineWidth = 1; a.beginPath(); a.arc(cx, cy - R0 * 0.7, R0 * 0.145, 0, TAU); a.stroke();
      a.fillStyle = '#b3122a'; a.font = `700 ${R0 * 0.19}px serif`; a.textAlign = 'center'; a.textBaseline = 'middle'; a.fillText('囍', cx, cy - R0 * 0.69);
    };
    // cành đào trắng in trên giấy quạt
    const svg = App.flora('canhDao').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="570" ').replace('>', '><style>path{fill:none;stroke-linecap:round;stroke-linejoin:round}.fl-red{stroke:#fff3ef}.fl-silver{stroke:#f0bcbf}.fl-fill{fill:#a30f25}.fl-red.fl-fill{fill:#d9505f}.fl-soft{opacity:.4;fill:none}.fl-hatch{opacity:.5;fill:none}.fl-dot{fill:#fff}</style>');
    paintArt(null);
    load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)).then((i) => i && paintArt(i));

    // tâm (px, py), bán kính r, fold 0 = xoè hết, 1 = gấp lại về bên trái
    function fan(px, py, r, fold, rot) {
      const w = SPAN / N;
      x.save(); x.translate(px, py); x.rotate(rot); x.scale(r / R0, r / R0);
      for (let i = N - 1; i >= 0; i--) {
        const from = A0 + w * (i + 0.5), to = A0 + w * 0.5 + i * 0.006;
        x.save(); x.rotate(from + (to - from) * fold);
        x.fillStyle = i % 2 ? '#f1e2d8' : '#e2cabd'; // nan
        x.beginPath(); x.moveTo(-2.2, 8); x.lineTo(-R0 * 0.026, -R0 * 0.4); x.lineTo(R0 * 0.026, -R0 * 0.4); x.lineTo(2.2, 8); x.fill();
        x.save(); // giấy
        x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R0 + 1, UP - w / 2 - 0.004, UP + w / 2 + 0.004); x.closePath(); x.clip();
        x.rotate(-from); x.drawImage(art, -cx, -cy, art.width / Q, art.height / Q);
        x.restore();
        const g = x.createLinearGradient((-R0 * w) / 2, 0, (R0 * w) / 2, 0), dk = 0.16 + 0.3 * Math.sin(Math.PI * fold); // nếp gấp sáng tối
        g.addColorStop(0, `rgba(50,0,8,${dk})`); g.addColorStop(0.5, 'rgba(255,240,236,.1)'); g.addColorStop(1, `rgba(50,0,8,${dk * 0.4})`);
        x.fillStyle = g; x.beginPath(); x.arc(0, 0, R0, UP - w / 2, UP + w / 2); x.arc(0, 0, R0 * 0.37, UP + w / 2, UP - w / 2, true); x.fill();
        x.restore();
      }
      for (const e of [A0 - 0.012, A0 + (SPAN + 0.012) * (1 - fold)]) { // hai nan cái
        x.save(); x.rotate(e);
        const g = x.createLinearGradient(-5, 0, 5, 0);
        g.addColorStop(0, '#c6a7a0'); g.addColorStop(0.45, '#fff8f4'); g.addColorStop(1, '#b58f8a');
        x.fillStyle = g; x.beginPath(); x.moveTo(-2.6, 10); x.lineTo(-4.6, -R0 - 2); x.quadraticCurveTo(0, -R0 - 6, 4.6, -R0 - 2); x.lineTo(2.6, 10); x.fill();
        x.restore();
      }
      x.fillStyle = '#8c959d'; x.beginPath(); x.arc(0, 0, 4, 0, TAU); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(-1, -1, 1.6, 0, TAU); x.fill();
      x.restore();
    }
    function tassel(px, py, t, alpha) {
      const s = Math.sin(t * 1.8) * 7;
      x.save(); x.globalAlpha = alpha; x.translate(px, py); x.strokeStyle = '#c2122c'; x.lineWidth = 1.6; x.lineCap = 'round';
      x.beginPath(); x.moveTo(0, 8); x.quadraticCurveTo(s * 0.2, 22, s * 0.6, 32); x.stroke();
      x.fillStyle = '#b3122a'; x.beginPath(); x.arc(s * 0.6, 34, 4.4, 0, TAU); x.fill();
      for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(s * 0.6, 37); x.quadraticCurveTo(s * 0.8 + i * 1.4, 52, s * 1.2 + i * 1.5, 72 - Math.abs(i)); x.stroke(); }
      x.restore();
    }
    const silk = mk(W * d, H * d); // nền lụa trắng hoa văn sóng phía sau quạt
    {
      const c = silk.getContext('2d'), g = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, H * 0.7);
      c.scale(d, d); g.addColorStop(0, '#fffdfb'); g.addColorStop(1, '#eadfdc');
      c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(194,140,146,.26)'; c.lineWidth = 1;
      for (let j = 0; j < H / 20 + 2; j++) for (let i = -1; i < W / 40 + 1; i++) for (const r of [20, 13, 6]) { c.beginPath(); c.arc(i * 40 + (j % 2) * 20, j * 20, r, Math.PI, TAU); c.stroke(); }
    }
    const base = (cover) => { x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); if (cover) x.drawImage(silk, 0, 0, W, H); };
    const X = W / 2, Y = H * 0.66;
    return {
      ready: () => App.$('img', el).decode().catch(() => {}),
      idle(t) { base(true); tassel(X, Y, t, 1); fan(X, Y, R0, 0, Math.sin(t * 1.5) * 0.035); },
      play(t) { // quạt lớn dần phủ kín khung rồi gấp về bên trái
        const g = ease(clamp(t / 1.5)), f = ease(clamp((t - 1.75) / 3));
        base(t < 1.7);
        tassel(X, Y + g * 60, t, 1 - clamp(t / 0.5));
        x.globalAlpha = 1 - ease(clamp((t - 3.9) / 0.8));
        fan(X, Y + (H * 1.36 - Y) * g, R0 + (H * 1.62 - R0) * g, f, Math.sin(t * 1.5) * 0.035 * (1 - g));
        x.globalAlpha = 1;
        return t > 4.75;
      },
    };
  }

  App.fxCanvas = { phac, quat };
})();
