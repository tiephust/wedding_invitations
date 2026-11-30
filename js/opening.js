/* MÀN MỞ THIỆP: cảnh 3D (intro3d.js) -> phong thư xoay ra, chạm con dấu -> tơ tuột, nắp mở 3D mang theo con dấu nguyên vẹn, thiệp rút lên
   -> hai cánh thiệp mở ra, bên trong chính là màn đầu, phóng lớn thành trang thật. CSS: css/opening.css */
(function () {
  const C = window.CONFIG, op = C.effects.opening, q = new URLSearchParams(location.search);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const anim = (el, frames, o) => el.animate(frames, { fill: 'forwards', easing: 'cubic-bezier(.45,.05,.25,1)', ...o }).finished.catch(() => {});

  /* Phong thư dùng chung cho màn mở và phần đếm ngược */
  App.envelope = {
    pocket: (w, h) => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="pkL" x1="0" x2="1"><stop offset="0" stop-color="#f7f5f3"/><stop offset="1" stop-color="#ebe7e4"/></linearGradient>
      <linearGradient id="pkR" x1="1" x2="0"><stop offset="0" stop-color="#f5f3f1"/><stop offset="1" stop-color="#e9e5e2"/></linearGradient>
      <linearGradient id="pkB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfcfb"/><stop offset="1" stop-color="#f1eeeb"/></linearGradient></defs>
      <path d="M0,0 L${w * 0.52},${h * 0.5} L0,${h} Z" fill="url(#pkL)"/><path d="M${w},0 L${w * 0.48},${h * 0.5} L${w},${h} Z" fill="url(#pkR)"/>
      <path d="M0,${h} L${w * 0.44},${h * 0.43} Q${w * 0.5},${h * 0.37} ${w * 0.56},${h * 0.43} L${w},${h} Z" fill="#8a7a78" opacity=".28" transform="translate(0 -5)"/>
      <path d="M0,${h} L${w * 0.44},${h * 0.44} Q${w * 0.5},${h * 0.38} ${w * 0.56},${h * 0.44} L${w},${h} Z" fill="url(#pkB)" stroke="#d9d3cf" stroke-width="1"/></svg>`,
  };

  const word = (k) => App.esc(op.words?.[k] || '');
  const markup = () => {
    const guest = App.esc(q.get('khach') || C.invitation.guest), [a, b] = C.monogram;
    return `
    <div class="op" id="op" role="dialog" aria-label="Phong thư mời cưới">
      <canvas class="op-gl" aria-hidden="true"></canvas>
      <div class="op-words" aria-hidden="true"><p>${word(0)}</p><p>${word(1)}</p></div>
      <div class="op-inner" aria-hidden="true"></div>
      <div class="op-stage">
        <div class="op-float"><div class="op-env" hidden>
          <div class="ev ev-back"></div>
          <div class="ev ev-card">
            <div class="cd cd-in"></div>
            <div class="cd cd-l"><div class="cd-face"></div></div>
            <div class="cd cd-r"><div class="cd-face"></div></div>
            <div class="cd-title"><span class="mono">${App.esc(a)}<i>&amp;</i>${App.esc(b)}</span></div>
          </div>
          <div class="ev ev-pocket">${App.envelope.pocket(300, 400)}</div>
          <div class="ev ev-flap">
            <svg class="flap-out" viewBox="0 0 300 210" preserveAspectRatio="none"><defs><linearGradient id="fo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f0ee"/><stop offset="1" stop-color="#fffefd"/></linearGradient></defs>
              <path d="M0,0 H300 L166,198 Q150,216 134,198 Z" fill="url(#fo)" stroke="#d8d2ce"/></svg>
            <svg class="flap-in" viewBox="0 0 300 210" preserveAspectRatio="none"><path d="M0,0 H300 L166,198 Q150,216 134,198 Z" fill="#f3f0ee"/><path d="M14,0 H286 L163,186 Q150,200 137,186 Z" fill="#6d0a1a"/></svg>
            <div class="flap-flora">${App.flora('bong')}</div>
            <i class="seal-back"></i><button type="button" class="ev-seal" aria-label="Mở thiệp"></button>
          </div>
          <svg class="ev ev-thread" viewBox="0 0 300 400" aria-hidden="true"><path class="th-l" pathLength="1" d="M-4,214 C60,220 100,202 150,206"/><path class="th-r" pathLength="1" d="M304,214 C240,220 200,202 150,206"/>
            <path class="th-l" pathLength="1" d="M150,206 C120,160 84,166 92,194 C98,214 130,212 150,206 C128,236 116,262 96,282"/><path class="th-r" pathLength="1" d="M150,206 C180,160 216,166 208,194 C202,214 170,212 150,206 C172,236 184,262 204,282"/></svg>
          <div class="ev ev-front">
            <div class="stamp"><div>${App.flora('bong')}</div><span>${App.formatDate(C.countdown.date).slice(-4)}</span></div>
            <div class="postmark"><b>${App.esc(a)} &amp; ${App.esc(b)}</b><em>${App.formatDate(C.countdown.date)}</em></div>
            <div class="label-tag"><small>${App.esc(C.invitation.prefix)}</small><strong>${guest}</strong><span class="mono">${App.esc(a)}<i>&amp;</i>${App.esc(b)}</span></div>
          </div>
        </div></div>
      </div>
      <p class="op-hint">Chạm con dấu để mở thiệp</p>
      <button type="button" class="op-skip">Bỏ qua</button>
    </div>`;
  };

  App.initOpening = () => {
    const finish = () => {
      document.documentElement.classList.remove('pre-open');
      App.isOpen = true;
      App.emit('opened');
    };
    if (!op.enabled || App.reducedMotion()) return finish();

    document.documentElement.classList.add('pre-open');
    document.body.insertAdjacentHTML('beforeend', markup());
    App.lockScroll(true);
    history.scrollRestoration = 'manual';
    scrollTo({ top: 0, behavior: 'instant' });

    const root = App.$('#op'), $ = (s) => App.$(s, root);
    const env = $('.op-env'), words = App.$$('.op-words p', root);
    const style = ['chim', 'cay', 'tim'].includes(q.get('mo')) ? q.get('mo') : op.style || 'chim';
    let gl = null, shown = false, opening = false, closed = false, auto = 0, ready = false;

    const showEnvelope = async () => {
      if (shown) return;
      shown = true;
      env.hidden = false;
      $('.op-skip').classList.add('gone');
      words.forEach((w) => w.classList.remove('on'));
      // dấu hiện ra từ ánh nhẫn, phong thư bung theo, mặt ghi tên trước rồi lật sang mặt niêm phong
      anim($('.op-stage'), [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
      await anim(env, [
        { transform: 'translateZ(-900px) rotateY(180deg) rotateZ(-16deg) scale(.2)' },
        { transform: 'translateZ(0) rotateY(180deg) rotateZ(-3deg) scale(1)' },
      ], { duration: 1300, easing: 'cubic-bezier(.16,1,.3,1)' });
      await wait(op.labelMs ?? 1300);
      if (closed) return;
      await anim(env, [{ transform: 'rotateY(180deg) rotateZ(-3deg)' }, { transform: 'translateY(-14px) rotateY(80deg) rotateZ(2deg) scale(1.05)', offset: 0.5 }, { transform: 'none' }], { duration: 1500, easing: 'cubic-bezier(.5,0,.2,1)' });
      root.classList.add('tied');
      await wait(700);
      ready = true;
      root.classList.add('ready');
      if (op.autoOpenAfter) auto = setTimeout(open, op.autoOpenAfter);
    };

    async function open() {
      if (opening || !ready) return;
      opening = true;
      clearTimeout(auto);
      root.classList.remove('ready');
      // 1. tơ tuột, con dấu nguyên vẹn nhấc nhẹ theo nắp
      root.classList.add('cut');
      await anim($('.ev-seal'), [{ scale: 1 }, { scale: 0.94, offset: 0.4 }, { scale: 1 }], { duration: 620 });
      // 2. nắp mở
      await anim($('.ev-flap'), [{ transform: 'translateZ(6px) rotateX(0)' }, { transform: 'translateZ(-8px) rotateX(180deg)' }], { duration: 1150 });
      // 3. thiệp rút lên, phong thư lùi xuống
      const card = $('.ev-card');
      await anim(card, [{ transform: 'translateZ(2px)' }, { transform: 'translateZ(2px) translateY(-62%)' }], { duration: 1050 });
      for (const s of ['.ev-back', '.ev-pocket', '.ev-flap']) anim($(s), [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 70vh' }], { duration: 1000, easing: 'cubic-bezier(.5,0,.8,.4)' });
      root.classList.add('flat');
      await anim(card, [{ transform: 'translateZ(2px) translateY(-62%)' }, { transform: 'translateZ(40px) translateY(-60%) rotateY(0) rotateX(0)', offset: 0.15 }, { transform: 'translateZ(70px) translateY(0) rotateY(-8deg) rotateX(4deg)', offset: 0.6 }, { transform: 'translateZ(2px) translateY(0)' }], { duration: 1150 });

      // 4. hai cánh mở ra, bên trong là bản sao màn đầu, phóng lớn khớp trang thật
      const r = $('.cd-in').getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
      const inner = $('.op-inner'), page = Math.min(480, document.documentElement.clientWidth);
      const hero = App.$('.hero-section').cloneNode(true);
      hero.style.width = page + 'px';
      inner.append(hero);
      document.documentElement.classList.remove('pre-open');
      const s0 = r.width / page, ox = vw / 2, x0 = r.left + r.width / 2 - ox, y0 = r.top;
      inner.style.setProperty('--page', page + 'px');
      const clip0 = `inset(0 ${(vw - page) / 2}px ${Math.max(0, vh - r.height / s0)}px ${(vw - page) / 2}px)`;
      const from = { transform: `translate(${x0}px,${y0}px) scale(${s0})`, clipPath: clip0, opacity: 1 };
      Object.assign(inner.style, from);
      inner.classList.add('on');
      $('.cd-in').remove();
      anim($('.cd-title'), [{ opacity: 1 }, { opacity: 0 }], { duration: 250 });
      anim($('.cd-l'), [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-158deg)' }], { duration: 1500 });
      anim($('.cd-r'), [{ transform: 'rotateY(0)' }, { transform: 'rotateY(158deg)' }], { duration: 1500 });
      await wait(700);
      root.classList.add('front');
      anim($('.op-stage'), [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.9)', opacity: 0 }], { duration: 1500, easing: 'cubic-bezier(.6,0,.4,1)' });
      await anim(inner, [from, { transform: 'none', clipPath: 'inset(0 0 0 0)', opacity: 1 }], { duration: 1600, easing: 'cubic-bezier(.65,0,.2,1)' });
      close(0);
    }

    function close(fade = 500) {
      if (closed) return;
      closed = true;
      clearTimeout(auto);
      App.lockScroll(false);
      finish();
      App.petals?.(46);
      anim(root, [{ opacity: 1 }, { opacity: 0 }], { duration: fade || 260 }).then(() => { gl?.dispose(); root.remove(); });
    }

    $('.ev-seal').addEventListener('click', open);
    env.addEventListener('click', open);
    $('.op-skip').addEventListener('click', (e) => { e.stopPropagation(); gl ? gl.skip() : showEnvelope(); });
    addEventListener('keydown', function key(e) {
      if (closed) return removeEventListener('keydown', key);
      if (e.key === 'Escape') close();
    });
    // nghiêng theo tay / chuột
    root.addEventListener('pointermove', (e) => {
      root.style.setProperty('--tx', ((e.clientX / innerWidth - 0.5) * 16).toFixed(2) + 'deg');
      root.style.setProperty('--ty', ((0.5 - e.clientY / innerHeight) * 12).toFixed(2) + 'deg');
    }, { passive: true });

    const begin = () => {
      try {
        gl = App.intro3d?.($('.op-gl'), {
          style,
          onWords: (k) => words.forEach((w, i) => w.classList.toggle('on', i === k)),
          onSeal: showEnvelope,
        });
      } catch { gl = null; }
      if (gl) { gl.start(); root.classList.add('lit'); } else showEnvelope();
    };
    App.intro = { skip: () => gl?.skip(), seek: (s) => gl?.seek(s), open };
    // đợi font + khung hình đầu cho khỏi giật
    Promise.race([document.fonts?.ready, wait(1500)]).then(() => requestAnimationFrame(() => requestAnimationFrame(begin)));
    // tab bị ẩn thì rAF dừng; dự phòng không bao giờ kẹt ở màn mở
    setTimeout(() => { if (!shown && !document.hidden) showEnvelope(); }, 22000);
  };
})();
