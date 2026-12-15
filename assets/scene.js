// Andamio multidireccional en 3D que se arma con el scroll.
// Medidas reales de modulación: tramos de 2,57 m, ancho 1,09 m, niveles de 2,00 m, rosetas cada 0,50 m.
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const host = document.getElementById('obra');
const canvas = document.getElementById('lienzo3d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]armado/.test(location.search);
const tema = document.documentElement.dataset.tema || 'noche';
const PAL = {
  noche: { fog: 0x0a1424, suelo: 0x0b1524, g1: 0x24486f, g2: 0x16304d, conc: 0x1e2836, cielo: 0x8fb4e8, luna: 1.1, foco: 1, luces: true, exp: 1.05 },
  claro: { fog: 0xe9ecef, suelo: 0xdfe3e8, g1: 0xaeb8c4, g2: 0xc9d0d8, conc: 0xc4cad1, cielo: 0xffffff, luna: 2.2, foco: 0, luces: false, exp: 1.0 },
  azul:  { fog: 0x243c5a, suelo: 0x1f3550, g1: 0x4f6c8f, g2: 0x36506f, conc: 0x2e4766, cielo: 0xc9daf0, luna: 1.6, foco: 0.5, luces: true, exp: 1.05 }
}[tema] || {};

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { host.classList.add('sin-3d'); throw e; }
// Sin tarjeta gráfica (render por software) la escena se vuelve lenta: se muestra la foto de respaldo.
{
  const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
  const nombre = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
  if (/swiftshader|llvmpipe|software/i.test(nombre) && !/[?&]forzar3d/.test(location.search)) {
    host.classList.add('sin-3d'); renderer.dispose(); throw new Error('3D omitido: render por software (' + nombre + ')');
  }
}

renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.25 : 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = PAL.exp;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(PAL.fog, 34, 80);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);

// Luces: cielo de noche frío y reflectores de obra cálidos
scene.add(new THREE.HemisphereLight(PAL.cielo, PAL.fog, tema === 'claro' ? 1.4 : 0.55));
const luna = new THREE.DirectionalLight(tema === 'claro' ? 0xffffff : 0xbcd2ff, PAL.luna); luna.position.set(-18, 30, 22); scene.add(luna);
const reflector = new THREE.SpotLight(0xffc77a, 260 * PAL.foco, 60, 0.55, 0.6, 1.4); reflector.position.set(12, 2, 16); scene.add(reflector);
const reflector2 = new THREE.SpotLight(0xffd9a0, 160 * PAL.foco, 50, 0.6, 0.7, 1.4); reflector2.position.set(-14, 1.5, 12); scene.add(reflector2);

// Medidas
const T = 2.57, A = 1.09, N = 2.0, NX = 6, NL = 8, R = 0.0242;
const L0 = -NX * T / 2;
reflector.target.position.set(0, 8, 0); reflector2.target.position.set(0, 6, 0); scene.add(reflector.target, reflector2.target);

// Materiales
const galv = new THREE.MeshStandardMaterial({ color: 0xc9d1d9, metalness: 0.92, roughness: 0.32 });
const galvOsc = new THREE.MeshStandardMaterial({ color: 0x9aa6b2, metalness: 0.85, roughness: 0.45 });
const guinda = new THREE.MeshStandardMaterial({ color: 0x6a1422, metalness: 0.15, roughness: 0.7 });
const madera = new THREE.MeshStandardMaterial({ color: 0x8a6a45, metalness: 0, roughness: 0.9 });
const concreto = new THREE.MeshStandardMaterial({ color: PAL.conc, metalness: 0, roughness: 1 });
const alu = new THREE.MeshStandardMaterial({ color: 0xd5dbe1, metalness: 0.7, roughness: 0.38 });
const contrachapado = new THREE.MeshStandardMaterial({ color: 0x6b4f33, metalness: 0, roughness: 0.85 });

