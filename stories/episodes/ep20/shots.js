// Episode 20: "Captain Burp" — every time Zeke burps, gravity turns off (and the next burp turns it back on).
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { house as house1, car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng, ease } = K;

// ---------- cast ----------
const KS = .78, BS = .42;
const MK = {
  zeke: () => K.person({ style: 'hoodie', top: '#ff7a1a', topDark: '#d95f08', pants: '#2d3a6e', hair: 'spiky', hairColor: '#1a1110', skin: K.SKIN.brown, shoes: '#ffffff', seed: .3 }),
  dad: () => K.person({ top: '#26a69a', pants: '#455a64', hair: 'default', hairColor: '#24160f', skin: K.SKIN.brown, glasses: true, shoes: '#3e2723', seed: 1.9 }),
  mom: () => K.person({ style: 'cardigan', top: '#ab47bc', inner: '#ffffff', pants: '#37474f', hair: 'ponytail', hairColor: '#24160f', bowColor: '#ffd54f', skin: K.SKIN.brown, lashes: true, shoes: '#6a1b9a', seed: 1.2 }),
  baby: () => K.person({ top: '#ff8fc8', pants: '#ff8fc8', hair: 'none', skin: K.SKIN.brown, lashes: true, shoes: '#ffffff', seed: 2.6 }),
  teach: () => K.person({ style: 'cardigan', top: '#5c6bc0', inner: '#ffffff', pants: '#3e2723', hair: 'bun', hairColor: '#8a4b22', skin: K.SKIN.light, lashes: true, glasses: true, shoes: '#212121', seed: 2.2 }),
  anchor: () => K.person({ style: 'suit', top: '#c62828', pants: '#263238', hair: 'default', hairColor: '#d9a441', skin: K.SKIN.light, lashes: true, tie: '#ffffff', shoes: '#111', seed: 3.1 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', RED = '#ff8a80', BLU = '#8fd8ff', ORG = '#ffb74d', PNK = '#ff9ad5', PUR = '#d1b3ff';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
function whiteSole(p) { p.traverse(m => { if (m.isMesh && m.material?.color && m.material.color.getHexString() === '3a3a3a' && Math.abs(m.position.y + 1.98) < .01) { m.material = m.material.clone(); m.material.color.set('#f2f2f2'); } }); return p; }
function babyHair(p) { const h = p.userData.head; const hm = mat('#24160f', { rough: .6 }); const tuft = sphere(.32, hm, 12); tuft.scale.set(1, .8, 1); tuft.position.set(0, 1.62, .1); h.add(tuft);
  const bow = new THREE.Group(); const bm = mat('#ffd54f', { rough: .4 }); for (const s of [-1, 1]) { const b = box(.42, .34, .16, bm, .08); b.position.set(s * .26, 0, 0); b.rotation.z = s * .3; bow.add(b); } const k = box(.16, .16, .18, bm, .05); bow.add(k); bow.position.set(.45, 1.62, .35); h.add(bow);
  h.traverse(m => { if (m.isMesh) m.castShadow = true; }); return p; }
const zeke = (c, x, y, z, ry = 0) => add(c, whiteSole(MK.zeke()), x, y, z, ry, KS);
const dad = (c, x, y, z, ry = 0) => add(c, MK.dad(), x, y, z, ry, 1.0);
const mom = (c, x, y, z, ry = 0) => add(c, MK.mom(), x, y, z, ry, 1.0);
const baby = (c, x, y, z, ry = 0) => add(c, whiteSole(babyHair(MK.baby())), x, y, z, ry, BS);
const teach = (c, x, y, z, ry = 0) => add(c, MK.teach(), x, y, z, ry, 1.0);
const kid = (c, i, x, y, z, ry, s = KS) => add(c, S.CAST.kid(i), x, y, z, ry, s);
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .2, .5), age: t - t0, size }); }
function cam(c, t, p, l, fov = 42, push = .07, shake = 0) { const q = p.map((v, i) => v + (l[i] - v) * push); c.cam([{ t: 0, p, l, fov }, { t: c.I.dur, p: q, l: [l[0], l[1] + .1, l[2]], fov }], t, shake); }
function frame(c, t, pts, o = {}) {
  const az = o.az ?? 0, fov = o.fov ?? 40, fy = o.fy ?? .37, hy = o.hy ?? 4.4, m = o.margin ?? 1.9;
  let cx = 0, cz = 0; pts.forEach(p => { cx += p[0]; cz += p[1]; }); cx = cx / pts.length + (o.dx || 0); cz = cz / pts.length + (o.dz || 0);
  const rx = Math.cos(az), rz = -Math.sin(az), fx = Math.sin(az), fz = Math.cos(az); const tv = Math.tan(fov * Math.PI / 360), th = tv * .5625;
  let d = o.minD ?? 11.5; pts.forEach(p => { const lat = Math.abs((p[0] - cx) * rx + (p[1] - cz) * rz), dd = (p[0] - cx) * fx + (p[1] - cz) * fz; d = Math.max(d, (lat + m) / th + dd); });
  d = d * (o.zoom ?? 1); const ly = hy - (.5 - fy) * 2 * d * tv; const cy = ly + d * (o.tilt ?? .09);
  cam(c, t, [cx + fx * d, cy, cz + fz * d], [cx, ly, cz], fov, o.push ?? .05, o.shake || 0);
}
function setCounter(c, v, tp, t) { c.ov.counter = { value: v, dir: 1, pop: t > tp ? Math.max(0, 1 - (t - tp) / .2) : 0 }; }
function holdIn(p, obj, side = 'R', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return obj; }
function bill() { const b = K.sign('$5', 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }
function sitDown(p, s, y = 0) { p.sit(); p.position.y = y - 1.52 * s; }
function sparks(c, seed = 1, color = '#fff3a0', n = 44) { const sp = K.sparkles(n, color, seed); sp.visible = false; c.scene.add(sp);
  return (t, t0, pos, spread = 4) => { const a = t - t0; if (a < 0 || a > 1.0) { sp.visible = false; return; } sp.visible = true; sp.position.set(...pos); sp.burst(a + .03, spread); }; }
const shadowAll = g => { g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; };
// floating pose: arms out, legs paddling, a slow tumble; a = 0..1 how "floaty"
function floatPose(p, t, a = 1, seed = 0, face = 'shock') { const u = p.userData; p.reset();
  u.armL.rotation.z = -(.4 + 1.8 * a) - Math.sin(t * 5 + seed) * .35 * a; u.armR.rotation.z = (.4 + 1.8 * a) + Math.sin(t * 5.3 + seed) * .35 * a;
  u.legL.rotation.x = Math.sin(t * 4 + seed) * .55 * a; u.legR.rotation.x = -Math.sin(t * 4 + seed) * .55 * a; u.torso.rotation.z = Math.sin(t * 1.3 + seed) * .12 * a; u.head.rotation.z = Math.sin(t * 2 + seed) * .1 * a;
  if (face) p.setFace(face); }
// a burp: big wobbly ring shock-wave plus soda bubbles
function burpFx(c, seed = 1, col = '#bfefff') { const g = new THREE.Group(); const rm = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide });
  const rings = [0, 1, 2].map(i => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .09, 10, 64), rm.clone()); g.add(r); return r; }); g.visible = false; c.scene.add(g); 
  return (t, t0, pos, size = 6, face) => { const a = t - t0; if (a < 0 || a > .9) { g.visible = false; return; } g.visible = true; g.position.set(...pos); if (face) g.quaternion.copy(c.camera.quaternion);
    rings.forEach((r, i) => { const k = clamp((a - i * .12) / .6); r.scale.setScalar(.3 + size * Math.pow(k, .6)); r.material.opacity = .85 * (1 - k); r.visible = k > 0 && k < 1; }); }; }
function sodaCan(col = '#e53935', label = 'FIZZ') { const g = new THREE.Group(); const tex = K.signTex(label, { bg: col, color: '#ffffff', size: 150, w: 512, h: 256 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, 1.0, 28), [new THREE.MeshStandardMaterial({ map: tex, roughness: .25, metalness: .3 }), mat('#d6dbe0', { metal: .9, rough: .2 }), mat('#d6dbe0', { metal: .9, rough: .2 })]); g.add(body);
  const top = cyl(.3, .34, .1, mat('#cfd8dc', { metal: .9, rough: .2 }), 28); top.position.y = .55; g.add(top); return shadowAll(g); }
function pancake(s = 1) { const g = new THREE.Group(); const p = cyl(.95 * s, .95 * s, .22 * s, mat('#e0a24a', { rough: .55 }), 28); g.add(p); const tp = cyl(.82 * s, .82 * s, .04, mat('#b8742c', { rough: .6 }), 28); tp.position.y = .12 * s; g.add(tp); return shadowAll(g); }
function pancakeStack(n = 4) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const p = pancake(1); p.position.y = i * .24; g.add(p); } const bt = box(.5, .25, .5, mat('#fff176', { rough: .3 }), .08); bt.position.y = n * .24 + .05; g.add(bt);
  const sy = cyl(.88, .9, .06, mat('#a0521c', { rough: .15 }), 28); sy.position.y = n * .24 - .08; g.add(sy); return shadowAll(g); }
