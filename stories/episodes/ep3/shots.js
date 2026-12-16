// Episode 3: "The Thank You Inch" — shot list.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { bed as bed1, car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, ease, lerp, rng } = K;
const { CAST } = S;

// ---------- cast ----------
const MK = {
  leo: () => K.person({ style: 'hoodie', top: '#ff9f1c', topDark: '#e07f00', pants: '#2b4c7e', hair: 'curly', hairColor: '#2b1a10', skin: K.SKIN.brown, shoes: '#ffffff', seed: .4 }),
  mom: () => K.person({ style: 'cardigan', top: '#4dd0e1', inner: '#ffffff', pants: '#37474f', hair: 'ponytail', hairColor: '#2b1a10', bowColor: '#ffeb3b', skin: K.SKIN.brown, lashes: true, shoes: '#00838f', seed: 1.3 }),
  guard: () => K.person({ top: '#ff6d00', pants: '#263238', hair: 'cap', capColor: '#ffd600', skin: K.SKIN.light, shoes: '#111111', seed: 2.0 }),
  lady: () => K.person({ style: 'chef', top: '#ffffff', pants: '#5c6bc0', hair: 'bun', hairColor: '#9e9e9e', skin: K.SKIN.tan, lashes: true, glasses: true, shoes: '#222222', seed: 1.9 }),
  teacher: () => K.person({ style: 'suit', top: '#7e57c2', pants: '#37474f', hair: 'default', hairColor: '#111111', skin: K.SKIN.dark, glasses: true, tie: '#ffca28', shoes: '#3e2723', seed: 2.5 }),
};

// ---------- helpers ----------
const GREEN = '#7dff7a', RED = '#ff5a4f';
const FT = i => `${Math.floor(i / 12)}' ${i % 12}"`;
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
function leo(c, inch, x, y, z, ry = 0) { const p = MK.leo(); add(c, p, x, y, z, ry, inch / 60); return p; }
// height counter pill (feet and inches)
function hc(c, inch, dir = 0, popT = null, t = 0) { c.ov.counter = { value: 0, text: FT(inch), dir, pop: popT === null ? 0 : Math.max(0, 1 - Math.abs(t - popT) / .18) * (t >= popT ? 1 : 0) }; }
function popAt(c, text, color, world, t0, t, dx = 0, size = 120) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .2, .8), y: clamp(y, .27, .8), age: t - t0, size }); }
// springy growth multiplier after a grow moment
function bounce(t, t0) { if (t < t0) return 1; const a = t - t0; return 1 + .1 * Math.exp(-a * 5) * Math.sin(a * 22); }
// scale for a person who grows by one inch at each time in ts
function grownScale(base, ts, t) { const n = ts.filter(x => t >= x).length; const last = n ? ts[n - 1] : null; return { inch: base + n, s: (base + n) / 60 * (last === null ? 1 : bounce(t, last)), n, last }; }
function sparkleFx(c, color = '#fff3a0', n = 40, seed = 3) { const sp = K.sparkles(n, color, seed); sp.visible = false; c.scene.add(sp); return (t, t0, pos, spread = 5) => { const a = t - t0; sp.visible = a >= 0 && a < 1.1; if (a < 0) return; sp.position.set(...pos); sp.burst(a, spread); }; }
function headWorld(p) { p.updateMatrixWorld(true); const v = new THREE.Vector3(); p.userData.head.getWorldPosition(v); return v; }
function handWorld(p, side = 'R') { p.updateMatrixWorld(true); const v = new THREE.Vector3(); (side === 'R' ? p.userData.armR : p.userData.armL).children[1].getWorldPosition(v); return v; }
function sitOnFloor(p) { p.userData.legL.rotation.x = p.userData.legR.rotation.x = -Math.PI / 2; }
function pancakes() { const g = new THREE.Group(); g.scale.setScalar(.55); const pl = cyl(1.5, 1.3, .18, mat('#ffffff', { rough: .3 }), 32); pl.position.y = .09; g.add(pl);
  for (let i = 0; i < 4; i++) { const pc = cyl(1.0, 1.0, .26, mat('#e0a04a', { rough: .6 }), 28); pc.position.set((i % 2) * .05, .32 + i * .27, 0); g.add(pc); }
  const bt = box(.45, .2, .45, mat('#fff59d', { rough: .4 }), .05); bt.position.y = 1.5; g.add(bt);
  const sy = cyl(.85, .9, .06, mat('#8d4a12', { rough: .2 }), 24); sy.position.y = 1.37; g.add(sy); return g; }
function stopSign() { const g = new THREE.Group(); const pole = cyl(.1, .1, 3.2, mat('#9e9e9e', { metal: .6, rough: .3 }), 8); pole.position.y = 1.6; g.add(pole);
  const tex = K.canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#ffffff'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; x.lineTo(W / 2 + Math.cos(a) * 128, H / 2 + Math.sin(a) * 128); } x.fill(); x.fillStyle = '#d32f2f'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; x.lineTo(W / 2 + Math.cos(a) * 116, H / 2 + Math.sin(a) * 116); } x.fill(); x.fillStyle = '#ffffff'; x.font = '700 82px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('STOP', W / 2, H / 2 + 4); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .5, side: THREE.DoubleSide, roughness: .5 })); s.position.y = 3.6; g.add(s); return g; }
function ball() { const t = K.canvasTex(256, 128, (x, W, H) => { x.fillStyle = '#ff7a1a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#2b1a10'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); for (const xx of [W / 4, W * 3 / 4]) { x.moveTo(xx, 0); x.lineTo(xx, H); } x.stroke(); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(.55, 24, 16), new THREE.MeshStandardMaterial({ map: t, roughness: .6 })); m.castShadow = true; return m; }
function kite() { const g = new THREE.Group(); const shp = new THREE.Shape(); shp.moveTo(0, 1.3); shp.lineTo(.9, 0); shp.lineTo(0, -1.6); shp.lineTo(-.9, 0); shp.lineTo(0, 1.3);
  const k = new THREE.Mesh(new THREE.ShapeGeometry(shp), new THREE.MeshStandardMaterial({ color: '#e040fb', side: THREE.DoubleSide, roughness: .5 })); g.add(k);
  const k2 = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(0, 1.3); s.lineTo(.9, 0); s.lineTo(0, 0); s.lineTo(0, 1.3); return s; })()), new THREE.MeshStandardMaterial({ color: '#ffeb3b', side: THREE.DoubleSide, roughness: .5 })); k2.position.z = .01; g.add(k2);
  const pts = []; for (let i = 0; i <= 12; i++) pts.push(new THREE.Vector3(Math.sin(i * .9) * .25, -1.6 - i * .22, 0)); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#ffffff' })));
  for (let i = 1; i < 4; i++) { const b = box(.3, .12, .05, mat(['#ff5252', '#40c4ff', '#69f0ae'][i - 1])); b.position.set(Math.sin(i * 3 * .9) * .25, -1.6 - i * 3 * .22, 0); g.add(b); }
  return g; }
