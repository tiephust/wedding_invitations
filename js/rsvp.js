/* XÁC NHẬN THAM DỰ + ĐI XE CHUNG
   Khách mở link riêng (/trai/ hoặc /gai/, tức ?ben=trai|gai) thì không phải chọn bên.
   Đi xe: mỗi bên một xe (config.js -> bus), số chỗ = số người tham dự. */
App.initRsvp = () => {
  const host = App.$('#rsvp'), note = App.$('#rsvp-message');
  if (!host) return;
  const C = window.CONFIG, q = new URLSearchParams(location.search);
  const locked = { trai: 'groom', gai: 'bride' }[q.get('ben')];
  const me = App.store.me || {};
  const s = { attending: true, name: q.get('khach') || '', side: locked || App.currentSide || 'groom', count: 1, bus: false, ...me.rsvp };
  if (locked) s.side = locked;
  if (!s.name && me.name) s.name = me.name;
  let sent = !!me.rsvp, busy = false;
  const say = (t) => { note.hidden = !t; note.textContent = t; };
  const busOf = (side) => (C.bus?.[side]?.enabled ? C.bus[side] : null);
  const label = (side) => C.family[side].label;

  // chiếc xe nhỏ màu đỏ rượu
  const busArt = `<svg class="bus-art" viewBox="0 0 120 64" aria-hidden="true">
    <path d="M6 50h108" stroke="#d9b5b8" stroke-width="2" stroke-dasharray="6 6"/>
    <rect x="10" y="10" width="96" height="36" rx="8" fill="#8c1226"/>
    <path d="M10 22h96" stroke="#6d0a1a" stroke-width="1.5"/>
    <g fill="#fbeae6">${[18, 36, 54, 72].map((x) => `<rect x="${x}" y="15" width="14" height="12" rx="2.5"/>`).join('')}<rect x="90" y="15" width="11" height="22" rx="2.5"/></g>
    <path d="M58 33c-2-3-7-1-5 3l5 4 5-4c2-4-3-6-5-3z" fill="#fbeae6"/>
    <circle cx="30" cy="47" r="7" fill="#43060f"/><circle cx="30" cy="47" r="2.6" fill="#f3d9d6"/>
    <circle cx="86" cy="47" r="7" fill="#43060f"/><circle cx="86" cy="47" r="2.6" fill="#f3d9d6"/>
    <rect x="103" y="38" width="5" height="4" rx="1" fill="#ffd27a"/></svg>`;

  function busCard() {
    const b = busOf(s.side);
    if (!s.attending || !b) return '';
    return `<div class="bus-card${s.bus ? ' on' : ''}">
      ${busArt}
      <div class="bus-q">Đi xe chung cùng ${App.esc(label(s.side))}?</div>
      ${b.note ? `<div class="bus-note">${App.esc(b.note)}</div>` : ''}
      <div class="bus-pick">
        <button type="button" data-a="bus" class="${s.bus ? 'active' : ''}">${App.icon('check', 14)} Có, cho tôi đi xe</button>
        <button type="button" data-a="self" class="${s.bus ? '' : 'active'}">Tôi tự đi</button></div>
      ${s.bus ? `<div class="bus-seats">Giữ <b>${Number(s.count)}</b> chỗ trên xe</div>` : ''}
    </div>`;
  }

  function draw() {
    host.parentElement.classList.toggle('rsvp-complete', sent);
    if (sent) {
      const bus = s.attending && s.bus && busOf(s.side);
      host.innerHTML = `
        <div class="rsvp-result-icon">${App.icon(s.attending ? 'check' : 'x', 24)}</div>
        <h3>${s.attending ? 'Hẹn gặp bạn trong ngày vui!' : 'Cảm ơn bạn đã hồi âm'}</h3>
        <p>${s.attending ? `Đã xác nhận ${Number(s.count)} người tham dự.` : 'Thật tiếc vì không thể gặp bạn trong dịp này.'}</p>
        ${bus ? `<p class="bus-done">${busArt}<span>Đi xe chung cùng ${App.esc(label(s.side))}: <b>${Number(s.count)} chỗ</b></span></p>
          ${bus.note ? `<p class="bus-note">${App.esc(bus.note)}</p>` : ''}` : ''}
        <button type="button" class="rsvp-edit" data-a="edit">Sửa lại hồi âm</button>`;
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
    if (a === 'bus') s.bus = true;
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
