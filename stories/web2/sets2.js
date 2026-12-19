// Reusable bright sets + cast for v2 episodes.
import * as THREE from 'three';
import * as K from './kit2.js';
import { house as house1, bed as bed1, car as car1 } from '../web/kit.js';
const { box, cyl, sphere, mat, rng, person, SKIN, canvasTex } = K;

// ---------- cast ----------
export const CAST = {
  theo: () => person({ style: 'hoodie', top: '#3cb371', topDark: '#2e9a5e', pants: '#3a5a9c', hair: 'spiky', hairColor: '#8a4b22', skin: SKIN.light, shoes: '#ffffff', seed: 0 }),
  mom: () => person({ style: 'cardigan', top: '#f48fb1', inner: '#ffffff', pants: '#5d4e8c', hair: 'bun', hairColor: '#5b3a1e', skin: SKIN.light, lashes: true, shoes: '#c2185b', seed: 1.1 }),
  teacher: () => person({ style: 'suit', top: '#8d6e63', pants: '#4e342e', hair: 'gray', hairColor: '#c9c9c9', skin: SKIN.tan, glasses: true, tie: '#1e88e5', shoes: '#3e2723', seed: 2.2 }),
  maya: () => person({ top: '#9b59ff', pants: '#2d2d6e', hair: 'broom', hairColor: '#e8c15a', skin: SKIN.brown, lashes: true, shoes: '#ff6fb5', seed: .7 }),
  chef: () => person({ style: 'chef', top: '#ffffff', pants: '#333333', hair: 'chef', skin: SKIN.tan, shoes: '#222', seed: 1.7 }),
  reporter: () => person({ style: 'suit', top: '#1f3a93', pants: '#1f2a5a', hair: 'default', hairColor: '#2b1a10', skin: SKIN.light, tie: '#e53935', shoes: '#111', seed: 2.9 }),
  camguy: () => person({ top: '#455a64', pants: '#263238', hair: 'cap', capColor: '#212121', skin: SKIN.dark, shoes: '#111', seed: 3.3 }),
  kid: (i) => { const r = rng(100 + i); const tops = ['#ff7043', '#29b6f6', '#ffca28', '#ab47bc', '#26a69a', '#ef5350', '#8d6e63', '#66bb6a', '#ec407a', '#5c6bc0']; const hairs = ['default', 'curly', 'ponytail', 'cap', 'spiky', 'bun']; const skins = Object.values(SKIN); const hc = ['#2b1a10', '#5b3a1e', '#d9a441', '#111', '#8a4b22'];
    return person({ top: tops[i % tops.length], pants: ['#3a5a9c', '#2d2d2d', '#6d4c41', '#1e88e5'][(r() * 4) | 0], hair: hairs[(r() * hairs.length) | 0], hairColor: hc[(r() * hc.length) | 0], capColor: tops[(i + 3) % tops.length], skin: skins[(r() * skins.length) | 0], lashes: r() > .5, bowColor: '#fff176', shoes: ['#ffffff', '#222', '#e53935'][(r() * 3) | 0], seed: r() * 3, style: r() > .6 ? 'hoodie' : undefined, topDark: '#00000033' }); },
};