function plate() { const p = cyl(1.3, 1.1, .12, mat('#ffffff', { rough: .25 }), 28); p.castShadow = true; return p; }
function chair(col = '#ff7043') { const g = new THREE.Group(); const m = mat(col, { rough: .5 }); const st = box(2.2, .3, 2.2, m, .08); st.position.y = 2.2; g.add(st); const bk = box(2.2, 2.4, .3, m, .08); bk.position.set(0, 3.4, -1.0); g.add(bk);
  for (const [x, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) { const l = box(.22, 2.1, .22, mat('#8d6e63')); l.position.set(x, 1.05, z); g.add(l); } return shadowAll(g); }
function dog() { const g = new THREE.Group(); const fur = mat('#e6a64a', { rough: .75 }), dk = mat('#b9772b', { rough: .75 }), wh = mat('#fff3df', { rough: .7 });
  const body = box(1.6, 1.4, 3.0, fur, .4); body.position.y = 1.9; g.add(body); const belly = box(1.2, .3, 2.2, wh, .12); belly.position.set(0, 1.25, 0); g.add(belly);
  const head = new THREE.Group(); head.position.set(0, 2.9, 1.7); g.add(head); const sk = box(1.4, 1.3, 1.3, fur, .35); head.add(sk); const sn = box(.8, .6, .7, wh, .2); sn.position.set(0, -.25, .8); head.add(sn);
  const nose = box(.32, .24, .2, mat('#2b1a10', { rough: .3 }), .08); nose.position.set(0, -.08, 1.18); head.add(nose);
  const tongue = box(.3, .08, .4, mat('#ff7a9a', { rough: .4 }), .04); tongue.position.set(0, -.58, .95); tongue.rotation.x = .5; head.add(tongue);
  for (const s of [-1, 1]) { const e = sphere(.13, mat('#1a1110', { rough: .2 }), 10); e.position.set(s * .33, .22, .66); head.add(e); const hl = sphere(.045, mat('#ffffff', { emissive: '#ffffff', ei: .5 }), 6); hl.position.set(s * .33 + .04, .27, .77); head.add(hl);
    const ear = new THREE.Group(); ear.position.set(s * .72, .45, -.1); const eb = box(.3, 1.0, .7, dk, .14); eb.position.y = -.45; ear.add(eb); head.add(ear); head.userData['ear' + (s < 0 ? 'L' : 'R')] = ear; }
  const legs = []; for (const [x, z] of [[-.5, 1.0], [.5, 1.0], [-.5, -1.0], [.5, -1.0]]) { const l = new THREE.Group(); l.position.set(x, 1.4, z); const lb = box(.45, 1.2, .45, fur, .14); lb.position.y = -.6; l.add(lb); const pw = box(.5, .25, .55, wh, .1); pw.position.set(0, -1.2, .05); l.add(pw); g.add(l); legs.push(l); }
  const tail = new THREE.Group(); tail.position.set(0, 2.3, -1.5); const tb = box(.3, .3, 1.2, fur, .12); tb.position.set(0, .3, -.5); tb.rotation.x = .6; tail.add(tb); g.add(tail);
  const col = box(1.5, .3, .5, mat('#e53935', { rough: .4 }), .1); col.position.set(0, 2.35, 1.15); g.add(col);
  g.userData = { head, legs, tail }; g.paddle = t => { legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 9 + (i % 2) * Math.PI + (i > 1 ? 1.2 : 0)) * .7; }); head.userData.earL.rotation.z = -.4 - Math.sin(t * 7) * .4; head.userData.earR.rotation.z = .4 + Math.sin(t * 7) * .4; tail.rotation.y = Math.sin(t * 12) * .6; };
  return shadowAll(g); }
const cowTex = () => K.canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); const r = rng(7); x.fillStyle = '#1f1f24'; for (let i = 0; i < 9; i++) { x.beginPath(); const cx = r() * W, cy = r() * H; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28, rr = 40 + r() * 50; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); } });
let COWT = null;
function cow() { const g = new THREE.Group(); COWT = COWT || cowTex(); const hide = new THREE.MeshStandardMaterial({ map: COWT, roughness: .7 });
  const body = box(2.4, 2.0, 4.2, hide, .45); body.position.y = 2.6; g.add(body);
  const head = new THREE.Group(); head.position.set(0, 3.4, 2.5); g.add(head); const hd = box(1.6, 1.5, 1.5, hide, .35); head.add(hd); const mz = box(1.5, .8, .6, mat('#ffb3c1', { rough: .5 }), .25); mz.position.set(0, -.4, .85); head.add(mz);
  for (const s of [-1, 1]) { const n = sphere(.1, mat('#7a3b4a'), 8); n.position.set(s * .3, -.35, 1.16); head.add(n); const e = sphere(.15, mat('#111', { rough: .2 }), 10); e.position.set(s * .45, .25, .76); head.add(e);
    const hl = sphere(.05, mat('#fff', { emissive: '#fff', ei: .5 }), 6); hl.position.set(s * .45 + .05, .31, .88); head.add(hl);
    const hn = new THREE.Mesh(new THREE.ConeGeometry(.15, .6, 10), mat('#fff3d6', { rough: .4 })); hn.position.set(s * .6, .95, 0); hn.rotation.z = -s * .5; head.add(hn); const ear = box(.6, .25, .35, hide, .1); ear.position.set(s * .95, .45, -.1); ear.rotation.z = -s * .3; head.add(ear); }
  const legs = []; for (const [x, z] of [[-.75, 1.4], [.75, 1.4], [-.75, -1.4], [.75, -1.4]]) { const l = new THREE.Group(); l.position.set(x, 1.7, z); const lb = box(.6, 1.5, .6, mat('#ffffff', { rough: .7 }), .15); lb.position.y = -.75; l.add(lb); const hf = box(.64, .3, .64, mat('#3e2723'), .08); hf.position.y = -1.55; l.add(hf); g.add(l); legs.push(l); }
  const ud = sphere(.45, mat('#ffb3c1'), 12); ud.position.set(0, 1.55, -.8); ud.scale.y = .7; g.add(ud); const bell = sphere(.28, mat('#ffd54f', { metal: .8, rough: .25 }), 12); bell.position.set(0, 2.55, 2.5); g.add(bell);
  g.userData = { head, legs }; g.kick = t => legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 6 + i * 1.7) * .5; }); return shadowAll(g); }
function whale(s = 1) { const g = new THREE.Group(); const bm = mat('#3d7bd8', { rough: .45 }), wm = mat('#e8f1ff', { rough: .5 });
  const body = sphere(2.2, bm, 32); body.scale.set(1, .85, 1.9); g.add(body); const belly = sphere(2.0, wm, 28); belly.scale.set(.85, .6, 1.75); belly.position.y = -.55; g.add(belly);
  const tail = new THREE.Group(); tail.position.set(0, .2, -3.8); const ts = cyl(.5, .9, 2.2, bm, 16); ts.rotation.x = Math.PI / 2; ts.position.z = -.6; tail.add(ts);
  for (const sx of [-1, 1]) { const f = box(2.0, .25, 1.0, bm, .12); f.position.set(sx * 1.0, 0, -1.7); f.rotation.y = sx * .35; tail.add(f); } g.add(tail);
  for (const sx of [-1, 1]) { const fl = box(1.4, .2, .8, bm, .1); fl.position.set(sx * 2.0, -.6, .8); fl.rotation.z = sx * -.5; g.add(fl); const e = sphere(.24, mat('#111', { rough: .2 }), 10); e.position.set(sx * 1.55, .2, 2.8); g.add(e); const hl = sphere(.08, mat('#fff', { emissive: '#fff', ei: .6 }), 6); hl.position.set(sx * 1.62, .3, 3.0); g.add(hl); }
  const sm = new THREE.Mesh(new THREE.TorusGeometry(.9, .07, 6, 20, Math.PI * .8), mat('#173b72')); sm.position.set(0, -.25, 3.95); sm.rotation.set(0, 0, Math.PI * 1.1); g.add(sm);
  g.userData = { tail }; g.scale.setScalar(s); return shadowAll(g); }
function earthTex() { return K.canvasTex(2048, 1024, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1b5fc4'); gr.addColorStop(.5, '#2a86e8'); gr.addColorStop(1, '#1b5fc4'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  const r = rng(21); const blob = (cx, cy, s, col) => { x.fillStyle = col; x.beginPath(); const n = 22; for (let k = 0; k <= n; k++) { const a = k / n * 6.28, rr = s * (.7 + .5 * Math.sin(a * 3 + cx) * .5 + r() * .35); x.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); } x.fill(); };
  const lands = [[300, 330, 150], [470, 560, 120], [860, 300, 170], [980, 520, 150], [1180, 380, 120], [1500, 300, 190], [1640, 520, 120], [1420, 690, 100], [700, 760, 90], [1850, 420, 80]];
  lands.forEach(([cx, cy, s]) => { blob(cx, cy, s * 1.08, '#e8d38c'); blob(cx, cy, s, '#3fae4a'); for (let i = 0; i < 4; i++) blob(cx + (r() - .5) * s, cy + (r() - .5) * s * .6, s * .32, i % 2 ? '#2f8f3c' : '#5cc65a'); });
  x.fillStyle = '#f4fbff'; x.fillRect(0, 0, W, 60); x.fillRect(0, H - 70, W, 70); for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(r() * W, 60, 20 + r() * 30, 0, 7); x.fill(); x.beginPath(); x.arc(r() * W, H - 70, 20 + r() * 30, 0, 7); x.fill(); } }); }
