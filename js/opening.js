/* CHUYỂN CẢNH MỞ ĐẦU: hai cánh thiệp trượt sang hai bên (CSS: .card-side),
   xong thì gỡ bỏ và báo 'opened' để tự cuộn + nhạc bắt đầu. */
App.initOpening = () => {
  const op = CONFIG.effects.opening;
  const total = !op.enabled ? 0 : App.reducedMotion() ? 600 : op.delay + op.duration + 50;
  setTimeout(() => {
    App.$('.opening-sides')?.remove();
    App.isOpen = true;
    App.emit('opened');
  }, total);
};