// wrist screen on a person's left arm; returns {set(value, color)}
export function wristBand(p) {
  const band = box(1.0, .42, 1.0, mat('#1b1b22', { rough: .3 }), .1); band.position.set(0, -1.28, 0); p.userData.armL.add(band);
  const tex = canvasTex(512, 256, () => { });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.9, .36), new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: .75 }));
  scr.position.set(0, -1.28, .51); p.userData.armL.add(scr);
  let last = null;
  return { band, scr, set(v, color = '#6dff7a') { const key = v + color; if (key === last) return; last = key; const c = tex.userData.canvas, x = c.getContext('2d'); x.fillStyle = '#071210'; x.fillRect(0, 0, 512, 256); x.fillStyle = color; x.shadowColor = color; x.shadowBlur = 24; x.font = '700 150px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; const s = (v < 0 ? '-' : '') + '$' + Math.abs(v).toLocaleString('en-US'); let sz = 150; while (x.measureText(s).width > 480) { sz -= 8; x.font = `700 ${sz}px Fredoka`; } x.fillText(s, 256, 136); tex.needsUpdate = true; } };
}

// ---------- outdoor helpers ----------
function brightHouse(o, r) {
  const h = house1({ ...o, chimney: r() > .4 });
  h.userData.windows.forEach(w => { w.material.emissiveIntensity = 0; w.material.color.set('#a9dcff'); w.material.roughness = .1; w.material.metalness = .1; });
  h.userData.porchLight.visible = false; return h;
}
const PAST = ['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff', '#fdffb6', '#bdb2ff', '#ffadad', '#a0c4ff'];
const ROOFS = ['#ef476f', '#118ab2', '#06d6a0', '#8338ec', '#ff8500', '#3a86ff'];

export function town(c) {
  const { scene } = c, r = rng(12), g = new THREE.Group(); scene.add(g);
  scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 18 }));
  g.add(K.mountains(16, 420));
  const L = K.dayLook(scene, { focus: [0, 0, 0], shadow: 120, near: 250, far: 900 });
  g.add(K.ground(1400, '#6cc644'));
  const road = new THREE.Mesh(new THREE.PlaneGeometry(16, 600), mat('#5a6170', { rough: .9 })); road.rotation.x = -Math.PI / 2; road.position.y = .04; road.receiveShadow = true; g.add(road);
  const cross = road.clone(); cross.rotation.z = Math.PI / 2; cross.position.set(0, .05, -60); g.add(cross);
  for (let z = -300; z < 300; z += 9) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.4, 4.5), mat('#ffe066')); l.rotation.x = -Math.PI / 2; l.position.set(0, .07, z); g.add(l); }
  for (const s of [-1, 1]) { const sw = box(5, .35, 600, mat('#e9e4da', { rough: .9 })); sw.position.set(s * 10.5, .17, 0); g.add(sw); }
  for (const s of [-1, 1]) for (let i = -8; i <= 8; i++) {
    const z = i * 26; if (Math.abs(z + 60) < 14) continue;
    const h = brightHouse({ color: PAST[(r() * PAST.length) | 0], roof: ROOFS[(r() * ROOFS.length) | 0], door: ROOFS[(r() * ROOFS.length) | 0], w: 13 + r() * 3, h: 7 + r() * 2, second: r() > .5, trim: '#ffffff' }, r);
    h.position.set(s * 28, 0, z); h.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(h);
    const p = r() > .5 ? K.palm(11 + r() * 4, r) : K.roundTree(.9 + r() * .3, ['#6cc644', '#4caf50', '#8bc34a'][(r() * 3) | 0], r); p.position.set(s * 15.5, 0, z + 12); g.add(p);
    if (r() > .5) { const b = K.bush(1, '#43a047'); b.position.set(s * 19, 0, z - 6); g.add(b); }
    if (r() > .6) { const cr = car1(['#ff595e', '#1982c4', '#ffca3a', '#8ac926', '#ffffff', '#6a4c93'][(r() * 6) | 0]); cr.scale.setScalar(.85); cr.position.set(s * 5.5, 0, z + (r() - .5) * 10); g.add(cr); }
  }
  g.add(K.grass({ cx: 0, cz: 0, r: 60, n: 48000, exclude: (x, z) => Math.abs(x) < 13 || (Math.abs(x) > 19 && Math.abs(x) < 37) || Math.abs(z + 60) < 9 }));
  // town hall landmark
  const hall = new THREE.Group(); const hb = box(30, 14, 20, mat('#fff8e7')); hb.position.y = 7; hall.add(hb);
  for (let i = 0; i < 6; i++) { const col = cyl(.8, .8, 12, mat('#ffffff'), 16); col.position.set(-12.5 + i * 5, 6, 10.5); hall.add(col); }
  const dome = sphere(6, mat('#ffd54f', { metal: .5, rough: .3 }), 24); dome.position.y = 16; dome.scale.y = .8; hall.add(dome);
  hall.position.set(0, 0, -95); g.add(hall);
  return { g, L };
}

