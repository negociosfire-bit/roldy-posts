// Roldy — cena 3D do topo: casinha numa ilha flutuante, curva dourada por cima
// (proteção) e chuva que para ao chegar na curva. Three.js fica na pasta vendor, sem instalar nada.
import * as THREE from './vendor/three.module.min.js';

const stage = document.getElementById('stage');
const canvas = document.getElementById('scene');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 760px)').matches;

const C = { blue: 0x1E5BD8, navy: 0x0A2540, ice: 0xEAF1FF, gold: 0xE0B45A, white: 0xffffff, blue2: 0x174BB8 };

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
} catch (e) { /* sem WebGL: fica a ilustração plana */ }

if (renderer) init();

function init() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 3.4, 13.5);
  camera.lookAt(0, 1.3, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x7d9fe6, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(4, 9, 7);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xbcd2ff, 1.0);
  rim.position.set(-6, 3, -4);
  scene.add(rim);

  const mat = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });

  const world = new THREE.Group();
  scene.add(world);

  // ---- ilha flutuante ----
  const island = new THREE.Group();
  world.add(island);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.25, 0.42, 48), mat(C.white));
  top.position.y = -0.21;
  island.add(top);
  const rimGrass = new THREE.Mesh(new THREE.CylinderGeometry(3.42, 3.42, 0.08, 48), mat(C.ice));
  rimGrass.position.y = -0.02;
  island.add(rimGrass);
  const rock = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 0.5, 2.4, 9, 2), mat(C.blue2));
  rock.position.y = -1.62;
  rock.rotation.y = 0.3;
  island.add(rock);
  // caminho até a porta
  const path = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 1.9), mat(C.ice));
  path.position.set(0, 0.01, 1.9);
  island.add(path);

  // ---- casa (formas simples, estilo flat) ----
  const house = new THREE.Group();
  island.add(house);
  const W = 2.2, H = 1.55, D = 1.8;
  const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mat(C.white));
  body.position.y = H / 2;
  house.add(body);
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-W / 2 - 0.22, 0); roofShape.lineTo(0, 1.05); roofShape.lineTo(W / 2 + 0.22, 0); roofShape.lineTo(-W / 2 - 0.22, 0);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: D + 0.3, bevelEnabled: false }), mat(C.navy));
  roof.position.set(0, H, -(D + 0.3) / 2);
  house.add(roof);
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.6, 0.28), mat(C.navy));
  chimney.position.set(0.6, H + 0.75, -0.3);
  house.add(chimney);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.82, 0.06), mat(C.blue));
  door.position.set(0, 0.41, D / 2 + 0.02);
  house.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), mat(C.gold));
  knob.position.set(0.13, 0.42, D / 2 + 0.07);
  house.add(knob);
  const winMat = new THREE.MeshLambertMaterial({ color: C.gold, emissive: 0x6b4a0c, emissiveIntensity: 0.6 });
  for (const x of [-0.68, 0.68]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.06), winMat);
    w.position.set(x, 0.98, D / 2 + 0.02);
    house.add(w);
  }
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.5), winMat);
  sideWin.position.set(W / 2 + 0.02, 0.98, 0);
  house.add(sideWin);

  // arvorezinhas redondas
  const tree = (x, z, s) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 6), mat(C.navy));
    trunk.position.y = 0.25;
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), mat(C.blue));
    crown.position.y = 0.75;
    g.add(trunk, crown);
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    island.add(g);
    return crown;
  };
  const crowns = [tree(-2.3, 0.6, 1), tree(2.35, -0.5, 0.8), tree(-1.7, -1.6, 0.7)];

  // ---- curva dourada por cima (proteção) ----
  const R = 3.05;
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(R, 0.13, 20, 96, Math.PI),
    new THREE.MeshStandardMaterial({ color: C.gold, metalness: 0.35, roughness: 0.35, emissive: 0x5a3f08, emissiveIntensity: 0.25 })
  );
  arch.position.y = 0;
  island.add(arch);
  // pontas arredondadas
  for (const x of [-R, R]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), arch.material);
    cap.position.set(x, 0, 0);
    island.add(cap);
  }
  // escudo quase invisível que justifica a chuva parar
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(R, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, depthWrite: false })
  );
  island.add(dome);
  // pulso dourado que sai da curva de vez em quando
  const pulse = new THREE.Mesh(
    new THREE.TorusGeometry(R, 0.05, 8, 96, Math.PI),
    new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0, depthWrite: false })
  );
  island.add(pulse);

  // ---- objetos que flutuam em volta: chave, moeda, documento ----
  const floaters = [];
  const key = new THREE.Group();
  {
    const gm = arch.material;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 24), gm);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), gm);
    shaft.position.x = 0.45;
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.08), gm); t1.position.set(0.62, -0.1, 0);
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.08), gm); t2.position.set(0.48, -0.08, 0);
    key.add(ring, shaft, t1, t2);
  }
  const doc = new THREE.Group();
  {
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.82, 0.03), mat(C.white));
    doc.add(sheet);
    [0.22, 0.08, -0.06, -0.2].forEach((y, i) => {
      const l = new THREE.Mesh(new THREE.BoxGeometry(i ? 0.38 : 0.44, 0.05, 0.02), mat(i ? 0xb9cbe6 : C.blue));
      l.position.set(-0.02, y, 0.025);
      doc.add(l);
    });
  }
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.07, 28), arch.material);
  coin.rotation.x = Math.PI / 2;
  const coinG = new THREE.Group(); coinG.add(coin);
  const heart = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), mat(C.ice));
  [[key, 0, 4.2, 2.4], [doc, 2.1, 4.0, 3.1], [coinG, 4.2, 4.4, 1.8], [heart, 5.2, 3.8, 3.6]].forEach(([o, a, r, h]) => {
    world.add(o);
    floaters.push({ o, a, r, h });
  });

  // ---- nuvens planas ao fundo ----
  const clouds = [];
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
  const cloud = (x, y, z, s) => {
    const g = new THREE.Group();
    [[0, 0, 0.5], [0.45, 0.08, 0.38], [-0.45, 0.02, 0.36], [0.15, 0.3, 0.34]].forEach(([cx, cy, r]) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 4), cloudMat);
      m.position.set(cx, cy, 0);
      m.scale.z = 0.6;
      g.add(m);
    });
    g.position.set(x, y, z); g.scale.setScalar(s);
    scene.add(g);
    clouds.push(g);
  };
  cloud(-3.2, 5.1, -4, 0.9); cloud(3.4, 5.6, -5, 1.1); cloud(0.4, 6.6, -8, 0.8);

  // ---- chuva ----
  const N = reduce ? 0 : (small ? 110 : 220);
  const drops = new Float32Array(N * 3);
  const speeds = new Float32Array(N);
  const segPos = new Float32Array(N * 6);
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(segPos, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xdbe7ff, transparent: true, opacity: 0.55 }));
  rain.frustumCulled = false;
  world.add(rain);
  const spawn = (i, anyY) => {
    drops[i * 3] = (Math.random() - 0.5) * 11;
    drops[i * 3 + 1] = anyY ? Math.random() * 8 : 7 + Math.random() * 2;
    drops[i * 3 + 2] = (Math.random() - 0.5) * 6;
    speeds[i] = 5 + Math.random() * 3;
  };
  for (let i = 0; i < N; i++) spawn(i, true);
  // respingos dourados onde a chuva bate no escudo
  const SP = 24;
  const splashPos = new Float32Array(SP * 3), splashLife = new Float32Array(SP);
  const splashGeo = new THREE.BufferGeometry();
  splashGeo.setAttribute('position', new THREE.BufferAttribute(splashPos, 3));
  const splashes = new THREE.Points(splashGeo, new THREE.PointsMaterial({ color: C.gold, size: 0.09, transparent: true, opacity: 0.9, depthWrite: false }));
  splashes.frustumCulled = false;
  world.add(splashes);
  let sp = 0;

  // ---- tamanho ----
  const resize = () => {
    const r = stage.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  // ---- interação: mouse / toque / rolagem ----
  let tx = 0, ty = 0, rx = 0, ry = 0;
  const onPoint = e => {
    tx = (e.clientX / innerWidth - 0.5);
    ty = (e.clientY / innerHeight - 0.5);
  };
  addEventListener('pointermove', onPoint, { passive: true });
  // arrastar a casa no celular
  let drag = null, spinV = 0, spin = 0;
  stage.addEventListener('pointerdown', e => { drag = e.clientX; stage.setPointerCapture?.(e.pointerId); });
  stage.addEventListener('pointermove', e => { if (drag !== null) { spinV = (e.clientX - drag) * 0.004; drag = e.clientX; } });
  const end = () => { drag = null; };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.style.touchAction = 'pan-y';

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduce) loop(); }, { threshold: 0 }).observe(stage);

  const clock = new THREE.Clock();
  let raf = 0;
  function frame(dt, t) {
    rx += (tx - rx) * 0.05; ry += (ty - ry) * 0.05;
    spin += spinV; spinV *= 0.94;
    const sc = Math.min(1, scrollY / innerHeight);
    world.rotation.y = -0.45 + rx * 0.6 + spin + (reduce ? 0 : Math.sin(t * 0.25) * 0.12) + sc * 0.8;
    world.rotation.x = ry * 0.12;
    island.position.y = Math.sin(t * 0.9) * 0.12;
    camera.position.y = 3.4 + sc * 1.2;
    camera.lookAt(0, 1.3 - sc * 0.3, 0);

    floaters.forEach((f, i) => {
      const a = f.a + t * 0.32;
      f.o.position.set(Math.cos(a) * f.r, f.h + Math.sin(t * 1.3 + i) * 0.25 + island.position.y, Math.sin(a) * f.r * 0.7);
      f.o.rotation.y = t * 0.8 + i; f.o.rotation.z = Math.sin(t + i) * 0.3;
    });
    crowns.forEach((c, i) => { c.rotation.y = Math.sin(t * 0.8 + i) * 0.2; });
    clouds.forEach((c, i) => { c.position.x += dt * 0.12 * (i % 2 ? 1 : -1); if (c.position.x > 5) c.position.x = -5; if (c.position.x < -5) c.position.x = 5; });

    // pulso dourado a cada 3,5 s
    const p = (t % 3.5) / 3.5;
    pulse.scale.setScalar(1 + p * 0.35);
    pulse.material.opacity = (1 - p) * 0.5 * (p > 0.02 ? 1 : 0);
    arch.material.emissiveIntensity = 0.25 + Math.max(0, 1 - p * 6) * 0.5;

    // chuva para no escudo
    const iy = island.position.y;
    for (let i = 0; i < N; i++) {
      let x = drops[i * 3], y = drops[i * 3 + 1], z = drops[i * 3 + 2];
      y -= speeds[i] * dt;
      const dy = y - iy;
      const hit = dy > 0 && (x * x + dy * dy + z * z) < R * R;
      if (hit || y < iy - 4) {
        if (hit && Math.random() < 0.35) {
          splashPos[sp * 3] = x; splashPos[sp * 3 + 1] = y; splashPos[sp * 3 + 2] = z; splashLife[sp] = 1;
          sp = (sp + 1) % SP;
        }
        spawn(i, false); continue;
      }
      drops[i * 3 + 1] = y;
      segPos.set([x, y, z, x - 0.04, y + 0.32, z], i * 6);
    }
    rainGeo.attributes.position.needsUpdate = true;
    for (let i = 0; i < SP; i++) {
      if (splashLife[i] > 0) { splashLife[i] -= dt * 2.2; splashPos[i * 3 + 1] += dt * 0.6; }
      else splashPos[i * 3 + 1] = -99;
    }
    splashGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  function loop() {
    cancelAnimationFrame(raf);
    const step = () => {
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      frame(dt, clock.elapsedTime);
      raf = requestAnimationFrame(step);
    };
    clock.getDelta();
    raf = requestAnimationFrame(step);
  }

  if (reduce) {
    rain.visible = false; splashes.visible = false;
    frame(0, 0.6);
    addEventListener('resize', () => frame(0, 0.6));
  } else loop();
  stage.classList.add('ready');
}
