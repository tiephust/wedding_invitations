/* Khởi động: dựng trang rồi bật từng tính năng. Muốn tắt tính năng nào thì xoá dòng đó. */
App.render();
App.initFit();
App.initReveal();
App.initCountdown();
App.initEffects();
App.initMusic();
App.initAutoScroll();
App.initLightbox();
App.initGuestbook();
App.initRsvp();
App.initGift();
App.initFlora();
App.initThreads();
App.initFilm();
App.initScenes();
App.initToss();
App.initOpening();

// Đổi tab Nhà gái / Nhà trai
App.$('.side-switch').addEventListener('click', (e) => {
  const b = e.target.closest('[data-side]');
  if (!b || b.dataset.side === App.currentSide) return;
  App.currentSide = b.dataset.side;
  App.$$('.side-switch button').forEach((x) => x.classList.toggle('active', x === b));
  const box = App.$('#events'), sw = App.$('.side-switch');
  sw.dataset.on = [...sw.children].indexOf(b);
  box.classList.add('turning'); // lật trang
  setTimeout(() => {
    box.innerHTML = App.renderEvents(App.currentSide);
    App.$$('.reveal', box).forEach((x) => x.classList.add('is-visible'));
    box.classList.remove('turning');
  }, App.reducedMotion() ? 0 : 380);
});