// o.night: dark blue night window, warm lamp light
export function bedroom(c, o = {}) {
  const { scene } = c, night = !!o.night; scene.background = new THREE.Color(night ? '#1a2350' : '#bfe9ff');
  const sh = K.shell({ w: 26, d: 22, h: 13, wall: '#9fd8f2', floor: '#e0b07a', floorMap: K.plankTex('#e0b07a'), window: night ? [6, 8.6, 7, 4] : [-5, 7, 8, 5.5], ...(night ? { winTop: '#0b1238', winBot: '#2c3f80' } : {}) }); scene.add(sh);
  const L = K.interiorLook(scene, night ? { focus: [2, 0, -3], kx: -14, kz: -30, key: 1.1, hemi: .6, keyColor: '#ffd9a8', sky: '#aab4e8', gnd: '#8a6a50' } : { focus: [2, 0, -3], kx: -14, kz: -30, key: 2.2, hemi: 1.0 });
  if (night) { const pl = new THREE.PointLight('#ffc070', 55, 30, 1.4); pl.position.set(1.2, 6.5, -7.5); scene.add(pl); L.lamp = pl; }
  const b = bed1('#ff8a65'); b.position.set(6, 0, -5); scene.add(b);
  const ns = box(3, 3, 3, mat('#ffffff'), .15); ns.position.set(1.2, 1.5, -9); scene.add(ns);
  const lamp = cyl(.9, 1.2, 1.4, mat('#ffe082', { emissive: '#ffd54f', ei: .4 }), 20); lamp.position.set(1.2, 4.3, -9); scene.add(lamp);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(5, 40), mat('#ffd54f', { rough: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-3, .03, 2); rug.receiveShadow = true; scene.add(rug);
  const shelf = box(8, .4, 2, mat('#ffffff')); shelf.position.set(-11.5 + 4.2, 8.5, -10); scene.add(shelf);
  const toys = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28']; toys.forEach((cc, i) => { const t = box(1, 1.2, 1, mat(cc), .2); t.position.set(-10.6 + i * 1.8, 9.3, -10); scene.add(t); });
  const poster = K.sign('GO BIG', 4, 2.4, { bg: '#7c4dff', size: 120 }); poster.position.set(night ? -5 : 9, 8.5, -10.7); scene.add(poster);
  return { L, bed: b };
}

export function kitchen(c) {
  const { scene } = c; scene.background = new THREE.Color('#fff3d6');
  const sh = K.shell({ w: 30, d: 24, h: 13, wall: '#fff0c2', floor: '#ffffff', floorMap: K.tileTex('#ffffff', '#ffd6e0'), window: [-2, 8.2, 7, 4.2] }); scene.add(sh);
  const L = K.interiorLook(scene, { focus: [0, 0, -2], kx: -10, kz: 30, key: 1.9, hemi: 1.0 });
  const cab = mat('#4fc3f7', { rough: .5 }), top = mat('#fafafa', { rough: .3 });
  const counter = box(22, 4, 3.2, cab, .1); counter.position.set(-2, 2, -10.2); scene.add(counter);
  const ctop = box(22.4, .4, 3.6, top, .05); ctop.position.set(-2, 4.2, -10.1); scene.add(ctop);
  for (const x of [-11, -6, 4, 9]) { const up = box(4.6, 3.2, 1.6, cab, .1); up.position.set(x, 10.2, -11); scene.add(up); }
  const fridge = box(4.4, 10, 3.6, mat('#eceff1', { rough: .25, metal: .2 }), .3); fridge.position.set(12, 5, -9.8); scene.add(fridge);
  const hd = box(.25, 3, .3, mat('#90a4ae', { metal: .7, rough: .3 })); hd.position.set(10.4, 7, -7.9); scene.add(hd);
  const stove = box(4, .2, 3, mat('#263238')); stove.position.set(-8, 4.45, -10.1); scene.add(stove);
  const pot = cyl(1, 1, 1.2, mat('#ef5350', { rough: .3 }), 20); pot.position.set(-8, 5.2, -10); scene.add(pot);
  const table = new THREE.Group(); const tt = cyl(4, 4, .4, mat('#ffffff', { rough: .4 }), 32); tt.position.y = 3.5; table.add(tt); const leg = cyl(.5, .9, 3.4, mat('#90a4ae'), 12); leg.position.y = 1.7; table.add(leg); table.position.set(0, 0, 1); scene.add(table);
  const bowl = sphere(1.1, mat('#ffffff'), 18); bowl.scale.y = .45; bowl.position.set(-1, 3.9, 1); scene.add(bowl);
  ['#ff5252', '#ffeb3b', '#ff9800'].forEach((cc, i) => { const f = sphere(.42, mat(cc, { rough: .4 }), 12); f.position.set(-1.4 + i * .45, 4.25, 1 + (i % 2) * .3); scene.add(f); });
  const cereal = box(1.4, 2, .6, mat('#ffffff', { map: K.signTex('YUM', { bg: '#ff7043', size: 170, w: 256, h: 256 }) }), .05); cereal.position.set(1.8, 4.7, .4); scene.add(cereal);
  return { L, table };
}

export function bathSink(c) {
  const { scene } = c; scene.background = new THREE.Color('#e0f7fa');
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), mat('#ffffff', { map: K.tileTex('#b2ebf2', '#e0f7fa', 10), rough: .3 })); wall.position.set(0, 8, -3); wall.receiveShadow = true; scene.add(wall);
  const L = K.interiorLook(scene, { focus: [0, 4, 0], kx: 12, kz: 20, key: 2, hemi: 1.0, shadow: 10 });
  const vanity = box(12, 5, 4, mat('#ffffff', { rough: .4 }), .2); vanity.position.set(0, 2.5, -1); scene.add(vanity);
  const basin = cyl(2.2, 1.8, .6, mat('#f5f5f5', { rough: .15 }), 28); basin.position.set(0, 5.1, -.6); scene.add(basin);
  const tap = cyl(.18, .18, 1.4, mat('#cfd8dc', { metal: .9, rough: .2 }), 10); tap.position.set(0, 5.9, -2.3); scene.add(tap);
  const spout = box(.3, .3, 1.1, mat('#cfd8dc', { metal: .9, rough: .2 })); spout.position.set(0, 6.5, -1.8); scene.add(spout);
  const mirror = box(8, 6, .2, mat('#cfe8f0', { metal: .9, rough: .05, env: 1.3 }), .3); mirror.position.set(0, 11, -2.85); scene.add(mirror);
  const cup = cyl(.6, .5, 1.6, mat('#ffcc80', { rough: .3 }), 20); cup.position.set(3.4, 5.8, -1.2); scene.add(cup);
  const brush = new THREE.Group(); const hdl = box(.22, 3.0, .22, mat('#42a5f5', { rough: .3 }), .08); hdl.position.y = 1.5; brush.add(hdl); const bristle = box(.3, .55, .3, mat('#ffffff', { rough: .9 })); bristle.position.set(0, 3.0, .15); brush.add(bristle); brush.position.set(3.4, 5.4, -1.2); brush.rotation.z = -.22; scene.add(brush);
  const paste = box(.7, .5, 2.6, mat('#ffffff', { map: K.signTex('MINT', { bg: '#26c6da', size: 150, w: 512, h: 256 }) }), .2); paste.position.set(1.6, 5.3, -.6); paste.rotation.y = .5; scene.add(paste);
  return { L, cup, brush };
}

