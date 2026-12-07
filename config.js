/* =====================================================================
   CONFIG.JS — SỬA NỘI DUNG THIỆP Ở ĐÂY (chữ, ảnh, nhạc, thời gian, hiệu ứng)
   Lưu file rồi tải lại trang (F5) là thấy thay đổi.
   ===================================================================== */
window.CONFIG = {
  /* ---------- Cô dâu chú rể ---------- */
  groom: 'Quang Thắng',
  bride: 'Ngọc Ánh',
  monogram: ['T', 'A'], // chữ lồng trên tem, nhãn, logo. Con dấu là ảnh: vẽ lại bằng tools/con-dau.html
  pageTitle: 'THIỆP MỜI CƯỚI QUANG THẮNG & NGỌC ÁNH',

  /* ---------- Màn đầu ---------- */
  hero: {
    image: 'assets/images/hero.jpg',
    title: "We're getting married",
    tagline: 'Một tình yêu được khắc trên tim',
  },

  /* ---------- Đếm ngược: YYYY-MM-DD, HH:mm (giờ Việt Nam) ---------- */
  countdown: {
    date: '2026-12-26',
    time: '16:00',
    heading: 'We will become\nHusband and wife in',
    envelopeImages: ['assets/images/envelope-1.jpg', 'assets/images/envelope-2.jpg'],
  },
  saveTheDate: { image: 'assets/images/save-the-date.jpg', title: 'Save the Date' },

  /* ---------- Hai gia đình ---------- */
  family: {
    groom: {
      label: 'Nhà trai', father: 'Nguyễn Quang Tùng', mother: 'Nguyễn Thị Thủy',
      address: 'Lựa - Quế Võ - Bắc Ninh',
      map: 'https://maps.app.goo.gl/h7o54K1ETWHiqdzq6?g_st=iz', // link Google Maps; để '' thì tự tìm theo địa chỉ trên
    },
    bride: {
      label: 'Nhà gái', father: 'Nguyễn Văn Quang', mother: 'Nguyễn Thị Lan',
      address: 'Mai Thôn - Chi Lăng - Bắc Ninh',
      map: 'https://maps.app.goo.gl/WEYtUJwkaTw874HA8?g_st=iz',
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
        { name: 'Tiệc Nhà Gái', date: '2026-12-26', time: '16:00', featured: false,
          location: 'Mai Thôn - Chi Lăng - Bắc Ninh',
          map: 'https://maps.app.goo.gl/WEYtUJwkaTw874HA8?g_st=iz' },
        { name: 'Lễ Vu Quy', date: '2026-12-27', time: '13:00', featured: true,
          location: 'Mai Thôn - Chi Lăng - Bắc Ninh',
          map: 'https://maps.app.goo.gl/WEYtUJwkaTw874HA8?g_st=iz' },
      ],
      groom: [
        { name: 'Tiệc Nhà Trai', date: '2026-12-26', time: '16:00', featured: false,
          location: 'Lựa - Quế Võ - Bắc Ninh',
          map: 'https://maps.app.goo.gl/h7o54K1ETWHiqdzq6?g_st=iz' },
        { name: 'Lễ Thành Hôn', date: '2026-12-27', time: '13:00', featured: true,
          location: 'Lựa - Quế Võ - Bắc Ninh',
          map: 'https://maps.app.goo.gl/h7o54K1ETWHiqdzq6?g_st=iz' },
      ],
    },
  },

  /* ---------- Giới thiệu cô dâu chú rể ---------- */
  couple: {
    title: 'The story of love',
    groomImage: 'assets/images/groom.jpg',
    brideImage: 'assets/images/bride-2.jpg',
  },

  /* ---------- Album ----------
     Mỗi ảnh chỉ xuất hiện MỘT lần trong thiệp (riêng sổ lưu bút dùng lại ảnh bìa).
     cover    = 2 ảnh nghiêng đầu album
     chapters = các ảnh chọn lọc bày bên ngoài. Mỗi ảnh: [khổ, file, phóng, kiểu mở]
       full  = cả hàng              half = nửa hàng (đi theo cặp)
       arch  = khung vòm cả hàng    wide = ảnh vuông tràn viền
       inset / insetR = ảnh nhỏ viền trắng đè lên góc trái / phải của ảnh đứng trước
       big   = ảnh lớn bên trái + 2 small bên phải (bigR: ngược lại, ghi bigR trước)
       phóng = cắt cận quanh điểm lấy nét (1.5 = phóng 150%); bấm xem lớn vẫn là ảnh đầy đủ
       kiểu mở = 'hoa' tulip nở · 'phac' bút chì vẽ rồi lên màu (chạy tools/ve-chi.py cho ảnh đó) · 'lat' ô gạch lật · 'voan' vén khăn voan · 'quat' quạt gấp lại lộ ảnh (nên dùng cho full, arch; mỗi kiểu một lần)
     scene: cảnh chạy trước chương: 'cau' cầu Ô Thước · 'den' thả đèn trời (bỏ scene = không có; ghi ['cau', 'den'] = hai cảnh nối liền)
     tone: 'light' nền giấy · 'red' nền đỏ rượu
     film     = các ảnh còn lại, chạy trong băng phim cuối album: file, hoặc [file, phóng] */
  album: {
    cover: ['assets/images/vuon-12.jpg', 'assets/images/studio-13.jpg'],
    chapters: [
      { tone: 'light', photos: [
        ['arch', 'assets/images/vuon-07.jpg', 1, 'phac'],
        ['wide', 'assets/images/vuon-03.jpg'], ['insetR', 'assets/images/vuon-02.jpg', 1.45],
      ] },
      { tone: 'light', scene: 'cau', photos: [
        ['full', 'assets/images/studio-01.jpg', 1, 'lat'], ['inset', 'assets/images/studio-08.jpg', 1.5],
      ] },
      { tone: 'red', scene: 'den', photos: [
        ['arch', 'assets/images/do-01.jpg', 1, 'quat'],
      ] },
    ],
    film: [
      'assets/images/do-02.jpg', 'assets/images/studio-04.jpg', 'assets/images/vuon-01.jpg', 'assets/images/studio-03.jpg', 'assets/images/vuon-09.jpg',
      'assets/images/studio-02.jpg', 'assets/images/vuon-08.jpg', 'assets/images/studio-07.jpg', 'assets/images/studio-06.jpg',
    ],
  },

  /* ---------- Nơi lưu lời chúc + xác nhận tham dự ----------
     Dán link .../exec của Google Apps Script (cách tạo: đầu file tools/google-sheet.gs).
     Để '' thì trên GitHub Pages mỗi máy chỉ thấy lời chúc của chính máy đó. */
  backend: { googleSheet: 'https://script.google.com/macros/s/AKfycbxF_0siJbSmUzXqLSt7avZMUfbMU-uLRTh8eSw8am_tXa6LeFvk41X9GiXDPYgQ0GuDog/exec' },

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
  /* Xe đi chung: khách bấm "Có, cho tôi đi xe" ngay trong ô xác nhận, số chỗ = số người tham dự.
     Mỗi bên một trang tính riêng trong Google Sheet ("Nhà trai", "Nhà gái"), tổng số ở trang "Tổng hợp".
     Link gửi khách: .../wedding_invitations/trai/  và  .../wedding_invitations/gai/
     time / place: giờ và điểm xuất phát, in trên lá cờ xe kéo theo (ví dụ '11:30 · 27/12', 'Cổng công ty ABC')
     map: link Google Maps điểm đón (bấm vào cờ hoặc nút "Chỉ đường" là mở); để '' thì tự tìm theo place
     note: dòng ghi chú thêm dưới hình xe ('' = ẩn) */
  bus: {
    groom: { enabled: true, time: '15:30 · Thứ 7, 26/12', place: 'Đại học Y Hà Nội', map: 'https://www.google.com/maps?q=Tr%C6%B0%E1%BB%9Dng+%C4%90%E1%BA%A1i+h%E1%BB%8Dc+Y+H%C3%A0+N%E1%BB%99i+(HMU),+1+T%C3%B4n+Th%E1%BA%A5t+T%C3%B9ng,+Kim+Li%C3%AAn,+H%C3%A0+N%E1%BB%99i&ftid=0x3135ac7c33fd6323:0x930d205cf25ff492', note: '' },
    bride: { enabled: true, time: '15:30 · Thứ 7, 26/12', place: '165 Cầu Giấy', map: 'https://maps.app.goo.gl/ynYBzWNwh4Ymtv1EA', note: '' },
  },
  gift: {
    enabled: true,
    title: 'Hộp Mừng Cưới',
    message: 'Sự có mặt có các bạn là niềm hạnh phúc và chúc phúc cho hai vợ chồng chúng mình.',
    groomQr: 'assets/images/qr-groom.png', // để '' nếu muốn ẩn
    brideQr: 'assets/images/qr-bride.png',
    // [chủ tài khoản, ngân hàng, số tài khoản] hiện dưới mã QR; để [] nếu muốn ẩn
    groomBank: ['NGUYEN QUANG THANG', 'Agribank', '2603218002508'],
    brideBank: ['NGUYEN THI NGOC ANH', 'ACB', '3930297'],
  },
  footer: {
    image: 'assets/images/footer.jpg',
    title: 'Thank you',
    message: 'Cảm ơn Quý khách đã dành tình cảm và những lời chúc tốt đẹp cho vợ chồng chúng mình. Mỗi lời chúng và sự có mặt của mọi người đều là món quà quý giá, góp phần làm cho hành trình hạnh phúc của chúng mình thêm ý nghĩa và đáng nhớ.',
  },

  /* ---------- Nhạc ---------- */
  // bản Canon vẫn còn: đổi src thành 'assets/audio/canon.mp3'
  music: { enabled: true, src: 'assets/audio/music.mp3', volume: 0.3, autoPlay: true, startAt: 0 },

  /* ---------- HIỆU ỨNG & CHUYỂN CẢNH ---------- */
  effects: {
    // Màn mở: cảnh 3D -> cửa kéo -> thiệp. Xem thử nhanh: thêm ?mo=chim | cay | tim vào link
    //   style: 'chim' (đôi chim liền cánh) | 'cay' (cây liền cành, tán trái tim) | 'tim' (hai luồng sáng thành tim)
    //   words: hai câu hiện trong cảnh 3D ('' = ẩn) · sceneSpeed: tốc độ chim bay (1 = chuẩn, 1.2 = nhanh hơn 20%)
    //   autoOpenAfter: khách không chạm thì cửa tự kéo sau ngần ấy ms (0 = luôn chờ chạm) · doorMs: thời gian kéo cửa
    opening: {
      enabled: true, style: 'chim', sceneSpeed: 1, autoOpenAfter: 2500, doorMs: 1900,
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

    // Tung hoa: nhấn đúp vào màn hình, và cứ everySeconds giây tự tung một đợt (0 = không tự tung)
    toss: { enabled: true, doubleTap: true, everySeconds: 25 },

    // Băng phim: số giây dừng ở mỗi ảnh
    filmSeconds: 3,

    // Hạt rơi: 'tulips' | 'hearts' | 'petals' | 'rings' | 'butterflies' | 'snow' | 'stars' | 'leaves' | 'none'
    // colors / count: null = dùng mặc định của từng kiểu trong js/effects.js
    falling: { type: 'tulips', colors: null, count: null },

    // Tự cuộn, px mỗi giây (chậm 20 · vừa 35 · nhanh 60).
    // Khách chạm/cuộn thì dừng, sau resumeAfter ms lại chạy tiếp.
    autoScroll: { enabled: true, pxPerSecond: 50, startAfter: 1200, resumeAfter: 2000 },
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
