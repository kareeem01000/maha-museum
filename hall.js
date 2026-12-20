import * as THREE from './three.module.min.js';

/* ───────────── بيانات المعروضات (34) ───────────── */
const D = [
  { src: 'hero.jpg', w: 720, h: 1280, name: 'ضحكتك', sub: 'الضحكة دي بحبها اكتر من أي حاجة' },
  { verse: ['اول مرة شوفتك', 'حسيت ان الدنيا اتظبطت'], name: 'البداية' },
  { src: 'p3.jpg', w: 720, h: 1280, name: 'وانتي بتضحكي', sub: 'اليوم كله بيبقى حلو' },
  { verse: ['كل يوم بصحى', 'بختارك من جديد'], name: 'كل يوم' },
  { src: 'p2.jpg', w: 720, h: 1280, name: 'عينيك', sub: 'فيهم حاجة بتخليني مطمن' },
  { src: 'g01.jpg', w: 720, h: 1280, name: 'قعدة عادية بقت أحلى' },
  { src: 'g02.jpg', w: 720, h: 1280, name: 'وانتي بتبصي كده' },
  { src: 'g03.jpg', w: 960, h: 1280, name: 'ضحكتك الهادية دي' },
  { src: 'g04.jpg', w: 960, h: 1280, name: 'مستنية والضحكة على وشك' },
  { src: 'g05.jpg', w: 641, h: 1063, name: 'المكالمة اللي بتطول' },
  { src: 'g06.jpg', w: 960, h: 1280, name: 'في الطريق وانت معايا' },
  { src: 'g07.jpg', w: 576, h: 1280, name: 'نور الشارع على وشك' },
  { src: 'g08.jpg', w: 582, h: 1191, name: 'بتكلميني وانا مبسوط' },
  { src: 'g09.jpg', w: 582, h: 1191, name: 'قربتي من الكاميرا' },
  { src: 'g10.jpg', w: 960, h: 858, name: 'لما كنا في المحل' },
  { src: 'g11.jpg', w: 502, h: 1280, name: 'الضحكة الصغيرة دي' },
  { src: 'g12.jpg', w: 960, h: 1280, name: 'في المواصلات ومع بعض' },
  { src: 'g13.jpg', w: 960, h: 1280, name: 'الرحلة بقت أحلى' },
  { src: 'g14.jpg', w: 960, h: 1280, name: 'ضحك في الطريق' },
  { src: 'g15.jpg', w: 960, h: 1280, name: 'تحت النور' },
  { src: 'g16.jpg', w: 960, h: 1280, name: 'وانا ساند عليك' },
  { src: 'g17.jpg', w: 720, h: 1280, name: 'الوردة دي على راسك' },
  { src: 'g18.jpg', w: 593, h: 1280, name: 'احنا الاتنين في المراية' },
  { src: 'g19.jpg', w: 960, h: 1280, name: 'وانا بضحك وانت ورايا' },
  { src: 'g20.jpg', w: 720, h: 1280, name: 'بوسة على ايدك' },
  { src: 'g21.jpg', w: 582, h: 1191, name: 'بتضحكي وانا ببص' },
  { src: 'g22.jpg', w: 720, h: 598, name: 'صورة من فيديو' },
  { src: 'g23.jpg', w: 960, h: 1280, name: 'الورد في ايدك' },
  { src: 'g24.jpg', w: 960, h: 1280, name: 'المراية دي فيها وشك' },
  { src: 'g25.jpg', w: 720, h: 1280, name: 'وانتي بتتفرجي على نفسك' },
  { src: 'g26.jpg', w: 720, h: 1280, name: 'قعدة بالورد والنور' },
  { src: 'g27.jpg', w: 720, h: 1280, name: 'بيضة ونور' },
  { src: 'g28.jpg', w: 960, h: 1280, name: 'الخاتم في ايدك' },
  { src: 'g29.jpg', w: 1280, h: 960, name: 'الليلة دي هتفضل في بالي' }
];

const N = D.length;
const HALL_W = 3.7;          // عرض القاعة
const X_WALL = HALL_W / 2;
const WALL_H = 3.8;
const SPACING = 3.2;         // المسافة بين لوحة والتالية على نفس الحيطة (ضعف المسافة الفعلية)
const EYE = 1.62;
const Z_START = 5.2;
const N_SIDE = N - 1;                                   // آخر صورة معلقة على حيطة النهاية
const K_MAX = Math.floor((N_SIDE - 1) / 2);
const Z_LAST_SIDE = -(K_MAX * SPACING);
const END_FOCUS_D = 2.6;   // يُحسب تلقائيًا في build                               // مسافة الوقوف قدام آخر صورة
const Z_END_WALL = Z_LAST_SIDE - 7.4;
const Z_FAR = Z_END_WALL - 0.4;
const Z_STOP = Z_END_WALL + END_FOCUS_D;
const Z_END = Z_STOP;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const damp = (cur, tgt, k, dt) => cur + (tgt - cur) * (1 - Math.exp(-k * dt));

/* ───────────── نسيج من كانفس ───────────── */
function cTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