export function classroom(c, o = {}) {
  const { scene } = c; scene.background = new THREE.Color('#fff3d6');
  const sh = K.shell({ w: 40, d: 32, h: 14, wall: '#ffe7a8', floor: '#d9a46c', floorMap: K.plankTex('#d9a46c') }); scene.add(sh);
  const L = K.interiorLook(scene, { focus: [0, 0, -2], kx: -24, kz: 20, key: 1.9, hemi: 1.0, shadow: 28 });
  const board = box(18, 7, .3, mat('#2e7d4f', { rough: .9, map: canvasTex(1024, 400, (x, w, h) => { x.fillStyle = '#2e7d4f'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.92)'; x.font = '700 120px Fredoka'; x.textAlign = 'center'; x.fillText(o.board || 'Honesty Week', w / 2, 170); x.font = '700 70px Fredoka'; x.fillText(o.board2 || '2 + 2 = 4', w / 2, 300); }) })); board.position.set(0, 8, -15.6); scene.add(board);
  const frame = box(18.8, 7.8, .2, mat('#8d6e63')); frame.position.set(0, 8, -15.75); scene.add(frame);
  const desk = box(8, 3.4, 4, mat('#a1887f', { rough: .5 }), .1); desk.position.set(-8, 1.7, -10); scene.add(desk);
  const jar = new THREE.Group(); const glass = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.2, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#e1f5fe', transparent: true, opacity: .35, roughness: .05, side: THREE.DoubleSide })); glass.position.y = 1.1; jar.add(glass);
  const lid = cyl(1.1, 1.1, .3, mat('#ef5350'), 28); lid.position.set(1.4, .15, .3); lid.rotation.z = 1.4; jar.add(lid);
  const lbl = K.sign('COOKIES', 1.7, .5, { bg: '#fff8e1', color: '#6d4c41', size: 150, border: '#6d4c41' }); lbl.position.set(0, 1.0, 1.02); jar.add(lbl);
  for (let i = 0; i < 7; i++) { const r = rng(i + 5); const cr = sphere(.07 + r() * .06, mat('#a1662f'), 6); cr.position.set((r() - .5) * 1.4, .05, (r() - .5) * 1.4 + .3); jar.add(cr); }
  jar.position.set(-8, 3.4, -10); scene.add(jar);
  const desks = [];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) { const d = new THREE.Group(); const tp = box(4.2, .3, 3, mat('#ffffff', { rough: .4 }), .08); tp.position.y = 3; d.add(tp); for (const [x, z] of [[-1.8, -1.2], [1.8, -1.2], [-1.8, 1.2], [1.8, 1.2]]) { const l = box(.25, 3, .25, mat('#90a4ae')); l.position.set(x, 1.5, z); d.add(l); } const ch = box(3, .3, 2.4, mat(['#ef5350', '#42a5f5', '#66bb6a', '#ffca28'][col]), .08); ch.position.set(0, 1.9, 2.8); d.add(ch); d.position.set(-11 + col * 7.4, 0, -2 + row * 7.5); scene.add(d); desks.push(d); }
  return { L, desks, jar };
}

export function schoolyard(c) {
  const { scene } = c, r = rng(33);
  scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 14 })); scene.add(K.mountains(14, 400));
  const L = K.dayLook(scene, { focus: [0, 0, 0], shadow: 45 });
  scene.add(K.ground(1400, '#7bd35a'));
  const court = new THREE.Mesh(new THREE.PlaneGeometry(30, 22), mat('#4aa3df', { rough: .7 })); court.rotation.x = -Math.PI / 2; court.position.set(-22, .03, 4); court.receiveShadow = true; scene.add(court);
  const key = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), mat('#ff8a65', { rough: .7 })); key.rotation.x = -Math.PI / 2; key.position.set(-22, .05, -3); scene.add(key);
  const pole = cyl(.3, .3, 11, mat('#37474f'), 10); pole.position.set(-22, 5.5, -9.5); scene.add(pole);
  const bb = box(6, 3.6, .3, mat('#ffffff')); bb.position.set(-22, 10.5, -8.6); scene.add(bb);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.9, .1, 8, 24), mat('#ff5722')); rim.rotation.x = Math.PI / 2; rim.position.set(-22, 9.4, -7.8); scene.add(rim);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(12, 80), mat('#f3e5c8', { rough: .9 })); path.rotation.x = -Math.PI / 2; path.position.set(4, .04, 0); path.receiveShadow = true; scene.add(path);
  const school = new THREE.Group(); const sb = box(70, 16, 14, mat('#ffcc80', { rough: .8 })); sb.position.y = 8; school.add(sb);
  const roofb = box(72, 1.2, 15, mat('#e53935')); roofb.position.y = 16.5; school.add(roofb);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) { if (i === 5 || i === 4) continue; const wdw = box(3.6, 3, .2, mat('#a9dcff', { rough: .1, metal: .1 }), .1); wdw.position.set(-31 + i * 6.8, 5 + j * 6, 7.05); school.add(wdw); }
  const door = box(7, 7, .3, mat('#1e88e5', { rough: .4 })); door.position.set(0, 3.5, 7.1); school.add(door);
  const sg = K.sign('SUNNY HILLS SCHOOL', 22, 3, { bg: '#ffffff', color: '#e53935', size: 130, border: '#e53935' }); sg.position.set(0, 12.6, 7.2); school.add(sg);
  school.position.set(4, 0, -32); scene.add(school);
  for (let i = 0; i < 6; i++) { const p = i % 2 ? K.palm(12 + r() * 3, r) : K.roundTree(1, '#5cb85c', r); p.position.set((i < 3 ? -1 : 1) * (14 + r() * 4) + 4, 0, -16 + (i % 3) * 14); scene.add(p); }
  scene.add(K.grass({ cx: 2, cz: 4, r: 44, n: 48000, exclude: (x, z) => (x > -37.5 && x < -6.5 && z > -7.5 && z < 15.5) || (x > -2.2 && x < 10.2) || z < -24.5 }));
  for (let i = 0; i < 2; i++) { const bench = new THREE.Group(); const s = box(6, .4, 1.6, mat('#8d6e63'), .05); s.position.y = 2; bench.add(s); const bk = box(6, 1.4, .3, mat('#8d6e63'), .05); bk.position.set(0, 3, -.7); bench.add(bk); for (const x of [-2.6, 2.6]) { const l = box(.3, 2, 1.4, mat('#424242')); l.position.set(x, 1, 0); bench.add(l); } bench.position.set(14, 0, -6 + i * 12); bench.rotation.y = -Math.PI / 2; scene.add(bench); }
  return { L };
}

