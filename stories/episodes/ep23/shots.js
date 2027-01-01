// Episode 23: "The Bubble Boss" — every bubble Otis blows can carry anything away, until one wraps the whole planet. Nana blew the Moon.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { house as house1, car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng } = K;

// ---------- cast ----------
const KS = .78;
const MK = {
  otis: () => K.person({ style: 'hoodie', top: '#2f9bff', topDark: '#1c6fd1', pants: '#37474f', hair: 'cap', capColor: '#ff3d8b', skin: K.SKIN.brown, shoes: '#ffffff', seed: .3 }),
  nana: () => K.person({ style: 'cardigan', top: '#b388ff', inner: '#fff8e1', pants: '#5d4037', hair: 'bun', hairColor: '#e8e8e8', skin: K.SKIN.brown, glasses: true, lashes: true, shoes: '#8d6e63', seed: 1.9 }),
  dad: () => K.person({ top: '#26a69a', pants: '#37474f', hair: 'default', hairColor: '#1b1b1b', skin: K.SKIN.brown, shoes: '#3e2723', seed: 1.2 }),
};
const PNK = '#ff7ad1', YEL = '#ffd84a', GRN = '#7dff7a', BLU = '#8fd8ff', ORG = '#ffb74d', PUR = '#d1b3ff', RED = '#ff8a80';
const GUM = '#ff5fb8';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
function whiteSole(p) { p.traverse(m => { if (m.isMesh && m.material?.color && m.material.color.getHexString() === '3a3a3a' && Math.abs(m.position.y + 1.98) < .01) { m.material = m.material.clone(); m.material.color.set('#f2f2f2'); } }); return p; }
const otis = (c, x, y, z, ry = 0) => add(c, whiteSole(MK.otis()), x, y, z, ry, KS);
const nana = (c, x, y, z, ry = 0) => add(c, MK.nana(), x, y, z, ry, .95);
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
function floatPose(p, t, a = 1, seed = 0, face = 'shock') { const u = p.userData; p.reset();
  u.armL.rotation.z = -(.4 + 1.8 * a) - Math.sin(t * 5 + seed) * .35 * a; u.armR.rotation.z = (.4 + 1.8 * a) + Math.sin(t * 5.3 + seed) * .35 * a;
  u.legL.rotation.x = Math.sin(t * 4 + seed) * .55 * a; u.legR.rotation.x = -Math.sin(t * 4 + seed) * .55 * a; u.torso.rotation.z = Math.sin(t * 1.3 + seed) * .12 * a; if (face) p.setFace(face); }
function sitDown(p, s, y = 0) { p.sit(); p.position.y = y - 1.52 * s; }

// ---------- bubbles ----------
// crisp soap-film look: clear centre, bright iridescent rim, a sharp window highlight that always faces the camera
function filmMat(col, base = .1, rim = .85, side = THREE.FrontSide) {
  return new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(col) }, base: { value: base }, rim: { value: rim }, t: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 c; uniform float base, rim, t; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float f2 = pow(f, 2.2); vec3 ir = 0.5 + 0.5 * cos(6.2831 * (f * 1.4 + vP.y * 0.3 + t * 0.15 + vec3(0.0, 0.33, 0.67))); vec3 col = mix(c, ir, 0.32 * f2) + vec3(0.28 * pow(f, 5.0)); gl_FragColor = vec4(col, clamp(base + f2 * rim, 0.0, 0.93)); }',
    transparent: true, depthWrite: false, side });
}
let HLT = null;
function hlTex() { return HLT || (HLT = K.canvasTex(256, 256, (x, W, H) => { x.clearRect(0, 0, W, H); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineCap = 'round'; x.lineWidth = 22; x.beginPath(); x.arc(150, 150, 95, Math.PI * 1.05, Math.PI * 1.42); x.stroke();
  const g = x.createRadialGradient(95, 80, 0, 95, 80, 26); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.6, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(95, 80, 26, 0, 6.29); x.fill(); })); }
function bubble(R, col = GUM, o = {}) { const g = new THREE.Group(); const m = filmMat(col, o.base ?? .1, o.rim ?? .85, o.inside ? THREE.DoubleSide : THREE.FrontSide);
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), m); s.renderOrder = 5; g.add(s);
  const hl = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), new THREE.MeshBasicMaterial({ map: hlTex(), transparent: true, depthWrite: false, toneMapped: false, opacity: .9 })); hl.renderOrder = 6; hl.visible = o.hl !== false; g.add(hl);
  g.scale.setScalar(R); g.userData = { s, hl, m, R }; return g; }
const QW = new THREE.Quaternion(), QI = new THREE.Quaternion(), VA = new THREE.Vector3(), VB = new THREE.Vector3(), VC = new THREE.Vector3(), VU = new THREE.Vector3();
function bTick(b, c, t) { const u = b.userData; u.m.uniforms.t.value = t; if (!u.hl.visible) return; b.updateMatrixWorld(true); b.getWorldPosition(VA); b.getWorldQuaternion(QW); QI.copy(QW).invert();
  VB.copy(c.camera.position).sub(VA).normalize(); VU.set(0, 1, 0).applyQuaternion(c.camera.quaternion); VC.set(1, 0, 0).applyQuaternion(c.camera.quaternion);
  VB.multiplyScalar(.8).addScaledVector(VU, .45).addScaledVector(VC, -.38).normalize().applyQuaternion(QI).multiplyScalar(.97); u.hl.position.copy(VB); u.hl.quaternion.copy(QI).multiply(c.camera.quaternion); }
// gentle soap-film wobble around a radius
function bWob(b, t, R, amp = .035, f = 5, seed = 0) { const k = amp * Math.sin(t * f + seed); b.scale.set(R * (1 + k), R * (1 - k), R * (1 + k * .5)); }
// a bubble growing from a kid's lips (head space)
function lipBubble(p, col = GUM) { const b = bubble(1, col, { base: .2, rim: .8 }); p.userData.head.add(b); b.visible = false;
  return { b, set(r) { b.visible = r > .02; b.scale.setScalar(Math.max(r, .01)); b.position.set(0, .4, .74 + r * .93); } }; }
// pink droplets bursting outward from a pop
function droplets(c, col = GUM, n = 40, seed = 3) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: col, roughness: .15, emissive: col, emissiveIntensity: .25 }); const r = rng(seed);
  const D = Array.from({ length: n }, () => { const s = sphere(1, m, 10); const v = new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize(); g.add(s); return [s, v, .6 + r() * .6, .05 + r() * .06]; }); g.visible = false; c.scene.add(g);
  return (t, t0, pos, R = 1) => { const a = t - t0; if (a < 0 || a > .8) { g.visible = false; return; } g.visible = true; g.position.set(...pos); D.forEach(([s, v, sp, sz]) => { s.position.copy(v).multiplyScalar(R * (1 + a * sp * 3)); s.position.y -= a * a * 4 * R * .2; s.scale.setScalar(sz * R * (1 - a)); }); }; }
function sparks(c, seed = 1, color = '#fff3a0', n = 44) { const sp = K.sparkles(n, color, seed); sp.visible = false; c.scene.add(sp);
  return (t, t0, pos, spread = 4) => { const a = t - t0; if (a < 0 || a > 1.0) { sp.visible = false; return; } sp.visible = true; sp.position.set(...pos); sp.burst(a + .03, spread); }; }