function cloudTex() { return K.canvasTex(2048, 1024, (x, W, H) => { x.clearRect(0, 0, W, H); const r = rng(33); for (let i = 0; i < 150; i++) { const cx = r() * W, cy = 120 + r() * (H - 240), s = 10 + r() * 30; const g = x.createRadialGradient(cx, cy, 0, cx, cy, s); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, s * 2.2, s, 0, 0, 7); x.fill(); } }); }
function earth(c, R, pos) { const g = new THREE.Group(); const e = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshStandardMaterial({ map: earthTex(), roughness: .65, metalness: 0 })); g.add(e);
  const cl = new THREE.Mesh(new THREE.SphereGeometry(R * 1.012, 96, 64), new THREE.MeshStandardMaterial({ map: cloudTex(), transparent: true, opacity: .55, depthWrite: false, roughness: 1 })); g.add(cl);
  const at = new THREE.Mesh(new THREE.SphereGeometry(R * 1.06, 64, 48), new THREE.MeshBasicMaterial({ color: '#7cc6ff', transparent: true, opacity: .28, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(at);
  g.position.set(...pos); c.scene.add(g); g.userData = { e, cl }; return g; }
function spaceSet(c, o = {}) { const { scene } = c; scene.background = new THREE.Color('#03040c'); scene.fog = null;
  const r = rng(o.seed || 5), pos = [], col = []; for (let i = 0; i < 4000; i++) { const th = r() * 6.28, ph = Math.acos(2 * r() - 1); pos.push(Math.sin(ph) * Math.cos(th) * 850, Math.cos(ph) * 850, Math.sin(ph) * Math.sin(th) * 850); const b = .6 + r() * .4; col.push(b, b, b * (.9 + r() * .1)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false })));
  const hemi = new THREE.HemisphereLight('#bcd8ff', '#2a3a6a', .4); scene.add(hemi); const sun = new THREE.DirectionalLight('#fff4e0', 2.2); sun.position.set(60, 50, 80); sun.target.position.set(0, 0, 0); sun.castShadow = true; K.setShadow(sun, 20); scene.add(sun, sun.target);
  const neb = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), new THREE.MeshBasicMaterial({ map: K.canvasTex(512, 256, (x, W, H) => { for (let i = 0; i < 6; i++) { const g = x.createRadialGradient(80 + i * 70, 128 + Math.sin(i) * 40, 0, 80 + i * 70, 128, 120); g.addColorStop(0, i % 2 ? 'rgba(160,90,255,.35)' : 'rgba(80,160,255,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); } }), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  neb.position.set(0, 260, -700); scene.add(neb); c.autoExposure = false; c.fx.renderer.toneMappingExposure = .82; c.relight = false; return { sun }; }
// little toy town bits that peel off the planet
function miniHouse(col, roof) { const g = new THREE.Group(); const b = box(1, .8, 1, mat(col, { rough: .7 }), .05); b.position.y = .4; g.add(b); const rf = new THREE.Mesh(new THREE.ConeGeometry(.82, .6, 4), mat(roof, { rough: .6 })); rf.position.y = 1.1; rf.rotation.y = Math.PI / 4; g.add(rf); return g; }
// kitchen with a ceiling (kitchen shell is 13 tall)
const TBL = [0, 0, 1], TOPY = 3.7;
function kitchenC(c) { const r = S.kitchen(c); c.scene.children.forEach(o => { if (o.isMesh && Math.abs(o.position.x - 1.8) < .01 && Math.abs(o.position.y - 4.7) < .01) o.visible = false; });
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; c.scene.add(ceil);
  const lampC = cyl(1.6, 1.2, .5, mat('#ffffff', { emissive: '#fff3c0', ei: .6 }), 24); lampC.position.set(0, 12.75, 1); c.scene.add(lampC);
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.2), new THREE.MeshStandardMaterial({ map: K.tileTex('#e1f5fe', '#ffffff', 16), roughness: .3 })); tiles.position.set(-2, 6.0, -11.7); c.scene.add(tiles);
  return r; }
function tableBits(c) { const P = [[-1.6, -.9], [1.7, -.9], [2.3, 1.6]].map(([x, z]) => { const p = plate(); p.position.set(x, TOPY, z + 1); c.scene.add(p); return p; });
  const st = pancakeStack(5); st.position.set(-1.6, TOPY + .1, .1); c.scene.add(st); const cn = sodaCan(); cn.position.set(2.9, TOPY + .5, 3.0); c.scene.add(cn);
  const jug = cyl(.5, .55, 1.6, mat('#ffffff', { rough: .2 }), 20); jug.position.set(.2, TOPY + .8, -.6); c.scene.add(jug); const oj = cyl(.46, .5, 1.0, mat('#ffa726', { rough: .2 }), 20); oj.position.set(.2, TOPY + .55, -.6); c.scene.add(oj);
  return { plates: P, stack: st, can: cn, jug, oj }; }
// classroom with floating-ready desks
function classSet(c) { return S.classroom(c, { board: 'Science Day', board2: 'What is gravity?' }); }
// fair on Main Street (town set road runs along z; houses at x +-28)
function fairSet(c) { const R = S.town(c); const { scene } = c;
  const booth = new THREE.Group(); const ctr = box(10, 3.4, 3, mat('#ffffff', { rough: .5 }), .15); ctr.position.y = 1.7; booth.add(ctr); const strp = box(10.1, .7, 3.1, mat('#e53935')); strp.position.y = 2.9; booth.add(strp);
  for (let i = 0; i < 8; i++) { const a = box(1.25, .35, 4, mat(i % 2 ? '#ffffff' : '#e53935', { rough: .5 })); a.position.set(-4.4 + i * 1.25, 7.2, .5); a.rotation.x = .3; booth.add(a); }
  for (const x of [-4.8, 4.8]) { const p = cyl(.18, .18, 7.4, mat('#eceff1'), 8); p.position.set(x, 3.7, -1.2); booth.add(p); }
  const sg = K.sign('TOWN FAIR', 8.6, 1.7, { bg: '#ffeb3b', color: '#d81b60', size: 130, border: '#d81b60' }); sg.position.set(0, 8.8, -.9); booth.add(sg); booth.position.set(0, 0, -44); scene.add(shadowAll(booth));
  const wheel = new THREE.Group(); const rim = new THREE.Mesh(new THREE.TorusGeometry(14, .45, 10, 64), mat('#ff4081', { rough: .4 })); wheel.add(rim); for (let i = 0; i < 12; i++) { const s = box(.25, 28, .25, mat('#ffffff')); s.rotation.z = i * Math.PI / 12; wheel.add(s);
    const cab = box(2.4, 2.0, 2.0, mat(['#ffd54f', '#4fc3f7', '#69f0ae', '#b388ff'][i % 4], { rough: .4 }), .3); cab.position.set(Math.cos(i * Math.PI / 6) * 14, Math.sin(i * Math.PI / 6) * 14 - 1.4, 0); wheel.add(cab); }
  for (const s of [-1, 1]) { const leg = box(.6, 19, .6, mat('#eceff1')); leg.position.set(s * 4.5, -8.5, 0); leg.rotation.z = s * .25; wheel.add(leg); }
  wheel.position.set(-16, 17.5, -80); scene.add(shadowAll(wheel));
  ['#ff5252', '#40c4ff', '#ffd740', '#69f0ae', '#e040fb'].forEach((cc, i) => { const b = K.balloon(cc, 7 + (i % 3)); b.position.set((i % 2 ? 1 : -1) * (6.5 + i * .4), 0, -40 + i * 1.6); scene.add(b); });
  scene.add(K.stringLights([-9, 9, -38], [9, 9, -38], 20, 1.4)); scene.add(K.stringLights([-9, 9, -30], [9, 9, -30], 20, 1.4));
  return { ...R, wheel }; }
function bigCup() { const g = new THREE.Group(); const tex = K.canvasTex(1024, 512, (x, W, H) => { x.fillStyle = '#e53935'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff'; x.fillRect(0, 40, W, 26); x.fillRect(0, H - 66, W, 26);
    x.font = '700 120px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = '#8e0000'; for (const [txt, y] of [['MEGA', H * .37], ['SODA', H * .63]]) { x.strokeText(txt, W / 2, y); x.fillText(txt, W / 2, y); } });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.1, 4.6, 32, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: .4, side: THREE.DoubleSide })); body.position.y = 2.3; g.add(body);
  const bt = cyl(1.1, 1.1, .1, mat('#e53935'), 32); bt.position.y = .05; g.add(bt); const lid = cyl(1.6, 1.6, .25, mat('#ffffff', { rough: .3 }), 32); lid.position.y = 4.68; g.add(lid);
  return shadowAll(g); }
// a straw piece between two world points
function rod(c, r = .13, col = '#ff80ab') { const m = cyl(r, r, 1, mat(col, { rough: .4 }), 12); m.castShadow = true; c.scene.add(m); const A = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  return (a, b) => { A.set(...a); B.set(...b); const d = B.clone().sub(A); m.scale.set(1, d.length() + .1, 1); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(up, d.normalize()); }; }
function cape(p) { const cp = new THREE.Group(); const cm = mat('#e53935', { rough: .55 }); const cl = box(2.4, 3.6, .14, cm, .06); cl.position.set(0, -1.8, 0); cp.add(cl);
  const em = new THREE.Mesh(new THREE.CircleGeometry(.62, 28), mat('#ffd54f', { rough: .4 })); em.position.set(0, -1.6, -.08); em.rotation.y = Math.PI; cp.add(em);
  const lt = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshStandardMaterial({ map: K.signTex('B', { bg: '#ffd54f', color: '#c62828', size: 220, w: 256, h: 256 }), roughness: .5 })); lt.position.set(0, -1.6, -.09); lt.rotation.y = Math.PI; cp.add(lt);
  cp.position.set(0, 2.0, -.58); p.userData.torso.add(cp); cp.traverse(m => { if (m.isMesh) m.castShadow = true; }); return cp; }
function cashStack() { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.castShadow = true; return s; }
// floating ground chunk with a house on it
function islandHouse(i) { const g = new THREE.Group(); const cols = ['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff', '#fdffb6'], roofs = ['#ef476f', '#118ab2', '#06d6a0', '#8338ec', '#ff8500'];
  const h = house1({ color: cols[i % 5], roof: roofs[i % 5], door: roofs[(i + 2) % 5], w: 12, h: 7, trim: '#ffffff' }); h.userData.windows?.forEach(wd => { wd.material.emissiveIntensity = 0; wd.material.color.set('#a9dcff'); }); if (h.userData.porchLight) h.userData.porchLight.visible = false; g.add(h);
  const gr = cyl(10, 4, 5, mat('#8d5a3b', { rough: .9 }), 9); gr.position.y = -2.6; g.add(gr); const top = cyl(10.05, 10.05, .5, mat('#6cc644', { rough: .9 }), 9); top.position.y = -.2; g.add(top); return shadowAll(g); }
function puffCloud(s = 1, seed = 1) { const g = new THREE.Group(); const m = mat('#ffffff', { rough: 1, emissive: '#ffffff', ei: .25 }); const r = rng(seed); for (let i = 0; i < 6; i++) { const sp = sphere(2.4 + r() * 1.6, m, 18); sp.position.set((i - 2.5) * 2.6, r() * 1.4, (r() - .5) * 2.4); sp.scale.y = .72; g.add(sp); } g.scale.setScalar(s); return g; }
function skySet(c, o = {}) { const { scene } = c; scene.add(K.skyDome(o.top || '#2f8fff', o.mid || '#8fd0ff', o.bot || '#e8f6ff', { clouds: 20 })); K.dayLook(scene, { focus: [0, 0, 0], shadow: 40, near: 200, far: 900, hemi: 1.0 }); }
// sea for the whale shots
function seaSet(c) { const { scene } = c; scene.add(K.skyDome('#2f8fff', '#9ad7ff', '#e3f4ff', { clouds: 18 })); K.dayLook(scene, { focus: [0, 0, 0], shadow: 50, near: 200, far: 1000 });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400, 1, 1), new THREE.MeshStandardMaterial({ color: '#1e88e5', roughness: .18, metalness: .1, envMapIntensity: 1.2, map: K.canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#2b8fe8'; x.fillRect(0, 0, W, H); const r = rng(3); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3; for (let i = 0; i < 90; i++) { const px = r() * W, py = r() * H; x.beginPath(); x.arc(px, py, 10 + r() * 14, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); } }, [60, 60]) }));
  sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; scene.add(sea);
  const isl = new THREE.Group(); const sand = cyl(18, 22, 2, mat('#f3dc9a', { rough: .9 }), 32); sand.position.y = .2; isl.add(sand); for (let i = 0; i < 3; i++) { const p = K.palm(12 + i * 2, rng(i + 3)); p.position.set(-6 + i * 6, 1, -4 + (i % 2) * 5); isl.add(p); } isl.position.set(-70, 0, -160); scene.add(isl); }
function waterBall(r) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#1a9ef0', transparent: true, opacity: .55, roughness: .05, metalness: .1, envMapIntensity: 1.6, emissive: '#0b4f8a', emissiveIntensity: .25, depthWrite: false });
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), m); g.add(s); const hl = new THREE.Mesh(new THREE.SphereGeometry(r * .18, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7 })); hl.position.set(-r * .45, r * .55, r * .62); hl.scale.set(1, .6, .3); g.add(hl); g.userData.s = s; return g; }
function fish(col) { const g = new THREE.Group(); const b = sphere(.5, mat(col, { rough: .4 }), 12); b.scale.set(.6, .8, 1.3); g.add(b); const t = new THREE.Mesh(new THREE.ConeGeometry(.45, .7, 4), mat(col)); t.rotation.x = Math.PI / 2; t.position.z = -.85; g.add(t); return g; }
function wobble(o, t, k = 1, seed = 0) { const a = Math.sin(t * 4 + seed) * .07 * k; o.scale.set(1 + a, 1 - a, 1 + a * .5); }
// news studio
function studio(c, l1, l2) { const { scene } = c; scene.background = new THREE.Color('#0d1b3d');
  const sh = K.shell({ w: 40, d: 26, h: 16, wall: '#16306b', floor: '#1d2b52', floorMap: K.tileTex('#22356a', '#1a2a55', 10) }); scene.add(sh);
  const L = K.interiorLook(scene, { focus: [0, 3, -6], kx: -14, kz: 26, key: 2.4, hemi: .9, sky: '#d8e6ff', gnd: '#405080', shadow: 20 });
  const tex = K.canvasTex(1100, 800, (x, W, H) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#ff7ab8'); g.addColorStop(1, '#7c4dff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(i * 100, H * .5 + Math.sin(i * 1.7) * 260, 50 + (i % 3) * 25, 0, 7); x.fill(); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const [txt, y, sz] of [[l1, H * .36, 170], [l2, H * .68, 190]]) { let f = sz; x.font = `700 ${f}px Fredoka`; while (x.measureText(txt).width > W * .88) { f -= 6; x.font = `700 ${f}px Fredoka`; }
      x.lineWidth = 24; x.strokeStyle = '#2a0a4a'; x.strokeText(txt, W / 2, y); x.fillStyle = '#ffeb3b'; x.fillText(txt, W / 2, y); } });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 6.4), new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: .5, roughness: .4 })); scr.position.set(-1.3, 8.4, -12.5); scene.add(scr);
  const bz = box(9.6, 7.2, .3, mat('#0a1230', { rough: .3 })); bz.position.set(-1.3, 8.4, -12.75); scene.add(bz);
  const banner = K.sign('BREAKING NEWS', 8.8, 1.2, { bg: '#ffeb3b', color: '#c62828', size: 120, border: '#c62828' }); banner.position.set(-1.3, 4.45, -12.45); scene.add(banner);
  const desk = new THREE.Group(); const dk = box(9, 3.4, 3.4, mat('#e3ecff', { rough: .25, metal: .2 }), .3); dk.position.y = 1.7; desk.add(dk); const stp = box(9.1, .7, 3.5, mat('#e53935', { rough: .4 })); stp.position.y = 2.6; desk.add(stp);
  const nm = K.sign('NEWS 7', 4.0, 1.0, { bg: '#e53935', color: '#ffffff', size: 120 }); nm.position.set(0, 1.3, 1.75); desk.add(nm); desk.position.set(-9, 0, -7); desk.rotation.y = .4; scene.add(shadowAll(desk));
  for (const x of [-16, 14]) { const lt = cyl(.6, .9, 1.2, mat('#222', { rough: .4 }), 16); lt.position.set(x, 13, -8); scene.add(lt); }
  return { L }; }
