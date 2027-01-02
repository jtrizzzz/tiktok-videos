// In this town kit: warm golden-hour sets, softer cast, a rounder dog, reusable for every In this town episode.
import * as THREE from 'three';
import * as K from './kit2.js';
import { house as house1, lampPost } from '../web/kit.js';
const { box, cyl, sphere, mat, rng, smooth, clamp, lerp } = K;
export const shadowAll = g => { g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; };

// ---------- camera helpers ----------
// one slow eased move per shot: from p0/l0 to p1/l1 over the whole shot
export function move(c, t, p0, l0, p1, l1, fov = 40, fov1 = fov) { c.cam([{ t: 0, p: p0, l: l0, fov }, { t: c.I.dur, p: p1, l: l1, fov: fov1, e: 'ease' }], t, 0); }
// gentle fade from or to black at the shot edges (emotional beats)
export function dips(c, t, inD = 0, outD = 0) { let f = 0; if (inD) f = Math.max(f, 1 - smooth(0, inD, t)); if (outD) f = Math.max(f, smooth(c.I.dur - outD, c.I.dur, t)); c.fx.grade.fade.value = f; }
export function bubble(c, text, world, t0, t, size = 62) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.bubbles.push({ text, x: clamp(x, .12, .88), y: clamp(y, .14, .5), age: t - t0, size }); }
export function warmGrade(c, o = {}) { const g = c.fx.grade; g.warm.value = o.warm ?? .9; g.sat.value = o.sat ?? 1.12; g.contrast.value = o.contrast ?? 1.06; g.vig.value = o.vig ?? .3; c.fx.bloom.strength = o.bloom ?? .35; c.fx.bloom.threshold = .9; }

// ---------- cast ----------
export const TOWN = {
  kid: () => K.person({ soft: true, style: 'hoodie', top: '#e8553d', topDark: '#c23f2b', pants: '#2f3e66', hair: 'default', hairColor: '#3b2416', skin: K.SKIN.tan, shoes: '#5a4a44', sole: '#4a3c36', seed: .4 }),
  mom: () => K.person({ soft: true, style: 'cardigan', top: '#7e9bd8', inner: '#fff4e6', pants: '#4a3a5c', hair: 'bun', hairColor: '#3b2416', skin: K.SKIN.tan, lashes: true, shoes: '#6d4c41', sole: '#8a6a5a', seed: 1.3 }),
  oldman: () => K.person({ soft: true, style: 'cardigan', top: '#6f8f5a', inner: '#f3e9d2', pants: '#5d4a3a', hair: 'gray', hairColor: '#d8d8d8', skin: K.SKIN.light, glasses: true, shoes: '#3e2723', seed: 2.1 }),
  neighbor: () => K.person({ soft: true, top: '#f2b134', pants: '#3a4a5c', hair: 'curly', hairColor: '#1b1b1b', skin: K.SKIN.brown, shoes: '#ffffff', seed: 2.7 }),
  mailman: () => K.person({ soft: true, style: 'suit', top: '#3c5a8a', pants: '#2a3a5c', tie: '#c62828', hair: 'cap', capColor: '#2a3a5c', skin: K.SKIN.light, shoes: '#1b1b1b', seed: 3.1 }),
};

