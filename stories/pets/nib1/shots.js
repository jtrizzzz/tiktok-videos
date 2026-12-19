// Pet series ep1: "Lord Nibbleton Orders One Carrot" — a posh guinea pig, his cage, the Staff, and a talking speaker.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng } = K;
export const CAPTION_MODE = 'line';

// ---------- Lord Nibbleton ----------
const LP = c => mat(c, { rough: .62, extra: { flatShading: true } });
export function nibbleton() {
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
  const GIN = '#e0883a', GIN2 = '#c56d26', CREAM = '#fff3e2', PINK = '#ffb0b6';
  const sp = (r, c, sx, sy, sz, x, y, z, seg = 18, parent = body) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * .7)), c); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  sp(1, LP(GIN), 1.55, 1.32, 1.9, 0, 1.45, 0, 20);                       // body
  sp(1, LP(CREAM), 1.12, 1.0, .82, 0, 1.4, 1.32, 20);                     // white face + chest
  sp(1, LP(GIN), .5, .62, .5, 0, 2.35, 1.42, 12);                          // ginger blaze over the forehead
  for (const [x, z, r] of [[-.55, -.9, .5], [.6, -1.2, .45], [0, -.2, .4]]) sp(1, LP(GIN2), r, r * .55, r, x, 2.7, z, 10); // darker back spots
  const tuft = new THREE.Group(); tuft.position.set(0, 2.82, .35); body.add(tuft);           // rosette cowlick
  for (let i = 0; i < 5; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(.16, .55, 6), LP(GIN2)); const a = i / 5 * Math.PI * 2; cn.position.set(Math.cos(a) * .14, .18, Math.sin(a) * .14); cn.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); cn.castShadow = true; tuft.add(cn); }
  const ears = [-1, 1].map(s => { const e = sp(1, LP('#e99d77'), .42, .36, .14, s * 1.08, 2.62, .55, 12); e.rotation.set(-.2, s * .5, s * .7); return e; });
  for (const [x, z] of [[-.8, 1.35], [.8, 1.35], [-.95, -1.25], [.95, -1.25]]) sp(1, LP(PINK), .3, .16, .38, x, .14, z, 10);
  // face
  const face = new THREE.Group(); body.add(face);
  const eyeM = mat('#16100e', { rough: .15, env: 1.2 }), hiM = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const eyes = [-1, 1].map(s => { const e = sp(.31, eyeM, 1, 1.05, .62, s * .56, 2.02, 2.02, 18, face); const h = new THREE.Mesh(new THREE.SphereGeometry(.085, 10, 8), hiM); h.position.set(.08, .1, .28); e.add(h); const h2 = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), hiM); h2.position.set(-.09, -.1, .28); e.add(h2); return e; });
  const lids = [-1, 1].map(s => { const l = new THREE.Mesh(new THREE.SphereGeometry(.335, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), LP(CREAM)); l.scale.set(1, 1, .66); l.position.set(s * .56, 2.02, 2.03); l.castShadow = false; face.add(l); return l; });
  const browM = mat('#5a2e12', { rough: .7 });
  const brows = [-1, 1].map(s => { const b = box(.62, .15, .16, browM, .06); b.position.set(s * .56, 2.48, 2.0); face.add(b); return b; });
  sp(1, LP(PINK), .21, .13, .13, 0, 1.62, 2.18, 12, face);                // nose
  const mouthM = new THREE.MeshBasicMaterial({ color: '#4a1a1e' });
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(.2, 20), mouthM); mouth.position.set(0, 1.3, 2.13); face.add(mouth);
  for (const s of [-1, 1]) { const tth = box(.15, .26, .07, mat('#ffffff', { rough: .3 }), .03); tth.position.set(s * .085, 1.33, 2.16); face.add(tth); }
  for (const s of [-1, 1]) { const ch = sp(1, mat('#ffa2ad', { rough: .8 }), .24, .15, .08, s * .86, 1.58, 1.98, 12, face); ch.rotation.y = s * .45; }
  // whiskers
  const wm = new THREE.LineBasicMaterial({ color: '#7a5a48' });
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(s * .22, 1.56 - i * .1, 2.18), new THREE.Vector3(s * 1.0, 1.66 - i * .26, 2.0)]); face.add(new THREE.Line(geo, wm)); }
  // monocle on his left eye (screen right when facing camera) + chain to the bow tie
  const gold = mat('#e8b923', { metal: .85, rough: .25, env: 1.4 });
  const mono = new THREE.Mesh(new THREE.TorusGeometry(.4, .055, 10, 36), gold); mono.position.set(.56, 2.02, 2.22); face.add(mono);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(.38, 30), new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: .22, roughness: .05, metalness: .3, envMapIntensity: 2 })); glass.position.set(.56, 2.02, 2.21); face.add(glass);
  const chain = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.9, 1.85, 2.15), new THREE.Vector3(1.05, 1.3, 2.05), new THREE.Vector3(.7, .95, 2.08), new THREE.Vector3(.32, .88, 2.12)]), 24, .025, 6), gold); face.add(chain);
  // bow tie
  const navy = LP('#22408f');
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.ConeGeometry(.3, .55, 4), navy); w.rotation.z = s * Math.PI / 2; w.position.set(s * .3, .88, 2.05); w.castShadow = true; face.add(w); }
  sp(.13, LP('#2f55b8'), 1, 1, .8, 0, .88, 2.12, 10, face);
  // invisible face box for the framing meter (eyes to mouth)
  const head = new THREE.Group(); body.add(head); head.add(new THREE.Group());
  const fb = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.45, .2), new THREE.MeshBasicMaterial()); fb.position.set(0, 1.92, 2.0); fb.visible = false; head.add(fb);
  g.userData = { head, body, face, eyes, lids, brows, mouth, ears, glass, mono };
  g.setFace = () => { };
  // per-frame expression. brows: [left, right] raise amount (-1 frown .. 1 up); lid: 0 open .. 1 half closed; mouth 0..1; blink 0..1
  g.expr = (o = {}) => { const u = g.userData; const bl = o.brows || [0, 0];
    u.brows.forEach((b, i) => { const s = i ? 1 : -1, v = bl[i]; b.position.y = 2.48 + .14 * v; b.rotation.z = s * -.28 * Math.min(0, v) + s * .12 * Math.max(0, v) * (o.arch ? 1 : 0); });
    if (o.frown) u.brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * .32; b.position.y = 2.4; });
    const lid = o.lid || 0, bk = o.blink || 0; u.lids.forEach(l => { l.visible = lid > .02; l.rotation.x = lerp(-1.25, 0, lid); });
    u.eyes.forEach(e => { e.scale.y = 1.05 * (1 - .9 * bk); });
    const m = o.mouth || 0; u.mouth.scale.set(1, Math.max(.05, m), 1); u.mouth.visible = m > .04; };
  g.blinkAt = (t, seed = 0) => { const ph = (t + seed) % 3.1; return ph < .12 ? Math.sin(ph / .12 * Math.PI) : 0; };
  g.talkAt = (t, on = 1) => on * clamp(.25 + .55 * (Math.sin(t * 21) * .5 + .5) * (Math.sin(t * 7.3) > -.5 ? 1 : .2));
  g.idle = t => { body.position.y = Math.sin(t * 2.6) * .03; body.scale.set(1, 1 + Math.sin(t * 5.2) * .01, 1); g.userData.ears.forEach((e, i) => e.rotation.z = (i ? 1 : -1) * (.7 + Math.sin(t * 3 + i) * .05)); };
  return g;
}