/* ───────────── الحالة ───────────── */
let renderer, scene, camera, raycaster, keyLight;
let frames = [];
let strips = [];
let started = false, done = false;
let zPos = Z_START, zWant = Z_START;
let camX = 0, camY = EYE;
const camPos = new THREE.Vector3(0, EYE, Z_START);
const look = new THREE.Vector3(0, EYE - 0.06, Z_START - 6);
const lookTarget = new THREE.Vector3(0, EYE - 0.06, Z_START - 6);
let focusIdx = -1, focusAmt = 0;
let ending = false, endSettled = false, endT = 0;
let lastInput = 0, now = 0, prev = 0;
let dragging = false, dragMoved = 0, dragY = 0, lastPointer = 0;
let curIdx = 0;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ───────────── التحميل الكسول للصور ───────────── */
const loader = new THREE.TextureLoader();
const cache = new Map();
const queue = [];
const queued = new Set();
let inflight = 0;

function pump() {
  while (inflight < 2 && queue.length) {
    const i = queue.shift();
    if (cache.has(i)) { queued.delete(i); continue; }
    inflight++;
    loader.load(D[i].src, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 2;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      const f = frames[i];
      if (f && f.photo) {
        const m = f.photo.material;
        m.map = t;
        m.color.set(0xffffff);
        m.emissiveMap = t;
        m.emissive = new THREE.Color(0xffffff);
        m.emissiveIntensity = 0.1;
        m.needsUpdate = true;
      }
      cache.set(i, t);
      queued.delete(i);
      inflight--; pump();
    }, undefined, () => { queued.delete(i); inflight--; pump(); });
  }
}
function want(i) {
  if (i < 0 || i >= N || cache.has(i) || queued.has(i)) return;
  if (D[i].verse) return;
  queued.add(i); queue.push(i); pump();
}
function drop(i) {
  const t = cache.get(i);
  if (!t) return;
  const f = frames[i];
  if (f && f.photo && f.photo.material.map === t) {
    f.photo.material.map = null;
    f.photo.material.color.set(0x14100f);
    f.photo.material.needsUpdate = true;
  }
  t.dispose(); cache.delete(i);
}

