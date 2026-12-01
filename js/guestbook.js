/* SỔ LƯU BÚT: ký tên (canvas) -> đặt chữ ký lên ảnh -> viết lời chúc */
App.initGuestbook = () => {
  const board = App.$('#gb-board');
  if (!board) return;
  const cfg = CONFIG.guestbook, { esc, icon } = App;
  const layer = App.$('#gb-signatures'), flow = App.$('#gb-flow'), listEl = App.$('#gb-list');
  let wishes = [], visible = cfg.pageSize, step = null, editing = null, busy = false, message = '';
  const fresh = () => ({ signature: '', pos: { x: 50, y: 50 }, size: 1, name: App.store.me?.name || '', side: App.store.me?.side || 'groom', text: '' });
  let d = fresh();
  const mine = () => wishes.find((w) => w.id === App.store.me?.wishId);
  const SCALE = 1.5, UNIT = 6; // chữ ký rộng 6% bảng x scale

  /* ---------- Bảng chữ ký ---------- */
  function drawBoard() {
    const signed = wishes.filter((w) => w.signature);
    App.$('#gb-count').textContent = signed.length + ' chữ ký';
    board.classList.toggle('placing', step === 'place');
    const sig = (src, x, y, w, extra, title) =>
      `<div class="board-signature ${extra}" title="${esc(title)}" style="left:${+x}%;top:${+y}%;width:${+w}%"><img src="${esc(src)}" alt="Chữ ký của ${esc(title)}" draggable="false"></div>`;
    layer.innerHTML = signed.filter((w) => w.id !== editing).map((w) => sig(w.signature, w.x, w.y, UNIT * w.scale, '', w.name)).join('')
      + (step === 'place' && d.signature ? sig(d.signature, d.pos.x, d.pos.y, UNIT * d.size * SCALE, 'current-signature', d.name || 'bạn') : '')
      + (!signed.length && step !== 'place' ? `<div class="signature-board-empty">${icon('pen', 18)} Chữ ký đầu tiên đang chờ bạn</div>` : '')
      + (step === 'place' ? `<div class="signature-board-hint">${icon('move', 13)} Chạm hoặc kéo để đặt chữ ký</div>` : '')
      + (!step && signed.length ? `<button type="button" class="signature-board-download" data-a="download" title="Tải ảnh (kèm chữ ký)" aria-label="Tải ảnh (kèm chữ ký)">${icon('download', 15)}</button>` : '');
  }
  let dragging = false;
  const place = (e) => {
    const r = board.getBoundingClientRect(), lim = (v) => Math.max(3, Math.min(97, v));
    d.pos = { x: lim(((e.clientX - r.left) / r.width) * 100), y: lim(((e.clientY - r.top) / r.height) * 100) };
    const el = App.$('.current-signature', layer);
    if (el) { el.style.left = d.pos.x + '%'; el.style.top = d.pos.y + '%'; }
  };
  board.addEventListener('pointerdown', (e) => {
    if (step !== 'place') return;
    e.preventDefault(); dragging = true; board.setPointerCapture(e.pointerId); place(e);
  });
  board.addEventListener('pointermove', (e) => { if (dragging) place(e); });
  for (const ev of ['pointerup', 'pointercancel']) board.addEventListener(ev, () => { dragging = false; });
  board.addEventListener('click', (e) => { if (e.target.closest('[data-a=download]')) download(); });

  async function download() {
    try {
      const bg = App.$('.signature-board-image', board);
      const c = document.createElement('canvas'), g = c.getContext('2d');
      c.width = bg.naturalWidth; c.height = bg.naturalHeight;
      g.drawImage(bg, 0, 0);
      for (const w of wishes.filter((x) => x.signature)) {
        const im = new Image();
        im.src = w.signature;
        await im.decode();
        const iw = (c.width * UNIT * w.scale) / 100, ih = (iw * im.naturalHeight) / im.naturalWidth;
        g.drawImage(im, (c.width * w.x) / 100 - iw / 2, (c.height * w.y) / 100 - ih / 2, iw, ih);
      }
      const a = document.createElement('a');
      a.href = c.toDataURL('image/jpeg', 0.95); // mở bằng file:// trình duyệt sẽ chặn
      a.download = 'so-luu-but.jpg';
      a.click();
    } catch { message = 'Không thể tải ảnh sổ lưu bút. Hãy mở thiệp qua server (chay.bat).'; drawFlow(); }
  }

  /* ---------- Quy trình 3 bước ---------- */
  let pad = null;
  function drawFlow() {
    const note = message ? `<p class="form-message" role="status">${esc(message)}</p>` : '';
    if (!step) {
      flow.innerHTML = (mine()
        ? `<div class="signed-note">${icon('heartMsg')} Lời chúc của bạn đã có trong sổ lưu bút.</div>`
        : `<button type="button" class="guestbook-start-button" data-a="start">${icon('pen')}Ký tên &amp; gửi lời chúc</button>`) + note;
      return;
    }
    const n = ['sign', 'place', 'message'].indexOf(step);
    const on = (s) => (d.side === s ? 'active' : '');
    const panels = {
      sign: () => `<h3>Ký tên của bạn</h3><p>Dùng ngón tay hoặc chuột để ký vào khung bên dưới.</p>
        <div class="signature-pad ${isLight(cfg.signatureColor) ? 'dark-pad' : ''}"><canvas class="signature-canvas" aria-label="Khung ký tên"></canvas></div>
        <div class="workflow-actions"><button type="button" class="secondary-button" data-a="clear">Ký lại</button>
          <button type="button" class="secondary-button" data-a="skip">Bỏ qua ký tên</button>
          <button type="button" class="primary-button" data-a="signed">Tiếp tục</button></div>`,
      place: () => `<h3>Chọn vị trí chữ ký</h3><p>Di chuyển chữ ký trên tờ lưu bút và điều chỉnh kích thước.</p>
        <label class="signature-size"><span>Kích thước</span><strong>${Math.round(d.size * 100)}%</strong>
          <input type="range" min="0.5" max="1.5" step="0.1" value="${d.size}"></label>
        <div class="workflow-actions"><button type="button" class="secondary-button" data-a="${editing ? 'close' : 'toSign'}">${editing ? 'Hủy' : 'Quay lại'}</button>
          <button type="button" class="primary-button" data-a="${editing ? 'savePos' : 'toMessage'}" ${busy ? 'disabled' : ''}>${editing ? 'Lưu vị trí' : 'Viết lời chúc'}</button></div>`,
      message: () => `<h3>Gửi lời chúc</h3>
        <div class="form-group"><input type="text" maxlength="100" placeholder="Nhập tên của bạn*" aria-label="Tên của bạn" value="${esc(d.name)}"></div>
        <div class="guest-side-fields"><button type="button" data-a="groom" class="${on('groom')}">Khách nhà trai</button><button type="button" data-a="bride" class="${on('bride')}">Khách nhà gái</button></div>
        <div class="form-group"><textarea rows="4" maxlength="2000" placeholder="Nhập lời chúc của bạn*" aria-label="Lời chúc của bạn">${esc(d.text)}</textarea></div>
        <div class="workflow-actions"><button type="button" class="secondary-button" data-a="back" ${busy ? 'disabled' : ''}>Quay lại</button>
          <button type="button" class="primary-button" data-a="send" ${busy ? 'disabled' : ''}>${icon('send', 14)} ${busy ? 'Đang gửi' : 'Gửi lời chúc'}</button></div>`,
    };
    flow.innerHTML = `<div class="guestbook-workflow">
      <div class="workflow-heading"><div class="workflow-steps">${editing ? '' : [0, 1, 2].map((i) => `<span class="${i === n ? 'active' : i < n ? 'done' : ''}">${i + 1}</span>`).join('')}</div>
        <button type="button" data-a="close" aria-label="Đóng phần ký tên">${icon('x', 17)}</button></div>
      <div class="workflow-panel">${panels[step]()}</div></div>${note}`;
    pad = step === 'sign' ? signaturePad(App.$('canvas', flow), cfg.signatureColor) : null;
    App.$('input[type=range]', flow)?.addEventListener('input', (e) => {
      d.size = +e.target.value;
      App.$('.signature-size strong', flow).textContent = Math.round(d.size * 100) + '%';
      const el = App.$('.current-signature', layer);
      if (el) el.style.width = UNIT * d.size * SCALE + '%';
    });
    App.$('input[type=text]', flow)?.addEventListener('input', (e) => { d.name = e.target.value; });
    App.$('textarea', flow)?.addEventListener('input', (e) => { d.text = e.target.value; });
  }
  function go(next, scrollTo) {
    step = next; message = '';
    if (!next) { d = fresh(); editing = null; }
    drawBoard(); drawFlow();
    if (scrollTo) setTimeout(() => scrollTo().scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  }
  const fail = (t) => { message = t; drawFlow(); };
  const actions = {
    start: () => go('sign', () => flow),
    clear: () => pad.clear(),
    skip: () => { d.signature = ''; go('message'); },
    signed: () => {
      if (pad.isEmpty()) {
        let p = App.$('.form-message', flow); // chỉ thêm thông báo, không vẽ lại khung ký
        if (!p) { p = document.createElement('p'); p.className = 'form-message'; flow.append(p); }
        p.textContent = 'Vui lòng ký tên trước khi tiếp tục.';
        return;
      }
      d.signature = pad.export();
      go('place', () => board);
    },
    toSign: () => go('sign'), toMessage: () => go('message', () => flow),
    back: () => go(d.signature ? 'place' : 'sign'),
    close: () => go(null),
    groom: () => { d.side = 'groom'; drawFlow(); }, bride: () => { d.side = 'bride'; drawFlow(); },
    send: async () => {
      if (!d.name.trim() || !d.text.trim()) return fail('Vui lòng nhập tên và viết lời chúc trước khi gửi.');
      busy = true; drawFlow();
      try {
        const saved = await App.store.addWish({ name: d.name.trim(), side: d.side, message: d.text.trim(), signature: d.signature, x: d.pos.x, y: d.pos.y, scale: d.size * SCALE });
        wishes = [saved, ...wishes];
        busy = false;
        go(null); drawList();
        fail('Lời chúc của bạn đã được gửi. Cảm ơn bạn thật nhiều!');
      } catch { busy = false; fail('Có lỗi xảy ra, vui lòng thử lại.'); }
    },
    savePos: async () => {
      const pos = { x: d.pos.x, y: d.pos.y, scale: d.size * SCALE }, id = editing;
      busy = true; drawFlow();
      try {
        await App.store.moveSignature(id, pos);
        wishes = wishes.map((w) => (w.id === id ? { ...w, ...pos } : w));
        busy = false;
        go(null);
        fail('Đã lưu vị trí chữ ký');
      } catch { busy = false; fail('Không thể lưu vị trí, vui lòng thử lại.'); }
    },
  };
  flow.addEventListener('click', (e) => { const a = e.target.closest('[data-a]'); if (a && !busy) actions[a.dataset.a]?.(); });

  /* ---------- Danh sách lời chúc ---------- */
  function drawList() {
    const own = mine();
    const rest = wishes.filter((w) => w !== own);
    const item = (w, isOwn) => `<article class="comment-item ${isOwn ? 'own-comment' : ''}"><div class="comment-item-header">
      <div class="comment-author">${w.signature ? `<img class="comment-signature" src="${esc(w.signature)}" alt="Chữ ký của ${esc(w.name)}" loading="lazy">` : ''}<strong>${esc(w.name)}</strong></div>
      <time>${new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(w.time))}</time></div>
      <p>${esc(w.message)}</p>${isOwn && w.signature ? `<button type="button" class="reposition-button" data-a="move">${icon('move', 12)} Sắp xếp chữ ký</button>` : ''}</article>`;
    listEl.innerHTML = (own ? item(own, true) : '') + (wishes.length ? '' : `<div class="private-message">${icon('heartMsg', 17)} Hãy là người đầu tiên ký vào sổ lưu bút</div>`)
      + rest.slice(0, visible).map((w) => item(w)).join('')
      + (rest.length > visible ? `<button type="button" class="load-more-button" data-a="more">${icon('down', 14)} Xem thêm lời chúc</button>` : '');
  }
  listEl.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'more') { visible += cfg.pageSize; drawList(); }
    if (a === 'move') {
      const w = mine();
      editing = w.id;
      d = { ...fresh(), signature: w.signature, pos: { x: w.x, y: w.y }, size: w.scale / SCALE };
      go('place', () => board);
    }
  });

  function isLight(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255 > 0.82;
  }

  /* ---------- Khung ký: nét mềm, đậm nhạt theo tốc độ tay ---------- */
  function signaturePad(canvas, color) {
    const dpr = Math.max(1, devicePixelRatio || 1), box = canvas.getBoundingClientRect();
    canvas.width = box.width * dpr; canvas.height = box.height * dpr;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    g.scale(dpr, dpr);
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = g.fillStyle = color;
    let pts = null, width = 2, empty = true;
    const at = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp }; };
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault(); canvas.setPointerCapture(e.pointerId);
      const p = at(e); pts = [p]; empty = false;
      g.beginPath(); g.arc(p.x, p.y, 1.1, 0, 7); g.fill();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!pts) return;
      for (const ev of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
        const p = at(ev), q = pts[pts.length - 1], o = pts[pts.length - 2] || q;
        const v = Math.hypot(p.x - q.x, p.y - q.y) / Math.max(1, p.t - q.t);
        width = width * 0.7 + Math.max(1.5, Math.min(3, 3 / (v + 1))) * 0.3;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo((o.x + q.x) / 2, (o.y + q.y) / 2);
        g.quadraticCurveTo(q.x, q.y, (q.x + p.x) / 2, (q.y + p.y) / 2);
        g.stroke();
        pts.push(p);
      }
    });
    for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { pts = null; });
    return {
      isEmpty: () => empty,
      clear: () => { g.clearRect(0, 0, canvas.width, canvas.height); empty = true; },
      export() { // cắt viền trống, thu về tối đa rộng 320px
        const { width: W, height: H } = canvas, data = g.getImageData(0, 0, W, H).data;
        let x0 = W, y0 = H, x1 = 0, y1 = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3]) {
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
        const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(1, 320 / w), out = document.createElement('canvas');
        out.width = Math.max(1, Math.round(w * k)); out.height = Math.max(1, Math.round(h * k));
        out.getContext('2d').drawImage(canvas, x0, y0, w, h, 0, 0, out.width, out.height);
        return out.toDataURL('image/png');
      },
    };
  }

  drawBoard(); drawFlow(); drawList();
  /* ---------- Lấy lời chúc mới nhất: lúc mở trang, khi cuộn tới sổ, khi quay lại tab, và mỗi 45 giây nếu đang nhìn thấy sổ ---------- */
  let loading = false, loadedAt = 0, seen = false;
  async function refresh(age = 0) {
    if (loading || busy || step || document.hidden || Date.now() - loadedAt < age) return;
    loading = true;
    const before = wishes;
    try {
      const now = await App.store.listWishes();
      loadedAt = Date.now();
      // khách vừa gửi hoặc đang ký thì bỏ lần này, kẻo đè mất
      if (wishes === before && !step && !busy && JSON.stringify(now) !== JSON.stringify(wishes)) { wishes = now; drawBoard(); drawFlow(); drawList(); }
    } catch { /* mạng chập chờn: giữ danh sách cũ, lần sau lấy lại */ }
    loading = false;
  }
  refresh();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) refresh(15000); }, { rootMargin: '400px 0px' }).observe(board);
  setInterval(() => { if (seen) refresh(); }, 45000);
  document.addEventListener('visibilitychange', () => refresh(5000));
};
