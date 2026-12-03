/* HÌNH VẼ CHO Ô XÁC NHẬN (js/rsvp.js)
   App.busSvg(n)      xe hoa, n ghế đã có người ngồi
   App.busRide(el, k) cảnh: xe đã đầy nửa, k người đi bộ tới lên xe, xe chạy một vòng qua khung rồi đỗ lại
   App.sadBride()     cô dâu buồn khi khách nhà gái báo bận
   App.sadGroom()     chú rể buồn khi khách nhà trai báo bận */
(function () {
  const SEATS = 6, SKIN = ['#f6d6bf', '#efc9ad', '#f3dcc9', '#e9bf9f'], HAIR = ['#2b1d1a', '#3b2620', '#1f1715', '#4a2e22'];
  const SHIRT = ['#e59aa5', '#7aa3c9', '#f2c66d', '#8fc1a1', '#b79ad6', '#f29b74', '#6f8fb0', '#e7a0c4'];
  const pick = (a, i) => a[i % a.length];

  // một hành khách nhìn qua cửa sổ (đầu + vai)
  const rider = (x, y, i) => `<g class="rider" data-i="${i}">
      <path d="M${x - 9},${y + 13} q9,-9 18,0 v3 h-18z" fill="${pick(SHIRT, i + 3)}"/>
      <circle cx="${x}" cy="${y}" r="6.2" fill="${pick(SKIN, i)}"/>
      <path d="M${x - 6.4},${y - 0.5} a6.4,6.6 0 0 1 12.8,0 q-2.5,-4.2 -6.4,-3.4 q-3.6,-0.6 -6.4,3.4z" fill="${pick(HAIR, i)}"/>
      <circle cx="${x - 2.2}" cy="${y + 0.6}" r=".9" fill="#2b1d1a"/><circle cx="${x + 2.2}" cy="${y + 0.6}" r=".9" fill="#2b1d1a"/>
      <path d="M${x - 2},${y + 3} q2,1.8 4,0" stroke="#b5485a" stroke-width=".9" fill="none" stroke-linecap="round"/></g>`;

  App.busSvg = (filled = SEATS / 2, names = '') => {
    const wins = Array.from({ length: SEATS }, (_, i) => {
      const x = 30 + i * 30;
      return `<rect x="${x}" y="31" width="25" height="24" rx="4.5" fill="#fff4f1"/>
        <g clip-path="url(#bw${i})" class="seat${i < filled ? ' on' : ''}">${rider(x + 12.5, 42, i)}</g>
        <clipPath id="bw${i}"><rect x="${x}" y="31" width="25" height="24" rx="4.5"/></clipPath>
        <path d="M${x + 3},${33.5} l5,0 l-6,8z" fill="#fff" opacity=".7"/>`;
    }).join('');
    return `<svg class="bus-svg" viewBox="0 0 264 118" aria-hidden="true">
      <defs><linearGradient id="bbody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b01c35"/><stop offset="1" stop-color="#7a0d1f"/></linearGradient></defs>
      <ellipse cx="134" cy="108" rx="112" ry="5" fill="#43060f" opacity=".13"/>
      <g class="cans"><path d="M22,80 L6,96 M22,84 L14,101" stroke="#c9a2a5" stroke-width="1"/>
        <rect x="1" y="94" width="9" height="7" rx="1.5" fill="#d9d3cf"/><rect x="10" y="99" width="9" height="7" rx="1.5" fill="#cfc7c3"/></g>
      <g class="bus-body">
        <rect x="40" y="9" width="150" height="9" rx="4.5" fill="#f6e6e3"/>
        <g fill="#e0475f">${[60, 92, 124, 156].map((x) => `<path d="M${x},14 c-2.6,-3.2 -7,-0.4 -4.2,2.8 l4.2,3.6 l4.2,-3.6 c2.8,-3.2 -1.6,-6 -4.2,-2.8z" transform="translate(0 -6)"/>`).join('')}</g>
        <path d="M20,30 q0,-12 14,-12 h176 q18,0 26,14 l12,22 q4,7 4,14 v14 q0,8 -8,8 h-216 q-8,0 -8,-8z" fill="url(#bbody)"/>
        <path d="M212,26 h3 q14,0 20,12 l9,17 h-32z" fill="#fff4f1"/><path d="M216,29 l5,0 l-6,10z" fill="#fff" opacity=".7"/>
        ${wins}
        <rect x="20" y="62" width="228" height="5" fill="#f2cf8a"/>
        <text x="112" y="83" text-anchor="middle" class="bus-name">${names}</text>
        <rect x="212" y="58" width="22" height="30" rx="3" fill="#6d0a1a" opacity=".55"/>
        <circle cx="244" cy="75" r="4" fill="#ffd77f"/><rect x="236" y="86" width="14" height="4" rx="2" fill="#5c0413"/>
        <path d="M232,48 c-6,-5 -10,3 -3,4 c-7,1 -3,9 3,4 c6,5 10,-3 3,-4 c7,-1 3,-9 -3,-4z" fill="#f6e6e3"/><circle cx="232" cy="52" r="2" fill="#e0475f"/>
      </g>
      ${[66, 200].map((x) => `<g class="wheel" style="transform-origin:${x}px 92px"><circle cx="${x}" cy="92" r="13" fill="#2b0a10"/><circle cx="${x}" cy="92" r="6" fill="#e8d3d0"/>
        <path d="M${x - 6},92 h12 M${x},86 v12" stroke="#8c6e72" stroke-width="1.6"/></g>`).join('')}
    </svg>`;
  };

  // người đi bộ nhỏ
  const walker = (i) => `<svg class="walker" viewBox="0 0 22 44" aria-hidden="true">
    <g class="legs"><path class="lg1" d="M9,30 v12" stroke="#43060f" stroke-width="3" stroke-linecap="round"/><path class="lg2" d="M13,30 v12" stroke="#43060f" stroke-width="3" stroke-linecap="round"/></g>
    <rect x="5" y="15" width="12" height="17" rx="5" fill="${pick(SHIRT, i + 3)}"/>
    <circle cx="11" cy="9" r="6.5" fill="${pick(SKIN, i)}"/>
    <path d="M4.5,8.5 a6.6,6.8 0 0 1 13,0 q-2.6,-4.2 -6.5,-3.4 q-3.8,-.6 -6.5,3.4z" fill="${pick(HAIR, i)}"/>
    <circle cx="13" cy="9.5" r=".95" fill="#2b1d1a"/><path d="M11.5,12 q1.6,1.2 3.2,0" stroke="#b5485a" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>`;

  // lá cờ xe kéo theo: giờ + nơi xuất phát
  App.busMap = (b) => b?.map || (b?.place ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(b.place) : '');
  App.busWay = (b) => (App.busMap(b) ? `<a class="bus-way" href="${App.esc(App.busMap(b))}" target="_blank" rel="noopener">${App.icon('pin', 14)} Chỉ đường tới điểm đón</a>` : '');
  App.busFlag = (b) => {
    const t = b?.time || '', p = b?.place || '', url = App.busMap(b), tag = url ? 'a' : 'div';
    return `<${tag} class="bus-flag"${url ? ` href="${App.esc(url)}" target="_blank" rel="noopener" title="Mở bản đồ"` : ''}><svg class="flag-rope" viewBox="0 0 40 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0,10 Q20,2 40,9" fill="none" stroke="#b98087" stroke-width="1.4"/></svg>
      <div class="flag-cloth">${t || p ? `${t ? `<b>${App.esc(t)}</b>` : ''}${p ? `<span>${App.esc(p)}</span>` : ''}` : '<b>Đi ăn cưới thôi!</b>'}</div></${tag}>`;
  };

  App.busRide = (stage, riders, info) => {
    const pre = SEATS / 2, show = Math.min(riders, 8);
    stage.innerHTML = `<div class="ride-road"></div><div class="ride-bus">${App.busFlag(info)}${App.busSvg(pre, App.esc(`${window.CONFIG.groom} ♥ ${window.CONFIG.bride}`))}</div>
      ${Array.from({ length: show }, (_, i) => `<div class="ride-walker" style="--d:${i}">${walker(i)}</div>`).join('')}
      <div class="ride-count" aria-live="polite"></div>`;
    const bus = App.$('.ride-bus', stage), count = App.$('.ride-count', stage), walkers = App.$$('.ride-walker', stage);
    const seats = App.$$('.seat', bus), wheels = App.$$('.wheel', bus);
    let boarded = 0, alive = true;
    const say = () => { count.innerHTML = `<b>${Math.min(boarded, riders)}</b> / ${riders} người đã lên xe`; };
    const svg = App.$('.bus-svg', bus);
    const doorX = () => { const r = svg.getBoundingClientRect(); return r.left - stage.getBoundingClientRect().left + r.width * (222 / 264) - 9; };
    say();
    if (App.reducedMotion()) {
      walkers.forEach((w) => w.remove());
      seats.forEach((s, i) => s.classList.toggle('on', i < pre + riders));
      boarded = riders; say();
      return () => {};
    }
    const spin = (ms) => wheels.forEach((w) => w.animate([{ rotate: '0deg' }, { rotate: '1080deg' }], { duration: ms, easing: 'ease-in-out' }));
    const run = async () => {
      // từng người đi tới cửa xe rồi bước lên
      await Promise.all(walkers.map(async (w, i) => {
        const from = -40 - i * 30, to = doorX();
        w.style.transform = `translateX(${from}px)`;
        await w.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
          { duration: 1300 + i * 260, delay: 200 + i * 120, easing: 'cubic-bezier(.35,.1,.4,1)', fill: 'forwards' }).finished;
        await w.animate([{ transform: `translateX(${to}px)`, opacity: 1 }, { transform: `translateX(${to}px) translateY(-14px) scale(.6)`, opacity: 0 }],
          { duration: 300, fill: 'forwards' }).finished;
        if (!alive) return;
        const seat = seats[pre + boarded];
        boarded++;
        if (i === walkers.length - 1) boarded = riders; // đông quá thì người cuối "dẫn theo" cả nhóm
        seat?.classList.add('on', 'pop');
        bus.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 260 });
        say();
      }));
      if (!alive) return;
      for (let k = pre + walkers.length; k < Math.min(SEATS, pre + riders); k++) seats[k].classList.add('on', 'pop');
      count.classList.add('go');
      count.innerHTML = `Xe hoa xuất phát! <b>${riders}</b> người cùng đi đám cưới`;
      await new Promise((r) => setTimeout(r, 500));
      // chạy vụt sang phải, rồi chéo từ trái dưới lên phải trên (qua giữa thì to hơn), vào lại từ trái rồi đỗ
      const W = stage.offsetWidth, H = stage.offsetHeight;
      spin(4400);
      stage.classList.add('driving');
      await bus.animate([{ translate: '0 0' }, { translate: `${W}px 0` }], { duration: 900, easing: 'cubic-bezier(.55,0,.8,.4)' }).finished;
      await bus.animate([
        { translate: `${-W}px ${H * 0.7}px`, scale: '1', rotate: '-14deg' },
        { translate: '0 0', scale: '1.2', rotate: '-14deg' },
        { translate: `${W}px ${-H * 0.7}px`, scale: '1', rotate: '-14deg' },
      ], { duration: 1900, easing: 'cubic-bezier(.3,.1,.7,.9)' }).finished;
      await bus.animate([{ translate: `${-W}px 0` }, { translate: '0 0' }], { duration: 1500, easing: 'cubic-bezier(.2,.6,.3,1)' }).finished;
      stage.classList.remove('driving');
      bus.animate([{ rotate: '0deg' }, { rotate: '-1.5deg' }, { rotate: '0deg' }], { duration: 400, transformOrigin: '80% 90%' });
    };
    run();
    return () => { alive = false; };
  };

  App.sadBride = () => `<svg class="sad-bride" viewBox="0 0 160 168" aria-hidden="true">
    <path class="veil" d="M50,40 Q28,92 22,160 L138,160 Q132,92 110,40 Z" fill="#fff" stroke="#eadcdc" stroke-width="1.2"/>
    <path d="M44,160 Q46,120 80,113 Q114,120 116,160 Z" fill="#fff" stroke="#e3d3d3" stroke-width="1.2"/>
    <path d="M62,128 q18,10 36,0" stroke="#efe3e1" stroke-width="2" fill="none"/>
    <rect x="73" y="100" width="14" height="16" rx="4" fill="#f4d6c2"/>
    <g class="sb-head">
      <circle cx="80" cy="72" r="36" fill="#f7dcc9"/>
      <circle cx="80" cy="31" r="12" fill="#2b1d1a"/>
      <path d="M43,76 Q40,35 80,34 Q120,35 117,76 Q110,52 84,49 Q66,56 52,52 Q45,62 43,76Z" fill="#2b1d1a"/>
      <path d="M62,38 l4,-7 l4,5 l5,-8 l5,8 l5,-8 l5,8 l4,-5 l4,7" fill="none" stroke="#e5be63" stroke-width="2" stroke-linejoin="round"/>
      <path d="M57,63 L69,58.5 M91,58.5 L103,63" stroke="#3b2620" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="65" cy="73" r="6" fill="#2b1d1a"/><circle cx="95" cy="73" r="6" fill="#2b1d1a"/>
      <circle cx="67" cy="71" r="2.2" fill="#fff"/><circle cx="97" cy="71" r="2.2" fill="#fff"/><circle cx="63.5" cy="75" r="1" fill="#fff"/><circle cx="93.5" cy="75" r="1" fill="#fff"/>
      <path d="M59,79 q6,3 12,0 M89,79 q6,3 12,0" stroke="#9ed4f0" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/>
      <ellipse cx="57" cy="86" rx="6" ry="3.4" fill="#f4a1a8" opacity=".55"/><ellipse cx="103" cy="86" rx="6" ry="3.4" fill="#f4a1a8" opacity=".55"/>
      <path d="M72,95 Q80,88 88,95" stroke="#9c3a4a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path class="tear t1" d="M96,81 q-3.5,5.5 0,7.5 q3.5,-2 0,-7.5z" fill="#8fd0f2"/>
      <path class="tear t2" d="M64,81 q-3.5,5.5 0,7.5 q3.5,-2 0,-7.5z" fill="#8fd0f2"/>
    </g>
    <g class="sb-flowers" transform="translate(80 138) rotate(28)">
      <path d="M0,0 L-2,22 M2,0 L3,21 M-3,0 L-7,20" stroke="#7a9a6a" stroke-width="1.6"/>
      <circle cx="-5" cy="-4" r="5" fill="#fff" stroke="#e7d5d3"/><circle cx="5" cy="-5" r="5" fill="#f2c9c6"/><circle cx="0" cy="-10" r="5" fill="#fff" stroke="#e7d5d3"/><circle cx="1" cy="-3" r="4" fill="#e0475f"/>
      <path d="M-12,4 q-3,4 -1,8" stroke="#f2c9c6" stroke-width="2" fill="none"/>
    </g></svg>`;

  App.sadGroom = () => `<svg class="sad-bride sad-groom" viewBox="0 0 160 168" aria-hidden="true">
    <path d="M36,160 Q38,118 80,110 Q122,118 124,160 Z" fill="#2b2f3a"/>
    <path d="M67,112 L80,142 L93,112 Z" fill="#fff"/>
    <path d="M67,112 L80,142 L60,126 Z M93,112 L80,142 L100,126 Z" fill="#1d2029"/>
    <circle cx="80" cy="149" r="2" fill="#4a4f5c"/><circle cx="80" cy="156" r="2" fill="#4a4f5c"/>
    <path d="M80,118 l-10,-5.5 v11z M80,118 l10,-5.5 v11z" fill="#a3162d"/><circle cx="80" cy="118" r="2.6" fill="#7a0d1f"/>
    <g transform="translate(106 130)"><path d="M0,2 l-2,9" stroke="#7a9a6a" stroke-width="1.4"/>
      <circle cx="-3" cy="0" r="3.4" fill="#fff" stroke="#e7d5d3"/><circle cx="3" cy="-1" r="3.4" fill="#f2c9c6"/><circle cx="0" cy="-1" r="2.4" fill="#e0475f"/></g>
    <rect x="73" y="98" width="14" height="16" rx="4" fill="#f4d6c2"/>
    <g class="sb-head">
      <circle cx="45" cy="76" r="6.5" fill="#efc9ad"/><circle cx="115" cy="76" r="6.5" fill="#efc9ad"/>
      <circle cx="80" cy="72" r="36" fill="#f7dcc9"/>
      <path d="M44,70 Q41,33 80,32 Q119,33 116,70 Q113,51 98,46 Q86,55 66,50 Q52,54 44,70Z" fill="#2b1d1a"/>
      <path d="M56,42 Q70,22 100,30 Q92,35 86,43 Q74,38 56,42Z" fill="#3b2620"/>
      <path d="M57,63 L69,58.5 M91,58.5 L103,63" stroke="#2b1d1a" stroke-width="3" stroke-linecap="round"/>
      <circle cx="65" cy="73" r="5.4" fill="#2b1d1a"/><circle cx="95" cy="73" r="5.4" fill="#2b1d1a"/>
      <circle cx="66.8" cy="71" r="2" fill="#fff"/><circle cx="96.8" cy="71" r="2" fill="#fff"/>
      <path d="M59,79 q6,3 12,0 M89,79 q6,3 12,0" stroke="#9ed4f0" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/>
      <ellipse cx="57" cy="86" rx="5.5" ry="3" fill="#f4a1a8" opacity=".4"/><ellipse cx="103" cy="86" rx="5.5" ry="3" fill="#f4a1a8" opacity=".4"/>
      <path d="M71,96 Q80,88 89,96" stroke="#8c3a44" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path class="tear t1" d="M96,81 q-3.5,5.5 0,7.5 q3.5,-2 0,-7.5z" fill="#8fd0f2"/>
      <path class="tear t2" d="M64,81 q-3.5,5.5 0,7.5 q3.5,-2 0,-7.5z" fill="#8fd0f2"/>
    </g></svg>`;
})();