// ---------- helpers ----------
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
const GOLD = '#ffd23f', WHITE = '#ffffff';
function popAt(c, text, color, world, t0, t, dx = 0, size = 120) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .2, .5), age: t - t0, size }); }
function cam(c, t, p, l, fov = 40, push = .06, shake = 0) { const q = p.map((v, i) => v + (l[i] - v) * push); c.cam([{ t: 0, p, l, fov }, { t: c.I.dur, p: q, l, fov }], t, shake); }
// camera on the pig's face: dist sets size (7.4 ~ close-up, 12 ~ medium), az swings around his facing direction
function pigCam(c, t, p, dist, az = 0, o = {}) { const fov = o.fov ?? 34; p.updateMatrixWorld(true); const e = new THREE.Vector3(0, 1.92, 2.0); p.localToWorld(e);
  const a = p.rotation.y + az, H = 2 * dist * Math.tan(fov * Math.PI / 360); const ly = e.y - ((o.fy ?? .40) - .5) * -H; const L = [e.x, e.y - (.5 - (o.fy ?? .40)) * H, e.z];
  cam(c, t, [e.x + Math.sin(a) * dist, e.y + (o.up ?? .25), e.z + Math.cos(a) * dist], L, fov, o.push ?? .07, o.shake || 0); }
const sparkle = (c, color = '#fff6c8', n = 30, seed = 3) => { const s = K.sparkles(n, color, seed); s.material.size = .5; c.scene.add(s); return s; };

// ---------- props ----------
export function speaker(o = {}) {
  const g = new THREE.Group();
  const fab = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.55, 3.8, 40), new THREE.MeshStandardMaterial({ color: '#4c5566', roughness: .95, map: K.canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#4c5566'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < w; i += 6) for (let j = 0; j < h; j += 6) if ((i + j) % 12 === 0) x.fillRect(i, j, 3, 3); }, [6, 3]) }));
  fab.position.y = 1.9; fab.castShadow = true; fab.receiveShadow = true; g.add(fab);
  const top = cyl(1.5, 1.5, .3, mat('#2a2f3a', { rough: .4 }), 40); top.position.y = 3.95; g.add(top);
  const ringM = new THREE.MeshStandardMaterial({ color: '#0b2a33', emissive: '#38e8ff', emissiveIntensity: 0, roughness: .3 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.22, .12, 12, 48), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = 4.12; g.add(ring);
  const glow = new THREE.PointLight('#38e8ff', 0, 14, 1.6); glow.position.y = 5; g.add(glow);
  g.userData = { ring, glow, set(v) { ringM.emissiveIntensity = 3.2 * v; ringM.color.set(v > .05 ? '#9ff6ff' : '#0b2a33'); glow.intensity = (o.light ?? 18) * v; } };
  return g;
}
function carrot(s = 1) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(.32, 2.1, 10), LP('#ff8a1c')); c.rotation.z = Math.PI; c.position.y = -1.05; c.castShadow = true; g.add(c);
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(.12, .8, 5), LP('#43a047')); l.position.set((i - 1) * .12, .35, 0); l.rotation.z = (i - 1) * .35; g.add(l); }
  for (let i = 0; i < 4; i++) { const r = box(.5, .03, .03, mat('#d96a10')); r.position.y = -.35 - i * .38; r.scale.x = 1 - i * .2; g.add(r); }
  g.scale.setScalar(s); return g; }
