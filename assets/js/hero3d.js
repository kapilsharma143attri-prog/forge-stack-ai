import * as THREE from '../vendor/three/three.module.js';

function createRenderer(canvas, alpha = true) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  return renderer;
}

function attachResizeAndMouse(canvas, renderer, camera, state) {
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width || canvas.clientWidth || window.innerWidth));
    const h = Math.max(180, Math.round(rect.height || canvas.clientHeight || window.innerHeight));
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

function makeStarParticles(count, spread, color, size = 0.06, opacity = 0.7) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * spread;
    pos[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.75;
    pos[i * 3 + 2] = (Math.random() - 0.5) * spread;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity, depthWrite: false });
  return new THREE.Points(geo, mat);
}

/** 1. FORGE STACK AI — 4-Floor Illuminated 3D Agency Tower + Spinning Sunburst Rotor */
export function mountAgency3D(canvas) {
  const renderer = createRenderer(canvas, true);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0.3, 1.3, 11.4);

  const state = { tx: 0, ty: 0, mx: 0, my: 0 };
  attachResizeAndMouse(canvas, renderer, camera, state);

  scene.add(new THREE.AmbientLight(0xffd2b8, 0.65));
  const key = new THREE.DirectionalLight(0xff8c42, 2.6);
  key.position.set(6, 8, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x38bdf8, 1.15);
  rim.position.set(-7, 3, -5);
  scene.add(rim);
  const orangeGlow = new THREE.PointLight(0xff6b2b, 14, 18);
  orangeGlow.position.set(-2.4, 1.2, 2.8);
  scene.add(orangeGlow);

  const root = new THREE.Group();
  root.position.set(0.15, 0.12, 0);
  scene.add(root);

  // 4 stacked metallic/glass agency tower floors
  const floorColors = [0xff6b2b, 0xff9f43, 0x38bdf8, 0x34d399];
  const floorMeshes = [];
  for (let i = 0; i < 4; i++) {
    const fg = new THREE.Group();
    const y = -1.65 + i * 1.12;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.86, 2.2),
      new THREE.MeshStandardMaterial({
        color: 0x222634,
        metalness: 0.72,
        roughness: 0.28,
      })
    );
    fg.add(body);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(3.32, 0.09, 2.32),
      new THREE.MeshBasicMaterial({ color: floorColors[i] })
    );
    trim.position.y = 0.43;
    fg.add(trim);

    // Front glowing window strip
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.34, 0.08),
      new THREE.MeshBasicMaterial({ color: i === 0 ? 0xff9f43 : 0xffe4b8, transparent: true, opacity: 0.86 })
    );
    win.position.set(-0.25, 0.02, 1.1);
    fg.add(win);

    // Right physical red I/O switch block!
    const sw = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.56, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0xff2942, emissiveIntensity: 0.9, roughness: 0.3 })
    );
    sw.position.set(1.16, 0.0, 1.12);
    fg.add(sw);

    // Left power plug connector
    const plug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 0.45, 16),
      new THREE.MeshStandardMaterial({ color: 0xff6b2b, emissive: 0xff5a1a, emissiveIntensity: 0.7, metalness: 0.5 })
    );
    plug.rotation.z = Math.PI / 2;
    plug.position.set(-1.75, 0, 0.1);
    fg.add(plug);

    fg.position.y = y;
    root.add(fg);
    floorMeshes.push(fg);
  }

  // Spinning Orange Sunburst AI Rotor on top-left corner (inspired by the agency tower!)
  const rotor = new THREE.Group();
  rotor.position.set(-2.05, 1.72, 0.25);
  const spokeMat = new THREE.MeshStandardMaterial({
    color: 0xff7b2e,
    emissive: 0xff5212,
    emissiveIntensity: 0.9,
    roughness: 0.25,
    metalness: 0.4,
  });
  for (let s = 0; s < 12; s++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.65, 0.26), spokeMat);
    spoke.rotation.z = (s / 12) * Math.PI * 2;
    rotor.add(spoke);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.32, 18), spokeMat);
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);
  root.add(rotor);

  // Orbiting neon energy rings & satellite nodes
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(3.45, 0.03, 10, 64),
    new THREE.MeshBasicMaterial({ color: 0xff8c42, transparent: true, opacity: 0.45 })
  );
  ring1.rotation.x = Math.PI / 2.4;
  ring1.rotation.y = 0.3;
  root.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.95, 0.024, 10, 64),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.3 })
  );
  ring2.rotation.x = Math.PI / 2.1;
  ring2.rotation.y = -0.45;
  root.add(ring2);

  const stars = makeStarParticles(160, 14, 0xffb370, 0.065, 0.65);
  scene.add(stars);

  // Reflective dark plinth underneath
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.9, 0.16, 40),
    new THREE.MeshStandardMaterial({ color: 0x161922, metalness: 0.85, roughness: 0.2 })
  );
  plinth.position.y = -2.35;
  root.add(plinth);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    state.mx += (state.tx - state.mx) * 0.05;
    state.my += (state.ty - state.my) * 0.05;

    rotor.rotation.z = -t * 0.85;
    ring1.rotation.z = t * 0.35;
    ring2.rotation.z = -t * 0.25;
    root.rotation.y = -0.36 + state.mx * 0.32 + Math.sin(t * 0.4) * 0.14;
    root.rotation.x = 0.08 + state.my * 0.12;
    root.position.y = 0.12 + Math.sin(t * 1.1) * 0.08;
    stars.rotation.y = t * 0.04;

    floorMeshes.forEach((fm, idx) => {
      fm.position.z = Math.sin(t * 1.6 + idx * 0.9) * 0.05;
    });

    renderer.render(scene, camera);
  }
  animate();
}