/* ───────────── بناء المشهد ───────────── */
function build() {
  const canvas = document.getElementById('hall');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x0b0908, 1);

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x201710, 0.0118);

  camera = new THREE.PerspectiveCamera(76, 1, 0.1, 220);
  camera.position.copy(camPos);
  raycaster = new THREE.Raycaster();

  const ANISO = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const TL = new THREE.TextureLoader();
  function tx(p, srgb, rx, ry) {
    const t = TL.load(p);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = ANISO;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.repeat.set(rx || 1, ry || 1);
    return t;
  }

  /* بيئة انعكاس: تدرّج دافي بدل سماء */
  const envSrc = cTex(256, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#4c3c2b'); gr.addColorStop(0.28, '#8f7754');
    gr.addColorStop(0.46, '#c4ad86'); gr.addColorStop(0.64, '#6b5740'); gr.addColorStop(1, '#140f0b');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const rg = g.createRadialGradient(w * 0.5, h * 0.16, 2, w * 0.5, h * 0.16, w * 0.45);
    rg.addColorStop(0, 'rgba(255,236,200,0.8)'); rg.addColorStop(1, 'rgba(255,220,170,0)');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
  });
  envSrc.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(envSrc).texture;
  pmrem.dispose();

  const FLOOR_LEN = Z_START - Z_FAR;

  /* ── الأرضية: باركيه داكن بلمعة ── */
  const fGeo = new THREE.PlaneGeometry(FLOOR_LEN, HALL_W);
  fGeo.rotateX(-Math.PI / 2);
  fGeo.rotateY(Math.PI / 2);
  const floor = new THREE.Mesh(fGeo, new THREE.MeshStandardMaterial({ name: 'floor',
    map: tx('floor_col.jpg', true, 26, 1.5),
    normalMap: tx('floor_nrm.jpg', false, 26, 1.5),
    roughnessMap: tx('floor_rgh.jpg', false, 26, 1.5),
    color: 0x4a382a, roughness: 0.34, metalness: 0.22, envMapIntensity: 0.55
  }));
  floor.position.set(0, 0, (Z_START + Z_FAR) / 2);
  floor.receiveShadow = true;
  scene.add(floor);

  /* ── السقف: جبس داكن أهدى من الحيطة ── */
  const cGeo = new THREE.PlaneGeometry(HALL_W, FLOOR_LEN);
  cGeo.rotateX(Math.PI / 2);
  const ceil = new THREE.Mesh(cGeo, new THREE.MeshStandardMaterial({ name: 'ceil',
    map: tx('wall_col.jpg', true, 1.5, 24),
    normalMap: tx('wall_nrm.jpg', false, 1.5, 24),
    color: 0x6f5d47, roughness: 0.96, metalness: 0, envMapIntensity: 0.22,
    emissive: 0x3b2c1c, emissiveIntensity: 1
  }));
  ceil.position.set(0, WALL_H, (Z_START + Z_FAR) / 2);
  ceil.receiveShadow = true;
  scene.add(ceil);

  /* ── الحيطة: جبس/ميكروسمنت كريمي ── */
  const wallMat = new THREE.MeshStandardMaterial({ name: 'wall',
    map: tx('wall_col.jpg', true, 22, 1.4),
    normalMap: tx('wall_nrm.jpg', false, 22, 1.4),
    roughnessMap: tx('wall_rgh.jpg', false, 22, 1.4),
    color: 0xc2b193, roughness: 0.93, metalness: 0, envMapIntensity: 0.3
  });
  const wGeo = new THREE.PlaneGeometry(FLOOR_LEN, WALL_H);
  [-1, 1].forEach((s2) => {
    const wall = new THREE.Mesh(wGeo, wallMat);
    wall.rotation.y = s2 > 0 ? -Math.PI / 2 : Math.PI / 2;
    wall.position.set(s2 * X_WALL, WALL_H / 2, (Z_START + Z_FAR) / 2);
    wall.receiveShadow = true;
    scene.add(wall);
  });

  /* ── حيطة النهاية ── */
  const endMat = new THREE.MeshStandardMaterial({
    map: tx('wall_col.jpg', true, 1.6, 1.7),
    normalMap: tx('wall_nrm.jpg', false, 1.6, 1.7),
    color: 0xc9b899, roughness: 0.9, metalness: 0, envMapIntensity: 0.24
  });
  const end = new THREE.Mesh(new THREE.PlaneGeometry(HALL_W, WALL_H), endMat);
  end.position.set(0, WALL_H / 2, Z_END_WALL);
  end.receiveShadow = true;
  scene.add(end);

  /* ── لوحة داكنة في حيطة النهاية تشيل آخر صورة ── */
  const nicheTex = cTex(128, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#3a2c20'); gr.addColorStop(0.5, '#241b14'); gr.addColorStop(1, '#140f0b');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const rg = g.createRadialGradient(w / 2, h * 0.42, 4, w / 2, h * 0.42, w * 0.8);
    rg.addColorStop(0, 'rgba(255,206,150,0.28)');
    rg.addColorStop(1, 'rgba(120,80,40,0)');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
  });
  const niche = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.16),
    new THREE.MeshStandardMaterial({ map: nicheTex, roughness: 0.72, metalness: 0.05, envMapIntensity: 0.5,
      emissive: 0x1a120a, emissiveIntensity: 1 }));
  niche.position.set(0, 1.72, Z_END_WALL + 0.03);
  niche.receiveShadow = true;
  scene.add(niche);

  /* ── الوزرة (baseboard) ── */
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x2c2118, roughness: 0.4, metalness: 0.1, envMapIntensity: 0.7 });
  [-1, 1].forEach((s2) => {
    const bb = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.155, FLOOR_LEN), baseMat);
    bb.position.set(s2 * (X_WALL - 0.0175), 0.0775, (Z_START + Z_FAR) / 2);
    bb.castShadow = true; bb.receiveShadow = true;
    scene.add(bb);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.012, FLOOR_LEN),
      new THREE.MeshStandardMaterial({ color: 0x3a2c20, roughness: 0.3, metalness: 0.2, envMapIntensity: 0.9 }));
    cap.position.set(s2 * (X_WALL - 0.024), 0.161, (Z_START + Z_FAR) / 2);
    scene.add(cap);
  });
  const bbEnd = new THREE.Mesh(new THREE.BoxGeometry(HALL_W, 0.155, 0.035), baseMat);
  bbEnd.position.set(0, 0.0775, Z_END_WALL + 0.0175);
  bbEnd.receiveShadow = true;
  scene.add(bbEnd);

  /* ── إضاءة: هيمي دافي + سبوت واحد بظل يتحرك مع الكاميرا ── */
  const hemiLight = new THREE.HemisphereLight(0xffe2bb, 0x241a10, 0.54);
  scene.add(hemiLight);

  keyLight = new THREE.SpotLight(0xffe0b8, 18, 30, 1.0, 0.92, 1.4);
  keyLight.position.set(0, WALL_H - 0.25, 2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.4;
  keyLight.shadow.camera.far = 30;
  keyLight.shadow.bias = -0.0012;
  keyLight.shadow.normalBias = 0.03;
  scene.add(keyLight);
  scene.add(keyLight.target);

  const endGlow = new THREE.PointLight(0xffd9a0, 3.2, 14, 1.8);
  endGlow.position.set(0, 2.35, Z_END_WALL + 1.1);
  scene.add(endGlow);

  /* ── شرائط السقف الغائرة ── */
  const housingMat = new THREE.MeshStandardMaterial({ color: 0x241c15, roughness: 0.65, metalness: 0.25 });
  const tubeMat = new THREE.MeshStandardMaterial({ color: 0x201810, emissive: 0xffe6c0, emissiveIntensity: 2.6, roughness: 0.4 });
  const glowTex = cTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,224,172,0.9)');
    gr.addColorStop(0.35, 'rgba(255,198,132,0.3)');
    gr.addColorStop(1, 'rgba(255,170,90,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const stripGlowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.26 });

  for (let z = Z_START - 1.0; z > Z_END_WALL + 2.0; z -= 4.8) {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 2.06), housingMat);
    housing.position.set(0, WALL_H - 0.05, z);
    scene.add(housing);
    const tube = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.88), tubeMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, WALL_H - 0.101, z);
    scene.add(tube);
    const gl = new THREE.Sprite(stripGlowMat);
    gl.scale.set(1.5, 0.95, 1);
    gl.position.set(0, WALL_H - 0.26, z);
    scene.add(gl);
    housing.userData.glow = gl; housing.userData.tube = tube;
    /* انعكاس النور على الباركيه */
    const fp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.11 }));
    fp.scale.set(1.05, 2.9, 1);
    fp.position.set(0, 0.008, z + 0.5);
    fp.renderOrder = 2;
    scene.add(fp);
    strips.push(housing);
  }

  /* ── نسيج ظل الملامسة + هالة النور على الحيطة ── */
  const contactTex = cTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const rg = g.createRadialGradient(w / 2, h * 0.5, w * 0.08, w / 2, h * 0.5, w * 0.5);
    rg.addColorStop(0, 'rgba(0,0,0,0.75)');
    rg.addColorStop(0.5, 'rgba(0,0,0,0.42)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
    const bg = g.createRadialGradient(w / 2, h * 0.92, w * 0.04, w / 2, h * 0.92, w * 0.42);
    bg.addColorStop(0, 'rgba(0,0,0,0.6)');
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = 'rgba(0,0,0,1)';
    g.fillRect(w * 0.19, h * 0.17, w * 0.62, h * 0.66);
    g.globalCompositeOperation = 'source-over';
  });

  const poolTex = cTex(128, 128, (g, w, h) => {
    const rg = g.createRadialGradient(w / 2, h * 0.44, 2, w / 2, h * 0.44, w * 0.5);
    rg.addColorStop(0, 'rgba(255,226,182,0.95)');
    rg.addColorStop(0.32, 'rgba(255,208,152,0.36)');
    rg.addColorStop(1, 'rgba(255,180,110,0)');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
  });

  const shadowMat = new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.9, depthWrite: false, color: 0x000000 });
  const poolMat = new THREE.MeshBasicMaterial({ name: 'halo', map: poolTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.14, metalness: 0.9, transparent: true, opacity: 0.05,
    envMapIntensity: 0.55, depthWrite: false
  });
  const matMat = new THREE.MeshStandardMaterial({ name: 'mat',
    color: 0xefe4cd, roughness: 0.95, metalness: 0,
    normalMap: tx('wall_nrm.jpg', false, 3, 3), normalScale: new THREE.Vector2(0.12, 0.12),
    envMapIntensity: 0.25
  });
  const woodMat = new THREE.MeshStandardMaterial({ name: 'wood',
    map: tx('frame_col.jpg', true, 1.1, 1.1),
    normalMap: tx('frame_nrm.jpg', false, 1.1, 1.1),
    color: 0x8f6f48, roughness: 0.46, metalness: 0.03, envMapIntensity: 0.8
  });

  /* ── لوحات الألوان (تُختار من العنوان: ?p=a أو ?p=b) ── */
  const P = (function () {
    try { return new URLSearchParams(location.search).get('p') || 'b'; } catch (e) { return 'b'; }
  })();
  function flat(m, noNrm) {
    m.map = null; if (noNrm) m.normalMap = null; m.needsUpdate = true; return m;
  }
  if (P === 'a') {
    /* جاليري نهار: جبس عاجي، باركيه إسبريسو، براويز دهبي */
    flat(wallMat).color.set(0xf6f0e5); wallMat.envMapIntensity = 0.4;
    flat(endMat).color.set(0xf9f3e8); endMat.envMapIntensity = 0.34;
    flat(ceil.material, true).color.set(0xdad4c8); ceil.material.emissive.set(0x6d6961);
    floor.material.color.set(0x120c08); floor.material.roughness = 0.24; floor.material.metalness = 0.36; floor.material.envMapIntensity = 0.6;
    baseMat.color.set(0x121110); baseMat.envMapIntensity = 0.5;
    flat(woodMat).color.set(0xc9a25c); woodMat.metalness = 0.45; woodMat.roughness = 0.38; woodMat.envMapIntensity = 1.0;
    hemiLight.color.set(0xfff6ea); hemiLight.groundColor.set(0x2e2822); hemiLight.intensity = 1.0;
    keyLight.color.set(0xfff4e4); keyLight.intensity = 22;
    endGlow.color.set(0xffeccd); endGlow.intensity = 6;
    tubeMat.emissive.set(0xfffaf0);
    scene.fog.color.set(0x8a8175);
  } else if (P === 'b') {
    /* ليل: كحلي-فحمي، أرضية حجر مصقول، بقع نور شامبانيا */
    flat(wallMat).color.set(0x2f3a52); wallMat.envMapIntensity = 0.45;
    wallMat.emissive.set(0x0c121e); wallMat.emissiveIntensity = 1;
    flat(endMat).color.set(0x333f58); endMat.envMapIntensity = 0.4;
    endMat.emissive.set(0x0d1421); endMat.emissiveIntensity = 1;
    flat(ceil.material, true).color.set(0x1e2434); ceil.material.emissive.set(0x0e131f);
    flat(floor.material).color.set(0x0a0c11); floor.material.roughness = 0.11; floor.material.metalness = 0.16; floor.material.envMapIntensity = 0.45;
    baseMat.color.set(0x0a0c12); baseMat.envMapIntensity = 0.6;
    flat(woodMat).color.set(0xd2ad68); woodMat.metalness = 0.5; woodMat.roughness = 0.34; woodMat.envMapIntensity = 1.0;
    hemiLight.color.set(0x8fa6cc); hemiLight.groundColor.set(0x080b12); hemiLight.intensity = 0.42;
    keyLight.color.set(0xffd79a); keyLight.intensity = 30;
    endGlow.color.set(0xffcf8a); endGlow.intensity = 5;
    tubeMat.emissive.set(0xffe6c0);
    scene.fog.color.set(0x1b2334);
    /* النيتش: كحلي أغمق درجة من الحيطة بدل البني */
    flat(niche.material).color.set(0x232c3c);
    niche.material.emissive.set(0x0b1018); niche.material.emissiveIntensity = 1;
    niche.material.roughness = 0.85; niche.material.envMapIntensity = 0.35;
  }

  /* مسافة الوقوف قدام اللوحة */
  const vAspect = (window.innerWidth || 360) / (window.innerHeight || 780);
  const tanV = Math.tan((76 * Math.PI / 180) / 2);
  function standBack(w, h) {
    const byW = (w + 0.11) / (0.72 * 2 * tanV * vAspect);
    const byH = (h + 0.11) / (0.72 * 2 * tanV);
    return clamp(Math.max(byW, byH), 1.25, 3.6);
  }

  /* بروفايل الإطار: مستطيل متجوّف بعمق وشطفة */
  function mouldGeo(w, h, bw, depth) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath();
    const hole = new THREE.Path();
    const iw = w / 2 - bw, ih = h / 2 - bw;
    hole.moveTo(-iw, -ih); hole.lineTo(-iw, ih); hole.lineTo(iw, ih); hole.lineTo(iw, -ih); hole.closePath();
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.009,
      bevelSegments: 2, curveSegments: 1
    });
    g.computeVertexNormals();
    return g;
  }


  /* ── اللوحات ── */
  for (let i = 0; i < N; i++) {
    const d = D[i];
    const isEnd = i === N - 1;
    const side = isEnd ? 0 : (i % 2 === 0 ? -1 : 1);
    const k = i >> 1;
    const z = isEnd ? Z_END_WALL + 0.07 : -(k * SPACING + (side > 0 ? SPACING * 0.5 : 0));
    const x = isEnd ? 0 : side * (X_WALL - 0.05);
    const nx = isEnd ? 0 : -side;
    const nz = isEnd ? 1 : 0;
    const ar = d.verse ? 0.78 : d.w / d.h;

    let h, w;
    if (isEnd) {
      w = 1.55; h = w / ar;
      if (h > 1.95) { h = 1.95; w = h * ar; }
    } else {
      h = 1.62; w = h * ar;
      if (ar >= 1) { w = 2.02; h = w / ar; }
      if (ar < 0.55) { h = 1.95; w = h * ar; }
      if (ar > 1.9) { w = 1.92; h = w / ar; }
    }

    const y = isEnd ? 1.66 : 1.70 + ((i % 3) - 1) * 0.05;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = isEnd ? 0 : (side > 0 ? -Math.PI / 2 : Math.PI / 2);

    /* ظل الملامسة على الحيطة */
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.62, h + 0.62), shadowMat);
    sh.position.z = 0.004;
    sh.renderOrder = 1;
    g.add(sh);

    /* هالة النور على الحيطة */
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.62, h * 1.95), poolMat.clone());
    halo.position.set(0, 0.16 * h, -0.004);
    halo.renderOrder = 0;
    g.add(halo);

    /* الإطار الخشبي: بروز حقيقي + شطفة */
    const bw = Math.min(0.075, Math.max(0.05, w * 0.045));
    const mould = new THREE.Mesh(mouldGeo(w + 0.12, h + 0.12, bw, 0.052), woodMat);
    mould.position.z = 0.006;
    mould.castShadow = false;
    mould.receiveShadow = true;
    g.add(mould);

    /* الباسبارتو (الكارتون) */
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.02, h + 0.02), matMat);
    mat.position.z = 0.012;
    mat.receiveShadow = true;
    g.add(mat);

    /* الصورة نفسها، غاطسة جوه الإطار */
    let photo;
    if (d.verse) {
      const t = verseTex(d.verse);
      photo = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, h - 0.02), new THREE.MeshStandardMaterial({ map: t, roughness: 0.62, metalness: 0, envMapIntensity: 0.3 }));
    } else {
      photo = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, h - 0.02), new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.5, metalness: 0, envMapIntensity: 0.35 }));
    }
    if (isEnd) { photo.material.emissiveIntensity = 0; photo.material.emissive = new THREE.Color(0x000000); }
    photo.position.z = 0.016;
    photo.userData.i = i;
    g.add(photo);

    scene.add(g);
    frames.push({ g, photo, z, x, side, nx, nz, tx: isEnd ? 1 : 0, tz: isEnd ? 0 : 1,
      focusD: isEnd ? Math.min(END_FOCUS_D, standBack(w, h)) : standBack(w, h), w, h, y, halo });
  }

  /* ── انعكاس النور والبراويز على أرضية الحجر (الوضع الليلي فقط) ── */
  if (P === 'b') {
    const streakTex = cTex(64, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'rgba(255,214,150,0)');
      gr.addColorStop(0.45, 'rgba(255,206,140,0.6)');
      gr.addColorStop(1, 'rgba(255,190,120,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const gx = g.createLinearGradient(0, 0, w, 0);
      gx.addColorStop(0, 'rgba(0,0,0,0)');
      gx.addColorStop(0.5, 'rgba(0,0,0,1)');
      gx.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-in';
      g.fillStyle = gx; g.fillRect(0, 0, w, h);
    });
    const streak = (x, z, wdt, len, op, tint) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(wdt, len),
        new THREE.MeshBasicMaterial({ map: streakTex, color: tint || 0xffd9a0, transparent: true,
          blending: THREE.AdditiveBlending, depthWrite: false, opacity: op }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.004, z);
      scene.add(m);
    };
    for (let z = Z_START - 1.0; z > Z_END_WALL + 2.0; z -= 4.8) streak(0, z + 1.5, 0.44, 4.6, 0.34);
    for (let i = 0; i < N; i++) {
      const f = frames[i];
      if (f.tx) continue;
      streak(f.side * (X_WALL - 0.6), f.z + 0.9, 0.56, 2.9, 0.17, 0xd9b06a);
    }
  }
}

