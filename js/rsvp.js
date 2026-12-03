/* XÁC NHẬN THAM DỰ + ĐI XE CHUNG
   Khách mở link riêng (/trai/ hoặc /gai/, tức ?ben=trai|gai) thì không phải chọn bên.
   Đi xe: mỗi bên một xe (config.js -> bus), số chỗ = số người tham dự. */
App.initRsvp = () => {
  const host = App.$('#rsvp'), note = App.$('#rsvp-message');
  if (!host) return;
  const C = window.CONFIG, q = new URLSearchParams(location.search);
  const locked = { trai: 'groom', gai: 'bride', man: 'groom', woman: 'bride' }[q.get('ben') || q.get('house')];
  const me = App.store.me || {};
  const s = { attending: true, name: q.get('khach') || '', side: locked || App.currentSide || 'groom', count: 1, bus: false, ...me.rsvp };
  if (locked) s.side = locked;
  if (!s.name && me.name) s.name = me.name;
  let sent = !!me.rsvp, busy = false;
  const say = (t) => { note.hidden = !t; note.textContent = t; };
  const busOf = (side) => (C.bus?.[side]?.enabled ? C.bus[side] : null);
  const label = (side) => C.family[side].label;

  let stop = () => {}, b3 = undefined;
  const three = () => (b3 === undefined ? (b3 = (() => { try { return App.bus3d?.() || null; } catch { return null; } })()) : b3);
  // gắn xe 3D vào chỗ trống sau mỗi lần vẽ lại
  function mount(info) {
    const slot = App.$('.bus3d-slot', host);
    if (!slot || !b3) { b3?.el.remove(); return; }
    b3.setInfo(info);
    b3.mount(slot, slot.classList.contains('ride') ? 'ride' : 'form');
    slot.addEventListener('click', (e) => {
      if (b3.hitFlag(e) && b3.mapUrl) return window.open(b3.mapUrl, '_blank', 'noopener');
      if (slot.classList.contains('ride')) ride();
    });
  }
  function ride() {
    const out = App.$('.ride-count', host);
    b3.ride(Number(s.count), (k, go) => {
      if (!out) return;
      out.classList.toggle('go', go);
      out.innerHTML = go ? `Xe hoa xuất phát! <b>${Number(s.count)}</b> người cùng đi đám cưới` : `<b>${k}</b> / ${Number(s.count)} người đã lên xe`;
    });
  }

  function busCard() {
    const b = busOf(s.side);
    if (!s.attending || !b) return '';
    return `<div class="bus-card${s.bus ? ' on' : ''}">
      ${three() ? '<div class="bus3d-slot" title="Chạm lá cờ để xem bản đồ"></div>' : `<div class="bus-pre">${App.busFlag(b)}${App.busSvg(3)}</div>`}
      <div class="bus-q">Đi xe chung cùng ${App.esc(label(s.side))}?</div>
      ${b.note ? `<div class="bus-note">${App.esc(b.note)}</div>` : ''}
      ${App.busWay(b)}
      <div class="bus-pick">
        <button type="button" data-a="bus" class="${s.bus ? 'active' : ''}">${App.icon('check', 14)} Có, cho tôi đi xe</button>
        <button type="button" data-a="self" class="${s.bus ? '' : 'active'}">Tôi tự đi</button></div>
      ${s.bus ? `<div class="bus-seats">Giữ <b>${Number(s.count)}</b> chỗ trên xe</div>` : ''}
    </div>`;
  }

  function draw() {
    host.parentElement.classList.toggle('rsvp-complete', sent);
    stop();
    if (sent) {
      const bus = s.attending && s.bus && busOf(s.side);
      host.innerHTML = s.attending ? `
        ${bus ? (three() ? '<div class="bus3d-slot ride" title="Chạm để xem lại"><div class="ride-count" aria-live="polite"></div></div>' : '<div class="bus-ride" title="Chạm để xem lại"></div>') : `<div class="rsvp-result-icon">${App.icon('check', 24)}</div>`}
        <h3>Hẹn gặp bạn trong ngày vui!</h3>
        <p>Đã xác nhận ${Number(s.count)} người tham dự${bus ? `, đi xe chung cùng ${App.esc(label(s.side))}` : ''}.</p>
        ${bus?.note ? `<p class="bus-note">${App.esc(bus.note)}</p>` : ''}
        ${bus ? App.busWay(bus) : ''}
        <button type="button" class="rsvp-edit" data-a="edit">Sửa lại hồi âm</button>` : `
        ${s.side === 'groom' ? App.sadGroom() : App.sadBride()}
        <h3>${s.side === 'groom' ? 'Chú rể' : 'Cô dâu'} buồn mất rồi…</h3>
        <p>Thật tiếc vì không gặp được bạn trong ngày vui.<br>Bạn vẫn có thể gửi lời chúc trong sổ lưu bút nhé!</p>
        <button type="button" class="rsvp-edit" data-a="edit">Đổi ý? Sửa lại hồi âm</button>`;
      mount(bus);
      if (bus && b3) ride();
      const stage = App.$('.bus-ride', host);
      if (stage) {
        const go = () => { stop(); stop = App.busRide(stage, Number(s.count), bus); };
        go();
        stage.addEventListener('click', (e) => { if (!e.target.closest('a')) go(); });
      }
      return;
    }
    const on = (c) => (c ? 'active' : '');
    host.innerHTML = `
      <div class="rsvp-options">
        <button type="button" data-a="yes" class="${on(s.attending)}">${App.icon('check')} Tôi sẽ đến</button>
        <button type="button" data-a="no" class="${on(!s.attending)}">${App.icon('x')} Rất tiếc, tôi bận</button></div>
      <div class="form-group"><input maxlength="100" placeholder="Họ và tên của bạn*" aria-label="Họ và tên" value="${App.esc(s.name)}"></div>
      ${locked ? '' : `<div class="guest-side-fields">
        <button type="button" data-a="groom" class="${on(s.side === 'groom')}">Khách nhà trai</button>
        <button type="button" data-a="bride" class="${on(s.side === 'bride')}">Khách nhà gái</button></div>`}
      ${s.attending ? `<div class="attendance-row"><span>Số người tham dự</span><div class="attendance-stepper">
        <button type="button" data-a="dec" aria-label="Giảm số người">${App.icon('minus', 14)}</button><strong>${Number(s.count)}</strong>
        <button type="button" data-a="inc" aria-label="Tăng số người">${App.icon('plus', 14)}</button></div></div>` : ''}
      ${busCard()}
      <button type="button" data-a="send" class="form-button rsvp-submit" ${busy ? 'disabled' : ''}>${busy ? 'Đang gửi' : 'Gửi xác nhận'}</button>`;
    App.$('input', host).addEventListener('input', (e) => { s.name = e.target.value; });
    mount(busOf(s.side));
  }
  async function send() {
    if (!s.name.trim()) { App.$('input', host)?.focus(); return say('Vui lòng nhập họ tên của bạn.'); }
    busy = true; say(''); draw();
    const bus = s.attending && s.bus && !!busOf(s.side);
    try {
      await App.store.sendRsvp({ name: s.name.trim(), side: s.side, attending: s.attending, count: s.attending ? s.count : 0, bus, seats: bus ? s.count : 0 });
      sent = true;
      say('Cảm ơn bạn đã gửi hồi âm!');
    } catch { say('Có lỗi xảy ra, vui lòng thử lại.'); }
    busy = false; draw();
  }
  host.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (!a || busy) return;
    if (a === 'send') return send();
    if (a === 'edit') { sent = false; s.count = s.count || 1; say(''); }
    if (a === 'yes') { s.attending = true; s.count = s.count || 1; }
    if (a === 'no') s.attending = false;
    if (a === 'groom' || a === 'bride') s.side = a;
    if (a === 'bus') { s.bus = true; draw(); return b3?.idle(true); }
    if (a === 'self') s.bus = false;
    if (a === 'dec') s.count = Math.max(1, s.count - 1);
    if (a === 'inc') s.count = Math.min(99, s.count + 1);
    draw();
  });
  // nút ở phần lịch cưới: đi thẳng tới ô xác nhận
  App.$('#go-rsvp')?.addEventListener('click', () => {
    if (!locked && !sent) { s.side = App.currentSide || s.side; draw(); }
    host.scrollIntoView({ behavior: App.reducedMotion() ? 'instant' : 'smooth', block: 'center' });
  });
  draw();
};
