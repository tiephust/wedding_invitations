/* HOA PHÁC THẢO: tulip + hoa đào (hai loài gắn với tuổi Sửu), vẽ bằng SVG nên tự "phác" từng nét khi cuộn tới.
   Màu nét: --flora-red (hoa), --flora-silver (lá, cành) trong css/identity.css.
   Thêm/bớt hoa: sửa các bố cục trong ART ở cuối file. */
(function () {
  let seed = 7, order = 0;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const j = (v, a = 1.2) => +(v + (rnd() - 0.5) * a).toFixed(1);
  const P = (d, cls, w = 1) => `<path pathLength="1" class="${cls}" d="${d}" stroke-width="${w}" style="--i:${order++}"/>`;
  // một nét chính + một nét mờ lệch nhẹ, cho ra cảm giác bút chì
  const sketch = (d, cls, w = 1.15) => P(d, cls + ' fl-fill', w) + P(d.replace(/-?\d+(\.\d+)?/g, (n) => j(+n, 1.7)), cls + ' fl-soft', w * 0.6);
  const G = (x, y, s, r, html, flip) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})">${html}</g>`;

  function tulip(x, y, s = 1, r = 0, kind = 'cup', flip = false) {
    let o = '';
    const C = 'fl-red', H = (d) => P(d, 'fl-red fl-hatch', 0.55);
    if (kind === 'cup') {
      o += sketch('M-14,-60 C-27,-80 -22,-101 -13,-112 C-4,-104 2,-92 4,-78', C);
      o += sketch('M10,-76 C10,-92 16,-104 22,-110 C28,-98 29,-82 22,-64', C);
      o += sketch('M-2,0 C-34,-2 -50,-34 -44,-70 C-43,-84 -40,-95 -37,-105 C-24,-96 -13,-82 -9,-62 C-5,-38 -4,-16 -2,0 Z', C);
      o += sketch('M2,0 C33,-3 50,-32 45,-66 C44,-80 42,-91 40,-101 C27,-93 16,-80 12,-60 C7,-38 5,-16 2,0 Z', C);
      o += H('M-8,-10 C-26,-28 -38,-56 -37,-90') + H('M-6,-8 C-20,-26 -28,-50 -28,-76') + H('M-12,-8 C-32,-22 -42,-46 -41,-66');
      o += H('M8,-10 C25,-28 38,-54 38,-86') + H('M12,-10 C32,-24 42,-44 42,-62') + H('M7,-8 C20,-28 28,-48 29,-72');
      o += sketch('M0,0 C-22,-8 -30,-44 -22,-66 C-17,-80 -8,-88 2,-97 C12,-87 22,-76 25,-62 C30,-38 20,-8 0,0 Z', C, 1.3);
      o += H('M0,-4 C-3,-30 -3,-60 1,-88') + H('M-3,-6 C-12,-28 -14,-50 -8,-74') + H('M4,-6 C13,-26 16,-48 11,-72');
      o += H('M-6,-8 C-18,-24 -21,-42 -18,-60') + H('M7,-8 C18,-22 22,-40 21,-56') + H('M-1,-40 C-2,-56 -1,-70 0,-80');
    } else if (kind === 'open') {
      o += sketch('M-26,-64 C-30,-88 -12,-110 0,-121 C14,-110 30,-90 26,-64', C);
      o += H('M0,-70 C-2,-86 -2,-100 0,-114') + H('M-8,-70 C-14,-84 -12,-98 -6,-108') + H('M9,-70 C14,-84 13,-96 7,-106');
      for (const [a, b] of [[-11, -92], [-4, -98], [4, -97], [11, -91]]) o += P(`M${a * 0.3},-60 C${a * 0.5},-74 ${a},-80 ${a},${b + 6}`, 'fl-silver', 0.8) + P(`M${a},${b + 7} c-3,-2 -3,-8 0,-11 c3,3 3,9 0,11 Z`, 'fl-red fl-fill', 0.9);
      o += sketch('M0,0 C-26,-4 -40,-30 -41,-52 C-42,-70 -58,-84 -74,-88 C-58,-99 -36,-94 -26,-78 C-15,-60 -6,-30 0,0 Z', C);
      o += sketch('M0,0 C27,-5 41,-28 42,-50 C43,-66 56,-80 70,-86 C56,-96 37,-90 27,-75 C16,-58 6,-30 0,0 Z', C);
      o += H('M-6,-8 C-26,-30 -30,-72 -62,-88') + H('M-9,-9 C-30,-28 -36,-60 -50,-82') + H('M6,-8 C26,-30 32,-68 60,-86') + H('M9,-9 C30,-28 37,-56 48,-78');
      o += sketch('M0,0 C-22,-8 -31,-38 -25,-57 C-20,-69 -10,-76 1,-84 C12,-75 23,-68 27,-55 C31,-36 20,-8 0,0 Z', C, 1.3);
      o += H('M0,-4 C-3,-28 -3,-54 1,-76') + H('M-4,-6 C-15,-24 -19,-44 -13,-64') + H('M4,-6 C15,-24 20,-42 15,-62') + H('M-7,-6 C-20,-20 -25,-38 -22,-52') + H('M8,-6 C20,-20 25,-36 23,-50');
    } else {
      o += sketch('M-8,-56 C-15,-74 -8,-92 -3,-100 C2,-94 6,-86 7,-76', C);
      o += sketch('M0,0 C-19,-6 -25,-38 -15,-64 C-10,-78 -2,-86 3,-92 C9,-82 15,-74 17,-60 C22,-36 16,-6 0,0 Z', C, 1.2);
      o += P('M-2,-2 C-12,-24 -8,-56 3,-90', 'fl-red', 0.8) + H('M2,-4 C10,-26 12,-46 10,-66') + H('M-6,-8 C-16,-24 -16,-42 -13,-56') + H('M0,-6 C2,-30 4,-52 5,-74');
    }
    return G(x, y, s, r, o, flip);
  }

  // cuống: hai nét gần song song từ gốc (x0,y0) lên hoa (x1,y1)
  const stem = (x0, y0, cx, cy, x1, y1, w = 2.4) =>
    P(`M${x0 - w},${y0} Q${cx - w},${cy} ${x1 - w * 0.6},${y1}`, 'fl-silver', 1) + P(`M${x0 + w},${y0} Q${cx + w},${cy} ${x1 + w * 0.6},${y1}`, 'fl-silver', 0.8);

  // lá dài: đường giữa là cung bậc 2, phình giữa, nhọn đầu
  function leaf(x0, y0, cx, cy, x1, y1, w) {
    const at = (t, off) => {
      const u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy), l = Math.hypot(dx, dy) || 1;
      return [+(x - (dy / l) * off).toFixed(1), +(y + (dx / l) * off).toFixed(1)];
    };
    const wd = (t) => w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.8) * (1 - 0.25 * t);
    const line = (k, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return at(t, wd(t) * k); });
    const D = (p) => 'M' + p.map((q) => q.join(',')).join(' L');
    let o = sketch(D([...line(1, 0, 1), ...line(-1, 1, 0)]) + ' Z', 'fl-silver', 1.05);
    o += P(D(line(0.06, 0.02, 0.97)), 'fl-silver', 0.8);
    for (const k of [0.35, 0.66, -0.35, -0.68]) o += P(D(line(k, 0.08 + rnd() * 0.12, 0.62 + rnd() * 0.25)), 'fl-silver fl-hatch', 0.5);
    return o;
  }

  function dao(x, y, s = 1, r = 0, squash = 0.85) { // hoa đào năm cánh
    let o = '';
    for (let i = 0; i < 5; i++) {
      const a = i * 72 + rnd() * 8;
      o += `<g transform="scale(1 ${squash}) rotate(${a})">${sketch('M0,-2 C-15,-8 -20,-27 -9,-36 C-5,-35 -2,-33 0,-31 C3,-33 6,-36 10,-36 C20,-27 15,-8 0,-2 Z', 'fl-red', 1)}${P('M-1,-6 C-6,-14 -8,-22 -6,-29', 'fl-red fl-hatch', 0.5)}${P('M1,-6 C5,-14 7,-21 6,-28', 'fl-red fl-hatch', 0.5)}</g>`;
    }
    for (let i = 0; i < 11; i++) {
      const a = rnd() * 6.28, l = 9 + rnd() * 8, X = Math.cos(a) * l, Y = Math.sin(a) * l * squash;
      o += P(`M0,0 Q${j(X * 0.4, 3)},${j(Y * 0.4, 3)} ${j(X)},${j(Y)}`, 'fl-silver', 0.7) + `<circle class="fl-dot" cx="${j(X, 0)}" cy="${j(Y, 0)}" r="1.5" style="--i:${order++}"/>`;
    }
    return G(x, y, s, r, o);
  }
  const bud = (x, y, s, r) => G(x, y, s, r, sketch('M0,0 C-9,-4 -11,-17 0,-25 C11,-17 9,-4 0,0 Z', 'fl-red', 1) + P('M0,-1 C-4,-9 -2,-18 0,-24', 'fl-red fl-hatch', 0.6) + P('M-6,-5 C-3,2 3,2 6,-5', 'fl-silver', 1));
  const twig = (d, w = 1.5) => P(d, 'fl-silver', w) + P(d.replace(/-?\d+(\.\d+)?/g, (n) => j(+n, 2.4)), 'fl-silver fl-soft', w * 0.5);
  const small = (x, y, s, r) => G(x, y, s, r, leaf(0, 0, 8, -14, 2, -34, 6.5));

  const ART = {
    // cành đào rủ từ góc trên
    canhDao: () => `${twig('M-10,18 C60,34 120,40 176,86 C204,110 214,140 240,160', 2)}${twig('M96,44 C130,30 168,30 206,44')}${twig('M150,68 C150,104 138,130 118,152')}${twig('M196,104 C230,104 252,96 280,80', 1.1)}
      ${small(40, 28, 0.9, 150)}${small(70, 34, 0.8, 30)}${small(128, 34, 0.85, 10)}${small(150, 112, 0.8, 110)}${small(226, 146, 0.9, 70)}${small(214, 104, 0.75, 170)}${small(180, 34, 0.7, 25)}
      ${dao(108, 60, 1, 12)}${dao(176, 100, 1.15, 40, 0.92)}${dao(34, 52, 0.85, 0, 0.7)}${dao(212, 44, 0.8, 70, 0.75)}${dao(116, 156, 0.72, 20, 0.8)}
      ${bud(246, 166, 0.9, 125)}${bud(284, 78, 0.85, 60)}${bud(146, 128, 0.6, 200)}${bud(242, 100, 0.6, 80)}`,
    // chùm tulip mọc từ góc phải dưới
    chumTulip: () => `${leaf(400, 420, 352, 300, 250, 236, 25)}${leaf(420, 420, 452, 300, 470, 196, 24)}${stem(404, 420, 372, 300, 320, 186)}${stem(420, 420, 430, 300, 424, 158)}${stem(398, 420, 330, 350, 236, 310)}
      ${tulip(424, 160, 0.98, 4, 'cup')}${tulip(320, 188, 0.86, -22, 'open')}${tulip(237, 311, 0.7, -56, 'bud')}${leaf(392, 424, 338, 366, 276, 372, 17)}${leaf(430, 424, 474, 360, 486, 300, 18)}`,
    // album: bụi tulip góc trái + một cành góc phải
    bui: () => `${leaf(40, 430, 4, 320, 20, 190, 26)}${leaf(66, 430, 120, 330, 206, 280, 26)}${stem(54, 430, 70, 300, 96, 178)}${stem(60, 430, 120, 330, 190, 250)}${stem(46, 430, 20, 340, 14, 262)}
      ${tulip(96, 180, 1.12, 8, 'open')}${tulip(191, 251, 0.86, 34, 'cup')}${tulip(14, 264, 0.8, -10, 'bud')}${leaf(58, 432, 120, 400, 176, 408, 18)}
      ${stem(490, 330, 440, 290, 396, 246)}${stem(490, 300, 466, 230, 440, 172)}${leaf(490, 336, 430, 330, 372, 356, 18)}${tulip(396, 248, 0.72, -40, 'cup')}${tulip(440, 174, 0.6, -18, 'bud')}`,
    // hàng tulip ở chân trang
    hang: () => `${stem(70, 430, 74, 360, 60, 268)}${stem(150, 430, 150, 340, 168, 226)}${stem(250, 430, 246, 360, 236, 282)}${stem(330, 430, 330, 330, 344, 214)}${stem(420, 430, 424, 350, 438, 276)}
      ${leaf(84, 430, 120, 350, 110, 280, 18)}${leaf(140, 430, 96, 360, 92, 320, 15)}${leaf(166, 430, 214, 350, 206, 250, 20)}${leaf(240, 430, 270, 360, 296, 320, 17)}${leaf(320, 430, 286, 340, 290, 250, 19)}${leaf(346, 430, 392, 350, 396, 270, 19)}${leaf(60, 430, 20, 370, 18, 290, 17)}${leaf(432, 430, 470, 370, 474, 300, 17)}
      ${tulip(60, 270, 0.78, -6, 'cup')}${tulip(168, 228, 0.92, 8, 'open')}${tulip(236, 284, 0.66, -4, 'bud')}${tulip(344, 216, 0.95, 5, 'cup')}${tulip(438, 278, 0.76, 10, 'open', true)}`,
    // bó tulip thò ra khỏi phong bì (khung 600x520)
    bo: () => `${leaf(250, 520, 190, 360, 120, 250, 30)}${leaf(380, 520, 450, 360, 520, 280, 30)}${stem(270, 520, 220, 340, 180, 210, 3)}${stem(300, 520, 300, 320, 306, 160, 3)}${stem(340, 520, 400, 340, 430, 220, 3)}${stem(250, 520, 150, 400, 80, 340, 2.6)}${stem(360, 520, 480, 420, 540, 372, 2.6)}
      ${tulip(82, 342, 0.9, -40, 'bud')}${tulip(540, 374, 0.9, 42, 'bud')}${tulip(180, 212, 1.22, -16, 'open')}${tulip(430, 222, 1.22, 18, 'cup')}${tulip(306, 162, 1.3, 2, 'cup')}${leaf(290, 520, 250, 400, 236, 300, 22)}${leaf(330, 520, 366, 400, 372, 310, 22)}`,
    // một bông đơn
    bong: () => `${stem(60, 200, 62, 150, 56, 112)}${leaf(62, 200, 96, 150, 100, 92, 13)}${leaf(58, 200, 24, 160, 20, 112, 12)}${tulip(56, 114, 0.95, -3, 'cup')}`,
  };
  const BOX = { canhDao: '0 0 300 190', chumTulip: '200 40 300 380', bui: '0 30 480 400', hang: '0 90 490 340', bo: '0 0 600 520', bong: '0 0 120 200' };

  App.flora = (name, cls = '') => {
    seed = 7 + name.length * 131; order = 0;
    const body = ART[name]();
    return `<svg class="flora ${cls}" viewBox="${BOX[name]}" style="--n:${order}" aria-hidden="true" focusable="false">${body}</svg>`;
  };

  /* Phác nét khi vào khung nhìn */
  App.initFlora = () => {
    const all = App.$$('.flora');
    if (App.reducedMotion() || !('IntersectionObserver' in window)) return all.forEach((e) => e.classList.add('drawn', 'done'));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.add('drawn');
      setTimeout(() => e.target.classList.add('done'), 5200); // bỏ transition cho nhẹ máy
    }), { threshold: 0.12 });
    all.filter((e) => !e.closest('.op')).forEach((e) => { e.classList.add('wait'); io.observe(e); });
  };
})();
