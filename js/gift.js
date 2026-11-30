/* HỘP MỪNG CƯỚI: bấm bao lì xì -> hộp thoại mã QR */
App.initGift = () => {
  const btn = App.$('#gift-open');
  if (!btn) return;
  const g = CONFIG.gift;
  btn.addEventListener('click', () => {
    const list = [['Chú rể', CONFIG.groom, g.groomQr, 'chu-re'], ['Cô dâu', CONFIG.bride, g.brideQr, 'co-dau']].filter((x) => x[2]);
    const wrap = document.createElement('div');
    wrap.className = 'dialog';
    wrap.innerHTML = `
      <div class="dialog-box" role="dialog" aria-modal="true" aria-label="Mừng cưới">
        <button class="dialog-close" aria-label="Đóng">${App.icon('x', 16)}</button>
        <h3>Mừng cưới</h3><span class="dialog-line"></span>
        <div class="qr-grid ${list.length === 1 ? 'single' : ''}">${list.map(([role, name, src, slug]) => `
          <div class="qr-item"><p class="qr-role">${role}</p>
            <div class="qr-plate"><img src="${App.esc(src)}" alt="Mã QR ${App.esc(name)}"></div>
            <a class="qr-download" href="${App.esc(src)}" download="ma-qr-${slug}.png">${App.icon('download', 14)} Tải mã QR</a>
            <p class="qr-name">${App.esc(name)}</p></div>`).join('')}</div>
      </div>`;
    document.body.append(wrap);
    App.lockScroll(true);
    App.$('.dialog-close', wrap).focus();
    const close = () => {
      removeEventListener('keydown', esc);
      App.lockScroll(false);
      wrap.classList.add('closing');
      setTimeout(() => wrap.remove(), 200);
      btn.focus({ preventScroll: true });
    };
    const esc = (e) => e.key === 'Escape' && close();
    addEventListener('keydown', esc);
    wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('.dialog-close')) close(); });
  });
};
