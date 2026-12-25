import * as THREE from '../assets/vendor/three/three.module.js';

/**
 * AURELIA RESIDENCES — Interactive 3D Fly-Through Architectural Tower Experience
 * Hover any floor -> golden architectural highlight + tooltip with name, size & price.
 * Click any floor -> cinematic camera fly-through straight into furnished 360° luxury interiors!
 */

const FLOORS = [
  { idx: 11, code: 'PH-1', name: 'Crown Sky Villa', size: '7,450 sq ft', beds: '5 BR', price: '$6.8M', status: 'AVAILABLE' },
  { idx: 10, code: '12A',  name: 'The Horizon Loft', size: '5,200 sq ft', beds: '4 BR', price: '$4.2M', status: 'AVAILABLE' },
  { idx: 9,  code: '11B',  name: 'The Sky Diwan',    size: '4,820 sq ft', beds: '4 BR', price: '$3.4M', status: 'AVAILABLE' },
  { idx: 8,  code: '10A',  name: 'Marina Sanctuary', size: '4,100 sq ft', beds: '3 BR', price: '$2.9M', status: 'RESERVED' },
  { idx: 7,  code: '09B',  name: 'Amber Suite',      size: '3,650 sq ft', beds: '3 BR', price: '$2.55M', status: 'AVAILABLE' },
  { idx: 6,  code: '08A',  name: 'Palm Pavilion',    size: '3,980 sq ft', beds: '3 BR', price: '$2.75M', status: 'AVAILABLE' },
  { idx: 5,  code: '07B',  name: 'Twilight Duplex',  size: '4,400 sq ft', beds: '4 BR', price: '$3.1M', status: 'AVAILABLE' },
  { idx: 4,  code: '06A',  name: 'Fairway Residence',size: '3,280 sq ft', beds: '3 BR', price: '$2.2M', status: 'RESERVED' },
  { idx: 3,  code: '05B',  name: 'Lagoon Terrace',   size: '3,120 sq ft', beds: '2 BR', price: '$1.95M', status: 'AVAILABLE' },
  { idx: 2,  code: '04A',  name: 'Garden Veranda',   size: '2,960 sq ft', beds: '2 BR', price: '$1.82M', status: 'AVAILABLE' },
  { idx: 1,  code: '03B',  name: 'Emerald Corner',   size: '2,740 sq ft', beds: '2 BR', price: '$1.65M', status: 'AVAILABLE' },
  { idx: 0,  code: '02A',  name: 'Podium Residence', size: '2,510 sq ft', beds: '2 BR', price: '$1.48M', status: 'AVAILABLE' },
];

// Camera sits cleanly INSIDE the wide open-plan residence facing the furniture + Dubai skyline!
const ROOM_PRESETS = {
  living:  { target: [0.0, 1.35, -3.5], dist: 6.8, yaw: 0.28, pitch: 0.14 },
  kitchen: { target: [-6.8, 1.35, -2.0], dist: 5.8, yaw: -0.45, pitch: 0.18 },
  master:  { target: [6.8, 1.25, -2.0], dist: 5.8, yaw: 0.45, pitch: 0.16 },
  terrace: { target: [0.0, 1.0, -9.8], dist: 6.8, yaw: 0.16, pitch: 0.18 },
};

const MOODS = [
  { name: 'Blue Hour', top: 0x091329, mid: 0x1e325c, hor: 0xd99b7c, sun: 0xffd19e, sunInt: 2.3, amb: 0.62, fog: 0x202b48 },
  { name: 'Midnight',  top: 0x02050d, mid: 0x0b132b, hor: 0x252042, sun: 0x9ec0ff, sunInt: 1.0, amb: 0.42, fog: 0x090f20 },
  { name: 'Golden',    top: 0x1e4d8c, mid: 0x7c9ec4, hor: 0xffd9ad, sun: 0xfff3d4, sunInt: 2.8, amb: 0.92, fog: 0xa69c9e },
];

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

function buildStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x1b2944);
  const panel = (col, inten, w, h, p) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(inten) })
    );
    m.position.set(...p);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  panel(0xffd39b, 3.0, 20, 8, [12, 7, 10]);
  panel(0x6db3f2, 2.4, 18, 10, [-12, 5, 4]);
  panel(0xffffff, 2.0, 16, 6, [0, 14, 0]);
  panel(0x3a2e45, 1.2, 18, 6, [0, -6, 6]);
  const tex = pmrem.fromScene(env, 0.04).texture;
  pmrem.dispose();
  return tex;
}

