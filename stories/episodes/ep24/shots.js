// Episode 24: "The Stomp Queen" — every stomp Rosie makes gives things legs and they run away, until the whole planet walks around the Sun. Then Biscuit stomps and everything grows wings.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { house as house1, car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng } = K;

// ---------- cast ----------
const KS = .78;
const MK = {
  rosie: () => K.person({ top: '#ffb300', topDark: '#f08c00', pants: '#8e24aa', hair: 'ponytail', hairColor: '#5b2c0f', bowColor: '#ff4f8b', skin: K.SKIN.tan, lashes: true, shoes: '#ff4f8b', seed: .5 }),
  dad: () => K.person({ top: '#42a5f5', pants: '#455a64', hair: 'default', hairColor: '#5b2c0f', skin: K.SKIN.tan, glasses: true, shoes: '#3e2723', seed: 1.4 }),
};
const PNK = '#ff7ad1', YEL = '#ffd84a', GRN = '#7dff7a', BLU = '#8fd8ff', ORG = '#ffb74d', PUR = '#d1b3ff', RED = '#ff8a80';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const rosie = (c, x, y, z, ry = 0) => add(c, MK.rosie(), x, y, z, ry, KS);
const dad = (c, x, y, z, ry = 0) => add(c, MK.dad(), x, y, z, ry, 1.0);
const kid = (c, i, x, y, z, ry, s = KS) => add(c, S.CAST.kid(i), x, y, z, ry, s);
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .24, .5), age: t - t0, size }); }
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
const shadowAll = g => { g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; };
function sitDown(p, s, y = 0) { p.sit(); p.position.y = y - 1.52 * s; }
const wp = o => { const v = new THREE.Vector3(); o.updateMatrixWorld(true); o.getWorldPosition(v); return [v.x, v.y, v.z]; };

// ---------- poses ----------
// lift the right knee, then slam it down at ts
function stomp(p, t, ts, face = 'angry') { p.reset(); const u = p.userData; const pre = t < ts ? smooth(ts - .42, ts - .1, t) : 0; const d = t >= ts ? Math.exp(-(t - ts) * 9) : 0;
  if (t < ts - .42) p.idle(t); u.legR.rotation.x = -1.35 * pre; u.hips.position.y = 2 + .3 * pre - .32 * d; u.torso.rotation.x = -.12 * pre + .22 * d;
  u.armL.rotation.z = -.5 - .6 * pre - .3 * d; u.armR.rotation.z = .5 + .6 * pre + .3 * d; u.armL.rotation.x = -.25; u.armR.rotation.x = -.25; p.setFace(face); }
function tiptoe(p, t, face = 'nervous') { p.reset(); const u = p.userData; const s = Math.sin(t * 4.2); u.legL.rotation.x = s * .32; u.legR.rotation.x = -s * .32; u.hips.position.y = 2.18 + Math.abs(Math.cos(t * 4.2)) * .08;
  u.armL.rotation.z = -.9; u.armR.rotation.z = .9; u.armL.rotation.x = -.5; u.armR.rotation.x = -.5; u.torso.rotation.x = .08; p.setFace(face); }
function floatPose(p, t, a = 1, seed = 0, face = 'shock') { const u = p.userData; p.reset();
  u.armL.rotation.z = -(.4 + 1.8 * a) - Math.sin(t * 5 + seed) * .35 * a; u.armR.rotation.z = (.4 + 1.8 * a) + Math.sin(t * 5.3 + seed) * .35 * a;
  u.legL.rotation.x = Math.sin(t * 4 + seed) * .55 * a; u.legR.rotation.x = -Math.sin(t * 4 + seed) * .55 * a; if (face) p.setFace(face); }

// ---------- cartoon legs (the star of the show) ----------
// hips at local y0 under an object; every leg has a thigh, a knee, a shin, a white sock and a bright sneaker
const SNEAK = ['#ff3d6e', '#2f9bff', '#7dd321', '#ffb300', '#a561ff', '#ff7a1a'];
function addLegs(obj, pts, o = {}) {
  const len = o.len ?? 2, th = o.th ?? len * .12, y0 = o.y0 ?? 0;
  const skin = mat(o.skin ?? '#f2c48d', { rough: .45 }), sock = mat('#ffffff', { rough: .55 }), sole = mat('#fafafa', { rough: .45 }), lace = mat('#ffffff', { rough: .4 });
  const legs = pts.map(([x, z], i) => {
    const shoe = mat(o.shoe ?? SNEAK[(i + (o.seed || 0)) % SNEAK.length], { rough: .35 });
    const hip = new THREE.Group(); hip.position.set(x, y0, z);
    const thigh = cyl(th, th * .9, len * .5, skin, 20); thigh.position.y = -len * .25; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -len * .5; hip.add(knee); knee.add(sphere(th * .93, skin, 16));
    const shin = cyl(th * .9, th * .72, len * .4, skin, 20); shin.position.y = -len * .2; knee.add(shin);
    const sk = cyl(th * .82, th * .8, len * .1, sock, 20); sk.position.y = -len * .4; knee.add(sk);
    const foot = new THREE.Group(); foot.position.y = -len * .46; knee.add(foot);
    const sh = box(th * 2.2, th * 1.3, th * 3.4, shoe, th * .55); sh.position.set(0, -th * .25, th * .75); foot.add(sh);
    const so = box(th * 2.3, th * .42, th * 3.6, sole, th * .2); so.position.set(0, -th * .95, th * .75); foot.add(so);
    for (let k = 0; k < 3; k++) { const l = box(th * 1.3, th * .12, th * .22, lace); l.position.set(0, th * .42, th * (.9 + k * .45)); foot.add(l); }
    hip.userData = { knee, foot }; obj.add(hip); return hip; });
  shadowAll(obj);
  const H = len * .96 + th * 1.16;
  const api = { legs, H,
    grow(k) { legs.forEach(l => { l.visible = k > .01; l.scale.setScalar(Math.max(k, .01)); }); return H * k; },
    still() { legs.forEach(l => { l.rotation.set(0, 0, 0); l.userData.knee.rotation.set(0, 0, 0); l.userData.foot.rotation.set(0, 0, 0); }); },
    run(t, sp = 10, amp = .8, pair = true) { legs.forEach((l, i) => { const ph = t * sp + (i % 2) * Math.PI + (pair && i >= 2 ? Math.PI / 2 : 0); l.rotation.x = -Math.sin(ph) * amp; l.userData.knee.rotation.x = Math.max(0, Math.sin(ph + 1.3)) * amp * 1.4; l.userData.foot.rotation.x = -l.rotation.x * .3; }); },
    bob(t, sp = 10) { return Math.abs(Math.sin(t * sp)) * H * .07; },
    kick(i, a) { const l = legs[i]; l.rotation.x = -a; l.userData.knee.rotation.x = a * .2; },
  };
  return api;
}
// white feathered wings on a pivot; flap(t) beats them
function addWings(obj, y, half, s = 1, z = 0) {
  const m = mat('#ffffff', { rough: .55 }), m2 = mat('#e6f1ff', { rough: .55 }), m3 = mat('#fff7e0', { rough: .55 });
  const mk = sx => { const g = new THREE.Group(); g.position.set(sx * half, y, z); g.scale.set(sx * s, s, s);
    for (let i = 0; i < 6; i++) { const p = new THREE.Group(); p.rotation.z = .2 - i * .2; const L = 4.2 - i * .38; const f = box(L, .95, .16, i % 2 ? m2 : m, .08); f.position.x = L / 2; p.add(f); g.add(p); }
    const cov = sphere(1, m3, 20); cov.scale.set(2.0, 1.0, .34); cov.position.set(1.4, .25, .1); g.add(cov); obj.add(g); return g; };
  const L = mk(-1), R = mk(1); shadowAll(obj);
  return { L, R, flap(t, f = 9, amp = .6, base = .15) { const a = base + Math.sin(t * f) * amp; R.rotation.z = a; L.rotation.z = -a; } };
}
// flat shock ring on the ground + dust
function ringFx(c, col = '#ffffff') { const mk = () => { const r = new THREE.Mesh(new THREE.RingGeometry(.84, 1, 128), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); r.rotation.x = -Math.PI / 2; r.visible = false; c.scene.add(r); return r; };
  const rs = [mk(), mk()];
  return (t, t0, pos, R = 6) => rs.forEach((q, i) => { const a = t - t0 - i * .12; if (a < 0 || a > .7) { q.visible = false; return; } q.visible = true; q.position.set(pos[0], pos[1] + .06 + i * .01, pos[2]); q.scale.setScalar(.3 + R * Math.pow(a / .7, .6)); q.material.opacity = .85 * (1 - a / .7); }); }