export function foodcourt(c) {
  const { scene } = c; scene.background = new THREE.Color('#ffe0f0');
  const sh = K.shell({ w: 60, d: 40, h: 22, wall: '#ffe3f1', floor: '#ffffff', floorMap: K.tileTex('#ffffff', '#ffe0ec', 10) }); scene.add(sh);
  const L = K.interiorLook(scene, { focus: [0, 0, -4], kx: 14, kz: 26, key: 1.6, hemi: 1.0, shadow: 34, sky: '#fff6fb' });
  const stalls = [['TACO TOWN', '#ff7043', -18], ['PIZZA PALACE', '#e53935', 0], ['NOODLE BAR', '#7e57c2', 18]];
  for (const [name, col, x] of stalls) {
    const st = new THREE.Group(); const back = box(16, 12, 1, mat(col, { rough: .6 })); back.position.set(0, 6, -1); st.add(back);
    const ctr = box(15, 4, 3, mat('#ffffff', { rough: .4 }), .2); ctr.position.set(0, 2, 2.5); st.add(ctr);
    const stripe = box(15.2, 1, 3.2, mat(col)); stripe.position.set(0, 3.2, 2.5); st.add(stripe);
    const sg = K.sign(name, 13, 2.6, { bg: '#ffffff', color: col, size: 140, border: col, emissive: .4 }); sg.position.set(0, 13.6, -.4); st.add(sg);
    const awn = box(16, .5, 4, mat('#ffffff'), .1); awn.position.set(0, 11, 1.5); awn.rotation.x = .25; st.add(awn);
    st.position.set(x, 0, -17); scene.add(st);
  }
  // tables
  for (let i = 0; i < 6; i++) { const t = new THREE.Group(); const tp = cyl(2.6, 2.6, .3, mat('#ffffff', { rough: .3 }), 28); tp.position.y = 3.3; t.add(tp); const lg = cyl(.3, .8, 3.2, mat('#b0bec5'), 10); lg.position.y = 1.6; t.add(lg); t.position.set(-20 + (i % 3) * 20, 0, 0 + Math.floor(i / 3) * 12); scene.add(t); }
  const plants = [[-28, -6], [28, -6]]; for (const [x, z] of plants) { const p = K.palm(12, Math.random); p.position.set(x, 0, z); scene.add(p); }
  return { L };
}