// ---------- props ----------
function gumPack() { const g = new THREE.Group(); const b = box(1.3, .3, .7, mat('#ff5fb8', { rough: .35, emissive: '#ff5fb8', ei: .25 }), .08); g.add(b); const st = box(1.0, .12, .5, mat('#ffffff', { rough: .3 }), .04); st.position.set(.2, .2, 0); st.rotation.y = .2; g.add(st); return shadowAll(g); }
function cat() { const g = new THREE.Group(); const fur = mat('#ff9f43', { rough: .7 }), dk = mat('#e07b1a', { rough: .7 }), wh = mat('#fff4e0', { rough: .8 });
  const body = box(1.5, 1.2, 2.3, fur, .5); body.position.y = 1.0; g.add(body); const bel = box(1.2, .5, 1.8, wh, .25); bel.position.set(0, .55, .1); g.add(bel);
  for (let i = 0; i < 3; i++) { const s = box(1.54, .16, .22, dk, .06); s.position.set(0, 1.55, -.6 + i * .5); g.add(s); }
  const head = new THREE.Group(); head.position.set(0, 1.85, 1.2); g.add(head); const hd = box(1.35, 1.15, 1.1, fur, .42); head.add(hd); const mz = box(.75, .45, .3, wh, .15); mz.position.set(0, -.25, .5); head.add(mz);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.28, .55, 4), fur); e.position.set(sx * .4, .72, 0); e.rotation.y = Math.PI / 4; head.add(e); const ei = new THREE.Mesh(new THREE.ConeGeometry(.16, .35, 4), mat('#ffb3c7')); ei.position.set(sx * .4, .7, .08); ei.rotation.y = Math.PI / 4; head.add(ei);
    const eye = sphere(.15, mat('#1b1b1b', { rough: .2 }), 12); eye.position.set(sx * .3, .12, .56); eye.scale.z = .5; head.add(eye); const gl = sphere(.05, mat('#ffffff', { emissive: '#ffffff', ei: .6 }), 8); gl.position.set(sx * .3 - .04, .17, .63); head.add(gl);
    for (const k of [-1, 1]) { const wk = box(.6, .025, .025, mat('#ffffff')); wk.position.set(sx * .55, -.2 + k * .06, .58); wk.rotation.z = sx * k * .15; head.add(wk); } }
  const nose = box(.16, .11, .08, mat('#ff6f91'), .03); nose.position.set(0, -.08, .67); head.add(nose);
  const legs = []; for (const [x, z] of [[-.45, .8], [.45, .8], [-.45, -.8], [.45, -.8]]) { const l = box(.38, .7, .38, fur, .15); l.position.set(x, .35, z); g.add(l); legs.push(l); }
  const tail = new THREE.Group(); tail.position.set(0, 1.2, -1.1); g.add(tail); for (let i = 0; i < 5; i++) { const s = cyl(.14, .16, .5, i % 2 ? dk : fur, 8); s.position.set(0, .2 + i * .42, -.15 - i * .06); s.rotation.x = -.2; tail.add(s); }
  g.userData = { head, legs, tail }; return shadowAll(g); }
function whale() { const g = new THREE.Group(); const bl = mat('#3d7de0', { rough: .35 }), bel = mat('#d8ecff', { rough: .5 });
  const b = sphere(1, bl, 40); b.scale.set(2.4, 2.0, 5.2); g.add(b); const be = sphere(1, bel, 32); be.scale.set(2.0, 1.2, 4.4); be.position.set(0, -.9, .3); g.add(be);
  for (let i = 0; i < 6; i++) { const gr = box(1.9 - Math.abs(i - 2.5) * .12, .06, 3.2, mat('#9cc7ff')); gr.position.set(0, -2.02, 1.4 - i * .0); gr.position.x = 0; gr.position.y = -1.85 - (i % 2) * .0; gr.position.z = 1.2; gr.rotation.z = 0; gr.position.x = -.9 + i * .36; gr.scale.set(.08, 1, 1); g.add(gr); }
  const tail = new THREE.Group(); tail.position.set(0, .4, -5.0); g.add(tail); const ts = box(.9, .9, 2.2, bl, .4); ts.position.z = -.8; tail.add(ts); for (const sx of [-1, 1]) { const f = box(2.4, .25, 1.4, bl, .2); f.position.set(sx * 1.2, 0, -1.9); f.rotation.y = sx * .35; tail.add(f); }
  for (const sx of [-1, 1]) { const fl = box(1.8, .2, .9, bl, .15); fl.position.set(sx * 2.3, -.8, 1.6); fl.rotation.z = sx * -.5; g.add(fl); const e = sphere(.26, mat('#111', { rough: .2 }), 12); e.position.set(sx * 1.95, .1, 3.0); g.add(e); const gl = sphere(.08, mat('#fff', { emissive: '#fff', ei: .6 }), 8); gl.position.set(sx * 2.08, .2, 3.15); g.add(gl); }
  const sm = new THREE.Mesh(new THREE.TorusGeometry(1.2, .07, 8, 30, Math.PI * .7), mat('#1b2a4a')); sm.rotation.set(0, Math.PI / 2, Math.PI + .9); sm.position.set(0, -.2, 4.4); g.add(sm);
  g.userData = { tail }; return shadowAll(g); }
function airplane() { const g = new THREE.Group(); const wm = mat('#ffffff', { rough: .3, metal: .1 }), rm = mat('#ff4f6d', { rough: .4 }), gm = mat('#1d3b6e', { rough: .1, metal: .4 });
  const f = cyl(.8, .8, 8, wm, 24); f.rotation.x = Math.PI / 2; g.add(f); const n = sphere(.8, wm, 20); n.scale.z = 1.6; n.position.z = 4; g.add(n); const tc = new THREE.Mesh(new THREE.ConeGeometry(.8, 2.2, 24), wm); tc.rotation.x = -Math.PI / 2; tc.position.z = -5.1; g.add(tc);
  const st = cyl(.82, .82, 7.5, rm, 24, 1); st.rotation.x = Math.PI / 2; st.scale.set(1.01, 1, .25); st.position.y = -.1; g.add(st);
  const wg = box(10, .18, 1.8, wm, .08); wg.position.set(0, -.3, .3); g.add(wg); const hs = box(3.6, .14, 1, wm, .06); hs.position.set(0, .1, -5.2); g.add(hs); const vs = box(.16, 1.9, 1.3, rm, .06); vs.position.set(0, 1.1, -5.3); vs.rotation.x = -.3; g.add(vs);
  for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) { const wd = box(.05, .24, .3, gm, .03); wd.position.set(sx * .79, .28, 3 - i * .75); g.add(wd); }
  const ck = box(1.0, .4, .6, gm, .15); ck.position.set(0, .45, 4.3); ck.rotation.x = .4; g.add(ck); return shadowAll(g); }
function cerealBowl() { const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * .5; pts.push(new THREE.Vector2(Math.sin(a) * 1.0 + .05, -Math.cos(a) * .7 + .7)); }
  const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), mat('#ffca28', { rough: .25 })); b.material.side = THREE.DoubleSide; g.add(b); const milk = cyl(.95, .95, .05, mat('#ffffff', { rough: .3 }), 32); milk.position.y = .55; g.add(milk);
  const r = rng(8); const cols = ['#ff7043', '#ffeb3b', '#8bc34a', '#ab47bc']; for (let i = 0; i < 16; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(.1, .05, 6, 12), mat(cols[i % 4], { rough: .6 })); const a = r() * 6.28, rr = r() * .75; o.position.set(Math.cos(a) * rr, .6, Math.sin(a) * rr); o.rotation.set(Math.PI / 2 + (r() - .5), 0, r()); g.add(o); }
  return shadowAll(g); }
function pancakes() { const g = new THREE.Group(); const pl = cyl(1.3, 1.1, .12, mat('#ffffff', { rough: .3 }), 32); g.add(pl); for (let i = 0; i < 5; i++) { const p = cyl(1.0 - i * .02, 1.0 - i * .02, .22, mat('#e0a35a', { rough: .6 }), 28); p.position.y = .17 + i * .22; p.rotation.y = i; g.add(p); }
  const but = box(.45, .14, .4, mat('#fff176', { rough: .3 }), .05); but.position.y = 1.32; g.add(but); const syr = cyl(.8, .8, .04, mat('#9a4b12', { rough: .1 }), 24); syr.position.y = 1.24; g.add(syr); return shadowAll(g); }
function toaster() { const g = new THREE.Group(); const b = box(1.9, 1.3, 1.1, mat('#cfd8dc', { metal: .8, rough: .2, env: 1.4 }), .3); b.position.y = .65; g.add(b); for (const x of [-.4, .4]) { const s = box(.24, .05, .8, mat('#263238')); s.position.set(x, 1.31, 0); g.add(s); const t = box(.2, .8, .7, mat('#e8b068', { rough: .7 }), .06); t.position.set(x, 1.5, 0); g.add(t); }
  const lv = box(.15, .3, .12, mat('#263238')); lv.position.set(.98, .8, 0); g.add(lv); return shadowAll(g); }
