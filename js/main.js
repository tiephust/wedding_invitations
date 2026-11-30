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
App.initOpening();

// Đổi tab Nhà gái / Nhà trai
App.$('.side-switch').addEventListener('click', (e) => {
  const b = e.target.closest('[data-side]');
  if (!b || b.dataset.side === App.currentSide) return;
  App.currentSide = b.dataset.side;
  App.$$('.side-switch button').forEach((x) => x.classList.toggle('active', x === b));
  const box = App.$('#events');
  box.innerHTML = App.renderEvents(App.currentSide);
  App.fitAll();
  App.initReveal(box);
});
