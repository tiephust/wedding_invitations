/* CẢNH 3D MỞ MÀN (Three.js, js/vendor/three.min.js)
   Hàng nghìn hạt sáng dựng hình -> tụ thành hai chiếc nhẫn lồng nhau -> sợi tơ hồng luồn qua
   thành dấu vô cực -> nhẫn thu về đúng chỗ con dấu của phong thư.
   Hình mở đầu chọn trong config.js, effects.opening.style:
     'chim' đôi chim liền cánh bay vào, quấn quanh nhau
     'cay'  hai thân cây quấn nhau, tán hình trái tim nở hoa
     'tim'  hai luồng sáng gặp nhau thành trái tim */
(function () {
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const inOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const outCubic = (p) => 1 - Math.pow(1 - p, 3);
  const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);

  /* Mốc thời gian (giây) */
  const T = { show: 4.7, morph: 4.4, solid: 5.9, flash: 6.25, thread: 6.0, threadEnd: 8.2, seal: 8.9, end: 10 };
  const RING = 1.05, OFF = 0.64, TILT = 0.5;

  /* ---------- Các đám hạt ---------- */
  // kind: 0 chim · 1 vệt tơ sau chim · 2 điểm đứng yên (cây, tim)
  function cloud(style, k) {
    const P = [];
    const add = (kind, side, x, y, z, col, o = {}) => P.push({ kind, side, x, y, z, col, flap: 0, wave: 0, delay: 0, s: 1, ...o });
    const RED = [1, 0.2, 0.26], ROSE = [1, 0.5, 0.5], SILVER = [0.82, 0.88, 1], WHITE = [1, 0.95, 0.93];

    if (style === 'chim') {
      for (const side of [0, 1]) {
        const c1 = side ? SILVER : RED, c2 = side ? WHITE : ROSE;
        const pick = () => (Math.random() < 0.3 ? c2 : c1);
        for (const s of [-1, 1]) for (const [row, n, len0, len1] of [[0, 17, 0.4, 0.58], [1, 13, 0.22, 0.26], [2, 10, 0.12, 0.12]]) {
          for (let f = 0; f < n; f++) {
            const a = f / (n - 1), ang = a * 1.28, L = len0 + len1 * Math.pow(a, 0.8) * (1 - 0.18 * Math.pow(a, 6));
            const bx = 0.09 + 0.62 * a, bz = 0.16 + 0.12 * Math.sin(a * 2.6) - row * 0.015;
            const m = Math.round((row ? 14 : 34) * k);
            for (let i = 0; i < m; i++) {
              const u = (i + Math.random()) / m, bend = ang - 0.35 * u * u, w = 0.022 * Math.sin(u * Math.PI) * rnd(1, -1);
              const x = bx + Math.sin(bend) * L * u + w * Math.cos(bend), z = bz - Math.cos(bend) * L * u + w * Math.sin(bend);
              add(0, side, s * x, 0.05 - 0.02 * row, z, pick(), { flap: x, s: rnd(1.1, 0.55) });
            }
          }
        }
        for (let i = 0; i < 520 * k; i++) { // thân
          const u = Math.random(), z = -0.38 + u * 0.78, r = 0.135 * Math.pow(Math.sin(Math.PI * (0.08 + 0.84 * u)), 0.8), a = rnd(TAU);
          add(0, side, Math.cos(a) * r, Math.sin(a) * r * 0.95, z, pick(), { s: rnd(1, 0.5) });
        }
        for (let i = 0; i < 260 * k; i++) { // cổ, đầu
          const u = Math.random(), a = rnd(TAU), r = 0.075 - 0.03 * Math.sin(u * 2.6);
          add(0, side, Math.cos(a) * r, 0.03 + u * 0.16 + Math.sin(a) * r, 0.34 + u * 0.36, pick(), { s: rnd(1, 0.5) });
        }
        for (let c = 0; c < 4; c++) for (let i = 0; i < 26 * k; i++) { // mào
          const u = Math.random();
          add(0, side, (c - 1.5) * 0.035 * u * 2, 0.24 + 0.16 * Math.sin(u * 1.9), 0.7 - 0.36 * u, c2, { wave: u * 0.4, s: 0.8 });
        }
        for (let c = 0; c < 7; c++) for (let i = 0; i < 105 * k; i++) { // đuôi dài
          const u = Math.random();
          add(0, side, (c - 3) * 0.05 * (1 + 2.4 * u) + rnd(0.012, -0.012), -0.02, -0.34 - u * (1.5 - Math.abs(c - 3) * 0.14), pick(), { wave: u * 1.3, s: rnd(0.95, 0.45) * (1 - 0.35 * u) });
        }
        for (let i = 0; i < 2100 * k; i++) { // vệt tơ
          const a = rnd(TAU), r = 0.05 * Math.sqrt(Math.random());
          add(1, side, Math.cos(a) * r, Math.sin(a) * r, Math.random(), Math.random() < 0.75 ? RED : c1, { s: rnd(0.9, 0.35) });
        }
      }
    } else if (style === 'cay') {
      for (const side of [0, 1]) for (let i = 0; i < 1500 * k; i++) { // hai thân quấn nhau
        const u = Math.pow(Math.random(), 0.85), a = side * Math.PI + u * 5.2, R = 0.5 * (1 - u) + 0.1 + 0.28 * Math.pow(1 - u, 4), r = 0.1 * (1 - 0.5 * u), b = rnd(TAU);
        add(2, side, Math.cos(a) * R + Math.cos(b) * r, -2.35 + u * 2.2 + Math.sin(b) * r * 0.5, Math.sin(a) * R + Math.sin(b) * r,
          side ? [0.7, 0.74, 0.85] : [0.85, 0.35, 0.36], { delay: u * 0.42, s: rnd(0.9, 0.4) });
      }
      for (let i = 0; i < 6200 * k; i++) { // tán trái tim
        const th = rnd(TAU), q = Math.sqrt(rnd(1, 0.02));
        const hx = 16 * Math.pow(Math.sin(th), 3), hy = 13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th);
        const z = rnd(1, -1) * 0.62 * Math.sqrt(1 - q * q * 0.8);
        add(2, i & 1, hx * 0.103 * q, 0.95 + hy * 0.103 * q, z, [RED, ROSE, WHITE, [1, 0.72, 0.74]][(Math.random() * 4) | 0],
          { delay: 0.4 + 0.3 * q + rnd(0.1), s: rnd(1.5, 0.6), wave: 0.25 });
      }
    } else {
      for (let i = 0; i < 8200 * k; i++) {
        const side = i & 1, u = Math.random(), th = side ? Math.PI + u * Math.PI : Math.PI - u * Math.PI;
        const shell = Math.random() < 0.55 ? 1 : Math.cbrt(Math.random());
        const hx = 16 * Math.pow(Math.sin(th), 3), hy = 13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th);
        const d = rnd(TAU), thick = 0.5 * Math.random() * (shell < 1 ? 1 : 0.35);
        add(2, side, hx * 0.1 * shell + Math.cos(d) * thick * 0.25, hy * 0.1 * shell + Math.sin(d) * thick * 0.25, Math.cos(d * 3) * thick,
          side ? (Math.random() < 0.6 ? SILVER : WHITE) : (Math.random() < 0.7 ? RED : ROSE), { delay: u * 0.62 + rnd(0.06), s: rnd(1.2, 0.5), wave: 0.12 });
      }
    }
    return P;
  }

  const VERT = `
    attribute vec3 aPos, aRing, aCol; attribute vec4 aA; attribute vec4 aB;
    uniform float uWide, uT, uFly, uMorph, uFade, uPx, uStyle; varying vec3 vC; varying float vO;
    // đường bay: xoắn kép, siết dần vào tâm
    vec3 path(float u, float side){
      float a = side*3.14159 + u*8.6 - 0.9;
      float r = mix(uWide, 0.8, smoothstep(0.0, 0.95, u));
      return vec3(cos(a)*r, mix(-2.4, 0.3, smoothstep(0.0,0.95,u)) + 0.25*sin(u*9.0+side*3.0)*(1.0-u), sin(a)*r*0.8);
    }
    mat3 basis(float u, float side){
      vec3 f = normalize(path(u+0.012,side)-path(u-0.012,side));
      vec3 n = normalize(vec3(0.0,1.0,0.0) - 0.55*normalize(path(u,side)+1e-4));
      vec3 r = normalize(cross(n,f)); n = cross(f,r);
      return mat3(r,n,f);
    }
    void main(){
      float kind=aA.x, side=aA.y, delay=aA.z, seed=aA.w, flap=aB.x, wave=aB.y, sz=aB.z;
      vec3 p; float o = 1.0;
      if(kind < 0.5){
        vec3 q = aPos;
        float beat = sin(uT*6.2 + side*1.1);
        q.y += beat*flap*(0.34+0.2*flap) - 0.1*flap*flap*cos(uT*6.2+side*1.1);
        q.x *= 1.0 - 0.1*beat*beat*step(0.01,flap);
        q.y += sin(uT*4.0 - wave*4.5 + aPos.x*5.0)*0.14*wave;
        q.x += cos(uT*3.1 - wave*3.6)*0.1*wave;
        p = path(uFly, side) + basis(uFly, side)*(q*0.95);
      } else if(kind < 1.5){
        float s = aPos.z; float u = uFly - s*0.34;
        p = path(u, side) + basis(u, side)*(vec3(aPos.xy*(1.0+s*1.6),0.0) + vec3(0.0,0.0,-0.3));
        p += 0.05*s*vec3(sin(uT*2.0+seed*40.0),cos(uT*1.7+seed*30.0),sin(uT*2.3+seed*20.0));
        o = (1.0-s)*step(0.0,u)*0.85;
      } else {
        float g = clamp((uFly*1.45 - delay)/0.4, 0.0, 1.0); g = 1.0-pow(1.0-g,3.0);
        float a = seed*6.283 + (1.0-g)*3.0;
        vec3 from = uStyle > 1.5 ? vec3((side-0.5)*9.0, -2.0+seed*1.5, (fract(seed*7.0)-0.5)*3.0)
                                 : aPos*0.2 + vec3(cos(a)*3.2, -2.5+seed*1.5, sin(a)*3.2);
        p = mix(from, aPos, g) + (1.0-g)*g*vec3(sin(a*2.0),0.6,cos(a*2.0))*1.2;
        p += wave*0.14*vec3(sin(uT*1.3+seed*30.0),cos(uT*1.1+seed*50.0),sin(uT+seed*70.0));
        p *= 1.0 + 0.035*sin(uT*3.6)*step(1.5,uStyle);
        o = smoothstep(0.0,0.25,g);
      }
      // tụ thành nhẫn
      float m = clamp(uMorph*1.7 - fract(seed*13.7)*0.7, 0.0, 1.0);
      m = m*m*(3.0-2.0*m);
      vec3 sw = vec3(cos(seed*44.0+uT*1.5), sin(seed*71.0), sin(seed*44.0+uT*1.5));
      p = mix(p, aRing, m) + sw*m*(1.0-m)*2.3;
      vec4 mv = modelViewMatrix*vec4(p,1.0);
      gl_Position = projectionMatrix*mv;
      float tw = 0.75+0.25*sin(uT*7.0+seed*90.0);
      gl_PointSize = min(26.0, uPx*sz*tw*mix(1.0,0.72,m)/-mv.z);
      vC = mix(aCol, mix(aCol, vec3(1.0,0.93,0.92), 0.55), m);
      vO = o*uFade*(0.62+0.38*tw);
    }`;
  const FRAG = `varying vec3 vC; varying float vO;
    void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.0,d); a=a*a*0.9+smoothstep(0.16,0.04,d)*0.5; gl_FragColor=vec4(vC*a*vO,a*vO); }`;

  App.intro3d = (canvas, opt) => {
    const { THREE } = window;
    if (!THREE) return null;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
    const low = (navigator.hardwareConcurrency || 8) <= 4;
    const K = low ? 0.6 : 1;
    renderer.setPixelRatio(Math.min(low ? 1.25 : 1.75, devicePixelRatio || 1));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    const pm = new THREE.PMREMGenerator(renderer);
    const env = pm.fromScene(new THREE.RoomEnvironment(), 0.03).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.34;

    /* Nền đỏ rượu sâu */
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { uA: { value: 1 }, uGlow: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,0.999,1.0); }',
      fragmentShader: `varying vec2 v; uniform float uA,uGlow; void main(){ vec2 q=vec2(v.x*min(uA,1.0)*1.15,v.y-0.05);
        float d=length(q); vec3 c=mix(vec3(0.115,0.004,0.016),vec3(0.010,0.0008,0.003),smoothstep(0.0,1.25,d));
        c+=vec3(0.32,0.03,0.05)*uGlow*exp(-d*d*3.0); gl_FragColor=vec4(c,1.0); }`,
    }));
    bg.frustumCulled = false; bg.renderOrder = -10;
    scene.add(bg);

    const world = new THREE.Group();
    scene.add(world);

    /* Hạt */
    const pts = cloud(opt.style, K), n = pts.length;
    const A = (s) => new Float32Array(n * s);
    const aPos = A(3), aRing = A(3), aCol = A(3), aA = A(4), aB = A(4);
    const styleNo = { chim: 0, cay: 1, tim: 2 }[opt.style] ?? 0;
    pts.forEach((p, i) => {
      aPos.set([p.x, p.y, p.z], i * 3);
      aCol.set(p.col, i * 3);
      aA.set([p.kind, p.side, p.delay, Math.random()], i * 4);
      aB.set([p.flap, p.wave, p.s, 0], i * 4);
      const a = rnd(TAU), b = rnd(TAU), r = RING + 0.075 * Math.cos(b), z = 0.125 * Math.sin(b);
      const s = p.side ? 1 : -1, t = s * TILT, x = Math.cos(a) * r, y = Math.sin(a) * r;
      aRing.set([s * OFF + x, y * Math.cos(t) - z * Math.sin(t), y * Math.sin(t) + z * Math.cos(t)], i * 3);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
    for (const [k, v, s] of [['aPos', aPos, 3], ['aRing', aRing, 3], ['aCol', aCol, 3], ['aA', aA, 4], ['aB', aB, 4]]) geo.setAttribute(k, new THREE.BufferAttribute(v, s));
    const U = { uT: { value: 0 }, uFly: { value: 0 }, uMorph: { value: 0 }, uFade: { value: 1 }, uPx: { value: 1 }, uStyle: { value: styleNo }, uWide: { value: 4 } };
    const points = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    points.frustumCulled = false;
    world.add(points);

    /* Bụi sáng xung quanh */
    const dn = 420, dp = new Float32Array(dn * 3);
    for (let i = 0; i < dn; i++) dp.set([rnd(7, -7), rnd(8, -8), rnd(5, -9)], i * 3);
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.ShaderMaterial({
      uniforms: { uT: U.uT, uPx: U.uPx }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fragmentShader: FRAG,
      vertexShader: `uniform float uT,uPx; varying vec3 vC; varying float vO; void main(){ vec3 p=position; p.y=mod(p.y+uT*(0.1+0.1*fract(p.x*9.0))+8.0,16.0)-8.0; p.x+=sin(uT*0.4+p.z*3.0)*0.3;
        vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=uPx*(0.5+fract(p.z*7.7))/-mv.z; vC=mix(vec3(1.0,0.45,0.45),vec3(0.9,0.93,1.0),fract(position.x*5.3)); vO=0.22+0.22*sin(uT*1.6+position.x*9.0); }`,
    }));
    dust.frustumCulled = false;
    scene.add(dust);

    /* Nhẫn bạch kim */
    const prof = [];
    for (let i = 0; i <= 28; i++) { const a = (i / 28) * TAU; prof.push(new THREE.Vector2(RING + 0.07 * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.8), 0.13 * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.7))); }
    const ringGeo = new THREE.LatheGeometry(prof, 160);
    ringGeo.rotateX(Math.PI / 2);
    const metal = new THREE.MeshPhysicalMaterial({ color: 0xf2f2f6, metalness: 1, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1, transparent: true, opacity: 0 });
    const gem = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.85, roughness: 0.02, flatShading: true, envMapIntensity: 2.4, transparent: true, opacity: 0 });
    const rings = [-1, 1].map((s) => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(ringGeo, metal));
      g.position.x = s * OFF;
      g.rotation.x = s * TILT;
      world.add(g);
      return g;
    });
    const gemGeo = new THREE.OctahedronGeometry(0.2, 1);
    gemGeo.scale(1, 0.8, 1);
    const big = new THREE.Mesh(gemGeo, gem);
    big.position.set(0.35, RING + 0.16, 0);
    big.rotation.z = -0.3;
    rings[1].add(big);
    const pave = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.042, 0), gem, 22), dummy = new THREE.Object3D();
    for (let i = 0; i < 22; i++) {
      const a = Math.PI / 2 - 0.32 + (i < 11 ? 0.26 + i * 0.1 : -0.26 - (i - 11) * 0.1);
      dummy.position.set(Math.cos(a) * (RING + 0.075), Math.sin(a) * (RING + 0.075), 0);
      dummy.rotation.set(0, 0, a); dummy.updateMatrix(); pave.setMatrixAt(i, dummy.matrix);
    }
    rings[1].add(pave);

    /* Sợi tơ hồng: vào từ trái, uốn thành vô cực quanh hai nhẫn, ra bên phải */
    const V = (x, y, z) => new THREE.Vector3(x, y, z), way = [V(-5, -1.6, 0.6), V(-3.2, -0.4, 0.5)];
    for (let i = 0; i <= 44; i++) {
      const a = Math.PI + (i / 44) * TAU, d = 1 + Math.sin(a) ** 2;
      way.push(V((1.95 * Math.cos(a)) / d, (2.0 * Math.sin(a) * Math.cos(a)) / d, 0.46 * Math.sin(a)));
    }
    way.splice(2, 1);
    way.push(V(-1.3, 0.75, -0.5), V(0, 1.75, -0.4), V(2.6, 1.3, 0.2), V(5, 2.2, 0.4));
    const tubeGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(way, false, 'centripetal'), 520, 0.023, 8);
    const thread = new THREE.Mesh(tubeGeo, new THREE.MeshStandardMaterial({ color: 0xb00018, roughness: 0.55, emissive: 0x7a0010, emissiveIntensity: 0.9, envMapIntensity: 0.5, transparent: true }));
    const tubeN = tubeGeo.index.count;
    tubeGeo.setDrawRange(0, 0);
    world.add(thread);

    const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(3, 5, 6); scene.add(key);
    const rose = new THREE.PointLight(0xff3344, 18, 14); rose.position.set(-3, -1, 3); scene.add(rose);

    /* Hậu kỳ */
    const composer = new THREE.EffectComposer(renderer);
    composer.addPass(new THREE.RenderPass(scene, camera));
    const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.5, 0.9);
    composer.addPass(bloom);
    composer.addPass(new THREE.OutputPass());
    let dist = 12;
    const resize = () => {
      const w = innerWidth, h = innerHeight;
      renderer.setSize(w, h, false);
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(w, h);
      bloom.resolution.set(w / 2, h / 2);
      camera.aspect = w / h;
      const half = Math.tan((camera.fov * Math.PI) / 360);
      dist = Math.max(2.9 / half, 2.15 / (half * camera.aspect));
      camera.updateProjectionMatrix();
      U.uPx.value = (renderer.getPixelRatio() * h * 0.062) / half / 2;
      bg.material.uniforms.uA.value = camera.aspect;
      U.uWide.value = clamp(camera.aspect * 5.2, 2.7, 6.5);
    };
    resize();
    addEventListener('resize', resize);

    /* Vòng lặp */
    let t = 0, last = 0, raf = 0, rate = 1, kick = 0, flashed = false, sealed = false, words = 0, dead = false, slow = 0, frames = 0;
    let px = 0, py = 0;
    const move = (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; };
    addEventListener('pointermove', move, { passive: true });

    function step(dt) {
      t += dt * rate;
      U.uT.value += dt;
      const fly = inOut(span(t, 0, T.show)) * 0.55 + span(t, 0, T.show) * 0.45;
      U.uFly.value = styleNo === 0 ? 0.06 + fly * 0.94 + span(t, T.show, T.show + 2) * 0.2 : span(t, 0, T.show - 0.5);
      U.uMorph.value = span(t, T.morph, T.morph + 1.9);
      const solid = outCubic(span(t, T.solid, T.solid + 0.9)), seal = inOut(span(t, T.seal, T.end));
      metal.opacity = gem.opacity = solid;
      for (const r of rings) r.visible = solid > 0.01;
      U.uFade.value = (1 - 0.94 * solid) * (1 - seal);
      if (t > T.flash && !flashed) { flashed = true; kick = 1.1; }
      kick *= Math.exp(-dt * 2.4);
      bloom.strength = 0.34 + kick * 0.6;
      bg.material.uniforms.uGlow.value = 0.25 * span(t, 2, 6) + kick * 0.5;
      rose.intensity = 18 + kick * 40;
      const th = span(t, T.thread, T.threadEnd);
      tubeGeo.setDrawRange(0, Math.floor((inOut(th) * tubeN) / 48) * 48);
      thread.material.opacity = 1 - span(t, T.seal, T.seal + 0.5);
      // xoay: lúc tụ thì nhìn nghiêng, sau đó từ từ quay về chính diện
      world.rotation.y = -0.5 + 0.5 * inOut(span(t, 0, 4.5)) + 0.5 * Math.sin(span(t, T.solid, T.seal) * TAU) * 0.75 + px * 0.25 * (1 - seal);
      world.rotation.x = 0.1 + py * 0.15 * (1 - seal);
      big.rotation.y = U.uT.value * 0.8;
      world.position.y = (styleNo === 1 ? 0.15 : 0.1) * (1 - seal) + 0.12 * Math.sin(U.uT.value * 1.2) * (1 - seal);
      world.scale.setScalar(1 - 0.86 * seal);
      if (seal > 0) world.rotation.z = seal * 2.2;
      metal.envMapIntensity = 1 + kick * 0.35;
      const cam = inOut(span(t, 0, 5.2));
      camera.position.set(Math.sin(-0.5 + cam * 0.5) * dist * (1.28 - 0.28 * cam), 1.6 - cam * 1.4, Math.cos(-0.5 + cam * 0.5) * dist * (1.28 - 0.28 * cam) - 0.9 * span(t, T.solid, T.seal) * (1 - seal));
      camera.lookAt(0, 0.1, 0);
      if (words < 1 && t > 1.1) { words = 1; opt.onWords(0); }
      if (words < 2 && t > 6.5) { words = 2; opt.onWords(1); }
      if (words < 3 && t > T.seal - 0.3) { words = 3; opt.onWords(-1); }
      if (!sealed && t >= T.end - 0.35) { sealed = true; kick = 1.1; opt.onSeal(); }
      composer.render();
    }
    function frame(now) {
      if (dead) return;
      const raw = last ? (now - last) / 1000 : 0.016;
      last = now;
      // máy yếu: hạ độ phân giải để giữ mượt
      if (raw > 0.034 && raw < 0.3) slow++;
      if (++frames === 50) {
        if (slow > 22 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); resize(); }
        else if (slow > 30) bloom.enabled = false;
        frames = slow = 0;
      }
      step(Math.min(0.05, raw));
      raf = requestAnimationFrame(frame);
    }
    return {
      start: () => { raf = requestAnimationFrame(frame); },
      skip: () => { if (t < T.seal) { t = Math.max(t, T.seal); } },
      seek: (s) => { while (t < s) step(1 / 30); },
      pause: () => { cancelAnimationFrame(raf); },
      dispose: () => {
        dead = true;
        cancelAnimationFrame(raf);
        removeEventListener('resize', resize);
        removeEventListener('pointermove', move);
        geo.dispose(); tubeGeo.dispose(); ringGeo.dispose(); dg.dispose(); env.dispose(); pm.dispose(); composer.dispose(); bloom.dispose();
        renderer.dispose(); renderer.forceContextLoss();
      },
    };
  };
})();
