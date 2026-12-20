// Episode 10: "Snow Kid" — every time Owen sings, it starts to snow.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng } = K;

// ---------- cast ----------
const KS = .9, BS = .74;
const MK = {
  owen: () => K.person({ style: 'hoodie', top: '#1e88e5', topDark: '#1565c0', pants: '#5d4037', hair: 'curly', hairColor: '#1b1209', skin: K.SKIN.tan, shoes: '#ff7043', seed: .4 }),
  bea: () => K.person({ style: 'hoodie', top: '#f48fb1', topDark: '#ec6fa0', pants: '#ab47bc', hair: 'ponytail', hairColor: '#1b1209', bowColor: '#ffeb3b', skin: K.SKIN.tan, lashes: true, shoes: '#ffffff', seed: 1.7 }),
  mom: () => K.person({ style: 'cardigan', top: '#ff8a65', inner: '#fff8e1', pants: '#37474f', hair: 'bun', hairColor: '#1b1209', skin: K.SKIN.tan, lashes: true, shoes: '#6d4c41', seed: 2.6 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', SKY = '#9be7ff', PNK = '#ff9ad5', ICE = '#e3f6ff';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const owen = (c, x, y, z, ry = 0) => add(c, MK.owen(), x, y, z, ry, KS);
const bea = (c, x, y, z, ry = 0) => add(c, MK.bea(), x, y, z, ry, BS);
const mom = (c, x, y, z, ry = 0) => add(c, MK.mom(), x, y, z, ry, 1.0);
const kid = (c, i, x, y, z, ry, s = .9) => add(c, S.CAST.kid(i), x, y, z, ry, s);
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .2, .5), age: t - t0, size }); }
function holdIn(p, obj, side = 'R', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return () => { obj.rotation.set(-a.rotation.x - p.userData.torso.rotation.x, 0, -a.rotation.z); }; }
function cam(c, t, p, l, fov = 42, push = .07, shake = 0) { const q = p.map((v, i) => v + (l[i] - v) * push); c.cam([{ t: 0, p, l, fov }, { t: c.I.dur, p: q, l: [l[0], l[1] + .1, l[2]], fov }], t, shake); }
// auto framing: pts = ground [x,z] of the people that must be in frame; hy = eye height of the subject
function frame(c, t, pts, o = {}) {
  const az = o.az ?? 0, fov = o.fov ?? 40, fy = o.fy ?? .37, hy = o.hy ?? 4.4, m = o.margin ?? 1.9;
  let cx = 0, cz = 0; pts.forEach(p => { cx += p[0]; cz += p[1]; }); cx = cx / pts.length + (o.dx || 0); cz = cz / pts.length + (o.dz || 0);
  const rx = Math.cos(az), rz = -Math.sin(az), fx = Math.sin(az), fz = Math.cos(az); const tv = Math.tan(fov * Math.PI / 360), th = tv * .5625;
  let d = o.minD ?? 11.5; pts.forEach(p => { const lat = Math.abs((p[0] - cx) * rx + (p[1] - cz) * rz), dd = (p[0] - cx) * fx + (p[1] - cz) * fz; d = Math.max(d, (lat + m) / th + dd); });
  d = d * (o.zoom ?? 1); const ly = hy - (.5 - fy) * 2 * d * tv; const cy = ly + d * (o.tilt ?? .09);
  cam(c, t, [cx + fx * d, cy, cz + fz * d], [cx, ly, cz], fov, o.push ?? .05, o.shake || 0);
}
function setCounter(c, v, tp, t) { c.ov.counter = { value: v, dir: 1, pop: t > tp ? Math.max(0, 1 - (t - tp) / .2) : 0 }; }
// singing: head tilted up a little, mouth open and closing, arms out
function singPose(p, t, a = 1, loud = false) { const u = p.userData; u.head.rotation.x = -.15 * a; u.armL.rotation.z = (-.5 - (loud ? .6 : 0)) * a; u.armR.rotation.z = (.5 + (loud ? .6 : 0)) * a; u.armL.rotation.x = u.armR.rotation.x = -.4 * a; p.setFace(Math.sin(t * 9) > -.2 ? 'talkA' : 'talkB'); }
function laPops(c, t, world, t0 = .1, every = .8, color = SKY, size = 120, txt = 'LA LA!') { for (let k = 0; t0 + k * every < c.I.dur; k++) popAt(c, txt, color, world, t0 + k * every, t, (k % 2 ? .12 : -.12), size); }
function shiver(p, t) { const u = p.userData; u.armL.rotation.z = .55; u.armR.rotation.z = -.55; u.armL.rotation.x = u.armR.rotation.x = -.9; u.torso.rotation.z = Math.sin(t * 40) * .025; p.setFace('nervous'); }
function bill(text = '$5') { const b = K.sign(text, 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }

// ---------- snow ----------
const SNOW_MAT = () => mat('#f2f7ff', { rough: .95 });
// falling flakes in a box: cx, cz center, w x d footprint, y0..y1 height range
function snowfall(c, o = {}) {
  const n = o.n ?? 500, r = rng(o.seed ?? 9), cx = o.cx ?? 0, cz = (o.cz ?? 0) - 2.5, W = o.w ?? 20, D = o.d ?? 16, y0 = o.y0 ?? 0, y1 = o.y1 ?? 14, sp = o.speed ?? 2.2, wind = o.wind ?? .3;
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(o.size ?? .075, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#dfefff', emissiveIntensity: o.glow ?? .35, roughness: .8 }), n);
  im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false;
  const P = []; for (let i = 0; i < n; i++) P.push([r() * W - W / 2, r(), r() * D - D / 2, r() * 6.28, .7 + r() * .6]);
  const m4 = new THREE.Matrix4(); c.scene.add(im);
  im.at = (t, k = 1) => { const H = y1 - y0; let j = 0; const cnt = Math.floor(n * clamp(k));
    for (let i = 0; i < cnt; i++) { const [x, f, z, ph, s] = P[i]; const fall = (f * H + t * sp * s) % H; const y = y1 - fall; const dx = Math.sin(t * 1.3 + ph) * .35 + wind * fall;
      m4.makeTranslation(cx + x + dx, y, cz + z + Math.cos(t * 1.1 + ph) * .25); im.setMatrixAt(j++, m4); }
    im.count = j; im.instanceMatrix.needsUpdate = true; };
  return im;
}
// a white blanket over a rectangle that rises from under the grass; returns setter(h)
function snowCover(c, x0, x1, z0, z1, o = {}) {
  const g = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 1, z1 - z0, 1, 1, 1), SNOW_MAT()); g.receiveShadow = true; g.castShadow = false;
  g.position.set((x0 + x1) / 2, -1, (z0 + z1) / 2); c.scene.add(g);
  const lumps = new THREE.Group(); const R = rng(o.seed ?? 4); for (let i = 0; i < (o.lumps ?? 40); i++) { const s = sphere(.8 + R() * 1.4, SNOW_MAT(), 10); s.scale.y = .25; s.position.set(x0 + R() * (x1 - x0), 0, z0 + R() * (z1 - z0)); if (o.skip && o.skip(s.position.x, s.position.z)) continue; s.receiveShadow = true; lumps.add(s); } c.scene.add(lumps);
  if (!o.keepFlowers) c.scene.children.forEach(ch => { if (ch.isGroup && ch.children.length === 3 && ch.children.every(m => m.isInstancedMesh)) ch.visible = false; });
  return h => { g.position.y = h - .5; lumps.position.y = h - .1; lumps.visible = h > .2; };
}
function snowman(scale = 1) {
  const g = new THREE.Group(); const m = SNOW_MAT();
  const b = [[1.3, 1.2], [1.0, 3.2], [.72, 4.7]].map(([r, y]) => { const s = sphere(r, m, 20); s.position.y = y; s.castShadow = true; g.add(s); return s; });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(.12, .6, 10), mat('#ff7a1a')); nose.rotation.x = Math.PI / 2; nose.position.set(0, 4.7, .95); g.add(nose);
  for (const x of [-.25, .25]) { const e = sphere(.08, mat('#212121'), 8); e.position.set(x, 4.95, .65); g.add(e); }
  for (let i = 0; i < 3; i++) { const bt = sphere(.09, mat('#212121'), 8); bt.position.set(0, 2.8 + i * .4, .98 - Math.abs(i - 1) * .04); g.add(bt); }
  const sc = new THREE.Mesh(new THREE.TorusGeometry(.62, .14, 8, 20), mat('#e53935')); sc.rotation.x = Math.PI / 2; sc.position.y = 4.1; g.add(sc);
  g.scale.setScalar(scale); g.userData.balls = b; return g;
}
function xmasTree(s = 1) { const g = new THREE.Group(); const tr = cyl(.3, .4, 1.2, mat('#6d4c41'), 8); tr.position.y = .6; g.add(tr);
  [[2.2, 2.6, 2.4], [1.7, 2.2, 3.9], [1.1, 1.8, 5.2]].forEach(([r, h, y]) => { const cn = new THREE.Mesh(new THREE.ConeGeometry(r, h, 16), mat('#2e7d32', { rough: .8 })); cn.position.y = y; cn.castShadow = true; g.add(cn); });
  const R = rng(2); for (let i = 0; i < 18; i++) { const a = R() * 6.28, y = 1.8 + R() * 3.8, rr = (6.4 - y) * .42; const b = sphere(.13, mat(['#ff5252', '#ffd740', '#40c4ff', '#ffffff'][i % 4], { emissive: ['#ff5252', '#ffd740', '#40c4ff', '#ffffff'][i % 4], ei: .8 }), 8); b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); g.add(b); }
  const st = sphere(.32, mat('#ffd740', { emissive: '#ffc400', ei: 1.2 }), 10); st.position.y = 6.5; g.add(st); g.scale.setScalar(s); return g; }

