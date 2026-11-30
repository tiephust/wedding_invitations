/* SỢI TƠ HỒNG: nối hai nhà, vẽ dần theo cuộn trang, đầu sợi là một đốm sáng.
   App.thread('infinity' | 'heart' | 'knot' | 'wave') chèn một đoạn tơ vào bất kỳ chỗ nào. */
(function () {
  const D = {
    infinity: 'M0,60 C70,20 170,24 240,80 C275,108 300,118 325,118 C362,118 382,100 382,80 C382,60 362,42 325,42 C290,42 262,62 240,80 C218,98 190,118 155,118 C118,118 98,100 98,80 C98,60 118,42 155,42 C190,42 218,62 240,80 C310,136 410,140 480,100',
    heart: 'M0,112 C80,156 180,156 240,130 C200,106 172,86 172,58 C172,36 190,24 207,24 C224,24 236,36 240,50 C244,36 256,24 273,24 C290,24 308,36 308,58 C308,86 280,106 240,130 C300,156 400,150 480,104',
    knot: 'M0,96 C80,60 160,70 240,80 C190,26 118,28 128,72 C136,106 200,100 240,80 C290,28 362,28 352,72 C344,106 280,100 240,80 C206,104 190,132 160,146 C200,140 236,110 240,80 C262,112 300,134 360,124 C410,116 450,92 480,84',
    wave: 'M0,70 C90,10 150,130 240,80 C330,30 390,150 480,84',
  };
  App.thread = (shape, cls = '') => `
    <div class="thread ${cls}" aria-hidden="true"><svg viewBox="0 0 480 160"><path class="thread-shadow" d="${D[shape]}"/><path class="thread-line" d="${D[shape]}"/>
      <g class="thread-tip"><circle r="5"/></g></svg></div>`;

  App.initThreads = () => {
    const list = App.$$('.thread').map((el) => {
      const line = App.$('.thread-line', el), shadow = App.$('.thread-shadow', el), tip = App.$('.thread-tip', el), len = line.getTotalLength();
      for (const p of [line, shadow]) p.style.strokeDasharray = len;
      return { el, line, shadow, tip, len, p: -1 };
    });
    if (App.reducedMotion()) return list.forEach((t) => t.tip.remove());
    let queued = false;
    const draw = () => {
      queued = false;
      const vh = innerHeight;
      for (const t of list) {
        const r = t.el.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) continue;
        const p = Math.min(1, Math.max(0, (vh * 0.96 - r.top) / (vh * 0.5 + r.height * 0.4)));
        if (p === t.p) continue;
        t.p = p;
        t.line.style.strokeDashoffset = t.shadow.style.strokeDashoffset = t.len * (1 - p);
        const a = t.line.getPointAtLength(t.len * p);
        t.tip.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`);
        t.tip.style.opacity = p > 0.01 && p < 0.99 ? 1 : 0;
      }
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    draw();
  };
})();