function schoolBus() { const g = new THREE.Group(); const Y = mat('#ffc21a', { rough: .35 }), B = mat('#1c1c22', { rough: .5 }), G = mat('#9fd9ff', { rough: .05, metal: .2 });
  const body = box(5.2, 4.4, 17, Y, .55); body.position.set(0, 3.4, -1); g.add(body); const hood = box(4.8, 2.4, 3.2, Y, .45); hood.position.set(0, 2.4, 8.9); g.add(hood);
  for (const y of [2.3, 3.6]) { const s = box(5.3, .22, 17.05, B); s.position.set(0, y, -1); g.add(s); }
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const wd = box(.12, 1.6, 2.0, G, .05); wd.position.set(sx * 2.62, 4.55, -8 + i * 2.55); g.add(wd); }
  const ws = box(4.4, 1.9, .12, G, .05); ws.position.set(0, 4.5, 7.52); g.add(ws); const bump = box(5.2, .6, .5, B, .15); bump.position.set(0, 1.3, 10.6); g.add(bump);
  for (const sx of [-1.7, 1.7]) { const hl = cyl(.38, .38, .2, mat('#ffffff', { emissive: '#fff8d0', ei: .8 }), 16); hl.rotation.x = Math.PI / 2; hl.position.set(sx, 2.6, 10.55); g.add(hl); }
  for (const [x, z] of [[-2.5, 6.8], [2.5, 6.8], [-2.5, -6.5], [2.5, -6.5]]) { const wh = cyl(1.15, 1.15, .7, B, 24); wh.rotation.z = Math.PI / 2; wh.position.set(x, 1.15, z); g.add(wh); const hub = cyl(.5, .5, .74, mat('#cfd8dc', { metal: .7, rough: .3 }), 16); hub.rotation.z = Math.PI / 2; hub.position.copy(wh.position); g.add(hub); }
  for (const sx of [-1, 1]) { const sg = K.sign('SCHOOL BUS', 7.5, 1.0, { bg: '#ffc21a', color: '#1c1c22', size: 120 }); sg.position.set(sx * 2.64, 5.95, -1); sg.rotation.y = sx * Math.PI / 2; g.add(sg); }
  return shadowAll(g); }
