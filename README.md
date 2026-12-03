# Thiệp cưới Quang Thắng & Ngọc Ánh

HTML/CSS/JS thuần, không cần cài thư viện hay build.

## Chạy

| Cách | Làm gì | Lời chúc / RSVP lưu ở đâu |
|---|---|---|
| Nhanh | Bấm đúp `index.html` | Trong trình duyệt của máy đó |
| Online | Dán link Apps Script vào `backend.googleSheet` trong `config.js` (cách tạo: đầu file `tools/google-sheet.gs`) | Google Sheet của bạn |
| Đầy đủ | Bấm đúp `chay.bat` (cần Node.js), mở http://localhost:8080 | `data/guestbook.json`, `data/rsvp.json` |

Xem từ điện thoại cùng wifi (cmd): `set "HOST=0.0.0.0" && node server.js`, rồi mở `http://<IP máy tính>:8080`.

Tham số link: `?khach=Anh+Nam` (tên khách, in cả lên cửa), `?mo=chim|cay|tim` (thử cảnh mở 3D), `?ben=trai` hoặc `?ben=gai` (tab mở sẵn).

## Sửa gì ở đâu

| Muốn sửa | File |
|---|---|
| Chữ, ngày giờ, địa chỉ, ảnh, nhạc, bật/tắt và tốc độ hiệu ứng | `config.js` |
| Thứ tự, bố cục, kiểu hiện của từng phần | `js/render.js` |
| Bố cục theo bộ ảnh, bo góc ảnh (`--photo-radius`) | `css/layout.css` |
| Màu, hoa, vé sự kiện, lịch, lì xì, kiểu hiện ảnh | `css/identity.css` |
| Màn mở thiệp | `css/opening.css`, `js/opening.js`, `js/intro3d.js` |
| Con dấu T&A | mở `tools/con-dau.html`, tải ảnh, chép đè `assets/theme/seal.webp`; đổi `monogram` trong `config.js` |
| Nhạc nền | `assets/audio/canon.mp3` (dựng bằng `tools/nhac-canon.py`), đổi ở `music.src` trong `config.js` |
| Hoa phác thảo | `js/flora.js` (mục `ART`) |
| Khoảng cách, bố cục nền | `css/theme.css` |
| Nút nhạc, xem ảnh, bao lì xì, hộp QR | `css/ui.css` |
| Ảnh / nhạc / hoạ tiết / font | `assets/` (ghi đè cùng tên là xong) |

Đổi ảnh thì sửa thêm `focus` trong `config.js` (điểm lấy nét; `[0.5, 0.5]` là giữa ảnh).

## Bản đồ hiệu ứng

| Hiệu ứng | Cách hoạt động | JS | CSS |
|---|---|---|---|
| Cảnh 3D | Hạt sáng dựng đôi chim → tan thành vệt sáng dọc | `intro3d.js` + `vendor/three.min.js` | `.op-gl` |
| Cửa kéo | Hai cánh khép lại, đóng dấu; chạm hoặc vuốt thì kéo sang hai bên lộ trang thật | `opening.js` | `opening.css` |
| Xe hoa 3D | Ô xác nhận đi xe: khách 3D đi bộ lên xe, xe chạy sang phải, rồi chạy chéo từ trái dưới lên phải trên (qua giữa thì to hơn), vào lại từ trái và đỗ; cờ vải ghi giờ + điểm đón (chạm cờ mở bản đồ). Không có WebGL thì dùng hình 2D | `bus3d.js` (2D: `bus.js`) | `theme.css` |
| Sợi tơ hồng | Nối hai nhà, vẽ theo cuộn trang (chỉ một chỗ): `App.thread('heart')` | `thread.js` | `.thread` |
| Hoa tự phác | Vẽ từng nét khi vào khung nhìn | `flora.js` | `.flora` |
| Cảnh riêng | Đôi bướm, cầu Ô Thước, đèn trời, pháo hoa; ảnh lớn mở kiểu tulip / nét chì / ô gạch / khăn voan / quạt | `scenes.js`, `sketch.js` | `scenes.css` |
| Ảnh album | Ảnh đôi khép như cửa, ảnh lệch lật trang | `reveal.js` | `.reveal-ph` |
| Hiện khi cuộn | IntersectionObserver 8% → `reveal-ready` → `is-visible` → `reveal-settled` | `reveal.js` | `.reveal-*` |
| Băng phim | Ảnh lớn chuyển mờ dần, dải phim bên dưới trượt theo; chạm khung hoặc vuốt để đổi ảnh | `film.js` | `.reel` |
| Hạt rơi | Canvas, 8 kiểu; `App.petals(n)` tung cánh hoa | `effects.js` | `#falling` |
| Tung hoa | Nhấn đúp vào chỗ trống, hoặc tự tung mỗi 25s (`effects.toss`) | `toss.js` | `#toss` |
| Tự cuộn | 50px/s, khách chạm thì nghỉ 2s | `autoscroll.js` | – |
| Nhạc | Phát ở thao tác đầu tiên, dừng khi ẩn tab | `music.js` | `.music-*` |
| Đếm ngược | Mỗi giây | `countdown.js` | `.countdown-inner` |
| Co chữ, lấy nét ảnh | `--fit-scale`, `object-position` | `fit.js` | – |
| Xem ảnh | Vuốt, phóng 1–4x, kéo, phím tắt | `lightbox.js` | `.lightbox` |
| Sổ lưu bút | Ký → đặt lên ảnh → viết lời chúc | `guestbook.js` | `.guestbook-*`, `.signature-*` |
| Xác nhận tham dự | Form, sửa lại được | `rsvp.js` | `.rsvp-*` |
| Mừng cưới | Bao lì xì 3D rút thẻ QR; nút lì xì cố định kéo rèm đưa thẳng tới | `gift.js` | `.pack`, `.lixi-fab`, `.curtain` |

Kiểu hiện khi cuộn: `fade-up`, `from-left`, `from-right`, `rotate-left`, `rotate-right`, `soft-scale`, `door-left`, `door-right`, `flip-up`.
Ví dụ trong `render.js`: `reveal('fade-up', 190, 1700, '', '...')` = trễ 190ms, chạy 1700ms.

## Lưu ý

- Thư mục chứa mã QR ngân hàng, địa chỉ nhà và lời chúc/chữ ký thật của khách: cân nhắc trước khi đưa lên mạng.
- Font Cormorant, Pinyon, Imperial, Monsieur La Doulaise: giấy phép OFL. Three.js: MIT. Viền giấy xé và khung bố cục còn từ mẫu Một Đời, nhạc có bản quyền riêng: kiểm tra quyền nếu phát hành công khai hoặc bán lại.
- Hosting tĩnh (GitHub Pages, Netlify...) không chạy `server.js`: lời chúc/RSVP của khách chỉ nằm trên máy họ, bạn sẽ không nhận được.
- `server.js` không có đăng nhập hay chống spam; muốn mở ra internet cần thêm lớp bảo vệ.
- "Tải ảnh sổ lưu bút" chỉ chạy khi mở qua `chay.bat`.
- Trình duyệt luôn lấy bản mới: mỗi lần commit, `tools/git-hooks/pre-commit` tự gắn mã phiên bản vào `index.html` và `version.txt`; trang thấy mã khác thì tự tải lại. Máy mới cần bật một lần: `git config core.hooksPath tools/git-hooks`.
