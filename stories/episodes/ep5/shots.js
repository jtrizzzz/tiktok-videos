// Episode 5: "Ruby the Rocket" — every time Ruby sneezes, she teleports.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, ease, lerp, rng } = K;
const { CAST } = S;

// ---------- cast ----------
const RS = .9, LS = .66;
const MK = {
  ruby: () => K.person({ top: '#ff4d6d', pants: '#3949ab', hair: 'ponytail', hairColor: '#4e2a14', bowColor: '#ffd600', skin: K.SKIN.brown, lashes: true, shoes: '#ffffff', seed: .4 }),
  mom: () => K.person({ style: 'cardigan', top: '#26a69a', inner: '#fff8e1', pants: '#4e342e', hair: 'bun', hairColor: '#2b1a10', skin: K.SKIN.brown, lashes: true, shoes: '#00695c', seed: 1.3 }),
  leo: () => K.person({ style: 'hoodie', top: '#ffca28', topDark: '#f9a825', pants: '#1e88e5', hair: 'cap', capColor: '#1e88e5', skin: K.SKIN.brown, shoes: '#e53935', seed: 2.2 }),
  grandpa: () => K.person({ style: 'cardigan', top: '#8d6e63', inner: '#ffffff', pants: '#455a64', hair: 'gray', hairColor: '#e0e0e0', skin: K.SKIN.brown, glasses: true, shoes: '#3e2723', seed: 2.7 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', PINK = '#ff7bd5', TP = '#e070ff';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
function ruby(c, x, y, z, ry = 0, o = {}) { const p = add(c, MK.ruby(), x, y, z, ry, RS); if (o.pin) p.pin = clothespin(p); return p; }
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .32, .68), y: clamp(y, .27, .5), age: t - t0, size }); }
function handWorld(p, side = 'R') { p.updateMatrixWorld(true); const v = new THREE.Vector3(); (side === 'R' ? p.userData.armR : p.userData.armL).children[1].getWorldPosition(v); return v; }
function headWorld(p) { p.updateMatrixWorld(true); const v = new THREE.Vector3(); p.userData.head.children[1].getWorldPosition(v); return v; }
const face2 = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
function chair(c, x, z, ry = 0, col = '#ff7043') { const g = new THREE.Group(); const s = box(3, .3, 2.6, mat(col), .08); s.position.y = 2.05; g.add(s); const b = box(3, 3, .3, mat(col), .08); b.position.set(0, 3.5, -1.2); g.add(b); for (const [lx, lz] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]]) { const l = box(.22, 2, .22, mat('#90a4ae')); l.position.set(lx, 1, lz); g.add(l); } g.position.set(x, 0, z); g.rotation.y = ry; c.scene.add(g); return g; }
// springy 0 -> 1 pop
function popK(a) { if (a <= 0) return 0; if (a < .16) return lerp(0, 1.14, a / .16); const b = a - .16; return 1 + .14 * Math.exp(-b * 9) * Math.cos(b * 24); }
// teleport poof: sparkles + ring + small flash; vanish/appear scale the person about its middle
function teleport(c, p, color = TP, seed = 7) {
  const sp = K.sparkles(50, color, seed); sp.visible = false; c.scene.add(sp);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .1, 8, 48), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); ring.visible = false; c.scene.add(ring);
  const S0 = p.scale.x; const B = p.position.clone();
  const set = k => { p.scale.setScalar(Math.max(1e-3, S0 * k)); p.position.set(B.x, B.y + 3 * S0 * (1 - k), B.z); p.visible = k > .01; };
  const fx = (t, t0) => { const a = t - t0; sp.visible = a >= 0 && a < 1.1; ring.visible = a >= 0 && a < .45; if (a < 0) return; const ctr = new THREE.Vector3(B.x, B.y + 3 * S0, B.z);
    sp.position.copy(ctr); sp.burst(a, 6); ring.position.copy(ctr); ring.scale.setScalar(.6 + a * 10); ring.material.opacity = clamp(1 - a / .45); ring.quaternion.copy(c.camera.quaternion); c.ov.flash = Math.max(c.ov.flash, .2 * Math.exp(-a * 16)); };
  return { B, set, fx, out(t, t0) { set(1 - smooth(t0, t0 + .16, t)); fx(t, t0); }, in(t, t0) { set(t < t0 ? 0 : Math.min(1.2, popK(t - t0))); fx(t, t0); } };
}
// sneeze: wind-up (head back, "ah"), snap forward with eyes shut; call after the base pose
function sneezePose(p, t, ts, base = 'smile') { const u = p.userData; const a = smooth(ts - .5, ts - .06, t) * (1 - smooth(ts - .03, ts + .02, t)); const b = smooth(ts - .04, ts + .03, t) * (1 - smooth(ts + .3, ts + .6, t));
  u.head.rotation.x += -.42 * a + .5 * b; u.torso.rotation.x += -.14 * a + .26 * b; p.setFace(t < ts - .5 ? base : t < ts ? 'shock' : t < ts + .4 ? 'blink' : base); }
function mistFx(c, p) { const sp = K.sparkles(34, '#e6f7ff', 5); sp.visible = false; sp.material.size = .55; c.scene.add(sp);
  return (t, ts) => { const a = t - ts; sp.visible = a >= 0 && a < .9; if (a < 0) return; const h = headWorld(p); const ry = p.rotation.y; sp.position.set(h.x + Math.sin(ry) * 1.0, h.y - .2, h.z + Math.cos(ry) * 1.0); sp.burst(a, 3); }; }
// thought bubble that faces the camera, holding a small model
function thought(c, inner) { const g = new THREE.Group(); const wm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .6, emissive: '#ffffff', emissiveIntensity: .08 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), wm); b.scale.set(2.5, 2.0, .3); g.add(b);
  for (const [x, y, r] of [[-1.7, -2.35, .42], [-2.4, -3.1, .26]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), wm); s.position.set(x, y, 0); g.add(s); }
  if (inner) { inner.position.z = .45; g.add(inner); } g.scale.setScalar(0); c.scene.add(g); return g; }
function miniSchool() { const g = new THREE.Group(); const b = box(3.4, 1.3, .5, mat('#ffcc80'), .05); b.position.y = -.2; g.add(b); const r = box(3.6, .22, .56, mat('#e53935')); r.position.y = .55; g.add(r);
  const d = box(.5, .55, .1, mat('#1e88e5')); d.position.set(0, -.58, .28); g.add(d); for (const x of [-1.2, -.6, .6, 1.2]) { const wd = box(.36, .3, .1, mat('#a9dcff')); wd.position.set(x, -.1, .28); g.add(wd); } return g; }
// props
function clothespin(p) { const g = new THREE.Group(); const pm = mat('#ff80ab', { rough: .45 });
  for (const s of [-1, 1]) { const a = box(.2, .11, .72, pm, .04); a.position.set(0, s * .075, .3); a.rotation.x = s * -.09; g.add(a); }
  const sp = new THREE.Mesh(new THREE.TorusGeometry(.1, .035, 8, 16), mat('#cfd8dc', { metal: .8, rough: .3 })); sp.rotation.y = Math.PI / 2; sp.position.z = .28; g.add(sp);
  g.position.set(0, .7, .66); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); p.userData.head.add(g); return g; }