// high chair for the baby, next to the kitchen table
const HC = [-6.6, 4.8], ZP = [-5.4, -0.4];
function highChair(c, P) { const hc = new THREE.Group(); const hm = mat('#ffffff', { rough: .3 }); const seat = box(2.0, .3, 2.0, hm, .08); seat.position.y = 3.2; hc.add(seat); const tray = box(2.4, .2, 1.2, mat('#ffcc80', { rough: .4 }), .06); tray.position.set(0, 4.4, 1.2); hc.add(tray);
  for (const [x, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) { const l = cyl(.1, .14, 3.2, mat('#90a4ae'), 8); l.position.set(x * 1.1, 1.6, z * 1.1); hc.add(l); } const bk = box(2.0, 1.8, .25, hm, .08); bk.position.set(0, 4.2, -1.0); hc.add(bk);
  hc.position.set(P[0], 0, P[1]); hc.rotation.y = .55; c.scene.add(shadowAll(hc)); return hc; }
export const SHOTS = {
  // ---------------- L0 ----------------
  hook_burp(c) {
    kitchenC(c); const B = tableBits(c); const P = [2.6, 0, 5.4]; const o = zeke(c, ...P, -.25); const cn = sodaCan(); holdIn(o, cn, 'R', [0, -2.1, .35]); const bf = burpFx(c, 2); const fz = sparks(c, 3, '#d8f6ff', 50); const tb = w(c, 'burped', 0, .95);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.15, margin: 2.4, hy: 4.3, push: .12, shake: t > tb ? .15 * clamp(1 - (t - tb) * 2) : 0 });
      o.reset(); o.idle(t); const sip = 1 - smooth(tb - .25, tb, t); o.userData.armR.rotation.x = -2.5 * sip - .3; o.userData.armR.rotation.z = .25; cn.rotation.x = 1.9 * sip; o.userData.head.rotation.x = -.35 * sip;
      o.setFace(t > tb ? 'shock' : 'chew'); if (t > tb) { o.userData.armL.rotation.z = -.9; o.userData.armR.rotation.z = .9; o.position.y = .5 * smooth(tb, tb + .5, t); }
      const cw = new THREE.Vector3(); cn.updateWorldMatrix(true, false); cn.localToWorld(cw.set(0, .7, 0)); fz(t, Math.floor(t / .45) * .45, [cw.x, cw.y, cw.z], 2.5); bf(t, tb, [P[0], 4.4, P[2] + .6], 5, true); B.stack.position.y = TOPY + .1 + (t > tb ? .4 * smooth(tb, tb + .4, t) : 0);
      popAt(c, 'BUUURP!', YEL, [P[0], 6.9, P[2]], tb, t, 0, 150); };
  },
  hook_float(c) {
    kitchenC(c); const B = tableBits(c); const o = zeke(c, 1.4, 0, 5.4, -.2); const d = dad(c, -3.0, 0, -1.5, .5); const m = mom(c, 3.0, 0, -2.6, -.4); const ch = [chair('#ff7043'), chair('#4fc3f7')].map((k, i) => { k.position.set(i ? 3.8 : -3.8, 0, i ? -3.4 : -2.8); k.rotation.y = i ? -.4 : .4; c.scene.add(k); return k; });
    const cer = Array.from({ length: 24 }, (_, i) => { const r = rng(i + 9); const p = sphere(.18, mat(['#ffca28', '#ff7043', '#ab47bc'][i % 3], { rough: .6 }), 8); const h = new THREE.Mesh(new THREE.TorusGeometry(.17, .07, 6, 10), p.material); c.scene.add(h); h.userData.v = [(r() - .5) * 3, 3 + r() * 4, (r() - .5) * 3, r() * 5]; return h; });
    return t => { const k = smooth(0, 1.2, t); cam(c, t, [0.2, 4.2, 23.5], [0.2, 6.6, 0], 50, .1, .06);
      const up = (p, base, h, s) => { p.position.y = base + h * k + Math.sin(t * 2 + s) * .25 * k; };
      floatPose(o, t, k, 0, 'happy'); up(o, 0, 3.8, 0); o.rotation.z = .2 * k; floatPose(d, t, k, 1); up(d, 0, 5.2, 1); d.rotation.z = -.3 * k; floatPose(m, t, k, 2); up(m, 0, 4.4, 2); m.rotation.z = .25 * k;
      ch.forEach((q, i) => { q.position.y = (2 + i) * k + Math.sin(t * 1.6 + i) * .2; q.rotation.z = (i ? -.5 : .6) * k; });
      B.stack.position.y = TOPY + 4 * k; B.stack.rotation.z = .6 * k; B.plates.forEach((p, i) => { p.position.y = TOPY + (2.5 + i * 1.3) * k; p.rotation.x = (i - 1) * 1.2 * k; }); B.jug.position.y = TOPY + .8 + 3.2 * k; B.jug.rotation.z = 1.1 * k; B.oj.position.copy(B.jug.position); B.oj.rotation.copy(B.jug.rotation); B.can.position.y = TOPY + .5 + 5 * k; B.can.rotation.x = 2 * k;
      cer.forEach((h, i) => { const v = h.userData.v; h.position.set(-1 + v[0] * k * 1.4, TOPY + v[1] * k, 1 + v[2] * k); h.rotation.set(t * 2 + v[3], t + v[3], 0); });
      popAt(c, 'ZERO GRAVITY!', BLU, [0, 9.8, 0], .15, t, 0, 105); };
  },
  // ---------------- L1 ----------------
  zeke_intro(c) {
    S.homeYard(c); const P = [0, 0, -6]; const o = zeke(c, ...P, .1); const cn = sodaCan(); holdIn(o, cn, 'L', [0, -2.1, .35]);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .12, margin: 2.5, hy: 3.9 });
      o.reset(); o.idle(t); o.wave(t, 'R'); o.userData.armL.rotation.x = -.6; o.blinkAt(t, 'happy'); popAt(c, 'ZEKE', ORG, [P[0], 6.2, P[2]], .3, t, 0, 140); };
  },
  soda_stack(c) {
    S.bedroom(c); const P = [-3.6, 0, 3.2]; const o = zeke(c, ...P, .45); const cn = sodaCan(); holdIn(o, cn, 'R', [0, -2.1, .35]);
    const cols = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa']; const cans = []; let n = 0; for (let row = 0; row < 7; row++) for (let i = 0; i < 7 - row; i++) { const k = sodaCan(cols[(n++) % 5]); k.position.set(.4 + (i - (6 - row) / 2) * .74, .5 + row * 1.04, -1.0); c.scene.add(k); cans.push(k); }
    for (let i = 0; i < 6; i++) { const k = sodaCan(cols[i % 5]); k.position.set(-6.5 + i * .8, .34, 5.8 - (i % 2) * .6); k.rotation.z = Math.PI / 2; k.rotation.y = i; c.scene.add(k); }
    const td = w(c, 'drink', 0, .2);
    return t => { frame(c, t, [[P[0], P[2]], [.4, -1]], { az: .2, margin: 1.6, hy: 4.4, fy: .36 });
      o.reset(); o.idle(t); const g = .5 + .5 * Math.sin(t * 6); o.userData.armR.rotation.x = -2.2 - .2 * g; o.userData.armR.rotation.z = .2; cn.rotation.x = 1.6 + .2 * g; o.userData.head.rotation.x = -.25; o.setFace('chew');
      cans.forEach((k, i) => { k.rotation.y = Math.sin(t + i) * .1; }); popAt(c, 'GULP GULP', BLU, [P[0] + 1, 6.6, P[2]], td, t, 0, 110); };
  },
  // ---------------- L2 ----------------
  break_burp(c) {
    kitchenC(c); const B = tableBits(c); const Z = [4.6, 0, 3.6]; const o = zeke(c, ...Z, -.55); const d = dad(c, -2.4, 0, -2.1, .35); const m = mom(c, 1.6, 0, -2.6, -.25);
    const cz = chair('#ffca28'); cz.position.set(5.6, 0, 2.6); cz.rotation.y = -2.0; cz.scale.setScalar(.85); c.scene.add(cz); [[-2.4, -2.9, .35], [1.6, -3.4, -.25]].forEach(([x, z, r], i) => { const k = chair(i ? '#4fc3f7' : '#ff7043'); k.position.set(x, 0, z); k.rotation.y = r; c.scene.add(k); });
    const zc = sodaCan(); holdIn(o, zc, 'R', [0, -2.1, .35]); const bf = burpFx(c, 4); const tb = w(c, 'burped', 0, 1.0);
    return t => { frame(c, t, [[Z[0], Z[2]], [-2.4, -2.1], [1.6, -2.6]], { az: -.3, margin: 1.5, hy: 4.6, fy: .38, push: .06, shake: t > tb ? .12 * clamp(1 - (t - tb) * 2) : 0 });
      o.reset(); o.idle(t); const sip = 1 - smooth(tb - .25, tb, t); o.userData.armR.rotation.x = -2.4 * sip - .3; zc.rotation.x = 1.8 * sip; o.setFace(t > tb ? 'shock' : 'chew'); if (t > tb) { o.userData.head.rotation.x = -.25; o.userData.armL.rotation.z = -.8; }
      d.reset(); sitDown(d, 1, 2.2); d.userData.armR.rotation.x = -1.1; d.setFace(t > tb + .15 ? 'shock' : 'talkA'); m.reset(); sitDown(m, 1, 2.2); m.userData.armL.rotation.x = -1.0; m.setFace(t > tb + .15 ? 'shock' : 'smile');
      bf(t, tb, [Z[0], 4.0, Z[2] + .5], 4.5, true); popAt(c, 'BURRRP!', YEL, [Z[0], 7.2, Z[2]], tb, t, 0, 140); };
  },
  family_float(c) {
    kitchenC(c); const B = tableBits(c); const d = dad(c, -2.4, 0, -2.1, .35); const m = mom(c, 1.6, 0, -2.6, -.25);
    const chs = [[-2.4, -2.9, .35, '#ff7043'], [1.6, -3.4, -.25, '#4fc3f7'], [4.5, 3.9, -2.0, '#ffca28']].map(([x, z, r, col]) => { const k = chair(col); k.position.set(x, 0, z); k.rotation.y = r; c.scene.add(k); return k; });
    return t => { const k = smooth(0, 1.5, t); cam(c, t, [2.4, 4.0, 18.5], [0.6, 7.6, 0.0], 48, .06, .05);
      floatPose(d, t, k, 1); d.position.y = 6.4 * k + Math.sin(t * 2) * .2 * k; d.rotation.z = -.25 * k; floatPose(m, t, k, 2); m.position.y = 6.0 * k + Math.sin(t * 2.3 + 1) * .2 * k; m.rotation.z = .3 * k;
      chs.forEach((q, i) => { q.position.y = (2.2 + i) * k; q.rotation.x = (i - 1) * .7 * k; });
      B.plates.forEach((p, i) => { p.position.y = TOPY + (2 + i * 1.6) * k; p.rotation.z = (i - 1) * .9 * k; }); B.can.position.y = TOPY + .5 + 4 * k; B.can.rotation.z = 1.8 * k;
      popAt(c, 'MOM?! DAD?!', PNK, [0, 12.0, -2.3], .5, t, 0, 105); };
  },
  // ---------------- L3 ----------------
  pancakes(c) {
    kitchenC(c); const d = dad(c, -1.0, 6.7, -1.5, .25); const stuck = [[-3.2, -3.4], [1.6, -3.0], [-.4, -4.6], [3.4, -1.0], [-4.6, -.6]].map(([x, z], i) => { const p = pancake(1.1); p.position.set(x, 12.9, z); c.scene.add(p); return p; });
    const fly = pancake(1.1); c.scene.add(fly); const sp = sparks(c, 5, '#ffe0a0'); const ts = w(c, 'stuck', 0, .5);
    return t => { cam(c, t, [1.5, 6.2, 12.5], [-.6, 10.6, -1.6], 46, .05);
      floatPose(d, t, 1, 1, t > ts + .2 ? 'shock' : 'nervous'); d.position.y = 6.7 + Math.sin(t * 2) * .15; d.userData.armR.rotation.z = 2.7; d.userData.armL.rotation.z = -2.6;
      const k = smooth(0, ts + .1, t); fly.position.set(lerp(1.2, .9, k), lerp(6, 12.9, k), lerp(1.0, -.8, k)); fly.rotation.x = (1 - k) * 4;
      sp(t, ts + .1, [.9, 12.6, -.8], 3); popAt(c, 'SPLAT!', ORG, [.9, 11.6, -.8], ts + .1, t, 0, 125); };
  },
  dog_swim(c) {
    kitchenC(c); const g = dog(); g.scale.setScalar(1.15); c.scene.add(g); const tw = w(c, 'swam', 0, .4);
    return t => { const x = 3.2 - t * 2.4; g.position.set(x, 4.2 + Math.sin(t * 3) * .4, 1.8); g.rotation.y = -Math.PI / 2 - .35; g.rotation.z = Math.sin(t * 4) * .08; g.paddle(t);
      cam(c, t, [x + 3.0, 7.4, 15.5], [x - .6, 6.0, 1.2], 44, .03);
      popAt(c, 'WOOF!', YEL, [x, 9.2, 1.8], tw, t, 0, 120); };
  },
  // ---------------- L4 ----------------
  thud(c) {
    kitchenC(c); const o = zeke(c, 1.0, 0, 5.2, -.3); const d = dad(c, -3.2, 0, 1.0, .4); const m = mom(c, 4.4, 0, 0.6, -.4); const g = dog(); g.position.set(-.8, 0, 3.0); g.rotation.y = .6; c.scene.add(g);
    const bf = burpFx(c, 6); const tb = w(c, 'burp', 0, .3), tk = w(c, 'back', 0, 1.0), th = w(c, 'thud', 0, 1.6); const sp = sparks(c, 7, '#fff3d6');
    return t => { const fall = smooth(tk - .2, th, t), land = t > th; const sh = land ? .35 * clamp(1 - (t - th) * 3) : 0; cam(c, t, [0.8, 6.2, 27.5], [0.4, 5.6, 1.6], 50, .05, sh);
      [[o, 4.2, 0], [d, 5.6, 1], [m, 5.0, 2]].forEach(([p, hgt, s]) => { if (!land) { floatPose(p, t, 1 - fall * .5, s, fall > .1 ? 'shock' : p === o ? 'happy' : 'nervous'); } else { p.reset(); p.idle(t); p.setFace('shock'); p.userData.armL.rotation.z = -.7; p.userData.armR.rotation.z = .7; }
        p.position.y = hgt * (1 - fall * fall); const sq = land ? 1 - .12 * clamp(1 - (t - th) * 4) : 1; p.scale.y = p.scale.x * sq; p.rotation.z = land ? 0 : .2 * (1 - fall); });
      g.position.y = 4.4 * (1 - fall * fall); g.paddle(land ? 0 : t);
      bf(t, tb, [1.0, 4.4, 5.8], 4, true); sp(t, th, [0, .5, 3], 6); popAt(c, 'THUD!', RED, [0, 7.6, 2], th, t, 0, 150); };
  },
  // ---------------- L5 ----------------
  class_burp(c) {
    const R = classSet(c); const D = [-3.6, 0, 5.5]; const o = zeke(c, D[0], 0, D[2] + 2.6, Math.PI); const k1 = kid(c, 40, D[0] + 7.4, 0, D[2] + 2.6, Math.PI); const bf = burpFx(c, 8); const tb = w(c, 'burped', 0, .3);
    return t => { cam(c, t, [D[0] + 1.6, 7.0, -5.0], [D[0] + .6, 4.4, D[2] + 2.0], 42, .06, t > tb ? .12 * clamp(1 - (t - tb) * 2) : 0);
      o.reset(); sitDown(o, KS, 2.05); o.userData.armR.rotation.x = -1.0; o.userData.armL.rotation.x = -1.0; o.setFace(t > tb ? 'shock' : 'smug');
      k1.reset(); sitDown(k1, KS, 2.05); k1.userData.armR.rotation.x = -1.1; k1.userData.head.rotation.y = t > tb ? -.8 : 0; k1.setFace(t > tb + .1 ? 'shock' : 'determined');
      bf(t, tb, [D[0], 4.4, D[2] + 1.8], 4.5, true); popAt(c, 'BUUURP!', YEL, [D[0], 7.0, D[2] + 2.6], tb, t, 0, 130); };
  },
  class_float(c) {
    const R = classSet(c); const te = teach(c, -8, 0, -7.5, .3); const ks = [[-6, 4], [2, 4], [5, 8], [-2, 9], [3.5, 12], [-5, 12]].map(([x, z], i) => [kid(c, 41 + i, x, 0, z, Math.PI + (i % 2 ? .4 : -.4)), x, z, i]);
    const o = zeke(c, -3.6, 0, 8.1, Math.PI); const pp = Array.from({ length: 10 }, (_, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: .8 })); p.castShadow = true; c.scene.add(p); return p; });
    const dsk = R.desks.map(d => [d, d.position.clone(), rng(d.position.x * 3 + d.position.z)()]);
    return t => { const k = smooth(0, 1.6, t); cam(c, t, [-1.0, 4.0, -15.0], [-.5, 4.6, 5.0], 52, .06, .04);
      dsk.forEach(([d, p0, r], i) => { d.position.set(p0.x, p0.y + (2 + r * 4.5) * k + Math.sin(t * 1.7 + i) * .2 * k, p0.z); d.rotation.set((r - .5) * 1.2 * k, (r - .5) * .6 * k, (r - .5) * 1.4 * k); });
      ks.forEach(([q, x, z, i]) => { floatPose(q, t, k, i, i % 2 ? 'happy' : 'shock'); q.position.y = (3 + (i % 3) * 1.6) * k + Math.sin(t * 2 + i) * .3 * k; q.rotation.z = (i % 2 ? .4 : -.4) * k; });
      floatPose(o, t, k, 7, 'happy'); o.position.y = 3.6 * k; floatPose(te, t, k, 8); te.position.y = 4.8 * k; te.rotation.z = -.3 * k;
      pp.forEach((p, i) => { const r = rng(i + 50); p.position.set((r() - .5) * 22, 3 + r() * 8 * k + t * .6, -4 + r() * 14); p.rotation.set(t * (1 + r()), t * .7 + i, r() * 3); });
      popAt(c, 'WHOOOA!', BLU, [0, 12.0, 6], .4, t, 0, 120); };
  },
  // ---------------- L6 ----------------
  pay_five(c) {
    S.schoolyard(c); const k1 = kid(c, 33, -1.6, 0, -1.4, .7); const o = zeke(c, 1.8, 0, -3.2, -.7); const b = bill(); holdIn(k1, b, 'R', [0, -2.25, .35]); const tf = w(c, 'five', 0, .5);
    return t => { frame(c, t, [[-1.6, -1.4], [1.8, -3.2]], { az: .15, hy: 4.0, margin: 1.9 });
      k1.reset(); k1.idle(t); k1.userData.armR.rotation.x = -1.4 * smooth(tf - .4, tf, t); b.rotation.x = -k1.userData.armR.rotation.x; b.visible = t > tf - .3; k1.blinkAt(t, 'happy');
      o.reset(); o.idle(t); o.blinkAt(t, t > tf ? 'happy' : 'smug'); popAt(c, '+$5', GRN, [-1.6, 6.2, -1.4], tf, t, 0, 140); if (t > tf) setCounter(c, 5, tf, t); };
  },
  recess_float(c) {
    S.schoolyard(c); const o = zeke(c, -23, 9.5, 9, -.3); const ks = [[-18, 12.5, -2], [-23, 15, -6], [-17, 8.5, 6], [-26, 13, -4], [-20, 9, 10]].map(([x, y, z], i) => [kid(c, 50 + i, x, y, z, (i - 2) * .5), y, i]);
    const ball = sphere(.9, mat('#ff7043', { rough: .6 }), 20); ball.castShadow = true; c.scene.add(ball);
    return t => { cam(c, t, [-27, 5.0, 30], [-22, 11.5, 2], 50, .06);
      floatPose(o, t, 1, 0, 'happy'); o.position.y = 9.5 + Math.sin(t * 1.8) * .4; o.rotation.z = -.3; ks.forEach(([q, y, i]) => { floatPose(q, t, 1, i, i % 2 ? 'happy' : 'smile'); q.position.y = y + Math.sin(t * 2 + i) * .5; q.rotation.z = Math.sin(t * .8 + i) * .5; q.rotation.x = (i % 2 ? .3 : -.2); });
      ball.position.set(-22 + Math.sin(t) * .5, 16.5 + Math.sin(t * 1.6) * .4, -6); ball.rotation.set(t, t * .7, 0); setCounter(c, 5, -1, t); popAt(c, 'ZERO G RECESS', GRN, [-22, 19, 2], .25, t, 0, 92); };
  },
  // ---------------- L7 ----------------
  money_800(c) {
    S.bedroom(c); const P = [1.6, 0, 0.6]; const o = zeke(c, ...P, .2); const stacks = [0, 1, 2, 3].map(i => { const s = cashStack(); s.position.set(4.0 + (i % 2) * 1.9, 0, -3.2 + Math.floor(i / 2) * 1.6); s.rotation.y = .2 * i; c.scene.add(s); return s; });
    const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp); const td = w(c, 'dollars', 0, c.I.dur - .5); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[P[0], P[2]], [5, -2.4]], { az: .15, hy: 4.4, margin: 1.4 });
      const u = smooth(.05, tend, t); const v = 5 + Math.round(u * 159) * 5; const done = v >= 800;
      o.reset(); if (done) o.cheer(t); else o.idle(t); o.setFace(done ? 'happy' : 'smug');
      stacks.forEach((s, i) => { const h = .1 + 1.5 * clamp(u * 4 - i); s.scale.y = h; s.position.y = 3.05 + h / 2; });
      sp.visible = done; if (done) { sp.position.set(4.9, 6.5, -2.4); sp.burst((t - tend) + .05, 5); } c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L8 ----------------
  captain(c) {
    S.schoolyard(c); const P = [0, 0, -4]; const o = zeke(c, ...P, 0); const cp = cape(o); const tk = w(c, 'captain', 0, .5);
    const ks = [[-3.4, -.4, -.5], [3.4, -.4, .5], [-5.6, 1.6, -.6], [5.6, 1.6, .6]].map(([x, z, ry], i) => kid(c, 60 + i, x, 0, z, Math.PI + ry, .78)); const sp = K.sparkles(60, '#fff3a0', 11); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]], [-3.4, -.4], [3.4, -.4]], { az: 0, margin: 1.6, hy: 5.0, fy: .36, push: .08 });
      o.reset(); o.position.y = 1.2 + Math.sin(t * 2) * .25; o.raise('R', .95); o.userData.armL.rotation.z = -.5; o.userData.legL.rotation.x = .3; o.setFace('happy'); cp.rotation.x = .25 + Math.sin(t * 6) * .12;
      ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); q.rotation.y = Math.PI + (q.position.x > 0 ? .5 : -.5); q.rotation.y = Math.atan2(P[0] - q.position.x, P[2] - q.position.z); });
      sp.visible = t > tk; sp.position.set(P[0], 7.5, P[2]); sp.burst(((t - tk) % 1.0 + 1) % 1.0 + .05, 5); setCounter(c, 800, -1, t); popAt(c, 'CAPTAIN BURP', YEL, [0, 8.8, P[2]], tk, t, 0, 112); };
  },
  // ---------------- L9 ----------------
  fair_soda(c) {
    fairSet(c); const P = [1.0, 0, -32]; const o = zeke(c, ...P, -.35); const cup = bigCup(); cup.position.set(-1.6, 0, -31.6); cup.rotation.y = Math.PI + .15; c.scene.add(cup); const tg = w(c, 'drank', 0, 1.0); const s1 = rod(c), s2 = rod(c); const MV = new THREE.Vector3();
    const crowd = [[-3.1, -39.5], [3.0, -40.5]].map(([x, z], i) => kid(c, 70 + i, x, 0, z, Math.atan2(1.2 - x, -32 - z), .8));
    return t => { frame(c, t, [[P[0], P[2]], [-1.6, -31.6]], { az: -.05, margin: 2.5, hy: 4.4, fy: .38, push: .1 });
      o.reset(); o.idle(t); o.userData.armR.rotation.z = -.2; o.userData.armR.rotation.x = -1.3; o.userData.armL.rotation.x = -.5; o.userData.head.rotation.y = -.55; o.userData.head.rotation.x = .05; o.setFace(t > tg ? 'chew' : 'determined');
      o.updateMatrixWorld(true); o.userData.head.localToWorld(MV.set(-.05, .5, .95)); const top = [-1.6 + .5, 4.75, -31.6 + .2], bend = [-1.6 + .5, Math.max(5.7, MV.y + 1.2), -31.6 + .2]; s1(top, bend); s2(bend, [MV.x, MV.y, MV.z]); crowd.forEach((q, i) => { q.reset(); q.idle(t + i); q.setFace(t > tg ? 'shock' : 'smile'); if (t > tg) q.point('R'); });
      if (t > tg) popAt(c, 'SLUUURP', BLU, [2.5, 6.2, -32], tg, t, 0, 100); };
  },
  // ---------------- L10 ----------------
  mega_burp(c) {
    fairSet(c); const P = [1.2, 0, -32]; const o = zeke(c, ...P, -.1); const bf = burpFx(c, 9, '#e1fbff'); const bf2 = burpFx(c, 10, '#ffffff'); const tb = w(c, 'burp', 0, .5);
    return t => { c.closeup = false; frame(c, t, [[P[0], P[2]]], { az: -.05, margin: 2.0, hy: 4.4, push: .16, shake: t > tb ? .45 * clamp(1 - (t - tb) * 1.5) : 0 });
      o.reset(); o.idle(t); o.setFace(t > tb ? 'shock' : 'nervous'); if (t > tb) { o.userData.armL.rotation.z = -1.3; o.userData.armR.rotation.z = 1.3; o.userData.head.rotation.x = -.3; } else { o.userData.armL.rotation.x = -.4; o.userData.armR.rotation.x = -.4; }
      bf(t, tb, [P[0], 4.5, P[2] + .5], 9, true); bf2(t, tb + .15, [P[0], 4.5, P[2] + .5], 14, true); c.ov.speed = t > tb ? .7 * clamp(1 - (t - tb) * 1.2) : 0; popAt(c, 'MEGA BURP!', YEL, [P[0], 7.0, P[2]], tb, t, 0, 140); };
  },
  town_float(c) {
    S.town(c); const o = zeke(c, 2, 0, 14, Math.PI * .1); const cars = [[-5.5, 6, '#ff595e'], [5.5, -6, '#1982c4'], [-5.5, -22, '#ffca3a'], [5.5, -36, '#8ac926']].map(([x, z, col], i) => { const k = car1(col); k.scale.setScalar(.85); k.position.set(x, 0, z); c.scene.add(k); return [k, i]; });
    const ppl = [[-7, 2], [7, -4], [-8, -14], [8, -20]].map(([x, z], i) => [kid(c, 80 + i, x, 0, z, Math.PI * .1, i % 2 ? 1 : .8), i]); const cw = cow(); cw.position.set(-17, 0, -10); cw.rotation.y = .8; c.scene.add(cw);
    return t => { const k = smooth(.05, 1.2, t); cam(c, t, [3.5, 3.4, 32], [0, 8.5, 0], 50, .08, .08);
      floatPose(o, t, k, 0, 'shock'); o.position.y = 5.6 * k + Math.sin(t * 2) * .2; cars.forEach(([q, i]) => { q.position.y = (3 + i * 3.5) * k; q.rotation.set((i - 1.5) * .3 * k, i * .4 * k, (i % 2 ? .5 : -.4) * k); });
      ppl.forEach(([q, i]) => { floatPose(q, t, k, i, i % 2 ? 'shock' : 'happy'); q.position.y = (4 + i * 2.5) * k; q.rotation.z = (i % 2 ? .5 : -.5) * k; });
      cw.position.y = 7 * k; cw.rotation.z = .5 * k; cw.kick(t); popAt(c, 'THE WHOLE TOWN!', ORG, [0, 14, 0], .3, t, 0, 100); };
  },
  // ---------------- L11 ----------------
  cars_cows(c) {
    skySet(c); const cl = [[-14, -8, -30, 1.2], [16, -12, -40, 1.5], [0, -14, -10, 1.0], [-20, 6, -70, 1.6], [22, 10, -90, 1.8]].map(([x, y, z, s], i) => { const p = puffCloud(s, i + 2); p.position.set(x, y, z); c.scene.add(p); return p; });
    const cows = [[-4.5, 3.5, -2], [5, 9.5, -8], [-8, 11, -16]].map(([x, y, z], i) => { const q = cow(); q.position.set(x, y, z); q.rotation.y = .6 + i; c.scene.add(q); return [q, y, i]; });
    const cars = [[5.5, 1.5, -4, '#ff595e'], [-3, 13, -20, '#1982c4']].map(([x, y, z, col], i) => { const k = car1(col); k.scale.setScalar(.85); k.position.set(x, y, z); c.scene.add(k); return [k, y, i]; });
    const o = zeke(c, 0, 6.5, 3.5, .2); const tc = w(c, 'cows', 0, .6);
    return t => { cam(c, t, [1.5, 6.5, 22], [0, 7.8, -2], 46, .07);
      cows.forEach(([q, y, i]) => { q.position.y = y + t * 1.2 + Math.sin(t * 2 + i) * .3; q.rotation.z = Math.sin(t * .8 + i) * .5; q.rotation.x = .3 * Math.sin(t + i); q.kick(t + i); });
      cars.forEach(([q, y, i]) => { q.position.y = y + t * 1.3; q.rotation.set(.4 + t * .3, t * .4 + i, .6); });
      cl.forEach((p, i) => { p.position.y = [-8, -12, -14, 6, 10][i] - t * 1.4; });
      floatPose(o, t, 1, 2, 'shock'); o.position.y = 6.5 + Math.sin(t * 2) * .3; popAt(c, 'MOOO!', PNK, [-4.5, 9.5, -2], tc, t, 0, 120); };
  },
  houses_up(c) {
    skySet(c, { top: '#1f6fe0', mid: '#7cc4ff' }); const H = [[-14, -8, -40, .2], [12, 4, -55, -.3], [-2, 18, -75, .5], [26, 24, -100, -.6]].map(([x, y, z, ry], i) => { const h = islandHouse(i); h.position.set(x, y, z); h.rotation.y = ry; c.scene.add(h); return [h, y, i]; });
    const cl = [[-30, -22, -40, 2.4], [20, -26, -60, 2.8], [0, -18, -20, 1.8], [-40, -10, -90, 3]].map(([x, y, z, s], i) => { const p = puffCloud(s, i + 7); p.position.set(x, y, z); c.scene.add(p); return p; });
    return t => { c.wide = true; cam(c, t, [0, 0, 26], [2, 10, -50], 50, .05);
      H.forEach(([h, y, i]) => { h.position.y = y + t * 2.2; h.rotation.z = Math.sin(t * .6 + i) * .12; h.rotation.x = Math.sin(t * .5 + i * 2) * .08; }); cl.forEach((p, i) => { p.position.y = [-22, -26, -18, -10][i] - t * 1.5; });
      popAt(c, 'BYE HOUSES!', YEL, [2, 26, -60], .3, t, 0, 105); };
  },
  // ---------------- L12 ----------------
  try_burp(c) {
    skySet(c); const cl = [[-10, -6, -20, 1.4], [12, -9, -28, 1.6]].map(([x, y, z, s], i) => { const p = puffCloud(s, i + 11); p.position.set(x, y, z); c.scene.add(p); return p; }); const o = zeke(c, 0, 0, 0, .1);
    const cw = cow(); cw.position.set(-9, 4, -14); cw.rotation.y = 1.2; c.scene.add(cw); const cn = sodaCan(); holdIn(o, cn, 'R', [0, -2.1, .35]);
    return t => { frame(c, t, [[0, 0]], { az: .1, margin: 2.3, hy: 4.3, push: .1, shake: .05 });
      o.reset(); o.position.y = Math.sin(t * 2) * .2; o.userData.legL.rotation.x = .4 + Math.sin(t * 3) * .2; o.userData.legR.rotation.x = -.3; o.userData.armL.rotation.z = -.6; o.userData.armL.rotation.x = -.5; o.userData.armR.rotation.x = -.4;
      o.userData.torso.scale.set(1 + Math.sin(t * 20) * .02, 1, 1); o.setFace(Math.sin(t * 7) > 0 ? 'determined' : 'angry'); cw.position.y = 4 + t; cw.kick(t);
      popAt(c, 'HNNNG!', ORG, [0, 6.6, 0], .35, t, 0, 125); };
  },
  empty_can(c) {
    skySet(c); const p = puffCloud(1.4, 13); p.position.set(9, -6, -20); c.scene.add(p); const o = zeke(c, 0, 0, 0, .1); const cn = sodaCan(); holdIn(o, cn, 'R', [0, -2.1, .35]);
    const drop = sphere(.12, mat('#b3e5fc', { rough: .1 }), 10); c.scene.add(drop); const te = w(c, 'empty', 0, .8);
    return t => { frame(c, t, [[0, 0]], { az: -.1, margin: 2.3, hy: 4.7, push: .08 });
      o.reset(); o.position.y = Math.sin(t * 2) * .2; o.userData.armR.rotation.x = -2.4 + Math.sin(t * 22) * .25; o.userData.armR.rotation.z = .3; cn.rotation.x = Math.PI; o.userData.head.rotation.x = -.3; o.setFace(t > te ? 'sad' : 'nervous');
      const hand = new THREE.Vector3(); o.userData.armR.updateWorldMatrix(true, false); o.userData.armR.localToWorld(hand.set(0, -2.1 - .7, .35)); const dk = ((t * 1.2) % 1); drop.position.set(hand.x, hand.y - dk * 2, hand.z); drop.visible = t < te + .2;
      popAt(c, 'EMPTY!', RED, [0, 7.4, 0], te, t, 0, 140); };
  },
  // ---------------- L13 ----------------
  planet_spread(c) {
    spaceSet(c); const E = earth(c, 30, [0, -4, 0]); E.rotation.z = .35; const bits = Array.from({ length: 28 }, (_, i) => { const r = rng(i + 3); const k = i % 3; const o = k === 0 ? miniHouse(['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff'][i % 4], ['#ef476f', '#118ab2', '#06d6a0'][i % 3]) : k === 1 ? cow() : car1(['#ff595e', '#1982c4', '#ffca3a'][i % 3]);
      o.scale.setScalar(k === 1 ? .5 : k === 2 ? .4 : 1.8); const a = r() * 6.28, el = (r() - .5) * 1.2; const dir = new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)); if (dir.z < -.2) dir.z *= -1; dir.normalize(); c.scene.add(o); o.userData.d = dir; o.userData.s = .6 + r() * .8; o.userData.sp = r() * 3; return o; });
    return t => { cam(c, t, [0, 10, 130], [0, 0, 0], 50, .1); E.userData.e.rotation.y = .2 + t * .08; E.userData.cl.rotation.y = .3 + t * .1;
      bits.forEach(o => { const d = o.userData.d; const r0 = 30.5 + (t * 4 + o.userData.sp) * o.userData.s * 2.4; o.position.copy(d).multiplyScalar(r0); o.position.y -= 4; o.lookAt(0, -4, 0); o.rotateX(-Math.PI / 2); o.rotation.z += t * o.userData.s; });
      popAt(c, 'UH OH', RED, [0, 44, 0], .3, t, 0, 130); };
  },
  // ---------------- L14 ----------------
  ocean_bubbles(c) {
    seaSet(c); const balls = [[-6, 6, -6, 7.5, 1], [10, 18, -26, 9, 1], [-16, 28, -48, 8, 0], [14, 34, -70, 7, 1], [-4, 46, -90, 10, 0]].map(([x, y, z, r, wh], i) => { const g = waterBall(r); g.position.set(x, y, z); c.scene.add(g);
      if (wh) { const wl = whale(r / 7.5); wl.rotation.y = .6 + i; g.add(wl); g.userData.w = wl; } else { for (let j = 0; j < 6; j++) { const f = fish(['#ffca28', '#ff7043', '#f06292'][j % 3]); f.position.set((j % 3 - 1) * r * .4, (j > 2 ? .3 : -.3) * r, (j % 2 - .5) * r * .4); f.scale.setScalar(r / 4); g.add(f); } } return [g, y, i]; });
    const tw = w(c, 'whales', 0, 2.0);
    return t => { cam(c, t, [4, 5.0, 44], [0, 20, -36], 52, .08);
      balls.forEach(([g, y, i]) => { g.position.y = y + t * 2.5; wobble(g.userData.s, t, 1.4, i); g.rotation.y = t * .3; if (g.userData.w) { g.userData.w.userData.tail.rotation.x = Math.sin(t * 4 + i) * .35; } });
      popAt(c, 'WOBBLE WOBBLE', BLU, [-6, 16, -6], .4, t, 0, 95); if (t > tw) popAt(c, 'WHALES!', GRN, [10, 30, -26], tw, t, 0, 120); };
  },
  // ---------------- L15 ----------------
  space_zeke(c) {
    spaceSet(c); const E = earth(c, 80, [0, -98, -40]); E.rotation.x = 1.25; const o = zeke(c, 0, 0, 0, .15); const sp = sparks(c, 14, '#fff3a0');
    return t => { cam(c, t, [3.2, 4.0, 16.5], [0, 2.6, -2], 42, .12); E.userData.e.rotation.y = .5 + t * .03; E.userData.cl.rotation.y = .6 + t * .04;
      floatPose(o, t, .6, 0, t > .6 ? 'happy' : 'shock'); o.position.y = Math.sin(t * 1.5) * .3; o.rotation.z = Math.sin(t * .7) * .2; o.rotation.x = .15;
      popAt(c, 'WHOA...', BLU, [0, 6.4, 0], .5, t, 0, 120); };
  },
  // ---------------- L16 ----------------
  baby_float(c) {
    spaceSet(c); const E = earth(c, 80, [0, -98, -40]); E.rotation.x = 1.25; const o = zeke(c, -1.8, 0, -2.4, .4); const b = baby(c, 0, 0, 0, -.3); const bt = new THREE.Group(); const bb = cyl(.42, .42, 1.3, mat('#ffffff', { rough: .2 }), 16); bt.add(bb);
    const mk = cyl(.4, .4, .8, mat('#fffdf5', { rough: .3 }), 16); mk.position.y = -.2; bt.add(mk); const nip = cyl(.15, .3, .5, mat('#ffcc80', { rough: .5 }), 12); nip.position.y = .9; bt.add(nip); holdIn(b, bt, 'R', [0, -2.0, .6]);
    return t => { const x = 2.6 - t * .8; b.position.set(x, 1.6 + Math.sin(t * 2) * .25, .8); cam(c, t, [1.4, 3.6, 15.5], [.3, 2.6, 0], 40, .06); E.userData.e.rotation.y = .5 + t * .03;
      b.reset(); b.idle(t); b.userData.armR.rotation.x = -2.6; b.userData.armR.rotation.z = .35; bt.rotation.x = 2.2; b.userData.head.rotation.x = -.15; b.userData.legL.rotation.x = .5 + Math.sin(t * 3) * .2; b.userData.legR.rotation.x = -.2; b.setFace('chew'); b.rotation.z = Math.sin(t) * .15;
      floatPose(o, t, .5, 1, 'shock'); o.position.y = Math.sin(t * 1.5) * .3; o.userData.head.rotation.y = .5; popAt(c, 'SIS?!', PNK, [-1.8, 6.0, -2.4], .5, t, 0, 115); };
  },
  // ---------------- L17 ----------------
  baby_burp(c) {
    spaceSet(c); const E = earth(c, 80, [0, -98, -40]); E.rotation.x = 1.25; const b = baby(c, 0, 0, 0, .05); const bf = burpFx(c, 15, '#ffd6ec'); const tb = w(c, 'burp', 0, .9);
    return t => { c.closeup = true; cam(c, t, [0.4, 2.6, 6.2], [0, 1.95, 0], 40, .14); E.userData.e.rotation.y = .5 + t * .03;
      b.reset(); b.idle(t); b.position.y = Math.sin(t * 2) * .1; b.userData.armL.rotation.z = -.4; b.userData.armR.rotation.z = .4; b.setFace(t > tb ? (t > tb + .6 ? 'happy' : 'shock') : 'smile');
      bf(t, tb, [0, 2.0, .4], 1.6, true); popAt(c, 'burp.', PNK, [0, 3.4, 0], tb, t, 0, 85); };
  },
  // ---------------- L18 ----------------
  slam(c) {
    S.town(c); const o = zeke(c, 0, 0, 14, .1); const cars = [[-5.5, 4, '#ff595e'], [5.5, -4, '#1982c4'], [-5.5, -18, '#ffca3a']].map(([x, z, col], i) => { const k = car1(col); k.scale.setScalar(.85); k.position.set(x, 0, z); c.scene.add(k); return [k, i]; });
    const cw = cow(); cw.position.set(8.5, 0, 4); cw.rotation.y = -.8; c.scene.add(cw); const dust = sparks(c, 16, '#fff3d6', 70); const tb = w(c, 'boom', 0, .05); const ti = tb + .35;
    return t => { const fall = smooth(0, ti, t); const land = t > ti; const sh = land ? .6 * clamp(1 - (t - ti) * 1.5) : 0; cam(c, t, [2.5, 4.8, 27], [0, 2.2, 6], 50, .05, sh);
      o.reset(); if (land) { o.idle(t); o.userData.armL.rotation.z = -1.0; o.userData.armR.rotation.z = 1.0; } else floatPose(o, t, 1 - fall, 0, 'shock'); o.setFace('shock'); o.position.y = 6 * (1 - fall * fall);
      cars.forEach(([q, i]) => { q.position.y = (8 + i * 6) * (1 - fall * fall) + (land ? Math.max(0, .6 * Math.sin((t - ti) * 12) * clamp(1 - (t - ti) * 3)) : 0); q.rotation.z = (i % 2 ? .4 : -.3) * (1 - fall); });
      cw.position.y = 10 * (1 - fall * fall); cw.kick(land ? 0 : t); dust(t, ti, [0, .5, 4], 9); c.ov.flash = land ? clamp(1 - (t - ti) * 4) * .7 : 0;
      popAt(c, 'BOOM!', RED, [0, 9.6, 6], ti, t, 0, 160); };
  },
  // ---------------- L19 ----------------
  land_houses(c) {
    const R = S.homeYard(c); const hs = R.house; const o = zeke(c, 2.4, 0, -4, -.2);
    const cw = cow(); cw.position.set(-6.5, 0, -6); cw.rotation.y = .7; c.scene.add(cw); const dust = sparks(c, 17, '#fff3d6', 70); const tl = .55;
    return t => { const fall = smooth(0, tl, t); const land = t > tl; frame(c, t, [[2.4, -4], [-6.5, -6]], { az: .1, margin: 2.6, hy: 5.2, fy: .36, shake: land ? .35 * clamp(1 - (t - tl) * 2) : 0 });
      if (hs) hs.position.y = 14 * (1 - fall * fall) + (land ? Math.max(0, .5 * Math.sin((t - tl) * 14) * clamp(1 - (t - tl) * 3)) : 0); cw.position.y = 7 * (1 - smooth(.1, tl + .15, t) ** 2); cw.kick(land ? 0 : t);
      o.reset(); o.idle(t); o.setFace(land ? 'happy' : 'shock'); if (land) o.cheer(t);
      dust(t, tl, [0, .5, -16], 10); popAt(c, 'HOME!', GRN, [2.4, 6.6, -4], tl + .1, t, 0, 130); };
  },
  whale_splash(c) {
    seaSet(c); const wl = whale(1.4); c.scene.add(wl); const dm = new THREE.MeshStandardMaterial({ color: '#e6f7ff', roughness: .1, metalness: .1, transparent: true, opacity: .88, emissive: '#9fdcff', emissiveIntensity: .25 }); const spl = Array.from({ length: 80 }, (_, i) => { const s = sphere(.22 + (i % 5) * .1, dm, 10); c.scene.add(s); return s; }); const ts = .9;
    const rmat = dm.clone(); const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .05, 8, 64), rmat); ring.rotation.x = Math.PI / 2; c.scene.add(ring);
    return t => { cam(c, t, [4.5, 6.5, 24], [0, 4.5, -2], 46, .06, t > ts ? .25 * clamp(1 - (t - ts) * 2) : 0);
      const k = smooth(0, ts, t); wl.position.set(-2, 18 * (1 - k * k) - (t > ts ? (t - ts) * 2 : 0), -6); wl.rotation.set(.5 - .4 * k, .9, 0); wl.userData.tail.rotation.x = Math.sin(t * 6) * .4;
      spl.forEach((s, i) => { const a = t - ts; const r = rng(i + 70); const th = r() * 6.28, v = 4 + r() * 6; s.visible = a > 0 && a < 1.4; s.position.set(-2 + Math.cos(th) * v * a, .3 + (8 + r() * 6) * a - 9 * a * a, -6 + Math.sin(th) * v * a * .6); });
      const ra = t - ts; ring.visible = ra > 0; ring.position.set(-2, .2, -6); ring.scale.setScalar(2 + ra * 14); rmat.opacity = .7 * clamp(1 - ra * 2.6);
      popAt(c, 'SPLASH!', BLU, [-2, 9.5, -6], ts, t, 0, 140); };
  },
  // ---------------- L20 ----------------
  sister_power(c) {
    kitchenC(c); tableBits(c); highChair(c, HC); const b = baby(c, HC[0], 0, HC[1], .55); const o = zeke(c, ZP[0], 0, ZP[1], -.45); const sp = sparks(c, 18, '#ffd6ec');
    return t => { frame(c, t, [[HC[0], HC[1]], [ZP[0], ZP[1]]], { az: .3, margin: 1.2, hy: 4.3, fy: .37, push: .08, zoom: .92 });
      b.reset(); sitDown(b, BS, 3.35); b.position.y += Math.sin(t * 7) * .05; b.userData.armL.rotation.z = -2.2 - Math.sin(t * 8) * .3; b.userData.armR.rotation.z = 2.2 + Math.sin(t * 8) * .3; b.setFace(((t * 3) % 1) < .5 ? 'happy' : 'smile');
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.35; o.userData.head.rotation.x = .15; o.setFace('shock'); o.userData.armL.rotation.x = -.5; o.userData.armR.rotation.x = -.5;
      sp(t, .25, [HC[0], 5.6, HC[1]], 3.5); popAt(c, 'SHE HAS IT TOO?!', PNK, [(HC[0] + ZP[0]) / 2, 7.6, (HC[1] + ZP[1]) / 2], .35, t, 0, 92); };
  },
  // ---------------- L21 ----------------
  news_baby(c) {
    studio(c, 'CAPTAIN BURP', 'JR.'); const a = add(c, MK.anchor(), 2.4, 0, -5.0, -.3, 1.0); const tj = w(c, 'junior', 0, 1.2);
    return t => { cam(c, t, [3.0, 5.4, 14.5], [-.3, 4.5, -8], 50, .05);
      a.reset(); a.idle(t); a.userData.armR.rotation.x = -.6; a.userData.armL.rotation.z = t > .6 ? -1.9 : -.2; a.userData.head.rotation.y = -.15; a.talk(t, 'smile');
      popAt(c, 'JUNIOR!', YEL, [2.4, 7.6, -5.0], tj, t, 0, 120); };
  },
  // ---------------- L22 ----------------
  baby_soda(c) {
    kitchenC(c); tableBits(c); highChair(c, HC); const b = baby(c, HC[0], 0, HC[1], .55); const cn = sodaCan(); cn.scale.setScalar(.9); holdIn(b, cn, 'R', [0, -2.2, .5]); const o = zeke(c, ZP[0], 0, ZP[1], -.45); const tf = w(c, 'found', 0, .6);
    return t => { frame(c, t, [[HC[0], HC[1]], [ZP[0], ZP[1]]], { az: .3, margin: 1.5, hy: 4.3, fy: .37, push: .12 });
      b.reset(); sitDown(b, BS, 3.35); const lift = smooth(tf - .3, tf + .2, t); b.userData.armR.rotation.x = -1.0 - 1.0 * lift; b.userData.armR.rotation.z = .2; cn.rotation.x = 1.0 * lift; b.setFace(t > tf ? 'smug' : 'smile');
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.35; o.userData.head.rotation.x = .15; o.setFace(t > tf + .15 ? 'shock' : 'smile'); if (t > tf + .15) { o.userData.armL.rotation.z = -2.6; o.userData.armR.rotation.z = 2.6; }
      popAt(c, 'NO NO NO!', RED, [ZP[0], 7.2, ZP[1]], tf + .3, t, 0, 115); };
  },
  // ---------------- L23 ----------------
  zeke_ask(c) {
    S.homeYard(c); const P = [0, 0, -6]; const o = zeke(c, ...P, 0); const cn = sodaCan(); holdIn(o, cn, 'L', [0, -2.1, .35]);
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, margin: 2.6, hy: 4.0, push: .1 });
      o.reset(); o.idle(t); o.userData.armR.rotation.z = .6; o.userData.armR.rotation.x = -.8; o.userData.armL.rotation.x = -.5; o.talk(t, 'smile'); popAt(c, '?', YEL, [P[0] + 1.6, 6.4, P[2]], 1.2, t, 0, 160); };
  },
};
