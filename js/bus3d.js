/* XE HOA 3D cho ô xác nhận đi xe (Three.js, js/vendor/three.min.js)
   App.bus3d() -> bộ điều khiển dùng lại được qua các lần vẽ lại ô xác nhận:
     .el                 khối chứa canvas, gắn vào chỗ trống .bus3d-slot
     .setInfo(bus)       giờ + nơi xuất phát in lên lá cờ vải kéo sau xe
     .idle(excited)      xe đỗ, nửa xe có người; excited = khách vừa chọn đi xe
     .ride(n, onCount)   n người đi bộ tới lên xe -> xe chạy sang phải ra khỏi khung -> chạy chéo từ trái dưới
                         lên phải trên (qua giữa khung thì to hơn) -> vào lại từ trái, chạy sang phải rồi đỗ
   Không có WebGL thì trả null, ô xác nhận dùng hình 2D trong js/bus.js. */
(function () {
  const SEATS = 6, PRE = 3;
  const SKIN = [0xf6d6bf, 0xefc9ad, 0xf3dcc9, 0xe9bf9f], HAIR = [0x2b1d1a, 0x3b2620, 0x1f1715, 0x4a2e22];
  const SHIRT = [0xe59aa5, 0x7aa3c9, 0xf2c66d, 0x8fc1a1, 0xb79ad6, 0xf29b74, 0x6f8fb0, 0xe7a0c4];
  const pick = (a, i) => a[i % a.length];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const easeIn = (p) => p * p * p, easeOut = (p) => 1 - Math.pow(1 - p, 3);

  App.bus3d = () => {
    const T = window.THREE;
    if (!T?.CapsuleGeometry || App.reducedMotion()) return null;
    const el = document.createElement('div');
    el.className = 'bus3d';
    const canvas = document.createElement('canvas');
    el.append(canvas);
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { return null; }
    if (!renderer.getContext()) return null;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = T.SRGBColorSpace;

    const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 2, 0.1, 100);
    const pm = new T.PMREMGenerator(renderer), env = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    scene.add(new T.HemisphereLight(0xfff4f2, 0xe9c9cc, 1.6));
    const sun = new T.DirectionalLight(0xffffff, 1.7); sun.position.set(4, 7, 6); scene.add(sun);

    const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.55, ...o });
    const mesh = (g, m, x = 0, y = 0, z = 0) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); return k; };
    const tex = (w, h, draw) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
      return t;
    };
    const radial = (inner, outer) => tex(128, 128, (g, w, h) => {
      const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(0, 0, w, h);
    });

    /* ---------- Nền: thảm hồng nhạt + bóng xe ---------- */
    const floor = mesh(new T.CircleGeometry(6, 48), new T.MeshBasicMaterial({ map: radial('rgba(240,200,204,.55)', 'rgba(240,200,204,0)'), transparent: true, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2; floor.scale.set(1.2, 0.6, 1); floor.material.opacity = 0.35; scene.add(floor);

    /* ---------- Chiếc xe ---------- */
    const bus = new T.Group(), body = new T.Group();
    bus.add(body); scene.add(bus);
    const shadow = mesh(new T.PlaneGeometry(5.4, 2.4), new T.MeshBasicMaterial({ map: radial('rgba(67,6,15,.42)', 'rgba(67,6,15,0)'), transparent: true, depthWrite: false }), 0, 0.01, 0);
    shadow.rotation.x = -Math.PI / 2; bus.add(shadow);

    const red = new T.MeshPhysicalMaterial({ color: 0xa3162d, roughness: 0.32, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12 });
    const cream = std(0xf8ece8, { roughness: 0.4 }), gold = std(0xe7bf6e, { roughness: 0.3, metalness: 0.5 });
    const W = 1.5; // bề ngang xe
    const side = new T.Shape();
    side.moveTo(-1.85, 0.32); side.lineTo(1.8, 0.32); side.quadraticCurveTo(2, 0.32, 2, 0.52); side.lineTo(2, 1.02);
    side.quadraticCurveTo(1.98, 1.2, 1.86, 1.36); side.lineTo(1.66, 1.62); side.quadraticCurveTo(1.6, 1.72, 1.45, 1.72);
    side.lineTo(-1.8, 1.72); side.quadraticCurveTo(-2, 1.72, -2, 1.52); side.lineTo(-2, 0.52); side.quadraticCurveTo(-2, 0.32, -1.85, 0.32);
    const shell = new T.ExtrudeGeometry(side, { depth: W, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 4, curveSegments: 14 });
    shell.translate(0, 0, -W / 2);
    body.add(mesh(shell, red));
    const F = W / 2 + 0.075; // mặt hông hướng về người xem
    // dải vàng + mái
    for (const z of [F + 0.004, -F - 0.004]) { const s = mesh(new T.BoxGeometry(3.9, 0.07, 0.01), gold, 0, 0.86, z); body.add(s); }
    body.add(mesh(new T.BoxGeometry(3.1, 0.1, 1.05), cream, -0.25, 1.84, 0));
    // cửa sổ: kính mờ + khoang trong + hành khách
    const glass = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25, transparent: true, opacity: 0.1, metalness: 0, envMapIntensity: 0.25 });
    const inside = std(0xc9707c, { roughness: 0.9 });
    const seats = [];
    for (let i = 0; i < SEATS; i++) {
      const x = -1.62 + i * 0.5;
      body.add(mesh(new T.PlaneGeometry(0.42, 0.42), inside, x, 1.27, F - 0.2));
      for (const [w, h, dx, dy] of [[0.46, 0.04, 0, 0.21], [0.46, 0.04, 0, -0.21], [0.04, 0.46, 0.21, 0], [0.04, 0.46, -0.21, 0]]) body.add(mesh(new T.BoxGeometry(w, h, 0.03), cream, x + dx, 1.27 + dy, F)); // khung cửa sổ
      body.add(mesh(new T.PlaneGeometry(0.4, 0.4), glass, x, 1.27, F + 0.012));
      // hành khách
      const p = new T.Group();
      p.add(mesh(new T.SphereGeometry(0.15, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), std(pick(SHIRT, i + 3)), 0, -0.2, 0));
      p.add(mesh(new T.SphereGeometry(0.1, 20, 16), std(pick(SKIN, i), { roughness: 0.7 })));
      const hair = mesh(new T.SphereGeometry(0.106, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.1), std(pick(HAIR, i), { roughness: 0.8 }), 0, 0.012, -0.008);
      hair.rotation.x = -0.3; hair.position.z = -0.025; p.add(hair); // tóc ngả ra sau, lộ mặt
      for (const ex of [-0.035, 0.035]) p.add(mesh(new T.SphereGeometry(0.013, 8, 6), std(0x2b1d1a), ex, 0.005, 0.094));
      p.position.set(x, 1.2, F - 0.08);
      p.scale.setScalar(i < PRE ? 1.3 : 0.001);
      body.add(p);
      seats.push({ p, on: i < PRE, pop: 0 });
    }
    // kính chắn gió + cửa lên xe
    const ws = mesh(new T.PlaneGeometry(0.42, 1.28), glass, 1.86, 1.27, 0); ws.rotation.set(0, Math.PI / 2, 0.6); body.add(ws);
    body.add(mesh(new T.PlaneGeometry(0.34, 0.66), std(0x6d0a1a, { roughness: 0.4 }), 1.55, 0.72, F + 0.006));
    body.add(mesh(new T.PlaneGeometry(0.28, 0.3), glass, 1.55, 0.86, F + 0.012));
    // đèn, cản, nơ hoa
    const lamp = std(0xffe39a, { emissive: 0xffc861, emissiveIntensity: 0.9 });
    for (const z of [0.5, -0.5]) body.add(mesh(new T.SphereGeometry(0.09, 14, 10), lamp, 2.06, 0.62, z));
    body.add(mesh(new T.BoxGeometry(0.12, 0.12, 1.5), std(0x5c0413), 2.05, 0.36, 0));
    const flower = new T.Group();
    [[0, 0, 0xffffff], [0.09, 0.05, 0xf2c9c6], [-0.08, 0.06, 0xffffff], [0.02, 0.12, 0xf2c9c6], [0, 0.05, 0xe0475f]].forEach(([y, z, c], k) => flower.add(mesh(new T.SphereGeometry(k === 4 ? 0.06 : 0.075, 12, 10), std(c, { roughness: 0.8 }), 0, y, z)));
    flower.position.set(2.04, 1.12, 0); body.add(flower);
    // chữ tên hai bạn bên hông
    const names = mesh(new T.PlaneGeometry(2.6, 0.36), new T.MeshBasicMaterial({ transparent: true, depthWrite: false }), -0.3, 0.58, F + 0.006);
    body.add(names);
    // tim trên nóc
    const heartShape = new T.Shape();
    heartShape.moveTo(0, -0.5); heartShape.bezierCurveTo(-0.15, -0.35, -0.5, -0.12, -0.5, 0.15); heartShape.bezierCurveTo(-0.5, 0.42, -0.18, 0.52, 0, 0.3);
    heartShape.bezierCurveTo(0.18, 0.52, 0.5, 0.42, 0.5, 0.15); heartShape.bezierCurveTo(0.5, -0.12, 0.15, -0.35, 0, -0.5);
    const heartGeo = new T.ExtrudeGeometry(heartShape, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3 });
    heartGeo.center();
    const hearts = [-1.3, -0.45, 0.4].map((x, i) => { const h = mesh(heartGeo, std(0xe0475f, { roughness: 0.35 }), x, 2.12, 0); h.scale.setScalar(0.32); h.userData.k = i; body.add(h); return h; });
    // bánh xe
    const tyre = new T.CylinderGeometry(0.33, 0.33, 0.24, 28), hub = new T.CylinderGeometry(0.15, 0.15, 0.26, 20);
    const wheels = [];
    for (const x of [-1.25, 1.25]) for (const z of [0.66, -0.66]) {
      const w = new T.Group();
      w.add(mesh(tyre, std(0x2b0a10, { roughness: 0.85 })));
      w.add(mesh(hub, std(0xe8d3d0, { metalness: 0.6, roughness: 0.3 })));
      for (let k = 0; k < 3; k++) { const b = mesh(new T.BoxGeometry(0.04, 0.27, 0.28), std(0x8c6e72)); b.rotation.y = (k * Math.PI) / 3; w.add(b); } // nan hoa
      w.rotation.x = Math.PI / 2;
      const holder = new T.Group(); holder.position.set(x, 0.33, z); holder.add(w); bus.add(holder);
      wheels.push(w);
    }

    /* ---------- Lá cờ vải kéo sau xe ---------- */
    const FW = 2.5, FH = 1.25, flagGeo = new T.PlaneGeometry(FW, FH, 32, 12);
    const flagMat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.85 });
    const flag = mesh(flagGeo, flagMat, -2.45 - FW / 2, 1.05, 0.55);
    flag.rotation.y = 0.32;
    bus.add(flag);
    const base = Float32Array.from(flagGeo.attributes.position.array);
    const rope = mesh(new T.CylinderGeometry(0.012, 0.012, 1, 6), std(0xb98087), 0, 0, 0);
    bus.add(rope);
    const ropeA = new T.Vector3(-2.02, 0.8, 0), ropeB = new T.Vector3();
    let mapUrl = '';
    function setInfo(b) {
      const t = b?.time || '', p = b?.place || '';
      mapUrl = App.busMap ? App.busMap(b) : '';
      flagMat.map?.dispose();
      flagMat.map = tex(512, 256, (g, w, h) => {
        g.fillStyle = '#fffaf8'; g.fillRect(0, 0, w, h);
        g.strokeStyle = '#8c1226'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
        g.strokeStyle = '#d9a9ab'; g.lineWidth = 2; g.strokeRect(26, 26, w - 52, h - 52);
        g.fillStyle = '#8c1226'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const fit = (text, size, weight, y) => { let k = size; do { g.font = `${weight} ${k}px lora, Georgia, serif`; k -= 2; } while (g.measureText(text).width > w - 70 && k > 14); g.fillText(text, w / 2, y); };
        if (t || p) {
          if (t) fit(t, 76, '700', p ? 96 : 128);
          if (p) { g.fillStyle = '#6d0a1a'; fit(p, 54, '600', t ? 178 : 128); }
        } else fit('Đi ăn cưới thôi!', 56, '700', 128);
      });
      flagMat.needsUpdate = true;
    }
    names.material.map = tex(1024, 144, (g, w, h) => {
      g.fillStyle = '#fbeae6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 92px pinyon, cursive';
      g.fillText(`${window.CONFIG.groom} ♥ ${window.CONFIG.bride}`, w / 2, h / 2 + 6);
    });

    /* ---------- Khói xe ---------- */
    const puffMat = new T.MeshBasicMaterial({ map: radial('rgba(255,255,255,.9)', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false });
    const puffs = Array.from({ length: 10 }, () => { const m = mesh(new T.PlaneGeometry(0.5, 0.5), puffMat.clone()); m.visible = false; scene.add(m); return { m, life: 0 }; });
    let puffAt = 0;
    const puff = () => {
      const p = puffs.find((x) => x.life <= 0); if (!p) return;
      p.life = 1; p.m.visible = true; p.m.position.copy(bus.localToWorld(new T.Vector3(-2.05, 0.4, -0.45))); p.m.scale.setScalar(0.4);
    };

    /* ---------- Người đi bộ ---------- */
    const walkers = [];
    function makeWalker(i) {
      const g = new T.Group(), legs = [];
      g.add(mesh(new T.CapsuleGeometry(0.13, 0.22, 6, 14), std(pick(SHIRT, i + 3)), 0, 0.5, 0));
      g.add(mesh(new T.SphereGeometry(0.13, 20, 14), std(pick(SKIN, i), { roughness: 0.7 }), 0, 0.86, 0));
      const hair = mesh(new T.SphereGeometry(0.137, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.1), std(pick(HAIR, i), { roughness: 0.8 }), 0, 0.875, 0); hair.rotation.z = 0.3; g.add(hair);
      for (const ez of [-0.05, 0.05]) g.add(mesh(new T.SphereGeometry(0.016, 8, 6), std(0x2b1d1a), 0.12, 0.88, ez));
      for (const z of [-0.06, 0.06]) { const l = new T.Group(); l.position.set(0, 0.32, z); l.add(mesh(new T.CapsuleGeometry(0.045, 0.2, 4, 8), std(0x43060f), 0, -0.14, 0)); g.add(l); legs.push(l); }
      g.scale.setScalar(1.3);
      scene.add(g);
      return { g, legs };
    }

    /* ---------- Khung hình ---------- */
    let mode = 'form', aspect = 2;
    // canvas tràn ra ngoài ô (xe lao ra được khỏi khung); khung "chuẩn" là ô chứa
    function layout() {
      const r = el.getBoundingClientRect(), f = el.parentElement?.getBoundingClientRect();
      if (!r.width || !r.height || !f?.width) return;
      renderer.setSize(r.width, r.height, false);
      aspect = f.width / f.height;
      camera.fov = 30;
      // vừa khít xe + cờ (rộng ~7.2) và cao ~2.6, nhìn chéo 3/4 từ trước bên phải
      const half = Math.tan((camera.fov * Math.PI) / 360), cx = mode === 'ride' ? -1.05 : -1.15;
      const d = Math.max(7.9 / (2 * half * aspect), 3.1 / (2 * half)) * (mode === 'ride' ? 0.98 : 0.95);
      camera.position.set(cx + d * 0.28, 1.55 + d * 0.16, d);
      camera.lookAt(cx, 0.95, 0);
      camera.fov = (2 * Math.atan(half * (r.height / f.height)) * 180) / Math.PI;
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(layout); ro.observe(el);

    /* ---------- Hoạt cảnh ---------- */
    let t = 0, last = 0, raf = 0, visible = false, dead = false, excited = 0, speed = 0, wheelA = 0;
    let ride = null; // { n, start, boarded, onCount, phase }
    const PARK = new T.Vector3(0, 0, 0);
    // đường chéo: vào từ góc trái dưới, qua giữa khung (chỗ đỗ), ra góc phải trên
    const DIAG_A = new T.Vector3(-11, -3.4, 0), DIAG_B = new T.Vector3(11, 3.4, 0), DIAG_TILT = Math.atan2(6.8, 22);
    const park = () => { bus.position.copy(PARK); bus.rotation.set(0, 0, 0); bus.scale.setScalar(1); };

    function startRide(n, onCount) {
      walkers.forEach((w) => scene.remove(w.g)); walkers.length = 0;
      seats.forEach((s, i) => { s.on = i < PRE; s.p.scale.setScalar(s.on ? 1.3 : 0.001); });
      park();
      const show = Math.min(n, 8);
      for (let i = 0; i < show; i++) {
        const w = makeWalker(i);
        w.from = new T.Vector3(-5.6 - i * 0.55, 0, 1.55 + (i % 2) * 0.25);
        w.to = new T.Vector3(1.55, 0, 1.2);
        w.t0 = 0.3 + i * 0.32; w.dur = 2.1 + i * 0.12; w.done = false;
        w.g.position.copy(w.from);
        walkers.push(w);
      }
      ride = { n, start: t, boarded: 0, onCount, phase: 'walk', at: 0 };
      onCount?.(0, false);
    }

    function step(dt) {
      t += dt;
      // hành khách nảy lên khi ngồi vào
      seats.forEach((s) => {
        if (!s.on) return;
        if (s.pop > 0) { s.pop = Math.max(0, s.pop - dt * 2.4); s.p.scale.setScalar(1.3 + Math.sin((1 - s.pop) * Math.PI) * 0.3); s.p.position.y = 1.2 - s.pop * 0.25; }
      });
      excited = Math.max(0, excited - dt * 0.5);
      let target = 0;
      if (ride) {
        const rt = t - ride.start;
        if (ride.phase === 'walk') {
          let all = true;
          walkers.forEach((w, i) => {
            const p = clamp((rt - w.t0) / w.dur);
            if (w.done) return;
            all = false;
            const q = ease(p);
            w.g.position.lerpVectors(w.from, w.to, q);
            w.g.position.y = Math.abs(Math.sin(rt * 9 + i)) * 0.05 * (p < 1 ? 1 : 0);
            w.g.rotation.y = 0.12;
            w.legs[0].rotation.z = Math.sin(rt * 9 + i) * 0.6 * (p < 1 ? 1 : 0);
            w.legs[1].rotation.z = -w.legs[0].rotation.z;
            if (p >= 1) {
              // bước lên xe: rút vào cửa
              w.board = (w.board || 0) + dt * 3.2;
              const b = clamp(w.board);
              w.g.position.z = w.to.z - b * 0.45; w.g.position.y = b * 0.3;
              w.g.scale.setScalar(1.3 * (1 - b));
              if (b >= 1) {
                w.done = true; scene.remove(w.g);
                const s = seats[PRE + ride.boarded];
                ride.boarded++;
                if (i === walkers.length - 1) ride.boarded = ride.n;
                if (s) { s.on = true; s.pop = 1; }
                excited = Math.max(excited, 0.5);
                ride.onCount?.(Math.min(ride.boarded, ride.n), false);
              }
            }
          });
          if (all || !walkers.length) {
            for (let k = PRE + walkers.length; k < Math.min(SEATS, PRE + ride.n); k++) { seats[k].on = true; seats[k].pop = 1; }
            ride.phase = 'honk'; ride.at = rt; excited = 1;
            ride.onCount?.(ride.n, true);
          }
        } else if (ride.phase === 'honk') {
          if (rt - ride.at > 0.9) { ride.phase = 'out'; ride.at = rt; }
        } else if (ride.phase === 'out') {
          // chạy thẳng sang phải, ra khỏi khung
          const p = clamp((rt - ride.at) / 1.1);
          bus.position.set(easeIn(p) * 12, 0, 0); target = 3 + p * 8;
          if (p >= 1) { ride.phase = 'diag'; ride.at = rt; }
        } else if (ride.phase === 'diag') {
          // chéo từ trái dưới lên phải trên, mũi xe ngóc lên; qua giữa khung thì to hơn một chút
          const p = clamp((rt - ride.at) / 2.3), q = (p + ease(p)) / 2;
          bus.position.lerpVectors(DIAG_A, DIAG_B, q);
          bus.rotation.set(0, 0, DIAG_TILT);
          bus.scale.setScalar(1 + 0.22 * Math.sin(Math.PI * q));
          target = 8;
          if (p >= 1) { ride.phase = 'back'; ride.at = rt; park(); }
        } else if (ride.phase === 'back') {
          // vào lại từ bên trái, chạy sang phải rồi dừng ở chỗ đỗ
          const p = clamp((rt - ride.at) / 2.2);
          bus.position.set(-13 * (1 - easeOut(p)), 0, 0); target = 9 * (1 - p) + 0.5;
          if (p >= 1) { ride.phase = 'park'; ride.at = rt; park(); }
        } else if (ride.phase === 'park') {
          if (rt - ride.at > 0.6) ride = null;
        }
      }
      speed += (target - speed) * Math.min(1, dt * 4);
      wheelA -= (speed * dt) / 0.33;
      wheels.forEach((w) => { w.rotation.y = wheelA; });
      // thân xe rung nhẹ, nhún mạnh khi có người lên / bóp còi
      const rumble = 0.012 + excited * 0.04 + Math.min(speed, 6) * 0.004;
      body.position.y = Math.abs(Math.sin(t * (12 + speed))) * rumble;
      body.rotation.z = Math.sin(t * 7) * rumble * 0.4 - Math.min(speed, 8) * 0.004;
      hearts.forEach((h) => { h.position.y = 2.12 + Math.sin(t * 4 + h.userData.k * 1.3) * (0.04 + excited * 0.06); h.rotation.y = Math.sin(t * 2 + h.userData.k) * 0.5; });
      shadow.material.opacity = 0.9;
      // cờ phấp phới: càng chạy nhanh càng bay
      const pos = flagGeo.attributes.position.array, amp = 0.07 + Math.min(speed, 10) * 0.025, wv = 5 + Math.min(speed, 10) * 0.9;
      for (let i = 0; i < pos.length; i += 3) {
        const x = base[i], y = base[i + 1], u = (FW / 2 - x) / FW; // 0 ở mép buộc dây, 1 ở mép bay
        pos[i + 2] = Math.sin(u * 6.5 - t * wv) * amp * (0.25 + u) + Math.sin(y * 3 + t * 3) * 0.02 * u;
        pos[i + 1] = y + Math.sin(u * 4 - t * wv * 0.7) * 0.03 * u - u * u * 0.06 * Math.max(0, 1 - speed / 4);
        pos[i] = x + Math.cos(u * 6.5 - t * wv) * 0.02 * u;
      }
      flagGeo.attributes.position.needsUpdate = true;
      flagGeo.computeVertexNormals();
      flag.position.y = 1.05 + Math.sin(t * 2.2) * 0.04;
      // dây kéo nối đuôi xe với mép cờ
      ropeB.set(flag.position.x + FW / 2, flag.position.y, flag.position.z);
      rope.position.lerpVectors(ropeA, ropeB, 0.5);
      const dir = ropeB.clone().sub(ropeA); rope.scale.y = dir.length();
      rope.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
      // khói
      if (speed > 1 && t - puffAt > 0.09) { puffAt = t; puff(); }
      puffs.forEach((p) => {
        if (p.life <= 0) return;
        p.life -= dt * 1.4; p.m.position.y += dt * 0.5; p.m.scale.multiplyScalar(1 + dt * 1.6);
        p.m.material.opacity = Math.max(0, p.life) * 0.7; p.m.quaternion.copy(camera.quaternion);
        if (p.life <= 0) p.m.visible = false;
      });
      if (!ride && mode === 'form') bus.rotation.y = Math.sin(t * 0.6) * 0.05;
    }

    function frame(now) {
      raf = 0;
      if (dead || !visible || document.hidden) return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      step(dt);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    }
    const wake = () => { if (!raf && visible && !dead) { last = 0; raf = requestAnimationFrame(frame); } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { rootMargin: '80px' });
    io.observe(el);
    const onVis = () => wake();
    document.addEventListener('visibilitychange', onVis);

    // chạm cờ thì mở bản đồ, chạm chỗ khác thì xem lại
    const ray = new T.Raycaster();
    function hit(e) {
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      return ray.intersectObject(flag).length > 0;
    }

    Promise.race([document.fonts?.load('92px pinyon'), new Promise((r) => setTimeout(r, 1200))]).then(() => {
      names.material.map = tex(1024, 144, (g, w, h) => {
        g.fillStyle = '#fbeae6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 92px pinyon, cursive';
        g.fillText(`${window.CONFIG.groom} ♥ ${window.CONFIG.bride}`, w / 2, h / 2 + 6);
      });
      names.material.needsUpdate = true;
    });

    return {
      el,
      setInfo,
      get mapUrl() { return mapUrl; },
      hitFlag: hit,
      mount(slot, m) {
        mode = m;
        el.classList.toggle('ride', m === 'ride');
        slot.append(el);
        layout(); wake();
      },
      idle(on) {
        if (ride) return;
        park();
        seats.forEach((s, i) => { s.on = i < PRE; s.pop = 0; s.p.scale.setScalar(s.on ? 1.3 : 0.001); s.p.position.y = 1.2; });
        if (on) excited = 1;
      },
      ride: startRide,
      dispose() {
        dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        renderer.dispose(); env.dispose(); pm.dispose(); el.remove();
      },
    };
  };
})();