function dust(c, seed = 1, color = '#e8dcc8', n = 36) { const sp = K.sparkles(n, color, seed); sp.visible = false; c.scene.add(sp);
  return (t, t0, pos, spread = 4) => { const a = t - t0; if (a < 0 || a > .9) { sp.visible = false; return; } sp.visible = true; sp.position.set(...pos); sp.burst(a + .03, spread); }; }

// ---------- props ----------
function broccoli() { const g = new THREE.Group(); const st = mat('#8bc34a', { rough: .5 }), hd = mat('#2e9e3a', { rough: .6 }), hd2 = mat('#3bbf48', { rough: .6 });
  const stem = cyl(.32, .42, 1.3, st, 16); stem.position.y = .65; g.add(stem); const r = rng(4);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, rr = i === 8 ? 0 : .5; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.48 + r() * .12, 2), i % 2 ? hd : hd2); b.position.set(Math.cos(a) * rr, 1.55 + (i === 8 ? .3 : r() * .15), Math.sin(a) * rr); g.add(b); }
  return shadowAll(g); }
function plate() { const g = new THREE.Group(); const p = cyl(1.6, 1.35, .14, mat('#ffffff', { rough: .22 }), 40); g.add(p); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.5, .05, 8, 48), mat('#4fc3f7', { rough: .3 })); rim.rotation.x = Math.PI / 2; rim.position.y = .08; g.add(rim); return shadowAll(g); }
function toaster() { const g = new THREE.Group(); const b = box(1.9, 1.3, 1.1, mat('#cfd8dc', { metal: .8, rough: .2, env: 1.4 }), .3); b.position.y = .65; g.add(b); for (const x of [-.4, .4]) { const s = box(.24, .05, .8, mat('#263238')); s.position.set(x, 1.31, 0); g.add(s); const t = box(.2, .8, .7, mat('#e8b068', { rough: .7 }), .06); t.position.set(x, 1.5, 0); g.add(t); }
  const lv = box(.15, .3, .12, mat('#ff5252')); lv.position.set(.98, .8, 0); g.add(lv); return shadowAll(g); }
function fridge() { const g = new THREE.Group(); const wm = mat('#f4f7f9', { rough: .22, metal: .15, env: 1.2 }); const b = box(4.2, 9.4, 3.4, wm, .35); b.position.y = 4.7; g.add(b);
  const gap = box(4.22, .08, 3.42, mat('#90a4ae')); gap.position.y = 6.3; g.add(gap); for (const [y, h] of [[7.9, 2.0], [3.9, 3.4]]) { const hd = box(.24, h, .3, mat('#90a4ae', { metal: .7, rough: .3 }), .1); hd.position.set(-1.6, y, 1.8); g.add(hd); }
  [['#ff5252', .6, 7.6], ['#ffd600', 1.2, 4.6], ['#40c4ff', .2, 3.6], ['#69f0ae', 1.3, 8.4]].forEach(([c, x, y]) => { const m = cyl(.22, .22, .12, mat(c, { rough: .3 }), 16); m.rotation.x = Math.PI / 2; m.position.set(x, y, 1.74); g.add(m); });
  const dr = box(1.0, .7, .05, mat('#ffffff', { map: K.signTex('A+', { bg: '#ffffff', color: '#e53935', size: 170, w: 256, h: 180 }) })); dr.position.set(.5, 5.2, 1.73); dr.rotation.z = .1; g.add(dr); return shadowAll(g); }
function seat(col = '#ff7043') { const g = new THREE.Group(); const m = mat(col, { rough: .45 }); const st = box(2.5, .34, 2.4, m, .1); st.position.y = .17; g.add(st); const bk = box(2.5, 2.6, .34, m, .1); bk.position.set(0, 1.6, -1.05); g.add(bk);
  const cu = box(2.1, .22, 2.0, mat('#ffe082', { rough: .8 }), .1); cu.position.y = .44; g.add(cu); return shadowAll(g); }
function schoolBus() { const g = new THREE.Group(); const Y = mat('#ffc21a', { rough: .35 }), B = mat('#1c1c22', { rough: .5 }), G = mat('#9fd9ff', { rough: .05, metal: .2 });
  const body = box(5.2, 4.4, 17, Y, .55); body.position.set(0, 3.4, -1); g.add(body); const hood = box(4.8, 2.4, 3.2, Y, .45); hood.position.set(0, 2.4, 8.9); g.add(hood);
  for (const y of [2.3, 3.6]) { const s = box(5.3, .22, 17.05, B); s.position.set(0, y, -1); g.add(s); }
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const wd = box(.12, 1.6, 2.0, G, .05); wd.position.set(sx * 2.62, 4.55, -8 + i * 2.55); g.add(wd); }
  const ws = box(4.4, 1.9, .12, G, .05); ws.position.set(0, 4.5, 7.52); g.add(ws); const bump = box(5.2, .6, .5, B, .15); bump.position.set(0, 1.3, 10.6); g.add(bump);
  for (const sx of [-1.7, 1.7]) { const hl = cyl(.38, .38, .2, mat('#ffffff', { emissive: '#fff8d0', ei: .8 }), 16); hl.rotation.x = Math.PI / 2; hl.position.set(sx, 2.6, 10.55); g.add(hl); }
  const wheels = []; for (const [x, z] of [[-2.5, 6.8], [2.5, 6.8], [-2.5, -6.5], [2.5, -6.5]]) { const wh = cyl(1.15, 1.15, .7, B, 24); wh.rotation.z = Math.PI / 2; wh.position.set(x, 1.15, z); g.add(wh); const hub = cyl(.5, .5, .74, mat('#cfd8dc', { metal: .7, rough: .3 }), 16); hub.rotation.z = Math.PI / 2; hub.position.copy(wh.position); g.add(hub); wheels.push(wh, hub); }
  for (const sx of [-1, 1]) { const sg = K.sign('SCHOOL BUS', 7.5, 1.0, { bg: '#ffc21a', color: '#1c1c22', size: 120 }); sg.position.set(sx * 2.64, 5.95, -1); sg.rotation.y = sx * Math.PI / 2; g.add(sg); }
  g.userData.wheels = wheels; return shadowAll(g); }
function bill(txt = '$2') { const b = K.sign(txt, 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }
function crown(col = '#ffd84a') { const g = new THREE.Group(); const m = mat(col, { metal: .7, rough: .25, env: 1.4 }); const band = cyl(.82, .78, .5, m, 28); g.add(band);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; const sp = new THREE.Mesh(new THREE.ConeGeometry(.2, .55, 10), m); sp.position.set(Math.cos(a) * .72, .5, Math.sin(a) * .72); g.add(sp); const gm = sphere(.12, mat(['#ff4f9a', '#4fc3ff', '#7dff7a'][i % 3], { rough: .1, emissive: ['#ff4f9a', '#4fc3ff', '#7dff7a'][i % 3], ei: .3 }), 10); gm.position.set(Math.cos(a) * .82, .02, Math.sin(a) * .82); g.add(gm); } return shadowAll(g); }
let HWT = null;
function homework() { HWT = HWT || K.canvasTex(256, 340, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.strokeStyle = '#90caf9'; x.lineWidth = 3; for (let y = 90; y < H; y += 26) { x.beginPath(); x.moveTo(14, y); x.lineTo(W - 14, y); x.stroke(); } x.strokeStyle = '#ef9a9a'; x.beginPath(); x.moveTo(40, 0); x.lineTo(40, H); x.stroke();
    x.fillStyle = '#1e3a8a'; x.font = '700 40px Fredoka'; x.textAlign = 'center'; x.fillText('HOMEWORK', W / 2, 58); x.fillStyle = '#444'; x.font = '600 28px Fredoka'; x.textAlign = 'left'; ['12 + 9 =', '7 x 6 =', '45 - 18 ='].forEach((s, i) => x.fillText(s, 52, 140 + i * 52)); });
  const g = new THREE.Group(); const p = box(1.6, 2.1, .08, [mat('#f5f5f5'), mat('#f5f5f5'), mat('#f5f5f5'), mat('#f5f5f5'), new THREE.MeshStandardMaterial({ map: HWT, roughness: .6 }), mat('#f5f5f5')]); p.position.y = 1.05; g.add(p); return shadowAll(g); }
