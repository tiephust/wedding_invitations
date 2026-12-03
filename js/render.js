/* Dựng HTML toàn bộ thiệp từ config.js.
   reveal(kiểu, delay, duration, class, nội dung) = một khối "hiện dần khi cuộn".
   Kiểu: fade-up | from-left | from-right | rotate-left | rotate-right | soft-scale | film-roll | door-left | door-right | flip-up
   Vị trí bắt đầu của từng kiểu nằm trong css/theme.css và css/identity.css (tìm "--gb-reveal-from"). */
(function () {
  const { esc, icon } = App;
  const C = window.CONFIG;
  const q = new URLSearchParams(location.search);

  const reveal = (type, delay, duration, cls, html) => {
    const k = C.effects.reveal.speed || 1;
    return `<div class="reveal reveal-${type} ${cls || ''}" data-reveal="${type}" ` +
      `style="--gb-reveal-delay:${Math.round(delay / k)}ms;--gb-reveal-duration:${Math.round(duration / k)}ms">${html}</div>`;
  };
  /* Ảnh cắt theo điểm lấy nét trong config.focus */
  const photo = (src, alt = '', attrs = 'loading="lazy"') =>
    `<img src="${esc(src)}" alt="${esc(alt)}" data-focal ${attrs}>`;

  const hero = () => `
    <section id="home" class="card-section hero-section" data-focal-bg="${esc(C.hero.image)}">
      <div class="hero-overlay"></div>
      <div class="card-banner-inner">
        <div><h1 class="wedding-text font1">${esc(C.hero.title)}</h1></div>
        <div class="wedding-name-wrapper">
          ${C.hero.tagline ? `<p class="hero-tagline">${esc(C.hero.tagline)}</p>` : ''}
          <div class="wedding-name" data-fit='{"min":0.5}'>
            <span>${esc(C.groom)}</span><span>&amp;</span><span>${esc(C.bride)}</span>
          </div>
          <div class="wedding-date">${App.formatDate(C.countdown.date)}</div>
        </div>
      </div>
    </section>`;

  const countdown = () => `
    <section class="card-section countdown-section card-countdown">
      ${App.flora('canhDao', 'fl-top')}${App.flora('chumTulip', 'fl-bottom')}
      <div class="card-countdown-inner">
        ${reveal('soft-scale', 0, 1750, 'logo', `
          <svg class="mono-logo" viewBox="0 0 300 190" role="img" aria-label="${esc(C.monogram.join(' & '))}">
            <text x="98" y="122" class="ml a">${esc(C.monogram[0])}</text><text x="206" y="136" class="ml b">${esc(C.monogram[1])}</text>
          </svg>`)}
        ${reveal('fade-up', 90, 1650, '', `<h3 class="pre-line">${esc(C.countdown.heading)}</h3>`)}
        ${reveal('fade-up', 190, 1700, '', `
          <div class="countdown-inner font2" aria-label="Đếm ngược đến ngày cưới">
            ${['days', 'hours', 'minutes', 'seconds'].map((k, i) => `
              <div class="countdown-piece">${i ? '<div class="colon">:</div>' : ''}
                <div class="box"><div class="value" data-count="${k}">0</div></div>
              </div>`).join('')}
          </div>`)}
        ${reveal('rotate-right', 120, 2000, 'envelope-wrap', `
          <div class="envelope-photo">
            <div class="env-flora">${App.flora('bo')}</div>
            <svg class="env-back" viewBox="0 0 600 900" aria-hidden="true"><path d="M14,500 L262,214 Q300,180 338,214 L586,500 Z" fill="#f6f3f1" stroke="#ddd6d2"/><path d="M42,500 L270,236 Q300,208 330,236 L558,500 Z" fill="#7a0d1f"/><rect x="14" y="498" width="572" height="376" rx="8" fill="#640818"/></svg>
            <div class="env-liner">${App.flora('bong')}${App.flora('bong')}${App.flora('bong')}</div>
            <div class="envelope-picture picture-one">${photo(C.countdown.envelopeImages[0], 'Khoảnh khắc của cặp đôi')}</div>
            <div class="envelope-picture picture-two">${photo(C.countdown.envelopeImages[1], 'Khoảnh khắc của cặp đôi')}</div>
            <div class="env-pocket">${App.envelope.pocket(572, 376)}</div>
            <img class="env-seal" src="assets/theme/seal.webp" alt="Con dấu ${esc(C.monogram.join(' & '))}">
          </div>`)}
      </div>
    </section>`;

  const saveDate = () => `
    <section class="card-section save-date-section" data-focal-bg="${esc(C.saveTheDate.image)}">
      <div class="save-date-shade"></div>
      ${reveal('from-left', 0, 1850, 'save-date-heading', `<h2 class="font2">${esc(C.saveTheDate.title)}</h2>`)}
    </section>`;

  const family = (f, type, delay) => reveal(type, delay, 1900, 'fam', `
    <div class="fam-card">
      <div class="label">${esc(f.label)}</div>
      ${f.father ? `<div class="fam-title">Ông</div><div data-fit-item class="parent-name">${esc(f.father)}</div>` : ''}
      ${f.mother ? `<div class="fam-title">Bà</div><div data-fit-item class="parent-name">${esc(f.mother)}</div>` : ''}
      ${f.address ? `<a class="family-address" target="_blank" rel="noreferrer" aria-label="Chỉ đường tới ${esc(f.label)}: ${esc(f.address)}"
        href="${esc(f.map || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(f.address))}">
        <span class="pin-hop">${icon('pin', 34)}<i></i></span><span>${esc(f.address)}</span><b class="pin-go">Chỉ đường</b></a>` : ''}
    </div>`);

  const eventBlock = (e) => {
    const [venue, ...rest] = (e.location || '').split('\n');
    const [y, m, d] = e.date.split('-');
    return reveal('flip-up', 0, 1700, `ticket ${e.featured ? 'ticket-main' : ''}`, `
      <div class="ticket-stub">
        <span class="t-week">${App.weekday(e.date)}</span><span class="t-day">${d}</span><span class="t-month">${m}.${y}</span><span class="t-time">${esc(e.time)}</span>
      </div>
      <div class="ticket-body">
        <div class="event-title">${esc(e.name)}</div>
        <div class="lunar-date">${App.lunar(e.date)}</div>
        ${e.map ? `<a class="hotel" href="${esc(e.map)}" target="_blank" rel="noreferrer">${icon('pin', 15)}<span>${esc(venue)}</span></a>` : `<div class="hotel">${esc(venue)}</div>`}
        ${rest.length ? `<div class="address">${esc(rest.join('\n'))}</div>` : ''}
      </div>`);
  };

  /* Tờ lịch tháng cưới, ngày cưới được khoanh tim */
  const calendar = () => {
    const [y, m, d] = C.countdown.date.split('-').map(Number);
    const first = (new Date(y, m - 1, 1).getDay() + 6) % 7, days = new Date(y, m, 0).getDate();
    return `<div class="cal"><div class="cal-head"><span>Tháng</span><b>${String(m).padStart(2, '0')}</b><span>${y}</span></div>
      <div class="cal-grid">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((x) => `<i>${x}</i>`).join('')}${'<span></span>'.repeat(first)}${Array.from({ length: days }, (_, i) => i + 1 === d
        ? `<span class="cal-day">${d}<svg viewBox="0 0 48 44" aria-hidden="true"><path pathLength="1" d="M24,40 C8,28 3,20 3,13 C3,6 8,2.5 13,2.5 C18,2.5 22,6 24,11 C26,6 30,2.5 35,2.5 C40,2.5 45,6 45,13 C45,20 40,28 22,41"/></svg></span>`
        : `<span>${i + 1}</span>`).join('')}</div></div>`;
  };
  App.renderEvents = (side) => C.invitation.events[side].map(eventBlock).join('');

  const info = () => {
    const ben = { trai: 'groom', gai: 'bride', man: 'groom', woman: 'bride' }[q.get('ben') || q.get('house')];
    const first = ben || C.invitation.firstSide;
    const order = first === 'bride' ? ['bride', 'groom'] : ['groom', 'bride'];
    App.currentSide = first;
    return `
    <section class="card-section info-section card-info">
      ${App.flora('canhDao', 'fl-top fl-flip')}
      <div class="card-info-inner">
        <div class="families" data-fit-group='{"min":0.5}'>
          ${family(C.family.groom, 'door-left', 0)}
          ${family(C.family.bride, 'door-right', 0)}
        </div>
        ${App.thread('heart', 'thread-fam')}
        ${reveal('fade-up', 0, 1700, 'text invitation-copy', `
          <div>${esc(C.invitation.prefix)}</div>
          <div class="invitation-guest-name" data-fit='{"min":0.35,"gutter":0}'>${esc(q.get('khach') || C.invitation.guest)}</div>
          <div class="pre-line">${esc(C.invitation.message)}</div>`)}
        ${reveal('soft-scale', 120, 1850, '', `
          <div class="names" data-fit-group='{"min":0.5}'>
            <div data-fit-item class="name">${esc(C.groom)}</div>
            <div class="and">&amp;</div>
            <div data-fit-item class="name">${esc(C.bride)}</div>
          </div>`)}
        ${reveal('flip-up', 0, 1900, 'cal-wrap', calendar())}
        ${reveal('soft-scale', 0, 1650, 'side-switch-wrap', `<div class="side-switch" data-on="${order.indexOf(first)}">${order.map((s) =>
          `<button type="button" data-side="${s}" class="${s === first ? 'active' : ''}">${esc(C.family[s].label)}</button>`).join('')}</div>`)}
        <div id="events">${App.renderEvents(first)}</div>
        ${C.rsvp.enabled ? reveal('fade-up', 0, 1500, 'go-rsvp-wrap', `<button type="button" class="go-rsvp" id="go-rsvp">${App.icon('check', 15)} Xác nhận tham dự${C.bus?.groom?.enabled || C.bus?.bride?.enabled ? ' &amp; đi xe' : ''}</button>`) : ''}
      </div>
    </section>`;
  };

  const couple = () => `
    <section class="card-section love-story-section card-love-story">
      <div class="card-love-story-inner">
        ${reveal('fade-up', 0, 1700, '', `<h2>${esc(C.couple.title)}</h2>`)}
        <div class="groom-bride" data-fit-group='{"min":0.5}'>
          <div class="person-row">
            ${reveal('rotate-left', 0, 2000, 'person-photo-reveal', `<div class="person-photo">${photo(C.couple.groomImage, 'Ảnh chú rể ' + C.groom)}</div>`)}
            ${reveal('from-right', 150, 1850, 'person-info', `<div class="person-info-inner"><div class="label font1">Chú rể</div><div data-fit-item class="name">${esc(C.groom)}</div></div>`)}
          </div>
          <div class="person-row reverse">
            ${reveal('from-left', 130, 1850, 'person-info', `<div class="person-info-inner"><div class="label font1">Cô dâu</div><div data-fit-item class="name">${esc(C.bride)}</div></div>`)}
            ${reveal('rotate-right', 0, 2000, 'person-photo-reveal', `<div class="person-photo">${photo(C.couple.brideImage, 'Ảnh cô dâu ' + C.bride)}</div>`)}
          </div>
        </div>
      </div>
    </section>`;

  /* Danh sách phẳng cho khung xem ảnh: 2 ảnh đầu rồi tới từng chương, cuối cùng là băng phim */
  App.photos = [...C.album.cover, ...C.album.chapters.flatMap((ch) => ch.photos.map((p) => p[1])), ...C.album.film.map((f) => [].concat(f)[0])];

  const gallery = () => {
    if (!App.photos.length) return '';
    const { cover, film, chapters } = C.album;
    const big = (i, tilt) => !cover[i] ? '' : `
      <button type="button" class="gallery-image ${tilt}" data-photo="${i}" aria-label="Xem ảnh ${i + 1} trong album">
        <div class="gallery-image-crop">${photo(cover[i], 'Ảnh cưới')}</div></button>`;
    let n = cover.length;
    const cell = ([size, src, zoom = 1, open = ''], i) => {
      const [fx, fy] = C.focus[src.split('/').pop()] || [0.5, 0.5];
      return `
        <button type="button" class="photo photo-${size}${open ? '' : ' reveal reveal-ph'}" ${open ? `data-fx="${esc(open)}"` : 'data-reveal="ph"'} data-photo="${n++}" aria-label="Xem ảnh ${n} trong album"
          style="--gb-reveal-delay:${size === 'small' ? 120 + 160 * (i % 2) : 0}ms;--gb-reveal-duration:${Math.round(1700 / (C.effects.reveal.speed || 1))}ms;--zoom:${Number(zoom)};--focus:${fx * 100}% ${fy * 100}%">${photo(src, 'Khoảnh khắc ' + n)}${App.fx(open)}</button>`;
    };
    const chapter = (ch) => `${[].concat(ch.scene || []).map(App.scene).join('')}<div class="chapter chapter-${ch.tone}"><div class="photo-grid">${ch.photos.map(cell).join('')}</div>${ch.photos.map(([k]) => (/^inset/.test(k) ? App.flora('chumTulip', 'fl-' + k) : '')).join('')}</div>`;
    const reel = () => {
      const slide = (f) => {
        const [src, zoom = 1] = [].concat(f), [fx, fy] = C.focus[src.split('/').pop()] || [0.5, 0.5], at = `${fx * 100}% ${fy * 100}%`;
        return `<button type="button" class="reel-slide" data-photo="${n++}" data-at="${at}" style="--zoom:${Number(zoom)};--focus:${at}" aria-label="Xem ảnh ${n} trong album">${photo(src, 'Khoảnh khắc ' + n)}</button>`;
      };
      return `<div class="reel-wrap"><div class="reel"><div class="reel-view">${film.map(slide).join('')}</div>
        <div class="reel-strip"><i class="reel-holes"></i><div class="reel-track"></div><i class="reel-holes"></i></div></div></div>`;
    };
    return `
    <section class="card-section gallery-section card-gallery">
      <div class="gallery-header">
        <div class="gallery-person gallery-person-left">
          ${reveal('from-left', 100, 1850, 'gallery-info', '<div class="label font1">The</div><div class="name">Album</div>')}
          ${reveal('rotate-left', 0, 2000, 'gallery-image-reveal', big(0, 'tilted-right'))}
        </div>
        <div class="gallery-person gallery-person-right">
          ${reveal('rotate-right', 0, 2000, 'gallery-image-reveal', big(1, 'tilted-left'))}
          ${reveal('from-right', 120, 1850, 'gallery-info', '<div class="name">Of<br>Love</div>')}
        </div>
      </div>
      <div class="gallery-header-background">${App.flora('bui')}</div>
      ${chapters.map(chapter).join('')}
      ${film.length ? reel() : ''}
    </section>`;
  };

  const guestbook = () => !C.guestbook.enabled ? '' : `
    <section class="card-section comments-section card-comments">
      ${App.flora('hang', 'fl-foot')}
      <div class="inner">
        ${reveal('fade-up', 0, 1700, '', `<h2 class="card-section-title font1">${esc(C.guestbook.title)}</h2>`)}
        ${reveal('fade-up', 110, 1700, '', `<p class="card-section-subtitle">${esc(C.guestbook.subtitle)}</p>`)}
        ${reveal('soft-scale', 180, 1850, 'guestbook-shell', `
          <div class="guestbook-board-heading"><span>Những dấu yêu ở lại</span><small id="gb-count">0 chữ ký</small></div>
          <div class="signature-board" id="gb-board">
            <img class="signature-board-image" src="${esc(C.guestbook.boardImage)}" alt="Nền sổ lưu bút" draggable="false">
            <div class="signature-board-wash"></div>
            <div id="gb-signatures"></div>
          </div>
          <div id="gb-flow"></div>`)}
        <div class="comment-list" id="gb-list"></div>
      </div>
    </section>`;

  const rsvp = () => !C.rsvp.enabled ? '' : `
    <section class="card-section rsvp-section">
      <div class="rsvp-inner">
        ${reveal('fade-up', 0, 1700, '', `<div class="rsvp-eyebrow">${esc(C.rsvp.eyebrow)}</div><h2 class="card-section-title font1">${esc(C.rsvp.title)}</h2>`)}
        ${reveal('soft-scale', 180, 1850, 'rsvp-card', '<div id="rsvp"></div>')}
        <p class="form-message" id="rsvp-message" role="status" hidden></p>
      </div>
    </section>`;

  const pack = (role, name, src, slug, i, bank = []) => !src ? '' : reveal(i ? 'from-right' : 'from-left', 120 * i, 1700, 'pack-wrap', `
    <div class="pack">
      <div class="pack-card">
        <p class="pack-role">${role}</p>
        <button type="button" class="qr-zoom" data-role="${role}" data-name="${esc(name)}" data-file="ma-qr-${slug}.png"><img src="${esc(src)}" alt="Mã QR ${esc(name)}" loading="lazy"></button>
        <p class="pack-name">${esc(name)}</p>
        ${bank.length ? `<p class="pack-bank"><span>${esc(bank[0])}</span><span>${esc(bank[1])}</span><b>${esc(bank[2])}</b></p>` : ''}
        <a class="qr-download" href="${esc(src)}" download="ma-qr-${slug}.png">${icon('download', 13)} Tải mã</a>
      </div>
      <button type="button" class="pack-btn" aria-label="Mở lì xì mừng ${role.toLowerCase()} ${esc(name)}">
        <span class="pack-back"></span><span class="pack-front"><span class="pack-label">${role}</span></span><span class="pack-flap"></span><span class="pack-coin">囍</span>
      </button>
    </div>`);
  const gift = () => !C.gift.enabled || !(C.gift.groomQr || C.gift.brideQr) ? '' : `
    <section class="gift" id="mung-cuoi">
      <div class="gift-rays" aria-hidden="true"></div>
      ${reveal('fade-up', 0, 1600, '', `<h2 class="gift-title">${esc(C.gift.title)}</h2><p class="gift-message">${esc(C.gift.message)}</p>`)}
      <div class="packs">${pack('Chú rể', C.groom, C.gift.groomQr, 'chu-re', 0, C.gift.groomBank)}${pack('Cô dâu', C.bride, C.gift.brideQr, 'co-dau', 1, C.gift.brideBank)}</div>
      ${App.flora('hang', 'fl-gift')}
    </section>`;

  const footer = () => `
    <footer class="app-footer">
      ${photo(C.footer.image, 'Ảnh kết', 'class="footer-image" loading="lazy"')}
      <div class="footer-overlay"></div>
      ${reveal('fade-up', 0, 1850, 'footer-content', `
        <h2 class="footer-thank-you">${esc(C.footer.title)}</h2>
        ${C.footer.message ? `<p class="footer-tagline">${esc(C.footer.message)}</p>` : ''}
        <p class="footer-names" data-fit='{"min":0.55}'>${esc(C.groom)} &amp; ${esc(C.bride)} · ${App.formatDate(C.countdown.date)}</p>`)}
    </footer>`;

  App.render = () => {
    document.title = C.pageTitle;
    App.$('#app').innerHTML = `
      <div class="card-wrapper">
        ${hero()}${countdown()}${saveDate()}${info()}${couple()}${gallery()}${guestbook()}${rsvp()}${gift()}${footer()}
      </div>`;
  };
})();