// ---------- sets ----------
function kitchen(c) { const r = S.kitchen(c); const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; ceil.receiveShadow = false; c.scene.add(ceil);
  const lamp = cyl(1.4, 1.8, .6, mat('#fff3c4', { emissive: '#ffe08a', ei: .6 }), 24); lamp.position.set(0, 12.7, 1); lamp.castShadow = false; c.scene.add(lamp); return r; }
const O_K = [-5.0, 0, 5.0];
function yard(c, o = {}) { const r = S.homeYard(c, o);
  if (o.night) { c.scene.add(K.stringLights([-11.2, 11.8, -16.7], [11.2, 11.8, -16.7], 24, .9, ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff']));
    const wr = new THREE.Mesh(new THREE.TorusGeometry(1.1, .32, 10, 24), mat('#2e7d32', { rough: .8 })); wr.position.set(0, 6.0, -16.5); c.scene.add(wr);
    const bw = sphere(.3, mat('#e53935'), 10); bw.position.set(0, 5.0, -16.3); c.scene.add(bw);
    const pl = new THREE.PointLight('#ffd9a0', 40, 40, 1.4); pl.position.set(0, 9, -10); c.scene.add(pl); }
  return r; }
// whole yard inside the fence (fence at z = 22, x -21..21)
const YARD = [-21, 21, -17, 22];
function partySet(c) { const r = S.party(c); c.scene.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 24) o.visible = false; });
  const b = K.sign('HAPPY BIRTHDAY MIA!', 15, 2.0, { bg: '#ffeb3b', color: '#d81b60', size: 150, border: '#d81b60', emissive: .35, w: 2048, h: 273 }); b.position.set(0, 9.6, -16.4); c.scene.add(b); return r; }