function verseTex(lines) {
  return cTex(512, 656, (g, w, h) => {
    g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b2118';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.direction = 'rtl';
    const size = 52;
    g.font = '700 ' + size + 'px Amiri, serif';
    const cx = w / 2;
    const startY = h / 2 - (lines.length - 1) * size * 0.85;
    lines.forEach((ln, i) => g.fillText(ln, cx, startY + i * size * 1.7));
    g.strokeStyle = 'rgba(176,138,68,.55)'; g.lineWidth = 2;
    g.strokeRect(26, 26, w - 52, h - 52);
  });
}

/* ───────────── الحركة ───────────── */
function nearest() {
  let best = -1, bd = 1e9, any = 0, ad = 1e9;
  for (let i = 0; i < N; i++) {
    const d = Math.abs(frames[i].z - zPos);
    if (d < ad) { ad = d; any = i; }
    if (frames[i].z <= camPos.z - 0.35 && d < bd) { bd = d; best = i; }
  }
  return best >= 0 ? best : any;
}

function update(dt) {
  const idle = now - lastInput > 2.2;
  if (idle && !reduce && focusIdx < 0 && !done) zWant -= 0.62 * dt;
  zWant = clamp(zWant, Z_END, Z_START);
  zPos = damp(zPos, zWant, 7, dt);

  /* الوصول لآخر صورة: وقوف قدامها ثم السؤال */
  if (!ending && !done && zPos <= Z_STOP + 0.03) { ending = true; focusIdx = N - 1; }
  if (ending && !done) {
    const ef = frames[N - 1];
    const dEnd = Math.hypot(camPos.x - ef.x, camPos.z - (ef.z + ef.nz * ef.focusD));
    if (!endSettled && dEnd < 0.14) { endSettled = true; endT = now; }
    if (endSettled && now - endT > 2400) finish();
  }

  curIdx = nearest();
  const f = frames[curIdx];
  const near = clamp(1 - Math.abs(f.z - zPos) / 2.4, 0, 1);

  /* وضع التركيز على لوحة */
  const focusing = focusIdx >= 0;
  focusAmt = damp(focusAmt, focusing ? 1 : 0, 4.5, dt);

  let tx, ty, tz, lx, ly, lz;
  if (focusing) {
    const ff = frames[focusIdx];
    tx = ff.x + ff.nx * ff.focusD;
    ty = ff.y + 0.02;
    tz = ff.z + ff.nz * ff.focusD;
    lx = ff.x; ly = ff.y; lz = ff.z;
  } else {
    tx = f.side * 0.62 * near;
    ty = EYE + Math.sin(now * 0.0007) * 0.012;
    tz = zPos;
    lx = f.side * X_WALL * 0.72 * near;
    ly = EYE - 0.10 - near * 0.06;
    lz = zPos - 4.2 + near * 0.6;
  }

  camPos.x = damp(camPos.x, tx, focusing ? 3.4 : 2.2, dt);
  camPos.y = damp(camPos.y, ty, 3.0, dt);
  camPos.z = damp(camPos.z, tz, focusing ? 4.0 : 14, dt);
  lookTarget.x = damp(lookTarget.x, lx, 2.6, dt);
  lookTarget.y = damp(lookTarget.y, ly, 2.6, dt);
  lookTarget.z = damp(lookTarget.z, lz, 2.6, dt);

  camera.position.copy(camPos);
  camera.position.x += Math.sin(now * 0.00045) * 0.02;
  look.copy(lookTarget);
  camera.lookAt(look);

  /* الإضاءة تمشي مع الكاميرا: سبوت دافي من السقف ورا الكاميرا */
  if (keyLight) {
    keyLight.position.set(camPos.x * 0.35, WALL_H - 0.28, camPos.z + 1.5);
    keyLight.target.position.set(camPos.x * 0.6, 1.5, camPos.z - 9.5);
    keyLight.target.updateMatrixWorld();
  }

  /* لوحة قريبة طالعة شريحة على طرف الشاشة: تتشال */
  for (let i = 0; i < N - 1; i++) {
    const fr = frames[i];
    const r = frameRect(i);
    const hide = r.front && r.dist < 9 && r.visFrac < (fr.culled ? 0.46 : 0.34);
    fr.culled = hide;
    fr.g.visible = !hide;
  }

  /* إخفاء الشرائط القريبة جدًا حتى لا تقطع الكادر */
  for (let i = 0; i < strips.length; i++) {
    const st = strips[i];
    const dz = camPos.z - st.position.z;
    const vis = dz > 6.2 && dz < 46;
    st.visible = vis;
    if (st.userData.tube) st.userData.tube.visible = vis;
    if (st.userData.glow) st.userData.glow.visible = vis;
  }

  /* تحميل/تفريغ الصور حسب القرب */
  for (let i = 0; i < N; i++) {
    const d = Math.abs(frames[i].z - zPos);
    if (d < 11) want(i);
    else if (d > 24) drop(i);
    const hh = frames[i].halo;
    hh.material.opacity = d < 16 ? 0.5 : 0.16;
  }

  /* العداد */
  const cNow = document.getElementById('cNow');
  const idx = clamp(curIdx + 1, 1, N);
  if (cNow && cNow.textContent !== (idx < 10 ? '0' + idx : '' + idx)) {
    cNow.textContent = idx < 10 ? '0' + idx : '' + idx;
  }
  const rail = document.getElementById('railFill');
  if (rail) rail.style.width = clamp(((Z_START - zPos) / (Z_START - Z_END)) * 100, 0, 100).toFixed(1) + '%';

  /* العنوان المعلّق على اللوحة */
  updateLabel(focusIdx);

  /* النهاية */

}