function bigCake() { const g = new THREE.Group(); let y = 0; for (const [rad, h, cc] of [[3.2, 2.0, '#ff8ac6'], [2.4, 1.8, '#ffffff'], [1.6, 1.6, '#ff8ac6']]) { const t = cyl(rad, rad, h, mat(cc, { rough: .5 }), 36); t.position.y = y + h / 2; g.add(t); const rim = new THREE.Mesh(new THREE.TorusGeometry(rad, .14, 8, 36), mat('#ffffff', { rough: .5 })); rim.rotation.x = Math.PI / 2; rim.position.y = y + h; g.add(rim); y += h; }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; const cd = cyl(.09, .09, .8, mat(['#81d4fa', '#fff176', '#a5d6a7'][i % 3]), 8); cd.position.set(Math.cos(a) * 1.0, y + .4, Math.sin(a) * 1.0); g.add(cd); const fl = sphere(.15, mat('#fff3b0', { emissive: '#ffcc33', ei: 4 }), 8); fl.scale.y = 1.4; fl.position.set(Math.cos(a) * 1.0, y + .95, Math.sin(a) * 1.0); fl.castShadow = false; g.add(fl); }
  g.userData.top = y; return g; }
function partyTable(c, x, z) { const t = new THREE.Group(); const tp = box(10, .4, 6, mat('#ffffff', { rough: .5 }), .1); tp.position.y = 3.2; t.add(tp); const cloth = box(10.2, 1.2, 6.2, mat('#80deea', { rough: .8 }), .05); cloth.position.y = 2.6; t.add(cloth); for (const [lx, lz] of [[-4.5, -2.6], [4.5, -2.6], [-4.5, 2.6], [4.5, 2.6]]) { const l = box(.3, 3, .3, mat('#90a4ae')); l.position.set(lx, 1.5, lz); t.add(l); } t.position.set(x, 0, z); c.scene.add(t); return t; }
function birthday(c) { const R = S.homeYard(c); const tbl = partyTable(c, -7, -6); const ck = bigCake(); ck.position.set(-7, 3.4, -6); c.scene.add(ck);
  const ban = K.sign('HAPPY BIRTHDAY LEO!', 18, 2.6, { bg: '#ffeb3b', color: '#d81b60', size: 110, border: '#d81b60' }); ban.position.set(0, 10, -16.7); c.scene.add(ban);
  ['#ff5252', '#40c4ff', '#ffd740', '#69f0ae', '#e040fb', '#ff6e40'].forEach((cc, i) => { const b = K.balloon(cc, 8 + (i % 3)); b.position.set(i < 3 ? -13 - i * 1.6 : 11 + (i - 3) * 1.6, 0, -13 + (i % 2) * 1.2); c.scene.add(b); });
  return { R, ck, top: 3.4 + ck.userData.top }; }
function kids(c, list, face = 'happy') { return list.map(([x, z, ry, i, s = 1]) => add(c, CAST.kid(i), x, 0, z, ry, s)); }
const face2 = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

