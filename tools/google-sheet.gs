/* NƠI LƯU LỜI CHÚC + XÁC NHẬN THAM DỰ TRÊN GOOGLE SHEET
   1. Mở sheets.new → đặt tên → Tiện ích mở rộng → Apps Script
   2. Xoá hết chữ có sẵn, dán toàn bộ file này vào, bấm Lưu
   3. Triển khai → Tùy chọn triển khai mới → loại "Ứng dụng web"
        Thực thi với tư cách: Tôi      Người có quyền truy cập: Bất kỳ ai
   4. Chép link kết thúc bằng /exec, dán vào config.js → backend.googleSheet
   Xoá một lời chúc: xoá dòng đó trong trang tính "LoiChuc".
   Xác nhận tham dự + đi xe: trang "Nhà trai" và "Nhà gái", cộng tổng ở trang "Tổng hợp".
   Sửa file này sau khi đã triển khai: Quản lý việc triển khai → Sửa → Phiên bản mới. */
var WISH = ['id', 'thời gian', 'tên', 'khách bên', 'lời chúc', 'x', 'y', 'scale', 'mã sửa', 'chữ ký 1', 'chữ ký 2', 'chữ ký 3'];
var RSVP = ['mã khách', 'thời gian', 'tên', 'tham dự', 'số người', 'đi xe', 'số chỗ xe'];
var SIDES = { groom: 'Nhà trai', bride: 'Nhà gái' }; // mỗi bên một trang tính xác nhận riêng
var CHUNK = 45000; // một ô chứa tối đa 50.000 ký tự

function sheet_(name, head) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName(name);
  if (!s) s = ss.insertSheet(name);
  var first = s.getLastRow() ? String(s.getRange(1, 1).getValue()) : '';
  if (first !== head[0]) { // chưa có hoặc lỡ xoá dòng tiêu đề: tự thêm lại, không để mất dòng dữ liệu đầu
    if (first) s.insertRowBefore(1);
    s.getRange(1, 1, 1, head.length).setValues([head]);
    s.setFrozenRows(1);
  }
  return s;
}
function rows_(s) { var v = s.getDataRange().getValues(); v.shift(); return v; }
function text_(v, max) { return String(v == null ? '' : v).trim().slice(0, max); }
function cell_(v) { return v ? "'" + v : ''; } // dấu ' để ô luôn là chữ, không thành công thức
function num_(v, lo, hi, d) { v = Number(v); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; }
function side_(v) { return v === 'bride' ? 'bride' : 'groom'; }
function json_(v) { return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON); }
function wish_(r) {
  return { id: String(r[0]), time: new Date(r[1]).toISOString(), name: String(r[2]), side: r[3] === 'Nhà gái' ? 'bride' : 'groom', message: String(r[4]),
    x: Number(r[5]), y: Number(r[6]), scale: Number(r[7]), signature: String(r[9] || '') + String(r[10] || '') + String(r[11] || '') };
}
function ben_(side) { return side === 'bride' ? 'Nhà gái' : 'Nhà trai'; }

function doGet() {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); return list_(); } finally { lock.releaseLock(); }
}
function list_() {
  return json_({ ok: true, wishes: rows_(sheet_('LoiChuc', WISH)).filter(function (r) { return r[0]; }).map(wish_) });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var raw = e.postData.contents;
    if (raw.length > 300000) return json_({ ok: false, error: 'too large' });
    var b = JSON.parse(raw);
    if (b.action === 'wish') return json_(addWish_(b));
    if (b.action === 'move') return json_(moveWish_(b));
    if (b.action === 'rsvp') return json_(rsvp_(b));
    return json_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function addWish_(b) {
  var name = text_(b.name, 100), message = text_(b.message, 2000), side = side_(b.side);
  if (!name || !message) return { ok: false, error: 'missing' };
  var sig = /^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(b.signature || '') && b.signature.length <= CHUNK * 3 ? b.signature : '';
  var row = [Utilities.getUuid(), new Date(), cell_(name), ben_(side), cell_(message), num_(b.x, 0, 100, 50), num_(b.y, 0, 100, 50), num_(b.scale, 0.3, 4, 1.5), Utilities.getUuid(),
    cell_(sig.slice(0, CHUNK)), cell_(sig.slice(CHUNK, CHUNK * 2)), cell_(sig.slice(CHUNK * 2))];
  sheet_('LoiChuc', WISH).appendRow(row);
  return { ok: true, wish: { id: row[0], time: row[1].toISOString(), name: name, side: side, message: message, x: row[5], y: row[6], scale: row[7], signature: sig, token: row[8] } };
}

function moveWish_(b) {
  var s = sheet_('LoiChuc', WISH), all = rows_(s);
  for (var i = 0; i < all.length; i++) {
    if (String(all[i][0]) !== b.id) continue;
    if (!b.token || String(all[i][8]) !== b.token) return { ok: false, error: 'forbidden' };
    s.getRange(i + 2, 6, 1, 3).setValues([[num_(b.x, 0, 100, 50), num_(b.y, 0, 100, 50), num_(b.scale, 0.3, 4, 1.5)]]);
    return { ok: true };
  }
  return { ok: false, error: 'not found' };
}

function rsvp_(b) {
  var id = text_(b.guestId, 64), name = text_(b.name, 100), side = side_(b.side);
  if (!id || !name) return { ok: false, error: 'missing' };
  var count = b.attending ? Math.round(num_(b.count, 1, 99, 1)) : 0, bus = !!(b.attending && b.bus);
  var row = [cell_(id), new Date(), cell_(name), b.attending ? 'Có' : 'Không', count, bus ? 'Có' : '', bus ? count : 0];
  var done = false;
  for (var k in SIDES) {
    var s = sheet_(SIDES[k], RSVP), all = rows_(s);
    for (var i = all.length - 1; i >= 0; i--) {
      if (String(all[i][0]) !== id) continue;
      if (k === side && !done) { s.getRange(i + 2, 1, 1, row.length).setValues([row]); done = true; } // gửi lại = sửa
      else s.deleteRow(i + 2); // đổi bên: xoá ở bên cũ
    }
  }
  if (!done) sheet_(SIDES[side], RSVP).appendRow(row);
  summary_();
  return { ok: true };
}

// Trang "Tổng hợp": tự cộng bằng công thức, sửa tay trong trang từng bên vẫn đúng
function summary_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName('Tổng hợp')) return;
  var s = ss.insertSheet('Tổng hợp', 0), v = [['', 'Số hồi âm', 'Người đến', 'Chỗ trên xe']];
  for (var k in SIDES) {
    var n = "'" + SIDES[k] + "'!";
    v.push([SIDES[k], '=COUNTA(' + n + 'A2:A)', '=SUMIF(' + n + 'D2:D,"Có",' + n + 'E2:E)', '=SUM(' + n + 'G2:G)']);
  }
  v.push(['Cộng', '=B2+B3', '=C2+C3', '=D2+D3']);
  s.getRange(1, 1, v.length, 4).setValues(v);
  s.setFrozenRows(1);
}