export function mansion(c) {
  const { scene } = c, r = rng(55);
  scene.add(K.skyDome('#ff7eb3', '#ffb88c', '#ffe3b3', { clouds: 10 })); scene.add(K.mountains(12, 420, ['#8e6bbf', '#a77bca', '#7e57c2']));
  const L = K.dayLook(scene, { focus: [0, 0, 0], shadow: 60, sunColor: '#ffd1a1', sun: 2.6, sky: '#ffd6e8', gnd: '#c5a06a', fog: '#ffd0b5' });
  L.sun.position.set(-60, 45, 60);
  scene.add(K.ground(1400, '#6cc644'));
  const hs = new THREE.Group();
  const a = box(40, 10, 22, mat('#ffffff', { rough: .5 })); a.position.set(0, 5, 0); hs.add(a);
  const b = box(26, 9, 18, mat('#ffffff', { rough: .5 })); b.position.set(-6, 14.5, -1); hs.add(b);
  const gl = mat('#6ec6ff', { rough: .05, metal: .3, env: 1.2 });
  const g1 = box(30, 6, .3, gl); g1.position.set(2, 5, 11.1); hs.add(g1); const g2 = box(20, 5.5, .3, gl); g2.position.set(-6, 14.5, 8.1); hs.add(g2);
  const rf = box(44, .8, 25, mat('#37474f')); rf.position.set(0, 10.3, 0); hs.add(rf); const rf2 = box(30, .8, 21, mat('#37474f')); rf2.position.set(-6, 19.3, -1); hs.add(rf2);
  hs.position.set(0, 0, -34); scene.add(hs);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(26, 10), mat('#29b6f6', { rough: .05, metal: .2, env: 1.3, emissive: '#0d47a1', ei: .15 })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .2, -14); scene.add(pool);
  const edge = box(28, .3, 12, mat('#f5f5f5')); edge.position.set(0, .02, -14); scene.add(edge);
  for (let i = 0; i < 6; i++) { const p = K.palm(13 + r() * 4, r); p.position.set((i % 2 ? 1 : -1) * (20 + r() * 6), 0, -26 + Math.floor(i / 2) * 14); scene.add(p); }
  // coin pile (instanced)
  const N = 1400, geo = new THREE.CylinderGeometry(.55, .55, .14, 20), cm = mat('#f2c230', { metal: .85, rough: .25, env: 1.3, emissive: '#4a3000', ei: .3 });
  const inst = new THREE.InstancedMesh(geo, cm, N); inst.castShadow = true; inst.receiveShadow = true; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < N; i++) { const rr = Math.sqrt(r()) * 9, th = r() * 6.28, hgt = Math.max(0, 6.5 * (1 - rr / 9)) * (.75 + r() * .25); e.set((r() - .5) * 1.2, r() * 3, (r() - .5) * 1.2); q.setFromEuler(e); m4.compose(new THREE.Vector3(Math.cos(th) * rr, hgt + .1, Math.sin(th) * rr), q, new THREE.Vector3(1, 1, 1)); inst.setMatrixAt(i, m4); }
  inst.position.set(0, 0, 4); scene.add(inst);
  return { L, pileTop: [0, 6.6, 4] };
}