function pepper() { const g = new THREE.Group(); const tex = K.canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#eceff1'; x.fillRect(0, 0, W, H); const r = rng(4); x.fillStyle = '#37474f'; for (let i = 0; i < 900; i++) { x.fillRect(r() * W, 40 + r() * (H - 40), 3, 3); } });
  const b = cyl(.36, .4, 1.1, new THREE.MeshStandardMaterial({ map: tex, roughness: .25 }), 20); b.position.y = .55; g.add(b);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.38, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#b0bec5', { metal: .8, rough: .25 })); cap.position.y = 1.1; g.add(cap);
  for (let i = 0; i < 5; i++) { const h = sphere(.045, mat('#263238'), 6); const a = i / 5 * 6.28; h.position.set(Math.cos(a) * .17, 1.43, Math.sin(a) * .17); g.add(h); } g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function tissueBox() { const g = new THREE.Group(); const b = box(1.6, .9, 1.0, mat('#4fc3f7', { rough: .5 }), .06); b.position.y = .45; g.add(b); const t = new THREE.Mesh(new THREE.IcosahedronGeometry(.36, 1), mat('#ffffff', { rough: .9 })); t.scale.set(1, 1.2, .6); t.position.y = 1.1; g.add(t); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function tissues(c, list) { const m = mat('#ffffff', { rough: .95 }); for (const [x, y, z, s] of list) { const t = new THREE.Mesh(new THREE.IcosahedronGeometry(.32 * (s || 1), 0), m); t.position.set(x, y + .2 * (s || 1), z); t.rotation.set(x * 3, z * 2, x + z); t.castShadow = true; c.scene.add(t); } }
function phone() { const g = new THREE.Group(); const b = box(.55, .95, .1, mat('#263238', { rough: .3 }), .05); g.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(.45, .8), new THREE.MeshStandardMaterial({ color: '#7fd4ff', emissive: '#7fd4ff', emissiveIntensity: .8 })); s.position.z = .056; g.add(s); return g; }
// hold an object in the right hand, kept upright in world space; screen (+z) faces the holder when back=true
function holdR(p, obj, off = [0, -2.0, .1]) { obj.position.set(...off); p.userData.armR.add(obj); return () => { obj.rotation.set(-p.userData.armR.rotation.x - p.userData.torso.rotation.x, 0, 0); }; }
function soupBowl(c) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.85, .55, .6, 28, 1, true), mat('#ffffff', { rough: .3, extra: { side: THREE.DoubleSide } })); g.add(b);
  const bt = cyl(.55, .55, .05, mat('#ffffff'), 24); bt.position.y = -.28; g.add(bt); const s = cyl(.78, .78, .04, mat('#ff9800', { rough: .4 }), 28); s.position.y = .18; g.add(s);
  const st = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false })); g.add(m); return m; });
  g.steam = t => st.forEach((m, i) => { const a = ((t * .9 + i / 3) % 1); m.position.set(Math.sin(i * 2 + t * 2) * .25, .35 + a * 1.4, Math.cos(i * 2) * .15); m.scale.setScalar(.4 + a * .9); m.material.opacity = .4 * (1 - a); });
  g.traverse(m => { if (m.isMesh && m.material.opacity === 1) m.castShadow = true; }); c.scene.add(g); return g; }
function spoon() { const g = new THREE.Group(); const sm = mat('#cfd8dc', { metal: .85, rough: .2 }); const h = box(.14, .07, 1.3, sm, .03); h.position.z = -.4; g.add(h); const b = sphere(.26, sm, 14); b.scale.set(1, .35, 1.4); b.position.z = .45; g.add(b); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function noCoins(c) { const r = []; c.scene.traverse(o => { if (o.isInstancedMesh) r.push(o); }); r.forEach(o => o.parent.remove(o)); }
function pollenCloud(c, ctr, n = 260, sp = [16, 9, 16], seed = 9) { const r = rng(seed), base = []; for (let i = 0; i < n; i++) base.push([(r() - .5) * sp[0], r() * sp[1], (r() - .5) * sp[2], r() * 6]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  const tex = K.canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,240,120,1)'); g.addColorStop(.5, 'rgba(255,220,60,.7)'); g.addColorStop(1, 'rgba(255,220,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, size: .5, transparent: true, depthWrite: false, color: '#ffe066' })); c.scene.add(pts);
  return t => { const a = geo.attributes.position.array; base.forEach(([x, y, z, ph], i) => { a[i * 3] = ctr[0] + x + Math.sin(t * .8 + ph) * .6; a[i * 3 + 1] = ctr[1] + y + Math.sin(t * 1.1 + ph * 2) * .4; a[i * 3 + 2] = ctr[2] + z + Math.cos(t * .7 + ph) * .6; }); geo.attributes.position.needsUpdate = true; }; }

// ---------- sets ----------
function tent(c, x, z, a, b, rad = 4) { const t = new THREE.Group();
  const tex = K.canvasTex(512, 64, (x2, W, H) => { for (let i = 0; i < 16; i++) { x2.fillStyle = i % 2 ? a : b; x2.fillRect(i * W / 16, 0, W / 16, H); } });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 4, 32, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: .7, side: THREE.DoubleSide })); wall.position.y = 2; t.add(wall);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(rad + 1, 3.6, 32), new THREE.MeshStandardMaterial({ map: tex, roughness: .7 })); roof.position.y = 5.8; t.add(roof);
  const fl = box(.1, 1.2, .9, mat(a)); fl.position.set(0, 8.1, .4); t.add(fl); const fp = cyl(.06, .06, 1.6, mat('#eeeeee'), 6); fp.position.y = 8.2; t.add(fp);
  t.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); t.position.set(x, 0, z); c.scene.add(t); return t; }
// fair ground: wooden stage x -7..7, z -10..-2, top y 1
function fair(c) {
  const { scene } = c;
  scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 14 })); scene.add(K.mountains(14, 420));
  const L = K.dayLook(scene, { focus: [0, 0, -4], shadow: 40 }); scene.add(K.ground(1400, '#7bd35a'));
  const st = box(14, 1, 8, mat('#c8956a', { map: K.plankTex('#c8956a'), rough: .6 }), .08); st.position.set(0, .5, -6); scene.add(st);
  const skirt = box(14.2, .5, 8.2, mat('#e53935', { rough: .7 })); skirt.position.set(0, .75, -6); scene.add(skirt);
  for (const x of [-6.2, 6.2]) { const pole = cyl(.22, .22, 13.5, mat('#8d6e63'), 10); pole.position.set(x, 6.75, -9.6); scene.add(pole); }
  const bn = K.sign('TOWN FAIR', 12, 2.4, { bg: '#ffffff', color: '#e53935', size: 150, border: '#e53935' }); bn.position.set(0, 12, -9.5); scene.add(bn);
  scene.add(K.stringLights([-6.2, 13.2, -9.6], [-16, 9, 4], 14, 1.2)); scene.add(K.stringLights([6.2, 13.2, -9.6], [16, 9, 4], 14, 1.2));
  tent(c, -15, -10, '#e53935', '#ffffff'); tent(c, 15, -10, '#1e88e5', '#ffffff'); tent(c, -24, 4, '#43a047', '#ffffff'); tent(c, 24, 4, '#ffb300', '#ffffff');
  ['#ff5252', '#40c4ff', '#ffd740', '#69f0ae', '#e040fb', '#ff6e40'].forEach((cc, i) => { const b = K.balloon(cc, 6 + (i % 3)); b.position.set(i < 3 ? -8.5 - i * .9 : 8.5 + (i - 3) * .9, 0, -3 + (i % 2)); scene.add(b); });
  return { L };
}
function kidsAt(c, list) { return list.map(([x, z, ry, i]) => add(c, CAST.kid(i), x, 0, z, ry, .95)); }
function bedroomR(c) { const R = S.bedroom(c); const tb = tissueBox(); tb.position.set(1.2, 3, -9); c.scene.add(tb); return R; }