const labEl = () => document.getElementById('lab');

/* مستطيل اللوحة على الشاشة */
const _rv = new THREE.Vector3();
function frameRect(i) {
  const f = frames[i];
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
  let lo = 1e9, hi = -1e9, top = 1e9, bot = -1e9, front = true;
  for (let k = 0; k < 4; k++) {
    const sx = (k === 0 || k === 3) ? -1 : 1;
    const sy = (k < 2) ? -1 : 1;
    _rv.set(f.x + f.tx * sx * f.w / 2, f.y + sy * f.h / 2, f.z + f.tz * sx * f.w / 2);
    if (_rv.clone().applyMatrix4(camera.matrixWorldInverse).z > -0.2) { front = false; break; }
    const p = _rv.project(camera);
    const px = (p.x * 0.5 + 0.5) * w, py = (-p.y * 0.5 + 0.5) * h;
    if (px < lo) lo = px;
    if (px > hi) hi = px;
    if (py < top) top = py;
    if (py > bot) bot = py;
  }
  if (!front) return { front: false, lo: 0, hi: 0, top: 0, bot: 0, visFrac: 0, dist: 0 };
  const full = hi - lo;
  const visW = Math.max(0, Math.min(hi, w) - Math.max(lo, 0));
  return { front: true, lo: lo, hi: hi, top: top, bot: bot,
    visFrac: full > 1 ? visW / full : 0,
    dist: Math.hypot(f.x - camPos.x, f.z - camPos.z) };
}