function mountain(R, H, col, seed = 1) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.ConeGeometry(R, H, 9, 1), mat(col, { rough: .85 })); m.position.y = H / 2; g.add(m);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(R * .34, H * .34, 9, 1), mat('#ffffff', { rough: .6 })); cap.position.y = H * .83 + .2; g.add(cap);
  for (const sx of [-1, 1]) { const e = sphere(R * .09, mat('#ffffff', { rough: .3 }), 20); e.position.set(sx * R * .17, H * .52, R * .5); g.add(e); const pu = sphere(R * .05, mat('#1b1b1b', { rough: .2 }), 16); pu.position.set(sx * R * .17, H * .52, R * .58); g.add(pu); }
  const sm = new THREE.Mesh(new THREE.TorusGeometry(R * .14, R * .022, 8, 24, Math.PI), mat('#1b1b1b')); sm.rotation.z = Math.PI; sm.position.set(0, H * .43, R * .56); g.add(sm); return shadowAll(g); }
function dog() { const g = new THREE.Group(); const fur = mat('#e6a64a', { rough: .75 }), dk = mat('#b9772b', { rough: .75 }), wh = mat('#fff3df', { rough: .7 });
  const body = box(1.6, 1.4, 3.0, fur, .4); body.position.y = 1.9; g.add(body); const belly = box(1.2, .3, 2.2, wh, .12); belly.position.set(0, 1.25, 0); g.add(belly);
  const head = new THREE.Group(); head.position.set(0, 2.9, 1.7); g.add(head); const sk = box(1.4, 1.3, 1.3, fur, .35); head.add(sk); const sn = box(.8, .6, .7, wh, .2); sn.position.set(0, -.25, .8); head.add(sn);
  const nose = box(.32, .24, .2, mat('#2b1a10', { rough: .3 }), .08); nose.position.set(0, -.08, 1.18); head.add(nose);
  const tongue = box(.3, .08, .4, mat('#ff7a9a', { rough: .4 }), .04); tongue.position.set(0, -.58, .95); tongue.rotation.x = .5; head.add(tongue);
  for (const s of [-1, 1]) { const e = sphere(.13, mat('#1a1110', { rough: .2 }), 10); e.position.set(s * .33, .22, .66); head.add(e); const hl = sphere(.045, mat('#ffffff', { emissive: '#ffffff', ei: .5 }), 6); hl.position.set(s * .33 + .04, .27, .77); head.add(hl);
    const ear = new THREE.Group(); ear.position.set(s * .72, .45, -.1); const eb = box(.3, 1.0, .7, dk, .14); eb.position.y = -.45; ear.add(eb); head.add(ear); head.userData['ear' + (s < 0 ? 'L' : 'R')] = ear; }
  const legs = []; for (const [x, z] of [[-.5, 1.0], [.5, 1.0], [-.5, -1.0], [.5, -1.0]]) { const l = new THREE.Group(); l.position.set(x, 1.4, z); const lb = box(.45, 1.2, .45, fur, .14); lb.position.y = -.6; l.add(lb); const pw = box(.5, .25, .55, wh, .1); pw.position.set(0, -1.2, .05); l.add(pw); g.add(l); legs.push(l); }
  const tail = new THREE.Group(); tail.position.set(0, 2.3, -1.5); const tb = box(.3, .3, 1.2, fur, .12); tb.position.set(0, .3, -.5); tb.rotation.x = .6; tail.add(tb); g.add(tail);
  const col = box(1.5, .3, .5, mat('#e53935', { rough: .4 }), .1); col.position.set(0, 2.35, 1.15); g.add(col); const tag = cyl(.18, .18, .06, mat('#ffd54f', { metal: .8, rough: .2 }), 16); tag.rotation.x = Math.PI / 2; tag.position.set(0, 2.05, 1.42); g.add(tag);
  g.userData = { head, legs, tail }; return shadowAll(g); }
function mailbox() { const g = new THREE.Group(); const post = box(.3, 3, .3, mat('#8d6e63'), .05); post.position.y = 1.5; g.add(post); const b = box(1.2, 1.1, 2.0, mat('#1e88e5', { rough: .35 }), .4); b.position.y = 3.5; g.add(b); const fl = box(.1, .8, .3, mat('#e53935')); fl.position.set(.66, 3.9, .3); g.add(fl); return shadowAll(g); }
function earthTex() { return K.canvasTex(2048, 1024, (x, W, H) => { x.fillStyle = '#2a86e8'; x.fillRect(0, 0, W, H); const rr = rng(21); const blob = (cx, cy, s, col) => { x.fillStyle = col; x.beginPath(); for (let k = 0; k <= 22; k++) { const a = k / 22 * 6.28, q = s * (.75 + rr() * .35); x.lineTo(cx + Math.cos(a) * q * 1.4, cy + Math.sin(a) * q); } x.fill(); };
  [[300, 330, 150], [470, 560, 120], [860, 300, 170], [980, 520, 150], [1180, 380, 120], [1500, 300, 190], [1640, 520, 120], [1420, 690, 100], [700, 760, 90], [1850, 420, 80]].forEach(([cx, cy, s]) => { blob(cx, cy, s * 1.08, '#e8d38c'); blob(cx, cy, s, '#3fae4a'); blob(cx + 30, cy - 20, s * .4, '#2f8f3c'); }); x.fillStyle = '#f4fbff'; x.fillRect(0, 0, W, 60); x.fillRect(0, H - 70, W, 70);
  x.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.ellipse(rr() * W, rr() * H, 40 + rr() * 90, 10 + rr() * 16, 0, 0, 6.29); x.fill(); } }); }
let ET = null;
function earth(R) { ET = ET || earthTex(); const g = new THREE.Group(); const e = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshStandardMaterial({ map: ET, roughness: .6 })); g.add(e);
  const at = new THREE.Mesh(new THREE.SphereGeometry(R * 1.06, 64, 48), new THREE.MeshBasicMaterial({ color: '#7fc4ff', transparent: true, opacity: .22, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(at); g.userData.e = e; return g; }
function spaceScene(c, stars = 4500) { const { scene } = c; scene.background = new THREE.Color('#03040c'); scene.fog = null; const r = rng(5), pos = []; for (let i = 0; i < stars; i++) { const th = r() * 6.28, ph = Math.acos(2 * r() - 1); pos.push(Math.sin(ph) * Math.cos(th) * 850, Math.cos(ph) * 850, Math.sin(ph) * Math.sin(th) * 850); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, color: '#ffffff', fog: false })));
  scene.add(new THREE.HemisphereLight('#bcd8ff', '#2a3a6a', .55)); c.autoExposure = false; c.fx.renderer.toneMappingExposure = .95; c.relight = false; c.dof = false; }
function glowTex(col) { return K.canvasTex(256, 256, (x, W, H) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, col); g.addColorStop(.35, col + 'aa'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, W, H); }); }
function sun(c, R, pos) { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false })); g.add(s);
  const hot = new THREE.Mesh(new THREE.SphereGeometry(R * .985, 48, 32), new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: .5, toneMapped: false })); hot.position.z = R * .02; g.add(hot);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#ffb020'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); gl.scale.setScalar(R * 4.2); g.add(gl); g.position.set(...pos); c.scene.add(g); return g; }