export const SHOTS = {
  // ---------------- L0 ----------------
  town_open(c) { S.town(c); c.fx.grade.fade.value = 0; return t => { c.fx.grade.fade.value = 1 - smooth(0, .25, t); c.cam([{ t: 0, p: [26, 78, 170], l: [0, 0, 30], fov: 46 }, { t: c.I.dur, p: [14, 44, 92], l: [0, 4, -50], fov: 44 }], t); }; },
  hook_grow(c) {
    S.town(c); const p = leo(c, 48, -10.5, .35, 30, .25); const kd = add(c, CAST.kid(3), -8.2, .35, 26.4, face2(-8.2, 26.4, -10.5, 30));
    const tg = w(c, 'grew', 0, .5); const sp = sparkleFx(c);
    return t => { const g = grownScale(48, [tg], t); p.scale.setScalar(g.s); p.reset(); p.idle(t); if (t < tg) p.talk(t, 'smile', 1); else p.setFace('happy'); if (t > tg) p.raise('R', smooth(tg, tg + .2, t));
      kd.reset(); kd.idle(t + 1); kd.setFace(t > tg ? 'shock' : 'smile');
      sp(t, tg, [-10.5, 4.6, 30]);
      c.cam([{ t: 0, p: [-6.4, 4.8, 42.5], l: [-10.0, 3.8, 29.5], fov: 40 }, { t: c.I.dur, p: [-6.7, 4.7, 41.2], l: [-10.0, 3.9, 29.5], fov: 38 }], t);
      popAt(c, '+1 inch', GREEN, [-10.5, 6.8, 30], tg, t); };
  },
  // ---------------- L1 ----------------
  leo_intro(c) {
    S.bedroom(c); const p = leo(c, 48, -3, 0, -1, .15);
    return t => { p.reset(); p.idle(t); p.wave(t, 'R'); p.blinkAt(t, 'happy'); hc(c, 48);
      c.cam([{ t: 0, p: [-.6, 4.6, 12.5], l: [-3, 3.5, -1], fov: 40 }, { t: c.I.dur, p: [-.9, 4.5, 11], l: [-3, 3.8, -1], fov: 40 }], t); };
  },
  short_line(c) {
    S.schoolyard(c); const p = leo(c, 48, 4, 0, 9, Math.PI / 2);
    const ks = kids(c, [[4, 6, Math.PI / 2, 2, 1.0], [4, 3, Math.PI / 2, 5, 1.06], [4, 0, Math.PI / 2, 7, .97], [4, -3, Math.PI / 2, 9, 1.04], [4, -6, Math.PI / 2, 11, 1.0]]);
    return t => { p.reset(); p.idle(t); p.userData.head.rotation.x = -.35; p.setFace('sad'); ks.forEach((k, i) => { k.reset(); k.idle(t + i); k.blinkAt(t + i, 'smile'); }); hc(c, 48);
      c.cam([{ t: 0, p: [16, 4.6, 14], l: [4, 3.6, 5], fov: 42 }, { t: c.I.dur, p: [15.2, 4.5, 13.4], l: [4, 3.6, 5], fov: 40 }], t); };
  },
  // ---------------- L2 ----------------
  shelf_reach(c) {
    S.bedroom(c); const p = leo(c, 48, -7.3, 0, -8.2, Math.PI);
    return t => { p.reset(); const hop = Math.abs(Math.sin(t * 7)) * .35; p.position.y = hop; p.userData.armR.rotation.x = -2.9; p.userData.armL.rotation.x = -2.9 + Math.sin(t * 9) * .1; p.userData.head.rotation.x = -.4; hc(c, 48);
      c.cam([{ t: 0, p: [3.5, 5.2, 1.5], l: [-7.2, 5.6, -9.4], fov: 46 }, { t: c.I.dur, p: [3.0, 5.2, .8], l: [-7.2, 6.0, -9.6], fov: 46 }], t); };
  },
  // ---------------- L3 ----------------
  kitchen_mom(c) {
    S.kitchen(c); noYum(c); const m = add(c, MK.mom(), -6, 0, -4.5, .48, 1.1); const pc = pancakes(); c.scene.add(pc);
    const p = leo(c, 48, 0, .95, 5.6, Math.PI); S_chair(c, 0, 5.2);
    return t => { const u = ease(clamp(t / (c.I.dur * .85))); m.reset(); m.position.set(lerp(-6, -4.2, u), 0, lerp(-4.5, -2.4, u)); if (u < 1) m.walk(t, .9, .4); m.userData.armL.rotation.x = m.userData.armR.rotation.x = -1.2; m.blinkAt(t, 'happy');
      const hl = handWorld(m, 'L'), hr = handWorld(m, 'R'); pc.position.set((hl.x + hr.x) / 2, (hl.y + hr.y) / 2 + .35, (hl.z + hr.z) / 2 + .3); pc.rotation.y = .5;
      p.reset(); sitOnFloor(p); p.blinkAt(t, 'happy'); hc(c, 48);
      c.cam([{ t: 0, p: [8.0, 6.6, 11.5], l: [-3.6, 4.8, -2.8], fov: 40 }, { t: c.I.dur, p: [7.4, 6.4, 10.4], l: [-3.2, 4.9, -2.6], fov: 38 }], t); };
  },
  pancakes_close(c) {
    S.kitchen(c); noYum(c); const pc = pancakes(); pc.position.set(0, 3.72, 3.3); c.scene.add(pc); const p = leo(c, 48, 0, .95, 5.6, Math.PI); S_chair(c, 0, 5.2);
    const st = K.sparkles(14, '#ffffff', 6); st.position.set(0, 4.5, 3.3); c.scene.add(st);
    return t => { p.reset(); sitOnFloor(p); p.blinkAt(t, 'happy'); st.burst(.3 + (t % .8) * .3, .7); hc(c, 48);
      c.cam([{ t: 0, p: [1.4, 6.6, -3.2], l: [0, 4.4, 4.0], fov: 38 }, { t: c.I.dur, p: [1.2, 6.4, -2.4], l: [0, 4.4, 4.0], fov: 36 }], t); };
  },
  // ---------------- L4 ----------------
  leo_thanks(c) {
    S.kitchen(c); noYum(c); const pc = pancakes(); pc.position.set(0, 3.72, 3.3); c.scene.add(pc); const p = leo(c, 48, 0, .95, 5.6, Math.PI); S_chair(c, 0, 5.2);
    return t => { p.reset(); sitOnFloor(p); p.idle(t, .5); p.talk(t, 'happy', 2); hc(c, 48);
      c.cam([{ t: 0, p: [1.6, 5.9, -1.8], l: [0, 4.6, 5.6], fov: 34 }, { t: c.I.dur, p: [1.4, 5.8, -1.0], l: [0, 4.6, 5.6], fov: 32 }], t); };
  },
  pop_grow(c) {
    S.kitchen(c); noYum(c); const pc = pancakes(); pc.position.set(0, 3.72, 3.3); c.scene.add(pc); const p = leo(c, 48, 0, .95, 5.6, Math.PI); S_chair(c, 0, 5.2);
    const m = add(c, MK.mom(), -5.2, 0, 3.4, face2(-5.2, 3.4, 0, 5.6), 1.1);
    const tp = w(c, 'pop', 0, .06); const sp = sparkleFx(c);
    return t => { const g = grownScale(48, [tp], t); p.scale.setScalar(g.s); p.reset(); sitOnFloor(p); p.setFace(t < tp + .5 ? 'shock' : 'happy'); if (t > tp + .5) p.raise('R', smooth(tp + .5, tp + .7, t));
      m.reset(); m.idle(t); m.setFace(t > tp ? 'shock' : 'smile');
      sp(t, tp, [0, 5.2, 5.6]); hc(c, g.inch, g.n ? 1 : 0, g.last, t);
      c.cam([{ t: 0, p: [3.6, 6.6, -3.0], l: [-.6, 4.8, 4.6], fov: 42 }, { t: c.I.dur, p: [3.4, 6.5, -2.2], l: [-.6, 4.9, 4.6], fov: 40 }], t, t > tp ? .04 * Math.exp(-(t - tp) * 3) : 0);
      popAt(c, '+1 inch', GREEN, [.6, 6.6, 5.6], tp, t); c.ov.speed = t > tp ? .7 * Math.exp(-(t - tp) * 2) : 0; };
  },
  // ---------------- L5 ----------------
  thank_walk(c) {
    S.town(c); const p = leo(c, 49, -10.5, .35, 18, 0); 
    return t => { const z = lerp(18, 23, t / c.I.dur); p.position.z = z; p.reset(); p.walk(t, 1, .6); p.wave(t, 'R'); p.talk(t, 'happy', 2); hc(c, 49);
      c.cam([{ t: 0, p: [-7.5, 4.8, 29], l: [-10.5, 3.6, 18], fov: 42 }, { t: c.I.dur, p: [-7.5, 4.8, 33], l: [-10.5, 3.6, 23], fov: 42, e: 'lin' }], t); };
  },
  // ---------------- L6 ----------------
  guard(c) {
    S.town(c); crosswalk(c, 30); const p = leo(c, 49, -5.5, .05, 31.5, face2(-5.5, 31.5, -1.5, 28.5)); const gd = add(c, MK.guard(), -1.5, .05, 28.5, face2(-1.5, 28.5, -5.5, 31.5), 1.15); const ss = stopSign(); c.scene.add(ss);
    const tg = w(c, 'guard', 0, .45); const sp = sparkleFx(c);
    return t => { const g = grownScale(49, [tg], t); p.scale.setScalar(g.s); p.reset(); p.idle(t); if (t < tg) p.talk(t, 'happy', 3); else p.setFace('happy');
      gd.reset(); gd.idle(t); gd.userData.armR.rotation.x = -.5; gd.blinkAt(t, 'smile'); const h = handWorld(gd, 'R'); ss.position.set(h.x, h.y - 1.6, h.z); ss.rotation.y = gd.rotation.y;
      sp(t, tg, [-5.5, 4.4, 31.5]); hc(c, g.inch, g.n ? 1 : 0, g.last, t);
      c.cam([{ t: 0, p: [-4.5, 5.2, 43], l: [-3.5, 4.3, 30], fov: 50 }, { t: c.I.dur, p: [-4.6, 5.1, 42], l: [-3.5, 4.3, 30], fov: 50 }], t);
      popAt(c, '+1 inch', GREEN, [-5.5, 6.6, 31.5], tg, t); };
  },
  lunch_lady(c) {
    S.foodcourt(c); const ld = add(c, MK.lady(), 0, 0, -16.6, 0, 1.1); const p = leo(c, 50, .4, 0, -11.4, Math.PI - .5);
    const tray = box(3.4, .15, 1.8, mat('#ff8a65', { rough: .5 }), .05); c.scene.add(tray); const food = sphere(.5, mat('#fff59d', { rough: .6 }), 14); c.scene.add(food); const apple = sphere(.35, mat('#e53935', { rough: .4 }), 12); c.scene.add(apple);
    const tl = w(c, 'lady', 0, .3); const sp = sparkleFx(c);
    return t => { const g = grownScale(50, [tl], t); p.scale.setScalar(g.s); p.reset(); p.idle(t); p.userData.head.rotation.x = -.15; if (t < tl) p.talk(t, 'happy', 4); else p.setFace('happy');
      ld.reset(); ld.idle(t); ld.userData.armL.rotation.x = ld.userData.armR.rotation.x = -1.35; ld.blinkAt(t, 'smile');
      const hl = handWorld(ld, 'L'), hr = handWorld(ld, 'R'); tray.position.set((hl.x + hr.x) / 2, (hl.y + hr.y) / 2 + .3, (hl.z + hr.z) / 2); food.position.set(tray.position.x - .5, tray.position.y + .35, tray.position.z); apple.position.set(tray.position.x + .7, tray.position.y + .3, tray.position.z);
      sp(t, tl, [.4, 4.3, -11.4]); hc(c, g.inch, g.n ? 1 : 0, g.last, t);
      c.cam([{ t: 0, p: [9.5, 6.0, -5.5], l: [-.4, 4.4, -13.4], fov: 44 }, { t: c.I.dur, p: [9.0, 5.9, -6.0], l: [-.4, 4.4, -13.4], fov: 42 }], t);
      popAt(c, '+1 inch', GREEN, [.4, 6.4, -11.4], tl, t); };
  },
  teacher_thanks(c) {
    S.classroom(c, { board: 'Be Kind', board2: 'Spelling Test Friday' }); const tc = add(c, MK.teacher(), -2.5, 0, -11.5, .35, 1.15); const p = leo(c, 51, .4, 0, -7.2, face2(.4, -7.2, -2.5, -11.5));
    const tt = w(c, 'teacher', 0, .4); const sp = sparkleFx(c);
    return t => { const g = grownScale(51, [tt], t); p.scale.setScalar(g.s); p.reset(); p.idle(t); p.userData.head.rotation.x = -.2; if (t < tt) p.talk(t, 'happy', 5); else p.setFace('happy');
      tc.reset(); tc.idle(t); tc.blinkAt(t, t > tt ? 'happy' : 'smile'); tc.userData.armR.rotation.x = -.4;
      sp(t, tt, [.4, 4.4, -7.2]); hc(c, g.inch, g.n ? 1 : 0, g.last, t);
      c.cam([{ t: 0, p: [12, 8, -2], l: [-1.2, 4.8, -9.5], fov: 44 }, { t: c.I.dur, p: [11.4, 7.8, -2.6], l: [-1.2, 4.8, -9.5], fov: 44 }], t);
      popAt(c, '+1 inch', GREEN, [.4, 6.6, -7.2], tt, t); };
  },
  // ---------------- L7 ----------------
  thank_montage(c) {
    S.town(c); const p = leo(c, 52, -10.5, .35, 30, .1); const ts = c.I.allWords('thank'); const sp = sparkleFx(c);
    const ns = [add(c, CAST.kid(21), -13.4, .35, 26, .5), add(c, CAST.kid(22), -7.6, .35, 25, -.5), add(c, MK.mom(), -11.2, .35, 22, .1, 1.1)];
    return t => { const g = grownScale(52, ts, t); p.scale.setScalar(g.s); p.reset(); p.idle(t); p.talk(t, 'happy', 6); if (g.n) p.raise('R', 1);
      ns.forEach((k, i) => { k.reset(); k.wave(t + i * .7, i % 2 ? 'L' : 'R'); k.blinkAt(t + i, 'happy'); });
      if (g.last !== null) sp(t, g.last, [-10.5, 4.6, 30]); hc(c, g.inch, g.n ? 1 : 0, g.last, t);
      c.cam([{ t: 0, p: [-8.4, 4.8, 40.5], l: [-10.6, 4.2, 27], fov: 42 }, { t: c.I.dur, p: [-8.6, 4.7, 38.5], l: [-10.6, 4.3, 27], fov: 40 }], t);
      if (g.last !== null) popAt(c, '+1 inch', GREEN, [-10.5, 6.8, 30], g.last, t, 0, 100); };
  },
  // ---------------- L8 ----------------
  month_roll(c) {
    S.town(c); const p = leo(c, 55, -10.5, .35, 30, .2); const cr = car1('#ffca3a'); cr.scale.setScalar(.85); cr.position.set(-5.5, 0, 24); c.scene.add(cr);
    return t => { const u = ease(clamp(t / (c.I.dur * .92))); const inch = Math.round(lerp(55, 108, u)); p.scale.setScalar(inch / 60); p.reset(); p.idle(t); p.setFace(u < 1 ? 'shock' : 'happy');
      hc(c, inch, 1, u >= 1 ? c.I.dur * .92 : null, t);
      c.cam([{ t: 0, p: [-3.5, 5.5, 44], l: [-10.5, 4.6, 29], fov: 44 }, { t: c.I.dur, p: [-1.0, 7.8, 52], l: [-10.5, 6.4, 29], fov: 44 }], t); };
  },
  nine_feet(c) {
    S.schoolyard(c); const p = leo(c, 108, 4, 0, 2, 0);
    const ks = kids(c, [[1.2, 7.5, 0, 31], [7.2, 7.0, 0, 32], [-1.6, 3.6, 0, 33], [9.4, 3.2, 0, 34]]);
    return t => { p.reset(); p.idle(t); p.blinkAt(t, 'happy'); ks.forEach((k, i) => { k.reset(); k.idle(t + i); k.rotation.y = face2(k.position.x, k.position.z, 4, 2); k.userData.head.rotation.x = -.45; k.setFace('shock'); }); hc(c, 108);
      c.cam([{ t: 0, p: [6.5, 2.6, 22], l: [4, 6.6, 2], fov: 44 }, { t: c.I.dur, p: [6.2, 2.8, 20.5], l: [4, 6.8, 2], fov: 44 }], t); };
  },
  // ---------------- L9 ----------------
  dunk(c) {
    S.schoolyard(c); const rim = new THREE.Vector3(-22, 9.4, -7.8); const p = leo(c, 108, 0, 0, 0, Math.PI); const b = ball(); b.scale.setScalar(1.55); c.scene.add(b);
    const reach = () => { p.reset(); p.userData.armR.rotation.x = -2.85; p.userData.armL.rotation.x = -.3; };
    reach(); const h0 = handWorld(p, 'R'); p.position.set(rim.x - h0.x, 0, rim.z - h0.z);
    const ks = [];
    const T1 = .5, T2 = .7;
    return t => { p.reset(); const a = smooth(0, T1, t); p.userData.armR.rotation.x = lerp(-1.2, -2.85, a); p.userData.armL.rotation.x = -.3; p.setFace(t < T2 ? 'determined' : 'happy');
      const h = handWorld(p, 'R');
      if (t < T1) b.position.set(h.x, h.y + 1.5, h.z);
      else if (t < T2) { const k = (t - T1) / (T2 - T1); b.position.set(lerp(h.x, rim.x, k), lerp(h.y + 1.5, rim.y - .2, k), lerp(h.z, rim.z, k)); }
      else { const k = t - T2; const y0 = rim.y - .2, v0 = -2; let y = y0 + v0 * k - 16 * k * k; if (y < .85) { const tb = (-v0 - Math.sqrt(v0 * v0 + 64 * (y0 - .85))) / -32; const k2 = k - tb; y = .85 + Math.max(0, 7 * k2 - 16 * k2 * k2); } b.position.set(rim.x, y, rim.z + Math.min(k, 1) * .8); }
      b.rotation.x = t * 4;
      ks.forEach((k, i) => { k.reset(); k.rotation.y = face2(k.position.x, k.position.z, rim.x, rim.z); if (t > T2) k.cheer(t + i); else k.idle(t); k.setFace(t > T2 ? 'happy' : 'smile'); }); hc(c, 108);
      c.cam([{ t: 0, p: [-28, 13, 8], l: [-21, 8.2, -7.6], fov: 46 }, { t: c.I.dur, p: [-27.6, 12.8, 7.2], l: [-21, 8.0, -7.6], fov: 46 }], t); };
  },
  // ---------------- L10 ----------------
  team_cheer(c) {
    S.schoolyard(c); const p = leo(c, 108, 4, 0, 2, 0);
    const ks = []; for (let i = 0; i < 10; i++) { const a = Math.PI * (.15 + i / 9 * .7) + Math.PI * .02; const r = 7 + (i % 2) * 2.4; const x = 4 + Math.cos(a) * r * 1.2, z = 2 + Math.sin(a) * r; ks.push(add(c, CAST.kid(50 + i), x, 0, z, face2(x, z, 4, 2))); }
    return t => { p.reset(); p.cheer(t * .7); p.blinkAt(t, 'happy'); ks.forEach((k, i) => { k.reset(); if (i % 2) k.cheer(t + i * .3); else { k.point('R'); k.idle(t); } k.userData.head.rotation.x = -.3; k.setFace('happy'); }); hc(c, 108);
      c.cam([{ t: 0, p: [4, 9, 27], l: [4, 6.5, 2], fov: 46 }, { t: c.I.dur, p: [4, 8.4, 25], l: [4, 6.7, 2], fov: 46 }], t); };
  },
  // ---------------- L11 ----------------
  kite_rescue(c) {
    S.schoolyard(c); const p = leo(c, 108, 0, 0, 8, 0); p.reset(); p.userData.armR.rotation.x = -2.6; const kstart = handWorld(p, 'R'); kstart.y += 1.2; kstart.z += .2;
    const tr = K.roundTree(1.4, '#5cb85c', rng(9)); tr.position.set(kstart.x + 4, 0, kstart.z + 1.5); c.scene.add(tr);
    const kt = kite(); c.scene.add(kt);
    const kd = add(c, CAST.kid(61), -3.5, 0, 13.5, face2(-3.5, 13.5, kstart.x, kstart.z));
    const tg = .55;
    return t => { p.reset(); const a = t < tg ? smooth(0, tg, t) : 1 - smooth(tg + .2, tg + .7, t) * .55; p.userData.armR.rotation.x = lerp(-.4, -2.6, a); p.setFace(t > tg ? 'happy' : 'determined'); p.userData.head.rotation.x = t < tg ? -.3 : 0;
      const h = handWorld(p, 'R'); if (t < tg) { kt.position.copy(kstart); kt.rotation.set(0, .3, .5); } else { kt.position.set(h.x, h.y + 1.2, h.z + .2); kt.rotation.set(0, .2, .2); }
      kd.reset(); if (t > tg) kd.cheer(t); else { kd.idle(t); kd.point('R'); } kd.userData.head.rotation.x = -.35; kd.setFace(t > tg ? 'happy' : 'sad'); hc(c, 108);
      c.cam([{ t: 0, p: [-6, 6.5, 27], l: [1.5, 8.2, 10], fov: 48 }, { t: c.I.dur, p: [-5.6, 6.5, 25.8], l: [1.5, 8.2, 10], fov: 48 }], t); };
  },
  // ---------------- L12 ----------------
  summer_roll(c) {
    S.town(c); const p = leo(c, 108, -10.5, .35, 30, .2); const cr = car1('#1982c4'); cr.scale.setScalar(.85); cr.position.set(-5.5, 0, 24); c.scene.add(cr);
    const tt = w(c, 'twelve', 0, .6);
    return t => { const u = ease(clamp(t / tt)); const inch = Math.round(lerp(108, 144, u)); p.scale.setScalar(inch / 60); p.reset(); p.idle(t); p.setFace(u < 1 ? 'shock' : 'happy'); if (u >= 1) p.cheer(t);
      hc(c, inch, 1, u >= 1 ? tt : null, t);
      c.cam([{ t: 0, p: [-1.5, 7.5, 52], l: [-10.5, 7.0, 29], fov: 46 }, { t: c.I.dur, p: [1.5, 9.5, 60], l: [-10.5, 8.6, 29], fov: 46 }], t); };
  },
  // ---------------- L13 ----------------
  parade(c) {
    S.town(c); const p = leo(c, 144, 0, 0, 8, 0); const sp = K.sparkles(80, '#ffe08a', 12); c.scene.add(sp);
    const ks = []; for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; const x = s * (10 + (i % 3) * .8), z = 6 + Math.floor(i / 2) * 5; ks.push(add(c, i % 4 === 3 ? MK.mom() : CAST.kid(70 + i), x, .35, z, s > 0 ? -Math.PI / 2 + .5 : Math.PI / 2 - .5, i % 4 === 3 ? 1.1 : 1)); }
    return t => { const z = lerp(8, 13, t / c.I.dur); p.position.z = z; p.reset(); p.walk(t, .7, .45); p.wave(t, 'R'); p.blinkAt(t, 'happy');
      ks.forEach((k, i) => { k.reset(); k.cheer(t + i * .4); k.userData.head.rotation.x = -.3; k.setFace('happy'); }); sp.position.set(0, 12, z + 4); sp.burst((t % 1.2) + .1, 7); hc(c, 144);
      c.cam([{ t: 0, p: [7, 10, 52], l: [0, 9, 14], fov: 46 }, { t: c.I.dur, p: [6, 10, 54], l: [0, 9, 17], fov: 46, e: 'lin' }], t); };
  },
  // ---------------- L14 ----------------
  tight(c) {
    const R = S.bedroom(c); const p = leo(c, 144, 6, -.8, -4.8, 0);
    return t => { p.reset(); sitOnFloor(p); p.userData.head.rotation.x = .25; p.userData.head.rotation.z = Math.sin(t * 2) * .03; p.userData.armL.rotation.z = -.35; p.userData.armR.rotation.z = .35; p.setFace('nervous'); hc(c, 144);
      c.cam([{ t: 0, p: [-8, 9.5, 14], l: [4.5, 8, -5], fov: 46 }, { t: c.I.dur, p: [-7, 9.5, 12.5], l: [4.5, 8, -5], fov: 46 }], t, .02); };
  },
  // ---------------- L15 ----------------
  door_stuck(c) {
    S.homeYard(c); const p = leo(c, 144, 4.5, 0, -11, face2(4.5, -11, 0, -17));
    return t => { p.reset(); p.idle(t, .4); p.userData.torso.rotation.x = .28; p.userData.head.rotation.x = .3; p.userData.armR.rotation.x = -.9; p.setFace(t < c.I.dur * .4 ? 'shock' : 'sad'); hc(c, 144);
      c.cam([{ t: 0, p: [-18, 6.5, 0], l: [.1, 6.5, -12.5], fov: 50 }, { t: c.I.dur, p: [-17, 6.5, -.6], l: [.1, 6.5, -12.5], fov: 50 }], t); };
  },
  // ---------------- L16 ----------------
  yard_sleep(c) {
    S.homeYard(c, { night: true }); const p = leo(c, 144, 15, 1.25, 6, 0); p.rotation.x = -Math.PI / 2 + .08;
    const pil = box(5.4, 1.0, 3.4, mat('#ffffff', { rough: .9 }), .45); pil.position.set(15, .5, -6.6); c.scene.add(pil);
    const bl = box(10.4, 3.3, 11.4, mat('#7e57c2', { rough: .85 }), 1.2); bl.position.set(15, 1.65, 1.6); c.scene.add(bl);
    return t => { p.reset(); p.setFace('sleep');  bl.position.y = 1.65 + Math.sin(t * 2.2) * .06; hc(c, 144);
      c.cam([{ t: 0, p: [3, 6.5, 17], l: [16, 5, -4], fov: 50 }, { t: c.I.dur, p: [3.6, 6.3, 15.8], l: [16, 5, -4], fov: 50 }], t); c.fx.bloom.strength = .35; };
  },
  // ---------------- L17 ----------------
  stop_rule(c) {
    S.homeYard(c); const p = leo(c, 144, 0, 0, 0, 0); const ts = w(c, 'stopped', 0, .2);
    return t => { p.reset(); p.idle(t, .3); const u = smooth(ts, ts + .3, t); p.userData.armL.rotation.x = -1.4 * u; p.userData.armR.rotation.x = -1.2 * u; p.userData.armL.rotation.z = .8 * u; p.userData.armR.rotation.z = -.8 * u; p.setFace('determined'); hc(c, 144);
      c.cam([{ t: 0, p: [2.5, 4, 22], l: [0, 10.5, 0], fov: 44 }, { t: c.I.dur, p: [2.2, 4.2, 20], l: [0, 10.8, 0], fov: 44 }], t); };
  },
  // ---------------- L18 ----------------
  no_grow(c) {
    S.schoolyard(c); const p = leo(c, 144, 4, 0, -2, 0); const kd = add(c, CAST.kid(81), 8, 0, 3, face2(8, 3, 4, -2));
    const ap = sphere(.45, mat('#e53935', { rough: .4 }), 14); c.scene.add(ap);
    return t => { p.reset(); p.idle(t, .3); p.setFace('determined'); kd.reset(); kd.idle(t); kd.userData.armR.rotation.x = -2.3; kd.userData.head.rotation.x = -.4; kd.blinkAt(t, 'smile'); const h = handWorld(kd, 'R'); ap.position.set(h.x, h.y + .5, h.z); hc(c, 144);
      c.cam([{ t: 0, p: [12, 5, 20], l: [5.5, 7.5, 0], fov: 50 }, { t: c.I.dur, p: [11.6, 5, 19], l: [5.5, 7.6, 0], fov: 50 }], t); };
  },
  nobody_smile(c) {
    S.schoolyard(c); const p = leo(c, 144, 4, 0, -4, .2);
    const ks = [0, 1, 2, 3].map(i => add(c, CAST.kid(85 + i), 0, 0, 0));
    return t => { const u = clamp(t / c.I.dur); p.reset(); p.idle(t, .3); p.setFace('sad'); p.userData.head.rotation.x = .3;
      ks.forEach((k, i) => { const x0 = 4 + (i - 1.5) * 3.2, z0 = 4 + (i % 2) * 1.5; const x = x0 + (i < 2 ? -1 : 1) * 4 * u, z = z0 + 5 * u; k.reset(); k.position.set(x, 0, z); k.rotation.y = (i < 2 ? -1 : 1) * .5; k.walk(t + i, 1, .6); k.setFace(i % 2 ? 'angry' : 'sad'); }); hc(c, 144);
      c.cam([{ t: 0, p: [4, 8, 26], l: [4, 7.5, 0], fov: 46 }, { t: c.I.dur, p: [4, 8, 24], l: [4, 7.5, 0], fov: 46 }], t); };
  },
  // ---------------- L19 ----------------
  bday_wide(c) {
    birthday(c); const p = leo(c, 144, 5, 0, -9, -.35); const m = add(c, MK.mom(), -2.2, 0, -3.4, face2(-2.2, -3.4, 5, -9), 1.1);
    const ks = kids(c, [[-12, 0, .5, 90], [-6, 2.5, 0, 91], [1.5, 3.5, -.3, 92], [-10, -1.0, .6, 93]]);
    return t => { p.reset(); p.idle(t, .3); p.blinkAt(t, 'smile'); m.reset(); m.idle(t); m.userData.armL.rotation.z = -.4; m.blinkAt(t, 'happy'); ks.forEach((k, i) => { k.reset(); k.cheer(t + i * .4); k.setFace('happy'); }); hc(c, 144);
      c.cam([{ t: 0, p: [3, 11, 30], l: [-1, 7, -7], fov: 46 }, { t: c.I.dur, p: [2, 10, 27], l: [-1.5, 7, -7], fov: 46 }], t); };
  },
  cake_close(c) {
    const B = birthday(c); const m = add(c, MK.mom(), -2.2, 0, -3.4, face2(-2.2, -3.4, 5, -9), 1.1);
    return t => { m.reset(); m.idle(t); m.blinkAt(t, 'happy'); hc(c, 144);
      c.cam([{ t: 0, p: [-4.5, 7.5, 6], l: [-7, 6.2, -6], fov: 40 }, { t: c.I.dur, p: [-4.8, 7.6, 4.5], l: [-7, 6.4, -6], fov: 40 }], t); c.fx.bloom.strength = .35; };
  },
  // ---------------- L20 ----------------
  mom_up(c) {
    birthday(c); const p = leo(c, 144, 5, 0, -9, -.35); const m = add(c, MK.mom(), -.2, 0, -2.6, face2(-.2, -2.6, 5, -9), 1.1);
    return t => { p.reset(); p.idle(t, .3); p.userData.head.rotation.x = .3; p.blinkAt(t, 'smile'); m.reset(); m.idle(t); const u = smooth(0, .4, t); m.userData.head.rotation.x = -.55 * u; m.blinkAt(t, t > .7 ? 'happy' : 'smile'); hc(c, 144);
      c.cam([{ t: 0, p: [4, 11, -7.5], l: [-.2, 5.2, -2.6], fov: 44 }, { t: c.I.dur, p: [3.6, 10.5, -7], l: [-.2, 5.3, -2.6], fov: 44 }], t); };
  },
  // ---------------- L21 ----------------
  everyone_wait(c) {
    birthday(c); const p = leo(c, 144, 5, 0, -9, -.35); const m = add(c, MK.mom(), -.2, 0, -2.6, face2(-.2, -2.6, 5, -9), 1.1);
    const ks = [[-4, 1.5, 90], [2, 3, 91], [5.5, 1.8, 92], [-1.5, 5, 93], [8.5, -1, 94]].map(([x, z, i]) => add(c, CAST.kid(i), x, 0, z, face2(x, z, 5, -9)));
    return t => { p.reset(); p.idle(t, .2); p.blinkAt(t, 'nervous'); m.reset(); m.userData.head.rotation.x = -.5; m.blinkAt(t, 'smile'); ks.forEach((k, i) => { k.reset(); k.idle(t + i, .3); k.userData.head.rotation.x = -.45; k.blinkAt(t + i * .7, 'smile'); }); hc(c, 144);
      c.cam([{ t: 0, p: [3.5, 23, -5], l: [1.5, 2, 3], fov: 52 }, { t: c.I.dur, p: [3.4, 22, -4.5], l: [1.5, 2, 3], fov: 50 }], t); };
  },
  // ---------------- L22 ----------------
  deep_breath(c) {
    birthday(c); const p = leo(c, 144, 5, 0, -9, -.35);
    return t => { p.reset(); const b = smooth(.1, .6, t); p.userData.torso.position.y = .12 * b; p.userData.armL.rotation.z = -.1 - .15 * b; p.userData.armR.rotation.z = .1 + .15 * b; p.setFace(t > .2 && t < .9 ? 'blink' : 'smile'); hc(c, 144);
      const hw = headWorld(p);
      c.cam([{ t: 0, p: [hw.x - 6.6, hw.y + 2.8, hw.z + 17], l: [hw.x, hw.y + 1.9, hw.z], fov: 36 }, { t: c.I.dur, p: [hw.x - 5.8, hw.y + 2.6, hw.z + 15], l: [hw.x, hw.y + 1.9, hw.z], fov: 36 }], t); };
  },
  // ---------------- L23 ----------------
  final_grow(c) {
    birthday(c); const p = leo(c, 144, 5, 0, -9, -.35); const m = add(c, MK.mom(), -.2, 0, -2.6, face2(-.2, -2.6, 5, -9), 1.1);
    const ks = [[-4, 1.5, 90], [2, 3, 91], [8.5, -1, 94]].map(([x, z, i]) => add(c, CAST.kid(i), x, 0, z, face2(x, z, 5, -9)));
    const tt = w(c, 'thank', 0, .3); const sp = sparkleFx(c, '#fff3a0', 60);
    return t => { const g = grownScale(144, [tt], t); p.scale.setScalar(g.s); p.reset(); p.idle(t); if (t < tt + .3) p.talk(t, 'happy', 8); else { p.setFace('happy'); p.cheer(t); }
      m.reset(); m.userData.head.rotation.x = -.5; if (t > tt) m.cheer(t); m.setFace('happy'); ks.forEach((k, i) => { k.reset(); if (t > tt) k.cheer(t + i * .3); else k.idle(t); k.userData.head.rotation.x = -.4; k.setFace(t > tt ? 'happy' : 'smile'); });
      const hw = headWorld(p); sp(t, tt, [hw.x, hw.y, hw.z], 7); hc(c, g.inch, g.n ? 1 : 0, g.last, t);
      c.cam([{ t: 0, p: [-.5, 6.5, 20], l: [3.5, 8.6, -6], fov: 48 }, { t: c.I.dur, p: [-.4, 6.4, 18.5], l: [3.5, 8.8, -6], fov: 48 }], t);
      popAt(c, '+1 inch', GREEN, [hw.x, hw.y + 2.8, hw.z], tt, t); };
  },
  // ---------------- L24 ----------------
  leo_ask(c) {
    birthday(c); const p = leo(c, 145, 5, 0, -9, -.35);
    return t => { p.reset(); p.idle(t, .3); p.blinkAt(t, 'smile'); hc(c, 145, 1);
      const hw = headWorld(p);
      c.cam([{ t: 0, p: [hw.x - 6.4, hw.y + 2.6, hw.z + 16], l: [hw.x, hw.y + 1.9, hw.z], fov: 36 }, { t: c.I.dur, p: [hw.x - 5.4, hw.y + 2.4, hw.z + 13.5], l: [hw.x, hw.y + 1.9, hw.z], fov: 36 }], t);
      c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};

// kitchen chair facing the table (Leo sits on the floor-height pose, scaled)
function S_chair(c, x, z) { const g = new THREE.Group(); const col = '#ffb74d'; const s = box(3, .3, 2.6, mat(col), .08); s.position.y = 2.05; g.add(s); const b = box(3, 3, .3, mat(col), .08); b.position.set(0, 3.5, 1.2); g.add(b); for (const [lx, lz] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]]) { const l = box(.22, 2, .22, mat('#90a4ae')); l.position.set(lx, 1, lz); g.add(l); } g.position.set(x, 0, z); c.scene.add(g); return g; }
function crosswalk(c, z) { for (let i = -3; i <= 3; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 5), mat('#ffffff', { rough: .8 })); s.rotation.x = -Math.PI / 2; s.position.set(i * 2.2, .08, z); s.receiveShadow = true; c.scene.add(s); } }

function noYum(c) { c.scene.children.forEach(m => { if (m.isMesh && Math.abs(m.position.x - 1.8) < .01 && Math.abs(m.position.z - .4) < .01) m.visible = false; }); }