/** 2. AURA DENTAL & SKIN — Serene Iridescent 3D Wellness Core & Orbit Rings */
export function mountClinic3D(canvas) {
  const renderer = createRenderer(canvas, true);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
  camera.position.set(0, 0.2, 6.2);

  const state = { tx: 0, ty: 0, mx: 0, my: 0 };
  attachResizeAndMouse(canvas, renderer, camera, state);

  scene.add(new THREE.AmbientLight(0xdffcf8, 1.0));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 6, 5);
  scene.add(key);
  const tealRim = new THREE.PointLight(0x0d9488, 12, 16);
  tealRim.position.set(-4, -2, 3);
  scene.add(tealRim);

  const group = new THREE.Group();
  scene.add(group);

  // Smooth crystalline precision knot representing medical harmony & radiance
  const core = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.15, 0.34, 120, 20),
    new THREE.MeshPhysicalMaterial({
      color: 0x14b8a6,
      metalness: 0.18,
      roughness: 0.16,
      transmission: 0.35,
      transparent: true,
      opacity: 0.92,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );
  group.add(core);

  const ringA = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.04, 12, 64),
    new THREE.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x0d9488, emissiveIntensity: 0.55 })
  );
  ringA.rotation.x = Math.PI / 2.6;
  group.add(ringA);

  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(2.45, 0.025, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0x0d9488, transparent: true, opacity: 0.4 })
  );
  ringB.rotation.y = Math.PI / 3;
  group.add(ringB);

  // Floating pearl bokeh spheres
  const pearls = [];
  const pMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15, metalness: 0.1 });
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.09 + (i % 3) * 0.04, 16, 16), pMat);
    const a = (i / 12) * Math.PI * 2;
    m.position.set(Math.cos(a) * 2.35, (Math.random() - 0.5) * 2.1, Math.sin(a) * 1.4);
    group.add(m);
    pearls.push({ m, a, r: 2.1 + (i % 3) * 0.35, y: m.position.y });
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    state.mx += (state.tx - state.mx) * 0.05;
    state.my += (state.ty - state.my) * 0.05;

    core.rotation.y = t * 0.35 + state.mx * 0.4;
    core.rotation.x = t * 0.18 + state.my * 0.25;
    ringA.rotation.z = t * 0.4;
    ringB.rotation.x = -t * 0.25;
    pearls.forEach((p, idx) => {
      p.m.position.x = Math.cos(p.a + t * 0.32) * p.r;
      p.m.position.z = Math.sin(p.a + t * 0.32) * 1.4;
      p.m.position.y = p.y + Math.sin(t * 1.4 + idx) * 0.16;
    });
    renderer.render(scene, camera);
  }
  animate();
}