const DECK = .4;
function classSet(c) { return S.classroom(c, { board: 'Music Class', board2: 'Do Re Mi' }); }

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_sing(c) {
    yard(c); const P = [2.0, 0, 6.0]; const o = owen(c, ...P, .1);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .12 });
      o.reset(); o.idle(t); singPose(o, t, smooth(0, .3, t)); laPops(c, t, [P[0], 8.2, P[2]], .15, .7); };
  },
  hook_snow(c) {
    yard(c); const P = [2.0, 0, 6.0]; const o = owen(c, ...P, .1); const sf = snowfall(c, { cx: P[0], cz: P[2] + 2, w: 20, d: 14, n: 700, y1: 16 }); const cov = snowCover(c, ...YARD, { skip: (x, z) => Math.abs(x) < 3 });
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.1, margin: 3.0 }); sf.at(t + 3, smooth(0, .5, t)); const hh = .2 + .45 * smooth(0, c.I.dur, t); cov(hh); o.position.y = hh;
      o.reset(); o.idle(t); o.userData.head.rotation.x = -.35; o.raise('L', .55); o.raise('R', .55); o.setFace('happy'); };
  },
  // ---------------- L1 ----------------
  owen_intro(c) {
    yard(c); const P = [2.0, 0, 6.0]; const o = owen(c, ...P, .15);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .18 });
      o.reset(); o.idle(t); o.wave(t, 'R'); o.blinkAt(t, 'happy'); };
  },
  sunny_town(c) {
    S.town(c); c.wide = true; const sun = sphere(14, mat('#fff59d', { emissive: '#ffe066', ei: 1.5 }), 24); sun.position.set(-60, 120, -330); c.scene.add(sun);
    return t => { c.cam([{ t: 0, p: [6, 16, 46], l: [0, 6, -30], fov: 46 }, { t: c.I.dur, p: [6, 14.5, 40], l: [0, 6, -30], fov: 46 }], t); };
  },
  // ---------------- L2 ----------------
  sing_kitchen(c) {
    kitchen(c); const o = owen(c, ...O_K, .35); const pan = cyl(.9, .7, .3, mat('#37474f', { rough: .4 }), 20); const fix = holdIn(o, pan, 'R', [0, -2.1, .5]);
    return t => { frame(c, t, [[O_K[0], O_K[2]]], { az: .2 });
      o.reset(); o.idle(t); singPose(o, t); o.userData.armR.rotation.x = -.9; o.userData.armR.rotation.z = .1; fix(); pan.rotation.set(0, 0, 0); laPops(c, t, [O_K[0], 8.0, O_K[2]], .2, .75); };
  },
  // ---------------- L3 ----------------
  snow_kitchen(c) {
    kitchen(c); const o = owen(c, ...O_K, .35); const sf = snowfall(c, { cx: O_K[0] + 1, cz: O_K[2] - 1, w: 16, d: 10, n: 650, y1: 13, speed: 2.0 }); const ts = w(c, 'snowflakes', 0, .1);
    return t => { const lift = smooth(0, 1.4, t); frame(c, t, [[O_K[0], O_K[2]]], { az: .2, margin: 3.2, fy: .4, tilt: -.06 + .0 * lift });
      sf.at(t + 4, smooth(ts - .2, ts + .4, t)); o.reset(); o.idle(t); o.userData.head.rotation.x = -.45; o.raise('L', .45); o.raise('R', .45); o.setFace('shock');
      popAt(c, 'SNOW?!', ICE, [O_K[0], 8.8, O_K[2]], ts + .4, t, .1, 130); };
  },
  // ---------------- L4 ----------------
  stop_snow(c) {
    kitchen(c); const o = owen(c, ...O_K, .35); const sf = snowfall(c, { cx: O_K[0] + 1, cz: O_K[2] - 1, w: 16, d: 10, n: 650, y1: 13, speed: 2.0 }); const ts = w(c, 'stopped', 0, .4), t2 = w(c, 'stopped', 1, 1.2);
    const pile = new THREE.Mesh(new THREE.CircleGeometry(4.2, 32), SNOW_MAT()); pile.rotation.x = -Math.PI / 2; pile.position.set(O_K[0] + .8, .06, O_K[2] - .5); pile.receiveShadow = true; c.scene.add(pile);
    return t => { frame(c, t, [[O_K[0], O_K[2]]], { az: .3 }); sf.at(t + 6, 1 - smooth(ts, t2, t));
      o.reset(); o.idle(t); const m = smooth(ts - .3, ts, t); o.userData.armR.rotation.x = -2.5 * m; o.userData.armR.rotation.z = -.35 * m; o.setFace(t > t2 ? 'smug' : t > ts ? 'shock' : 'talkA'); };
  },
  // ---------------- L5 ----------------
  sing_class(c) {
    classSet(c); const P = [0, 0, -8.0]; const o = owen(c, ...P, 0); const tc = add(c, S.CAST.teacher(), -6.5, 0, -11.5, .5, 1);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .3, margin: 2.6 });
      o.reset(); o.idle(t); singPose(o, t); tc.reset(); tc.idle(t); tc.setFace('smile'); laPops(c, t, [P[0], 8.0, P[2]], .15, .7); };
  },
  // ---------------- L6 ----------------
  snow_class(c) {
    classSet(c); c.closeup = false; const P = [0, 0, -8.0]; const o = owen(c, ...P, 0); const tc = add(c, S.CAST.teacher(), -6.5, 0, -11.5, .5, 1); const sf = snowfall(c, { cx: 0, cz: -6, w: 26, d: 16, n: 1100, y1: 14, speed: 3.6, wind: .25 });
    const cov = snowCover(c, -19, 19, -15, 15, { lumps: 0 });
    return t => { frame(c, t, [[P[0], P[2]]], { az: .1, margin: 3.0 }); sf.at(t + 5); cov(.04 + .14 * smooth(0, c.I.dur, t));
      o.reset(); o.idle(t); o.userData.head.rotation.x = -.35; o.setFace('shock'); tc.reset(); tc.shrug(t); tc.setFace('shock'); };
  },
  snow_day(c) {
    S.schoolyard(c); const sf = snowfall(c, { cx: 4, cz: 6, w: 26, d: 16, n: 700, y1: 16 }); const cov = snowCover(c, -40, 40, -24, 30);
    const P = [4.0, 0, 6.0]; const o = owen(c, ...P, 0); const ks = [[1.8, 3.4, .5, 41], [6.2, 3.4, -.5, 42], [1.6, 8.2, .4, 43], [6.4, 8.0, -.4, 44]].map(([x, z, ry, i]) => kid(c, i, x, .5, z, ry));
    const td = w(c, 'day', 0, 1.0);
    return t => { cov(.5); o.position.y = .5; frame(c, t, [[P[0], P[2]]], { az: 0, margin: 4.6 }); sf.at(t + 5);
      o.reset(); o.cheer(t); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .6); q.setFace('happy'); });
      popAt(c, 'SNOW DAY!', YEL, [4.0, 10.6, 6.0], td - .3, t, 0, 120); };
  },
  // ---------------- L7 ----------------
  idea(c) {
    yard(c); const P = [2.0, 0, 6.0]; const o = owen(c, ...P, .1); const ti = w(c, 'idea', 0, .6);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.1 });
      o.reset(); o.idle(t); o.raise('R', smooth(ti - .3, ti, t) * .7); o.setFace(t > ti ? 'happy' : 'smug');
      popAt(c, 'IDEA!', YEL, [P[0], 8.4, P[2]], ti, t, 0, 130); };
  },
  song_sign(c) {
    yard(c); c.dof = false; const sg = K.sign('SNOW SONGS $5', 7.2, 2.0, { bg: '#e3f2fd', color: '#1565c0', size: 110, border: '#1565c0' }); sg.position.set(2.0, 7.2, 4.6); c.scene.add(sg);
    for (const sx of [-3.3, 3.3]) { const p = cyl(.16, .16, 7.4, mat('#8d6e63'), 8); p.position.set(2.0 + sx, 3.7, 4.5); p.castShadow = true; c.scene.add(p); }
    const P = [0.3, 0, 6.4]; const o = owen(c, ...P, .25);
    return t => { frame(c, t, [[-1.4, 4.6], [5.4, 4.6]], { az: 0, fy: .44, margin: .9 });
      o.reset(); o.idle(t); o.point('R'); o.userData.armR.rotation.x = -1.0; o.userData.armR.rotation.z = .5; o.blinkAt(t, 'happy'); };
  },
  // ---------------- L8 ----------------
  party_snow(c) {
    partySet(c); const P = [-1.6, DECK, -3.0]; const o = owen(c, ...P, .25); const sf = snowfall(c, { cx: 0, cz: -3, w: 24, d: 14, n: 800, y1: 16, glow: .6 });
    const ks = [[2.4, -5.2, -.4, 51], [3.6, -1.4, -.6, 52]].map(([x, z, ry, i]) => kid(c, i, x, DECK, z, ry)); const tp = w(c, 'parties', 0, .8);
    return t => { frame(c, t, [[P[0], P[2]], [3.6, -1.4], [2.4, -5.2]], { az: .05, hy: 4.8, margin: 1.5 }); sf.at(t + 3);
      o.reset(); o.idle(t); singPose(o, t); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .5); q.setFace('happy'); });
      popAt(c, '+$5', GRN, [P[0], 8.2, P[2]], tp, t, .1); if (t > tp) setCounter(c, 5, tp, t); };
  },
  snowball_yard(c) {
    yard(c); const cov = snowCover(c, ...YARD); const P = [-2.0, .5, 6.0]; const o = owen(c, ...P, .3); const sf = snowfall(c, { cx: 0, cz: 6, w: 24, d: 14, n: 450, y1: 16 });
    const k1 = kid(c, 61, 4.4, .5, 3.4, -.7), k2 = kid(c, 62, 5.6, .5, 8.6, -1.1); const balls = [0, 1, 2].map(() => { const b = sphere(.35, SNOW_MAT(), 12); b.castShadow = true; c.scene.add(b); return b; });
    const tf = w(c, 'fights', 0, 1.0);
    return t => { cov(.5); frame(c, t, [[P[0], P[2]], [4.4, 3.4], [5.6, 8.6]], { az: .15, hy: 4.9, margin: 1.4 }); sf.at(t + 2);
      o.reset(); o.idle(t); o.cheer(t); o.setFace('happy');
      [k1, k2].forEach((k, i) => { k.reset(); k.idle(t); const ph = ((t + i * .45) % .9) / .9; k.userData.armR.rotation.x = -2.6 + ph * 2.2; k.setFace('happy'); });
      balls.forEach((b, i) => { const ph = ((t + i * .3) % .9) / .9; const a = i % 2 ? [4.4, 3.4] : [5.6, 8.6], z = a[1] + (i - 1) * .8; b.position.set(lerp(a[0], -6, ph), 4.6 + Math.sin(ph * Math.PI) * 2.0, lerp(z, z - 1, ph)); });
      popAt(c, '+$5', GRN, [P[0], 8.6, P[2]], tf, t, .1); setCounter(c, t > tf ? 10 : 5, tf, t); };
  },
  // ---------------- L9 ----------------
  money_400(c) {
    S.bedroom(c); const M = [-3.2, 0, 2.6]; const o = owen(c, ...M, .3); const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(-.4 + i * 1.75, 0, 4.4); s.rotation.y = -.15; c.scene.add(s); return s; });
    const td = w(c, 'dollars', 0, c.I.dur - .4); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[M[0], M[2]], [2.0, 4.4]], { az: .1 });
      const u = smooth(.05, tend, t); const v = 10 + Math.round(u * 78) * 5; const done = v >= 400;
      o.reset(); if (done) o.cheer(t); else o.idle(t); o.setFace(done ? 'happy' : 'smug');
      stacks.forEach((s, i) => { const h = .1 + 1.6 * clamp(u * 3 - i); s.scale.y = h; s.position.y = h / 2; });
      sp.visible = done; if (done) { sp.position.set(0, 6.5, 3); sp.burst((t - tend) + .05, 5); }
      c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L10 ----------------
  snow_kid(c) {
    S.schoolyard(c); const cov = snowCover(c, -40, 40, -24, 30); const P = [4.0, .5, 6.0]; const o = owen(c, ...P, 0); const sf = snowfall(c, { cx: 4, cz: 6, w: 24, d: 14, n: 400, y1: 16 });
    const ks = [[1.6, 3.4, .5, 31], [6.4, 3.4, -.5, 32], [.6, .6, .4, 33], [7.4, .6, -.4, 34]].map(([x, z, ry, i]) => kid(c, i, x, .5, z, ry)); const tk = w(c, 'snow', 0, .6);
    return t => { cov(.5); frame(c, t, [[P[0], P[2]]], { az: 0, margin: 4.4 }); sf.at(t + 4);
      o.reset(); o.cheer(t); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); });
      popAt(c, 'SNOW KID', YEL, [4.0, 10.6, 6.0], tk, t, 0, 120); setCounter(c, 400, -1, t); };
  },
  // ---------------- L11 ----------------
  sing_loud(c) {
    S.town(c); const P = [8.0, 0, 4.0]; const o = owen(c, ...P, -.25); const tl = w(c, 'loud', 0, .8);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.3, shake: t > tl ? .12 : 0 });
      o.reset(); o.idle(t); singPose(o, t, 1, t > tl); laPops(c, t, [P[0], 8.0, P[2]], .15, .6, t > tl ? '#ff8a80' : SKY, t > tl ? 150 : 120, 'LA LA!'); };
  },
  // ---------------- L12 ----------------
  blizzard(c) {
    S.town(c); const cov = snowCover(c, -60, 60, -110, 60, { lumps: 90 }); const sf = snowfall(c, { cx: 4, cz: 0, w: 60, d: 60, n: 2600, y1: 34, speed: 9, wind: .55, size: .16, glow: .5 });
    c.scene.traverse(m => { if (m.isMesh && m.geometry.type === 'BoxGeometry' && m.material.color && m.material.color.getHexString() === 'f2f7ff') m.material.color.set('#cfd9e6'); });
    return t => { const h = lerp(.3, 1.6, smooth(0, c.I.dur, t)); cov(h); sf.at(t + 6);
      c.cam([{ t: 0, p: [14, 22, 40], l: [0, 2, -10], fov: 50 }, { t: c.I.dur, p: [12, 20, 34], l: [0, 2, -10], fov: 50 }], t, .15); };
  },
  // ---------------- L13 ----------------
  town_shiver(c) {
    S.town(c); const cov = snowCover(c, -60, 60, -110, 60, { lumps: 60 }); const sf = snowfall(c, { cx: 6, cz: 4, w: 30, d: 20, n: 700, y1: 18, speed: 3, wind: .4 }); const H = .8;
    const m = mom(c, 7.0, H, 1.2, .15), k1 = kid(c, 71, 10.6, H, 2.6, -.3), o = owen(c, 6.0, H, 6.6, .3);
    return t => { cov(H); sf.at(t + 4); frame(c, t, [[7.0, 1.2], [10.6, 2.6], [6.0, 6.6]], { az: .05, hy: 5.2 + H, margin: 1.4 });
      [m, k1].forEach(p => { p.reset(); shiver(p, t); }); o.reset(); o.idle(t); o.setFace('nervous'); o.userData.head.rotation.x = .15; };
  },
  // ---------------- L14 ----------------
  owen_promise(c) {
    S.bedroom(c); const P = [-3.0, 0, 2.6]; const o = owen(c, ...P, .25); const tp = w(c, 'promised', 0, .4);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .15 });
      o.reset(); o.idle(t); const k = smooth(tp - .2, tp + .3, t); const a = o.userData.armR; a.rotation.x = -2.35 * k; a.rotation.z = -.55 * k; o.setFace(k > .5 ? 'sad' : 'nervous'); };
  },
  // ---------------- L15 ----------------
  bea_sad(c) {
    S.bedroom(c, { night: true }); const tr = xmasTree(1.1); tr.position.set(-9.5, 0, -8); c.scene.add(tr);
    const B = [-1.0, 0, -5.2]; const b = bea(c, ...B, .1); const o = owen(c, -4.6, 0, -1.6, .5); const tb = w(c, 'bea', 0, 1.0);
    return t => { frame(c, t, [[B[0], B[2]], [-4.6, -1.6]], { az: .1, hy: 4.2, margin: 1.5 });
      b.reset(); b.idle(t); b.setFace('sad'); b.userData.head.rotation.x = .2; o.reset(); o.idle(t); o.userData.head.rotation.y = .5; o.setFace('smile');
      popAt(c, 'BEA', PNK, [B[0], 6.6, B[2]], tb, t, 0, 110); };
  },
  // ---------------- L16 ----------------
  bea_wish(c) {
    S.bedroom(c, { night: true }); const tr = xmasTree(1.1); tr.position.set(-9.5, 0, -8); c.scene.add(tr); const B = [-1.0, 0, -5.2]; const b = bea(c, ...B, .1);
    return t => { frame(c, t, [[B[0], B[2]]], { az: -.2, hy: 3.6 });
      b.reset(); b.idle(t); b.userData.armR.rotation.x = -.6; b.userData.armL.rotation.x = -.6; b.userData.armR.rotation.z = .5; b.userData.armL.rotation.z = -.5; b.talk(t, 'sad'); };
  },
  owen_listen(c) {
    S.bedroom(c, { night: true }); const tr = xmasTree(1.1); tr.position.set(-9.5, 0, -8); c.scene.add(tr); const P = [-4.6, 0, -1.6]; const o = owen(c, ...P, .5); const ts = w(c, 'snow', 0, .4);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .3, hy: 4.4 });
      o.reset(); o.idle(t); o.userData.head.rotation.y = .4; o.setFace(t > ts ? 'determined' : 'sad');
      popAt(c, 'SNOW?', ICE, [P[0], 7.6, P[2]], ts, t, 0, 120); };
  },
  // ---------------- L17 ----------------
  sing_quiet(c) {
    yard(c, { night: true }); const P = [2.0, 0, 6.0]; const o = owen(c, ...P, .1); const tq = w(c, 'tiny', 0, .9); const sf = snowfall(c, { cx: 2, cz: 6, w: 18, d: 12, n: 260, y1: 16, speed: 1.2, glow: .7 });
    return t => { frame(c, t, [[P[0], P[2]]], { az: .15 }); sf.at(t, smooth(tq, c.I.dur, t));
      o.reset(); o.idle(t); singPose(o, t, .6); o.userData.armL.rotation.x = o.userData.armR.rotation.x = -.2;
      laPops(c, t, [P[0], 8.0, P[2]], Math.max(.1, tq), .9, '#bbdefb', 95, 'la la'); };
  },
  // ---------------- L18 ----------------
  soft_snow(c) {
    yard(c, { night: true }); const cov = snowCover(c, ...YARD, { skip: (x, z) => Math.abs(x) < 3 }); const P = [2.0, 0, 6.0]; const o = owen(c, ...P, .1); const sf = snowfall(c, { cx: 0, cz: 4, w: 30, d: 20, n: 900, y1: 18, speed: 1.4, glow: .7 });
    return t => { const hh = .3 + .3 * smooth(0, c.I.dur, t); cov(hh); o.position.y = hh; frame(c, t, [[P[0], P[2]]], { az: -.15, margin: 3.2 }); sf.at(t + 4);
      o.reset(); o.idle(t); o.userData.head.rotation.x = -.35; o.raise('L', .4); o.raise('R', .4); o.setFace('happy'); };
  },
  yard_white(c) {
    yard(c, { night: true }); const cov = snowCover(c, ...YARD); const sf = snowfall(c, { cx: 0, cz: 2, w: 42, d: 38, n: 1300, y1: 26, speed: 1.6, glow: .7 }); c.wide = true;
    return t => { cov(.45); sf.at(t + 4);
      c.cam([{ t: 0, p: [0, 10, 46], l: [0, 6, 0], fov: 50 }, { t: c.I.dur, p: [0, 9.5, 43], l: [0, 6, 0], fov: 50 }], t);
    };
  },
  // ---------------- L19 ----------------
  bea_catch(c) {
    yard(c, { night: true }); const cov = snowCover(c, ...YARD); const H = .45; const B = [1.0, H, 6.4]; const b = bea(c, ...B, .1); const o = owen(c, 4.4, H, 4.2, -.4); const sf = snowfall(c, { cx: 2, cz: 6, w: 20, d: 12, n: 600, y1: 16, speed: 1.3, glow: .7 });
    const tr = w(c, 'ran', 0, .2), tc = w(c, 'caught', 0, .8);
    return t => { cov(H); sf.at(t + 4); const run = 1 - smooth(tr, tc, t); b.position.z = B[2] + 4 * run;
      frame(c, t, [[1.0, 6.4], [4.4, 4.2]], { az: .1, hy: 4.4, margin: 2.3, dx: -.4 });
      b.reset(); if (run > .05) b.run ? b.run(t) : b.walk(t); else b.idle(t); b.userData.head.rotation.x = -.35 * smooth(tc - .2, tc + .2, t); b.setFace(t > tc ? 'talkA' : 'happy'); b.raise('L', .5 * (1 - run)); b.raise('R', .5 * (1 - run));
      o.reset(); o.idle(t); o.setFace('happy'); };
  },
  // ---------------- L20 ----------------
  snowman(c) {
    yard(c, { night: true }); const cov = snowCover(c, ...YARD); const H = .45; const sm = snowman(.9); sm.position.set(2.6, H, 3.8); c.scene.add(sm);
    const b = bea(c, -.2, H, 5.2, .35), o = owen(c, 5.6, H, 5.0, -.45); const sf = snowfall(c, { cx: 2, cz: 5, w: 20, d: 12, n: 400, y1: 16, speed: 1.2, glow: .7 }); const tb = w(c, 'built', 0, .2), ts = w(c, 'snowman', 0, 1.0);
    return t => { cov(H); sf.at(t + 4); const g = smooth(tb, ts, t); sm.userData.balls.forEach((s, i) => s.scale.setScalar(clamp(g * 3 - i, .02, 1))); sm.children.slice(3).forEach(m => m.visible = g > .95);
      frame(c, t, [[-.2, 5.2], [5.6, 5.0], [2.6, 3.8]], { az: .05, hy: 4.4, margin: 1.3 });
      b.reset(); b.idle(t); b.userData.armR.rotation.x = -.9; b.setFace('happy'); o.reset(); o.idle(t); o.userData.armL.rotation.x = -.9; o.setFace('happy');
      if (t > ts) { b.cheer(t); o.cheer(t + .3); } };
  },
  // ---------------- L21 ----------------
  best_xmas(c) {
    yard(c, { night: true }); const cov = snowCover(c, ...YARD); const H = .45; const sm = snowman(.9); sm.position.set(5.6, H, 2.2); c.scene.add(sm);
    const b = bea(c, .4, H, 5.6, .25), o = owen(c, 3.2, H, 5.2, -.25); const sp = K.sparkles(60, PNK, 9); c.scene.add(sp); const sf = snowfall(c, { cx: 2, cz: 5, w: 20, d: 12, n: 400, y1: 16, speed: 1.2, glow: .7 }); const tb = w(c, 'best', 0, .6);
    return t => { cov(H); sf.at(t + 4); frame(c, t, [[.4, 5.6], [3.2, 5.2]], { az: .05, hy: 4.3, margin: 1.6 });
      b.reset(); b.cheer(t); b.setFace('happy'); o.reset(); o.cheer(t + .4); o.setFace('happy');
      sp.position.set(1.8, 7, 5.2); sp.burst((t % 1.0) + .05, 5); popAt(c, 'BEST CHRISTMAS!', YEL, [1.8, 9.2, 5.4], tb, t, 0, 100); };
  },
  // ---------------- L22 ----------------
  now_save(c) {
    yard(c, { night: true }); const cov = snowCover(c, ...YARD); const H = .45; const sm = snowman(.9); sm.position.set(-4.2, H, 1.6); c.scene.add(sm);
    const o = owen(c, 2.6, H, 5.6, -.35), b = bea(c, -.4, H, 4.8, .35); const sf = snowfall(c, { cx: 1, cz: 5, w: 18, d: 12, n: 220, y1: 16, speed: 1.0, glow: .7 });
    return t => { cov(H); sf.at(t + 4); frame(c, t, [[2.6, 5.6], [-.4, 4.8]], { az: -.05, hy: 4.4, margin: 1.5 });
      o.reset(); o.idle(t); singPose(o, t, .5); b.reset(); b.idle(t); b.blinkAt(t, 'happy'); laPops(c, t, [2.6, 8.0, 5.6], .3, 1.0, '#bbdefb', 90, 'la la'); };
  },
  // ---------------- L23 ----------------
  owen_ask(c) {
    yard(c, { night: true }); const cov = snowCover(c, ...YARD); const H = .45; const P = [2.0, H, 6.0]; const o = owen(c, ...P, -.1); const sf = snowfall(c, { cx: 2, cz: 6, w: 18, d: 12, n: 220, y1: 16, speed: 1.0, glow: .7 });
    return t => { cov(H); sf.at(t + 4); frame(c, t, [[P[0], P[2]]], { az: -.1 });
      o.reset(); o.idle(t); o.point('R'); o.blinkAt(t, 'smug');
      c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
