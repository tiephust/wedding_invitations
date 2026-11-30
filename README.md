# Thiệp cưới Quang Minh & Hoàng Thảo

HTML/CSS/JS thuần, không cần cài thư viện hay build.

## Chạy

| Cách | Làm gì | Lời chúc / RSVP lưu ở đâu |
|---|---|---|
| Nhanh | Bấm đúp `index.html` | Trong trình duyệt của máy đó |
| Đầy đủ | Bấm đúp `chay.bat` (cần Node.js), mở http://localhost:8080 | `data/guestbook.json`, `data/rsvp.json` |

Xem từ điện thoại cùng wifi (cmd): `set "HOST=0.0.0.0" && node server.js`, rồi mở `http://<IP máy tính>:8080`.

Tham số link: `?khach=Anh+Nam` (tên khách), `?ben=trai` hoặc `?ben=gai` (tab mở sẵn).

## Sửa gì ở đâu

| Muốn sửa | File |
|---|---|
| Chữ, ngày giờ, địa chỉ, ảnh, nhạc, bật/tắt và tốc độ hiệu ứng | `config.js` |
| Thứ tự, bố cục, kiểu hiện của từng phần | `js/render.js` |
| Bố cục theo bộ ảnh, bo góc ảnh (`--photo-radius`) | `css/layout.css` |
| Màu, cỡ chữ, khoảng cách, keyframes | `css/theme.css` |
| Nút nhạc, xem ảnh, bao lì xì, hộp QR | `css/ui.css` |
| Ảnh / nhạc / hoạ tiết / font | `assets/` (ghi đè cùng tên là xong) |
| Lời chúc cũ | `data/guestbook-seed.js` |

Đổi ảnh thì sửa thêm `focus` trong `config.js` (điểm lấy nét; `[0.5, 0.5]` là giữa ảnh).

## Bản đồ hiệu ứng

| Hiệu ứng | Cách hoạt động | JS | CSS |
|---|---|---|---|
| Mở màn | Hai cánh thiệp trượt ra 4s, trễ 0.5s, rồi bị gỡ | `opening.js` | `.card-side`, `cloudslide-in-*` |
| Hiện khi cuộn | IntersectionObserver 8% → `reveal-ready` → `is-visible` → `reveal-settled` | `reveal.js` | `.reveal-*` |
| Cuộn phim | 6 ảnh `album.film`, 2 dải giống nhau chạy vô hạn 19s | – | `g4-film-scroll` |
| Hạt rơi | Canvas, 7 kiểu | `effects.js` | `#falling` |
| Tự cuộn | 35px/s, khách chạm thì nghỉ 3s | `autoscroll.js` | – |
| Nhạc | Phát ở thao tác đầu tiên, dừng khi ẩn tab | `music.js` | `.music-*` |
| Đếm ngược | Mỗi giây | `countdown.js` | `.countdown-inner` |
| Co chữ, lấy nét ảnh | `--fit-scale`, `object-position` | `fit.js` | – |
| Xem ảnh | Vuốt, phóng 1–4x, kéo, phím tắt | `lightbox.js` | `.lightbox` |
| Sổ lưu bút | Ký → đặt lên ảnh → viết lời chúc | `guestbook.js` | `.guestbook-*`, `.signature-*` |
| Xác nhận tham dự | Form, sửa lại được | `rsvp.js` | `.rsvp-*` |
| Mừng cưới | Bao rung, xu bay, hộp QR | `gift.js` | `gift-shake`, `gift-coin` |

Kiểu hiện khi cuộn: `fade-up`, `from-left`, `from-right`, `rotate-left`, `rotate-right`, `soft-scale`, `film-roll`, `stagger`.
Ví dụ trong `render.js`: `reveal('fade-up', 190, 1700, '', '...')` = trễ 190ms, chạy 1700ms.

## Lưu ý

- Thư mục chứa mã QR ngân hàng, địa chỉ nhà và lời chúc/chữ ký thật của khách: cân nhắc trước khi đưa lên mạng.
- Font, hoạ tiết giấy/phong bì thuộc mẫu thiệp của Một Đời, nhạc có bản quyền riêng: kiểm tra quyền nếu phát hành công khai hoặc bán lại.
- Hosting tĩnh (GitHub Pages, Netlify...) không chạy `server.js`: lời chúc/RSVP của khách chỉ nằm trên máy họ, bạn sẽ không nhận được.
- `server.js` không có đăng nhập hay chống spam; muốn mở ra internet cần thêm lớp bảo vệ.
- "Tải ảnh sổ lưu bút" chỉ chạy khi mở qua `chay.bat`.