export function party(c) {
  const { scene } = c, r = rng(77);
  scene.add(K.skyDome('#1a0b3d', '#4a2a8a', '#7a4fc0', { stars: 900, moon: [-260, 360, -600] }));
  scene.add(K.mountains(14, 420, ['#3b2a6e', '#2f2160', '#45307a']));
  const L = K.nightLook(scene, { focus: [0, 0, 0], shadow: 40, hemi: .6, moon: .8 });
  scene.add(K.ground(1400, '#3f8f3a'));
  const deck = box(40, .4, 30, mat('#c8956a', { map: K.plankTex('#c8956a'), rough: .6 })); deck.position.set(0, .2, -2); scene.add(deck);
  const lights = [];
  for (let i = 0; i < 5; i++) { const sl = K.stringLights([-22, 12, -16 + i * 7], [22, 12, -14 + i * 7], 22, 1.6); scene.add(sl); }
  for (const [x, z] of [[-22, -16], [22, -16], [-22, 14], [22, 14]]) { const p = cyl(.3, .3, 12, mat('#5d4037'), 8); p.position.set(x, 6, z); scene.add(p); }
  const warm = [[-10, 9, -8], [10, 9, -8], [0, 9, 6]]; for (const p of warm) { const pl = new THREE.PointLight('#ffb36b', 35, 40, 1.4); pl.position.set(...p); scene.add(pl); lights.push(pl); }
  const tbl = box(12, 3.4, 5, mat('#ffffff', { rough: .6 }), .1); tbl.position.set(0, 1.9, -11); scene.add(tbl);
  const cake = new THREE.Group(); [[2.4, 1.4, '#ff8ac6'], [1.8, 1.2, '#ffffff'], [1.2, 1.1, '#ff8ac6']].reduce((y, [rad, h, cc]) => { const t = cyl(rad, rad, h, mat(cc, { rough: .5 }), 32); t.position.y = y + h / 2; cake.add(t); return y + h; }, 0);
  for (let i = 0; i < 6; i++) { const cd = cyl(.08, .08, .7, mat('#81d4fa'), 6); cd.position.set(Math.cos(i) * .7, 4.05, Math.sin(i) * .7); cake.add(cd); const fl = sphere(.14, mat('#fff3b0', { emissive: '#ffcc33', ei: 4 }), 8); fl.position.set(Math.cos(i) * .7, 4.5, Math.sin(i) * .7); fl.castShadow = false; cake.add(fl); }
  cake.position.set(0, 3.6, -11); scene.add(cake);
  const banner = K.sign('HAPPY BIRTHDAY THEO!', 24, 3.2, { bg: '#ffeb3b', color: '#d81b60', size: 120, border: '#d81b60', emissive: .35 }); banner.position.set(0, 10, -16.5); scene.add(banner);
  ['#ff5252', '#40c4ff', '#ffd740', '#69f0ae', '#e040fb', '#ff6e40'].forEach((cc, i) => { const b = K.balloon(cc, 7 + r() * 3); b.position.set((i % 2 ? 1 : -1) * (14 + r() * 4), 0, -14 + i * 4); scene.add(b); });
  const hedge = box(50, 4, 3, mat('#2e7d32', { rough: .9 }), .5); hedge.position.set(0, 2, -19); scene.add(hedge);
  return { L, lights, cake };
}