// Piezas: cada una con posición final, rotación, escala y el "momento" de montaje
const piezas = [];
const tipos = {};
function tipo(nombre, geo, mat) { tipos[nombre] = { geo, mat, lista: [] }; }
tipo('vertical', new THREE.CylinderGeometry(R, R, N, 10), galv);
tipo('poste', new THREE.CylinderGeometry(R, R, 1.0, 10), galv);
tipo('roseta', new THREE.CylinderGeometry(0.062, 0.062, 0.012, 16), galv);
tipo('horizontal', new THREE.CylinderGeometry(R, R, T, 8), galv);
tipo('transversal', new THREE.CylinderGeometry(R, R, A, 8), galv);
tipo('diagonal', new THREE.CylinderGeometry(R * 0.9, R * 0.9, Math.hypot(T, N), 8), galvOsc);
tipo('diagonalAncho', new THREE.CylinderGeometry(R * 0.9, R * 0.9, Math.hypot(A, N), 8), galvOsc);
const AP = (A - 0.08) / 3 - 0.012; // tres plataformas de acero por tramo
tipo('plataforma', new THREE.BoxGeometry(T - 0.06, 0.045, AP), galvOsc);
tipo('trampilla', new THREE.BoxGeometry(T - 0.06, 0.05, A - 0.08), alu);
tipo('tapa', new THREE.BoxGeometry(0.66, 0.016, 0.62), contrachapado);
const RUN = 1.6, LR = Math.hypot(RUN, N), AE = Math.atan2(RUN, N);
tipo('larguero', new THREE.CylinderGeometry(0.022, 0.022, LR, 8), alu);
tipo('peldano', new THREE.CylinderGeometry(0.016, 0.016, 0.42, 6), alu);
tipo('rodapie', new THREE.BoxGeometry(T - 0.04, 0.15, 0.025), madera);
tipo('husillo', new THREE.CylinderGeometry(0.019, 0.019, 0.42, 8), galvOsc);
tipo('placa', new THREE.BoxGeometry(0.15, 0.01, 0.15), galvOsc);
tipo('macizo', new THREE.BoxGeometry(0.3, 0.05, 0.3), madera);

