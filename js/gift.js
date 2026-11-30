/* MỪNG CƯỚI: hai bao lì xì 3D, chạm thì nắp mở và thẻ QR rút lên; chạm mã QR để phóng to.
   Nút lì xì cố định (góc phải): kéo rèm đỏ rồi đưa thẳng tới đây và mở sẵn cả hai bao. */
App.initGift = () => {
  const sec = App.$('#mung-cuoi');
  if (!sec) return;
  const packs = App.$$('.pack', sec);
  const toggle = (p, on = !p.classList.contains('open')) => {
    p.style.setProperty('--ch', App.$('.pack-card', p).offsetHeight + 'px');
    p.classList.toggle('open', on);
    App.$('.pack-btn', p).setAttribute('aria-expanded', on);
    App.$('.pack-card', p).inert = !on;
  };
  packs.forEach((p) => {
    toggle(p, false);
    App.$('.pack-btn', p).addEventListener('click', () => toggle(p));
    App.$('.qr-zoom', p).addEventListener('click', (e) => zoom(e.currentTarget));
  });

  /* Phóng to mã QR */
  function zoom(btn) {
    const img = App.$('img', btn), wrap = document.createElement('div');
    wrap.className = 'dialog';
    wrap.innerHTML = `
      <div class="dialog-box" role="dialog" aria-modal="true" aria-label="${App.esc(img.alt)}">
        <button class="dialog-close" aria-label="Đóng">${App.icon('x', 16)}</button>
        <h3>Mừng cưới</h3><span class="dialog-line"></span>
        <div class="qr-grid single"><div class="qr-item"><p class="qr-role">${App.esc(btn.dataset.role)}</p>
          <div class="qr-plate"><img src="${App.esc(img.getAttribute('src'))}" alt="${App.esc(img.alt)}"></div>
          <a class="qr-download" href="${App.esc(img.getAttribute('src'))}" download="${App.esc(btn.dataset.file)}">${App.icon('download', 14)} Tải mã QR</a>
          <p class="qr-name">${App.esc(btn.dataset.name)}</p></div></div>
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
  }

  /* Nút lì xì cố định */
  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'lixi-fab';
  fab.setAttribute('aria-label', 'Tới phần mừng cưới');
  fab.innerHTML = `<span class="lixi-shake">${App.lixi()}</span><span class="lixi-text">Mừng cưới</span>`;
  document.body.append(fab);
  const show = () => fab.classList.add('on');
  App.isOpen ? show() : App.on('opened', () => setTimeout(show, 900));
  // đang đứng ở phần mừng cưới hoặc chân trang thì ẩn nút
  const at = new Set(), spot = new IntersectionObserver((es) => {
    es.forEach((e) => at[e.isIntersecting ? 'add' : 'delete'](e.target));
    fab.classList.toggle('here', at.size > 0);
  }, { threshold: 0.35 });
  [sec, App.$('.app-footer')].forEach((e) => e && spot.observe(e));

  let busy = false;
  fab.addEventListener('click', () => {
    if (busy) return;
    busy = true;
    App.holdScroll?.();
    const go = () => {
      sec.classList.add('seen');
      App.$$('.reveal', sec).forEach((r) => r.classList.add('is-visible', 'reveal-settled'));
      scrollTo({ top: scrollY + sec.getBoundingClientRect().top, behavior: 'instant' });
    };
    const openAll = () => packs.forEach((p, i) => setTimeout(() => toggle(p, true), 260 * i));
    if (App.reducedMotion()) { go(); openAll(); busy = false; return; }
    const cur = document.createElement('div');
    cur.className = 'curtain';
    cur.innerHTML = '<i></i><i></i><b>囍</b>';
    document.body.append(cur);
    requestAnimationFrame(() => requestAnimationFrame(() => cur.classList.add('shut')));
    setTimeout(() => { go(); App.petals?.(40); }, 780);
    setTimeout(() => cur.classList.add('part'), 1250);
    setTimeout(openAll, 1650);
    setTimeout(() => { cur.remove(); busy = false; }, 2300);
  });
};

/* Hình bao lì xì (dùng cho nút cố định) */
App.lixi = () => `<svg viewBox="0 0 60 80" aria-hidden="true"><rect x="2" y="2" width="56" height="76" rx="6" fill="#c4122b"/><path d="M2,8 Q2,2 8,2 H52 Q58,2 58,8 V22 Q30,46 2,22 Z" fill="#e0263d"/>
  <path d="M2,22 Q30,46 58,22" fill="none" stroke="#f4dcd6" stroke-width="1.4" opacity=".85"/><circle cx="30" cy="35" r="10.5" fill="#f6ebe8"/><circle cx="30" cy="35" r="8.6" fill="none" stroke="#c4122b" stroke-width=".8"/>
  <text x="30" y="39.6" text-anchor="middle" font-size="13" font-weight="700" fill="#c4122b" font-family="serif">囍</text><path d="M14,64 q8,-8 16,0 t16,0" fill="none" stroke="#f4dcd6" stroke-width="1.2" opacity=".6"/></svg>`;