// shared pieces
const KITCHEN_CAM = [{ p: [5.4, 6.4, 12.5], l: [0, 4.6, -3.5], fov: 40 }];
function noCereal(c) { const r = []; c.scene.traverse(o => { if (o.isMesh && Math.abs(o.position.x - 1.8) < .01 && Math.abs(o.position.y - 4.7) < .01) r.push(o); }); r.forEach(o => o.parent.remove(o)); c.fx.renderer.toneMappingExposure = .82; }
function kitchenScene(c) { const R = S.kitchen(c); noCereal(c); chair(c, 0, -4.7, 0, '#ff7043'); const m = add(c, MK.mom(), 5.0, 0, -.6, face2(5.0, -.6, 0, 1) - .25, 1.05); return { R, m }; }
function seatRuby(p) { p.reset(); p.sit(); }

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_sneeze(c) {
    bedroomR(c); const p = ruby(c, -3, 0, 1, .15); const T = teleport(c, p); const ts = w(c, 'sneezed', 0, .9); const mist = mistFx(c, p);
    return t => { c.cam([{ t: 0, p: [-1.8, 4.9, 12.5], l: [-3, 4.1, 0.5], fov: 40 }, { t: c.I.dur, p: [-2.0, 4.8, 10.8], l: [-3, 4.3, 0.5], fov: 40 }], t);
      p.reset(); p.idle(t); sneezePose(p, t, ts, 'smile'); T.out(t, ts + .1); mist(t, ts); popAt(c, 'ACHOO!', YEL, [-3, 8.2, 1], ts, t); };
  },
  hook_pop(c) {
    S.town(c); const p = ruby(c, -10.5, .35, 34, .5); const T = teleport(c, p);
    return t => { c.cam([{ t: 0, p: [-6.5, 5.0, 45], l: [-10.3, 4.0, 33], fov: 42 }, { t: c.I.dur, p: [-6.9, 5.0, 43.2], l: [-10.3, 4.1, 33], fov: 42 }], t);
      p.reset(); if (t > .55) p.cheer(t); else p.idle(t); p.setFace(t < .5 ? 'shock' : 'happy'); T.in(t, .06); };
  },
  // ---------------- L1 ----------------
  ruby_intro(c) {
    bedroomR(c); const p = ruby(c, -3, 0, 1, .15);
    return t => { c.cam([{ t: 0, p: [-1.8, 4.8, 11.5], l: [-3, 4.0, 0.5], fov: 40 }, { t: c.I.dur, p: [-1.9, 4.8, 10.6], l: [-3, 4.1, 0.5], fov: 40 }], t);
      p.reset(); p.idle(t); p.wave(t, 'R'); p.blinkAt(t, 'happy'); };
  },
  ruby_tissues(c) {
    bedroomR(c); tissues(c, [[-1.2, 0, 2.6, 1.2], [-1.8, 0, 3.4], [-4.8, 0, 3.1, 1.1], [-4.1, 0, 4.2], [-.6, 0, 1.2], [-5.4, 0, 1.6, 1.2], [-2.4, 0, 4.4], [-3.6, 0, 3.6, .9], [.4, 0, 3.4], [-6.2, 0, 3.8]]);
    const tb = tissueBox(); tb.position.set(-.4, 0, -.6); c.scene.add(tb);
    const p = ruby(c, -3, 0, 1, .15); const tis = new THREE.Mesh(new THREE.IcosahedronGeometry(.42, 1), mat('#ffffff', { rough: .9 })); tis.scale.set(1, 1, .5); c.scene.add(tis);
    return t => { c.cam([{ t: 0, p: [-1.4, 5.6, 12.5], l: [-2.8, 3.3, 1.5], fov: 42 }, { t: c.I.dur, p: [-1.5, 5.5, 11.6], l: [-2.8, 3.4, 1.5], fov: 42 }], t);
      p.reset(); p.idle(t, .4); const u = p.userData; u.armR.rotation.z = -.62; u.armR.rotation.x = -2.28; u.head.rotation.x = .06 * Math.sin(t * 9); p.setFace(Math.sin(t * 5) > .3 ? 'blink' : 'nervous');
      const h = handWorld(p, 'R'); tis.position.set(h.x - .05, h.y + .05, h.z + .42); };
  },
  // ---------------- L2 ----------------
  breakfast(c) {
    const { m } = kitchenScene(c); const p = ruby(c, 0, .8, -4.4, 0); const ts = w(c, 'sneezed', 0, .8);
    return t => { c.cam([{ t: 0, p: [5.4, 6.4, 12.5], l: [0, 4.6, -3.5], fov: 40 }, { t: c.I.dur, p: [4.4, 6.2, 10.0], l: [0, 4.8, -3.5], fov: 38 }], t);
      seatRuby(p); p.idle(t, .4); const k = smooth(ts - .2, ts + .5, t); p.userData.head.rotation.x = -.38 * k; p.userData.torso.rotation.x = -.1 * k; p.setFace(t < ts - .1 ? 'smile' : 'shock');
      m.reset(); m.idle(t); m.blinkAt(t, 'smile'); };
  },
  // ---------------- L3 ----------------
  achoo_kitchen(c) {
    const { m } = kitchenScene(c); const p = ruby(c, 0, .8, -4.4, 0); const T = teleport(c, p); const ts = w(c, 'achoo', 0, .1) + .06; const mist = mistFx(c, p);
    return t => { c.cam([{ t: 0, p: [1.2, 6.1, 3.4], l: [0, 5.1, -4.4], fov: 40 }, { t: c.I.dur, p: [1.2, 6.1, 3.0], l: [0, 5.1, -4.4], fov: 40 }], t, t > ts ? .04 * Math.exp(-(t - ts) * 5) : 0);
      seatRuby(p); sneezePose(p, t, ts, 'shock'); if (t < ts - .02) { p.userData.head.rotation.x = -.38; p.userData.torso.rotation.x = -.1; p.setFace('shock'); }
      T.out(t, ts + .12); mist(t, ts); m.reset(); m.idle(t); m.setFace(t > ts + .2 ? 'shock' : 'smile'); popAt(c, 'ACHOO!', YEL, [0, 8.0, -4.4], ts, t); };
  },
  school_roof(c) {
    S.schoolyard(c); const p = ruby(c, 4, 17.1, -26.6, .2); const T = teleport(c, p);
    return t => { c.cam([{ t: 0, p: [9.5, 4.2, 9], l: [4.4, 14.4, -26], fov: 50 }, { t: c.I.dur, p: [9.2, 4.2, 7.6], l: [4.4, 14.6, -26], fov: 50 }], t);
      p.reset(); p.idle(t); const u = p.userData; u.armL.rotation.z = -1.3 - Math.sin(t * 7) * .25; u.armR.rotation.z = 1.3 + Math.sin(t * 7 + 1) * .25; u.torso.rotation.z = Math.sin(t * 5) * .08; p.setFace('shock'); T.in(t, .05); };
  },
  // ---------------- L4 ----------------
  roof_sneeze(c) {
    S.schoolyard(c); const p = ruby(c, 4, 17.1, -26.6, .2); const T = teleport(c, p); const ts = w(c, 'sneeze', 0, .4); const mist = mistFx(c, p);
    return t => { c.cam([{ t: 0, p: [9.6, 19.6, -13.5], l: [4.2, 19.6, -26.6], fov: 42 }, { t: c.I.dur, p: [9.3, 19.6, -14.3], l: [4.2, 19.7, -26.6], fov: 42 }], t);
      p.reset(); p.idle(t); const u = p.userData; u.armL.rotation.z = -1.0; u.armR.rotation.z = 1.0; sneezePose(p, t, ts, 'nervous'); T.out(t, ts + .12); mist(t, ts); };
  },
  kitchen_back(c) {
    const { m } = kitchenScene(c); const p = ruby(c, 0, .8, -4.4, 0); const T = teleport(c, p); const sp = spoon(); c.scene.add(sp);
    return t => { c.cam([{ t: 0, p: [5.4, 6.4, 12.5], l: [0, 4.6, -3.5], fov: 40 }, { t: c.I.dur, p: [5.0, 6.3, 11.5], l: [0, 4.6, -3.5], fov: 40 }], t);
      seatRuby(p); p.idle(t, .4); p.setFace(t < .6 ? 'shock' : 'smug'); T.B.set(0, .8, -4.4); T.in(t, .05); p.scale.y = p.scale.x;
      m.reset(); m.idle(t); m.userData.armR.rotation.x = -1.0; m.setFace(t > .15 ? 'shock' : 'smile'); const h = handWorld(m, 'R'); sp.position.set(h.x, h.y - .05, h.z + .3); sp.rotation.set(.3, face2(5, -.6, 0, 1), 0); };
  },
  // ---------------- L5 ----------------
  mom_spoon(c) {
    const { m } = kitchenScene(c); const p = ruby(c, 0, .8, -4.4, 0); const sp = spoon(); c.scene.add(sp); const td = w(c, 'dropped', 0, .2) + .05;
    m.reset(); m.userData.armR.rotation.x = -1.0; const h0 = handWorld(m, 'R'); const ry = m.rotation.y;
    return t => { c.cam([{ t: 0, p: [-3.2, 7.4, 9.0], l: [3.8, 4.6, -.6], fov: 40 }, { t: c.I.dur, p: [-2.8, 7.3, 8.3], l: [3.8, 4.6, -.6], fov: 40 }], t);
      m.reset(); m.idle(t, .3); m.userData.armR.rotation.x = -1.0 + .15 * smooth(td, td + .2, t); m.setFace('shock');
      if (t < td) { const h = handWorld(m, 'R'); sp.position.set(h.x + Math.sin(ry) * .3, h.y - .05, h.z + Math.cos(ry) * .3); sp.rotation.set(.3, ry, 0); }
      else { const a = t - td; const y0 = h0.y - .05, yf = 3.76; const y = Math.max(yf, y0 - 9.8 * a * a); sp.position.set(h0.x + Math.sin(ry) * (.3 + a * .6), y, h0.z + Math.cos(ry) * (.3 + a * .6)); sp.rotation.set(.3 + Math.min(a, .35) * 6, ry, Math.min(a, .35) * 3); }
      seatRuby(p); p.idle(t, .4); p.setFace('smug'); };
  },
  // ---------------- L6 ----------------
  pepper_grab(c) {
    bedroomR(c); const p = ruby(c, -3, 0, 1, .15); const pp = pepper(); const fix = holdR(p, pp, [0, -2.0, .15]);
    return t => { c.cam([{ t: 0, p: [-1.6, 5.0, 10.5], l: [-2.8, 4.4, 0.5], fov: 40 }, { t: c.I.dur, p: [-1.7, 5.0, 9.6], l: [-2.8, 4.5, 0.5], fov: 40 }], t);
      p.reset(); p.idle(t); const u = p.userData; u.armR.rotation.x = -lerp(.2, 1.25, smooth(0, .35, t)); u.armR.rotation.z = -.15; fix(); p.blinkAt(t, 'smug'); };
  },
  pepper_shake(c) {
    bedroomR(c); const p = ruby(c, -3, 0, 1, .15); const pp = pepper(); const fix = holdR(p, pp, [0, -2.0, .15]); const dust = K.sparkles(40, '#5d4037', 12); dust.material.size = .35; c.scene.add(dust);
    return t => { c.cam([{ t: 0, p: [-1.8, 5.2, 9.6], l: [-2.8, 4.7, 0.5], fov: 40 }, { t: c.I.dur, p: [-1.9, 5.2, 9.0], l: [-2.8, 4.8, 0.5], fov: 40 }], t);
      p.reset(); p.idle(t, .3); const u = p.userData; u.armR.rotation.x = -2.05 - .15 * Math.sin(t * 22); u.armR.rotation.z = -.45; fix(); pp.rotation.z = -Math.PI * .7; pp.position.z = .5; p.setFace(t > .35 ? 'nervous' : 'smug');
      const h = handWorld(p, 'R'); dust.position.set(h.x - .5, h.y - .6, h.z + .2); dust.burst((t % .5) + .1, 1.2); };
  },
  // ---------------- L7 ----------------
  foodcourt_pop(c) {
    S.foodcourt(c); c.fx.renderer.toneMappingExposure = .6; c.fx.grade.contrast.value = 1.16; const p = ruby(c, 10, 0, 6, -.1); const T = teleport(c, p); const ch = add(c, CAST.chef(), 16, 0, -16.4, 0, 1);
    const ks = kidsAt(c, [[5.6, 3.0, .9, 3], [14.6, 8.0, -1.2, 7], [9.0, -4.0, .2, 9]]); const tp = .12;
    return t => { c.cam([{ t: 0, p: [12.6, 6.4, 21], l: [10.4, 5.2, 2], fov: 44 }, { t: c.I.dur, p: [12.4, 6.2, 19.6], l: [10.4, 5.2, 2], fov: 44 }], t);
      p.reset(); p.idle(t); p.setFace(t < .7 ? 'shock' : 'happy'); if (t > .7) p.wave(t, 'R'); T.in(t, tp);
      ch.reset(); ch.idle(t); ch.setFace(t > tp + .15 ? 'shock' : 'smile'); ks.forEach((k, i) => { k.reset(); k.idle(t + i); k.rotation.y = lerp(k.userData.r0 ??= k.rotation.y, face2(k.position.x, k.position.z, 10, 6), smooth(tp + .1, tp + .35, t)); k.setFace(t > tp + .15 ? 'shock' : 'smile'); }); };
  },
  // ---------------- L8 ----------------
  pool_drop(c) {
    S.mansion(c); noCoins(c); const p = ruby(c, 0, 9, -13, .2); const T = teleport(c, p);
    return t => { c.cam([{ t: 0, p: [9, 12, 8], l: [0, 6.0, -13], fov: 48 }, { t: c.I.dur, p: [8.6, 11.4, 7], l: [0, 4.4, -13], fov: 48 }], t);
      const a = Math.max(0, t - .3); T.B.set(0, 9 - 4.9 * a * a, -13); T.in(t, .05); p.reset(); const u = p.userData; u.armL.rotation.z = -2.4 - Math.sin(t * 14) * .3; u.armR.rotation.z = 2.4 + Math.sin(t * 14) * .3; u.legL.rotation.x = Math.sin(t * 12) * .4; u.legR.rotation.x = -Math.sin(t * 12) * .4; p.setFace('shock'); };
  },
  pool_splash(c) {
    S.mansion(c); noCoins(c); const p = ruby(c, 0, -3.1, -13, .3); const sp = K.sparkles(70, '#b3e5fc', 21); sp.material.size = .7; c.scene.add(sp); const sp2 = K.sparkles(50, '#ffffff', 22); c.scene.add(sp2);
    const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(.9, 1.1, 48), new THREE.MeshBasicMaterial({ color: '#e1f5fe', transparent: true, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(0, .23, -13); c.scene.add(r); return r; });
    return t => { c.cam([{ t: 0, p: [6.5, 5.0, -2.5], l: [0, 1.6, -13], fov: 42 }, { t: c.I.dur, p: [6.2, 4.9, -3.6], l: [0, 1.7, -13], fov: 42 }], t, .05 * Math.exp(-t * 4));
      const k = smooth(0, .25, t); p.position.y = lerp(-6, -3.1, k) + Math.sin(t * 4) * .1; p.reset(); if (t > .45) p.cheer(t); p.setFace(t < .45 ? 'shock' : 'happy');
      sp.position.set(0, .3, -13); sp.burst(Math.min(t, 1.05) + .02, 9); sp2.position.set(0, .3, -13); sp2.burst(Math.min(t * .9, 1.05) + .02, 6);
      rings.forEach((r, i) => { const a = Math.max(0, t - i * .25); r.scale.setScalar(1 + a * 4); r.material.opacity = clamp(.8 - a * .6); }); };
  },
  // ---------------- L9 ----------------
  ruby_secret(c) {
    bedroomR(c); const p = ruby(c, -3, 0, 1, .15); const sp = K.sparkles(30, '#fff3a0', 3); c.scene.add(sp);
    return t => { c.cam([{ t: 0, p: [-2.2, 5.0, 8.8], l: [-3, 4.6, 0.5], fov: 40 }, { t: c.I.dur, p: [-2.3, 5.0, 8.0], l: [-3, 4.7, 0.5], fov: 40 }], t);
      p.reset(); p.idle(t); p.raise('R', smooth(.05, .35, t)); p.setFace(t < .3 ? 'smile' : 'smug'); const h = headWorld(p); sp.position.set(h.x + .6, h.y + 1.6, h.z); sp.burst(Math.max(0, t - .3) % 1.05, 2.5); sp.visible = t > .3; };
  },
  // ---------------- L10 ----------------
  picture_hard(c) {
    bedroomR(c); const p = ruby(c, -3, 0, 1, .15); const b = thought(c, miniSchool()); const sp = K.sparkles(40, '#e0b0ff', 13); c.scene.add(sp);
    return t => { c.cam([{ t: 0, p: [-1.8, 5.6, 12.6], l: [-1.8, 5.8, 0.5], fov: 42 }, { t: c.I.dur, p: [-1.9, 5.5, 11.0], l: [-1.8, 5.9, 0.5], fov: 42 }], t);
      p.reset(); p.idle(t, .3); const u = p.userData; u.armL.rotation.z = -.35; u.armR.rotation.z = .35; u.torso.position.y = -.05; p.setFace('blink');
      const h = headWorld(p); b.position.set(h.x + 1.9, h.y + 3.3, h.z + .5); b.quaternion.copy(c.camera.quaternion); b.scale.setScalar(popK(t - .15) * .8);
      sp.position.set(h.x, h.y + .4, h.z); sp.burst((t * .9) % 1.05, 2); };
  },
  sneeze_there(c) {
    bedroomR(c); const p = ruby(c, -3, 0, 1, .15); const T = teleport(c, p); const ts = w(c, 'sneeze', 0, .3); const mist = mistFx(c, p);
    return t => { c.cam([{ t: 0, p: [-2.0, 5.0, 10.6], l: [-3, 4.4, 0.5], fov: 40 }, { t: c.I.dur, p: [-2.0, 5.0, 10.0], l: [-3, 4.4, 0.5], fov: 40 }], t);
      p.reset(); p.idle(t); sneezePose(p, t, ts, 'determined'); T.out(t, ts + .12); mist(t, ts); };
  },
  // ---------------- L11 ----------------
  class_pop(c) {
    S.classroom(c, { board: 'Good Morning!', board2: '3 + 4 = 7' }); c.fx.renderer.toneMappingExposure = .8; const seat = (col, row) => [-11 + col * 7.4, .6, -2 + row * 7.5 + 2.8];
    const [rx, ry0, rz] = seat(1, 0); const p = ruby(c, rx, ry0, rz, Math.PI); const T = teleport(c, p);
    const ks = [[0, 0, 4], [2, 0, 5], [0, 1, 6], [1, 1, 8], [2, 1, 10], [3, 0, 12]].map(([cl, rw, i]) => { const [x, y, z] = seat(cl, rw); const k = add(c, CAST.kid(i), x, y, z, Math.PI, .95); return k; });
    const tc = add(c, CAST.teacher(), 4.2, 0, -10.5, -.35, 1.08); const tp = .12;
    return t => { c.cam([{ t: 0, p: [-3.4, 7.4, -13.6], l: [-3.6, 3.6, 3], fov: 44 }, { t: c.I.dur, p: [-3.4, 7.2, -12.8], l: [-3.6, 3.6, 3], fov: 44 }], t);
      seatRuby(p); p.idle(t, .4); p.blinkAt(t, t < .5 ? 'smug' : 'happy'); T.in(t, tp); p.scale.y = p.scale.x;
      ks.forEach((k, i) => { k.reset(); k.sit(); k.idle(t + i, .4); k.userData.head.rotation.y = (k.position.x < rx ? -1 : 1) * .5 * smooth(tp + .1, tp + .3, t) * (Math.abs(k.position.x - rx) < 8 ? 1 : 0); k.setFace(t > tp + .15 ? 'shock' : 'smile'); });
      tc.reset(); tc.idle(t); tc.blinkAt(t, 'smile'); };
  },
  // ---------------- L12 ----------------
  soup_kitchen(c) {
    S.kitchen(c); noCereal(c); const p = ruby(c, 8, 0, -5.2, -.15); const bw = soupBowl(c); const T = teleport(c, p); const ts = c.I.dur - .22; const mist = mistFx(c, p);
    return t => { c.cam([{ t: 0, p: [6.8, 7.4, 6.4], l: [8, 4.0, -5.2], fov: 42 }, { t: c.I.dur, p: [6.9, 7.3, 5.6], l: [8, 4.1, -5.2], fov: 42 }], t);
      p.reset(); p.idle(t, .4); const u = p.userData; u.armL.rotation.x = u.armR.rotation.x = -1.0; u.armL.rotation.z = .12; u.armR.rotation.z = -.12; sneezePose(p, t, ts, 'happy');
      T.out(t, ts + .1); mist(t, ts); const hl = handWorld(p, 'L'), hr = handWorld(p, 'R'); const k = p.scale.x / RS; bw.position.set((hl.x + hr.x) / 2, (hl.y + hr.y) / 2 + .5 * k, (hl.z + hr.z) / 2 + .1 * k); bw.steam(t); bw.scale.setScalar(Math.max(1e-3, k)); bw.rotation.x = .45; bw.visible = p.visible; };
  },
  grandpa_soup(c) {
    S.homeYard(c); chair(c, 3.4, -12.2, -.9, '#8d6e63'); const g = add(c, MK.grandpa(), 3.4, .8, -12.2, -.9, 1.0);
    const p = ruby(c, -.6, 0, -10.4, face2(-.6, -10.4, 3.4, -12.2) - .75); const T = teleport(c, p); const bw = soupBowl(c); const tp = .08;
    return t => { c.cam([{ t: 0, p: [4.0, 5.6, 2.4], l: [0.8, 4.0, -11.4], fov: 42 }, { t: c.I.dur, p: [3.8, 5.5, 1.2], l: [0.8, 4.0, -11.4], fov: 42 }], t);
      p.reset(); p.idle(t, .4); const u = p.userData; u.armL.rotation.x = u.armR.rotation.x = -1.0; u.armL.rotation.z = .12; u.armR.rotation.z = -.12; p.blinkAt(t, 'happy'); T.in(t, tp);
      const hl = handWorld(p, 'L'), hr = handWorld(p, 'R'); bw.position.set((hl.x + hr.x) / 2, (hl.y + hr.y) / 2 + .5 * p.scale.x / RS, (hl.z + hr.z) / 2); bw.scale.setScalar(Math.max(1e-3, p.scale.x / RS)); bw.steam(t); bw.visible = p.visible;
      g.reset(); g.sit(); g.idle(t, .3); if (t > tp + .3) { g.userData.armL.rotation.z = -1.2; g.userData.armR.rotation.z = 1.2; } g.setFace(t < tp + .3 ? 'shock' : 'happy'); };
  },
  // ---------------- L13 ----------------
  rocket_cheer(c) {
    S.schoolyard(c); const p = ruby(c, 4, 0, 6, 0); const sp = K.sparkles(70, '#ffe08a', 12); c.scene.add(sp);
    const ks = kidsAt(c, [[-1.2, 4.2, .9, 21], [9.4, 4.0, -.9, 22], [-.2, 9.6, 2.2, 23], [8.6, 10, -2.3, 24], [-3.6, 0.5, .7, 25], [11.6, .6, -.8, 26]]);
    return t => { c.cam([{ t: 0, p: [4.8, 5.6, 24], l: [4, 4.6, 4], fov: 44 }, { t: c.I.dur, p: [4.7, 5.4, 22.2], l: [4, 4.7, 4], fov: 44 }], t);
      p.reset(); p.cheer(t); p.setFace('happy'); ks.forEach((k, i) => { k.reset(); k.cheer(t + i * .3); k.setFace('happy'); }); sp.position.set(4, 7.5, 6); sp.burst((t % 1.1) + .1, 6); };
  },
  // ---------------- L14 ----------------
  pollen(c) {
    S.town(c); c.fx.grade.warm.value = .6; const p = ruby(c, -10.5, .35, 22, .1); const pc = pollenCloud(c, [-10, 0, 26], 320, [12, 9, 14]);
    return t => { c.cam([{ t: 0, p: [-7.8, 4.6, 33.5], l: [-10.4, 4.2, 23], fov: 42 }, { t: c.I.dur, p: [-8.0, 4.6, 32.4], l: [-10.4, 4.3, 23.6], fov: 42 }], t);
      p.position.z = 22 + t * 1.2; p.reset(); p.walk(t, .8, .5); p.setFace(t < .5 ? 'smile' : 'nervous'); pc(t); };
  },
  // ---------------- L15 ----------------
  fifty_sneezes(c) {
    S.town(c); c.fx.grade.warm.value = .6; const pc = pollenCloud(c, [-6, 0, 30], 260, [16, 9, 14], 10);
    const spots = [[-10.5, .35, 31, .3], [-4, 0, 33, -.3], [-8, .35, 35, .5], [1, 0, 31, -.6], [-10.5, .35, 28, .2], [-2.5, 0, 35.5, -.2], [-6, 0, 30, .1], [2, 0, 34, -.5], [-9.5, .35, 33, .4], [-1, 0, 29, -.1]];
    const p = ruby(c, 0, 0, 0); const sp = K.sparkles(40, TP, 7); c.scene.add(sp); const step = .15;
    return t => { c.cam([{ t: 0, p: [-3.5, 5.6, 43], l: [-4, 3.4, 28], fov: 44 }, { t: c.I.dur, p: [-3.5, 5.5, 42], l: [-4, 3.4, 28], fov: 44 }], t);
      const i = Math.max(0, Math.floor(t / step)), a = t - i * step, s = spots[i % spots.length]; p.position.set(s[0], s[1], s[2]); p.rotation.y = s[3]; p.reset(); p.idle(t);
      const k = Math.min(1.1, popK(a + .02)); p.scale.setScalar(RS * k); p.position.y = s[1] + 3 * RS * (1 - k); p.setFace(i % 2 ? 'blink' : 'shock'); p.userData.head.rotation.x = i % 2 ? .4 : -.2;
      sp.position.set(s[0], s[1] + 2.7, s[2]); sp.burst(a + .02, 5); pc(t);
      const n = Math.round(lerp(1, 50, smooth(.05, c.I.dur - .3, t))); c.ov.counter = { text: 'ACHOO x' + n, dir: 0, pop: n === 50 ? Math.max(0, 1 - (t - (c.I.dur - .3)) / .2) : 0 }; };
  },
  // ---------------- L16 ----------------
  land_tree(c) {
    S.homeYard(c); const tr = K.roundTree(1.2, '#5cb85c', rng(3)); tr.position.set(-11, 0, 4); c.scene.add(tr); const p = ruby(c, -11, 7.2, 5.0, .3); const T = teleport(c, p, '#e070ff', 8);
    return t => { c.cam([{ t: 0, p: [-5.5, 8.6, 28], l: [-11, 8.6, 4.5], fov: 44 }, { t: c.I.dur, p: [-5.7, 8.6, 27], l: [-11, 8.6, 4.5], fov: 44 }], t);
      p.reset(); const u = p.userData; u.armL.rotation.z = -2.2 - Math.sin(t * 16) * .35; u.armR.rotation.z = 2.2 + Math.sin(t * 16 + 1) * .35; p.setFace('shock'); T.in(t, .03); };
  },
  land_road(c) {
    S.town(c); const p = ruby(c, -.6, 0, 31, .3); const T = teleport(c, p, TP, 9); const cr = car1('#ffca3a'); cr.scale.setScalar(.85); c.scene.add(cr);
    return t => { c.cam([{ t: 0, p: [3.2, 4.4, 43], l: [0.2, 3.2, 25], fov: 44 }, { t: c.I.dur, p: [3.1, 4.4, 42.2], l: [0.2, 3.2, 25], fov: 44 }], t);
      const u2 = clamp(t / .55); cr.position.set(1.4, 0, lerp(6, 22.4, 1 - (1 - u2) * (1 - u2))); cr.rotation.x = u2 >= 1 ? -.03 * Math.exp(-(t - .55) * 8) * Math.cos((t - .55) * 30) : 0;
      p.reset(); const u = p.userData; u.armL.rotation.z = -2.6; u.armR.rotation.z = 2.6; p.setFace('shock'); T.in(t, .03); };
  },
  land_stage(c) {
    fair(c); const p = ruby(c, 0, 1, -5, 0); const T = teleport(c, p, TP, 10);
    const ks = kidsAt(c, [[-4.5, 3.5, Math.PI - .3, 31], [-1.2, 5.4, Math.PI - .1, 32], [3.2, 4.2, Math.PI + .25, 33], [6.2, 6.6, Math.PI + .4, 34], [-6.8, 7.4, Math.PI - .4, 35]]);
    return t => { c.cam([{ t: 0, p: [2.0, 10.5, 21], l: [0, 4.6, -5], fov: 46 }, { t: c.I.dur, p: [1.9, 10.2, 19.8], l: [0, 4.6, -5], fov: 46 }], t);
      p.reset(); p.idle(t); p.setFace(t < .4 ? 'shock' : 'nervous'); if (t > .4) p.wave(t, 'R'); T.in(t, .04); ks.forEach((k, i) => { k.reset(); k.idle(t + i); k.userData.armL.rotation.z = -.5; k.userData.armR.rotation.z = .5; }); };
  },
  // ---------------- L17 ----------------
  ruby_worry(c) {
    bedroomR(c); tissues(c, [[1.2, 0, -1.4, 1.2], [-.4, 0, -2.6], [.4, 0, .6, 1.1], [-1.2, 0, 1.2]]); const p = ruby(c, 0.6, 0, -1.4, -.5);
    return t => { c.cam([{ t: 0, p: [-4.6, 5.4, 8.0], l: [0.4, 4.2, -1.4], fov: 40 }, { t: c.I.dur, p: [-4.0, 5.4, 7.2], l: [0.4, 4.2, -1.4], fov: 40 }], t);
      p.reset(); p.idle(t, .3); p.userData.head.rotation.x = .3; p.userData.armL.rotation.x = p.userData.armR.rotation.x = -.45; p.blinkAt(t, 'sad'); popAt(c, '?', '#ffffff', [0.6, 8.2, -1.4], .3, t, 0, 150); };
  },
  // ---------------- L18 ----------------
  stay_home(c) {
    bedroomR(c); const p = ruby(c, -5, 0, -8.4, Math.PI, { pin: true });
    return t => { c.cam([{ t: 0, p: [-2.6, 5.2, 2.0], l: [-5, 5.6, -10], fov: 42 }, { t: c.I.dur, p: [-2.9, 5.2, 1.0], l: [-5, 5.6, -10], fov: 42 }], t);
      p.reset(); p.idle(t, .3); p.userData.head.rotation.x = .1; };
  },
  pin_close(c) {
    bedroomR(c); const p = ruby(c, -5, 0, -8.4, .35, { pin: true });
    return t => { c.cam([{ t: 0, p: [-2.8, 5.2, -1.6], l: [-4.8, 4.5, -8.4], fov: 40 }, { t: c.I.dur, p: [-3.0, 5.2, -2.2], l: [-4.8, 4.5, -8.4], fov: 40 }], t);
      p.reset(); p.idle(t, .3); p.blinkAt(t, 'sad'); };
  },
  // ---------------- L19 ----------------
  no_tele(c) {
    bedroomR(c); const pp = pepper(); pp.position.set(-.4, 3.0, -8.4); c.scene.add(pp); const p = ruby(c, -2.4, 0, -6.6, .5, { pin: true });
    return t => { c.cam([{ t: 0, p: [-3.4, 5.4, 3.4], l: [-1.2, 3.8, -7.6], fov: 40 }, { t: c.I.dur, p: [-3.2, 5.4, 2.6], l: [-1.2, 3.8, -7.6], fov: 40 }], t);
      p.reset(); p.idle(t, .3); p.userData.head.rotation.x = .25; p.userData.armL.rotation.x = p.userData.armR.rotation.x = -.45; p.blinkAt(t, 'sad'); };
  },
  no_rocket(c) {
    S.schoolyard(c); const p = ruby(c, 10.6, 0, -6.2, -1.1, { pin: true }); const ks = kidsAt(c, [[21, -14, -1.2, 41], [24, -8, -1.6, 42], [22, -2, -2.0, 43]]);
    return t => { c.cam([{ t: 0, p: [3.0, 4.8, 1.2], l: [12, 3.8, -6.6], fov: 42 }, { t: c.I.dur, p: [3.6, 4.7, .6], l: [12, 3.8, -6.6], fov: 42 }], t);
      p.reset(); p.idle(t, .3); p.userData.head.rotation.x = .35; p.userData.armL.rotation.x = p.userData.armR.rotation.x = -.5; p.blinkAt(t, 'sad'); ks.forEach((k, i) => { k.reset(); k.cheer(t + i * .4); k.setFace('happy'); }); };
  },
  // ---------------- L20 ----------------
  fair_wide(c) {
    fair(c); const ppl = kidsAt(c, [[-9, 6, .4, 51], [-4, 10, 2.2, 52], [3, 8, -.5, 53], [9, 4, -2.4, 54], [12, 12, 3.0, 55], [-12, 14, 1.0, 56], [-18, 0, .8, 57], [18, -1, -1, 58], [0, 16, 3.1, 59], [6, 18, 2.6, 60]]);
    const ad = [add(c, CAST.teacher(), -6, 0, 18, 2.6, 1.05), add(c, CAST.reporter(), 14, 0, 6, -1.4, 1.05), add(c, CAST.chef(), -14, 0, 8, .6, 1.05)];
    return t => { c.cam([{ t: 0, p: [4, 26, 46], l: [0, 2, 0], fov: 46 }, { t: c.I.dur, p: [3, 23.5, 42], l: [0, 2, 0], fov: 46 }], t);
      ppl.forEach((k, i) => { k.reset(); k.walk(t + i, .7, .5); k.position.x += Math.sin(k.rotation.y) * .03; k.position.z += Math.cos(k.rotation.y) * .03; k.blinkAt(t + i, 'happy'); }); ad.forEach((a, i) => { a.reset(); a.idle(t + i); }); };
  },
  leo_lost(c) {
    fair(c); const l = add(c, MK.leo(), -17.2, 0, -2.6, .25, LS); const ks = kidsAt(c, [[2, -16, 2.4, 61], [8, -18, 1.4, 62]]);
    return t => { c.cam([{ t: 0, p: [-13.6, 3.0, 7.0], l: [-17.0, 2.4, -2.5], fov: 42 }, { t: c.I.dur, p: [-14.0, 2.9, 6.2], l: [-17.0, 2.3, -2.5], fov: 42 }], t);
      l.reset(); l.idle(t, .5); l.userData.head.rotation.y = Math.sin(t * 2.2) * .5; l.userData.armL.rotation.z = -.3; l.userData.armR.rotation.z = .3; l.blinkAt(t, 'sad'); ks.forEach((k, i) => { k.reset(); k.walk(t + i, .7, .5); }); };
  },
  // ---------------- L21 ----------------
  mom_call(c) {
    fair(c); const m = add(c, MK.mom(), 3.6, 0, 3.4, -.35, 1.05); const ph = phone(); const fix = holdR(m, ph, [0, -2.0, .12]);
    return t => { c.cam([{ t: 0, p: [1.2, 6.4, 16.6], l: [3.4, 5.0, 3.2], fov: 40 }, { t: c.I.dur, p: [1.3, 6.4, 15.6], l: [3.4, 5.0, 3.2], fov: 40 }], t);
      m.reset(); m.idle(t, .5); const u = m.userData; u.armR.rotation.x = -1.35; u.armR.rotation.z = -.35; fix(); ph.rotation.y = Math.PI; u.head.rotation.y = Math.sin(t * 2.5) * .25; m.talk(t, 'nervous'); };
  },
  ruby_phone(c) {
    bedroomR(c); const p = ruby(c, -3, 0, 1, .15, { pin: true }); const ph = phone(); const fix = holdR(p, ph, [0, -2.0, .12]);
    return t => { c.cam([{ t: 0, p: [-1.9, 5.2, 9.0], l: [-2.9, 4.6, 0.6], fov: 40 }, { t: c.I.dur, p: [-2.0, 5.2, 8.3], l: [-2.9, 4.6, 0.6], fov: 40 }], t);
      p.reset(); p.idle(t, .4); const u = p.userData; u.armR.rotation.x = -1.35; u.armR.rotation.z = -.35; fix(); ph.rotation.y = Math.PI; p.setFace('shock'); };
  },
  // ---------------- L22 ----------------
  pin_off(c) {
    bedroomR(c); const p = ruby(c, -3, 0, 1, .15, { pin: true }); const tp = w(c, 'pulled', 0, .15) + .1; const pin = p.pin; const sp = K.sparkles(14, '#ffffff', 14); sp.material.size = .45; sp.visible = false; c.scene.add(sp);
    const hand = p.userData.armR.children[1];
    return t => { c.cam([{ t: 0, p: [-1.3, 5.2, 10.2], l: [-1.8, 4.6, 0.6], fov: 40 }, { t: c.I.dur, p: [-1.4, 5.2, 9.5], l: [-1.8, 4.6, 0.6], fov: 40 }], t);
      p.reset(); p.idle(t, .3); const u = p.userData; const r = smooth(0, tp - .02, t), o = smooth(tp, tp + .3, t);
      u.armR.rotation.z = lerp(0, -.62, r) * (1 - o) + .3 * o; u.armR.rotation.x = lerp(0, -2.28, r) * (1 - o) - 1.45 * o;
      if (t >= tp && pin.parent !== hand) { hand.add(pin); pin.position.set(0, -.2, .55); pin.rotation.set(-1.0, 0, 0); }
      if (t < tp && pin.parent !== u.head) { u.head.add(pin); pin.position.set(0, .7, .66); pin.rotation.set(0, 0, 0); }
      p.setFace(t < tp ? 'sad' : 'determined'); const a = t - tp; sp.visible = a > 0 && a < .8; if (a > 0) { const h = headWorld(p); const hw = handWorld(p, 'R'); sp.position.set(hw.x, hw.y, hw.z + .3); sp.burst(a, 1.5); } };
  },
  // ---------------- L23 ----------------
  picture_leo(c) {
    bedroomR(c); const p = ruby(c, -3, 0, 1, .15); const mini = MK.leo(); mini.scale.setScalar(.27); mini.position.y = -.95; mini.setFace('sad'); const b = thought(c, mini); const sp = K.sparkles(40, '#e0b0ff', 13); c.scene.add(sp);
    return t => { c.cam([{ t: 0, p: [-1.8, 5.6, 12.6], l: [-1.8, 5.8, 0.5], fov: 42 }, { t: c.I.dur, p: [-1.9, 5.5, 10.8], l: [-1.8, 5.9, 0.5], fov: 42 }], t);
      p.reset(); p.idle(t, .3); const u = p.userData; u.armL.rotation.z = -.35; u.armR.rotation.z = .35; p.setFace(t < .3 ? 'determined' : 'blink');
      const h = headWorld(p); b.position.set(h.x + 1.9, h.y + 3.3, h.z + .5); b.quaternion.copy(c.camera.quaternion); b.scale.setScalar(popK(t - .25) * .8);
      mini.reset(); mini.userData.head.rotation.y = Math.sin(t * 2.2) * .4; sp.position.set(h.x, h.y + .4, h.z); sp.burst((t * .9) % 1.05, 2); };
  },
  // ---------------- L24 ----------------
  final_sneeze(c) {
    bedroomR(c); const p = ruby(c, -3, 0, 1, .15); const T = teleport(c, p, TP, 15); const ts = w(c, 'sneezed', 0, .25) + .08; const mist = mistFx(c, p);
    return t => { c.cam([{ t: 0, p: [-2.2, 5.1, 9.2], l: [-3, 4.6, 0.5], fov: 40 }, { t: c.I.dur, p: [-2.3, 5.2, 11.5], l: [-3, 4.6, 0.5], fov: 44 }], t, t > ts ? .06 * Math.exp(-(t - ts) * 4) : 0);
      p.reset(); p.idle(t); sneezePose(p, t, ts, 'determined'); if (t < ts - .5) p.setFace('shock'); T.out(t, ts + .12); mist(t, ts); popAt(c, 'ACHOO!', YEL, [-3, 8.0, 1], ts, t, 0, 150); };
  },
  // ---------------- L25 ----------------
  leo_up(c) {
    fair(c); const l = add(c, MK.leo(), -17.2, 0, -2.6, .25, LS); const sp = K.sparkles(50, TP, 16); c.scene.add(sp); const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .1, 8, 48), new THREE.MeshBasicMaterial({ color: TP, transparent: true, depthWrite: false })); c.scene.add(ring);
    return t => { c.cam([{ t: 0, p: [-15.6, 2.8, 5.0], l: [-16.6, 2.8, -2.4], fov: 42 }, { t: c.I.dur, p: [-15.7, 2.8, 4.4], l: [-16.6, 2.9, -2.4], fov: 42 }], t);
      l.reset(); l.idle(t, .4); const k = smooth(.05, .35, t); l.userData.head.rotation.x = -.45 * k; l.userData.head.rotation.y = .45 * k; l.setFace(t < .25 ? 'sad' : 'shock');
      sp.position.set(-14.6, 3, -1.6); sp.burst((t + .1) % 1.0, 4); ring.position.set(-14.6, 3, -1.6); ring.scale.setScalar(.6 + ((t + .1) % .5) * 8); ring.material.opacity = clamp(1 - ((t + .1) % .5) / .5); ring.quaternion.copy(c.camera.quaternion); };
  },
  ruby_there(c) {
    fair(c); const l = add(c, MK.leo(), -17.2, 0, -2.6, .25, LS); const p = ruby(c, -14.6, 0, -1.6, face2(-14.6, -1.6, -17.2, -2.6) + 1.0); const T = teleport(c, p, TP, 17);
    return t => { c.cam([{ t: 0, p: [-12.0, 5.0, 11.6], l: [-15.8, 3.2, -2.0], fov: 42 }, { t: c.I.dur, p: [-12.3, 4.9, 10.6], l: [-15.8, 3.2, -2.0], fov: 42 }], t);
      p.reset(); p.idle(t); const u = p.userData; const k = smooth(.25, .5, t); u.armL.rotation.x = u.armR.rotation.x = -1.2 * k; p.setFace('happy'); T.in(t, 0);
      l.reset(); l.cheer(t); l.rotation.y = lerp(.25, face2(-17.2, -2.6, -14.6, -1.6) - .3, smooth(0, .3, t)); l.setFace('happy'); };
  },
  // ---------------- L26 ----------------
  ruby_ask(c) {
    fair(c); const l = add(c, MK.leo(), -16.2, 0, -.6, .35, LS); const p = ruby(c, -14.4, 0, -1.0, .1); const m = add(c, MK.mom(), -13.0, 0, -9.0, -.2, 1.05);
    return t => { c.cam([{ t: 0, p: [-13.6, 5.0, 12.0], l: [-15.0, 3.9, -2.0], fov: 42 }, { t: c.I.dur, p: [-13.8, 4.9, 10.8], l: [-15.0, 3.9, -2.0], fov: 42 }], t);
      p.reset(); p.idle(t, .4); p.userData.armR.rotation.z = -.35; p.blinkAt(t, 'smile'); l.reset(); l.idle(t + 1, .4); l.userData.armL.rotation.z = .55; l.blinkAt(t + 1, 'happy');
      m.position.z = lerp(-8.5, -6.0, smooth(0, c.I.dur, t)); m.reset(); m.walk(t, 1, .55); m.blinkAt(t, 'happy');
      c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