let labIdx = -1, labHalf = 90;

function labPoint(i) {
  const f = frames[i];
  const wp = new THREE.Vector3(f.x + f.nx * 0.02, f.y - f.h / 2 - 0.09, f.z + f.nz * 0.02);
  const vz = wp.clone().applyMatrix4(camera.matrixWorldInverse).z;
  if (vz > -0.8) return null;
  const v = wp.project(camera);
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
  const sx = (v.x * 0.5 + 0.5) * w;
  const sy = (-v.y * 0.5 + 0.5) * h;
  if (sy < 84 || sy > h - 58) return null;
  /* نص اللوحة على الشاشة: لو أكتر من نصها بره، اخفي العنوان */
  const a = new THREE.Vector3(f.x - f.tx * f.w / 2, f.y, f.z - f.tz * f.w / 2).project(camera);
  const b2 = new THREE.Vector3(f.x + f.tx * f.w / 2, f.y, f.z + f.tz * f.w / 2).project(camera);
  const sx1 = (a.x * 0.5 + 0.5) * w, sx2 = (b2.x * 0.5 + 0.5) * w;
  const lo = Math.min(sx1, sx2), hi = Math.max(sx1, sx2);
  const visible = Math.min(hi, w) - Math.max(lo, 0);
  if (visible < (hi - lo) * 0.55) return null;
  return { sx: sx, sy: sy, d: Math.abs(f.z - camPos.z) };
}