// ---------- the dog ----------
// rounded golden retriever; o.gray gives a gray muzzle, o.fur / o.dark set colors, o.poodle makes a white fluffy poodle
export function dog(o = {}) {
  const g = new THREE.Group(); const fur = mat(o.fur || '#e0a54e', { rough: .8 }), dk = mat(o.dark || '#b87a30', { rough: .8 }), cream = mat(o.cream || '#f6e2bf', { rough: .8 }), muz = mat(o.gray ? '#cfc9c0' : (o.cream || '#f6e2bf'), { rough: .85 });
  const body = new THREE.Group(); body.position.y = 1.9; g.add(body);
  const torso = box(1.7, 1.55, 3.1, fur, .62); body.add(torso); const belly = box(1.3, .5, 2.2, cream, .24); belly.position.set(0, -.6, .1); body.add(belly);
  const chest = sphere(.9, cream, 24); chest.scale.set(.9, 1, .6); chest.position.set(0, -.05, 1.35); body.add(chest);
  const head = new THREE.Group(); head.position.set(0, 1.05, 1.75); body.add(head);
  const skull = box(1.45, 1.35, 1.35, fur, .55); head.add(skull); const sn = box(.86, .66, .8, muz, .3); sn.position.set(0, -.28, .8); head.add(sn);
  const nose = sphere(.2, mat('#2b1a14', { rough: .25 }), 16); nose.scale.set(1.2, .85, .8); nose.position.set(0, -.05, 1.22); head.add(nose);
  const tongue = box(.32, .07, .5, mat('#ff7f9b', { rough: .4 }), .03); tongue.position.set(0, -.66, 1.0); tongue.rotation.x = .55; head.add(tongue); tongue.visible = !!o.tongue;
  const eyes = [], lids = [];
  for (const s of [-1, 1]) { const e = sphere(.15, mat('#1a1110', { rough: .15 }), 16); e.position.set(s * .34, .22, .64); head.add(e); eyes.push(e); const hl = sphere(.05, mat('#ffffff', { emissive: '#ffffff', ei: .6 }), 8); hl.position.set(s * .34 + .05, .28, .77); head.add(hl); eyes.push(hl);
    const lid = box(.38, .22, .12, fur, .06); lid.position.set(s * .34, .3, .68); head.add(lid); lids.push(lid);
    if (o.gray) { const gb = box(.34, .1, .08, mat('#d8d2c8', { rough: .9 }), .04); gb.position.set(s * .34, .47, .66); head.add(gb); }
    const ear = new THREE.Group(); ear.position.set(s * .72, .42, -.05); const eb = box(.34, 1.05, .72, dk, .16); eb.position.y = -.45; ear.add(eb); head.add(ear); head.userData['ear' + (s < 0 ? 'L' : 'R')] = ear; }
  if (o.poodle) { [[0, .85, 0, .6], [-.6, .35, -.1, .45], [.6, .35, -.1, .45]].forEach(([x, y, z, r]) => { const p = sphere(r, fur, 20); p.position.set(x, y, z); head.add(p); }); }
  const legs = []; for (const [x, z] of [[-.52, 1.05], [.52, 1.05], [-.52, -1.05], [.52, -1.05]]) { const l = new THREE.Group(); l.position.set(x, 1.45, z); const lb = box(.48, 1.3, .48, fur, .2); lb.position.y = -.62; l.add(lb); const pw = box(.56, .28, .64, cream, .13); pw.position.set(0, -1.25, .06); l.add(pw); g.add(l); legs.push(l); }
  const tail = new THREE.Group(); tail.position.set(0, 2.45, -1.5); const tb = box(.32, .32, 1.4, o.poodle ? fur : dk, .15); tb.position.set(0, .35, -.55); tb.rotation.x = .7; tail.add(tb); if (o.poodle) { const pm = sphere(.38, fur, 16); pm.position.set(0, .9, -1.05); tail.add(pm); } g.add(tail);
  const col = box(1.6, .3, .55, mat(o.collar || '#c62828', { rough: .4 }), .12); col.position.set(0, .55, 1.15); body.add(col); const tag = cyl(.17, .17, .06, mat('#ffd54f', { metal: .8, rough: .2 }), 18); tag.rotation.x = Math.PI / 2; tag.position.set(0, .28, 1.45); body.add(tag);
  g.userData = { body, head, legs, tail, lids, tongue };
  g.reset = () => { body.position.set(0, 1.9, 0); body.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); head.position.set(0, 1.05, 1.75); legs.forEach((l, i) => { l.rotation.set(0, 0, 0); l.position.y = 1.45; l.position.z = i < 2 ? 1.05 : -1.05; }); tail.rotation.set(0, 0, 0); tail.position.set(0, 2.45, -1.5); lids.forEach(l => { l.position.y = .3; l.scale.y = 1; }); tongue.visible = !!o.tongue; };
  // sit: rear drops, front legs straight, body tilts up
  g.sit = (k = 1) => { body.rotation.x = -.5 * k; body.position.y = 1.9 - .25 * k; body.position.z = -.35 * k; legs[2].rotation.x = -1.3 * k; legs[3].rotation.x = -1.3 * k; legs[2].position.y = legs[3].position.y = 1.45 - .85 * k; legs[2].position.z = legs[3].position.z = -1.05 + .35 * k; tail.position.y = 2.45 - 1.6 * k; tail.position.z = -1.5 + .5 * k; head.rotation.x = .35 * k; };
  // lie down flat, head on paws
  g.lie = (k = 1) => { body.position.y = 1.9 - 1.15 * k; legs.forEach((l, i) => { l.rotation.x = (i < 2 ? -1.45 : 1.45) * k; l.position.y = 1.45 - 1.0 * k; }); head.position.y = 1.05 - .55 * k; head.rotation.x = .25 * k; tail.position.y = 2.45 - 1.2 * k; tail.rotation.x = 1.0 * k; };
  g.wag = (t, a = 1) => { tail.rotation.y = Math.sin(t * 14) * .6 * a; };
  g.eyes = k => { lids.forEach(l => { l.position.y = .3 - .12 * k; l.scale.y = 1 + 1.2 * k; }); };   // 0 open, 1 closed
  g.walk = (t, sp = 1) => { legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 8 * sp + (i % 2) * Math.PI + (i > 1 ? 1.4 : 0)) * .55; }); body.position.y = 1.9 + Math.abs(Math.sin(t * 8 * sp)) * .06; head.rotation.x = Math.sin(t * 8 * sp) * .04; };
  g.breathe = (t, a = 1) => { body.scale.set(1 + Math.sin(t * 2.2) * .02 * a, 1 + Math.sin(t * 2.2) * .03 * a, 1); };
  g.earFlop = t => { head.userData.earL.rotation.z = -.15 - Math.sin(t * 3) * .08; head.userData.earR.rotation.z = .15 + Math.sin(t * 3) * .08; };
  return shadowAll(g);
}
// swaddled baby in a blanket; setCry(true/false)
export function baby() {
  const g = new THREE.Group(); const bl = sphere(1, mat('#a8d8ff', { rough: .9 }), 28); bl.scale.set(.75, .55, 1.15); g.add(bl);
  const head = sphere(.5, mat(K.SKIN.tan, { rough: .5 }), 28); head.position.set(0, .3, .95); g.add(head);
  const cap = sphere(.52, mat('#ffe08a', { rough: .9 }), 24, ); cap.scale.set(1, .7, 1); cap.position.set(0, .52, .88); g.add(cap);
  const faceTex = K.canvasTex(256, 256, () => { }); const face = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshStandardMaterial({ map: faceTex, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 })); face.position.set(0, .26, 1.43); face.rotation.x = -.2; g.add(face);
  let last = null; g.setCry = cry => { if (last === cry) return; last = cry; const cv = faceTex.userData.canvas, x = cv.getContext('2d'); x.clearRect(0, 0, 256, 256); x.strokeStyle = '#2a1c1c'; x.lineWidth = 10; x.lineCap = 'round';
    if (cry) { x.beginPath(); x.moveTo(70, 100); x.lineTo(110, 112); x.moveTo(186, 100); x.lineTo(146, 112); x.stroke(); x.fillStyle = '#6a2030'; x.beginPath(); x.ellipse(128, 175, 30, 36, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(120,200,255,.95)'; for (const cx of [86, 170]) { x.beginPath(); x.ellipse(cx, 140, 8, 16, 0, 0, 7); x.fill(); } }
    else { x.beginPath(); x.arc(90, 108, 18, .1 * Math.PI, .9 * Math.PI); x.stroke(); x.beginPath(); x.arc(166, 108, 18, .1 * Math.PI, .9 * Math.PI); x.stroke(); x.beginPath(); x.arc(128, 150, 24, .2 * Math.PI, .8 * Math.PI); x.stroke(); x.fillStyle = 'rgba(255,120,140,.35)'; x.beginPath(); x.ellipse(70, 150, 18, 10, 0, 0, 7); x.ellipse(186, 150, 18, 10, 0, 0, 7); x.fill(); }
    faceTex.needsUpdate = true; };
  g.setCry(true); return shadowAll(g);
}

// ---------- props ----------
export function pine(h = 14, col = '#2f6b45', r = Math.random) { const g = new THREE.Group(); const tr = cyl(.45, .6, h * .25, mat('#5b3a26', { rough: .9 }), 10); tr.position.y = h * .12; g.add(tr);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (.32 - i * .06), h * .36, 10), mat(col, { rough: .85 })); c.position.y = h * (.32 + i * .17); c.rotation.y = r() * 3; g.add(c); } return shadowAll(g); }
export function snowPine(h = 14, r = Math.random) { const g = pine(h, '#2f5f48', r); g.children.slice(1).forEach((c, i) => { const s = new THREE.Mesh(new THREE.ConeGeometry(c.geometry.parameters.radius * .72, c.geometry.parameters.height * .42, 10), mat('#f4f6ff', { rough: .7 })); s.position.set(0, c.position.y + c.geometry.parameters.height * .3, 0); g.add(s); }); return shadowAll(g); }
export function moveBox(w = 1.6, h = 1.2, d = 1.4) { const g = new THREE.Group(); const b = box(w, h, d, mat('#c89a64', { rough: .85 }), .06); b.position.y = h / 2; g.add(b); const tp = box(w * 1.01, .06, .34, mat('#e8d6a8', { rough: .5 })); tp.position.y = h + .01; g.add(tp); return shadowAll(g); }
export function lamp(on = true) { const g = new THREE.Group(); const p = cyl(.08, .08, 4.6, mat('#3a3a3a', { metal: .5, rough: .4 }), 10); p.position.y = 2.3; g.add(p); const b = cyl(.8, .8, .12, mat('#3a3a3a'), 16); b.position.y = .06; g.add(b);
  const sh = cyl(.55, .9, 1.0, mat('#fff1d6', { emissive: '#ffcf8a', ei: on ? 1.2 : 0, rough: .8 }), 20, ); sh.position.y = 4.9; g.add(sh); if (on) { const l = new THREE.PointLight('#ffc98a', 26, 18, 1.5); l.position.y = 4.6; g.add(l); } return shadowAll(g); }

