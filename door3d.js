import * as THREE from './three.module.min.js';

const canvas = document.getElementById('doorCanvas');
const entry = document.getElementById('entry');
if (canvas && entry) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0806);

  const camera = new THREE.PerspectiveCamera(56, 1, 0.05, 40);
  camera.position.set(0, 1.52, 3.15);
  camera.lookAt(0, 1.12, 0);

  const L = new THREE.TextureLoader();
  function tx(url, srgb, rx, ry) {
    const t = L.load(url);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx || 1, ry || 1);
    t.anisotropy = 4;
    return t;
  }

  /* بيئة انعكاس بسيطة */
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, '#4a3a2b'); gr.addColorStop(0.4, '#8d7554');
  gr.addColorStop(0.55, '#b49b74'); gr.addColorStop(1, '#120d09');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  const envTex = new THREE.CanvasTexture(c);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(envTex).texture;
  pmrem.dispose();

  /* الحيطة بفتحة الباب */
  const wallMat = new THREE.MeshStandardMaterial({
    map: tx('wall_col.jpg', true, 4.2, 4.2),
    normalMap: tx('wall_nrm.jpg', false, 4.2, 4.2),
    roughnessMap: tx('wall_rgh.jpg', false, 4.2, 4.2),
    normalScale: new THREE.Vector2(0.5, 0.5),
    color: 0x2f3a52, roughness: 0.95, metalness: 0, envMapIntensity: 0.3,
    emissive: 0x0c121e, emissiveIntensity: 1
  });
  const W = 0.49, DH = 2.1;
  const shape = new THREE.Shape();
  shape.moveTo(-4, -0.4); shape.lineTo(4, -0.4); shape.lineTo(4, 4); shape.lineTo(-4, 4); shape.lineTo(-4, -0.4);
  const hole = new THREE.Path();
  hole.moveTo(-W, 0); hole.lineTo(W, 0); hole.lineTo(W, DH); hole.lineTo(-W, DH); hole.lineTo(-W, 0);
  shape.holes.push(hole);
  const wall = new THREE.Mesh(new THREE.ShapeGeometry(shape), wallMat);
  wall.position.z = 0;
  scene.add(wall);

  /* الأرضية */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({
    map: tx('floor_col.jpg', true, 2.4, 2.4),
    normalMap: tx('floor_nrm.jpg', false, 2.4, 2.4),
    roughnessMap: tx('floor_rgh.jpg', false, 2.4, 2.4),
    color: 0x17130f, roughness: 0.3, metalness: 0.3, envMapIntensity: 0.6
  }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  /* تجويف الباب */
  const recessMat = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.9, metalness: 0 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W * 2 + 0.1, DH + 0.1), recessMat);
  back.position.set(0, DH / 2, -0.22);
  scene.add(back);
  const glowPlane = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, DH), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
  glowPlane.position.set(0, DH / 2, -0.2);
  scene.add(glowPlane);

  /* الحلية الخشبية */
  const woodMat = new THREE.MeshStandardMaterial({
    map: tx('frame_col.jpg', true, 1.1, 1.1),
    normalMap: tx('frame_nrm.jpg', false, 1.1, 1.1),
    color: 0x8f6a42, roughness: 0.48, metalness: 0.03, envMapIntensity: 0.55
  });
  const trim = (w, h, d, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), woodMat);
    m.position.set(x, y, z); scene.add(m); return m;
  };
  trim(0.1, DH + 0.2, 0.045, -W - 0.045, DH / 2, 0.012);
  trim(0.1, DH + 0.2, 0.045, W + 0.045, DH / 2, 0.012);
  trim(W * 2 + 0.29, 0.1, 0.045, 0, DH + 0.045, 0.012);


  /* خامة خشب الباب: عروق حقيقية مرسومة */
  function woodTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#6a4527'; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 300; i++) {
      const x = Math.random() * 256, w = 0.5 + Math.random() * 2.8;
      g.globalAlpha = 0.05 + Math.random() * 0.15;
      g.fillStyle = Math.random() < 0.55 ? '#38200f' : '#8a6038';
      g.fillRect(x, 0, w, 512);
    }
    for (let k = 0; k < 5; k++) {
      const cx = 20 + Math.random() * 216, cy = Math.random() * 512;
      for (let r = 2; r < 12; r += 1.6) {
        g.globalAlpha = 0.06;
        g.strokeStyle = '#33200f'; g.lineWidth = 1.2;
        g.beginPath(); g.ellipse(cx, cy, r * 0.7, r * 2.1, 0, 0, Math.PI * 2); g.stroke();
      }
    }
    g.globalAlpha = 1;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  }
  const doorWoodTex = woodTex();
  /* الباب نفسه */
  const pivot = new THREE.Group();
  pivot.position.set(W - 0.01, 0, -0.03);
  scene.add(pivot);
  const doorW = (W - 0.01) * 2;
  const doorMat = new THREE.MeshStandardMaterial({
    map: doorWoodTex,
    normalMap: tx('frame_nrm.jpg', false, 2.4, 3.4),
    normalScale: new THREE.Vector2(0.85, 0.85),
    color: 0xffffff, roughness: 0.33, metalness: 0.05, envMapIntensity: 0.85
  });

  const panelMat = new THREE.MeshStandardMaterial({
    map: doorWoodTex,
    normalMap: tx('frame_nrm.jpg', false, 2.2, 2.6),
    normalScale: new THREE.Vector2(0.85, 0.85),
    color: 0x9c8a76, roughness: 0.4, metalness: 0.05, envMapIntensity: 0.6
  });
  /* الباب مبني من حلقات وشرائح: لوحين غايرين حقيقيين */
  const H = DH - 0.015;
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(doorW, H, 0.016), insetMat2());
  backPanel.position.set(-doorW / 2, H / 2, -0.006);
  pivot.add(backPanel);
  const rail = (w, h, x, y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), doorMat);
    m.position.set(x, y, 0);
    pivot.add(m);
  };
  const stileW = 0.135;
  rail(stileW, H, -stileW / 2, H / 2);
  rail(stileW, H, -doorW + stileW / 2, H / 2);
  rail(doorW, 0.16, -doorW / 2, H - 0.08);
  rail(doorW, 0.22, -doorW / 2, 0.11);
  rail(doorW, 0.22, -doorW / 2, 1.06);

  function insetMat2() {
    return new THREE.MeshStandardMaterial({
      map: doorWoodTex,
      normalMap: tx('frame_nrm.jpg', false, 2.0, 2.4),
      normalScale: new THREE.Vector2(0.8, 0.8),
      color: 0x8a7a66, roughness: 0.46, metalness: 0.04, envMapIntensity: 0.35
    });
  }

  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a45c, roughness: 0.28, metalness: 0.95, envMapIntensity: 0.9 });
  const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 20), brass);
  rose.rotation.x = Math.PI / 2; rose.position.set(-doorW + 0.12, 1.02, 0.032);
  pivot.add(rose);
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.018, 0.018), brass);
  lever.position.set(-doorW + 0.175, 1.02, 0.055);
  pivot.add(lever);

  /* النور */
  const hemi = new THREE.HemisphereLight(0xffe0bb, 0x120d09, 0.38);
  scene.add(hemi);
  const key = new THREE.SpotLight(0xffe2bb, 34, 11, 0.95, 1, 1.25);
  key.position.set(0.1, 3.05, 2.6);
  key.target.position.set(0, 0.9, 0);
  scene.add(key); scene.add(key.target);
  const inner = new THREE.PointLight(0xffcf92, 4.2, 2.6, 2);
  inner.position.set(0, 0.1, -0.16);
  scene.add(inner);

  /* خط النور تحت الباب */
  const seam = new THREE.Mesh(new THREE.PlaneGeometry(doorW - 0.02, 0.016),
    new THREE.MeshBasicMaterial({ color: 0xffe3b4 }));
  seam.position.set(0, 0.008, -0.02);
  scene.add(seam);

  function resize() {
    const w = entry.clientWidth || window.innerWidth;
    const h = entry.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  /* حركة الباب */
  let opening = false, openT = 0, angle = 0;
  let raf = 0, alive = true, t0 = performance.now();
  function onTap() { opening = true; openT = performance.now(); }
  entry.addEventListener('click', onTap);

  function frame(now) {
    if (!alive) return;
    const t = (now - t0) / 1000;
    /* تنفّس خفيف في النور */
    const breathe = 0.94 + 0.06 * Math.sin(t * 0.7);
    if (opening) {
      const k = Math.min(1, (now - openT) / 1000);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      angle = -1.82 * e;
      inner.intensity = 4.2 + 7 * e;
      key.intensity = 20 + 4 * e;
    } else {
      inner.intensity = 4.2 * breathe;
    }
    pivot.rotation.y = angle;
    seam.material.color.setScalar(1).multiplyScalar(0.62 + 0.12 * breathe);
    renderer.render(scene, camera);
    if (entry.classList.contains('gone')) {
      setTimeout(() => { alive = false; cancelAnimationFrame(raf); renderer.dispose(); }, 500);
      return;
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
}