function updateLabel(focus) {
  const lab = labEl();
  if (!lab) return;
  let idx = -1, pt = null;
  if (focus >= 0) {
    pt = labPoint(focus);
    if (pt) idx = focus;
  } else {
    const cand = [];
    for (let i = 0; i < N; i++) {
      const dz = camPos.z - frames[i].z;
      if (dz > 0.8 && dz < 9.6) cand.push([dz, i]);
    }
    cand.sort(function (a, b) { return a[0] - b[0]; });
    for (let k = 0; k < cand.length; k++) {
      const p = labPoint(cand[k][1]);
      if (p) { idx = cand[k][1]; pt = p; break; }
    }
  }
  if (idx < 0) { lab.style.opacity = '0'; return; }
  if (labIdx !== idx) {
    const b = lab.querySelector('b'), sp = lab.querySelector('span');
    if (b) b.textContent = D[idx].name || '';
    if (sp) { sp.textContent = D[idx].sub || ''; sp.style.display = D[idx].sub ? 'block' : 'none'; }
    labIdx = idx;
    labHalf = Math.max(60, Math.min(lab.offsetWidth || 180, 0.58 * renderer.domElement.clientWidth) / 2 + 6);
  }
  const ww = renderer.domElement.clientWidth;
  const hh = renderer.domElement.clientHeight;
  const lw = lab.offsetWidth || 150, lh = lab.offsetHeight || 38;
  const half = Math.min(lw, 0.58 * ww) / 2;
  const minX = half + 16, maxX = ww - half - 16;
  const base = clamp(pt.sx, minX, maxX);

  /* مش على وش أي صورة تانية: نجيب مستطيلات اللوحات الظاهرة */
  const rects = [];
  for (let i = 0; i < N; i++) {
    if (i === idx) continue;
    const fr = frames[i];
    if (!fr.g.visible) continue;
    const r = frameRect(i);
    if (!r.front) continue;
    if (r.bot < 0 || r.top > hh) continue;
    rects.push(r);
  }
  const blocked = function (x) {
    const l = x - half - 5, rr = x + half + 5, t = pt.sy - 5, b = pt.sy + lh + 5;
    for (let k = 0; k < rects.length; k++) {
      const r = rects[k];
      if (rr > r.lo && l < r.hi && b > r.top && t < r.bot) return true;
    }
    return false;
  };
  let cx = -1;
  if (!blocked(base)) cx = base;
  else {
    for (let sh = 14; sh <= 46; sh += 16) {
      if (base - sh >= minX && !blocked(base - sh)) { cx = base - sh; break; }
      if (base + sh <= maxX && !blocked(base + sh)) { cx = base + sh; break; }
    }
  }
  if (cx < 0) { lab.style.opacity = '0'; return; }
  lab.style.transform = 'translate(-50%,0) translate(' + cx.toFixed(1) + 'px,' + pt.sy.toFixed(1) + 'px)';
  lab.style.opacity = clamp((9.6 - pt.d) / 2.4, 0, 1).toFixed(2);
}