function carrotBox(seed = 0, tops = false) { const g = new THREE.Group(); const b = box(1.7, 1.5, 1.5, mat('#c9925a', { rough: .85 }), .04); b.position.y = .75; b.castShadow = b.receiveShadow = true; g.add(b);
  const tape = box(1.72, .14, .3, mat('#a8743f')); tape.position.y = 1.5; g.add(tape);
  const lb = K.sign('CARROTS', 1.4, .42, { bg: '#ff8a1c', color: '#ffffff', size: 150, border: '#ffffff' }); lb.position.set(0, .8, .76); g.add(lb);
  if (tops) { const R = rng(seed); for (let i = 0; i < 3; i++) { const cr = carrot(.45); cr.position.set((R() - .5) * 1.0, 1.85, (R() - .5) * .8); cr.rotation.z = (R() - .5) * .6; g.add(cr); } }
  return g; }
function lamp() { const g = new THREE.Group(); const st = cyl(.08, .08, 5.6, mat('#3a3a3a', { metal: .6 }), 8); st.position.y = 2.8; g.add(st); const bs = cyl(.8, .9, .2, mat('#3a3a3a'), 20); bs.position.y = .1; g.add(bs);
  const shM = new THREE.MeshStandardMaterial({ color: '#fff1cf', emissive: '#ffcf7a', emissiveIntensity: 0, roughness: .8, side: THREE.DoubleSide }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.8, 1.3, 1.5, 24, 1, true), shM); sh.position.y = 5.9; g.add(sh);
  const pl = new THREE.PointLight('#ffc77a', 0, 22, 1.4); pl.position.y = 5.6; g.add(pl);
  g.userData.set = v => { shM.emissiveIntensity = 1.6 * v; pl.intensity = 40 * v; }; return g; }