/** 3. VERA ESTATES LUXURY — Architectural Gold & Glass 3D Skyline */
export function mountRealEstate3D(canvas) {
  const renderer = createRenderer(canvas, true);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 3.3, 11.6);

  const state = { tx: 0, ty: 0, mx: 0, my: 0 };
  attachResizeAndMouse(canvas, renderer, camera, state);

  scene.add(new THREE.AmbientLight(0xf6ead6, 0.55));
  const goldLight = new THREE.DirectionalLight(0xf5d491, 2.5);
  goldLight.position.set(6, 10, 6);
  scene.add(goldLight);
  const coolRim = new THREE.DirectionalLight(0x3a6a8c, 0.9);
  coolRim.position.set(-7, 4, -5);
  scene.add(coolRim);

  const group = new THREE.Group();
  group.position.y = -1.6;
  scene.add(group);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(3.4, 3.6, 0.18, 48),
    new THREE.MeshStandardMaterial({ color: 0x16161b, metalness: 0.85, roughness: 0.18 })
  );
  group.add(plinth);
  const plinthRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.45, 0.035, 10, 64),
    new THREE.MeshBasicMaterial({ color: 0xd4af6a })
  );
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = 0.09;
  group.add(plinthRing);

  const towerSpecs = [
    { x: 0, z: 0, w: 1.15, d: 1.15, h: 4.5, col: 0x1c202a },
    { x: -1.35, z: 0.45, w: 0.85, d: 0.95, h: 3.1, col: 0x20212b },
    { x: 1.32, z: -0.35, w: 0.92, d: 0.88, h: 3.65, col: 0x191d28 },
    { x: -0.82, z: -1.15, w: 0.78, d: 0.78, h: 2.5, col: 0x23222b },
    { x: 0.85, z: 1.15, w: 0.75, d: 0.75, h: 2.15, col: 0x1e1f29 },
  ];
  const goldMat = new THREE.MeshBasicMaterial({ color: 0xd4af6a });

  for (const s of towerSpecs) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(s.w, s.h, s.d),
      new THREE.MeshStandardMaterial({ color: s.col, metalness: 0.82, roughness: 0.22 })
    );
    m.position.set(s.x, s.h / 2 + 0.09, s.z);
    group.add(m);

    // Crown golden trim & warm luxury horizontal window bands
    for (let y = 0.65; y < s.h; y += 0.62) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.03, 0.045, s.d + 0.03), goldMat);
      band.position.set(s.x, y + 0.09, s.z);
      group.add(band);
    }
    const crown = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.06, 0.08, s.d + 0.06), goldMat);
    crown.position.set(s.x, s.h + 0.12, s.z);
    group.add(crown);
  }

  // Spire on flagship tower
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.07, 1.35, 8), goldMat);
  spire.position.set(0, 5.3, 0);
  group.add(spire);

  const dust = makeStarParticles(120, 10, 0xd4af6a, 0.055, 0.55);
  scene.add(dust);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    state.mx += (state.tx - state.mx) * 0.04;
    state.my += (state.ty - state.my) * 0.04;
    group.rotation.y = t * 0.22 + state.mx * 0.45;
    camera.position.y = 3.3 + state.my * 0.7;
    camera.lookAt(0, 0.9, 0);
    dust.rotation.y = -t * 0.04;
    renderer.render(scene, camera);
  }
  animate();
}

/** 4. APEX SCHOLARS EDTECH — 3D Knowledge Constellation & Orbiting Pathways */
export function mountEdTech3D(canvas) {
  const renderer = createRenderer(canvas, true);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 80);
  camera.position.set(0, 0, 7.2);

  const state = { tx: 0, ty: 0, mx: 0, my: 0 };
  attachResizeAndMouse(canvas, renderer, camera, state);

  scene.add(new THREE.AmbientLight(0x9bd6ff, 0.8));
  const l1 = new THREE.PointLight(0xf59e0b, 14, 18);
  l1.position.set(4, 3, 4);
  scene.add(l1);
  const l2 = new THREE.PointLight(0x38bdf8, 12, 18);
  l2.position.set(-4, -3, 3);
  scene.add(l2);

  const group = new THREE.Group();
  scene.add(group);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.1, 1),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7,
      wireframe: true,
    })
  );
  group.add(core);

  const innerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.58, 0),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.8, metalness: 0.6, roughness: 0.2 })
  );
  group.add(innerCore);

  const orbits = [];
  const colors = [0x38bdf8, 0xf59e0b, 0x60a5fa];
  for (let i = 0; i < 3; i++) {
    const og = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.1 + i * 0.28, 0.032, 10, 64),
      new THREE.MeshBasicMaterial({ color: colors[i], transparent: true, opacity: 0.7 })
    );
    og.add(ring);
    const sat = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 14, 14),
      new THREE.MeshBasicMaterial({ color: colors[(i + 1) % 3] })
    );
    sat.position.x = 2.1 + i * 0.28;
    og.add(sat);
    og.rotation.x = 0.6 + i * 0.7;
    og.rotation.y = i * 0.9;
    group.add(og);
    orbits.push(og);
  }

  const stars = makeStarParticles(150, 14, 0x7dd3fc, 0.06, 0.65);
  scene.add(stars);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    state.mx += (state.tx - state.mx) * 0.05;
    state.my += (state.ty - state.my) * 0.05;
    core.rotation.y = t * 0.28 + state.mx * 0.35;
    core.rotation.x = t * 0.16 + state.my * 0.25;
    innerCore.rotation.y = -t * 0.6;
    orbits.forEach((o, i) => {
      o.rotation.z = t * (0.45 + i * 0.15);
    });
    stars.rotation.y = t * 0.035;
    renderer.render(scene, camera);
  }
  animate();
}

/** 5. PROPOSAL DECK COVER — Minimalist Floating Wireframe Prism */
export function mountDeck3D(canvas) {
  const renderer = createRenderer(canvas, true);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 0, 6.2);
  const state = { tx: 0, ty: 0, mx: 0, my: 0 };
  attachResizeAndMouse(canvas, renderer, camera, state);

  const mesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.85, 1),
    new THREE.MeshBasicMaterial({ color: 0xff6b2b, wireframe: true, transparent: true, opacity: 0.34 })
  );
  scene.add(mesh);

  const stars = makeStarParticles(90, 12, 0xffa63d, 0.05, 0.5);
  scene.add(stars);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    mesh.rotation.y = t * 0.18;
    mesh.rotation.x = t * 0.1;
    stars.rotation.y = -t * 0.04;
    renderer.render(scene, camera);
  }
  animate();
}