function finish() {
  done = true;
  const walk = document.getElementById('walk');
  if (walk) walk.classList.remove('on');
  setTimeout(() => { if (window.__hallDone) window.__hallDone(); }, 620);
}

/* ───────────── الإدخال ───────────── */
function onDown(e) {
  
  dragging = true; dragMoved = 0;
  dragY = e.clientY; lastPointer = performance.now();
  lastInput = now;
  if (focusIdx >= 0 && !ending) { focusIdx = -1; }
}
function onMove(e) {
  if (!dragging) return;
  const dy = e.clientY - dragY;
  dragY = e.clientY;
  dragMoved += Math.abs(dy);
  zWant = clamp(zWant - dy * 0.021, Z_END, Z_START);
  lastInput = now;
}
function onUp(e) {
  
  if (!dragging) return;
  dragging = false;
  if (dragMoved < 8) tap(e);
  lastInput = now;
}
function pickFrame(x, y) {
  let best = -1, bd = 1e9;
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
  const fwd = new THREE.Vector3();
  camera.getWorldDirection(fwd);
  for (let i = 0; i < N; i++) {
    const f = frames[i];
    if (Math.abs(f.z - camPos.z) > 9) continue;
    const wp = new THREE.Vector3(f.x, f.y, f.z);
    if (wp.clone().sub(camPos).dot(fwd) < 0.6) continue;
    const v = wp.clone().project(camera);
    const sx = (v.x * 0.5 + 0.5) * w;
    const sy = (-v.y * 0.5 + 0.5) * h;
    const v2 = new THREE.Vector3(f.x, f.y + f.h / 2, f.z).project(camera);
    const sy2 = (-v2.y * 0.5 + 0.5) * h;
    const halfH = Math.max(26, Math.abs(sy2 - sy));
    const dx = (x - sx) / (halfH * 0.95);
    const dy = (y - sy) / (halfH * 1.1);
    const d = Math.hypot(dx, dy);
    if (d < 1.2 && d < bd) { bd = d; best = i; }
  }
  return best;
}

function tap(e) {
  
  if (ending) return;
  const i = pickFrame(e.clientX, e.clientY);
  
  if (i >= 0) { focusIdx = i;  }
  else if (focusIdx >= 0) focusIdx = -1;
}

function bind() {
  const c = renderer.domElement;
  c.addEventListener('pointerdown', onDown);
  c.addEventListener('pointermove', onMove);
  c.addEventListener('pointerup', onUp);
  c.addEventListener('pointercancel', () => { dragging = false; });
  c.addEventListener('wheel', (e) => {
    e.preventDefault();
    zWant = clamp(zWant - e.deltaY * 0.006, Z_END, Z_START);
    lastInput = now;
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { zWant = clamp(zWant - 1.6, Z_END, Z_START); lastInput = now; }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { zWant = clamp(zWant + 1.6, Z_END, Z_START); lastInput = now; }
  });
  window.addEventListener('resize', resize);
}

function resize() {
  if (!renderer) return;
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function loop(t) {
  requestAnimationFrame(loop);
  now = t;
  const dt = Math.min(0.1, (t - prev) / 1000 || 0.016);
  prev = t;
  if (!started) return;
  update(dt);
  renderer.render(scene, camera);
}

function start() {
  if (started) return;
  started = true;
  resize();
  for (let i = 0; i < 4; i++) want(i);
  requestAnimationFrame(loop);
}

function init() {
  build();
  bind();
  resize();
  requestAnimationFrame(loop);
}

window.Hall = { start: start, goto: function (z) { zWant = zPos = z; }, pos: function () { return zPos; }, testPick: function (x, y) { const i = pickFrame(x, y); const f = frames[20]; const v = new THREE.Vector3(f.x, f.y, f.z).project(camera); return { i: i, ndc: [v.x.toFixed(3), v.y.toFixed(3), v.z.toFixed(3)], cam: [camera.position.x.toFixed(2), camera.position.y.toFixed(2), camera.position.z.toFixed(2)], zPos: zPos.toFixed(2), fz: f.z }; }, screenOf: function (i) { const f = frames[i]; const v = new THREE.Vector3(f.x, f.y, f.z); v.project(camera); const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight; return [Math.round((v.x * 0.5 + 0.5) * w), Math.round((-v.y * 0.5 + 0.5) * h)]; } };

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