// front yard of a big two-tone house; o.night for stars + lit windows. House front face at z = -17, door 4 wide x 7.5 tall at x 0.
export function homeYard(c, o = {}) {
  const { scene } = c, r = rng(61), night = !!o.night;
  if (night) { scene.add(K.skyDome('#0d1440', '#2a3a8a', '#4a5fb0', { stars: 1200, moon: [300, 330, -560] })); scene.add(K.mountains(14, 420, ['#24305e', '#1d2752', '#2b3a70'])); }
  else { scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 14 })); scene.add(K.mountains(14, 420)); }
  const L = night ? K.nightLook(scene, { focus: [4, 0, -6], shadow: 40, hemi: .75, moon: 1.1, fog: '#1e2a5a' }) : K.dayLook(scene, { focus: [0, 0, -6], shadow: 42 });
  scene.add(K.ground(1400, night ? '#3d8a3a' : '#7bd35a'));
  const hs = new THREE.Group();
  const wall = box(22, 12, 14, mat('#ffe0b2', { rough: .8, map: K.sidingTex('#ffe0b2') })); wall.position.y = 6; hs.add(wall);
  const sh = new THREE.Shape(); sh.moveTo(-12.2, 0); sh.lineTo(12.2, 0); sh.lineTo(0, 7); sh.lineTo(-12.2, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 15.6, bevelEnabled: false }); rg.translate(0, 0, -7.8);
  const roof = new THREE.Mesh(rg, mat('#e53935', { rough: .7 })); roof.position.y = 12; roof.castShadow = roof.receiveShadow = true; hs.add(roof);
  const tm = mat('#ffffff', { rough: .5 });
  const door = box(4, 7.5, .3, mat('#1e88e5', { rough: .4 }), .1); door.position.set(0, 3.75, 7.1); hs.add(door);
  const dfr = box(4.8, 8, .2, tm); dfr.position.set(0, 4, 7.02); hs.add(dfr);
  const knob = sphere(.25, mat('#ffd54f', { metal: .8, rough: .25 }), 12); knob.position.set(1.4, 3.6, 7.35); hs.add(knob);
  const win = (x, y) => { const f = box(4.4, 4, .3, tm); f.position.set(x, y, 7.05); hs.add(f); const g = box(3.6, 3.2, .2, night ? mat('#ffd08a', { emissive: '#ffb860', ei: 1.4 }) : mat('#a9dcff', { rough: .1, metal: .1 })); g.position.set(x, y, 7.15); hs.add(g); const m1 = box(.2, 3.2, .12, tm); m1.position.set(x, y, 7.3); hs.add(m1); const m2 = box(3.6, .2, .12, tm); m2.position.set(x, y, 7.3); hs.add(m2); };
  win(-6.8, 6); win(6.8, 6);
  const step = box(6, .5, 2.4, mat('#bdbdbd', { rough: .9 })); step.position.set(0, .25, 8.2); hs.add(step);
  hs.position.set(0, 0, -24); scene.add(hs);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 40), mat('#e9e4da', { rough: .9 })); path.rotation.x = -Math.PI / 2; path.position.set(0, .04, 3); path.receiveShadow = true; scene.add(path);
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const pk = box(.5, 2.4, .25, tm, .08); pk.position.set(s * (4.5 + i * 1.4), 1.2, 22); scene.add(pk); }
  for (const s of [-1, 1]) { const rail = box(16.5, .3, .2, tm); rail.position.set(s * 12.2, 1.6, 22); scene.add(rail); }
  for (const [x, z] of [[-20, -12], [22, -10], [-26, 6], [28, 8]]) { const t = K.roundTree(1.3, '#5cb85c', r); t.position.set(x, 0, z); scene.add(t); }
  for (const x of [-9, -6, 6, 9]) { const b = K.bush(.9, '#43a047'); b.position.set(x, 0, -15.6); scene.add(b); }
  scene.add(K.grass({ cx: 0, cz: 0, r: 46, n: 52000, exclude: (x, z) => (Math.abs(x) < 2.6 && z > -17.5 && z < 23.5) || (Math.abs(x) < 11.6 && z < -16.6 && z > -31.5) }));
  for (const s of [-1, 1]) scene.add(K.flowers({ x: s * 7.5, z: -14.4, w: 6.5, d: 1.4, n: 260, seed: s > 0 ? 3 : 4 }));
  for (const s of [-1, 1]) scene.add(K.flowers({ x: s * 3.4, z: 6, w: .9, d: 20, n: 240, seed: s > 0 ? 7 : 8 }));
  return { L, house: hs, doorPos: [0, 0, -16.9] };
}