// ---------- cage (pig scale: guinea pig ~3 units tall). Bedding top y 0, cage x -11..11, z -8..8 ----------
function cage(o = {}) {
  const g = new THREE.Group(); const R = rng(7);
  const tray = box(23.4, 1.6, 17.4, mat('#24b8a8', { rough: .45 }), .3); tray.position.y = -.55; tray.receiveShadow = true; g.add(tray);
  const base = box(24.4, 1.2, 18.4, mat('#6b4fa0', { rough: .6 }), .2); base.position.y = -1.8; g.add(base);
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(22.6, 16.6), mat('#e7c48a', { rough: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.y = .02; bed.receiveShadow = true; g.add(bed);
  const N = o.chips ?? 1400, geo = new THREE.BoxGeometry(.42, .08, .22), im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .95 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cl = new THREE.Color();
  const cols = ['#e9c88f', '#d8ab68', '#f3dcae', '#caa060'];
  for (let i = 0; i < N; i++) { e.set((R() - .5) * .5, R() * 6.28, (R() - .5) * .5); q.setFromEuler(e); m4.compose(new THREE.Vector3((R() - .5) * 22, .05 + R() * .1, (R() - .5) * 16), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, cl.set(cols[i % 4])); }
  im.receiveShadow = true; im.castShadow = true; g.add(im);
  const barM = mat('#a9bde0', { metal: .5, rough: .35 });
  const H = 12; const bar = (x, z) => { const b = cyl(.07, .07, H, barM, 6); b.position.set(x, H / 2, z); g.add(b); };
  for (let x = -11; x <= 11.01; x += .85) bar(x, -8); for (let z = -8; z <= 8.01; z += .85) { bar(-11, z); bar(11, z); }
  for (const y of [H, 6.5]) { const r1 = box(22.2, .14, .14, barM); r1.position.set(0, y, -8); g.add(r1); for (const s of [-1, 1]) { const r2 = box(.14, .14, 16.2, barM); r2.position.set(s * 11, y, 0); g.add(r2); } }
  // wooden hut
  const hut = new THREE.Group(); const wood = mat('#c98b4c', { rough: .7, map: K.plankTex('#c98b4c') }); const hb = box(5, 3.4, 4, wood, .15); hb.position.y = 1.7; hut.add(hb);
  const rs = new THREE.Shape(); rs.moveTo(-3, 0); rs.lineTo(3, 0); rs.lineTo(0, 2.2); rs.lineTo(-3, 0); const rg = new THREE.ExtrudeGeometry(rs, { depth: 4.6, bevelEnabled: false }); rg.translate(0, 0, -2.3);
  const rf = new THREE.Mesh(rg, mat('#ef5a5a', { rough: .6 })); rf.position.y = 3.4; rf.castShadow = true; hut.add(rf);
  const door = new THREE.Mesh(new THREE.CircleGeometry(1.25, 28, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#2a1608' })); door.position.set(0, 0.02, 2.02); hut.add(door);
  hut.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); hut.position.set(-6.2, 0, -4.2); g.add(hut);
  // wheel
  const wh = new THREE.Group(); const tm = mat('#ff6f91', { rough: .4 }); const t1 = new THREE.Mesh(new THREE.TorusGeometry(2.6, .22, 10, 40), tm); wh.add(t1); const t2 = t1.clone(); t2.position.z = 1.6; wh.add(t2);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const rr = cyl(.06, .06, 1.6, mat('#ffffff'), 5); rr.rotation.x = Math.PI / 2; rr.position.set(Math.cos(a) * 2.6, Math.sin(a) * 2.6, .8); wh.add(rr); }
  const ax = cyl(.25, .25, 3.4, mat('#ffffff'), 8); ax.position.set(0, -1.6, -.2); wh.add(ax);
  wh.traverse(m => { if (m.isMesh) m.castShadow = true; }); wh.position.set(7.2, 3.0, -6.6); g.add(wh);
  // water bottle on the back bars
  const bt = new THREE.Group(); const bg = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 3.6, 24), new THREE.MeshStandardMaterial({ color: '#9fdcff', transparent: true, opacity: .55, roughness: .05 })); bt.add(bg);
  const cap = cyl(.5, .6, .5, mat('#e53935'), 16); cap.position.y = -2.0; bt.add(cap); const spout = cyl(.08, .08, 1.4, mat('#cfd8dc', { metal: .9, rough: .2 }), 8); spout.position.set(0, -2.6, .45); spout.rotation.x = .6; bt.add(spout);
  bt.position.set(2.2, 6.2, -7.5); g.add(bt);
  // food bowl
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.2, .9, 28), mat('#ff9eb5', { rough: .3 })); bowl.position.set(4.6, .45, 3.2); bowl.castShadow = true; g.add(bowl);
  for (let i = 0; i < 18; i++) { const p = box(.25, .14, .14, mat('#9ccc65')); p.position.set(4.6 + (R() - .5) * 2, .95, 3.2 + (R() - .5) * 2); p.rotation.y = R() * 3; g.add(p); }
  return g;
}
// pig-scale room around the cage: back wall, window, side table with the speaker on the right
const SPK = [14.6, 3.6, -1.0];
function cageWorld(c, o = {}) {
  const { scene } = c, night = !!o.night; scene.background = new THREE.Color(night ? '#1a2148' : '#ffe6cf');
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), mat(night ? '#3b4675' : '#ffd9bd', { rough: .95 })); wall.position.set(0, 20, -16); wall.receiveShadow = true; scene.add(wall);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), mat(night ? '#344070' : '#ffcfae', { rough: .95 })); side.position.set(30, 20, 0); side.rotation.y = -Math.PI / 2; scene.add(side);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(14, 11), new THREE.MeshBasicMaterial({ map: K.canvasTex(128, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, night ? '#0b1238' : '#7cc8ff'); gr.addColorStop(1, night ? '#2c3f80' : '#d8f1ff'); x.fillStyle = gr; x.fillRect(0, 0, w, h); if (night) { x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(90, 34, 13, 0, 7); x.fill(); x.fillStyle = '#fff'; for (let i = 0; i < 18; i++) x.fillRect((i * 37) % w, (i * 53) % 70, 2, 2); } }) }));
  win.position.set(-8, 16, -15.9); scene.add(win); for (const [x, y, ww, hh] of [[-8, 21.6, 15, .6], [-8, 10.4, 15, .6], [-15.2, 16, .6, 11.8], [-.8, 16, .6, 11.8], [-8, 16, .4, 11]]) { const f = box(ww, hh, .3, mat('#ffffff')); f.position.set(x, y, -15.8); scene.add(f); }
  const tableTop = box(60, .8, 40, mat('#b98a5e', { rough: .6, map: K.plankTex('#b98a5e') })); tableTop.position.set(0, -2.8, 0); tableTop.receiveShadow = true; scene.add(tableTop);
  const cg = cage(o); scene.add(cg);
  const st = box(6, .5, 6, mat('#ffffff', { rough: .5 }), .1); st.position.set(SPK[0], SPK[1] - .25, SPK[2]); st.receiveShadow = true; scene.add(st); const stl = box(5.4, 6, 5.4, mat('#f2e6da', { rough: .6 }), .1); stl.position.set(SPK[0], SPK[1] - 3.5, SPK[2]); scene.add(stl);
  const sp = speaker({ light: night ? 26 : 10 }); sp.position.set(...SPK); scene.add(sp);
  const L = night ? K.interiorLook(scene, { focus: [0, 0, 0], kx: 18, kz: 30, key: 1.15, hemi: .95, keyColor: '#b9c8ff', sky: '#a9b4ff', gnd: '#6a5a7a', shadow: 22 })
    : K.interiorLook(scene, { focus: [0, 0, 0], kx: -16, kz: 30, key: 2.0, hemi: 1.0, shadow: 22 });
  return { L, sp, cg };
}

