/* Lưu lời chúc / xác nhận tham dự.
   - config.backend.googleSheet có link -> lưu vào Google Sheet (tools/google-sheet.gs)
   - Chạy qua server.js  -> gọi /api, dữ liệu nằm trong data/*.json
   - Mở thẳng index.html hoặc hosting tĩnh -> lưu tạm trong trình duyệt (localStorage) */
(function () {
  const KEY = 'thiep-cuoi-2:'; // đổi số là bỏ hết dữ liệu cũ còn lưu trong trình duyệt
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(KEY + k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { /* hết chỗ / bị chặn */ } };

  let online = null; // Promise<boolean>: có server.js hay không
  function hasServer() {
    if (!online) {
      online = location.protocol === 'file:'
        ? Promise.resolve(false)
        : fetch('api/ping').then((r) => r.ok && r.headers.get('content-type')?.includes('json')).catch(() => false);
    }
    return online;
  }
  async function call(method, url, body) {
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  const SHEET = window.CONFIG?.backend?.googleSheet?.trim();
  // gửi dạng text/plain để trình duyệt không hỏi quyền CORS trước (Apps Script không trả lời được)
  async function sheet(body) {
    const r = await fetch(SHEET, body ? { method: 'POST', body: JSON.stringify(body) } : { cache: 'no-store' });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(j.error || 'HTTP ' + r.status);
    return j;
  }
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

  App.store = {
    get me() { return read('me', null); },          // thông tin khách trên máy này
    set me(v) { write('me', v); },

    async listWishes() {
      const added = SHEET ? (await sheet()).wishes : (await hasServer()) ? await call('GET', 'api/guestbook') : read('wishes', []);
      return [...added].sort((a, b) => new Date(b.time) - new Date(a.time));
    },
    async addWish(wish) {
      let saved;
      if (SHEET) saved = (await sheet({ action: 'wish', ...wish })).wish;
      else if (await hasServer()) saved = await call('POST', 'api/guestbook', wish);
      else {
        saved = { ...wish, id: newId(), time: new Date().toISOString() };
        write('wishes', [saved, ...read('wishes', [])]);
      }
      this.me = { ...this.me, name: wish.name, side: wish.side, wishId: saved.id, token: saved.token };
      return saved;
    },
    async moveSignature(id, pos) {
      if (SHEET) return sheet({ action: 'move', id, token: this.me?.token, ...pos });
      if (await hasServer()) return call('PATCH', 'api/guestbook', { id, token: this.me?.token, ...pos });
      write('wishes', read('wishes', []).map((w) => (w.id === id ? { ...w, ...pos } : w)));
    },
    async sendRsvp(data) {
      const guestId = this.me?.guestId || newId();
      if (SHEET) await sheet({ action: 'rsvp', ...data, guestId });
      else if (await hasServer()) await call('POST', 'api/rsvp', { ...data, guestId });
      this.me = { ...this.me, guestId, name: data.name, side: data.side, rsvp: data };
    },
  };
})();