// ---------- sets ----------
const TOPY = 2.24;
function kitchenLow(c, o = {}) { const r = S.kitchen(c); r.table.scale.y = .6; c.scene.children.forEach(m => { if (m.isMesh && m !== r.table && m.position.y > 3.6 && m.position.y < 5.2 && Math.hypot(m.position.x, m.position.z - 1) < 3.2) m.visible = false; if (o.noFridge && m.isMesh && m.position.x > 10 && m.position.z < -7) m.visible = false; });
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; c.scene.add(ceil);
  const lampC = cyl(1.6, 1.2, .5, mat('#ffffff', { emissive: '#fff3c0', ei: .6 }), 24); lampC.position.set(0, 12.75, 1); c.scene.add(lampC);
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.2), new THREE.MeshStandardMaterial({ map: K.tileTex('#ffe0ec', '#ffffff', 16), roughness: .3 })); tiles.position.set(-2, 6.0, -11.7); c.scene.add(tiles);
  // open back door on the left wall, bright yard outside
  const out = new THREE.Mesh(new THREE.PlaneGeometry(6, 9), new THREE.MeshBasicMaterial({ map: K.canvasTex(128, 192, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6cc2ff'); g.addColorStop(.55, '#cdeeff'); g.addColorStop(.56, '#7bd35a'); g.addColorStop(1, '#5cb847'); x.fillStyle = g; x.fillRect(0, 0, W, H); }) }));
  out.position.set(-14.7, 4.5, 4); out.rotation.y = Math.PI / 2; c.scene.add(out); const tm = mat('#ffffff', { rough: .5 });
  for (const [z, y, dz, h] of [[4 - 3.2, 4.6, .45, 9.6], [4 + 3.2, 4.6, .45, 9.6], [4, 9.35, 6.9, .45]]) { const f = box(.5, h, dz, tm); f.position.set(-14.6, y, z); c.scene.add(f); }
  const door = box(.25, 8.9, 5.8, mat('#1e88e5', { rough: .4 }), .08); door.position.set(-12.0, 4.5, 8.6); door.rotation.y = -1.25; c.scene.add(door);
  return r; }
function townBits(c) { const R = S.town(c); const H = [], T = [], C = []; let hall = null; R.g.children.forEach(o => { const ax = Math.abs(o.position.x); if (o.isGroup && Math.abs(o.position.z + 95) < .1 && ax < .1) hall = o; else if (Math.abs(ax - 28) < .2) H.push(o); else if (Math.abs(ax - 15.5) < .2) T.push(o); else if (Math.abs(ax - 5.5) < .2) C.push(o); }); return { ...R, H, T, C, hall }; }
// give a town house two big legs (house local frame: width along x, door at +z)
function houseLegs(h, len = 9, seed = 0) { const W = h.userData.w || 14; return addLegs(h, [[-W * .26, 0], [W * .26, 0]], { len, th: len * .12, seed }); }
function nightYard(c) { const R = S.homeYard(c, { night: true }); c.scene.traverse(o => { if (o.isMesh && o.geometry?.type === 'CircleGeometry' && o.geometry.parameters.radius === 30) o.visible = false; });
  const porch = new THREE.PointLight('#ffc27a', 70, 40, 1.3); porch.position.set(3, 9, -12); c.scene.add(porch); const lamp = cyl(.35, .45, .8, mat('#fff3c0', { emissive: '#ffd27a', ei: 2 }), 12); lamp.position.set(3.2, 8.6, -16.7); R.house.add(lamp); lamp.position.set(3.2, 8.6, 7.3);
  const fill = new THREE.PointLight('#c9d4ff', 34, 60, 1.2); fill.position.set(10, 12, 14); c.scene.add(fill); return R; }

const SHOTS0 = {
  // ---------------- L0 hook ----------------
  hook_stomp(c) {
    S.homeYard(c); const o = rosie(c, -.6, 0, 8, .35); const ts = w(c, 'stomp', 0, .55); const rg = ringFx(c); const du = dust(c, 3);
    const car = car1('#ff595e'); car.scale.setScalar(.9); c.scene.add(shadowAll(car)); const cl = addLegs(car, [[-1.6, 2.6], [1.6, 2.6], [-1.6, -2.6], [1.6, -2.6]], { len: 2.6, y0: .5 });
    car.userData.wh = []; car.children.forEach(m => { if (m.geometry?.type === 'CylinderGeometry' && Math.abs(m.rotation.z - Math.PI / 2) < .01) car.userData.wh.push(m); });
    const mb = mailbox(); c.scene.add(mb); const ml = addLegs(mb, [[-.35, 0], [.35, 0]], { len: 1.5, seed: 2 });
    return t => { frame(c, t, [[-.6, 8], [1.6, 5]], { az: .35, margin: 2.4, hy: 4.4, fy: .38, minD: 13, shake: t > ts ? .25 * clamp(1 - (t - ts) * 2.5) : 0 }); stomp(o, t, ts); rg(t, ts, [-.3, 0, 8.3], 9); du(t, ts, [-.3, .4, 8.3], 3);
      const k = smooth(ts + .05, ts + .3, t); car.userData.wh.forEach(m => { m.visible = k < .5; }); const cy = cl.grow(k); const run = Math.max(0, t - ts - .3); cl.run(t, 13, .9 * smooth(ts + .25, ts + .4, t));
      car.position.set(2.6 - run * 2, cy + cl.bob(t, 13) * (run > 0 ? 1 : 0), 1 - run * 14); car.rotation.y = Math.PI - .35; car.rotation.z = Math.sin(t * 13) * .05 * (run > 0 ? 1 : 0);
      const k2 = smooth(ts + .12, ts + .35, t); const my = ml.grow(k2); ml.run(t, 14, .9 * k2); mb.position.set(-4.6 - run * 6, my + ml.bob(t, 14) * k2, 5.5 - run * 2); mb.rotation.y = -1.9;
      popAt(c, 'STOMP!', ORG, [-.6, 6.2, 8], ts, t, 0, 140); };
  },
  hook_run(c) {
    const R = townBits(c); R.C.forEach(o => { o.visible = false; }); const sel = R.H.filter(h => h.position.z > -130 && h.position.z < 0);
    const items = sel.map((h, i) => { const L = houseLegs(h, 10, i); return [h, L, h.position.x, h.position.z, h.rotation.y, i]; });
    return t => { c.wide = true; cam(c, t, [4, 13, 74], [0, 11, -10], 50, .1, .06); c.dof = false;
      items.forEach(([h, L, x0, z0, r0, i]) => { const k = smooth(.0, .25, t + (i % 3) * .05); const y = L.grow(1); L.run(t + i * .3, 12, .85); const tt = Math.max(0, t - .1);
        h.position.set(lerp(x0, Math.sign(x0) * (8 + (i % 3) * 3), smooth(0, .6, tt)), y + L.bob(t + i * .3, 12), z0 + tt * (14 + (i % 4) * 2)); h.rotation.y = lerp(r0, 0, smooth(0, .5, tt)); h.rotation.z = Math.sin(t * 12 + i) * .03; });
      popAt(c, 'RUN!', GRN, [0, 24, 20], .15, t, 0, 150); };
  },
  // ---------------- L1 ----------------
  rosie_intro(c) {
    S.homeYard(c); const o = rosie(c, 0, 0, -4, .12);
    return t => { frame(c, t, [[0, -4]], { az: .12, margin: 2.6, hy: 4.0 }); o.reset(); o.idle(t); o.wave(t, 'L'); o.blinkAt(t, 'happy'); popAt(c, 'ROSIE', PNK, [0, 6.8, -4], .3, t, 0, 140); };
  },
  rosie_mad(c) {
    S.homeYard(c); const o = rosie(c, 0, 0, -2, .5); const ts = w(c, 'stomp', 0, .3); const rg = ringFx(c); const pot = new THREE.Group(); const pp = cyl(.7, .5, 1.1, mat('#e07a4a', { rough: .6 }), 20); pp.position.y = .55; pot.add(pp); const fl = K.bush(.45, '#43a047'); fl.position.y = 1.3; pot.add(fl);
    for (let i = 0; i < 5; i++) { const f = sphere(.18, mat(['#ff4f8b', '#ffd600', '#ff7043'][i % 3], { rough: .4 }), 10); f.position.set(Math.cos(i * 1.3) * .5, 1.9 + (i % 2) * .2, Math.sin(i * 1.3) * .5); pot.add(f); } c.scene.add(shadowAll(pot)); const pl = addLegs(pot, [[-.3, 0], [.3, 0]], { len: 1.2, seed: 4 });
    return t => { frame(c, t, [[0, -2], [2.4, -1]], { az: .5, margin: 2.4, hy: 4.3, fy: .38, shake: t > ts ? .2 * clamp(1 - (t - ts) * 2.5) : 0 }); stomp(o, t, ts); rg(t, ts, [.2, 0, -1.8], 6);
      const k = smooth(ts + .05, ts + .25, t); const y = pl.grow(k); const run = Math.max(0, t - ts - .25); pl.run(t, 15, .9 * k); pot.position.set(2.4 + run * 5, y + pl.bob(t, 15) * k, -1 + run * 3); pot.rotation.y = 1.2;
      popAt(c, 'GRRR!', RED, [0, 6.6, -2], ts - .25, t, 0, 130); };
  },
  // ---------------- L2 ----------------
  dinner_stomp(c) {
    kitchenLow(c); const o = rosie(c, -.6, 0, 6.6, Math.PI + .25); const pl = plate(); pl.position.set(1.7, TOPY + .02, 4.0); c.scene.add(pl); const br = broccoli(); br.position.set(1.7, TOPY + .1, 4.0); br.scale.setScalar(.8); c.scene.add(br); const ts = w(c, 'stomped', 0, .5); const rg = ringFx(c, '#ffe9a8');
    return t => { frame(c, t, [[-.6, 6.6], [1.2, 4.6]], { az: Math.PI + .25 - .45, margin: 1.8, hy: 4.5, fy: .36, minD: 11, shake: t > ts ? .22 * clamp(1 - (t - ts) * 2.5) : 0 }); stomp(o, t, ts); rg(t, ts, [-.6, 0, 6.6], 6);
      br.position.y = TOPY + .1 + (t > ts ? Math.abs(Math.sin((t - ts) * 14)) * Math.exp(-(t - ts) * 5) * .4 : 0); popAt(c, 'STOMP!', ORG, [-.4, 6.6, 5.5], ts, t, 0, 120); };
  },
  broccoli_run(c) {
    kitchenLow(c); const pl = plate(); pl.position.set(-.3, TOPY + .02, 3.0); c.scene.add(pl); const br = broccoli(); br.scale.setScalar(.8); c.scene.add(br); const bl = addLegs(br, [[-.2, 0], [.2, 0]], { len: .9, th: .11, seed: 1 }); const tj = .8, jd = .55;
    return t => { c.dof = false; cam(c, t, [3.6, 5.6, 12.5], [-1.4, 3.0, 3.0], 42, .06); const k = smooth(0, .25, t); const H = bl.grow(k); bl.run(t, 14, .9 * k);
      let x, y; const top = TOPY + .14; if (t < tj) { x = -.3 - smooth(.3, tj, t) * .9; y = top + H + bl.bob(t, 14) * k; } else if (t < tj + jd) { const j = (t - tj) / jd; x = -1.2 - j * 2.4; y = lerp(top, 0, j) + H + 1.6 * Math.sin(Math.PI * j); bl.kick(0, .7); bl.kick(1, -.5); } else { x = -3.6 - (t - tj - jd) * 3; y = H + bl.bob(t, 14); }
      br.position.set(x, y, 3.0 + clamp((t - tj) / jd) * 1.0); br.rotation.y = -1.3; br.rotation.z = t > tj && t < tj + jd ? Math.sin(Math.PI * (t - tj) / jd) * .4 : 0;
      popAt(c, 'BYE BYE!', GRN, [-1.5, 7.6, 3.2], .3, t, 0, 120); };
  },
  // ---------------- L3 ----------------
  kitchen_run(c) {
    const KR = kitchenLow(c, { noFridge: true }); KR.table.visible = false; const fr = fridge(); c.scene.add(fr); const fl = addLegs(fr, [[-1.2, 0], [1.2, 0]], { len: 3.2, seed: 3 }); const ts = toaster(); c.scene.add(ts); const tl = addLegs(ts, [[-.45, 0], [.45, 0]], { len: .9, seed: 0 }); const D = c.I.dur;
    return t => { c.wide = true; c.dof = false; c.cam([{ t: 0, p: [13, 7, 19], l: [3, 5.5, -6], fov: 50 }, { t: D, p: [5, 7, 20], l: [-12, 5.5, 3], fov: 50 }], t, 0); const u = t / Math.max(D, .8); const y = fl.grow(1); fl.run(t, 10, .85);
      fr.position.set(5 - 17 * u, y + fl.bob(t, 10), -7 + 10 * u); fr.rotation.y = -1.09; fr.rotation.z = Math.sin(t * 10) * .04;
      const th = tl.grow(1); tl.run(t + .4, 16, .9); const ju = clamp(t / .45); const tx = 2 - 12 * u, tz = -9.2 + 11 * u; const ty = t < .45 ? 4.4 * (1 - ju) + 2.2 * Math.sin(Math.PI * ju) : 0; ts.position.set(tx, th + ty + tl.bob(t, 16), tz); ts.rotation.y = -1.0;
      popAt(c, 'RUN!', GRN, [fr.position.x, 15, fr.position.z], .2, t, 0, 130); };
  },
  chair_run(c) {
    kitchenLow(c); const ch = seat(); c.scene.add(ch); const cl = addLegs(ch, [[-.95, .9], [.95, .9], [-.95, -.9], [.95, -.9]], { len: 2.4, seed: 2 }); const d = dad(c, 0, 0, 0, 0); ch.add(d); d.position.set(0, 0, .1); d.scale.setScalar(.92);
    return t => { const x = 6 - t * 5.2, z = 4.6 + Math.sin(t * 1.4) * .6; const y = cl.grow(1); cl.run(t, 12, .85); ch.position.set(x, y + cl.bob(t, 12), z); ch.rotation.y = -Math.PI / 2 - .1; ch.rotation.z = Math.sin(t * 12) * .04;
      d.reset(); sitDown(d, .92, .55); d.position.y = .55 - 1.52 * .92 + .0; d.userData.armL.rotation.z = -2.3 - Math.sin(t * 11) * .3; d.userData.armR.rotation.z = 2.3 + Math.sin(t * 10) * .3; d.setFace('shock');
      frame(c, t, [[x, z]], { az: -.95, margin: 3.6, hy: 6.4, fy: .4, minD: 14 }); popAt(c, 'HEY!', RED, [x, 10.6, z], .25, t, 0, 130); };
  },
  // ---------------- L4 ----------------
  bus_stomp(c) {
    townBits(c); const bs = schoolBus(); bs.position.set(-4.6, 0, -2); c.scene.add(bs); const o = rosie(c, -10.4, .35, 4.2, -.2); const ts = w(c, 'stomped', 0, .6); const rg = ringFx(c); const du = dust(c, 5);
    const sg = K.sign('BUS STOP', 2.8, 1.0, { bg: '#1e88e5', color: '#ffffff', size: 120 }); sg.position.set(-11.8, 6.8, .8); c.scene.add(sg); const pole = cyl(.1, .1, 6.8, mat('#b0bec5', { metal: .6 }), 8); pole.position.set(-11.8, 3.4, .75); c.scene.add(pole);
    return t => { frame(c, t, [[-10.4, 4.2], [-7.4, 2.5]], { az: -1.0, margin: 2.8, hy: 4.6, fy: .38, shake: t > ts ? .25 * clamp(1 - (t - ts) * 2.5) : 0 }); stomp(o, t, ts); rg(t, ts, [-10.2, .36, 4.4], 8); du(t, ts, [-10.2, .6, 4.4], 3);
      popAt(c, 'STOMP!', ORG, [-10, 7.6, 4], ts, t, 0, 130); };
  },
  bus_gallop(c) {
    townBits(c); const bs = schoolBus(); c.scene.add(bs); bs.userData.wheels.forEach(m => { m.visible = false; }); const bl = addLegs(bs, [[-1.9, 6.6], [1.9, 6.6], [-1.9, -6.6], [1.9, -6.6]], { len: 4.6, y0: 1.3, seed: 1 });
    return t => { const k = smooth(0, .25, t); const gy = bl.grow(1) - 1.3; const gal = Math.abs(Math.sin(t * 7)) * 1.6 * k; bs.position.set(-4.6, gy + gal, -2 - t * 16 * k); bs.rotation.x = Math.sin(t * 7) * .09 * k;
      bl.legs.forEach((l, i) => { const ph = t * 7 + (i < 2 ? 0 : 1.4) + (i % 2) * .35; l.rotation.x = -Math.sin(ph) * 1.0 * k; l.userData.knee.rotation.x = Math.max(0, Math.sin(ph + 1.1)) * 1.3 * k; });
      cam(c, t, [16, 7, 24], [-4.6, 5.5, -12], 50, .02); popAt(c, 'GIDDY UP!', YEL, [-4.6, 16, -10 - t * 10], .3, t, 0, 120); };
  },
  // ---------------- L5 ----------------
  class_stomp(c) {
    S.classroom(c, { board: 'MATH TEST', board2: '9 x 7 = ?' }); const o = rosie(c, 0, 0, -7.0, -.45); const ts = w(c, 'stomped', 0, .3); const rg = ringFx(c); const ks = [[-5, 0, -3, .3], [6, 0, -2.5, -.4]].map(([x, y, z, r], i) => kid(c, 40 + i, x, y, z, r));
    return t => { frame(c, t, [[0, -7.0]], { az: -.2, margin: 3.2, hy: 4.8, fy: .4, minD: 17, fov: 42, shake: t > ts ? .25 * clamp(1 - (t - ts) * 2.5) : 0 }); stomp(o, t, ts); rg(t, ts, [0, 0, -6.8], 7); ks.forEach((k, i) => { k.reset(); k.idle(t + i); k.setFace(t > ts ? 'shock' : 'smile'); });
      popAt(c, 'STOMP!', ORG, [0, 6.4, -7], ts, t, 0, 130); };
  },
  desk_stampede(c) {
    const R = S.classroom(c, { board: 'MATH TEST', board2: '9 x 7 = ?' }); const tc = add(c, S.CAST.teacher(), 2, 0, -12.2, -.25, 1.0);
    const hall = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), new THREE.MeshBasicMaterial({ map: K.canvasTex(128, 160, (x, W, H) => { x.fillStyle = '#d7ecff'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffb74d'; for (let i = 0; i < 4; i++) x.fillRect(8 + i * 30, 30, 24, 100); x.fillStyle = '#e0e0e0'; x.fillRect(0, 130, W, 30); }) }));
    hall.position.set(19.7, 5, 6); hall.rotation.y = -Math.PI / 2; c.scene.add(hall); const tm = mat('#8d6e63'); for (const [z, y, dz, h] of [[6 - 4.2, 5.2, .5, 10.4], [6 + 4.2, 5.2, .5, 10.4], [6, 10.3, 8.9, .5]]) { const f = box(.6, h, dz, tm); f.position.set(19.6, y, z); c.scene.add(f); }
    const D = R.desks.map((d, i) => { d.children.forEach(m => { if (m.geometry?.parameters?.width === .25) m.visible = false; }); const L = addLegs(d, [[-1.5, -.9], [1.5, -.9], [-1.5, .9], [1.5, .9]], { len: 2.6, y0: 2.85, seed: i }); return [d, L, d.position.x, d.position.z, i]; });
    return t => { c.dof = false; cam(c, t, [-14, 10, 15], [1, 4.8, -7], 46, .05); tc.reset(); tc.idle(t); tc.userData.armL.rotation.z = -2.4; tc.userData.armR.rotation.z = 2.4; tc.setFace('shock');
      D.forEach(([d, L, x0, z0, i]) => { const tt = Math.max(0, t - (i % 4) * .06); L.run(t + i * .4, 12, .85); d.position.set(x0 + tt * (4.5 + (i % 3) * 1.2), L.bob(t + i * .4, 12) * .3 - .15, z0 + Math.sin(t * 3 + i) * .4); d.rotation.y = -Math.PI / 2 * smooth(0, .4, tt); });
      popAt(c, 'STAMPEDE!', YEL, [-2, 12, -6], .25, t, 0, 120); };
  },
  // ---------------- L6 ----------------
  pay(c) {
    S.schoolyard(c); const o = rosie(c, 3.6, 0, 9, .2); const k1 = kid(c, 60, 1.0, 0, 11.8, 2.43); const bl = bill('$2'); k1.userData.armR.add(bl); bl.position.set(0, -2.1, .5); bl.rotation.x = -1.2;
    const sg = K.sign('NO HOMEWORK $2', 7.2, 1.6, { bg: '#ff7043', color: '#ffffff', size: 110 }); sg.position.set(2.2, 6.4, 6.2); c.scene.add(sg); for (const x of [-1.3, 5.7]) { const p = cyl(.12, .12, 6.4, mat('#ffffff'), 8); p.position.set(x, 3.2, 6.2); c.scene.add(p); }
    const ks = [[-1.2, 0, 7, .5], [7, 0, 6.5, -.4]].map(([x, y, z, r], i) => kid(c, 62 + i, x, y, z, r));
    return t => { frame(c, t, [[3.6, 9], [1.0, 11.8]], { az: .55, margin: 2.2, hy: 4.4, fy: .4 }); o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.1; o.setFace('happy'); k1.reset(); k1.idle(t); k1.userData.armR.rotation.x = -1.2; k1.setFace('smile');
      ks.forEach((k, i) => { k.reset(); k.idle(t + i); k.setFace('happy'); }); popAt(c, '$2!', GRN, [1.0, 7.4, 11.8], .3, t, 0, 120); };
  },
  homework_run(c) {
    S.schoolyard(c); const o = rosie(c, 4, 0, 8, .1); const ts = w(c, 'homework', 0, .1); const rg = ringFx(c);
    const P = Array.from({ length: 9 }, (_, i) => { const h = homework(); c.scene.add(h); const L = addLegs(h, [[-.35, 0], [.35, 0]], { len: 1.0, seed: i }); const r = rng(i + 3); return [h, L, 4 + (r() - .5) * 8, 10.5 + r() * 3, (r() - .5) * 1.6, i]; });
    return t => { frame(c, t, [[4, 8]], { az: .1, margin: 3.6, hy: 4.2, fy: .38, minD: 14, shake: t > ts ? .2 * clamp(1 - (t - ts) * 2.5) : 0 }); stomp(o, t, ts, 'smug'); rg(t, ts, [4, 0, 8.2], 7);
      P.forEach(([h, L, x0, z0, dir, i]) => { const k = smooth(ts + .05 + i * .02, ts + .25 + i * .02, t); const y = L.grow(k); L.run(t + i, 15, .9 * k); const run = Math.max(0, t - ts - .25); h.position.set(x0 + dir * run * 5, y + L.bob(t + i, 15) * k, z0 - run * (2 + i % 3)); h.rotation.y = Math.atan2(dir, -1) + Math.PI; h.rotation.z = Math.sin(t * 15 + i) * .06 * k; });
      popAt(c, 'NO HOMEWORK!', GRN, [4, 7.2, 8], ts + .4, t, 0, 108); };
  },
  // ---------------- L7 ----------------
  money_400(c) {
    S.schoolyard(c); const o = rosie(c, 4, 0, 8, .15); const fan = new THREE.Group(); for (let i = 0; i < 7; i++) { const b = bill('$2'); b.position.set(0, .35, 0); b.rotation.z = -.9 + i * .3; b.geometry.translate(0, .35, 0); fan.add(b); } o.userData.armR.add(fan); fan.position.set(0, -2.2, .6);
    const rain = Array.from({ length: 26 }, () => { const b = bill('$2'); c.scene.add(b); return b; }); const tEnd = Math.max(.6, c.I.dur - .35);
    return t => { frame(c, t, [[4, 8]], { az: .15, margin: 3.0, hy: 4.0 }); o.reset(); o.idle(t); o.userData.armR.rotation.x = -2.0; o.userData.armR.rotation.z = .4; o.setFace('happy'); const v = Math.round(400 * smooth(0, tEnd, t)); setCounter(c, v, tEnd, t);
      rain.forEach((b, i) => { const r = rng(i + 9); b.position.set(4 + (r() - .5) * 14, 16 - ((t * (3 + r() * 2) + r() * 16) % 16), 8 + (r() - .5) * 8 - 3); b.rotation.set(t * 3 + i, t * 2 + i, t); }); };
  },
  queen(c) {
    S.schoolyard(c); const o = rosie(c, 4, 0, 6, .1); const cr = crown(); o.userData.head.add(cr); cr.position.set(0, 2.15, 0); const sg = K.sign('STOMP QUEEN', 10, 2.2, { bg: '#ffd84a', color: '#d81b60', size: 130, border: '#d81b60' }); sg.position.set(4, 9.6, -2); c.scene.add(sg);
    const ks = [[.6, 0, 3.6, .6], [7.4, 0, 3.8, -.6], [1.2, 0, 1, .4], [6.8, 0, 1.2, -.4]].map(([x, y, z, r], i) => kid(c, 70 + i, x, y, z, r)); const ts = .35; const rg = ringFx(c, '#ffe066');
    return t => { frame(c, t, [[4, 6]], { az: .1, margin: 4.2, hy: 4.6, fy: .42 }); stomp(o, t, ts, 'smug'); if (t > ts + .3) { o.raise('R', 1); } rg(t, ts, [4, 0, 6.2], 8); setCounter(c, 400, 99, t);
      ks.forEach((k, i) => { k.reset(); k.cheer(t + i * .3); k.setFace('happy'); }); };
  },
  // ---------------- L8 ----------------
  toe(c) {
    townBits(c).C.forEach(o => { o.visible = false; }); const o = rosie(c, 2, 0, 20, .5); const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(.55, 0), mat('#9e9e9e', { rough: .9 })); rock.position.set(2.9, .4, 21.2); c.scene.add(shadowAll(rock)); const th = w(c, 'stubbed', 0, .35);
    return t => { frame(c, t, [[2, 20]], { az: .6, margin: 3.0, hy: 4.4, fy: .38, minD: 13 }); o.reset(); const u = o.userData; if (t < th) { o.walk(t, 1, .5); o.setFace('smile'); } else { const j = Math.abs(Math.sin((t - th) * 9)); u.legR.rotation.x = -.9; u.hips.position.y = 2 + j * .45; u.armL.rotation.x = -.9; u.armR.rotation.x = -.9; u.torso.rotation.x = .25; o.setFace('shock'); }
      popAt(c, 'OUCH!', RED, [2, 6.8, 20], th, t, 0, 140); };
  },
  big_stomp(c) {
    townBits(c).C.forEach(o => { o.visible = false; }); const o = rosie(c, 2, 0, 20, .2); const ts = w(c, 'stomped', 0, .2); const rg = ringFx(c, '#fff3a0'); const rg2 = ringFx(c, '#ffffff'); const du = dust(c, 7, '#e8dcc8', 60);
    const cracks = new THREE.Group(); const cm = mat('#2b2b33', { rough: 1 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; const len = 4 + (i % 3) * 2.5; const cr = box(.22, .03, len, cm); cr.position.set(Math.sin(a) * len / 2, .09, Math.cos(a) * len / 2); cr.rotation.y = a; cracks.add(cr); } cracks.position.set(2.2, 0, 20.2); cracks.visible = false; c.scene.add(cracks);
    return t => { frame(c, t, [[2, 20]], { az: .2, margin: 3.2, hy: 4.4, fy: .39, minD: 14, shake: t > ts ? .55 * clamp(1 - (t - ts) * 1.2) : 0 }); stomp(o, t, ts, t > w(c, 'uh', 0, 9) ? 'shock' : 'angry'); rg(t, ts, [2.2, 0, 20.2], 26); rg2(t, ts + .15, [2.2, 0, 20.2], 40); du(t, ts, [2.2, .5, 20.2], 6);
      cracks.visible = t > ts; cracks.scale.setScalar(smooth(ts, ts + .2, t)); popAt(c, 'STOMP!!', ORG, [2, 7.4, 20], ts, t, 0, 150); popAt(c, 'UH OH', RED, [2, 7.4, 20], w(c, 'uh', 0, 9), t, 0, 130); };
  },
  // ---------------- L9 ----------------
  houses_stand(c) {
    const R = townBits(c); R.C.forEach(o => { o.visible = false; }); const o = rosie(c, 0, 0, 38, -.46); const sel = R.H.filter(h => h.position.z > -70 && h.position.z < 40);
    const items = sel.map((h, i) => [h, houseLegs(h, 10, i), i]);
    return t => { c.dof = false; cam(c, t, [-6, 1.6, 50], [14, 7, 0], 50, .04); o.reset(); o.idle(t); o.userData.head.rotation.x = -.15; o.setFace('shock');
      items.forEach(([h, L, i]) => { const k = smooth(.1 + (i % 5) * .08, .6 + (i % 5) * .08, t); const y = L.grow(k); L.still(); const sq = Math.exp(-Math.max(0, t - .6 - (i % 5) * .08) * 6) * Math.sin(Math.max(0, t - .6) * 20) * .15 * k; h.position.y = y * (1 + sq * .1); L.legs.forEach((l, j) => { l.userData.knee.rotation.x = .25 * (1 - k) + Math.abs(sq); l.rotation.x = -.12 * (1 - k); }); });
      popAt(c, 'WHAT?!', YEL, [1, 7.2, 36], .4, t, 0, 130); };
  },
  // ---------------- L10 ----------------
  town_jog(c) {
    const R = townBits(c); R.C.forEach(o => { o.visible = false; }); const sel = R.H.filter(h => h.position.z > -160 && h.position.z < 120);
    const items = sel.map((h, i) => { const L = houseLegs(h, 10, i); const lane = h.position.x > 0 ? 7.5 : -7.5; return [h, L, lane, h.position.z * .7, i]; });
    const hl = addLegs(R.hall, [[-8, 0], [8, 0]], { len: 16, th: 2.0, seed: 3 });
    return t => { c.wide = true; c.dof = false; cam(c, t, [50, 16, 60], [0, 9, -10], 50, .06); items.forEach(([h, L, lane, z0, i]) => { const y = L.grow(1); L.run(t + i * .37, 9, .75); h.position.set(lane, y + L.bob(t + i * .37, 9), z0 - t * 16); h.rotation.y = Math.PI; h.rotation.z = Math.sin(t * 9 + i) * .03; });
      const hy = hl.grow(1); hl.run(t, 7, .6); R.hall.position.set(0, hy + hl.bob(t, 7), -60 - t * 14); R.hall.rotation.y = Math.PI; popAt(c, 'JOGGING!', GRN, [0, 40, -20], .2, t, 0, 120); };
  },
  // ---------------- L11 ----------------
  mountains_dance(c) {
    const { scene } = c; scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 16 })); K.dayLook(scene, { focus: [0, 0, 0], shadow: 160, near: 500, far: 1600, fog: '#dcefff' }); scene.add(K.ground(3000, '#6cc644'));
    const r = rng(9); for (let i = 0; i < 12; i++) { const h = house1({ color: ['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff'][i % 4], roof: ['#ef476f', '#118ab2', '#06d6a0'][i % 3], w: 11, h: 7, trim: '#ffffff' }); h.position.set(-70 + i * 13, 0, 70 + (i % 2) * 12); h.rotation.y = r() * .4; scene.add(shadowAll(h)); }
    const M = [[-75, -10, 30, 70, '#4caf50'], [-25, -30, 36, 86, '#43a047'], [28, -24, 34, 80, '#66bb6a'], [78, -6, 30, 68, '#388e3c']].map(([x, z, R, H, col], i) => { const m = mountain(R, H, col, i); scene.add(m); const L = addLegs(m, [[-R * .42, 0], [R * .42, 0]], { len: 30, th: 3.6, seed: i }); return [m, L, x, z, i]; });
    return t => { c.wide = true; c.dof = false; cam(c, t, [0, 42, 260], [0, 58, 0], 50, .05); M.forEach(([m, L, x, z, i]) => { const y = L.grow(1); const ph = t * 6 + i * Math.PI / 2; L.kick(0, Math.max(0, Math.sin(ph)) * 1.2); L.kick(1, Math.max(0, -Math.sin(ph)) * 1.2);
      m.position.set(x + Math.sin(t * 3 + i) * 4, y + Math.abs(Math.sin(ph)) * 4, z); m.rotation.z = Math.sin(t * 3 + i) * .12; m.rotation.y = Math.sin(t * 2 + i) * .2; });
      popAt(c, 'DANCE PARTY!', PNK, [0, 150, 0], .2, t, 0, 112); };
  },
  // ---------------- L12 ----------------
  planet_legs(c) {
    spaceScene(c); const sunL = new THREE.DirectionalLight('#fff4e0', 2.6); sunL.position.set(60, 40, 80); c.scene.add(sunL); const e = earth(20); c.scene.add(e); const L = addLegs(e, [[-8, 0], [8, 0]], { len: 20, th: 2.6, y0: -16.5, seed: 2 });
    return t => { const k = smooth(.1, .6, t); L.grow(k); L.still(); L.legs.forEach((l, i) => { l.userData.knee.rotation.x = .3 * (1 - k) + Math.sin(t * 8 + i) * .05 * k; }); e.userData.e.rotation.y = t * .2; e.position.y = 8 * k; cam(c, t, [0, 4, 112], [0, 0, 0], 46, .08);
      popAt(c, 'LEGS?!', PNK, [0, 36, 0], .3, t, 0, 130); };
  },
  planet_walk(c) {
    spaceScene(c); const sn = sun(c, 26, [0, 0, 0]); const pl = new THREE.PointLight('#fff1d0', 5000, 0, 1.6); c.scene.add(pl); const e = earth(12); c.scene.add(e); const L = addLegs(e, [[-4.8, 0], [4.8, 0]], { len: 12, th: 1.6, y0: -9.9, seed: 2 }); const Rw = 50;
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(Rw, .25, 8, 180), new THREE.MeshBasicMaterial({ color: '#7fa6ff', transparent: true, opacity: .35, toneMapped: false })); orbit.rotation.x = Math.PI / 2; orbit.position.y = -16; c.scene.add(orbit);
    return t => { const a = -.35 + t * .6; L.grow(1); L.run(t, 8, .7, false); e.position.set(Math.sin(a) * Rw, L.bob(t, 8) - 16 + L.H, Math.cos(a) * Rw); e.rotation.y = a + Math.PI / 2; e.userData.e.rotation.y = t * .6;
      cam(c, t, [0, 38, 160], [0, -4, 20], 50, .05); popAt(c, 'OUT FOR A WALK', YEL, [e.position.x, e.position.y + 20, e.position.z], .3, t, 0, 104); };
  },
  // ---------------- L13 ----------------
  tiptoe(c) {
    nightYard(c); const o = rosie(c, 0, 0, 0, 0);
    return t => { const z = 12 - t * 2.2; o.position.z = z; frame(c, t, [[0, z]], { az: .45, margin: 2.8, hy: 4.3, fy: .38 }); tiptoe(o, t); o.userData.armR.rotation.z = .3; o.userData.armR.rotation.x = -2.4; o.userData.armR.rotation.y = -.3;
      popAt(c, 'SORRY!', PUR, [0, 6.8, z], .25, t, 0, 130); };
  },
  // ---------------- L14 ----------------
  come_back(c) {
    const R = nightYard(c); const L = addLegs(R.house, [[-6.5, 0], [6.5, 0]], { len: 9, th: 1.1, seed: 1 });
    const car = car1('#ff595e'); car.scale.setScalar(.9); c.scene.add(shadowAll(car)); const cl = addLegs(car, [[-1.6, 2.6], [1.6, 2.6], [-1.6, -2.6], [1.6, -2.6]], { len: 2.6, y0: .5 }); car.children.forEach(m => { if (m.geometry?.type === 'CylinderGeometry' && Math.abs(m.rotation.z - Math.PI / 2) < .01) m.visible = false; });
    const mb = mailbox(); c.scene.add(mb); const ml = addLegs(mb, [[-.35, 0], [.35, 0]], { len: 1.5, seed: 2 }); const dur = c.I.dur;
    return t => { c.wide = true; c.dof = false; cam(c, t, [12, 9, 40], [0, 8, -12], 50, .05);
      const k = 1 - smooth(dur * .55, dur * .9, t); const hz = -24 - 14 * (1 - smooth(0, dur * .55, t)); const ty = t * 4.2; L.grow(Math.max(k, .0)); L.run(ty, 1, .3 * (1 - smooth(dur * .5, dur * .6, t))); R.house.position.set(0, L.H * k + Math.abs(Math.sin(ty)) * .4 * k, hz);
      const k2 = 1 - smooth(dur * .6, dur * .85, t); cl.grow(Math.max(k2, .01)); cl.run(ty + 1, 1, .35 * k2); car.position.set(9, cl.H * k2 - .5 * (1 - k2) * 0, -6 + 10 * (1 - smooth(0, dur * .6, t))); car.rotation.y = -.5 + Math.PI;
      if (k2 < .02) { cl.legs.forEach(l => { l.visible = false; }); car.children.forEach(m => { if (m.geometry?.type === 'CylinderGeometry' && Math.abs(m.rotation.z - Math.PI / 2) < .01) m.visible = true; }); }
      const k3 = 1 - smooth(dur * .4, dur * .7, t); ml.grow(Math.max(k3, .01)); ml.run(ty + 2, 1, .35 * k3); mb.position.set(-6 + 3 * (1 - smooth(0, dur * .4, t)) * -1, ml.H * k3, 18); mb.rotation.y = 0;
      popAt(c, 'SHHH...', PUR, [0, 20, -20], .2, t, 0, 120); };
  },
  // ---------------- L15 ----------------
  dog_stomp(c) {
    nightYard(c); const o = rosie(c, -1.6, 0, 1.0, .45); const d = dog(); d.scale.setScalar(.95); d.position.set(1.4, 0, 4.2); d.rotation.y = -.2; c.scene.add(d); const ts = w(c, 'stomped', 0, .9); const rg = ringFx(c, '#fff3a0');
    return t => { frame(c, t, [[-1.6, 1.0], [1.4, 4.2]], { az: .3, margin: 2.2, hy: 4.2, fy: .36, minD: 11, shake: t > ts ? .18 * clamp(1 - (t - ts) * 2.5) : 0 }); o.reset(); o.idle(t); o.setFace(t > ts ? 'shock' : 'smile');
      const pre = t < ts ? smooth(ts - .35, ts - .08, t) : 0; d.userData.legs[1].rotation.x = -1.2 * pre; d.userData.head.rotation.x = -.15 * pre; d.userData.tail.rotation.y = Math.sin(t * 14) * .5; d.position.y = t > ts ? -Math.exp(-(t - ts) * 9) * .12 : 0;
      rg(t, ts, [1.8, 0, 5.4], 5); popAt(c, 'stomp', YEL, [1.6, 4.6, 4.6], ts, t, 0, 100); };
  },
  // ---------------- L16 ----------------
  wings_fly(c) {
    const R = nightYard(c); const hw = addWings(R.house, 10, 11, 3.6, -1); const car = car1('#ff595e'); car.scale.setScalar(.9); c.scene.add(shadowAll(car)); const cw = addWings(car, 2.6, 2.0, .8);
    const tr = c.scene.children.filter(m => m.isGroup && Math.abs(m.position.x) > 18 && m.position.z < 0); const tw = tr.map(m => [m, addWings(m, 8, 3, 1.2), m.position.y]); const mb = mailbox(); c.scene.add(mb); const mw = addWings(mb, 3.6, .6, .35);
    return t => { c.wide = true; c.dof = false; cam(c, t, [10, 7, 40], [0, 15, -14], 52, .04);
      const up = smooth(.2, c.I.dur, t); hw.flap(t, 6, .45, .3); R.house.position.y = up * 12 + Math.sin(t * 6) * .3; cw.flap(t, 11, .6); car.position.set(10, 1 + up * 10 + Math.sin(t * 11) * .2, -4); car.rotation.y = -.6;
      tw.forEach(([m, wg, y0], i) => { wg.flap(t + i, 8, .5); m.position.y = y0 + up * (8 + i * 3); }); mw.flap(t, 13, .6); mb.position.set(-7, up * 6 + 1, 14);
      popAt(c, 'WINGS?!', BLU, [0, 26, -20], .2, t, 0, 130); };
  },
  // ---------------- L17 ----------------
  dad_wings(c) {
    nightYard(c); const d = dad(c, 0, 0, 0, .3); const wg = addWings(d.userData.torso, 2.2, .5, .9, -.62);
    return t => { const y = 6 + Math.sin(t * 3) * .4 + t * .8; d.position.y = y; frame(c, t, [[0, 0]], { az: .35, margin: 4.2, hy: 5.4 + y, fy: .38, minD: 15, tilt: -.02 }); floatPose(d, t, .5, 0, 'happy'); d.userData.armL.rotation.z = -.5 - Math.sin(t * 6) * .15; d.userData.armR.rotation.z = .5 + Math.sin(t * 6) * .15; wg.flap(t, 7, .5, .3);
      popAt(c, 'DAD?!', PNK, [0, 12 + y, 0], .2, t, 0, 130); };
  },
  // ---------------- L18 ----------------
  rosie_ask(c) {
    nightYard(c); const o = rosie(c, 0, 0, -1, .1); const d = dog(); d.scale.setScalar(.8); d.position.set(2.6, 0, 1.2); d.rotation.y = -.4; c.scene.add(d); const mb = mailbox(); c.scene.add(mb); const mw = addWings(mb, 3.6, .6, .35);
    return t => { frame(c, t, [[0, -1]], { az: .1, margin: 2.8, hy: 4.0, fy: .36, push: .09 }); o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.4 * smooth(.1, .4, t); o.talk(t, 'happy'); d.userData.tail.rotation.y = Math.sin(t * 14) * .5;
      mw.flap(t, 12, .6); mb.position.set(-6.2 + t * 1.2, 3.4 + Math.sin(t * 4) * .3, -4); mb.rotation.y = Math.PI / 2; };
  },
};

// crisper look: a narrower blur for every shot unless the shot sets its own
export const SHOTS = Object.fromEntries(Object.entries(SHOTS0).map(([k, f]) => [k, c => { c.aperture = .0012; return f(c); }]));