// ---------- human-scale living room: table with a tiny cage and the speaker ----------
const STAFF = () => K.person({ style: 'cardigan', top: '#ff8a80', inner: '#ffffff', pants: '#3949ab', hair: 'curly', hairColor: '#2b1a10', skin: K.SKIN.brown, lashes: true, glasses: true, shoes: '#ffffff', seed: 1.6 });
const ST = [8.6, 0, -3.4];
const TBL = [3.2, 0, -5.0];  // table centre (top y 3.4)
const MCAGE = [2.2, 3.4, -5.2], MSPK = [5.6, 3.4, -4.6];
function room(c, o = {}) {
  const { scene } = c; scene.background = new THREE.Color('#ffe7d2');
  const sh = K.shell({ w: 34, d: 26, h: 14, wall: '#ffd9bd', floor: '#c99566', floorMap: K.plankTex('#c99566'), window: [-6, 8.4, 8, 5.4] }); scene.add(sh);
  const L = K.interiorLook(scene, { focus: [1, 0, -3], kx: -14, kz: 26, key: 1.9, hemi: 1.0, shadow: 24 });
  const tt = box(9, .4, 4.4, mat('#8d5a3b', { rough: .5 }), .08); tt.position.set(TBL[0], 3.2, TBL[2]); scene.add(tt);
  for (const [x, z] of [[-4, -1.8], [4, -1.8], [-4, 1.8], [4, 1.8]]) { const l = box(.35, 3.0, .35, mat('#6d4330')); l.position.set(TBL[0] + x, 1.5, TBL[2] + z); scene.add(l); }
  const mc = cage({ chips: 500 }); mc.scale.setScalar(.2); mc.position.set(MCAGE[0], MCAGE[1] + .36, MCAGE[2]); scene.add(mc);
  const pig = nibbleton(); pig.scale.setScalar(.2); pig.position.set(MCAGE[0] + .4, MCAGE[1] + .36, MCAGE[2] + .4); scene.add(pig);
  const sp = speaker({ light: 6 }); sp.scale.setScalar(.32); sp.position.set(...MSPK); scene.add(sp);
  const lp = lamp(); lp.position.set(10.2, 0, -8.4); scene.add(lp);
  const sofa = new THREE.Group(); const sm = mat('#5c7cfa', { rough: .8 }); const s1 = box(10, 2.2, 4, sm, .5); s1.position.y = 1.6; sofa.add(s1); const s2 = box(10, 3.6, 1.2, sm, .5); s2.position.set(0, 3.4, -1.6); sofa.add(s2); for (const s of [-1, 1]) { const a = box(1.2, 3, 4, sm, .5); a.position.set(s * 5, 2, 0); sofa.add(a); }
  sofa.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); sofa.position.set(-9, 0, -9.6); scene.add(sofa);
  const pic = K.sign('HOME', 3.4, 2.2, { bg: '#ffffff', color: '#ff8a80', size: 120, border: '#ff8a80' }); pic.position.set(5, 9, -12.7); scene.add(pic);
  const plant = new THREE.Group(); const pot = cyl(.9, .7, 1.6, mat('#ffffff'), 16); pot.position.y = .8; plant.add(pot); for (let i = 0; i < 6; i++) { const lf = sphere(.9, mat('#43a047', { rough: .8 }), 10); lf.scale.set(.5, 1.3, .5); lf.position.set(Math.cos(i) * .5, 2.6 + (i % 2) * .5, Math.sin(i) * .5); lf.rotation.z = Math.cos(i) * .4; plant.add(lf); } plant.position.set(14.5, 0, -10.5); scene.add(plant);
  return { L, sp, pig, mc, lp };
}
// hallway: front door in the back wall (door x -2..2, hinge at x -2), porch outside with the carrot boxes
function hall(c, o = {}) {
  const { scene } = c; scene.background = new THREE.Color('#bfe6ff');
  const wm = mat('#ffd9bd', { rough: .9 });
  const wl = box(14, 14, .5, wm); wl.position.set(-9, 7, -10); scene.add(wl); const wr = box(14, 14, .5, wm); wr.position.set(9, 7, -10); scene.add(wr); const wt = box(4, 6, .5, wm); wt.position.set(0, 11, -10); scene.add(wt);
  for (const s of [-1, 1]) { const sw = box(.5, 14, 24, wm); sw.position.set(s * 16, 7, 2); scene.add(sw); }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(32, 26), mat('#c99566', { map: K.plankTex('#c99566'), rough: .6, unique: true })); fl.rotation.x = -Math.PI / 2; fl.position.z = 2; fl.receiveShadow = true; scene.add(fl);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(6, 8), mat('#ef5a5a', { rough: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, .02, -4); rug.receiveShadow = true; scene.add(rug);
  for (const [x, y, ww, hh] of [[-2.25, 4, .5, 8.2], [2.25, 4, .5, 8.2], [0, 8.05, 5, .5]]) { const f = box(ww, hh, .7, mat('#ffffff')); f.position.set(x, y, -10); scene.add(f); }
  const hinge = new THREE.Group(); hinge.position.set(-2, 0, -10); scene.add(hinge); const dr = box(4, 8, .3, mat('#1e88e5', { rough: .4 }), .08); dr.position.set(2, 4, 0); hinge.add(dr); const kn = sphere(.22, mat('#ffd54f', { metal: .8, rough: .25 }), 12); kn.position.set(3.5, 4, .25); hinge.add(kn);
  const porch = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), mat('#d9d4c8', { rough: .9 })); porch.rotation.x = -Math.PI / 2; porch.position.set(0, .01, -17); porch.receiveShadow = true; scene.add(porch);
  const out = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: K.canvasTex(64, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5ab4ff'); gr.addColorStop(.6, '#bfe6ff'); gr.addColorStop(.62, '#7bd35a'); gr.addColorStop(1, '#5fb848'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }) })); out.position.set(0, 10, -26); scene.add(out);
  const boxes = new THREE.Group(); let k = 0; for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const b = carrotBox(k++, r === 2); b.position.set(-2.6 + i * 1.75, r * 1.52, 0); b.rotation.y = (rng(k)() - .5) * .12; boxes.add(b); } boxes.position.set(0, 0, -12.2); scene.add(boxes);
  const L = K.interiorLook(scene, { focus: [0, 0, -6], kx: -10, kz: 24, key: 1.9, hemi: 1.05, shadow: 24 });
  const sun = new THREE.DirectionalLight('#fff3df', 1.6); sun.position.set(6, 20, -30); sun.target.position.set(0, 0, -12); scene.add(sun, sun.target);
  return { L, hinge, boxes };
}
const pig = (c, x, z, ry = 0, s = 1) => { const p = nibbleton(); p.position.set(x, 0, z); p.rotation.y = ry; p.scale.setScalar(s); c.scene.add(p); return p; };

