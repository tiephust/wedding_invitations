/* Dựng HTML toàn bộ thiệp từ config.js.
   reveal(kiểu, delay, duration, class, nội dung) = một khối "hiện dần khi cuộn".
   Kiểu: fade-up | from-left | from-right | rotate-left | rotate-right | soft-scale | film-roll | stagger
   Vị trí bắt đầu của từng kiểu nằm trong css/theme.css (tìm "--gb-reveal-from"). */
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
      <div class="card-countdown-inner">
        ${reveal('soft-scale', 0, 1750, 'logo', `
          <div class="monogram-text" id="monogram">
            <span class="monogram-initial monogram-groom">${App.initial(C.groom)}</span>
            <span class="monogram-initial monogram-bride">${App.initial(C.bride)}</span>
          </div>`)}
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
            <img class="envelope-back" src="assets/theme/envelope-back-custom.png" alt="">
            <div class="envelope-picture picture-one">${photo(C.countdown.envelopeImages[0], 'Khoảnh khắc của cặp đôi')}</div>
            <div class="envelope-picture picture-two">${photo(C.countdown.envelopeImages[1], 'Khoảnh khắc của cặp đôi')}</div>
            <img class="envelope-front" src="assets/theme/envelope-front-custom.png" alt="">
          </div>`)}
      </div>
    </section>`;

  const saveDate = () => `
    <section class="card-section save-date-section" data-focal-bg="${esc(C.saveTheDate.image)}">
      <div class="save-date-shade"></div>
      ${reveal('from-left', 0, 1850, 'save-date-heading', `<h2 class="font2">${esc(C.saveTheDate.title)}</h2>`)}
    </section>`;

  const parent = (f, type, delay) => reveal(type, delay, 1800, 'parent', `
    <div class="label">${esc(f.label)}</div>
    ${f.father ? `<div data-fit-item class="parent-name"><span class="name-title">Ông: </span>${esc(f.father)}</div>` : ''}
    ${f.mother ? `<div data-fit-item class="parent-name"><span class="name-title">Bà: </span>${esc(f.mother)}</div>` : ''}
    ${f.address ? `<div class="family-address">${esc(f.address)}</div>` : ''}`);

  const eventBlock = (e) => {
    const [venue, ...rest] = (e.location || '').split('\n');
    return `
    <div class="invitation-event-block ${e.featured ? 'invitation-event-featured' : ''}" data-event-style="${e.featured ? 'featured' : 'standard'}">
      ${reveal('fade-up', 0, 1650, 'text', `<div class="event-title" data-flanked><span class="event-title-text" data-fit-item>${esc(e.name)}</span></div>`)}
      <div class="date-and-time">
        <div class="date-and-time-inner">
          ${reveal('soft-scale', 80, 1750, 'time', `${esc(e.time)} - ${App.weekday(e.date)}`)}
          ${reveal('soft-scale', 160, 1750, 'date', App.formatDate(e.date))}
        </div>
        ${reveal('fade-up', 220, 1650, 'lunar-date', App.lunar(e.date))}
      </div>
      ${reveal('fade-up', 120, 1650, 'text venue-label', 'Địa điểm:')}
      ${reveal('fade-up', 190, 1700, 'hotel', esc(venue))}
      ${rest.length ? reveal('fade-up', 250, 1700, 'address', esc(rest.join('\n'))) : ''}
      ${e.map ? reveal('fade-up', 320, 1650, '', `<a class="location-button" href="${esc(e.map)}" target="_blank" rel="noreferrer">${icon('pin')} Chỉ đường</a>`) : ''}
    </div>`;
  };
  App.renderEvents = (side) => C.invitation.events[side].map(eventBlock).join('');

  const info = () => {
    const ben = { trai: 'groom', gai: 'bride' }[q.get('ben')];
    const first = ben || C.invitation.firstSide;
    const order = first === 'bride' ? ['bride', 'groom'] : ['groom', 'bride'];
    App.currentSide = first;
    return `
    <section class="card-section info-section card-info">
      <div class="card-info-inner">
        <div class="parents" data-fit-group='{"min":0.5}'>
          ${parent(C.family.groom, 'from-left', 0)}
          <div class="v-divider"></div>
          ${parent(C.family.bride, 'from-right', 130)}
        </div>
        ${reveal('soft-scale', 0, 1650, 'side-switch-wrap', `<div class="side-switch">${order.map((s) =>
          `<button type="button" data-side="${s}" class="${s === first ? 'active' : ''}">${esc(C.family[s].label)}</button>`).join('')}</div>`)}
        ${reveal('fade-up', 0, 1700, 'text invitation-copy', `
          <div>${esc(C.invitation.prefix)}</div>
          <div class="invitation-guest-name font2" data-fit='{"min":0.35,"gutter":0}'>${esc(q.get('khach') || C.invitation.guest)}</div>
          <div class="pre-line">${esc(C.invitation.message)}</div>`)}
        ${reveal('soft-scale', 120, 1850, '', `
          <div class="names" data-fit-group='{"min":0.5}'>
            <div data-fit-item class="name font2">${esc(C.groom)}</div>
            <div class="and font1">and</div>
            <div data-fit-item class="name font2">${esc(C.bride)}</div>
          </div>`)}
        <div id="events">${App.renderEvents(first)}</div>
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

  /* Danh sách phẳng cho khung xem ảnh: 2 ảnh đầu rồi tới từng chương */
  App.photos = [...C.album.cover, ...C.album.chapters.flatMap((ch) => ch.photos.map((p) => p[1]))];

  const gallery = () => {
    if (!App.photos.length) return '';
    const { cover, film, chapters } = C.album;
    const big = (i, tilt) => !cover[i] ? '' : `
      <button type="button" class="gallery-image ${tilt}" data-photo="${i}" aria-label="Xem ảnh ${i + 1} trong album">
        <div class="gallery-image-crop">${photo(cover[i], 'Ảnh cưới')}</div></button>`;
    const strip = (hidden) => `
      <div class="film-sequence" ${hidden ? 'aria-hidden="true"' : ''}>
        ${film.map((src) => `<div>${photo(src, '')}</div>`).join('')}
      </div>`;
    let n = cover.length;
    const cell = ([size, src, zoom = 1], i) => {
      const [fx, fy] = C.focus[src.split('/').pop()] || [0.5, 0.5];
      return `
        <button type="button" class="photo photo-${size}" data-photo="${n++}" aria-label="Xem ảnh ${n} trong album"
          style="--gb-reveal-item-delay:${Math.min(180 * Math.floor(i / 2), 900)}ms;--zoom:${Number(zoom)};--focus:${fx * 100}% ${fy * 100}%">${photo(src, 'Khoảnh khắc ' + n)}</button>`;
    };
    const chapter = (ch) => `<div class="chapter chapter-${ch.tone}">${reveal('stagger', 0, 1750, 'photo-grid', ch.photos.map(cell).join(''))}</div>`;
    return `
    <section class="card-section gallery-section card-gallery">
      ${film.length ? reveal('film-roll', 0, 2200, 'film-reveal', `
        <div class="film-frame">
          <img class="film-overlay" src="assets/theme/film.png" alt="">
          <div class="film-images">${strip(false)}${strip(true)}</div>
        </div>`) : ''}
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
      <div class="gallery-header-background"></div>
      ${chapters.map(chapter).join('')}
    </section>`;
  };

  const guestbook = () => !C.guestbook.enabled ? '' : `
    <section class="card-section comments-section card-comments">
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

  const coin = (n, size, pos) => `
    <span class="gift-coin gift-coin-${n}" style="${pos}"><svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#fbbf24" stroke="#d97706" stroke-width="1.5"/>
      <text x="12" y="16" text-anchor="middle" fill="#92400e" font-size="11" font-weight="bold">$</text></svg></span>`;
  const gift = () => !C.gift.enabled || !(C.gift.groomQr || C.gift.brideQr) ? '' : `
    <section class="gift">
      <h2 class="gift-title">${esc(C.gift.title)}</h2>
      <div class="gift-rule"></div>
      <div class="gift-body" data-spring>
        <div class="gift-art">
          ${coin(1, 20, 'left:50%;margin-left:-10px;top:36px')}${coin(2, 18, 'left:15%;top:46px')}
          ${coin(3, 22, 'right:15%;top:46px')}${coin(4, 16, 'left:35%;top:56px')}
          <button type="button" id="gift-open" aria-label="Mở bao lì xì mừng cưới">
            <span class="gift-shake"><svg viewBox="0 0 160 200" aria-hidden="true">
              <rect x="10" y="10" width="140" height="180" rx="12" fill="#dc2626"/><rect x="10" y="80" width="140" height="110" fill="#b91c1c"/>
              <rect x="10" y="178" width="140" height="12" rx="12" fill="#b91c1c"/><path d="M10 80 L80 40 L150 80" fill="#ef4444"/>
              <rect x="20" y="20" width="120" height="160" rx="8" fill="none" stroke="#fbbf24" stroke-width="2" opacity=".6"/>
              <circle cx="80" cy="115" r="30" fill="#fbbf24" opacity=".9"/><circle cx="80" cy="115" r="26" fill="#dc2626"/>
              <text x="80" y="124" text-anchor="middle" fill="#fbbf24" font-size="28" font-weight="bold" font-family="serif">囍</text>
              <g fill="#fbbf24" opacity=".5"><circle cx="40" cy="50" r="3"/><circle cx="120" cy="50" r="3"/><circle cx="40" cy="160" r="3"/><circle cx="120" cy="160" r="3"/></g>
            </svg></span>
          </button>
        </div>
        <p class="gift-message">${esc(C.gift.message)}</p>
      </div>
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
    const op = C.effects.opening;
    const root = document.documentElement.style;
    root.setProperty('--opening-delay', op.delay + 'ms');
    root.setProperty('--opening-duration', op.duration + 'ms');
    root.setProperty('--opening-easing', op.easing);
    root.setProperty('--film-seconds', C.effects.filmSeconds + 's');

    App.$('#app').innerHTML = `
      ${op.enabled ? '<div class="opening-sides" aria-hidden="true"><div class="card-side opening-left"></div><div class="card-side opening-right"></div></div>' : ''}
      <div class="card-wrapper">
        ${hero()}${countdown()}${saveDate()}${info()}${couple()}${gallery()}${guestbook()}${rsvp()}${gift()}${footer()}
      </div>`;
  };
})();
