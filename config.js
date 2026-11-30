/* =====================================================================
   CONFIG.JS — SỬA NỘI DUNG THIỆP Ở ĐÂY (chữ, ảnh, nhạc, thời gian, hiệu ứng)
   Lưu file rồi tải lại trang (F5) là thấy thay đổi.
   ===================================================================== */
window.CONFIG = {
  /* ---------- Cô dâu chú rể ---------- */
  groom: 'Quang Minh',
  bride: 'Hoàng Thảo',
  monogram: ['T', 'A'], // chữ lồng trên tem, nhãn, logo. Con dấu là ảnh: vẽ lại bằng tools/con-dau.html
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
      map: '', // link Google Maps; để '' thì tự tìm theo địa chỉ trên
    },
    bride: {
      label: 'Nhà gái', father: 'Hoàng Văn Đức', mother: 'Hoàng Thị Minh Thuận',
      address: 'Số nhà 70 Nguyễn Thuyên, Phường Nam Sơn, Thành phố Bắc Ninh',
      map: "https://www.google.com/maps/place/21%C2%B008'09.2%22N+106%C2%B007'44.7%22E/@21.1358901,106.129072,960m/data=!3m2!1e3!4b1!4m4!3m3!8m2!3d21.1358901!4d106.129072",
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

  /* ---------- Album ----------
     cover    = 2 ảnh nghiêng đầu album
     film     = ảnh trên cuộn phim (ảnh ngang, cận mặt)
     chapters = các chương ảnh. Mỗi ảnh: [khổ, file, phóng, kiểu mở]
       full  = cả hàng              half = nửa hàng (đi theo cặp)
       arch  = khung vòm cả hàng    big  = ảnh lớn bên trái + 2 small bên phải
       bigR  = ảnh lớn bên phải + 2 small bên trái (ghi bigR trước, rồi 2 small)
       phóng = cắt cận quanh điểm lấy nét (1.5 = phóng 150%); bấm xem lớn vẫn là ảnh đầy đủ
       kiểu mở = 'hoa' tulip nở · 'phac' bút chì vẽ rồi lên màu (chạy tools/ve-chi.py cho ảnh đó) · 'lat' ô gạch lật · 'voan' vén khăn voan · 'quat' quạt gấp lại lộ ảnh (nên dùng cho full, arch; mỗi kiểu một lần)
     scene: cảnh chạy trước chương: 'cau' cầu Ô Thước · 'den' thả đèn trời (bỏ scene = không có)
     tone: 'light' nền giấy · 'red' nền đỏ rượu */
  album: {
    cover: ['assets/images/vuon-12.jpg', 'assets/images/studio-13.jpg'],
    film: [1, 2, 3, 4, 5, 6].map((n) => `assets/images/film-${n}.jpg`),
    chapters: [
      { tone: 'light', photos: [
        ['full', 'assets/images/vuon-01.jpg', 1, 'hoa'],
        ['half', 'assets/images/vuon-02.jpg', 1.2], ['half', 'assets/images/vuon-03.jpg', 1.1],
        ['big', 'assets/images/vuon-04.jpg'], ['small', 'assets/images/vuon-05.jpg', 1.35], ['small', 'assets/images/vuon-06.jpg', 1.3],
        ['arch', 'assets/images/vuon-07.jpg', 1, 'phac'],
        ['half', 'assets/images/vuon-09.jpg'], ['half', 'assets/images/vuon-08.jpg'],
        ['half', 'assets/images/vuon-10.jpg', 1.35], ['half', 'assets/images/vuon-11.jpg', 1.15],
      ] },
      { tone: 'light', scene: 'cau', photos: [
        ['full', 'assets/images/studio-01.jpg', 1, 'lat'],
        ['half', 'assets/images/studio-02.jpg', 1.5], ['half', 'assets/images/studio-03.jpg', 1.35],
        ['big', 'assets/images/studio-04.jpg'], ['small', 'assets/images/studio-05.jpg', 1.6], ['small', 'assets/images/studio-06.jpg', 1.5],
        ['arch', 'assets/images/studio-12.jpg', 1, 'voan'],
        ['half', 'assets/images/studio-07.jpg', 1.35], ['half', 'assets/images/studio-08.jpg', 1.35],
        ['bigR', 'assets/images/studio-09.jpg', 1.08], ['small', 'assets/images/studio-10.jpg', 1.5], ['small', 'assets/images/studio-11.jpg', 1.4],
      ] },
      { tone: 'red', scene: 'den', photos: [
        ['arch', 'assets/images/do-01.jpg', 1, 'quat'],
        ['half', 'assets/images/do-02.jpg', 1.25], ['half', 'assets/images/do-03.jpg', 1.25],
        ['half', 'assets/images/do-04.jpg'], ['half', 'assets/images/do-05.jpg'],
      ] },
    ],
  },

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
    // Màn mở: cảnh 3D -> phong thư -> thiệp. Xem thử nhanh: thêm ?mo=chim | cay | tim vào link
    //   style: 'chim' (đôi chim liền cánh) | 'cay' (cây liền cành, tán trái tim) | 'tim' (hai luồng sáng thành tim)
    //   words: hai câu hiện trong cảnh 3D ('' = ẩn) · labelMs: thời gian cho xem mặt ghi tên khách
    //   autoOpenAfter: khách không chạm thì tự mở sau ngần ấy ms (0 = luôn chờ chạm)
    opening: {
      enabled: true, style: 'chim', labelMs: 1300, autoOpenAfter: 9000,
      words: ['Chim liền cánh, cây liền cành', 'Một sợi tơ hồng\ntrọn đời trọn kiếp'],
    },

    // Hiện dần khi cuộn. speed: 1 = như gốc, 2 = nhanh gấp đôi, 0.5 = chậm một nửa.
    // Kiểu + thời gian của từng phần tử nằm trong js/render.js (hàm reveal).
    reveal: { enabled: true, speed: 1, threshold: 0.08, rootMargin: '0px 0px -8% 0px' },

    // Cảnh riêng: để false là tắt
    scenes: {
      cau: { enabled: true, words: 'Ngàn năm một nhịp cầu duyên' },
      den: { enabled: true, words: 'Chạm để thả đèn chúc phúc', wishes: ['Trăm năm hạnh phúc', 'Bình an bên nhau', 'Sớm có tin vui', 'Đầu bạc răng long', 'Mãi yêu như ngày đầu', 'Vạn sự như ý'] },
      buom: true,    // đôi bướm ở phần cô dâu chú rể
      phaoHoa: true, // pháo hoa trang kết
    },

    // Vòng phim: nhỏ = quay nhanh
    filmSeconds: 19,

    // Hạt rơi: 'tulips' | 'hearts' | 'petals' | 'rings' | 'butterflies' | 'snow' | 'stars' | 'leaves' | 'none'
    // colors / count: null = dùng mặc định của từng kiểu trong js/effects.js
    falling: { type: 'tulips', colors: null, count: null },

    // Tự cuộn, px mỗi giây (chậm 20 · vừa 35 · nhanh 60).
    // Khách chạm/cuộn thì dừng, sau resumeAfter ms lại chạy tiếp.
    autoScroll: { enabled: true, pxPerSecond: 35, startAfter: 1500, resumeAfter: 3000 },
  },

  /* ---------- Điểm lấy nét [ngang, dọc] từ 0 đến 1, để ảnh không bị cắt mất mặt ---------- */
  focus: {
    'hero.jpg': [0.5, 0.5],
    'save-the-date.jpg': [0.5, 0.2],
    'footer.jpg': [0.5, 0.3],
    'vuon-12.jpg': [0.46, 0.36],
    'studio-13.jpg': [0.5, 0.36],
    'vuon-01.jpg': [0.5, 0.62],
    'vuon-02.jpg': [0.5, 0.42],
    'vuon-03.jpg': [0.5, 0.4],
    'vuon-05.jpg': [0.5, 0.38],
    'vuon-06.jpg': [0.5, 0.35],
    'vuon-07.jpg': [0.5, 0.6],
    'vuon-10.jpg': [0.52, 0.3],
    'vuon-11.jpg': [0.53, 0.35],
    'studio-01.jpg': [0.5, 0.45],
    'studio-02.jpg': [0.42, 0.32],
    'studio-03.jpg': [0.45, 0.32],
    'studio-05.jpg': [0.46, 0.34],
    'studio-06.jpg': [0.44, 0.32],
    'studio-07.jpg': [0.5, 0.32],
    'studio-08.jpg': [0.5, 0.3],
    'studio-09.jpg': [0.5, 0.3],
    'studio-10.jpg': [0.45, 0.32],
    'studio-11.jpg': [0.45, 0.3],
    'studio-12.jpg': [0.5, 0.5],
    'do-01.jpg': [0.5, 0.4],
    'do-02.jpg': [0.52, 0.42],
    'do-03.jpg': [0.52, 0.42],
  },
};