function makeMarbleTexture(dark = false) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = dark ? '#1a1d24' : '#eae2d6';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 48; i++) {
    ctx.strokeStyle = dark ? 'rgba(220,185,120,0.16)' : 'rgba(138,125,108,0.22)';
    ctx.lineWidth = 1 + Math.random() * 2.2;
    ctx.beginPath();
    let x = Math.random() * 512, y = 0;
    ctx.moveTo(x, y);
    while (y < 512) { x += (Math.random() - 0.5) * 44; y += 26; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeWoodSlatTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = '#755338'; ctx.fillRect(x, 0, 10, 256);
    ctx.fillStyle = '#21150e'; ctx.fillRect(x + 10, 0, 6, 256);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeWindowCurtainTex(lit = false) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = lit ? '#4f3a20' : '#112238';
  ctx.fillRect(0, 0, 512, 128);
  for (let x = 0; x < 512; x += 32) {
    const warm = lit || Math.random() > 0.35;
    ctx.fillStyle = warm ? (lit ? '#ffda9b' : '#b38850') : '#1c324e';
    ctx.globalAlpha = lit ? 0.92 : 0.45 + Math.random() * 0.45;
    ctx.fillRect(x + 3, 12, 26, 104);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#d4b06c'; ctx.fillRect(x, 0, 2, 128);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSkylineTowerTex() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#111b30';
  ctx.fillRect(0, 0, 256, 512);
  const em = document.createElement('canvas');
  em.width = 256; em.height = 512;
  const ectx = em.getContext('2d');
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, 256, 512);
  for (let r = 0; r < 32; r++) {
    for (let k = 0; k < 12; k++) {
      if (Math.random() > 0.48) {
        const col = Math.random() > 0.25 ? '#ffcf8a' : '#bfe8ff';
        ctx.fillStyle = col; ctx.fillRect(k * 21 + 4, r * 16 + 4, 13, 8);
        ectx.fillStyle = col; ectx.globalAlpha = 0.5 + Math.random() * 0.5;
        ectx.fillRect(k * 21 + 4, r * 16 + 4, 13, 8); ectx.globalAlpha = 1;
      }
    }
  }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const emissiveMap = new THREE.CanvasTexture(em); emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { map, emissiveMap };
}

function makePalmFrondTexture() {
  const c = document.createElement('canvas');
  c.width = 96; c.height = 192;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 96, 192);
  ctx.strokeStyle = '#2d5c3b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(48, 192); ctx.lineTo(48, 8); ctx.stroke();
  for (let y = 18; y < 185; y += 10) {
    const t = (y - 18) / 168;
    const sp = Math.sin(t * Math.PI) * 42 + 4;
    ctx.fillStyle = y % 20 === 0 ? '#1f6e49' : '#18573a';
    ctx.beginPath(); ctx.moveTo(48, y); ctx.quadraticCurveTo(48 + sp * 0.6, y - 8, 48 + sp, y + 6); ctx.lineTo(48, y + 5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(48, y); ctx.quadraticCurveTo(48 - sp * 0.6, y - 8, 48 - sp, y + 6); ctx.lineTo(48, y + 5); ctx.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSkyDome(uniforms) {
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `varying vec3 vPos; void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; uniform vec3 uSun;
      varying vec3 vPos;
      void main() {
        vec3 d = normalize(vPos);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHor, uMid, smoothstep(0.0, 0.24, h));
        col = mix(col, uTop, smoothstep(0.20, 0.78, h));
        float sd = max(dot(d, normalize(vec3(-0.6, 0.14, -0.8))), 0.0);
        col += uSun * pow(sd, 14.0) * 0.42;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(280, 32, 18), mat);
}

class AureliaTowerTour {
  constructor() {
    this.canvas = document.getElementById('tour-canvas');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.envTex = buildStudioEnv(this.renderer);

    this.extScene = new THREE.Scene();
    this.extScene.environment = this.envTex;
    this.extScene.fog = new THREE.FogExp2(MOODS[0].fog, 0.006);

    this.intScene = new THREE.Scene();
    this.intScene.environment = this.envTex;

    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.15, 500);
    this.mode = 'exterior';
    this.moodIdx = 0;
    this.activeFloor = FLOORS[2];
    this.hoveredFloor = null;
    this.floorMeshes = [];
    this.roomKey = 'living';

    this.orbitYaw = 0.62;
    this.orbitPitch = 0.18;
    this.orbitDist = 47;
    this.target = new THREE.Vector3(0, 12.6, 0);
    this.dragging = false;
    this.movedDist = 0;
    this.lastX = 0; this.lastY = 0;
    this.pointer = new THREE.Vector2(-9, -9);
    this.raycaster = new THREE.Raycaster();
    this.flyTimer = 0;
    this.flyStartPos = new THREE.Vector3();
    this.flyEndPos = new THREE.Vector3();
    this.flyTargetY = 12;

    this.skyUniforms = {
      uTop: { value: new THREE.Color(MOODS[0].top) },
      uMid: { value: new THREE.Color(MOODS[0].mid) },
      uHor: { value: new THREE.Color(MOODS[0].hor) },
      uSun: { value: new THREE.Color(MOODS[0].sun) },
    };
    this.skyTex = makeSkylineTowerTex();

    this._buildExterior();
    this._buildInterior();
    this._buildFloorRail();
    this._bindEvents();
    document.getElementById('btn-mood').textContent = MOODS[0].name;

    window.__TOUR__ = this;
    this.clock = new THREE.Clock();
    this._animate();
  }

  _buildExterior() {
    this.extScene.add(makeSkyDome(this.skyUniforms));
    this.extSun = new THREE.DirectionalLight(MOODS[0].sun, MOODS[0].sunInt);
    this.extSun.position.set(-28, 22, -26);
    this.extScene.add(this.extSun);
    this.extAmb = new THREE.AmbientLight(0xd9e6ff, MOODS[0].amb);
    this.extScene.add(this.extAmb);
    const warmRim = new THREE.DirectionalLight(0xffcb88, 1.35);
    warmRim.position.set(22, 16, 26);
    this.extScene.add(warmRim);

    const golf = new THREE.Mesh(
      new THREE.CylinderGeometry(180, 180, 0.5, 64),
      new THREE.MeshStandardMaterial({ color: 0x163829, roughness: 0.96 })
    );
    golf.position.y = -0.25;
    this.extScene.add(golf);

    const lagoon = new THREE.Mesh(
      new THREE.RingGeometry(11.5, 22.5, 64),
      new THREE.MeshPhysicalMaterial({ color: 0x0b4c5e, metalness: 0.35, roughness: 0.06, clearcoat: 1.0 })
    );
    lagoon.rotation.x = -Math.PI / 2;
    lagoon.position.y = 0.05;
    this.extScene.add(lagoon);

    // Sparkling illuminated skyline backdrop!
    const silMat = new THREE.MeshStandardMaterial({
      map: this.skyTex.map, emissive: new THREE.Color(0xffffff), emissiveMap: this.skyTex.emissiveMap,
      emissiveIntensity: 0.72, roughness: 0.3, metalness: 0.65,
    });
    const needleMat = new THREE.MeshStandardMaterial({ color: 0x1d2b48, metalness: 0.85, roughness: 0.25 });
    [
      [-38, -76, 3.5, 58, true],
      [-64, -60, 5.2, 34, false],
      [-16, -86, 4.4, 28, false],
      [26, -78, 5.8, 36, false],
      [50, -64, 4.8, 25, false],
      [-52, -88, 4.0, 22, false],
      [12, -92, 5.0, 21, false],
    ].forEach(([sx, sz, w, h, needle]) => {
      if (needle) {
        for (let t = 0; t < 6; t++) {
          const seg = new THREE.Mesh(new THREE.CylinderGeometry(w * (0.3 - t * 0.04), w * (0.4 - t * 0.042), h / 5.4, 6), needleMat);
          seg.position.set(sx, (t + 0.5) * (h / 6), sz);
          this.extScene.add(seg);
        }
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.32, 16, 8), needleMat);
        tip.position.set(sx, h + 6, sz);
        this.extScene.add(tip);
      } else {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), silMat);
        b.position.set(sx, h / 2, sz);
        this.extScene.add(b);
      }
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe0a3 }));
      dot.position.set(sx, needle ? h + 14 : h + 0.4, sz);
      this.extScene.add(dot);
    });

    // Marble podium + brass ring
    const marbleMat = new THREE.MeshPhysicalMaterial({ map: makeMarbleTexture(true), roughness: 0.2, metalness: 0.32, clearcoat: 0.85 });
    const brassMat = new THREE.MeshPhysicalMaterial({ color: 0xdfb872, metalness: 0.94, roughness: 0.2 });
    const podium = new THREE.Mesh(new THREE.CylinderGeometry(9.8, 10.6, 1.8, 64), marbleMat);
    podium.position.y = 0.9;
    this.extScene.add(podium);
    const podEdge = new THREE.Mesh(new THREE.TorusGeometry(9.8, 0.08, 12, 64), brassMat);
    podEdge.rotation.x = Math.PI / 2;
    podEdge.position.y = 1.8;
    this.extScene.add(podEdge);

    // 12 Interactive Cantilevered Curved Floors
    this.glassTex = makeWindowCurtainTex(false);
    this.glassLitTex = makeWindowCurtainTex(true);
    const glassGeo = new THREE.ExtrudeGeometry(roundedRectShape(9.4, 5.8, 1.35), { depth: 1.48, bevelEnabled: false });
    glassGeo.rotateX(Math.PI / 2);
    const slabGeo = new THREE.ExtrudeGeometry(roundedRectShape(10.5, 6.9, 1.6), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 });
    slabGeo.rotateX(Math.PI / 2);
    const edgeGeo = new THREE.ExtrudeGeometry(roundedRectShape(10.62, 7.02, 1.64), { depth: 0.07, bevelEnabled: false });
    edgeGeo.rotateX(Math.PI / 2);

    FLOORS.slice().reverse().forEach((info, i) => {
      const y = 2.0 + i * 1.72;
      const g = new THREE.Group();
      g.position.y = y;
      g.rotation.y = Math.sin(i * 0.42) * 0.14;
      g.scale.set(1.0 - (i / 12) * 0.12, 1, 1.0 - (i / 12) * 0.08);

      const glassMat = new THREE.MeshPhysicalMaterial({
        map: this.glassTex, emissive: new THREE.Color(0x3b2c1a), emissiveMap: this.glassLitTex,
        emissiveIntensity: 0.42, metalness: 0.72, roughness: 0.12, clearcoat: 1.0,
      });
      const glassMesh = new THREE.Mesh(glassGeo, glassMat);
      glassMesh.position.y = 1.48;
      glassMesh.userData.floor = info;
      glassMesh.userData.worldY = y + 0.75;
      g.add(glassMesh);

      const slab = new THREE.Mesh(slabGeo, new THREE.MeshPhysicalMaterial({ color: 0xe6ddd0, roughness: 0.28, metalness: 0.32 }));
      slab.position.y = 1.72;
      g.add(slab);

      const edgeMat = new THREE.MeshStandardMaterial({ color: 0xc8a464, emissive: 0xdfb872, emissiveIntensity: 0.18, metalness: 0.85, roughness: 0.22 });
      const edge = new THREE.Mesh(edgeGeo, edgeMat);
      edge.position.y = 1.72;
      g.add(edge);

      this.extScene.add(g);
      this.floorMeshes.push({ info, group: g, glassMesh, glassMat, edgeMat, worldY: y + 0.9 });
    });

    // Rooftop Sky Pool & Illuminated Crown Canopy
    const roofY = 2.0 + 12 * 1.72;
    const roofPool = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.2, 3.0), new THREE.MeshBasicMaterial({ color: 0x00d9e8 }));
    roofPool.position.set(0, roofY + 0.12, 0.4);
    this.extScene.add(roofPool);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.3, 6.2), brassMat);
    canopy.position.set(0, roofY + 2.3, -0.4);
    this.extScene.add(canopy);
    for (const px of [-4.2, 4.2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.3, 12), brassMat);
      col.position.set(px, roofY + 1.15, 2.2);
      this.extScene.add(col);
    }

    // Realistic Palm Trees with Drooping Fronds (NOT lollipop balls!)
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5d4635, roughness: 0.92 });
    const frondTex = makePalmFrondTexture();
    const frondMat = new THREE.MeshStandardMaterial({ map: frondTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.85 });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = 24.5 + (i % 2) * 3.5;
      const pg = new THREE.Group();
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.45, 2.6, 0.2),
        new THREE.Vector3(0.85, 5.2, 0.3)
      );
      pg.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.16, 6, false), trunkMat));
      const crown = new THREE.Group();
      crown.position.set(0.85, 5.25, 0.3);
      for (let f = 0; f < 7; f++) {
        const fg = new THREE.PlaneGeometry(1.4, 3.2, 1, 3);
        const fp = fg.attributes.position;
        for (let v = 0; v < fp.count; v++) {
          const t = (fp.getY(v) + 1.6) / 3.2;
          fp.setY(v, Math.sin(t * 2.15) * 0.9);
          fp.setZ(v, t * 2.9);
        }
        fg.computeVertexNormals();
        const fm = new THREE.Mesh(fg, frondMat);
        fm.rotation.y = (f / 7) * Math.PI * 2;
        crown.add(fm);
      }
      pg.add(crown);
      pg.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      this.extScene.add(pg);
    }
  }

  _buildInterior() {
    this.intScene.add(makeSkyDome(this.skyUniforms));

    const sun = new THREE.DirectionalLight(0xffe1b5, 2.0);
    sun.position.set(-10, 8, -14);
    this.intScene.add(sun);
    this.intScene.add(new THREE.AmbientLight(0xfff0dd, 0.92));
    [0, -6.8, 6.8].forEach((lx) => {
      const pt = new THREE.PointLight(0xffcf8a, 18, 22);
      pt.position.set(lx, 3.6, -2.5);
      this.intScene.add(pt);
    });

    const marbleFloorMat = new THREE.MeshPhysicalMaterial({ map: makeMarbleTexture(false), roughness: 0.16, metalness: 0.08, clearcoat: 0.85 });
    const darkMarbleMat = new THREE.MeshPhysicalMaterial({ map: makeMarbleTexture(true), roughness: 0.16, metalness: 0.25, clearcoat: 0.9 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1ece3, roughness: 0.85 });
    const woodMat = new THREE.MeshStandardMaterial({ map: makeWoodSlatTexture(), roughness: 0.58 });
    const brassMat = new THREE.MeshPhysicalMaterial({ color: 0xdcb46a, metalness: 0.94, roughness: 0.18 });
    const linenMat = new THREE.MeshStandardMaterial({ color: 0xf7f2eb, roughness: 0.92 });
    const taupeMat = new THREE.MeshStandardMaterial({ color: 0x9b8d7a, roughness: 0.86 });
    const glassBalMat = new THREE.MeshPhysicalMaterial({ color: 0xdbf4ff, roughness: 0.05, transparent: true, opacity: 0.24, clearcoat: 1.0 });

    // Wide open-plan marble floorplate (NO walls behind camera!)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(26, 0.24, 18), marbleFloorMat);
    floor.position.set(0, -0.12, -4.2);
    this.intScene.add(floor);

    // Subtle floating cove-lit canopy ceiling (only over interior half so sky terrace opens to sky!)
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(25, 0.2, 8.6), wallMat);
    ceil.position.set(0, 4.4, -2.2);
    this.intScene.add(ceil);
    const coveStrip = new THREE.Mesh(new THREE.BoxGeometry(22, 0.06, 0.18), new THREE.MeshBasicMaterial({ color: 0xffd594 }));
    coveStrip.position.set(0, 4.26, -6.2);
    this.intScene.add(coveStrip);

    // Slim panoramic glass mullions along -Z (facing illuminated skyline!)
    for (let mx = -11.5; mx <= 11.5; mx += 4.6) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.11, 4.4, 0.16), darkMarbleMat);
      m.position.set(mx, 2.2, -6.4);
      this.intScene.add(m);
    }

    // Sparkling illuminated skyline towers outside the panoramic terrace!
    const winMat = new THREE.MeshStandardMaterial({
      map: this.skyTex.map, emissive: new THREE.Color(0xffffff), emissiveMap: this.skyTex.emissiveMap,
      emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.65,
    });
    for (let i = 0; i < 16; i++) {
      const bw = 3.2 + (i % 3) * 1.4;
      const bh = 16 + ((i * 9) % 30);
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bw), winMat);
      b.position.set(-34 + i * 4.5, bh / 2 - 16, -42 - (i % 4) * 9);
      this.intScene.add(b);
    }

    // === ROOM 1: GRAND LIVING ROOM (x: 0, z: -3.2) ===
    const rug = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.04, 3.8), new THREE.MeshStandardMaterial({ color: 0xd9d0c3, roughness: 1.0 }));
    rug.position.set(0, 0.02, -3.2);
    this.intScene.add(rug);
    // Curved rounded L-sofa + accent cushions!
    const sofaShape = roundedRectShape(4.0, 1.05, 0.22);
    const sofaGeo = new THREE.ExtrudeGeometry(sofaShape, { depth: 0.44, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 4 });
    sofaGeo.rotateX(Math.PI / 2);
    const sofa = new THREE.Mesh(sofaGeo, linenMat);
    sofa.position.set(0, 0.48, -2.0);
    this.intScene.add(sofa);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.56, 0.24), linenMat);
    sofaBack.position.set(0, 0.66, -1.56);
    this.intScene.add(sofaBack);
    for (const px of [-1.25, -0.4, 0.45, 1.25]) {
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.16), px < 0 ? taupeMat : new THREE.MeshStandardMaterial({ color: 0xc29e70, roughness: 0.9 }));
      pillow.position.set(px, 0.68, -1.78);
      pillow.rotation.x = -0.22;
      this.intScene.add(pillow);
    }
    const chaise = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.46, 2.0), linenMat);
    chaise.position.set(-1.42, 0.25, -3.0);
    this.intScene.add(chaise);
    // Sculpted travertine coffee table + brass bowl centerpiece
    const tTop = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.12, 48), marbleFloorMat);
    tTop.position.set(0.35, 0.4, -3.4);
    this.intScene.add(tTop);
    const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.36, 32), taupeMat);
    tLeg.position.set(0.35, 0.18, -3.4);
    this.intScene.add(tLeg);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.12, 24), brassMat);
    bowl.position.set(0.35, 0.51, -3.4);
    this.intScene.add(bowl);
    // Double brass halo chandelier
    const ch1 = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.045, 16, 64), brassMat);
    ch1.rotation.x = Math.PI / 2; ch1.position.set(0, 3.25, -3.2);
    this.intScene.add(ch1);
    const ch2 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.035, 16, 48), brassMat);
    ch2.rotation.x = Math.PI / 2; ch2.position.set(0, 2.95, -3.2);
    this.intScene.add(ch2);

    // === ROOM 2: CHEF KITCHEN (x: -6.8, z: -2.5) ===
    const island = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.96, 1.4), darkMarbleMat);
    island.position.set(-6.8, 0.48, -2.5);
    this.intScene.add(island);
    const islandTop = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.1, 1.55), marbleFloorMat);
    islandTop.position.set(-6.8, 0.98, -2.5);
    this.intScene.add(islandTop);
    const backsplash = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.6, 0.35), woodMat);
    backsplash.position.set(-6.8, 1.8, -5.6);
    this.intScene.add(backsplash);
    const underLed = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: 0xffd594 }));
    underLed.position.set(-6.8, 2.25, -5.38);
    this.intScene.add(underLed);
    for (let s = 0; s < 3; s++) {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.72, 24), taupeMat);
      stool.position.set(-7.9 + s * 1.15, 0.36, -1.35);
      this.intScene.add(stool);
      const pendant = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffe6ba }));
      pendant.position.set(-7.9 + s * 1.15, 2.58, -2.5);
      this.intScene.add(pendant);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.8, 6), brassMat);
      cord.position.set(-7.9 + s * 1.15, 3.5, -2.5);
      this.intScene.add(cord);
    }

    // === ROOM 3: MASTER SUITE (x: +6.8, z: -2.5) ===
    const headWall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.8, 0.28), woodMat);
    headWall.position.set(6.8, 1.9, -5.5);
    this.intScene.add(headWall);
    const headPad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 0.22), taupeMat);
    headPad.position.set(6.8, 1.05, -5.25);
    this.intScene.add(headPad);
    const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.36, 2.6), taupeMat);
    bedBase.position.set(6.8, 0.18, -3.9);
    this.intScene.add(bedBase);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.34, 2.35), linenMat);
    mattress.position.set(6.8, 0.52, -3.95);
    this.intScene.add(mattress);
    for (const px of [-0.6, 0.6]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.22, 0.48), new THREE.MeshStandardMaterial({ color: 0xdccbb4, roughness: 0.9 }));
      pil.position.set(6.8 + px, 0.78, -4.7);
      this.intScene.add(pil);
    }
    for (const sx of [-1.85, 1.85]) {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.46, 0.52), darkMarbleMat);
      stand.position.set(6.8 + sx, 0.23, -4.85);
      this.intScene.add(stand);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffe4b8 }));
      lamp.position.set(6.8 + sx, 0.66, -4.85);
      this.intScene.add(lamp);
    }

    // === ROOM 4: SKY TERRACE & INFINITY POOL (z: -7 .. -12.6) ===
    const poolEdge = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.3, 3.6), darkMarbleMat);
    poolEdge.position.set(0, 0.14, -10.0);
    this.intScene.add(poolEdge);
    const poolWater = new THREE.Mesh(
      new THREE.BoxGeometry(10.0, 0.26, 2.95),
      new THREE.MeshPhysicalMaterial({ color: 0x0ea5a3, roughness: 0.04, metalness: 0.25, clearcoat: 1.0 })
    );
    poolWater.position.set(0, 0.22, -10.0);
    this.intScene.add(poolWater);
    const balustrade = new THREE.Mesh(new THREE.BoxGeometry(25.6, 1.05, 0.08), glassBalMat);
    balustrade.position.set(0, 0.54, -13.0);
    this.intScene.add(balustrade);
    const balTop = new THREE.Mesh(new THREE.BoxGeometry(25.6, 0.05, 0.14), brassMat);
    balTop.position.set(0, 1.08, -13.0);
    this.intScene.add(balTop);
    for (const lx of [-7.5, 7.5]) {
      const lounger = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.3, 2.3), linenMat);
      lounger.position.set(lx, 0.16, -9.6);
      this.intScene.add(lounger);
    }
  }

  _buildFloorRail() {
    const rail = document.getElementById('floor-rail');
    FLOORS.forEach((f) => {
      const btn = document.createElement('button');
      btn.className = 'floor-chip';
      btn.dataset.code = f.code;
      btn.innerHTML = `<strong>${f.code}</strong><span>${f.size.replace(' sq ft', '')}</span>`;
      btn.addEventListener('mouseenter', () => this._highlightFloor(f.code));
      btn.addEventListener('mouseleave', () => this._highlightFloor(null));
      btn.addEventListener('click', () => this.enterFloor(f));
      rail.appendChild(btn);
    });
  }

  _highlightFloor(code) {
    this.hoveredFloor = code ? this.floorMeshes.find((m) => m.info.code === code) : null;
    document.querySelectorAll('.floor-chip').forEach((c) => c.classList.toggle('hot', c.dataset.code === code));
  }

  enterFloor(info) {
    this.activeFloor = info;
    const found = this.floorMeshes.find((m) => m.info.code === info.code);
    this.flyTargetY = found ? found.worldY : 12;
    this.flyStartPos.copy(this.camera.position);
    this.flyEndPos.set(0, this.flyTargetY, 6.2);
    this.flyTimer = 0;
    this.mode = 'flying_in';
    document.getElementById('floor-tooltip').style.display = 'none';
    document.getElementById('floor-rail').classList.add('hidden');
    document.getElementById('exterior-hint').classList.add('hidden');
  }

  _completeEnterInterior() {
    this.mode = 'interior';
    document.getElementById('floor-tooltip').style.display = 'none';
    document.getElementById('floor-rail').classList.add('hidden');
    document.getElementById('exterior-hint').classList.add('hidden');
    document.getElementById('interior-hud').classList.add('active');
    document.getElementById('btn-back-tower').classList.remove('hidden');
    document.getElementById('btn-photo-view').classList.remove('hidden');
    document.getElementById('in-code').textContent = `FLOOR ${this.activeFloor.code} • SIGNATURE RESIDENCE`;
    document.getElementById('in-name').textContent = this.activeFloor.name;
    document.getElementById('in-specs').textContent = `${this.activeFloor.size} • ${this.activeFloor.beds} • ${this.activeFloor.price} • Drag to look 360°`;
    this.setRoom('living', null, true);
  }

  setRoom(key, btn, snap = false) {
    this.roomKey = key;
    const p = ROOM_PRESETS[key];
    if (!p) return;
    this.target.set(...p.target);
    this.orbitYaw = p.yaw;
    this.orbitPitch = p.pitch;
    this.orbitDist = p.dist;
    if (snap) {
      const cx = this.target.x + Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
      const cz = this.target.z + Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
      const cy = THREE.MathUtils.clamp(this.target.y + Math.sin(this.orbitPitch) * this.orbitDist, 1.0, 3.6);
      this.camera.position.set(cx, cy, cz);
      this.camera.lookAt(this.target);
    }
    document.querySelectorAll('.room-btn').forEach((b) => b.classList.toggle('active', b.dataset.room === key));
    if (btn) btn.classList.add('active');
  }

  exitToTower() {
    this.mode = 'exterior';
    this.target.set(0, 12.6, 0);
    this.orbitYaw = 0.62;
    this.orbitPitch = 0.18;
    this.orbitDist = 47;
    document.getElementById('interior-hud').classList.remove('active');
    document.getElementById('btn-back-tower').classList.add('hidden');
    document.getElementById('btn-photo-view').classList.add('hidden');
    document.getElementById('floor-rail').classList.remove('hidden');
    document.getElementById('exterior-hint').classList.remove('hidden');
  }

  cycleLighting() {
    this.moodIdx = (this.moodIdx + 1) % MOODS.length;
    const m = MOODS[this.moodIdx];
    this.skyUniforms.uTop.value.setHex(m.top);
    this.skyUniforms.uMid.value.setHex(m.mid);
    this.skyUniforms.uHor.value.setHex(m.hor);
    this.skyUniforms.uSun.value.setHex(m.sun);
    this.extSun.color.setHex(m.sun);
    this.extSun.intensity = m.sunInt;
    this.extAmb.intensity = m.amb;
    this.extScene.fog.color.setHex(m.fog);
    document.getElementById('btn-mood').textContent = m.name;
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.movedDist = 0;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });
    window.addEventListener('pointerup', () => { this.dragging = false; });

    window.addEventListener('pointermove', (e) => {
      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

      if (this.dragging && this.mode !== 'flying_in') {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.movedDist += Math.hypot(dx, dy);
        this.orbitYaw -= dx * 0.0058;
        this.orbitPitch = THREE.MathUtils.clamp(this.orbitPitch + dy * 0.004, -0.05, 0.72);
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      }

      if (this.mode === 'exterior') {
        this.raycaster.setFromCamera(this.pointer, this.camera);
        const hits = this.raycaster.intersectObjects(this.floorMeshes.map((m) => m.glassMesh), false);
        const tt = document.getElementById('floor-tooltip');
        if (hits.length > 0) {
          const info = hits[0].object.userData.floor;
          this._highlightFloor(info.code);
          document.getElementById('tt-code').textContent = info.code;
          document.getElementById('tt-name').textContent = info.name;
          document.getElementById('tt-size').textContent = `${info.size} • ${info.beds}`;
          document.getElementById('tt-price').textContent = info.price;
          const st = document.getElementById('tt-status');
          st.textContent = info.status;
          st.classList.toggle('res', info.status !== 'AVAILABLE');
          tt.style.display = 'block';
          tt.style.left = Math.min(window.innerWidth - 260, e.clientX) + 'px';
          tt.style.top = e.clientY + 'px';
          this.canvas.style.cursor = 'pointer';
        } else {
          this._highlightFloor(null);
          tt.style.display = 'none';
          this.canvas.style.cursor = this.dragging ? 'grabbing' : 'grab';
        }
      }
    });

    this.canvas.addEventListener('click', () => {
      if (this.mode === 'exterior' && this.movedDist < 6 && this.hoveredFloor) {
        this.enterFloor(this.hoveredFloor.info);
      }
    });

    this.canvas.addEventListener('wheel', (e) => {
      if (this.mode === 'flying_in') return;
      const minD = this.mode === 'interior' ? 3.4 : 24;
      const maxD = this.mode === 'interior' ? 10.5 : 64;
      this.orbitDist = THREE.MathUtils.clamp(this.orbitDist + e.deltaY * 0.02, minD, maxD);
    }, { passive: true });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(0.05, this.clock.getDelta());

    if (this.mode === 'exterior') {
      if (!this.dragging) this.orbitYaw += dt * 0.04;
      const cx = this.target.x + Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
      const cz = this.target.z + Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
      const cy = Math.max(3.0, this.target.y + Math.sin(this.orbitPitch) * this.orbitDist);
      this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 8));
      this.camera.lookAt(this.target);

      this.floorMeshes.forEach((fm) => {
        const isHot = this.hoveredFloor && this.hoveredFloor.info.code === fm.info.code;
        fm.glassMat.emissive.lerp(new THREE.Color(isHot ? 0xffd07a : 0x3b2c1a), Math.min(1, dt * 10));
        fm.glassMat.emissiveIntensity = THREE.MathUtils.lerp(fm.glassMat.emissiveIntensity, isHot ? 1.55 : 0.42, Math.min(1, dt * 10));
        fm.edgeMat.emissiveIntensity = THREE.MathUtils.lerp(fm.edgeMat.emissiveIntensity, isHot ? 2.2 : 0.16, Math.min(1, dt * 10));
      });
      this.renderer.render(this.extScene, this.camera);
    } else if (this.mode === 'flying_in') {
      this.flyTimer += dt;
      const p = Math.min(1, this.flyTimer / 1.1);
      const ease = p * p * (3 - 2 * p);
      this.camera.position.lerpVectors(this.flyStartPos, this.flyEndPos, ease);
      this.camera.lookAt(0, this.flyTargetY, 0);
      const fade = document.getElementById('fly-fade');
      fade.style.opacity = p > 0.65 ? String((p - 0.65) / 0.35) : '0';
      this.renderer.render(this.extScene, this.camera);
      if (p >= 1) {
        this._completeEnterInterior();
        setTimeout(() => { fade.style.opacity = '0'; }, 120);
      }
    } else {
      if (!this.dragging) this.orbitYaw += dt * 0.04;
      const cx = this.target.x + Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
      const cz = this.target.z + Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
      const cy = THREE.MathUtils.clamp(this.target.y + Math.sin(this.orbitPitch) * this.orbitDist, 1.0, 3.6);
      this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 7));
      this.camera.lookAt(this.target);
      this.renderer.render(this.intScene, this.camera);
    }
  }
}

new AureliaTowerTour();
