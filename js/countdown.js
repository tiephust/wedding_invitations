/* ĐẾM NGƯỢC tới ngày cưới (giờ Việt Nam, +07:00). Qua ngày thì về 0. */
App.initCountdown = () => {
  const { date, time } = CONFIG.countdown;
  const target = new Date(`${date}T${time || '00:00'}:00+07:00`).getTime();
  const tick = () => {
    const s = Math.floor(Math.max(0, target - Date.now()) / 1000);
    const v = [['days', Math.floor(s / 86400)], ['hours', Math.floor((s % 86400) / 3600)],
      ['minutes', Math.floor((s % 3600) / 60)], ['seconds', s % 60]];
    let started = false; // đã có số > 0 phía trước thì số 0 sau hiện "00"
    v.forEach(([k, n]) => {
      App.$(`[data-count="${k}"]`).textContent = n === 0 && started ? '00' : n;
      started = started || n > 0;
    });
  };
  tick();
  setInterval(tick, 1000);
};
