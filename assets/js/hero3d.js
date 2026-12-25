import * as THREE from '../vendor/three/three.module.js';

/**
 * Generates a realistic photographic studio softbox HDR-like environment map
 * via PMREMGenerator so brushed titanium, smoked glass, gold, and ceramic
 * reflect realistic softboxes instead of flat cartoon shading.
 */
function buildStudioEnv(renderer, mood = 'dark') {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(mood === 'light' ? 0xdbeae8 : 0x0b0d14);

  const mkPanel = (color, intensity, w, h, pos, look = [0, 0, 0]) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(...pos);
    m.lookAt(...look);
    envScene.add(m);
  };

  if (mood === 'light') {
    mkPanel(0xffffff, 2.8, 18, 10, [0, 9, 4]);
    mkPanel(0xa6fff5, 2.0, 12, 12, [-10, 2, 6]);
    mkPanel(0xfff1dc, 1.8, 12, 10, [10, 3, 5]);
    mkPanel(0x0d9488, 1.2, 20, 6, [0, -6, 0], [0, 0, 0]);
  } else if (mood === 'gold') {
    mkPanel(0xfff0cc, 3.2, 14, 7, [8, 7, 7]);
    mkPanel(0x5288b5, 1.8, 14, 10, [-10, 4, 3]);
    mkPanel(0xd4af6a, 2.4, 10, 10, [0, 9, -6]);
    mkPanel(0xffcfa0, 1.4, 12, 6, [2, -5, 9]);
  } else {
    // High-contrast Apple-keynote dark studio softboxes (orange/amber + cool steel blue!)
    mkPanel(0xff8c42, 3.4, 12, 8, [-9, 4, 7]);
    mkPanel(0xffffff, 2.6, 16, 4, [0, 9, 4]);
    mkPanel(0x4ea8de, 2.2, 12, 10, [10, 3, 4]);
    mkPanel(0xffb56b, 1.6, 10, 6, [0, -6, 6], [0, 0, 0]);
  }

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  return renderer;
}

function attachResizeAndMouse(canvas, renderer, camera, state) {
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width || canvas.clientWidth || 400));
    const h = Math.max(180, Math.round(rect.height || canvas.clientHeight || 360));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    state.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    state.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });
}

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2, hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function makeBrushedMetalTexture(baseHex = '#2a2e38', streakHex = '#3d4352') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 === 0 ? streakHex : 'rgba(255,255,255,0.04)';
    ctx.globalAlpha = 0.08 + Math.random() * 0.14;
    ctx.fillRect(0, Math.random() * 512, 512, 1 + Math.random() * 1.2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeGlassFacadeTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const em = document.createElement('canvas');
  em.width = 512; em.height = 512;
  const ectx = em.getContext('2d');

  ctx.fillStyle = '#0f1826';
  ctx.fillRect(0, 0, 512, 512);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, 512, 512);

  const cols = 16;
  const rows = 8;
  const cw = 512 / cols;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const lit = Math.random() > 0.56;
      const x = k * cw + 3;
      const y = r * rh + 6;
      ctx.fillStyle = lit ? '#463827' : '#162538';
      ctx.fillRect(x, y, cw - 6, rh - 10);
      if (lit) {
        ectx.fillStyle = Math.random() > 0.25 ? '#ffca7a' : '#ffe8c2';
        ectx.globalAlpha = 0.35 + Math.random() * 0.55;
        ectx.fillRect(x + 1, y + 1, cw - 8, rh - 12);
        ectx.globalAlpha = 1;
      }
    }
    ctx.fillStyle = '#d4af6a';
    ctx.globalAlpha = 0.5;
    ctx.fillRect(0, r * rh, 512, 2);
    ctx.globalAlpha = 1;
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  const emissiveMap = new THREE.CanvasTexture(em);
  emissiveMap.wrapS = emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { map, emissiveMap };
}

function makeEngravedDialTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d4af6a';
  ctx.fillRect(0, 0, 512, 64);
  ctx.fillStyle = '#2d2414';
  for (let x = 0; x < 512; x += 8) {
    const h = x % 32 === 0 ? 34 : 18;
    ctx.fillRect(x, (64 - h) / 2, 2, h);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeTelemetryScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#070a12';
  ctx.fillRect(0, 0, 512, 192);
  // Subtle grid
  ctx.strokeStyle = 'rgba(255,140,66,0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 192); ctx.stroke(); }
  for (let y = 0; y < 192; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
  // Smooth glowing conversion waveform
  ctx.strokeStyle = '#ff7b2e';
  ctx.shadowColor = '#ff5a1a';
  ctx.shadowBlur = 14;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 0; x <= 512; x += 6) {
    const y = 128 - (x / 512) * 60 + Math.sin(x * 0.045) * 18;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffb578';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('AI PIPELINE  •  <30s RESPONSE', 22, 34);
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('ONLINE  24/7  •  4/4 ENGINES ACTIVE', 22, 170);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSoftShadowDisc(radius = 2.8, opacity = 0.5) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  g.addColorStop(0, `rgba(0,0,0,${opacity})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}

/**
 * 1. FORGE STACK AI — Photoreal Brushed-Titanium AI Compute Monolith & Machined Turbine
 * (Mac Studio / high-end CNC industrial sculpture — zero boxy toy geometry!)
 */
export function mountAgency3D(canvas) {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  scene.environment = buildStudioEnv(renderer, 'dark');

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(1.2, 1.35, 9.4);

  const state = { tx: 0, ty: 0, mx: 0, my: 0 };
  attachResizeAndMouse(canvas, renderer, camera, state);

  const key = new THREE.DirectionalLight(0xfff1e0, 2.2);
  key.position.set(5, 7, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff7b2e, 2.4);
  rim.position.set(-6, 3, -4);
  scene.add(rim);
  const cool = new THREE.PointLight(0x4ea8de, 10, 18);
  cool.position.set(4, -1, 3);
  scene.add(cool);

  const metalTex = makeBrushedMetalTexture('#282d38', '#42495a');
  const chassisMat = new THREE.MeshPhysicalMaterial({
    map: metalTex,
    color: 0x3b4152,
    metalness: 0.92,
    roughness: 0.28,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
  });
  const copperMat = new THREE.MeshPhysicalMaterial({
    color: 0xf46d25,
    metalness: 0.88,
    roughness: 0.22,
    emissive: 0x7c2000,
    emissiveIntensity: 0.45,
    clearcoat: 0.9,
  });
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xdce3ee,
    metalness: 1.0,
    roughness: 0.14,
  });

  const root = new THREE.Group();
  root.position.set(0, -0.1, 0);
  scene.add(root);

  // Soft studio contact shadow underneath
  const shadow = makeSoftShadowDisc(3.2, 0.72);
  shadow.position.y = -2.02;
  root.add(shadow);

  // Smooth chamfered vertical chassis (Mac Pro / luxury CNC monolith)
  const monShape = roundedRectShape(2.9, 3.25, 0.42);
  const monGeo = new THREE.ExtrudeGeometry(monShape, {
    depth: 1.6,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 8,
  });
  monGeo.center();
  const monolith = new THREE.Mesh(monGeo, chassisMat);
  root.add(monolith);

  // 4 precision recessed cooling channel rings separating the 4 AI floors
  const floorLedColors = [0xff6b2b, 0xffaa44, 0x38bdf8, 0x34d399];
  for (let i = 0; i < 4; i++) {
    const y = -1.1 + i * 0.73;
    const collarGeo = new THREE.ExtrudeGeometry(roundedRectShape(3.16, 0.06, 0.36), {
      depth: 1.88,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    collarGeo.center();
    const collar = new THREE.Mesh(collarGeo, chromeMat);
    collar.position.y = y - 0.3;
    collar.rotation.x = 0;
    root.add(collar);

    const ledGeo = new THREE.BoxGeometry(2.55, 0.032, 0.05);
    const led = new THREE.Mesh(ledGeo, new THREE.MeshBasicMaterial({ color: floorLedColors[i] }));
    led.position.set(0, y - 0.24, 0.96);
    root.add(led);
  }

  // Front smoked sapphire glass visor with glowing live telemetry graph!
  const screenTex = makeTelemetryScreenTexture();
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.42, 0.9),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screenMesh.position.set(0, 0.88, 0.97);
  root.add(screenMesh);

  const glassVisor = new THREE.Mesh(
    new THREE.PlaneGeometry(2.52, 0.98),
    new THREE.MeshPhysicalMaterial({
      color: 0x0b111c,
      metalness: 0.1,
      roughness: 0.05,
      transmission: 0.45,
      transparent: true,
      opacity: 0.4,
      clearcoat: 1.0,
    })
  );
  glassVisor.position.set(0, 0.88, 0.985);
  root.add(glassVisor);

  // Machined curved airfoil turbine rotor housed inside chamfered aluminum shroud!
  const shroud = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.11, 24, 64),
    chromeMat
  );
  shroud.position.set(0, -0.45, 0.95);
  root.add(shroud);

  const innerBack = new THREE.Mesh(
    new THREE.CircleGeometry(0.92, 48),
    new THREE.MeshStandardMaterial({ color: 0x10131c, roughness: 0.4, metalness: 0.6 })
  );
  innerBack.position.set(0, -0.45, 0.93);
  root.add(innerBack);

  const turbine = new THREE.Group();
  turbine.position.set(0, -0.45, 1.0);
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.18, -0.05);
  bladeShape.quadraticCurveTo(0.55, -0.18, 0.84, 0.02);
  bladeShape.quadraticCurveTo(0.58, 0.08, 0.18, 0.08);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 3 });
  for (let b = 0; b < 12; b++) {
    const blade = new THREE.Mesh(bladeGeo, copperMat);
    blade.rotation.z = (b / 12) * Math.PI * 2;
    blade.rotation.x = 0.25;
    turbine.add(blade);
  }
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.16, 32),
    chromeMat
  );
  hub.rotation.x = Math.PI / 2;
  turbine.add(hub);
  const hubCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.19, 24),
    new THREE.MeshBasicMaterial({ color: 0xff8c42 })
  );
  hubCore.rotation.x = Math.PI / 2;
  turbine.add(hubCore);
  root.add(turbine);

  // Flowing fiber-optic data conduits around the monolith (CatmullRomCurve3!)
  const makeFiberArc = (pts, color) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 64, 0.026, 10, false),
      new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.9, roughness: 0.15, metalness: 0.2 })
    );
    root.add(tube);
    const pulse = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    root.add(pulse);
    return { curve, pulse };
  };

  const fibers = [
    makeFiberArc([[-2.2, -1.2, 0.8], [-2.5, 0.3, -0.4], [-1.3, 1.9, -0.9], [0.6, 2.05, 0.2], [2.1, 1.1, 0.7]], 0xff7b2e),
    makeFiberArc([[2.2, -1.1, -0.6], [2.4, 0.4, 0.7], [1.1, -1.75, 1.2], [-1.3, -1.5, 1.1], [-2.2, 0.0, 0.5]], 0x38bdf8),
  ];

  // Precision side copper heat-sink fins
  for (const side of [-1, 1]) {
    for (let f = 0; f < 10; f++) {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.045, 1.15),
        f % 3 === 0 ? copperMat : chromeMat
      );
      fin.position.set(side * 1.62, -1.1 + f * 0.24, 0);
      root.add(fin);
    }
  }

  // Polished circular base plinth
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(2.0, 2.18, 0.14, 64),
    new THREE.MeshPhysicalMaterial({ color: 0x161a24, metalness: 0.9, roughness: 0.16, clearcoat: 0.8 })
  );
  base.position.y = -1.94;
  root.add(base);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    state.mx += (state.tx - state.mx) * 0.05;
    state.my += (state.ty - state.my) * 0.05;

    turbine.rotation.z = -t * 1.15;
    root.rotation.y = -0.32 + state.mx * 0.34 + Math.sin(t * 0.35) * 0.12;
    root.rotation.x = 0.08 + state.my * 0.1;
    root.position.y = -0.1 + Math.sin(t * 0.9) * 0.05;

    fibers.forEach((f, idx) => {
      const u = (t * (0.28 + idx * 0.08)) % 1;
      f.pulse.position.copy(f.curve.getPointAt(u));
    });

    camera.lookAt(0, -0.05, 0);
    renderer.render(scene, camera);
  }
  animate();
}

/**
 * 2. AURA DENTAL & SKIN — Photoreal Optical Glass Droplet & Pearl Aesthetic Sculpture
 * (Swiss medical / luxury skincare glass aesthetics!)
 */
export function mountClinic3D(canvas) {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  scene.environment = buildStudioEnv(renderer, 'light');

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  camera.position.set(0, 0.35, 6.2);

  const state = { tx: 0, ty: 0, mx: 0, my: 0 };
  attachResizeAndMouse(canvas, renderer, camera, state);

  const l1 = new THREE.DirectionalLight(0xffffff, 2.2);
  l1.position.set(5, 6, 5);
  scene.add(l1);
  const l2 = new THREE.PointLight(0x14b8a6, 12, 16);
  l2.position.set(-4, -1, 4);
  scene.add(l2);

  const group = new THREE.Group();
  scene.add(group);

  // Sculpted Lathe ceramic-pearl tear / radiant drop vessel
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    const angle = t * Math.PI;
    const r = Math.sin(angle) * (1.05 - t * 0.32);
    const y = (t - 0.45) * 2.5;
    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  const pearlDrop = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.85,
      iridescenceIOR: 1.38,
    })
  );
  group.add(pearlDrop);

  // Refractive optical sea-glass halo rings
  const glassRingMat = new THREE.MeshPhysicalMaterial({
    color: 0x2dd4bf,
    roughness: 0.06,
    metalness: 0.0,
    transmission: 0.78,
    thickness: 0.9,
    ior: 1.48,
    clearcoat: 1.0,
  });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.14, 32, 96), glassRingMat);
  ring1.rotation.x = Math.PI / 2.6;
  group.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.045, 24, 96),
    new THREE.MeshPhysicalMaterial({ color: 0x0f766e, metalness: 0.88, roughness: 0.18 })
  );
  ring2.rotation.y = Math.PI / 3;
  ring2.rotation.x = 0.35;
  group.add(ring2);

  // Floating precision glossy pearls
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6fffc,
    roughness: 0.05,
    metalness: 0.05,
    clearcoat: 1.0,
    iridescence: 0.9,
  });
  const orbs = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.14 + (i % 2) * 0.06, 32, 32), orbMat);
    const a = (i / 8) * Math.PI * 2;
    group.add(m);
    orbs.push({ m, a, r: 2.0 + (i % 3) * 0.25, y: Math.sin(a * 2) * 0.7 });
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    state.mx += (state.tx - state.mx) * 0.05;
    state.my += (state.ty - state.my) * 0.05;

    group.rotation.y = t * 0.24 + state.mx * 0.35;
    group.rotation.x = state.my * 0.16;
    ring1.rotation.z = t * 0.3;
    ring2.rotation.z = -t * 0.22;
    orbs.forEach((o, i) => {
      o.m.position.set(
        Math.cos(o.a + t * 0.35) * o.r,
        o.y + Math.sin(t * 1.4 + i) * 0.14,
        Math.sin(o.a + t * 0.35) * 1.35
      );
    });
    renderer.render(scene, camera);
  }
  animate();
}

/**
 * 3. VERA ESTATES LUXURY — Photoreal Twisting Architectural Glass & Brass Skyscraper
 * (Dubai Cayan Tower / Zaha Hadid organic curvilinear architecture — zero boxes!)
 */
export function mountRealEstate3D(canvas) {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  scene.environment = buildStudioEnv(renderer, 'gold');

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0.6, 2.5, 13.6);

  const state = { tx: 0, ty: 0, mx: 0, my: 0 };
  attachResizeAndMouse(canvas, renderer, camera, state);

  const sun = new THREE.DirectionalLight(0xffe6b3, 2.6);
  sun.position.set(7, 10, 6);
  scene.add(sun);
  const cool = new THREE.DirectionalLight(0x5288b5, 1.4);
  cool.position.set(-7, 4, -4);
  scene.add(cool);

  const group = new THREE.Group();
  group.position.y = -2.2;
  scene.add(group);

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdcb46a,
    metalness: 0.94,
    roughness: 0.2,
    clearcoat: 0.6,
  });
  const glassTex = makeGlassFacadeTexture();
  const towerGlassMat = new THREE.MeshPhysicalMaterial({
    map: glassTex.map,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: glassTex.emissiveMap,
    emissiveIntensity: 0.85,
    metalness: 0.82,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const marbleMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a1c22,
    metalness: 0.35,
    roughness: 0.18,
    clearcoat: 0.9,
  });

  // Circular marble architectural plinth + illuminated brass edge
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.65, 0.22, 64), marbleMat);
  group.add(plinth);
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.035, 16, 80), brassMat);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = 0.11;
  group.add(plinthTrim);

  // Curved podium landscaping terraces
  for (let p = 0; p < 3; p++) {
    const pod = new THREE.Mesh(
      new THREE.CylinderGeometry(2.55 - p * 0.38, 2.68 - p * 0.38, 0.22, 48),
      p === 0 ? marbleMat : brassMat
    );
    pod.position.y = 0.22 + p * 0.18;
    group.add(pod);
  }

  // Flagship TWISTING curved glass skyscraper (32 smooth rounded floorplates rotating smoothly!)
  const floors = 32;
  const floorGeo = new THREE.ExtrudeGeometry(roundedRectShape(1.55, 1.02, 0.32), {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  floorGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < floors; i++) {
    const t = i / floors;
    const scale = 1.0 - t * 0.28;
    const slab = new THREE.Mesh(floorGeo, i % 4 === 0 || i === floors - 1 ? brassMat : towerGlassMat);
    slab.position.y = 0.72 + i * 0.155;
    slab.scale.set(scale, 1, scale);
    slab.rotation.y = t * Math.PI * 0.42; // Iconic 75° architectural twist!
    group.add(slab);
  }

  // Twin curved flanking glass tower (sleek oval profile!)
  const sideGeo = new THREE.CylinderGeometry(0.55, 0.78, 3.6, 40, 1);
  const sideTower = new THREE.Mesh(sideGeo, towerGlassMat);
  sideTower.position.set(1.55, 2.2, -0.75);
  sideTower.scale.set(1, 1, 0.78);
  group.add(sideTower);
  const sideCap = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.56, 0.12, 40), brassMat);
  sideCap.position.set(1.55, 4.02, -0.75);
  sideCap.scale.set(1, 1, 0.78);
  group.add(sideCap);

  // Subtle crown spire + rooftop warm beacon
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.08, 1.15, 16), brassMat);
  spire.position.set(0, 6.22, 0);
  group.add(spire);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffdf8e }));
  beacon.position.set(0, 6.82, 0);
  group.add(beacon);

  const shadow = makeSoftShadowDisc(3.8, 0.6);
  shadow.position.y = -0.12;
  group.add(shadow);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    state.mx += (state.tx - state.mx) * 0.04;
    state.my += (state.ty - state.my) * 0.04;
    group.rotation.y = t * 0.18 + state.mx * 0.45;
    camera.position.y = 2.5 + state.my * 0.55;
    camera.lookAt(0, 0.9, 0);
    renderer.render(scene, camera);
  }
  animate();
}

/**
 * 4. APEX SCHOLARS EDTECH — Photoreal Swiss Brass & Sapphire Glass Astrolabe / Orrery
 */
export function mountEdTech3D(canvas) {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  scene.environment = buildStudioEnv(renderer, 'gold');

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
  camera.position.set(0, 0.25, 6.8);

  const state = { tx: 0, ty: 0, mx: 0, my: 0 };
  attachResizeAndMouse(canvas, renderer, camera, state);

  const l1 = new THREE.DirectionalLight(0xfff1d6, 2.5);
  l1.position.set(5, 6, 5);
  scene.add(l1);
  const l2 = new THREE.PointLight(0x38bdf8, 12, 18);
  l2.position.set(-4, -2, 4);
  scene.add(l2);

  const dialTex = makeEngravedDialTexture();
  const brassMat = new THREE.MeshPhysicalMaterial({
    map: dialTex,
    color: 0xe6b65e,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.65,
  });
  const cobaltMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    metalness: 0.85,
    roughness: 0.18,
    clearcoat: 1.0,
  });
  const sapphireGlass = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.04,
    metalness: 0.0,
    transmission: 0.84,
    thickness: 1.2,
    ior: 1.54,
    clearcoat: 1.0,
  });

  const group = new THREE.Group();
  scene.add(group);

  // Refractive sapphire lens core + luminous amber nucleus
  const outerGlass = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 48), sapphireGlass);
  group.add(outerGlass);
  const innerSun = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffb833 })
  );
  group.add(innerSun);

  const rings = [];
  const specs = [
    { r: 1.48, tube: 0.06, mat: brassMat, rx: 0.5, ry: 0.2, spd: 0.45 },
    { r: 1.88, tube: 0.055, mat: cobaltMat, rx: -0.7, ry: 0.5, spd: -0.32 },
    { r: 2.24, tube: 0.07, mat: brassMat, rx: 1.05, ry: -0.3, spd: 0.22 },
  ];
  specs.forEach((s) => {
    const og = new THREE.Group();
    const torus = new THREE.Mesh(new THREE.TorusGeometry(s.r, s.tube, 24, 80), s.mat);
    og.add(torus);
    const jewel = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 24, 24),
      s.mat === brassMat ? cobaltMat : brassMat
    );
    jewel.position.x = s.r;
    og.add(jewel);
    og.rotation.set(s.rx, s.ry, 0);
    group.add(og);
    rings.push({ og, spd: s.spd });
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    state.mx += (state.tx - state.mx) * 0.05;
    state.my += (state.ty - state.my) * 0.05;

    group.rotation.y = t * 0.16 + state.mx * 0.4;
    group.rotation.x = state.my * 0.2;
    rings.forEach((r) => {
      r.og.rotation.z = t * r.spd;
    });
    renderer.render(scene, camera);
  }
  animate();
}

/**
 * 5. PROPOSAL DECK COVER — Photoreal Liquid-Copper Sculpted Ribbon Knot
 */
export function mountDeck3D(canvas) {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  scene.environment = buildStudioEnv(renderer, 'dark');

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 0, 9.6);
  const state = { tx: 0, ty: 0, mx: 0, my: 0 };
  attachResizeAndMouse(canvas, renderer, camera, state);

  const l1 = new THREE.DirectionalLight(0xffe1bf, 2.4);
  l1.position.set(5, 6, 6);
  scene.add(l1);

  const sculpture = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.38, 0.28, 160, 28, 2, 3),
    new THREE.MeshPhysicalMaterial({
      color: 0xff7b2e,
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    })
  );
  scene.add(sculpture);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    sculpture.rotation.y = t * 0.24;
    sculpture.rotation.x = Math.sin(t * 0.35) * 0.25 + 0.15;
    renderer.render(scene, camera);
  }
  animate();
}