function bill() { const b = K.sign('$1', 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }
function crown(col = '#ffd84a') { const g = new THREE.Group(); const m = mat(col, { metal: .7, rough: .25, env: 1.4 }); const band = cyl(.82, .78, .5, m, 28); g.add(band);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; const sp = new THREE.Mesh(new THREE.ConeGeometry(.2, .55, 10), m); sp.position.set(Math.cos(a) * .72, .5, Math.sin(a) * .72); g.add(sp); const gm = sphere(.12, mat(['#ff4f9a', '#4fc3ff', '#7dff7a'][i % 3], { rough: .1, emissive: ['#ff4f9a', '#4fc3ff', '#7dff7a'][i % 3], ei: .3 }), 10); gm.position.set(Math.cos(a) * .82, .02, Math.sin(a) * .82); g.add(gm); } return shadowAll(g); }
function dirtChunk(wd, d, h = 4) { const g = new THREE.Group(); const top = box(wd, .6, d, mat('#6cc644', { rough: .9 }), .2); top.position.y = -.3; g.add(top); const dirt = new THREE.Mesh(new THREE.ConeGeometry(Math.max(wd, d) * .62, h, 7), mat('#8d5a34', { rough: .95 })); dirt.rotation.x = Math.PI; dirt.position.y = -.6 - h / 2; g.add(dirt); return shadowAll(g); }
function puffCloud(s = 1, seed = 1) { const g = new THREE.Group(); const m = mat('#ffffff', { rough: 1, emissive: '#ffffff', ei: .18 }); const r = rng(seed); for (let i = 0; i < 6; i++) { const sp = sphere(2.4 + r() * 1.6, m, 18); sp.position.set((i - 2.5) * 2.6, r() * 1.4, (r() - .5) * 2.4); sp.scale.y = .72; g.add(sp); } g.scale.setScalar(s); return g; }
function moonTex() { return K.canvasTex(1024, 512, (x, W, H) => { x.fillStyle = '#d9d6cc'; x.fillRect(0, 0, W, H); const r = rng(77); for (let i = 0; i < 90; i++) { const cx = r() * W, cy = r() * H, rr = 6 + r() * r() * 60; const g = x.createRadialGradient(cx, cy, rr * .2, cx, cy, rr); g.addColorStop(0, 'rgba(150,146,138,.9)'); g.addColorStop(.8, 'rgba(170,166,158,.7)'); g.addColorStop(1, 'rgba(235,232,225,.0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, rr, 0, 6.29); x.fill(); }
  for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(160,158,150,.45)'; x.beginPath(); x.ellipse(r() * W, r() * H, 60 + r() * 90, 40 + r() * 50, r() * 3, 0, 6.29); x.fill(); } }); }
let MT = null;
function moon(c, R, pos) { MT = MT || moonTex(); const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(R, 72, 48), new THREE.MeshStandardMaterial({ map: MT, roughness: .9, emissive: '#fff6dc', emissiveMap: MT, emissiveIntensity: .1, fog: false })); g.add(m); g.position.set(...pos); c.scene.add(g); g.userData.m = m; return g; }
// ---------- sets ----------
const TOPY = 2.24;
function kitchenLow(c) { const r = S.kitchen(c); r.table.scale.y = .6; c.scene.children.forEach(o => { if (o.isMesh && o !== r.table && o.position.y > 3.6 && o.position.y < 5.2 && Math.hypot(o.position.x, o.position.z - 1) < 3.2) o.visible = false; });
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; c.scene.add(ceil);
  const lampC = cyl(1.6, 1.2, .5, mat('#ffffff', { emissive: '#fff3c0', ei: .6 }), 24); lampC.position.set(0, 12.75, 1); c.scene.add(lampC);
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.2), new THREE.MeshStandardMaterial({ map: K.tileTex('#ffe0ec', '#ffffff', 16), roughness: .3 })); tiles.position.set(-2, 6.0, -11.7); c.scene.add(tiles); return r; }
function townBits(c) { const R = S.town(c); const H = [], T = [], C = []; let hall = null; R.g.children.forEach(o => { const ax = Math.abs(o.position.x); if (o.isGroup && Math.abs(o.position.z + 95) < .1 && ax < .1) hall = o; else if (Math.abs(ax - 28) < .2) H.push(o); else if (Math.abs(ax - 15.5) < .2) T.push(o); else if (Math.abs(ax - 5.5) < .2) C.push(o); }); return { ...R, H, T, C, hall }; }
function nightYard(c) { const R = S.homeYard(c, { night: true }); c.scene.traverse(o => { if (o.isMesh && o.geometry?.type === 'CircleGeometry' && o.geometry.parameters.radius === 30) o.visible = false; });
  const porch = new THREE.PointLight('#ffc27a', 70, 40, 1.3); porch.position.set(3, 9, -12); c.scene.add(porch); const lamp = cyl(.35, .45, .8, mat('#fff3c0', { emissive: '#ffd27a', ei: 2 }), 12); lamp.position.set(3.2, 8.6, -16.7); c.scene.add(lamp);
  const fill = new THREE.PointLight('#c9d4ff', 30, 60, 1.2); fill.position.set(10, 12, 14); c.scene.add(fill); return R; }
function clearGroups(c, test) { c.scene.traverse(o => { if (o.isGroup && o.parent === c.scene && test(o.position)) o.visible = false; }); }

export const SHOTS = {
  // ---------------- L0 hook ----------------
  hook_blow(c) {
    S.homeYard(c); const o = otis(c, .3, 0, 8, .6); const lb = lipBubble(o); const car = car1('#ff595e'); car.scale.setScalar(.9); car.position.set(3.5, 0, -6); car.rotation.y = -.5; c.scene.add(shadowAll(car));
    const cb = bubble(6.2); c.scene.add(cb); const dr = droplets(c);
    return t => { cam(c, t, [1.8, 5.0, 21], [1.2, 3.0, 0], 46, .12, .05);
      o.reset(); o.idle(t); o.setFace('smug'); o.userData.armL.rotation.x = -.5; lb.set(.55 + .2 * Math.sin(t * 8)); bTick(lb.b, c, t);
      const lift = 1.5 + t * 5.5; car.position.y = lift; car.rotation.z = Math.sin(t * 3) * .12; car.rotation.x = Math.sin(t * 2.3) * .08; cb.position.set(3.5, lift + 2.4, -6); bWob(cb, t, 6.2); bTick(cb, c, t);
      popAt(c, 'WHOOSH!', PNK, [3.5, lift + 9, -6], .05, t, 0, 130); };
  },
  hook_houses(c) {
    const R = townBits(c); const sel = R.H.filter(h => h.position.z > -50 && h.position.z < 40); const cars = R.C.filter(h => h.position.z > -30 && h.position.z < 40);
    const items = [...sel.map((h, i) => [h, bubble(12.5), 7, i * .11, 1]), ...cars.map((h, i) => [h, bubble(5), 2.2, .2 + i * .09, 1.6])]; items.forEach(([h, b]) => c.scene.add(b));
    return t => { c.wide = true; cam(c, t, [6, 16, 52], [26, 14, -14], 52, .1, .04);
      items.forEach(([h, b, oy, t0, sp], i) => { const a = Math.max(0, t - t0); const lift = a * (7 + (i % 3) * 3) * sp + a * a * 4; h.position.y = lift; h.rotation.z = Math.sin(t * 2 + i) * .04; b.position.set(h.position.x, lift + oy, h.position.z); bWob(b, t, b.userData.R, .03, 4, i); bTick(b, c, t); });
      popAt(c, 'FLOAT AWAY!', PNK, [24, 26, -10], .15, t, 0, 120); };
  },
  // ---------------- L1 ----------------
  otis_intro(c) {
    S.homeYard(c); const o = otis(c, 0, 0, -5, .12); const sn = new THREE.Group(); const ball = sphere(.6, mat('#ff7043', { rough: .4 }), 20); sn.add(ball); const b1 = bubble(.95); sn.add(b1); sn.scale.setScalar(.8); c.scene.add(sn);
    const duck = new THREE.Group(); const db = sphere(.5, mat('#ffd600', { rough: .3 }), 16); db.scale.set(1.2, .9, 1); duck.add(db); const dh = sphere(.32, mat('#ffd600', { rough: .3 }), 14); dh.position.set(.45, .45, 0); duck.add(dh); const bk = box(.3, .1, .2, mat('#ff8f00')); bk.position.set(.8, .4, 0); duck.add(bk); const b2 = bubble(1.0); duck.add(b2); duck.scale.setScalar(.75); c.scene.add(shadowAll(duck));
    return t => { frame(c, t, [[0, -5]], { az: .12, margin: 2.8, hy: 3.9 }); o.reset(); o.idle(t); o.wave(t, 'L'); o.blinkAt(t, 'happy');
      sn.position.set(1.9, 6.0 + Math.sin(t * 2) * .25 + t * .3, -6.2); duck.position.set(-1.7, 6.4 + Math.cos(t * 2.2) * .25 + t * .3, -6.4); duck.rotation.y = t; bTick(b1, c, t); bTick(b2, c, t);
      popAt(c, 'OTIS', PNK, [0, 6.6, -5], .3, t, 0, 140); };
  },
  nana_gum(c) {
    S.homeYard(c); const n = nana(c, -1.5, 0, -11.2, .5); const o = otis(c, 1.9, 0, -9.4, -.45); const gp = gumPack(); n.userData.armR.add(gp); gp.position.set(0, -2.05, .35); gp.scale.setScalar(1.05); const sp = sparks(c, 4, '#ffd1f0', 36);
    return t => { frame(c, t, [[-1.5, -11.2], [1.9, -9.4]], { az: .35, margin: 1.5, hy: 4.6, fy: .38 }); n.reset(); n.idle(t); n.userData.armR.rotation.x = -1.2 * smooth(0, .4, t); n.talk(t, 'happy'); o.reset(); o.idle(t); o.userData.armL.rotation.x = -.9 * smooth(.3, .7, t); o.setFace(t > .5 ? 'happy' : 'shock');
      gp.rotation.y = t * .6; sp(t, .35, (() => { gp.updateMatrixWorld(true); const v = new THREE.Vector3(); gp.getWorldPosition(v); return [v.x, v.y, v.z]; })(), 1.6); popAt(c, 'MAGIC GUM', PNK, [0, 8.6, -10], .4, t, 0, 112); };
  },
  // ---------------- L2 ----------------
  break_blow(c) {
    kitchenLow(c); const o = otis(c, -.6, 0, 6.4, Math.PI + .25); const lb = lipBubble(o); const bw = cerealBowl(); bw.position.set(-.2, TOPY + .02, 3.2); c.scene.add(bw); const tp = w(c, 'blew', 0, .5);
    return t => { frame(c, t, [[-.6, 6.4], [-.2, 3.4]], { az: Math.PI + .25 - .45, margin: 1.8, hy: 4.5, fy: .36, minD: 11 }); o.reset(); o.idle(t); o.setFace('smug'); const k = smooth(tp - .2, tp + .5, t); lb.set(.35 + .75 * k + .04 * Math.sin(t * 9)); bTick(lb.b, c, t);
      popAt(c, 'BLOOOW', PNK, [-.3, 6.6, 4.5], tp + .1, t, 0, 110); };
  },
  bowl_float(c) {
    kitchenLow(c); const bw = cerealBowl(); c.scene.add(bw); const b = bubble(2.0); c.scene.add(b);
    const bits = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(.1, .05, 6, 12), mat(['#ff7043', '#ffeb3b', '#8bc34a', '#ab47bc'][i % 4], { rough: .6 })); c.scene.add(m); return m; }); const milk = sphere(.22, mat('#ffffff', { rough: .2 }), 14); c.scene.add(milk);
    return t => { cam(c, t, [1.6, 4.8, 17], [-.4, 6.0, 4.4], 46, .05); const y = TOPY + .3 + smooth(0, 1.6, t) * 6.2; bw.position.set(-.2, y - .6, 3.2); bw.rotation.z = Math.sin(t * 2) * .2; b.position.set(-.2, y, 3.2); bWob(b, t, 2.0); bTick(b, c, t);
      bits.forEach((m, i) => { const r = rng(i + 4); m.position.set(-.2 + Math.sin(t * 1.5 + i) * .9 * r(), y + .3 + Math.cos(t * 1.2 + i * 2) * .6, 3.2 + Math.sin(t + i * 3) * .8 * r()); m.rotation.set(t * 2 + i, t + i, 0); }); milk.position.set(-.2 + Math.sin(t * 2) * .5, y + .7, 3.0); milk.scale.set(1 + Math.sin(t * 6) * .2, 1 - Math.sin(t * 6) * .2, 1);
      popAt(c, 'BYE CEREAL!', YEL, [-.2, y + 3, 3.2], .3, t, 0, 110); };
  },
  // ---------------- L3 ----------------
  kitchen_float(c) {
    kitchenLow(c); const d = dad(c, 1.8, 0, -4.2, .3); const pc = pancakes(); const ts = toaster(); c.scene.add(pc, ts); const bp = bubble(2.0), bt = bubble(2.1); c.scene.add(bp, bt); const mug = cyl(.4, .35, .8, mat('#ff7043', { rough: .3 }), 16); d.userData.armR.add(mug); mug.position.set(0, -2.0, .3);
    return t => { cam(c, t, [2.8, 7.5, 16], [-.3, 5.0, -1.2], 48, .05); const y1 = 3.6 + smooth(0, 1.8, t) * 5.5, y2 = 3.0 + smooth(.2, 2.0, t) * 6.5;
      pc.position.set(-3.2, y1 - .6, .5); pc.rotation.z = Math.sin(t * 2) * .2; bp.position.set(-3.2, y1, .5); bWob(bp, t, 2.0); ts.position.set(-1.4, y2 - .8, 4.4); ts.rotation.y = t * .8; bt.position.set(-1.4, y2, 4.4); bWob(bt, t, 2.1, .04, 4.4, 2); bTick(bp, c, t); bTick(bt, c, t);
      d.reset(); d.idle(t); d.userData.armR.rotation.x = -1.1; d.userData.armL.rotation.z = -1.0 * smooth(.2, .6, t); d.userData.head.rotation.x = -.3 * smooth(.3, .8, t); d.setFace(t > .4 ? 'shock' : 'talkA'); popAt(c, 'MY PANCAKES!', RED, [-.6, 10.2, -1.2], .5, t, 0, 96); };
  },
  cat_float(c) {
    kitchenLow(c); const ct = cat(); ct.scale.setScalar(.9); c.scene.add(ct); const b = bubble(2.5); c.scene.add(b);
    return t => { cam(c, t, [4.2, 6.0, 12.5], [.4, 5.2, 1.0], 46, .08); const y = 5.5 + Math.sin(t * 1.6) * .35 + t * .5; ct.position.set(-.4, y - 1.5, 0); ct.rotation.y = .5 + Math.sin(t * .8) * .3; ct.rotation.z = Math.sin(t * 1.7) * .15; b.position.set(-.4, y, 0); bWob(b, t, 2.5); bTick(b, c, t);
      ct.userData.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 12 + i * 1.6) * .8; }); ct.userData.tail.rotation.z = Math.sin(t * 4) * .5; ct.userData.head.rotation.z = Math.sin(t * 3) * .12;
      popAt(c, 'MEOW?!', ORG, [-.4, y + 3.2, 0], .2, t, 0, 120); };
  },
  // ---------------- L4 ----------------
  bus_blow(c) {
    townBits(c); const bs = schoolBus(); bs.position.set(-4.6, 0, -2); c.scene.add(bs); const o = otis(c, -10.4, .35, 4.2, -.2); const lb = lipBubble(o); const tp = w(c, 'blew', 0, .6);
    const sg = K.sign('BUS STOP', 2.8, 1.0, { bg: '#1e88e5', color: '#ffffff', size: 120 }); sg.position.set(-11.8, 6.8, .8); c.scene.add(sg); const pole = cyl(.1, .1, 6.8, mat('#b0bec5', { metal: .6 }), 8); pole.position.set(-11.8, 3.4, .75); c.scene.add(pole);
    return t => { frame(c, t, [[-10.4, 4.2], [-7.4, 2.5]], { az: -1.0, margin: 2.2, hy: 4.6, fy: .38 }); o.reset(); o.idle(t); o.setFace('determined'); const k = smooth(tp, tp + 1.0, t); lb.set(.35 + 1.1 * k + .05 * Math.sin(t * 9)); bTick(lb.b, c, t);
      popAt(c, 'BIG ONE!', PNK, [-8.5, 8.2, 3.5], tp + .3, t, 0, 112); };
  },
  bus_float(c) {
    townBits(c); const bs = schoolBus(); c.scene.add(bs); const o = otis(c, 0, 0, 0, 0); bs.add(o); o.position.set(0, 5.62, 2.0); o.rotation.y = .5; o.scale.setScalar(KS); const b = bubble(11.5); c.scene.add(b);
    return t => { const lift = smooth(0, 2.2, t) * 9 + t * 1.2; bs.position.set(-4.6, lift, -2); bs.rotation.z = Math.sin(t * 1.6) * .05; bs.rotation.x = Math.sin(t * 1.2) * .04; b.position.set(-4.6, lift + 4.4, -1.6); bWob(b, t, 11.5, .025, 3.5);
      cam(c, t, [12, 4 + lift * .5, 26], [-4.6, 7.5 + lift * .85, -1], 50, .04); bTick(b, c, t); o.reset(); o.cheer(t); o.setFace('happy'); popAt(c, 'LIFTOFF!', GRN, [-4.6, lift + 14, -1], .35, t, 0, 120); };
  },
  // ---------------- L5 ----------------
  bus_sky(c) {
    townBits(c); const bs = schoolBus(); c.scene.add(bs); const o = otis(c, 0, 0, 0, 0); bs.add(o); o.position.set(0, 5.62, 3.0); o.rotation.y = .9; o.scale.setScalar(KS); const b = bubble(11.5); c.scene.add(b);
    return t => { const z = 30 - t * 14, y = 34 + Math.sin(t * 1.5) * 1.2; bs.position.set(-2, y, z); bs.rotation.set(Math.sin(t * 1.3) * .05, 0, Math.sin(t * 1.1) * .06); b.position.set(-2, y + 4.4, z + .4); bWob(b, t, 11.5, .025, 3.5);
      cam(c, t, [22, y + 9, z + 28], [-2, y + 3, z - 2], 50, 0); bTick(b, c, t); o.reset(); o.wave(t, 'R'); o.setFace('happy'); popAt(c, 'WHEEE!', YEL, [-2, y + 15, z], .2, t, 0, 130); };
  },
  wave_kids(c) {
    S.schoolyard(c); const ks = [[1.4, 0, 2, .1], [4.2, 0, .8, -.1], [7.0, 0, 2.4, -.25], [2.6, 0, 4.6, .05], [5.8, 0, 5.2, -.12]].map(([x, y, z, r], i) => kid(c, 20 + i, x, y, z, r));
    const bs = schoolBus(); c.scene.add(bs); bs.scale.setScalar(.62); const b = bubble(7.6); c.scene.add(b);
    return t => { cam(c, t, [4.6, 3.2, 26], [4.4, 2.6, 2], 56, .04); const x = 10 - t * 7; bs.position.set(x, 11.5, -8); bs.rotation.y = -Math.PI / 2; b.position.set(x, 14.2, -8); bWob(b, t, 7.6, .03, 3.5); bTick(b, c, t);
      ks.forEach((k, i) => { k.reset(); k.wave(t + i * .3, i % 2 ? 'L' : 'R'); k.userData.head.rotation.x = -.35; k.setFace(i % 2 ? 'happy' : 'shock'); k.userData.hips.position.y = 2 + Math.abs(Math.sin(t * 6 + i)) * .3; }); popAt(c, 'HI OTIS!', GRN, [4, 9, 2], .25, t, 0, 112); };
  },
  // ---------------- L6 ----------------
  class_blow(c) {
    S.classroom(c, { board: 'MATH TEST', board2: '7 x 8 = ?' }); const o = otis(c, 0, 0, -7.2, -.45); const lb = lipBubble(o); const ks = [[-5, 0, -3, .3], [6, 0, -2.5, -.4]].map(([x, y, z, r], i) => kid(c, 40 + i, x, y, z, r));
    return t => { frame(c, t, [[0, -7.2]], { az: 0, margin: 3.2, hy: 4.8, fy: .4, minD: 18, fov: 42 }); o.reset(); o.idle(t); o.setFace('smug'); lb.set(.35 + .8 * smooth(0, .7, t)); bTick(lb.b, c, t); ks.forEach((k, i) => { k.reset(); k.idle(t + i); k.setFace('shock'); });
      popAt(c, 'UH OH, TEST', RED, [1.2, 9.6, -12], .3, t, 0, 104); };
  },
  board_float(c) {
    S.classroom(c, { board: 'MATH TEST', board2: '7 x 8 = ?' }); const parts = []; c.scene.traverse(o => { if (o.isMesh && o.geometry?.parameters && Math.abs(o.position.z + 15.75) < .5 && o.position.y > 6 && o.position.y < 10 && o.geometry.parameters.width >= 17) parts.push(o); }); parts.forEach(p => { p.userData.p0 = p.position.clone(); });
    const b = bubble(10.5); c.scene.add(b); const ks = [];
    return t => { cam(c, t, [12, 6.8, 16], [0, 8.6, -6], 50, .04); const k = smooth(0, 1.8, t); parts.forEach(p => { p.position.set(p.userData.p0.x, p.userData.p0.y + k * 1.2, p.userData.p0.z + k * 9); p.rotation.z = Math.sin(t * 2) * .06 * k; }); b.position.set(0, 8 + k * 1.2, -15.75 + k * 9); bWob(b, t, 10.5, .025); bTick(b, c, t);
      ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .4); q.setFace('happy'); }); popAt(c, 'NO TEST!', GRN, [0, 13.5, -8], .4, t, 0, 130); };
  },
  // ---------------- L7 ----------------
  ride_pay(c) {
    S.schoolyard(c); const o = otis(c, 3.6, 0, 9, .2); const o2 = 0; const k1 = kid(c, 60, 1.0, 0, 11.8, 2.43); const bl = bill(); k1.userData.armR.add(bl); bl.position.set(0, -2.1, .5); bl.rotation.x = -1.2;
    const sg = K.sign('BUBBLE RIDES $1', 7, 1.6, { bg: '#ff5fb8', color: '#ffffff', size: 110 }); sg.position.set(2.2, 6.4, 6.2); c.scene.add(sg); for (const x of [-1.2, 5.6]) { const p = cyl(.12, .12, 6.4, mat('#ffffff'), 8); p.position.set(x, 3.2, 6.2); c.scene.add(p); }
    const riders = [[-3, 9, 0], [9, 12.5, -2], [1, 15, -8], [12, 8, 3]].map(([x, y, z], i) => { const k = kid(c, 61 + i, x, y, z, .3 * i); const b = bubble(2.8); c.scene.add(b); return [k, b, y]; });
    return t => { frame(c, t, [[3.6, 9], [1.0, 11.8]], { az: .55, margin: 2.2, hy: 4.4, fy: .4 }); o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.1; o.setFace('happy'); k1.reset(); k1.idle(t); k1.userData.armR.rotation.x = -1.2; k1.setFace('smile');
      riders.forEach(([k, b, y], i) => { const yy = y + Math.sin(t * 1.5 + i) * .8; k.position.y = yy - 2.2; floatPose(k, t, .6, i, 'happy'); k.scale.setScalar(KS); b.position.set(k.position.x, yy, k.position.z); bWob(b, t, 2.8, .04, 5, i); bTick(b, c, t); }); popAt(c, '$1!', GRN, [1.0, 7.4, 11.8], .3, t, 0, 120); };
  },
  money_300(c) {
    S.schoolyard(c); const o = otis(c, 4, 0, 8, .15); const fan = new THREE.Group(); for (let i = 0; i < 7; i++) { const b = bill(); b.position.set(0, .35, 0); b.rotation.z = -.9 + i * .3; b.geometry.translate(0, .35, 0); fan.add(b); } o.userData.armR.add(fan); fan.position.set(0, -2.2, .6);
    const rain = Array.from({ length: 26 }, (_, i) => { const b = bill(); c.scene.add(b); return b; }); const bb = [[-1, 9, 3], [10, 10, 1]].map(([x, y, z]) => { const b = bubble(2.4); b.position.set(x, y, z); c.scene.add(b); return b; }); const tEnd = Math.max(.6, c.I.dur - .35);
    return t => { frame(c, t, [[4, 8]], { az: .15, margin: 3.0, hy: 4.0 }); o.reset(); o.idle(t); o.userData.armR.rotation.x = -2.0; o.userData.armR.rotation.z = .4; o.setFace('happy'); const v = Math.round(300 * smooth(0, tEnd, t)); setCounter(c, v, tEnd, t);
      rain.forEach((b, i) => { const r = rng(i + 9); b.position.set(4 + (r() - .5) * 14, 16 - ((t * (3 + r() * 2) + r() * 16) % 16), 8 + (r() - .5) * 8); b.rotation.set(t * 3 + i, t * 2 + i, t); }); bb.forEach((b, i) => { bWob(b, t, 2.4, .04, 5, i); bTick(b, c, t); }); };
  },
  // ---------------- L8 ----------------
  boss(c) {
    S.schoolyard(c); const o = otis(c, 4, 0, 6, .1); const cr = crown(); o.userData.head.add(cr); cr.position.set(0, 2.15, 0); const sg = K.sign('BUBBLE BOSS', 10, 2.2, { bg: '#ffd84a', color: '#d81b60', size: 130, border: '#d81b60' }); sg.position.set(4, 9.6, -2); c.scene.add(sg);
    const ks = [[.6, 0, 3.6, .6], [7.4, 0, 3.8, -.6], [1.2, 0, 1, .4], [6.8, 0, 1.2, -.4]].map(([x, y, z, r], i) => kid(c, 70 + i, x, y, z, r)); const bb = [[-3, 7, -1], [11, 8, -1], [4, 13.5, -4]].map(([x, y, z], i) => { const b = bubble(1.6 + i * .3); b.position.set(x, y, z); c.scene.add(b); return b; });
    return t => { frame(c, t, [[4, 6]], { az: .1, margin: 4.2, hy: 4.6, fy: .42 }); o.reset(); o.raise('R', 1); o.userData.armL.rotation.z = -.5; o.setFace('smug'); o.userData.hips.position.y = 2 + Math.abs(Math.sin(t * 5)) * .15;
      ks.forEach((k, i) => { k.reset(); k.cheer(t + i * .3); k.setFace('happy'); }); bb.forEach((b, i) => { b.position.y += Math.sin(t * 2 + i) * .01; bWob(b, t, b.userData.R, .04, 5, i); bTick(b, c, t); }); };
  },
  // ---------------- L9 ----------------
  hiccup(c) {
    S.schoolyard(c); const o = otis(c, 4, 0, 8, .2); const lb = lipBubble(o); const th = w(c, 'hiccups', 0, .5);
    return t => { frame(c, t, [[4, 8]], { az: .75, margin: 3.4, hy: 4.6, fy: .38, shake: t > th ? .2 * clamp(1 - (t - th) * 2) : 0 }); o.reset(); o.idle(t); const j = t > th ? Math.exp(-(t - th) * 7) * Math.abs(Math.sin((t - th) * 20)) : 0; o.userData.hips.position.y = 2 + j * .5;
      o.setFace(t > th ? 'shock' : 'smile'); lb.set(.9 + j * .35 + smooth(th, th + .8, t) * .35); bTick(lb.b, c, t); popAt(c, 'HIC!', YEL, [4, 8.4, 8], th, t, 0, 140); };
  },
  hic_grow(c) {
    S.schoolyard(c); const o = otis(c, 4, 0, 10, .2); o.scale.setScalar(KS); const b = bubble(2); c.scene.add(b); const k0 = .1;
    return t => { const R = 2 + Math.pow(smooth(k0, c.I.dur, t), 1.6) * 22; b.position.set(4, 3.6 + R * .9, 10 - R * .35); bWob(b, t, R, .03, 6);
      cam(c, t, [4 + 6 * smooth(0, c.I.dur, t), 2.5, 24 + R * 1.1], [4, 3.3, 6], 50, 0, .06); bTick(b, c, t); o.reset(); o.idle(t); o.userData.head.rotation.x = -.4; o.setFace('shock'); popAt(c, 'UH OH', RED, [4, 7.5, 10], .35, t, 0, 130); };
  },
  // ---------------- L10 ----------------
  mega_school(c) {
    S.schoolyard(c); const b = bubble(30, GUM, { base: .08, rim: .7 }); c.scene.add(b);
    return t => { c.wide = true; const R = 34 + smooth(0, c.I.dur, t) * 22; b.position.set(4, R * .55, -22); bWob(b, t, R, .02, 3); cam(c, t, [36, 26, 118], [4, 20, -24], 52, .06, .05); bTick(b, c, t); popAt(c, 'BIGGER!', PNK, [4, R + 8, -22], .2, t, 0, 130); };
  },
  mega_town(c) {
    townBits(c); const b = bubble(100, GUM, { base: .12, rim: .85 }); c.scene.add(b);
    return t => { c.wide = true; const R = 100 + smooth(0, c.I.dur, t) * 80; b.position.set(0, R * .35, -30); bWob(b, t, R, .015, 2.5); cam(c, t, [40, 150, 380], [0, 20, -40], 52, .05, .05); bTick(b, c, t); popAt(c, 'WHOLE TOWN!', PNK, [0, 160, -40], .25, t, 0, 120); };
  },
  // ---------------- L11 ----------------
  town_scoop(c) {
    const R = townBits(c); const dome = bubble(170, GUM, { base: .05, rim: .55, inside: true, hl: false }); dome.position.set(0, 40, -30); c.scene.add(dome); const o = otis(c, 2.4, 8.2, 30, -.15);
    const lifts = [...R.H.filter(h => h.position.z > -80 && h.position.z < 30), ...R.T.filter(h => h.position.z > -60 && h.position.z < 20)].map((h, i) => { const ch = dirtChunk(h.position.x > 20 || h.position.x < -20 ? 17 : 5, h.position.x > 20 || h.position.x < -20 ? 17 : 5, h.position.x > 20 || h.position.x < -20 ? 6 : 3); c.scene.add(ch); return [h, ch, i]; });
    return t => { cam(c, t, [7, 8.4, 46], [1.6, 11.2, 20], 46, .05); lifts.forEach(([h, ch, i]) => { const y = Math.max(0, t - i * .04) * (3 + (i % 4)) + Math.max(0, t - i * .04) ** 2 * 1.5; h.position.y = y; h.rotation.z = Math.sin(t * 1.5 + i) * .05 * Math.min(1, y); ch.position.set(h.position.x, y + .02, h.position.z); ch.visible = y > .05; ch.rotation.z = h.rotation.z; });
      o.position.y = 8.2 + Math.sin(t * 1.6) * .3; floatPose(o, t, .7, 1, 'happy'); o.scale.setScalar(KS); bTick(dome, c, t); popAt(c, 'UP WE GO!', GRN, [-6, 20, 0], .3, t, 0, 120); };
  },
  hall_lift(c) {
    const R = townBits(c); const dome = bubble(170, GUM, { base: .05, rim: .55, inside: true, hl: false }); dome.position.set(0, 40, -30); c.scene.add(dome); const ch = dirtChunk(46, 32, 10); c.scene.add(ch);
    const trees = []; for (const [x, z] of [[-26, -80], [26, -80], [-24, -110], [24, -112], [-30, -96], [30, -94]]) { const tr = K.roundTree(1.2, '#5cb85c', rng(x + z)); tr.position.set(x, 0, z); c.scene.add(tr); trees.push(tr); }
    return t => { const y = smooth(0, c.I.dur + .4, t) * 14 + t * 2; R.hall.position.y = y; R.hall.rotation.z = Math.sin(t * 1.3) * .03; ch.position.set(0, y + .02, -95); ch.rotation.z = R.hall.rotation.z; trees.forEach((tr, i) => { tr.position.y = y * (.7 + (i % 3) * .2); tr.rotation.z = Math.sin(t + i) * .06; });
      cam(c, t, [22, 12 + y * .6, -22], [0, 14 + y * .8, -95], 50, .04); bTick(dome, c, t); popAt(c, 'TOWN HALL!', YEL, [0, y + 30, -95], .2, t, 0, 120); };
  },
  // ---------------- L12 ----------------
  clouds(c) {
    const { scene } = c; scene.add(K.skyDome('#2f8fff', '#8fd0ff', '#e8f6ff', { clouds: 10 })); K.dayLook(scene, { focus: [0, 0, 10], shadow: 45, near: 300, far: 1200, hemi: 1.0 });
    const isl = new THREE.Group(); scene.add(isl); const top = cyl(40, 38, 2, mat('#6cc644', { rough: .9 }), 48); top.position.y = -1; isl.add(top); const dirt = new THREE.Mesh(new THREE.ConeGeometry(38, 30, 12), mat('#8d5a34', { rough: .95 })); dirt.rotation.x = Math.PI; dirt.position.y = -17; isl.add(dirt);
    const rd = box(8, .1, 78, mat('#5a6170', { rough: .9 })); rd.position.y = .05; isl.add(rd); const r = rng(5); const cols = ['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff', '#fdffb6'];
    for (const [x, z, ry] of [[-15, -18, Math.PI / 2], [15, -14, -Math.PI / 2], [-16, 4, Math.PI / 2], [16, 8, -Math.PI / 2], [-14, -34, .4], [14, -32, -.4]]) { const h = house1({ color: cols[(r() * 5) | 0], roof: ['#ef476f', '#118ab2', '#06d6a0', '#8338ec'][(r() * 4) | 0], w: 11, h: 7, trim: '#ffffff' }); h.position.set(x, 0, z); h.rotation.y = ry; isl.add(h); }
    for (const [x, z] of [[-8, 18], [9, 20], [-26, -6], [26, -10], [0, -30]]) { const tr = K.roundTree(1, '#5cb85c', r); tr.position.set(x, 0, z); isl.add(tr); } shadowAll(isl);
    isl.add(K.grass({ cx: 0, cz: 0, r: 37, n: 30000, exclude: (x, z) => Math.abs(x) < 4.5 }));
    for (let i = 0; i < 26; i++) { const rr = rng(i + 50); const cl = puffCloud(2 + rr() * 2.5, i); const a = rr() * 6.28, d = 60 + rr() * 220; cl.position.set(Math.cos(a) * d, -7 - rr() * 9, Math.sin(a) * d - 40); scene.add(cl); }
    const dome = bubble(75, GUM, { base: .04, rim: .6, inside: true, hl: false }); dome.position.set(0, 0, 0); scene.add(dome); const o = otis(c, 1.5, 0, 33, .1);
    return t => { const bob = Math.sin(t * .9) * .6; isl.position.y = bob; o.position.y = bob; frame(c, t, [[1.5, 33]], { az: .32, margin: 3.2, hy: 4.2 + bob, fy: .42, minD: 16 }); o.reset(); o.cheer(t); o.setFace('happy'); bTick(dome, c, t); popAt(c, 'SKY TOWN!', BLU, [1.5, 9 + bob, 30], .25, t, 0, 100); };
  },
  // ---------------- L13 ----------------
  planet_wrap(c) {
    const { scene } = c; scene.background = new THREE.Color('#03040c'); scene.fog = null; const r = rng(5), pos = []; for (let i = 0; i < 4500; i++) { const th = r() * 6.28, ph = Math.acos(2 * r() - 1); pos.push(Math.sin(ph) * Math.cos(th) * 850, Math.cos(ph) * 850, Math.sin(ph) * Math.sin(th) * 850); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, color: '#ffffff', fog: false })));
    scene.add(new THREE.HemisphereLight('#bcd8ff', '#2a3a6a', .45)); const sun = new THREE.DirectionalLight('#fff4e0', 2.4); sun.position.set(60, 40, 80); scene.add(sun); c.autoExposure = false; c.fx.renderer.toneMappingExposure = .9; c.relight = false; c.dof = false;
    const et = K.canvasTex(2048, 1024, (x, W, H) => { x.fillStyle = '#2a86e8'; x.fillRect(0, 0, W, H); const rr = rng(21); const blob = (cx, cy, s, col) => { x.fillStyle = col; x.beginPath(); for (let k = 0; k <= 22; k++) { const a = k / 22 * 6.28, q = s * (.75 + rr() * .35); x.lineTo(cx + Math.cos(a) * q * 1.4, cy + Math.sin(a) * q); } x.fill(); };
      [[300, 330, 150], [470, 560, 120], [860, 300, 170], [980, 520, 150], [1180, 380, 120], [1500, 300, 190], [1640, 520, 120], [1420, 690, 100], [700, 760, 90], [1850, 420, 80]].forEach(([cx, cy, s]) => { blob(cx, cy, s * 1.08, '#e8d38c'); blob(cx, cy, s, '#3fae4a'); blob(cx + 30, cy - 20, s * .4, '#2f8f3c'); }); x.fillStyle = '#f4fbff'; x.fillRect(0, 0, W, 60); x.fillRect(0, H - 70, W, 70);
      x.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.ellipse(rr() * W, rr() * H, 40 + rr() * 90, 10 + rr() * 16, 0, 0, 6.29); x.fill(); } });
    const e = new THREE.Mesh(new THREE.SphereGeometry(20, 96, 64), new THREE.MeshStandardMaterial({ map: et, roughness: .6 })); scene.add(e); const at = new THREE.Mesh(new THREE.SphereGeometry(21.2, 64, 48), new THREE.MeshBasicMaterial({ color: '#7fc4ff', transparent: true, opacity: .22, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(at);
    const b = bubble(21, GUM, { base: .12, rim: .85 }); scene.add(b);
    return t => { e.rotation.y = t * .15; const k = smooth(0, c.I.dur * .8, t); const R = 14 + k * 16; b.position.set(-10 * (1 - k), 8 * (1 - k), 10 * (1 - k)); bWob(b, t, R, .03, 3); cam(c, t, [0, 10, 78], [0, 0, 0], 46, .08); bTick(b, c, t); popAt(c, 'THE WHOLE PLANET!', PNK, [0, 34, 0], .3, t, 0, 100); };
  },
  // ---------------- L14 ----------------
  whale_pass(c) {
    const { scene } = c; scene.add(K.skyDome('#1a1f6e', '#7a5cd6', '#ff9ad5', { stars: 900 })); K.dayLook(scene, { focus: [0, 0, 0], shadow: 30, sky: '#ffd6f0', gnd: '#6a5cc0', fog: '#c8a8ff', near: 200, far: 900 });
    const o = otis(c, 0, 0, 0, .15); const wh = whale(); wh.scale.setScalar(.8); scene.add(wh); const ap = airplane(); ap.scale.setScalar(.7); scene.add(ap);
    const cl = [[-14, -3, -20], [16, -5, -26], [0, -9, -40]].map(([x, y, z], i) => { const p = puffCloud(1.2, i + 3); p.position.set(x, y, z); scene.add(p); return p; });
    return t => { frame(c, t, [[0, 0]], { az: .1, margin: 4.2, hy: 4.2, fy: .43, minD: 17 }); const x = 18 - t * 15; wh.position.set(x, 7.5, -1.5); wh.rotation.y = -Math.PI / 2; wh.rotation.z = Math.sin(t * 2) * .06; wh.userData.tail.rotation.x = Math.sin(t * 4) * .35;
      ap.position.set(-20 + t * 22, 1.4, -9); ap.rotation.y = Math.PI / 2; ap.rotation.z = Math.sin(t * 1.5) * .1; floatPose(o, t, .8, 0, 'shock'); o.position.y = Math.sin(t * 1.4) * .3; o.userData.head.rotation.x = -.3; o.userData.head.rotation.y = clamp(x / 30, -.5, .5); popAt(c, 'HI WHALE!', BLU, [x, 10.5, -1.5], .4, t, 0, 112); };
  },
  // ---------------- L15 ----------------
  pop(c) {
    const { scene } = c; scene.add(K.skyDome('#1a1f6e', '#7a5cd6', '#ff9ad5', { stars: 900 })); K.dayLook(scene, { focus: [0, 0, 0], shadow: 20, sky: '#ffd6f0', gnd: '#6a5cc0', fog: '#c8a8ff', near: 200, far: 900 });
    const o = otis(c, 0, 0, 0, 0); const b = bubble(.55); scene.add(b); const dr = droplets(c, GUM, 30); const tp = w(c, 'pop', 0, .9);
    return t => { c.closeup = true; cam(c, t, [.8, 4.5, 6.4], [.2, 3.5, 0], 40, .12, t > tp ? .25 * clamp(1 - (t - tp) * 1.5) : 0); floatPose(o, t, .5, 0, t > tp ? 'shock' : 'smile'); b.visible = t < tp; b.position.set(1.0, 3.7 + Math.sin(t * 2) * .05, 1.0); bWob(b, t, .55, .05, 7); bTick(b, c, t); dr(t, tp, [1.0, 3.7, 1.0], .55);
      popAt(c, 'pop', PNK, [1.0, 4.6, 1.0], tp, t, .1, 110); };
  },
  // ---------------- L16 ----------------
  fall_back(c) {
    nightYard(c); const o = otis(c, -1.4, 0, 2.2, .35); const n = nana(c, 3.6, 0, -4.2, -.35); const car = car1('#ff595e'); car.scale.setScalar(.9); car.position.set(11, 0, -6); car.rotation.y = -.5; c.scene.add(shadowAll(car)); const tl = .45, tc = .3;
    const dust = sparks(c, 12, '#e8dcc8', 40);
    return t => { frame(c, t, [[-1.4, 2.2], [3.6, -4.2]], { az: .35, margin: 2.6, hy: 4.8, fy: .4, shake: t > tl ? .35 * clamp(1 - (t - tl) * 1.8) : 0 }); const f = clamp(t / tl); o.reset(); if (t < tl) { floatPose(o, t, .9, 0, 'shock'); o.position.y = 12 * (1 - f * f); } else { sitDown(o, KS, 0); o.position.y = Math.max(0, o.position.y) + Math.exp(-(t - tl) * 8) * .4; o.setFace('shock'); o.userData.armL.rotation.z = -.5; o.userData.armR.rotation.z = .5; }
      const fc = clamp(t / tc); car.position.y = t < tc ? 18 * (1 - fc * fc) : Math.abs(Math.sin((t - tc) * 9)) * Math.exp(-(t - tc) * 5) * 1.2; n.reset(); n.idle(t); n.setFace(t > tl ? 'happy' : 'smile'); dust(t, tl, [-1.4, .4, 2.2], 3); popAt(c, 'THUD!', ORG, [-1.4, 5.6, 2.2], tl, t, 0, 130); };
  },
  // ---------------- L17 ----------------
  nana_laugh(c) {
    nightYard(c); const n = nana(c, 1.2, 0, -5, .2); const o = otis(c, -2.6, 0, -2.4, .6);
    return t => { frame(c, t, [[1.2, -5]], { az: .2, margin: 3.0, hy: 5.2, fy: .38 }); n.reset(); n.idle(t); n.userData.torso.rotation.x = -.08 + Math.sin(t * 14) * .04; n.userData.armL.rotation.z = -.35; n.userData.armR.rotation.z = .35; n.talk(t, 'happy'); sitDown(o, KS, 0); o.position.y = Math.max(0, o.position.y); o.setFace('shock'); popAt(c, 'HA HA!', YEL, [1.2, 8.2, -5], .15, t, 0, 120); };
  },
  nana_point(c) {
    nightYard(c); clearGroups(c, p => p.x < -12 && p.z < 0); const P = [12, 5.2, 24], L = [.6, 3.0, 7]; const f = new THREE.Vector3(L[0] - P[0], L[1] - P[1], L[2] - P[2]).normalize(); f.y += .2; f.normalize();
    const mn = moon(c, 17, [P[0] + f.x * 250, P[1] + f.y * 250, P[2] + f.z * 250]); const n = nana(c, -1.8, 0, 6.2, .35); const o = otis(c, 2.8, 0, 8.0, .25);
    return t => { cam(c, t, P, L, 44, .05); n.reset(); n.idle(t); const u = smooth(0, .4, t); n.userData.armR.rotation.z = 2.9 * u; n.userData.head.rotation.x = -.25 * u; n.setFace('happy'); o.reset(); o.idle(t); o.userData.head.rotation.x = -.4 * smooth(.2, .6, t); o.setFace('shock');
      popAt(c, 'THE MOON?', BLU, [0, 10, 7], .45, t, 0, 112); };
  },
  // ---------------- L18 ----------------
  moon_bubble(c) {
    const { scene } = c; scene.background = new THREE.Color('#070b24'); scene.add(K.skyDome('#05081e', '#0d1440', '#1d2a66', { stars: 1500 })); scene.add(new THREE.HemisphereLight('#c9d4ff', '#202850', .5)); const kl = new THREE.DirectionalLight('#fff6e0', 1.2); kl.position.set(-30, 20, 40); scene.add(kl);
    c.autoExposure = false; c.fx.renderer.toneMappingExposure = .55; c.relight = false; c.dof = false; const mn = moon(c, 10, [0, 0, 0]); const b = bubble(10.6, '#ff8fd8', { base: .08, rim: .9 }); scene.add(b);
    const mg = new THREE.Group(); const bb = [[-14, 6, 2, .9], [13, -7, 3, 1.2], [15, 9, -4, .6]]; bb.forEach(([x, y, z, r], i) => { const q = bubble(r); q.position.set(x, y, z); mg.add(q); }); scene.add(mg);
    return t => { cam(c, t, [0, 2, 38], [0, 0, 0], 44, .1); const k = .035 * Math.sin(t * 5) + .02 * Math.sin(t * 8.3); mn.scale.set(1 + k, 1 - k, 1 + k * .5); b.position.set(0, 0, 0); b.scale.set(10.6 * (1 + k), 10.6 * (1 - k), 10.6 * (1 + k * .5)); mn.rotation.y = t * .1; bTick(b, c, t);
      mg.children.forEach((q, i) => { q.position.y += Math.sin(t * 2 + i) * .01; bTick(q, c, t); }); popAt(c, 'NANA\'S BUBBLE', PNK, [0, 14, 0], .3, t, 0, 104); };
  },
  // ---------------- L19 ----------------
  nana_wink(c) {
    nightYard(c); const n = nana(c, 0, 0, -3, .15); const gp = gumPack(); n.userData.armR.add(gp); gp.position.set(0, -2.05, .35); const lb = (() => { const b = bubble(1, GUM, { base: .2, rim: .8 }); n.userData.head.add(b); return b; })();
    return t => { frame(c, t, [[0, -3]], { az: .85, margin: 2.6, hy: 5.0, fy: .36 }); n.reset(); n.idle(t); n.userData.armR.rotation.x = -.9; const ph = t % 1.2; n.setFace(ph > .5 && ph < .75 ? 'blink' : 'smug'); const r = .25 + smooth(0, .8, t) * .3; lb.scale.setScalar(r); lb.position.set(0, .4, .74 + r * .93); bTick(lb, c, t);
      popAt(c, 'STILL FLOATING', PUR, [0, 8.6, -3], .2, t, 0, 100); };
  },
  // ---------------- L20 ----------------
  otis_ask(c) {
    nightYard(c); const o = otis(c, 0, 0, -1, .1); const bb = [[-2.8, 6.2, -2.4, .8], [3.0, 7.2, -3, 1.1]].map(([x, y, z, r]) => { const b = bubble(r); b.position.set(x, y, z); c.scene.add(b); return b; });
    return t => { frame(c, t, [[0, -1]], { az: .1, margin: 2.6, hy: 4.0, fy: .36, push: .09 }); o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.4 * smooth(.1, .4, t); o.talk(t, 'happy'); bb.forEach((b, i) => { b.position.y += Math.sin(t * 2 + i) * .008; bWob(b, t, b.userData.R, .05, 5, i); bTick(b, c, t); }); };
  },
};
