/* Hàm dùng chung: tạo HTML an toàn, biểu tượng, ngày dương/âm lịch. */
(function () {
  const App = (window.App = {});

  App.$ = (sel, root = document) => root.querySelector(sel);
  App.$$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  App.reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mọi chữ đưa vào HTML đều đi qua esc() để không chèn được mã lạ. */
  App.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* ---------- Sự kiện nội bộ: 'opened' khi thiệp mở xong ---------- */
  App.on = (name, fn) => document.addEventListener('app:' + name, fn);
  App.emit = (name) => document.dispatchEvent(new Event('app:' + name));

  /* ---------- Khoá cuộn khi mở hộp thoại ---------- */
  let locks = 0;
  App.isLocked = () => locks > 0;
  App.lockScroll = (on) => {
    locks = Math.max(0, locks + (on ? 1 : -1));
    document.body.style.overflow = locks ? 'hidden' : '';
  };

  /* ---------- Biểu tượng ---------- */
  const ICONS = {
    pin: '<path fill="currentColor" d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle fill="currentColor" cx="12" cy="10" r="3"/>',
    pen: '<path d="M13 21h8"/><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
    heartMsg: '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/><path d="M7.828 13.07A3 3 0 0 1 12 8.764a3 3 0 0 1 5.004 2.224 3 3 0 0 1-.832 2.083l-3.447 3.62a1 1 0 0 1-1.45-.001z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    move: '<path d="M12 2v20"/><path d="m15 19-3 3-3-3"/><path d="m19 9 3 3-3 3"/><path d="M2 12h20"/><path d="m5 9-3 3 3 3"/><path d="m9 5 3-3 3 3"/>',
    download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
    send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    zoomIn: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>',
    zoomOut: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3M8 11h6"/>',
    soundOn: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
    soundOff: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="m22 9-6 6M16 9l6 6"/>',
  };
  App.icon = (name, size = 16) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

  /* ---------- Ngày tháng ---------- */
  const parse = (iso) => iso.split('-').map(Number);
  App.formatDate = (iso) => { const [y, m, d] = parse(iso); return [String(d).padStart(2, '0'), String(m).padStart(2, '0'), y].join('.'); };
  App.weekday = (iso) => {
    const [y, m, d] = parse(iso);
    return ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][new Date(y, m - 1, d).getDay()];
  };

  /* Âm lịch Việt Nam (thuật toán Hồ Ngọc Đức, múi giờ +7) */
  const TZ = 7, INT = Math.floor, RAD = Math.PI / 180;
  function jdn(d, m, y) {
    const a = INT((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + INT((153 * mm + 2) / 5) + 365 * yy + INT(yy / 4) - INT(yy / 100) + INT(yy / 400) - 32045;
  }
  function newMoonDay(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T;
    let jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    jd += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * RAD);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mp = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    const s = (x) => Math.sin(x * RAD);
    const c = (0.1734 - 0.000393 * T) * s(M) + 0.0021 * s(2 * M) - 0.4068 * s(Mp) + 0.0161 * s(2 * Mp)
      - 0.0004 * s(3 * Mp) + 0.0104 * s(2 * F) - 0.0051 * s(M + Mp) - 0.0074 * s(M - Mp) + 0.0004 * s(2 * F + M)
      - 0.0004 * s(2 * F - M) - 0.0006 * s(2 * F + Mp) + 0.001 * s(2 * F - Mp) + 0.0005 * s(2 * Mp + M);
    const dt = T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return INT(jd + c - dt + 0.5 + TZ / 24);
  }
  function sunLongitude(day) {
    const T = (day - 0.5 - TZ / 24 - 2451545) / 36525, T2 = T * T;
    const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    const s = (x) => Math.sin(x * RAD);
    const DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * s(M) + (0.019993 - 0.000101 * T) * s(2 * M) + 0.00029 * s(3 * M);
    let L = (L0 + DL) * RAD;
    L -= Math.PI * 2 * INT(L / (Math.PI * 2));
    return INT((L / Math.PI) * 6);
  }
  function month11(y) {
    const k = INT((jdn(31, 12, y) - 2415021) / 29.530588853);
    const nm = newMoonDay(k);
    return sunLongitude(nm) >= 9 ? newMoonDay(k - 1) : nm;
  }
  App.lunar = (iso) => {
    const [y, m, d] = parse(iso);
    const day = jdn(d, m, y), k = INT((day - 2415021.076998695) / 29.530588853);
    let start = newMoonDay(k + 1);
    if (start > day) start = newMoonDay(k);
    let a11 = month11(y), b11 = a11, ly;
    if (a11 >= start) { ly = y; a11 = month11(y - 1); } else { ly = y + 1; b11 = month11(y + 1); }
    const diff = INT((start - a11) / 29);
    let lm = diff + 11, leap = false;
    if (b11 - a11 > 365) {
      const kk = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
      let last, i = 1, arc = sunLongitude(newMoonDay(kk + i));
      do { last = arc; i++; arc = sunLongitude(newMoonDay(kk + i)); } while (arc !== last && i < 14);
      const leapOff = i - 1;
      if (diff >= leapOff) { lm = diff + 10; leap = diff === leapOff; }
    }
    if (lm > 12) lm -= 12;
    if (lm >= 11 && diff < 4) ly -= 1;
    const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
    const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    return `(Tức ngày ${day - start + 1} tháng ${lm}${leap ? ' nhuận' : ''} năm ${CAN[(ly + 6) % 10]} ${CHI[(ly + 8) % 12]})`;
  };

  /* Chữ cái đầu của tên (bỏ dấu) cho logo */
  App.initial = (name) => (name.trim().split(/\s+/).pop() || '').charAt(0).toUpperCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/Đ/g, 'D');
})();