const e = new THREE.Euler();
function add(t, x, y, z, rx = 0, ry = 0, rz = 0, momento = 0) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
  tipos[t].lista.push({ m, momento, x, y, z });
}
const B = 0.48;        // altura de base (macizo + husillo)
const ACC = 1;         // tramo de acceso: plataformas con trampilla y escalera interior
const ARRIOS = [0, 3, NX - 1]; // tramos con cruz de diagonales en la cara exterior
for (let i = 0; i <= NX; i++) for (const z of [0, A]) {
  const x = L0 + i * T, s = i * 0.015;
  add('macizo', x, 0.025, z, 0, 0, 0, 0 + s);
  add('placa', x, 0.055, z, 0, 0, 0, 0.05 + s);
  add('husillo', x, 0.27, z, 0, 0, 0, 0.1 + s);
  for (let l = 0; l < NL; l++) {
    add('vertical', x, B + l * N + N / 2, z, 0, 0, 0, l + 0.15 + s);
    for (let k = 1; k <= 4; k++) add('roseta', x, B + l * N + k * 0.5 - 0.02, z, 0, 0, 0, l + 0.2 + s);
  }
  add('poste', x, B + NL * N + 0.5, z, 0, 0, 0, NL + 0.3);  // baranda final de 1 m
  add('roseta', x, B + NL * N + 0.5 - 0.02, z, 0, 0, 0, NL + 0.32);
}
for (let l = 0; l <= NL; l++) {
  const y = B + l * N, m0 = l + 0.35;
  for (let i = 0; i < NX; i++) for (const z of [0, A]) add('horizontal', L0 + i * T + T / 2, y, z, 0, 0, Math.PI / 2, m0 + i * 0.02);
  for (let i = 0; i <= NX; i++) add('transversal', L0 + i * T, y, A / 2, Math.PI / 2, 0, 0, m0 + 0.05 + i * 0.02);
  if (l > 0) for (let i = 0; i < NX; i++) {
    const xc = L0 + i * T + T / 2, mo = l - 1 + 0.75 + i * 0.03;
    if (i === ACC) {
      // plataforma con trampilla: la tapa queda sobre la salida de la escalera
      const sg = l % 2 ? 1 : -1;
      add('trampilla', xc, y + 0.03, A / 2, 0, 0, 0, mo);
      add('tapa', xc + sg * (RUN / 2 - 0.15), y + 0.065, A / 2, 0, 0, 0, mo + 0.05);
    } else for (let k = 0; k < 3; k++) add('plataforma', xc, y + 0.03, A / 2 + (k - 1) * (AP + 0.012), 0, 0, 0, mo + k * 0.04);
    add('rodapie', xc, y + 0.1, A + 0.02, 0, 0, 0, l - 1 + 0.85 + i * 0.03);
    // baranda exterior a 0,50 y 1,00 m del nivel
    add('horizontal', xc, y + 0.5, A, 0, 0, Math.PI / 2, l - 1 + 0.9 + i * 0.02);
    add('horizontal', xc, y + 1.0, A, 0, 0, Math.PI / 2, l - 1 + 0.9 + i * 0.02);
  }
  // baranda en las dos caras del ancho (extremos)
  if (l > 0) for (const x of [L0, L0 + NX * T]) for (const dy of [0.5, 1.0]) add('transversal', x, y + dy, A / 2, Math.PI / 2, 0, 0, l - 1 + 0.92);
}
// escaleras interiores en el tramo de acceso, alternando sentido en cada nivel
for (let l = 1; l <= NL; l++) {
  const sg = l % 2 ? 1 : -1, rz = -sg * AE;
  const xc = L0 + ACC * T + T / 2, yc = B + (l - 1) * N + N / 2 + 0.05, mo = l - 1 + 0.6;
  for (const dz of [-0.21, 0.21]) add('larguero', xc, yc, A / 2 + dz, 0, 0, rz, mo);
  for (let s = -LR / 2 + 0.18; s < LR / 2 - 0.1; s += 0.28) add('peldano', xc - Math.sin(rz) * s, yc + Math.cos(rz) * s, A / 2, Math.PI / 2, 0, 0, mo + 0.05);
}
// diagonales en cruz (X): cara exterior en los tramos arriostrados y las dos caras del ancho, en cada nivel
const ang = Math.atan2(T, N), angA = Math.atan2(A, N);
for (let l = 0; l < NL; l++) {
  const yc = B + l * N + N / 2, mo = l + 0.55;
  for (const i of ARRIOS) {
    add('diagonal', L0 + i * T + T / 2, yc, A + 0.04, 0, 0, ang, mo + i * 0.02);
    add('diagonal', L0 + i * T + T / 2, yc, A + 0.075, 0, 0, -ang, mo + 0.08 + i * 0.02);
  }
  for (const [x, d] of [[L0, -1], [L0 + NX * T, 1]]) {
    add('diagonalAncho', x + d * 0.04, yc, A / 2, angA, 0, 0, mo + 0.1);
    add('diagonalAncho', x + d * 0.075, yc, A / 2, -angA, 0, 0, mo + 0.16);
  }
}

const mallas = [];
for (const [nombre, t] of Object.entries(tipos)) {
  const mesh = new THREE.InstancedMesh(t.geo, t.mat, t.lista.length);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  scene.add(mesh); mallas.push({ mesh, lista: t.lista });
}