export const SHOTS = {
  // L0 "The Staff bought a talking speaker."
  staff_speaker(c) {
    const r = room(c); const st = STAFF(); st.position.set(...ST); st.rotation.y = -.5; c.scene.add(st); r.sp.visible = false; const sp2 = speaker({ light: 6 }); sp2.scale.setScalar(.32); c.scene.add(sp2);
    return t => { cam(c, t, [4.2, 6.0, 9.4], [7.6, 4.1, -3.2], 40);
      st.reset(); st.idle(t); const a = st.userData; a.armR.rotation.x = a.armL.rotation.x = -1.05; a.armR.rotation.z = -.32; a.armL.rotation.z = .32; st.blinkAt(t, 'happy');
      const hR = new THREE.Vector3(), hL = new THREE.Vector3(); st.updateMatrixWorld(true); a.armR.children[1].getWorldPosition(hR); a.armL.children[1].getWorldPosition(hL);
      sp2.position.set((hR.x + hL.x) / 2, (hR.y + hL.y) / 2 - .55, (hR.z + hL.z) / 2); sp2.rotation.y = st.rotation.y; r.pig.expr({}); };
  },
  speaker_close(c) {
    const r = room(c); const s = sparkle(c, '#9ff6ff', 30, 4); const ts = .2;
    return t => { c.closeup = true; cam(c, t, [MSPK[0] - 1.0, 6.0, MSPK[2] + 4.4], [MSPK[0], 4.05, MSPK[2]], 36, .08);
      r.sp.userData.set(smooth(ts, ts + .3, t) * (.75 + .25 * Math.sin(t * 9))); s.position.set(MSPK[0], 4.9, MSPK[2]); s.visible = t > ts; s.burst((t - ts) * .7 + .05, 1.4); r.pig.expr({}); };
  },
  // L1 "It does whatever you tell it."
  staff_command(c) {
    const r = room(c); const st = STAFF(); st.position.set(...ST); st.rotation.y = -1.15; c.scene.add(st); const tl = w(c, 'tell', 0, 1.0);
    return t => { cam(c, t, [3.4, 6.0, 9.6], [7.2, 4.1, -3.6], 40);
      st.reset(); st.idle(t); st.point('R'); st.userData.head.rotation.y = -.3; if (t < tl + .3) st.talk(t, 'smile'); else st.setFace('happy');
      r.sp.userData.set(t > .3 ? .6 + .4 * Math.sin(t * 8) : 0); r.lp.userData.set(smooth(tl, tl + .15, t)); r.pig.expr({}); };
  },
  // L2 "Interesting."
  nib_interest(c) {
    const r = cageWorld(c); const p = pig(c, 1.0, 2.6, .25); const s = sparkle(c, '#fff6c8', 20, 2); const ti = .25;
    return t => { c.closeup = true; pigCam(c, t, p, 7.6, .15, { push: .1 });
      p.idle(t); const rz = smooth(ti, ti + .25, t); p.expr({ brows: [-.4 * rz, 1.0 * rz], lid: .35 * rz, blink: p.blinkAt(t + 1.2) });
      s.position.set(1.0 + Math.cos(.25) * .56 + .5, 2.3, 2.6 + 2.3); s.visible = t > ti + .2; s.burst((t - ti - .2) * .6 + .05, 1.2); };
  },
  // L3 "So at three in the morning, I cleared my throat."
  night_cage(c) {
    const r = cageWorld(c, { night: true }); const p = pig(c, -6.2, -1.0, .9); const t3 = w(c, 'three', 0, .4);
    return t => { cam(c, t, [0.5, 4.6, 21.0], [0.0, 0.7, -1.0], 40, .05);
      const u = smooth(.05, c.I.dur, t); p.position.set(lerp(-6.2, -1.2, u), 0, lerp(-1.0, .6, u)); p.idle(t); p.position.y = Math.abs(Math.sin(t * 9)) * .12 * (u < 1 ? 1 : 0);
      p.expr({ brows: [.2, .2], blink: p.blinkAt(t) }); popAt(c, '3:00 AM', '#9ff6ff', [0, 8.5, 0], t3, t, 0, 130); };
  },
  nib_ahem(c) {
    const r = cageWorld(c, { night: true }); const p = pig(c, 5.4, 3.2, .95); const tc = w(c, 'cleared', 0, .2);
    return t => { pigCam(c, t, p, 12.0, -.95, { push: .07 });
      p.idle(t); const puff = smooth(tc - .1, tc + .2, t) * (1 - smooth(tc + .6, tc + 1.0, t)); p.userData.body.scale.y = 1 + .06 * puff; p.userData.body.rotation.x = -.12 * puff;
      p.expr({ brows: [.5, .5], blink: puff > .3 ? 1 : p.blinkAt(t), mouth: puff > .3 ? .35 : 0 }); popAt(c, 'AHEM', WHITE, [7.0, 5.2, 1.4], tc, t, 0, 120); };
  },
  // L4 "Order one carrot."
  nib_order(c) {
    const r = cageWorld(c, { night: true }); const p = pig(c, 5.6, 3.0, .9);
    return t => { pigCam(c, t, p, 11.0, -.75, { push: .05, fov: 36 });
      p.idle(t); const talk = t < c.I.lineEnd ? p.talkAt(t) : 0; p.expr({ brows: [.35, .35], lid: .2, mouth: talk }); r.sp.userData.set(.25 + .1 * Math.sin(t * 4)); };
  },
  // L5 'It said, "Ordering one thousand carrots."'
  speaker_thousand(c) {
    const r = cageWorld(c, { night: true }); const tk = w(c, 'thousand', 0, 1.2); const s = sparkle(c, '#9ff6ff', 40, 6);
    return t => { c.closeup = true; cam(c, t, [SPK[0] - .6, 10.2, SPK[2] + 11.0], [SPK[0], 6.0, SPK[2]], 40, .08, t > tk ? .03 : 0);
      const talking = t > .05 && t < c.I.lineEnd; r.sp.userData.set(talking ? .55 + .45 * Math.abs(Math.sin(t * 11)) : .3);
      s.position.set(SPK[0], SPK[1] + 4.6, SPK[2]); s.visible = t > tk; s.burst((t - tk) * .7 + .05, 3);
      popAt(c, '1,000 CARROTS', '#ffb347', [SPK[0], SPK[1] + 6.2, SPK[2]], tk, t, 0, 112); };
  },
  // L6 "Close enough."
  nib_close_enough(c) {
    const r = cageWorld(c, { night: true }); const p = pig(c, 7.4, 1.0, .55);
    return t => { c.closeup = true; pigCam(c, t, p, 7.6, -.25, { push: .08 });
      p.idle(t); const sh = Math.sin(clamp(t / .5) * Math.PI); p.userData.body.position.y += .12 * sh; p.userData.body.rotation.z = .06 * Math.sin(t * 3);
      p.expr({ brows: [.6, -.2], lid: .5, blink: p.blinkAt(t + .7) }); };
  },
  // L7 "The next morning, the doorbell rang."
  door_walk(c) {
    const h = hall(c); const st = STAFF(); c.scene.add(st); const tr = w(c, 'rang', 0, 1.6);
    return t => { cam(c, t, [5.4, 6.2, 9.6], [.6, 4.2, -6.4], 42, .05);
      const u = smooth(0, c.I.dur - .2, t); st.position.set(lerp(6.0, 1.2, u), 0, lerp(2.0, -6.6, u)); st.rotation.y = Math.atan2(-4.8, -8.6); st.reset(); if (u < .98) st.walk(t, 1, .6); else st.idle(t); st.setFace(t > tr ? 'shock' : 'smile');
      h.hinge.rotation.y = 0; popAt(c, 'DING DONG!', GOLD, [0, 9.6, -9.6], tr, t, 0, 120); };
  },
  // L8 "Twelve boxes. All carrots."
  door_boxes(c) {
    const h = hall(c); const st = STAFF(); st.position.set(2.0, 0, -6.4); st.rotation.y = Math.PI + .45; c.scene.add(st); st.visible = false;
    return t => { cam(c, t, [-1.4, 6.4, 4.6], [.4, 3.4, -11.0], 42, .1);
      h.hinge.rotation.y = 1.7; st.reset(); st.idle(t); st.setFace('shock'); st.userData.armL.rotation.z = -.3; st.userData.armR.rotation.z = .3;
      popAt(c, '12 BOXES', '#ffb347', [0, 6.8, -12.2], .05, t, 0, 120); };
  },
  staff_shock(c) {
    const h = hall(c); const st = STAFF(); st.position.set(1.0, 0, -6.6); st.rotation.y = .15; c.scene.add(st);
    return t => { cam(c, t, [1.6, 5.9, 3.8], [1.0, 4.3, -6.6], 40, .08, .02);
      h.hinge.rotation.y = 1.7; st.reset(); st.idle(t); st.setFace('shock'); st.userData.armL.rotation.z = -2.5; st.userData.armR.rotation.z = 2.5; st.userData.armL.rotation.x = st.userData.armR.rotation.x = -.3; };
  },
  // L9 'The Staff asked, "Who ordered this?"'
  staff_ask(c) {
    const r = room(c); const st = STAFF(); st.position.set(...ST); st.rotation.y = -1.0; c.scene.add(st); const tw = w(c, 'who', 0, .7);
    return t => { cam(c, t, [3.6, 6.0, 9.6], [7.4, 4.2, -3.4], 40);
      st.reset(); st.idle(t); st.shrug(t); st.userData.head.rotation.y = -.35; if (t > tw - .05 && t < c.I.lineEnd) st.talk(t, 'angry'); else st.setFace('angry'); r.sp.userData.set(.2); r.pig.expr({}); };
  },
  // L10 'The speaker said, "Lord Nibbleton."'
  speaker_name(c) {
    const r = room(c); const tl = w(c, 'lord', 0, 1.0); const s = sparkle(c, '#9ff6ff', 40, 8);
    return t => { c.closeup = true; cam(c, t, [MSPK[0] - 1.0, 6.0, MSPK[2] + 4.4], [MSPK[0], 4.05, MSPK[2]], 36, .1);
      const talking = t > tl - .05 && t < c.I.lineEnd + .1; r.sp.userData.set(talking ? .55 + .45 * Math.abs(Math.sin(t * 11)) : .25);
      s.position.set(MSPK[0], 4.9, MSPK[2]); s.visible = t > tl; s.burst((t - tl) * .7 + .05, 1.6); popAt(c, 'LORD NIBBLETON', GOLD, [MSPK[0], 5.5, MSPK[2]], tl, t, 0, 112); r.pig.expr({}); };
  },
  // L11 "She looked at me."
  staff_look(c) {
    const r = room(c); const st = STAFF(); st.position.set(...ST); st.rotation.y = -1.0; c.scene.add(st); r.pig.visible = false;
    return t => { c.closeup = true; cam(c, t, [0.8, 4.9, -2.4], [8.6, 4.6, -3.4], 40, .14);
      const u = smooth(.1, .6, t); st.reset(); st.idle(t); st.rotation.y = lerp(-1.0, -1.62, u); st.userData.head.rotation.y = lerp(-.3, 0, u); st.setFace(u > .5 ? 'angry' : 'shock'); r.sp.userData.set(.15); };
  },
  // L12 "I looked at my carrot."
  nib_carrot(c) {
    const r = cageWorld(c); const p = pig(c, 1.0, 2.6, .2); const cr = carrot(1.0); p.userData.body.add(cr); cr.position.set(.55, 1.28, 2.45); cr.rotation.set(-.35, -.5, 1.45); cr.scale.setScalar(.72);
    const tc = w(c, 'carrot', 0, .9);
    return t => { c.closeup = true; pigCam(c, t, p, 8.0, .2, { push: .08 });
      p.idle(t); const dn = smooth(.1, .5, t); p.userData.body.rotation.x = .16 * dn; const chew = t > tc ? Math.max(0, Math.sin(t * 16)) * .45 : 0;
      p.expr({ brows: [.3, .3], lid: .45 * dn, mouth: chew }); };
  },
  // L13 "Absolutely worth it."
  nib_worth(c) {
    const r = cageWorld(c); const p = pig(c, 1.0, 2.6, .1); const cr = carrot(1.0); p.userData.body.add(cr); cr.position.set(.55, 1.28, 2.45); cr.rotation.set(-.35, -.5, 1.45); cr.scale.setScalar(.72);
    for (let i = 0; i < 5; i++) { const x = carrot(1.0); x.position.set(-4.4 + i * .5, .35, -1.2 + (i % 2) * .6); x.rotation.set(Math.PI / 2, 0, .3 + i * .7); c.scene.add(x); }
    const s = sparkle(c, '#fff6c8', 24, 9); const tw = w(c, 'worth', 0, .7);
    return t => { c.closeup = true; pigCam(c, t, p, 7.4, .05, { push: .1 });
      p.idle(t); const chew = Math.max(0, Math.sin(t * 15)) * .4; p.expr({ brows: [.55, -.1], lid: .55, mouth: t < c.I.lineEnd ? chew : chew * .6 });
      cr.scale.setScalar(.72 * (1 - .25 * smooth(0, c.I.dur, t)));
      s.position.set(1.0 + .56 + .2, 2.4, 2.6 + 2.3); s.visible = t > tw; s.burst((t - tw) * .6 + .05, 1.0);
      c.fx.grade.fade.value = smooth(c.I.dur - .45, c.I.dur, t); };
  },
};