// ---------- sets ----------
function houseSun(o, r) { const h = house1({ ...o, chimney: r() > .4 }); h.userData.windows.forEach(w => { w.material.emissiveIntensity = o.lit ? 1.1 : .25; w.material.color.set(o.lit ? '#ffcf8a' : '#ffd9b0'); }); h.userData.porchLight.material.emissiveIntensity = o.lit ? 2 : .6; return h; }
const WARM = ['#f4d8b8', '#e8c3a0', '#d7e3c8', '#f1cfc4', '#e9dcc0', '#cfdde6', '#f3e2b3'];
const ROOF = ['#8a4a3a', '#5a4a6a', '#6a5040', '#4a5a6a', '#7a3a3a'];
// suburban street at golden hour: houses both sides with porches, pine trees, lamp posts, sidewalks
export function sunsetStreet(c, o = {}) {
  const { scene } = c, r = rng(o.seed ?? 21); const L = K.sunsetLook(scene, { focus: [0, 0, 0], shadow: 70, az: o.az ?? -1.1, elev: o.elev ?? 26, snow: o.snow, near: 160, far: 800, top: o.snow ? '#4a4a9e' : undefined, mid: o.snow ? '#e58aa8' : undefined, bot: o.snow ? '#ffc9b8' : undefined });
  scene.add(K.mountains(14, 460, o.snow ? ['#b8b6d8', '#aeb0d4', '#c4c0e0'] : ['#8a7aa8', '#7a6e9a', '#9a88b0']));
  scene.add(K.ground(1600, o.snow ? '#eef0fa' : '#7fae4e'));
  const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 600), mat('#4a4650', { rough: .9 })); road.rotation.x = -Math.PI / 2; road.position.y = .04; road.receiveShadow = true; scene.add(road);
  for (let z = -300; z < 300; z += 10) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.35, 4.5), mat('#f2c14e')); l.rotation.x = -Math.PI / 2; l.position.set(0, .06, z); scene.add(l); }
  for (const s of [-1, 1]) { const sw = box(5, .35, 600, mat(o.snow ? '#e4e6f2' : '#d9d0c4', { rough: .9 }), .05); sw.position.set(s * 9.5, .17, 0); scene.add(sw); }
  const houses = [];
  for (const s of [-1, 1]) for (let i = -7; i <= 7; i++) { const z = i * 24;
    const h = houseSun({ color: WARM[(r() * WARM.length) | 0], roof: o.snow ? '#eef0fa' : ROOF[(r() * ROOF.length) | 0], door: ['#8a2e2e', '#2e4a6a', '#3a5a3a'][(r() * 3) | 0], w: 13 + r() * 2, h: 7 + r() * 1.5, second: r() > .4, trim: '#fff8ee', lit: o.lit }, r);
    h.position.set(s * 24, 0, z); h.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(shadowAll(h)); houses.push(h);
    const p = o.snow ? snowPine(12 + r() * 6, r) : pine(12 + r() * 6, ['#2f6b45', '#2a5e3e', '#3a7a4e'][(r() * 3) | 0], r); p.position.set(s * (36 + r() * 6), 0, z + 8); scene.add(p);
    if (r() > .5) { const lp = lampPost(); lp.position.set(s * 12.5, 0, z + 12); scene.add(lp); }
    const walk = box(2.6, .2, 6, mat(o.snow ? '#e4e6f2' : '#d9d0c4', { rough: .9 })); walk.position.set(s * 14.5, .1, z); scene.add(walk);
  }
  if (!o.snow) scene.add(K.grass({ cx: 0, cz: 0, r: 60, n: 40000, exclude: (x, z) => Math.abs(x) < 12.2 || (Math.abs(x) > 13 && Math.abs(x) < 16 && Math.abs(((z % 24) + 36) % 24 - 12) > 9) || (Math.abs(x) > 16 && Math.abs(x) < 32 && Math.abs(((z + 12) % 24 + 24) % 24 - 12) < 8) }));
  return { L, houses };
}
// little house by the lake: porch with steps, a wooden dock into calm water, pine forest on the far shore
export function lakeHouse(c, o = {}) {
  const { scene } = c, r = rng(33), snow = !!o.snow; const L = K.sunsetLook(scene, { focus: [0, 0, 0], shadow: 45, az: o.az ?? .9, elev: o.elev ?? 22, top: snow ? '#3e4a96' : undefined, mid: snow ? '#d87aa0' : undefined, bot: snow ? '#ffc6b0' : undefined, fog: snow ? '#d9b8d0' : undefined, stars: o.stars });
  scene.add(K.ground(1600, snow ? '#f0f2fb' : '#86b053'));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), new THREE.MeshStandardMaterial({ color: snow ? '#8aa0d8' : '#5a7fc0', roughness: .08, metalness: .6, envMapIntensity: 1.2 })); water.rotation.x = -Math.PI / 2; water.position.set(0, .12, -270); scene.add(water);
  const shore = box(900, .6, 6, mat(snow ? '#e8eaf6' : '#c9b48a', { rough: .95 })); shore.position.set(0, .1, -20); scene.add(shore);
  const hs = new THREE.Group(); const wm = mat(o.color || '#e9c9a4', { rough: .8, map: K.sidingTex(o.color || '#e9c9a4') }); const wall = box(16, 9, 12, wm); wall.position.y = 5.2; hs.add(wall);
  const sh = new THREE.Shape(); sh.moveTo(-9, 0); sh.lineTo(9, 0); sh.lineTo(0, 5.5); sh.lineTo(-9, 0); const rg = new THREE.ExtrudeGeometry(sh, { depth: 13.6, bevelEnabled: false }); rg.translate(0, 0, -6.8);
  const roof = new THREE.Mesh(rg, mat(snow ? '#f3f5ff' : '#7a4038', { rough: .8 })); roof.position.y = 9.7; hs.add(roof);
  const porch = box(16, .7, 5, mat('#a8774e', { rough: .8, map: K.plankTex('#a8774e') })); porch.position.set(0, .35 + .4, 8.5); hs.add(porch);
  const steps = []; for (let i = 0; i < 3; i++) { const top = .82 - i * .27; const st = box(4.4, top, 1.0, mat('#9a6a44', { rough: .85 }), .04); st.position.set(0, top / 2, 11.5 + i); hs.add(st); steps.push(st); }
  for (const x of [-7.6, -2.6, 2.6, 7.6]) { const p = box(.4, 5.8, .4, mat('#fff8ee', { rough: .6 })); p.position.set(x, 3.6, 10.7); hs.add(p); } const pr = box(16.6, .5, 5.6, mat(snow ? '#f3f5ff' : '#7a4038', { rough: .8 })); pr.position.set(0, 6.6, 8.6); hs.add(pr);
  const door = box(3.2, 6, .3, mat('#8a2e2e', { rough: .45 }), .1); door.position.set(0, 4.0, 6.1); hs.add(door);
  for (const x of [-5, 5]) { const f = box(3.4, 3, .3, mat('#fff8ee')); f.position.set(x, 5, 6.1); hs.add(f); const gl = box(2.8, 2.4, .2, mat('#ffcf8a', { emissive: '#ffb860', ei: o.lit ? 1.3 : .35 })); gl.position.set(x, 5, 6.22); hs.add(gl); }
  const pl = new THREE.PointLight('#ffc27a', o.lit ? 50 : 20, 30, 1.4); pl.position.set(0, 6, 9.5); hs.add(pl);
  hs.position.set(o.hx ?? -14, 0, o.hz ?? 14); hs.rotation.y = o.hry ?? .5; scene.add(shadowAll(hs));
  const dock = new THREE.Group(); const dm = mat('#9a6a44', { rough: .85, map: K.plankTex('#9a6a44') }); const deck = box(4.2, .35, 26, dm, .04); deck.position.set(0, 1.2, -13); dock.add(deck);
  for (let i = 0; i < 6; i++) for (const sx of [-1.9, 1.9]) { const p = cyl(.22, .22, 3.6, mat('#6b4a30', { rough: .9 }), 10); p.position.set(sx, .2, -1 - i * 4.8); dock.add(p); }
  dock.position.set(o.dx ?? 6, 0, -16); scene.add(shadowAll(dock)); if (snow) { const sd = box(4.2, .12, 26, mat('#f6f7ff', { rough: .7 })); sd.position.set(0, 1.44, -13); dock.add(sd); }
  for (let i = 0; i < 70; i++) { const x = -380 + i * 11 + r() * 6, z = -300 - r() * 60; const p = snow ? snowPine(18 + r() * 14, r) : pine(18 + r() * 14, ['#2a5a3e', '#34684a'][(r() * 2) | 0], r); p.position.set(x, 0, z); scene.add(p); }
  for (const [x, z] of [[-34, 0], [-38, 22], [16, 30], [28, 12], [-30, 40]]) { const p = snow ? snowPine(15 + r() * 6, r) : pine(15 + r() * 6, '#2f6b45', r); p.position.set(x, 0, z); scene.add(p); }
  if (!snow) scene.add(K.grass({ cx: 0, cz: 20, r: 44, n: 36000, exclude: (x, z) => z < -17 || (Math.abs(x - (o.dx ?? 6)) < 2.6 && z < -14) }));
  return { L, house: hs, dock, steps, water };
}
// cozy room shell with warm wallpaper, window and baseboards; o.night shows a blue window
export function room(c, o = {}) {
  const { scene } = c; scene.background = new THREE.Color('#2a1c22'); const W = o.w || 30, D = o.d || 24, H = o.h || 13;
  const wallTex = K.canvasTex(512, 512, (x, w, h) => { x.fillStyle = o.wall || '#e8c9a8'; x.fillRect(0, 0, w, h); x.fillStyle = o.stripe || 'rgba(255,255,255,.18)'; for (let i = 0; i < 8; i++) x.fillRect(i * 64 + 20, 0, 18, h); });
  const sh = K.shell({ w: W, d: D, h: H, wall: o.wall || '#e8c9a8', floor: '#8a5a3a', floorMap: K.plankTex(o.floor || '#9a6440'), window: o.window || [-6, 7.5, 6, 4.6], winTop: o.night ? '#1c2452' : '#ff9d6e', winBot: o.night ? '#5a5aa8' : '#ffd6a0' }); scene.add(sh);
  sh.children.forEach(m => { if (m.isMesh && m.geometry?.parameters?.height === H) { m.material = m.material.clone(); m.material.map = wallTex; m.material.color.set('#ffffff'); } });
  const ext = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), mat('#7a4a2e', { rough: .8, map: K.plankTex(o.floor || '#9a6440') })); ext.rotation.x = -Math.PI / 2; ext.position.y = -.02; ext.receiveShadow = true; scene.add(ext);
  const ceil = box(W, .4, D, mat('#f4e6d4', { rough: .9 })); ceil.position.set(0, H + .2, 0); ceil.castShadow = false; scene.add(ceil);
  const L = K.cozyLook(scene, { focus: o.focus || [0, 2, 0], kx: o.kx ?? -8, ky: 10, kz: o.kz ?? 16, key: o.key ?? 2.2, lamp: o.lamp ?? 50, lampPos: o.lampPos, shadow: 20, hemi: o.hemi ?? .6 });
  const rug = new THREE.Mesh(new THREE.CircleGeometry(o.rugR || 5.5, 48), mat(o.rug || '#b5523f', { rough: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(...(o.rugPos || [0, .03, 2])); rug.receiveShadow = true; scene.add(rug);
  const ring = new THREE.Mesh(new THREE.RingGeometry((o.rugR || 5.5) - .6, (o.rugR || 5.5) - .35, 48), mat('#f2d6a0', { rough: 1 })); ring.rotation.x = -Math.PI / 2; ring.position.set(rug.position.x, .04, rug.position.z); scene.add(ring);
  return { L, W, D, H };
}
export function fireplace(c, pos = [0, 0, -11.4]) {
  const g = new THREE.Group(); const br = K.canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#8a4030'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9b8a0'; x.lineWidth = 4; for (let y = 0; y < h; y += 32) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); for (let xx = (y / 32) % 2 ? 0 : 32; xx < w; xx += 64) { x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + 32); x.stroke(); } } });
  const bm = new THREE.MeshStandardMaterial({ map: br, roughness: .9 }); const l = box(2.4, 7, 2, bm); l.position.set(-3.6, 3.5, 0); g.add(l); const rt = box(2.4, 7, 2, bm); rt.position.set(3.6, 3.5, 0); g.add(rt); const top = box(9.6, 1.6, 2, bm); top.position.set(0, 6.2, 0); g.add(top);
  const mantel = box(10.6, .45, 2.6, mat('#6b4a30', { rough: .7 }), .06); mantel.position.set(0, 7.2, .2); g.add(mantel); const chim = box(7, 6, 1.6, bm); chim.position.set(0, 10.4, -.2); g.add(chim);
  const back = box(5, 5.4, .3, mat('#1c1210', { rough: 1 })); back.position.set(0, 2.7, -.8); g.add(back); const hearth = box(10.6, .35, 3.4, mat('#6a5a52', { rough: .9 })); hearth.position.set(0, .17, .8); g.add(hearth);
  for (const [x, rz] of [[-.6, .3], [.6, -.3], [0, 0]]) { const lg = cyl(.28, .28, 3, mat('#5a3a24', { rough: .9 }), 12); lg.rotation.z = Math.PI / 2; lg.rotation.y = rz; lg.position.set(x * .3, .6, -.1); g.add(lg); }
  const flames = []; const fc = ['#ffdf6e', '#ffa53a', '#ff6a2a'];
  for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.42 - (i % 3) * .08, 2.0 - (i % 3) * .4, 12), new THREE.MeshBasicMaterial({ color: fc[i % 3], transparent: true, opacity: .92, toneMapped: false })); f.position.set((i - 3) * .32, 1.6 - (i % 3) * .15, .05 + (i % 2) * .2); g.add(f); flames.push(f); }
  const fl = new THREE.PointLight('#ff9a4a', 90, 26, 1.3); fl.position.set(0, 2.4, 2.2); g.add(fl);
  const frames = [['#ffd6a0', -3.2], ['#a8d0ff', 0], ['#ffc0cc', 3.2]].map(([col, x]) => { const f = box(1.6, 2, .2, mat('#5a3a24')); f.position.set(x, 8.6, .35); g.add(f); const pic = box(1.2, 1.6, .22, mat(col, { emissive: col, ei: .15 })); pic.position.set(x, 8.6, .38); g.add(pic); return f; });
  g.position.set(...pos); c.scene.add(shadowAll(g)); flames.forEach(f => { f.castShadow = false; });
  return { g, tick(t) { flames.forEach((f, i) => { const k = 1 + Math.sin(t * (9 + i) + i * 2) * .18 + Math.sin(t * 17 + i) * .08; f.scale.set(1 + Math.sin(t * 7 + i) * .1, k, 1); }); fl.intensity = 90 * (1 + Math.sin(t * 11) * .08 + Math.sin(t * 23) * .05); } };
}
export function sofa(col = '#6a7fa8') { const g = new THREE.Group(); const m = mat(col, { rough: .85 }); const base = box(9, 1.8, 3.6, m, .4); base.position.y = 1.2; g.add(base); const back = box(9, 3, 1.1, m, .45); back.position.set(0, 2.8, -1.3); g.add(back);
  for (const x of [-4.4, 4.4]) { const a = box(1.1, 2.6, 3.6, m, .45); a.position.set(x, 1.9, 0); g.add(a); } for (const x of [-2, 2]) { const cu = box(3.8, .7, 2.8, mat(col, { rough: .9 }), .3); cu.position.set(x, 2.35, .25); g.add(cu); }
  const pil = box(1.6, 1.4, .5, mat('#f2c96a', { rough: .9 }), .3); pil.position.set(-3, 3.2, -.55); pil.rotation.z = .2; g.add(pil); return shadowAll(g); }