// Edificio en construcción detrás del andamio: losas, columnas y luz de interiores
const edif = new THREE.Group();
const anchoE = NX * T + 6, fondo = 12;
for (let p = 0; p <= 6; p++) {
  const losa = new THREE.Mesh(new THREE.BoxGeometry(anchoE, 0.28, fondo), concreto);
  losa.position.set(0, p * 3, -0.45 - fondo / 2); edif.add(losa);
}
const colGeo = new THREE.BoxGeometry(0.45, 3, 0.45);
for (let p = 0; p < 6; p++) for (let c = 0; c <= 6; c++) for (const zz of [-0.7, -6.5, -12]) {
  const col = new THREE.Mesh(colGeo, concreto); col.position.set(-anchoE / 2 + 0.6 + c * (anchoE - 1.2) / 6, p * 3 + 1.5, zz); edif.add(col);
}
// ventanas iluminadas: el interior de la obra con luz de trabajo
const vano = (anchoE - 1.2) / 6;
const luzGeo = new THREE.PlaneGeometry(vano - 0.5, 2.7);
const luces = [[1, 2, 0.5], [4, 1, 0.35], [2, 3, 0.28], [5, 4, 0.4], [0, 0, 0.3], [3, 5, 0.22], [5, 0, 0.18]];
for (const [c, p, o] of PAL.luces ? luces : []) {
  const l = new THREE.Mesh(luzGeo, new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false }));
  l.position.set(-anchoE / 2 + 0.6 + (c + 0.5) * vano, p * 3 + 1.5, -6.4); edif.add(l);
}
scene.add(edif);

