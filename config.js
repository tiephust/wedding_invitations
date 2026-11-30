/* =====================================================================
   CONFIG.JS — SỬA NỘI DUNG THIỆP Ở ĐÂY (chữ, ảnh, nhạc, thời gian, hiệu ứng)
   Lưu file rồi tải lại trang (F5) là thấy thay đổi.
   ===================================================================== */
window.CONFIG = {
  /* ---------- Cô dâu chú rể ---------- */
  groom: 'Quang Minh',
  bride: 'Hoàng Thảo',
  pageTitle: 'THIỆP MỜI CƯỚI QUANG MINH & HOÀNG THẢO',

  /* ---------- Màn đầu ---------- */
  hero: {
    image: 'assets/images/hero.jpg',
    title: "We're getting married",
    tagline: 'Một tình yêu được khắc trên tim',
  },

  /* ---------- Đếm ngược: YYYY-MM-DD, HH:mm (giờ Việt Nam) ---------- */
  countdown: {
    date: '2026-11-29',
    time: '08:00',
    heading: 'We will become\nHusband and wife in',
    envelopeImages: ['assets/images/envelope-1.jpg', 'assets/images/envelope-2.jpg'],
  },
  saveTheDate: { image: 'assets/images/save-the-date.jpg', title: 'Save the Date' },

  /* ---------- Hai gia đình ---------- */
  family: {
    groom: {
      label: 'Nhà trai', father: 'Nguyễn Quang Trích', mother: 'Nguyễn Thị Hằng',
      address: 'Số nhà 70, Khu Phố Giang Liễu, Phường Phương Liễu, Thành Phố Bắc Ninh',
    },
    bride: {
      label: 'Nhà gái', father: 'Hoàng Văn Đức', mother: 'Hoàng Thị Minh Thuận',
      address: 'Số nhà 70 Nguyễn Thuyên, Phường Nam Sơn, Thành phố Bắc Ninh',
    },
  },

  /* ---------- Lời mời + sự kiện ----------
     firstSide: tab mở sẵn ('bride' | 'groom').
     Tên khách riêng: thêm ?khach=Anh+Nam vào link. Chọn tab: ?ben=trai hoặc ?ben=gai
     Thứ và ngày âm lịch tự tính. Địa điểm xuống dòng (\n) thì dòng 2 là địa chỉ nhỏ. */
  invitation: {
    prefix: 'Trân trọng kính mời',
    guest: 'Quý vị & Gia đình',
    message: 'Tới dự buổi tiệc thân mật chung vui cùng gia đình chúng tôi',
    firstSide: 'bride',
    events: {
      bride: [
        { name: 'Tiệc Nhà Gái', date: '2026-11-28', time: '17:00', featured: false,
          location: 'Số 70 Nguyễn Thuyên, Phường Nam Sơn, Thành phố Bắc Ninh',
          map: "https://www.google.com/maps/place/21%C2%B008'09.2%22N+106%C2%B007'44.7%22E/@21.1358901,106.129072,960m/data=!3m2!1e3!4b1!4m4!3m3!8m2!3d21.1358901!4d106.129072" },
        { name: 'Lễ Vu Quy', date: '2026-11-29', time: '08:00', featured: true,
          location: 'Số 70 Nguyễn Thuyên, Phường Nam Sơn, Thành phố Bắc Ninh',
          map: "https://www.google.com/maps/place/21%C2%B008'09.2%22N+106%C2%B007'44.7%22E/@21.1358901,106.129072,960m/data=!3m2!1e3!4b1!4m4!3m3!8m2!3d21.1358901!4d106.129072" },
      ],
      groom: [
        { name: 'Tiệc Nhà Trai', date: '2026-11-28', time: '17:00', featured: false,
          location: 'Nhà văn hóa khu phố giang liễu, Phường Phương Liễu, Thành Phố Bắc Ninh',
          map: 'https://www.google.com/maps/search/21.161272,+106.127081' },
        { name: 'Lễ Thành Hôn', date: '2026-11-29', time: '08:00', featured: true,
          location: 'Nhà Văn hóa khu phố giang liễu, phường phương liễu, thành phố bắc ninh',
          map: 'https://www.google.com/maps/search/21.161272,+106.127081' },
      ],
    },
  },

  /* ---------- Giới thiệu cô dâu chú rể ---------- */
  couple: {
    title: 'The story of love',
    groomImage: 'assets/images/groom.jpg',
    brideImage: 'assets/images/bride.jpg',
  },

  /* ---------- Album: 2 ảnh đầu là ảnh lớn, 5 ảnh kế chạy trên cuộn phim, từ ảnh 3 vào lưới ----------
     Có thể thay bằng danh sách: ['assets/images/a.jpg', 'assets/images/b.jpg', ...] */
  album: Array.from({ length: 20 }, (_, i) =>
    'assets/images/album-' + String(i + 1).padStart(2, '0') + '.jpg'),

  /* ---------- Sổ lưu bút / Xác nhận / Mừng cưới / Kết ---------- */
  guestbook: {
    enabled: true,
    title: 'Sổ lưu bút',
    subtitle: 'Ký tên và gửi những lời chúc tốt đẹp nhất\nđến cô dâu chú rể trong ngày trọng đại.',
    boardImage: 'assets/images/guestbook-board.jpg',
    signatureColor: '#000000',
    pageSize: 5, // số lời chúc hiện thêm mỗi lần bấm "Xem thêm"
  },
  rsvp: { enabled: true, eyebrow: 'Xác nhận tham dự', title: 'Trân trọng đón tiếp!' },
  gift: {
    enabled: true,
    title: 'Hộp Mừng Cưới',
    message: 'Sự có mặt có các bạn là niềm hạnh phúc và chúc phúc cho chúng hai vợ chồng mình.',
    groomQr: 'assets/images/qr-groom.png', // để '' nếu muốn ẩn
    brideQr: 'assets/images/qr-bride.png',
  },
  footer: {
    image: 'assets/images/footer.jpg',
    title: 'Thank you',
    message: 'Cảm ơn Quý khách đã dành tình cảm và những lời chúc tốt đẹp cho vợ chồng chúng mình. Mỗi lời chúng và sự có mặt của mọi người đều là món quà quý giá, góp phần làm cho hành trình hạnh phúc của chúng mình thêm ý nghĩa và đáng nhớ.',
  },

  /* ---------- Nhạc ---------- */
  music: { enabled: true, src: 'assets/audio/music.mp3', volume: 0.3, autoPlay: true, startAt: 0 },

  /* ---------- HIỆU ỨNG & CHUYỂN CẢNH ---------- */
  effects: {
    // Hai cánh thiệp trượt mở màn (ms)
    opening: { enabled: true, delay: 500, duration: 4000, easing: 'ease-out' },

    // Hiện dần khi cuộn. speed: 1 = như gốc, 2 = nhanh gấp đôi, 0.5 = chậm một nửa.
    // Kiểu + thời gian của từng phần tử nằm trong js/render.js (hàm reveal).
    reveal: { enabled: true, speed: 1, threshold: 0.08, rootMargin: '0px 0px -8% 0px' },

    // Cuộn phim: số giây chạy hết một vòng (nhỏ = nhanh)
    filmSeconds: 19,

    // Hạt rơi: 'hearts' | 'petals' | 'rings' | 'butterflies' | 'snow' | 'stars' | 'leaves' | 'none'
    // colors / count: null = dùng mặc định của từng kiểu trong js/effects.js
    falling: { type: 'hearts', colors: ['#4d86b6', '#6a9fcc', '#3b6f9f', '#86b2d6'], count: null },

    // Tự cuộn, px mỗi giây (chậm 20 · vừa 35 · nhanh 60).
    // Khách chạm/cuộn thì dừng, sau resumeAfter ms lại chạy tiếp.
    autoScroll: { enabled: true, pxPerSecond: 35, startAfter: 1500, resumeAfter: 3000 },
  },

  /* ---------- Điểm lấy nét [ngang, dọc] từ 0 đến 1, để ảnh không bị cắt mất mặt ---------- */
  focus: {
    'hero.jpg': [0.4606, 0.3316], 'save-the-date.jpg': [0.4477, 0.3761],
    'envelope-1.jpg': [0.5056, 0.3575], 'envelope-2.jpg': [0.4929, 0.3344],
    'groom.jpg': [0.5356, 0.5332], 'bride.jpg': [0.5, 0.5835], 'footer.jpg': [0.504, 0.253],
    'album-01.jpg': [0.5178, 0.3242], 'album-02.jpg': [0.5198, 0.3646],
    'album-03.jpg': [0.4269, 0.3842], 'album-04.jpg': [0.5106, 0.3063],
    'album-05.jpg': [0.5208, 0.3224], 'album-06.jpg': [0.5049, 0.3359],
    'album-07.jpg': [0.4963, 0.3083], 'album-08.jpg': [0.4783, 0.3061],
    'album-09.jpg': [0.4998, 0.3795], 'album-10.jpg': [0.4531, 0.3354],
    'album-11.jpg': [0.5415, 0.3318], 'album-12.jpg': [0.4644, 0.3162],
    'album-13.jpg': [0.5158, 0.2003], 'album-14.jpg': [0.5, 0.5],
    'album-15.jpg': [0.5, 0.5], 'album-16.jpg': [0.4723, 0.2345],
    'album-17.jpg': [0.4763, 0.3953], 'album-18.jpg': [0.5198, 0.361],
    'album-19.jpg': [0.4644, 0.4111], 'album-20.jpg': [0.4881, 0.4032],
  },
};