export function crib() { const g = new THREE.Group(); const wm = mat('#eadcc8', { rough: .6 }); const base = box(5.6, .4, 3.2, wm, .05); base.position.y = 2.2; g.add(base); const mat2 = box(5.2, .5, 2.9, mat('#cfe6ff', { rough: .9 }), .2); mat2.position.y = 2.6; g.add(mat2);
  for (const sx of [-2.8, 2.8]) { const e = box(.25, 4.6, 3.2, wm, .06); e.position.set(sx, 2.3, 0); g.add(e); } for (const sz of [-1.5, 1.5]) { const rail = box(5.6, .22, .2, wm, .06); rail.position.set(0, 4.3, sz); g.add(rail);
    for (let i = 0; i < 11; i++) { const s = cyl(.07, .07, 1.9, wm, 8); s.position.set(-2.5 + i * .5, 3.35, sz); g.add(s); } }
  const mob = new THREE.Group(); const arm = cyl(.05, .05, 3.5, mat('#ffffff'), 8); arm.position.set(2.4, 6.0, 0); mob.add(arm); const bar = cyl(.04, .04, 2.4, mat('#ffffff'), 8); bar.rotation.z = Math.PI / 2; bar.position.set(1.4, 7.7, 0); mob.add(bar);
  const toys = [['#ffd54f', 0], ['#ff8a80', 1], ['#80d8ff', 2]].map(([col, i]) => { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.32, 0), mat(col, { rough: .5 })); s.position.set(.3 + i * .9, 6.6, 0); mob.add(s); return s; }); g.add(mob); g.userData.mob = mob;
  return shadowAll(g); }