// Reflectores de obra: trípode, foco y cono de luz en el polvo
function reflectorObra(x, z, objetivo) {
  const g = new THREE.Group();
  const pata = new THREE.CylinderGeometry(0.02, 0.02, 1.9, 6);
  for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(pata, galvOsc); const a = k * 2.1; m.position.set(Math.cos(a) * 0.3, 0.9, Math.sin(a) * 0.3); m.rotation.set(Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16); g.add(m); }
  const foco = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.16), new THREE.MeshStandardMaterial({ color: 0x222831, roughness: 0.6 }));
  foco.position.y = 1.95; g.add(foco);
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), new THREE.MeshBasicMaterial({ color: 0xfff1d6 }));
  cara.position.set(0, 1.95, 0.085); g.add(cara);
  const largo = 22, cono = new THREE.Mesh(new THREE.ConeGeometry(5.2, largo, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc98a, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  cono.geometry.translate(0, -largo / 2, 0); cono.geometry.rotateX(-Math.PI / 2);
  cono.position.y = 1.95; g.add(cono);
  g.position.set(x, 0, z); g.lookAt(objetivo.x, 0, objetivo.z);
  cono.lookAt(objetivo); foco.lookAt(objetivo); cara.lookAt(objetivo);
  scene.add(g);
}
if (PAL.foco) { reflectorObra(12, 16, new THREE.Vector3(0, 8, 0)); reflectorObra(-14, 12, new THREE.Vector3(-2, 6, 0)); }

// Polvo suspendido en la luz
const NP = 700, pp = new Float32Array(NP * 3);
for (let k = 0; k < NP; k++) { pp[k * 3] = (Math.random() - 0.5) * 34; pp[k * 3 + 1] = Math.random() * 20; pp[k * 3 + 2] = Math.random() * 16 - 2; }
const polvoGeo = new THREE.BufferGeometry(); polvoGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
const polvo = new THREE.Points(polvoGeo, new THREE.PointsMaterial({ color: 0xffe2b8, size: 0.05, transparent: true, opacity: tema === 'claro' ? 0 : 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
scene.add(polvo);

// Terreno con retícula de plano
const suelo = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: PAL.suelo, roughness: 1 }));
suelo.rotation.x = -Math.PI / 2; scene.add(suelo);
const grid = new THREE.GridHelper(120, 120 / 1.285, PAL.g1, PAL.g2); grid.position.y = 0.005; grid.material.transparent = true; grid.material.opacity = 0.55; scene.add(grid);

// Montaje según progreso
const tmp = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
const ease = u => 1 - Math.pow(1 - u, 3);
function montar(nivel) {
  for (const { mesh, lista } of mallas) {
    for (let k = 0; k < lista.length; k++) {
      const p = lista[k], u = Math.min(1, Math.max(0, (nivel - p.momento) / 0.45));
      p.m.decompose(pos, q, sc);
      if (u <= 0) sc.setScalar(0); else { const v = ease(u); pos.y += (1 - v) * 2.6; sc.setScalar(1); }
      mesh.setMatrixAt(k, tmp.compose(pos, q, sc));
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
}

// Cámara: sube con el andamio y lo rodea
const mouse = { x: 0, y: 0 };
let ultimoMov = 0;
addEventListener('pointermove', ev => { mouse.x = ev.clientX / innerWidth - 0.5; mouse.y = ev.clientY / innerHeight - 0.5; ultimoMov = performance.now(); }, { passive: true });
const raton = { x: 0, y: 0 };
function camara(p, t) {
  const asp = camera.aspect, r = (34 + p * 6) * Math.pow(Math.max(1, 1.15 / asp), 0.55);
  scene.fog.near = r * 0.95; scene.fog.far = r * 2.4;
  raton.x += (mouse.x - raton.x) * 0.08; raton.y += (mouse.y - raton.y) * 0.08;
  const a = -0.85 + p * 1.25 + raton.x * 0.08;
  const h = 3 + p * 11 + raton.y * -1.2;
  camera.position.set(Math.sin(a) * r + 2, h, Math.cos(a) * r + 2);
  camera.lookAt(asp < 0.8 ? 0 : -6.5 + p * 2, asp < 0.8 ? 10.5 - p * 1.5 : 4 + p * 5.6, 0);
}

// Progreso por scroll
const altura = document.getElementById('h-actual'), barra = document.getElementById('h-barra');
const capas = [...document.querySelectorAll('[data-desde]')];
let dibujado = false, objetivo = /[?&]armado/.test(location.search) ? 1 : 0, actual = objetivo, inicio = performance.now(), visible = true, previo = performance.now();
function leerScroll() {
  const r = host.getBoundingClientRect(), total = host.offsetHeight - innerHeight;
  objetivo = reduce ? 1 : Math.min(1, Math.max(0, -r.top / total));
}
addEventListener('scroll', leerScroll, { passive: true });
function tam() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', () => { tam(); leerScroll(); ultimoMov = performance.now(); });
new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(host);
tam(); leerScroll();

function frame(t) {
  requestAnimationFrame(frame);
  if (!visible) return;
  // entrada: arma los dos primeros niveles al cargar
  const intro = reduce ? 1 : Math.min(1, (t - inicio) / 2400);
  // solo dibuja cuando algo cambia: scroll, entrada, ratón o tamaño
  const quieto = intro >= 1 && Math.abs(objetivo - actual) < 0.0005 && t - ultimoMov > 1200 && dibujado;
  if (quieto) { previo = t; return; }
  const dt = Math.min(0.1, (t - previo) / 1000); previo = t;
  actual += (objetivo - actual) * (1 - Math.exp(-dt * 5));
  if (Math.abs(objetivo - actual) < 0.0005) actual = objetivo;
  const p = Math.max(actual, 0.14 * ease(intro));
  if (!reduce) { polvo.rotation.y = t * 0.000015; polvo.position.y = Math.sin(t * 0.0003) * 0.3; }
  montar(p * (NL + 1.2));
  camara(p, t);
  const h = Math.min(NL, Math.max(0, p * (NL + 1.2) - 0.25)) * N;
  host.style.setProperty('--p', actual.toFixed(4));
  if (altura) altura.textContent = '+' + h.toFixed(2).replace('.', ',') + ' m';
  if (barra) barra.style.transform = `scaleY(${h / (NL * N)})`;
  for (const c of capas) c.classList.toggle('on', actual > 0.025 && h >= +c.dataset.desde && h < +c.dataset.hasta);
  renderer.render(scene, camera);
  dibujado = true;
}
requestAnimationFrame(frame);
host.classList.add('listo-3d');
