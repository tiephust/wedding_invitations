/* MÀN MỞ THIỆP: cảnh 3D (intro3d.js), đôi uyên ương tan thành vệt sáng dọc -> hai cánh cửa khép lại đúng vệt sáng, đóng con dấu
   -> chạm (hoặc vuốt ngang) thì hai cánh kéo sang hai bên, lộ ra trang thật. CSS: css/opening.css */
(function () {
  const C = window.CONFIG, op = C.effects.opening, q = new URLSearchParams(location.search);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const anim = (el, frames, o) => el.animate(frames, { fill: 'forwards', easing: 'cubic-bezier(.45,.05,.25,1)', ...o }).finished.catch(() => {});

  /* Túi phong thư dùng ở phần đếm ngược */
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
    // mỗi cánh mang nửa của cùng một bức: khép lại thì liền, mở ra thì tách đôi
    const art = `<div class="dr-art">
        <div class="dr-top"><span class="dr-save">${App.esc(C.saveTheDate.title)}</span><b>${App.esc(C.groom)} &amp; ${App.esc(C.bride)}</b><em>${App.formatDate(C.countdown.date)}</em></div>
        <div class="dr-guest"><small>${App.esc(C.invitation.prefix)}</small><strong>${App.esc(q.get('khach') || C.invitation.guest)}</strong></div>
        ${App.flora('chumTulip', 'dr-fl dr-fl-l')}${App.flora('chumTulip', 'dr-fl dr-fl-r')}
      </div>`;
    return `
    <div class="op" id="op" role="dialog" aria-label="Thiệp mời cưới">
      <canvas class="op-gl" aria-hidden="true"></canvas>
      <div class="op-words" aria-hidden="true"><p>${word(0)}</p><p>${word(1)}</p></div>
      <div class="op-doors" hidden>
        <div class="dr dr-r" aria-hidden="true">${art}</div>
        <div class="dr dr-l">${art}</div>
        <button type="button" class="dr-seal" aria-label="Mở thiệp"></button>
        <p class="op-hint">Chạm để mở thiệp</p>
      </div>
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
    const doors = $('.op-doors'), L = $('.dr-l'), R = $('.dr-r'), seal = $('.dr-seal'), words = App.$$('.op-words p', root);
    const style = ['chim', 'cay', 'tim'].includes(q.get('mo')) ? q.get('mo') : op.style || 'chim';
    let gl = null, shown = false, opening = false, closed = false, auto = 0, ready = false, wanted = false;

    const showDoors = async () => {
      if (shown) return;
      shown = true;
      doors.hidden = false;
      $('.op-skip').classList.add('gone');
      words.forEach((w) => w.classList.remove('on'));
      const shut = { duration: 950, easing: 'cubic-bezier(.3,0,.15,1)' };
      anim(L, [{ transform: 'translateX(-102%)' }, { transform: 'none' }], shut);
      await anim(R, [{ transform: 'translateX(102%)' }, { transform: 'none' }], shut);
      if (closed) return;
      gl?.pause(); // cửa đã che kín, thôi vẽ cảnh 3D
      root.classList.add('shut');
      await anim(seal, [{ opacity: 0, transform: 'scale(1.9) rotate(-14deg)' }, { opacity: 1, transform: 'scale(.94)', offset: 0.6 }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'ease-out' });
      if (closed) return;
      ready = true;
      root.classList.add('ready');
      if (wanted) return open();
      if (op.autoOpenAfter) auto = setTimeout(open, op.autoOpenAfter);
    };

    async function open() {
      if (!ready) { wanted = shown; return; } // chạm sớm: đóng dấu xong là mở luôn
      if (opening || closed) return;
      opening = true;
      clearTimeout(auto);
      root.classList.remove('ready');
      root.classList.add('pull'); // nền trong suốt: trang thật nằm ngay sau cửa
      await anim(seal, [{ scale: 1 }, { scale: 0.93, offset: 0.45 }, { scale: 1 }], { duration: 300 });
      const pull = { duration: Number(op.doorMs) || 1900, easing: 'cubic-bezier(.6,0,.2,1)' }, half = innerWidth / 2 + 90;
      document.documentElement.classList.remove('pre-open');
      // con dấu nguyên vẹn đi theo cánh trái
      for (const el of [L, seal]) anim(el, [{ translate: '0 0' }, { translate: `${-half}px 0` }], pull);
      anim(R, [{ translate: '0 0' }, { translate: `${half}px 0` }], pull);
      await wait(pull.duration * 0.62);
      App.petals?.(46);
      await wait(pull.duration * 0.38);
      close(1);
    }

    function close(fade = 500) {
      if (closed) return;
      closed = true;
      clearTimeout(auto);
      App.lockScroll(false);
      finish();
      anim(root, [{ opacity: 1 }, { opacity: 0 }], { duration: fade }).then(() => { gl?.dispose(); root.remove(); });
    }

    doors.addEventListener('click', open);
    let from = null;
    doors.addEventListener('pointerdown', (e) => { from = e.clientX; });
    doors.addEventListener('pointerup', (e) => { if (from !== null && Math.abs(e.clientX - from) > 30) open(); from = null; });
    $('.op-skip').addEventListener('click', (e) => { e.stopPropagation(); gl ? gl.skip() : showDoors(); });
    addEventListener('keydown', function key(e) {
      if (closed) return removeEventListener('keydown', key);
      if (e.key === 'Escape') close();
    });

    const begin = () => {
      try {
        gl = App.intro3d?.($('.op-gl'), {
          style, speed: op.sceneSpeed,
          onWords: (k) => words.forEach((w, i) => w.classList.toggle('on', i === k)),
          onDone: showDoors,
        });
      } catch { gl = null; }
      if (gl) { gl.start(); root.classList.add('lit'); } else showDoors();
    };
    App.intro = { skip: () => gl?.skip(), seek: (s) => gl?.seek(s), open };
    // đợi font + khung hình đầu cho khỏi giật
    Promise.race([document.fonts?.ready, wait(1500)]).then(() => requestAnimationFrame(() => requestAnimationFrame(begin)));
    // dự phòng: không bao giờ kẹt ở màn mở
    setTimeout(() => { if (!shown && !document.hidden) showDoors(); }, 14000);
  };
})();
