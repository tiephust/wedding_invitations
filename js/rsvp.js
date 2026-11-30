/* XÁC NHẬN THAM DỰ */
App.initRsvp = () => {
  const host = App.$('#rsvp'), note = App.$('#rsvp-message');
  if (!host) return;
  const me = App.store.me || {};
  const s = { attending: true, name: new URLSearchParams(location.search).get('khach') || '', side: 'groom', count: 1, ...me.rsvp };
  if (!s.name && me.name) s.name = me.name;
  let sent = !!me.rsvp, busy = false;
  const say = (t) => { note.hidden = !t; note.textContent = t; };

  function draw() {
    host.parentElement.classList.toggle('rsvp-complete', sent);
    if (sent) {
      host.innerHTML = `
        <div class="rsvp-result-icon">${App.icon(s.attending ? 'check' : 'x', 24)}</div>
        <h3>${s.attending ? 'Hẹn gặp bạn trong ngày vui!' : 'Cảm ơn bạn đã hồi âm'}</h3>
        <p>${s.attending ? `Đã xác nhận ${Number(s.count)} người tham dự.` : 'Thật tiếc vì không thể gặp bạn trong dịp này.'}</p>
        <button type="button" class="rsvp-edit" data-a="edit">Sửa lại hồi âm</button>`;
      return;
    }
    const on = (c) => (c ? 'active' : '');
    host.innerHTML = `
      <div class="rsvp-options">
        <button type="button" data-a="yes" class="${on(s.attending)}">${App.icon('check')} Tôi sẽ đến</button>
        <button type="button" data-a="no" class="${on(!s.attending)}">${App.icon('x')} Rất tiếc, tôi bận</button></div>
      <div class="form-group"><input maxlength="100" placeholder="Họ và tên của bạn*" aria-label="Họ và tên" value="${App.esc(s.name)}"></div>
      <div class="guest-side-fields">
        <button type="button" data-a="groom" class="${on(s.side === 'groom')}">Khách nhà trai</button>
        <button type="button" data-a="bride" class="${on(s.side === 'bride')}">Khách nhà gái</button></div>
      ${s.attending ? `<div class="attendance-row"><span>Số người tham dự</span><div class="attendance-stepper">
        <button type="button" data-a="dec" aria-label="Giảm số người">${App.icon('minus', 14)}</button><strong>${Number(s.count)}</strong>
        <button type="button" data-a="inc" aria-label="Tăng số người">${App.icon('plus', 14)}</button></div></div>` : ''}
      <button type="button" data-a="send" class="form-button rsvp-submit" ${busy ? 'disabled' : ''}>${busy ? 'Đang gửi' : 'Gửi xác nhận'}</button>`;
    App.$('input', host).addEventListener('input', (e) => { s.name = e.target.value; });
  }
  async function send() {
    if (!s.name.trim()) return say('Vui lòng nhập họ tên của bạn.');
    busy = true; say(''); draw();
    try {
      await App.store.sendRsvp({ name: s.name.trim(), side: s.side, attending: s.attending, count: s.attending ? s.count : 0 });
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
    if (a === 'dec') s.count = Math.max(1, s.count - 1);
    if (a === 'inc') s.count = Math.min(99, s.count + 1);
    draw();
  });
  draw();
};
