// Episode 25 (In this town): every dog gets to say one sentence, once in its life. Biscuit never did... or so the kid thought.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as T from '/web2/town2.js';
import { bed as bed1, car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng } = K;
export const CAPTION_MODE = 'soft';

const YS = .72, OS = .9;    // young kid / older kid scale
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const kid = (c, x, y, z, ry, s = YS) => add(c, T.TOWN.kid(), x, y, z, ry, s);
const mom = (c, x, y, z, ry) => add(c, T.TOWN.mom(), x, y, z, ry, .95);
const biscuit = (c, x, z, ry, o = {}, s = .8) => add(c, T.dog(o), x, 0, z, ry, s);
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function sitDown(p, s, y = 0) { p.sit(); p.position.y = y - 1.52 * s; }
// framed push-in / slow orbit on a subject: pose at the start (az0, zoom0) eases to the end (az1, zoom1)
function pose(pts, o, az, zoom) {
  const fov = o.fov ?? 38, fy = o.fy ?? .37, hy = o.hy ?? 3.6, m = o.margin ?? 1.9; let cx = 0, cz = 0; pts.forEach(p => { cx += p[0]; cz += p[1]; }); cx = cx / pts.length + (o.dx || 0); cz = cz / pts.length + (o.dz || 0);
  const rx = Math.cos(az), rz = -Math.sin(az), fx = Math.sin(az), fz = Math.cos(az); const tv = Math.tan(fov * Math.PI / 360), th = tv * .5625;
  let d = o.minD ?? 9; pts.forEach(p => { const lat = Math.abs((p[0] - cx) * rx + (p[1] - cz) * rz), dd = (p[0] - cx) * fx + (p[1] - cz) * fz; d = Math.max(d, (lat + m) / th + dd); }); d *= zoom;
  const ly = hy - (.5 - fy) * 2 * d * tv; return { p: [cx + fx * d, ly + d * (o.tilt ?? .08), cz + fz * d], l: [cx, ly, cz] }; }
function frame(c, t, pts, o = {}) { const a0 = o.az ?? 0, a1 = o.az1 ?? a0; const A = pose(pts, o, a0, o.zoom ?? 1), B = pose(pts, o, a1, (o.zoom ?? 1) * (o.push ?? .9)); T.move(c, t, A.p, A.l, B.p, B.l, o.fov ?? 38); }
const dust = (c, o = {}) => { c.ov.dust = { n: 46, ...o }; };
const bubble = T.bubble;

const SHOTS0 = {
  // ---------------- L0 ----------------
  town_open(c) {
    T.sunsetStreet(c); T.warmGrade(c); dust(c, { n: 40 }); const dogs = [[-13, 30, 1.6], [12, 10, -1.5], [-12, -20, 1.5]].map(([x, z, ry], i) => biscuit(c, x, z, ry, { fur: ['#e0a54e', '#6b4a36', '#f4f1ee'][i], poodle: i === 2 }, .7));
    return t => { c.wide = true; c.dof = false; T.dips(c, t, .6); T.move(c, t, [26, 34, 96], [0, 6, 0], [18, 22, 66], [0, 5, -6], 42); dogs.forEach((d, i) => { d.reset(); d.walk(t + i, .7); d.wag(t + i); d.position.z += .02 * (i % 2 ? -1 : 1); }); };
  },
  dogs_street(c) {
    T.sunsetStreet(c); T.warmGrade(c); dust(c); const nb = add(c, T.TOWN.neighbor(), -11.5, .35, 6, Math.PI, .95); const d1 = biscuit(c, -9.8, 4, Math.PI, { fur: '#6b4a36', dark: '#4a3224' }, .75);
    const om = add(c, T.TOWN.oldman(), 11.5, .35, -14, 0, .95); const d2 = biscuit(c, 9.6, -12, 0, { fur: '#f4f1ee', dark: '#e6e0da', cream: '#ffffff', poodle: true }, .62);
    return t => { frame(c, t, [[-11.5, 6], [-9.8, 4]], { az: 2.5, az1: 2.75, margin: 3.6, hy: 4.2, fy: .38, minD: 19, push: .9 });
      nb.reset(); nb.walk(t, .6, .4); nb.position.z = 6 - t * 1.6; nb.blinkAt(t, 'smile'); nb.userData.armR.rotation.x = -.5; d1.reset(); d1.walk(t, .8); d1.wag(t); d1.position.z = 4 - t * 1.6;
      om.reset(); om.walk(t, .5, .3); om.position.z = -14 + t * 1.2; om.setFace('smile'); d2.reset(); d2.walk(t, .9); d2.position.z = -12 + t * 1.2; };
  },
  // ---------------- L1 ----------------
  dogs_yard(c) {
    T.sunsetStreet(c); T.warmGrade(c); dust(c); const pup = biscuit(c, -11.5, 8, 1.2, { fur: '#d9b48a', dark: '#a8824f', tongue: true }, .5); const ball = sphere(.32, mat('#ff5a3c', { rough: .4 }), 20); ball.castShadow = true; c.scene.add(ball);
    const gk = add(c, T.TOWN.kid(), -13.8, .35, 5.8, 1.6, .6); const tb = .45;
    return t => { c.dof = false; frame(c, t, [[-11.5, 8], [-13.8, 5.8]], { az: 1.15, az1: 1.35, margin: 2.6, hy: 2.9, fy: .42, minD: 10, push: .9 }); pup.reset(); pup.sit(1); pup.wag(t * 1.6, 1.3); pup.userData.body.position.y += Math.abs(Math.sin(t * 7)) * .1;
      ball.position.set(-10.2, .32 + Math.abs(Math.sin(t * 5)) * .5, 7); gk.reset(); gk.idle(t); gk.setFace('happy'); bubble(c, 'BALL! BALL! BALL!', [-11.5, 4.4, 8], tb, t, 64); };
  },
  // ---------------- L2 ----------------
  poodle(c) {
    T.sunsetStreet(c); T.warmGrade(c); dust(c); const om = add(c, T.TOWN.oldman(), -13.5, .35, 4, .9, .95); const pd = biscuit(c, -11.2, 5.8, -1.2, { fur: '#eee4d8', dark: '#e2d6c8', cream: '#f4ece2', poodle: true, collar: '#e91e63' }, .62); const tb = w(c, 'i', 0, .8);
    return t => { frame(c, t, [[-13.5, 4], [-11.2, 5.8]], { az: .25, az1: .45, margin: 2.2, hy: 4.3, fy: .38, minD: 11 }); om.reset(); om.idle(t); om.setFace(t > tb + .2 ? 'happy' : 'smile'); om.userData.torso.rotation.x = t > tb + .2 ? Math.sin(t * 12) * .03 : 0;
      pd.reset(); pd.sit(1); pd.wag(t); pd.userData.head.rotation.y = -.3; bubble(c, 'I want bacon.', [-11.2, 4.0, 5.8], tb, t, 66); };
  },
  // ---------------- L3 ----------------
  spy_dog(c) {
    T.sunsetStreet(c); c.scene.children.forEach(o => { if (o.isGroup && Math.abs(o.position.x - 12.5) < .1 && o.position.z > -10 && o.position.z < 40) o.visible = false; }); T.warmGrade(c); dust(c); const mm = add(c, T.TOWN.mailman(), 11.2, .35, -4, 0, .95); const bag = box(1.3, 1.5, .5, mat('#7a5232', { rough: .7 }), .15); mm.userData.torso.add(bag); bag.position.set(1.4, .7, .2);
    const sd = biscuit(c, 13.0, 2.6, Math.PI - .5, { fur: '#4a3a30', dark: '#2e241e', cream: '#c9a27a' }, .72); const fence = new THREE.Group(); for (let i = 0; i < 14; i++) { const pk = box(.45, 2.6, .2, mat('#fff8ee', { rough: .6 }), .06); pk.position.set(13.4, 1.3, -3 + i * 1.1); pk.rotation.y = Math.PI / 2; fence.add(pk); } const rl = box(.18, .3, 15.6, mat('#fff8ee')); rl.position.set(13.4, 1.8, 4.2); fence.add(rl); c.scene.add(T.shadowAll(fence)); const tb = w(c, 'the', 1, .9);
    return t => { frame(c, t, [[11.2, -3], [13.0, 2.6]], { az: -.3, az1: -.15, margin: 2.4, hy: 4.3, fy: .38, minD: 12 }); mm.reset(); mm.walk(t, .55, .4); mm.position.z = -4 + t * 1.0; mm.userData.head.rotation.y = -.6 * smooth(tb, tb + .4, t); mm.setFace(t > tb + .3 ? 'nervous' : 'smile');
      sd.reset(); sd.sit(1); sd.userData.head.rotation.y = .2; sd.userData.head.rotation.x = -.1; bubble(c, 'The mailman is a spy.', [13.0, 3.4, 2.6], tb, t, 60); };
  },
  // ---------------- L4 ----------------
  biscuit_intro(c) {
    T.sunsetStreet(c); T.warmGrade(c); dust(c, { n: 56 }); const k = kid(c, -13.2, .35, 2, .9); const b = biscuit(c, -10.6, 1.6, -.6, {}, .78);
    return t => { frame(c, t, [[-13.2, 2], [-10.6, 1.6]], { az: .15, az1: .3, margin: 2.0, hy: 3.6, fy: .37, minD: 10, push: .85 }); k.reset(); k.idle(t); k.userData.armR.rotation.x = -.5; k.userData.armR.rotation.z = -.3; k.blinkAt(t, 'smile'); b.reset(); b.sit(1); b.wag(t, .7); b.userData.head.rotation.y = -.5; b.earFlop(t); };
  },
  // ---------------- L5 ----------------
  tooth(c) {
    T.room(c, { wall: '#d8c2e8', stripe: 'rgba(255,255,255,.15)', rug: '#5a8ac8', window: [-5, 7.5, 6, 4.6], lampPos: [8, 9, 2] }); T.warmGrade(c); dust(c, { n: 34 }); const bd = bed1('#5a8ac8'); bd.position.set(8, 0, -6); bd.rotation.y = -.3; c.scene.add(T.shadowAll(bd));
    const lp = T.lamp(); lp.position.set(12, 0, -10); c.scene.add(lp); const k = kid(c, -.5, 0, 1, .25); const b = biscuit(c, 2.2, 2.2, -.9, {}, .72); const tooth = box(.3, .4, .3, mat('#ffffff', { rough: .2 }), .1); k.userData.armR.add(tooth); tooth.position.set(0, -2.1, .2);
    return t => { frame(c, t, [[-.5, 1], [2.2, 2.2]], { az: .25, az1: .1, margin: 1.5, hy: 3.8, fy: .37, minD: 10 }); k.reset(); k.idle(t); k.userData.armR.rotation.x = -2.5 * smooth(0, .5, t); k.userData.armR.rotation.z = .2; k.setFace('happy'); b.reset(); b.sit(1); b.wag(t); b.userData.head.rotation.y = -.6; b.userData.head.rotation.x = -.2; };
  },
  // ---------------- L6 ----------------
  lake_move(c) {
    const R = T.lakeHouse(c); T.warmGrade(c); dust(c); const car = car1('#8a5a9a'); car.position.set(9, 0, 22); car.rotation.y = .3; c.scene.add(T.shadowAll(car)); [[6.2, 20, 0], [6.0, 21.8, .3], [6.4, 21, .2, 1.2]].forEach(([x, z, ry, y = 0]) => { const bx = T.moveBox(); bx.position.set(x, y, z); bx.rotation.y = ry; c.scene.add(bx); });
    const k = kid(c, 3, 0, 25, -1.45); const bx = T.moveBox(1.3, 1, 1.1); k.userData.torso.add(bx); bx.position.set(0, .2, 1.3); const b = biscuit(c, 3.4, 27, -1.45, {}, .78);
    return t => { c.dof = false; T.move(c, t, [-9.5, 5.2, 29], [1.5, 3.4, 24.5], [-8, 4.8, 28], [0, 3.4, 24.8], 42); const x = 3 - t * 1.5; k.reset(); k.walk(t, .6, .4); k.userData.armL.rotation.x = k.userData.armR.rotation.x = -1.2; k.position.set(x, 0, 25); k.setFace('smile');
      b.reset(); b.walk(t, .8); b.wag(t); b.position.set(x + .6, 0, 27); };
  },
  // ---------------- L7 ----------------
  school_cry(c) {
    const R = T.lakeHouse(c); T.warmGrade(c, { sat: 1.0 }); dust(c); const hs = R.house; const k = kid(c, 0, 0, 0, 0); hs.add(k); k.scale.setScalar(YS / 1); sitDown(k, YS, .82); k.position.set(-.6, .82 - 1.52 * YS, 11.6); const bp = box(1.4, 1.6, .7, mat('#3a7ad8', { rough: .6 }), .25); k.userData.torso.add(bp); bp.position.set(0, 1.0, -.85);
    const b = biscuit(c, 0, 0, 0, {}, .78); hs.add(b); b.scale.setScalar(.78);
    return t => { const kp = new THREE.Vector3(-.6, 0, 11.6).applyMatrix4(hs.matrixWorld); frame(c, t, [[kp.x, kp.z]], { az: .5 + .15, az1: .5 + .3, margin: 2.6, hy: 2.6, fy: .38, minD: 10, push: .85 });
      k.reset(); sitDown(k, YS, .82); k.position.y = .82 - 1.52 * YS; k.userData.armL.rotation.x = k.userData.armR.rotation.x = -1.0; k.userData.head.rotation.x = .15; k.setFace('cry'); k.userData.torso.position.y = Math.sin(t * 9) * .02;
      const u = smooth(.2, c.I.dur, t); b.reset(); b.walk(t, .6); b.position.set(3.5 - u * 1.8, 0, 16 - u * 2.6); b.rotation.y = -2.7; };
  },
  // ---------------- L8 ----------------
  step_sit(c) {
    const R = T.lakeHouse(c); T.warmGrade(c); dust(c, { n: 60 }); const hs = R.house; const k = kid(c, 0, 0, 0, 0); hs.add(k); k.scale.setScalar(YS); k.position.set(-.6, .82 - 1.52 * YS, 11.6); const bp = box(1.4, 1.6, .7, mat('#3a7ad8', { rough: .6 }), .25); k.userData.torso.add(bp); bp.position.set(0, 1.0, -.85);
    const b = biscuit(c, 0, 0, 0, {}, .78); hs.add(b); b.scale.setScalar(.78); b.position.set(1.5, .28, 12.6); b.rotation.y = -.2;
    return t => { const kp = new THREE.Vector3(.4, 0, 12).applyMatrix4(hs.matrixWorld); frame(c, t, [[kp.x, kp.z]], { az: .5 - .1, az1: .5 + .1, margin: 2.4, hy: 2.4, fy: .38, minD: 9.5, push: .86 });
      k.reset(); sitDown(k, YS, .82); k.position.y = .82 - 1.52 * YS; k.userData.armR.rotation.x = -.9; k.userData.armR.rotation.z = .5; k.userData.head.rotation.z = -.12; k.setFace(t > .5 ? 'softsmile' : 'teary');
      b.reset(); b.sit(1); b.userData.body.rotation.z = .12; b.userData.head.rotation.y = .35; b.userData.head.rotation.z = .15; b.breathe(t); b.eyes(.35); };
  },
  // ---------------- L9 ----------------
  beg(c) {
    T.lakeHouse(c); T.warmGrade(c); dust(c); const k = kid(c, 2, 0, 6, -1.5); const b = biscuit(c, -1.6, 5.6, 1.45, {}, .78);
    return t => { frame(c, t, [[2, 6], [-1.6, 5.6]], { az: -.95, az1: -.8, margin: 2.0, hy: 3.2, fy: .37, minD: 10 }); k.reset(); k.userData.hips.position.y = 1.6; k.userData.legL.rotation.x = -.5; k.userData.legR.rotation.x = .3; k.userData.torso.rotation.x = .25;
      k.userData.armL.rotation.x = k.userData.armR.rotation.x = -1.2; k.userData.armL.rotation.z = .35; k.userData.armR.rotation.z = -.35; k.talk(t, 'smile'); b.reset(); b.sit(1); b.wag(t, .6); b.userData.head.rotation.z = Math.sin(t * 1.5) * .25; b.earFlop(t); };
  },
  // ---------------- L10 ----------------
  lick(c) {
    T.lakeHouse(c); T.warmGrade(c); dust(c, { n: 52 }); const k = kid(c, 1.2, 0, 6, -1.6); const b = biscuit(c, -1.2, 5.7, 1.5, { tongue: true }, .78);
    return t => { frame(c, t, [[1.2, 6], [-1.0, 5.7]], { az: -.95, az1: -.8, margin: 1.8, hy: 3.2, fy: .37, minD: 9 }); k.reset(); k.userData.hips.position.y = 1.6; k.userData.legL.rotation.x = -.5; k.userData.legR.rotation.x = .3; k.userData.torso.rotation.x = -.1; k.userData.armL.rotation.x = k.userData.armR.rotation.x = -1.0; k.setFace(Math.sin(t * 6) > 0 ? 'calm' : 'happy');
      b.reset(); const up = smooth(.1, .4, t); b.userData.body.rotation.x = -.9 * up; b.userData.body.position.y = 1.9 + .7 * up; b.userData.legs[0].rotation.x = b.userData.legs[1].rotation.x = -1.6 * up; b.userData.legs[0].position.y = b.userData.legs[1].position.y = 1.45 + 1.6 * up; b.userData.legs[0].position.z = b.userData.legs[1].position.z = 1.05 - .8 * up;
      b.userData.head.rotation.x = .7 * up + Math.sin(t * 10) * .1; b.userData.head.position.z = 1.75 + Math.abs(Math.sin(t * 10)) * .15; b.wag(t * 1.5, 1.2); };
  },
  // ---------------- L11 ----------------
  bed_night(c) {
    T.room(c, { night: true, wall: '#8a7ab8', stripe: 'rgba(255,255,255,.08)', rug: '#3a5a9a', window: [-6, 7.5, 6, 4.6], key: 1.0, lamp: 38, lampPos: [9, 7, 0], hemi: .45 }); T.warmGrade(c, { warm: .5 }); dust(c, { n: 26, color: '220,220,255' }); const bd = bed1('#4a6ab0'); bd.position.set(0, 0, -2); c.scene.add(T.shadowAll(bd));
    const lp = T.lamp(); lp.position.set(6, 0, -8); c.scene.add(lp); const k = kid(c, 0, 0, 0, 0); k.rotation.x = -Math.PI / 2; k.position.set(0, 3.0, -1.6); k.scale.setScalar(YS); const blanket = box(6.7, .7, 6.6, mat('#4a6ab0', { rough: .85 }), .3); blanket.position.set(0, 3.0, .9); c.scene.add(blanket);
    const b = biscuit(c, 0, 0, 0, {}, .7); b.position.set(.3, 2.35, 2.6); b.rotation.y = 1.3; c.scene.add(b); const moon = new THREE.Mesh(new THREE.CircleGeometry(.8, 32), new THREE.MeshBasicMaterial({ color: '#fff6dc', toneMapped: false })); moon.position.set(-4.6, 8.6, -11.7); c.scene.add(moon);
    return t => { c.dof = false; c.wide = true; T.move(c, t, [3, 9.5, 12], [0, 3.2, -2], [2.4, 8.6, 9.8], [0, 3.2, -2], 44); k.reset(); k.setFace('sleep'); b.reset(); b.lie(1); b.eyes(1); b.breathe(t); };
  },
  // ---------------- L12 ----------------
  dock_years(c) {
    const R = T.lakeHouse(c, { elev: 14 }); T.warmGrade(c, { warm: 1.1 }); dust(c, { n: 50 }); const dk = R.dock; const k = kid(c, 0, 0, 0, 0, OS); dk.add(k); k.scale.setScalar(OS); sitDown(k, OS, 1.38); k.position.set(-.6, 1.38 - 1.52 * OS, -24); k.rotation.y = Math.PI;
    const b = biscuit(c, 0, 0, 0, {}, .8); dk.add(b); b.scale.setScalar(.8); b.position.set(1.0, 1.38, -22.6); b.rotation.y = Math.PI;
    return t => { const kp = new THREE.Vector3(.2, 0, -23.4).applyMatrix4(dk.matrixWorld); frame(c, t, [[kp.x, kp.z]], { az: 2.2, az1: 2.6, margin: 2.6, hy: 4.2, fy: .38, minD: 11, push: .9 }); k.reset(); sitDown(k, OS, 1.38); k.position.y = 1.38 - 1.52 * OS; k.userData.legL.rotation.x = k.userData.legR.rotation.x = -1.2; k.userData.armR.rotation.x = -.6; k.userData.head.rotation.y = .3; k.setFace('softsmile');
      b.reset(); b.lie(1); b.userData.head.rotation.y = -.3; b.breathe(t); b.wag(t * .5, .4); };
  },
  // ---------------- L13 ----------------
  gray_nose(c) {
    T.lakeHouse(c, { elev: 12 }); T.warmGrade(c, { warm: 1.1 }); dust(c, { n: 40 }); const b = biscuit(c, 0, 4, .3, { gray: true, fur: '#d8a65a', dark: '#a87c3e' }, .9); const k = kid(c, -30, 0, -40, .9, OS); k.visible = false;
    return t => { c.closeup = true; T.move(c, t, [2.4, 2.5, 11.6], [0, 1.5, 4.6], [2.0, 2.3, 10.4], [0, 1.45, 4.6], 38); b.reset(); b.lie(1); b.eyes(.5 + Math.sin(t * .8) * .1); b.breathe(t); k.reset(); k.userData.hips.position.y = 1.4; k.userData.torso.rotation.x = .5; k.userData.armR.rotation.x = -1.3 - Math.sin(t * 2) * .12; k.setFace('teary'); };
  },
  // ---------------- L14 ----------------
  bus_stop(c) {
    T.sunsetStreet(c, { elev: 16 }); T.warmGrade(c, { warm: 1.1 }); dust(c); const k = kid(c, -11.4, .35, -2, .3, OS); const bp = box(1.4, 1.6, .7, mat('#3a7ad8', { rough: .6 }), .25); k.userData.torso.add(bp); bp.position.set(0, 1.0, -.85);
    const b = biscuit(c, -11.2, 12, Math.PI, { gray: true, fur: '#d8a65a', dark: '#a87c3e' }, .8); const sg = K.sign('BUS STOP', 2.6, .9, { bg: '#2e5a9a', color: '#ffffff', size: 110 }); sg.position.set(-13.4, 6.4, -4.6); c.scene.add(sg); const pole = cyl(.1, .1, 6.4, mat('#b0bec5', { metal: .6 }), 8); pole.position.set(-13.4, 3.2, -4.62); c.scene.add(pole);
    return t => { frame(c, t, [[-11.4, -2], [-11.2, 12 - 2 * c.I.dur]], { az: .9, az1: 1.05, margin: 2.4, hy: 4.2, fy: .37, minD: 11, push: .92 }); k.reset(); k.idle(t); k.userData.head.rotation.y = .3; k.setFace('softsmile'); b.reset(); b.walk(t, .35); b.wag(t * .6, .5); b.position.z = 12 - t * 2; };
  },
  // ---------------- L15 ----------------
  porch_snow(c) {
    const R = T.lakeHouse(c, { snow: true, lit: true, elev: 10 }); T.warmGrade(c, { warm: .6, sat: 1.05 }); dust(c, { snow: true, n: 90 }); const hs = R.house; const k = kid(c, 0, 0, 0, 0); hs.add(k); k.scale.setScalar(OS); k.position.set(-.8, 1.1, 9.6); k.rotation.y = 0;
    const b = biscuit(c, 0, 0, 0, { gray: true, fur: '#d8a65a', dark: '#a87c3e' }, .8); hs.add(b); b.scale.setScalar(.8); const D = c.I.dur;
    return t => { const kp = new THREE.Vector3(0, 0, 11.6).applyMatrix4(hs.matrixWorld); frame(c, t, [[kp.x, kp.z]], { az: .5 + .35, az1: .5 + .5, margin: 3.2, hy: 3.4, fy: .38, minD: 12, push: .9 });
      k.reset(); k.userData.hips.position.y = 1.6; k.userData.torso.rotation.x = .35; k.userData.armL.rotation.x = k.userData.armR.rotation.x = -1.1; k.setFace('teary');
      const u = smooth(0, D, t); const step = Math.min(2, Math.floor(u * 3)); const f = (u * 3) % 1; b.reset(); b.walk(t, .25); b.userData.body.rotation.x = -.25; b.position.set(.6, (3 - step) * .27 * 0 + [0, .28, .55][step] + smooth(.6, 1, f) * .27, 14.2 - u * 2.6); b.rotation.y = Math.PI; b.userData.head.rotation.x = -.1; b.eyes(.35); };
  },
  // ---------------- L16 ----------------
  fire_whisper(c) {
    T.room(c, { night: true, wall: '#c9906a', stripe: 'rgba(255,220,180,.12)', rug: '#8a3a30', window: [8, 7.5, 5, 4.6], key: .6, lamp: 24, lampPos: [-9, 8, 2], hemi: .35, rugPos: [0, .03, 0] }); T.warmGrade(c, { warm: 1.2 }); dust(c, { n: 30 }); const fp = T.fireplace(c, [0, 0, -11]); const sf = T.sofa(); sf.position.set(10.5, 0, 1); sf.rotation.y = -Math.PI / 2; c.scene.add(sf);
    const lp = T.lamp(); lp.position.set(-10, 0, 4); c.scene.add(lp); const k = kid(c, -1.4, 0, -2.2, -.9, OS); const b = biscuit(c, .8, -5.6, -1.6, { gray: true, fur: '#d8a65a', dark: '#a87c3e' }, .8); const tw = w(c, 'whispered', 0, 1);
    return t => { fp.tick(t); frame(c, t, [[-1.4, -2.2], [.8, -5.6]], { az: .15, az1: .3, margin: 3.2, hy: 2.6, fy: .38, minD: 12, push: .9 }); k.reset(); sitDown(k, OS, 0); k.userData.torso.rotation.x = .3; k.userData.armL.rotation.x = -1.0; k.userData.head.rotation.x = .2; if (t > tw) k.talk(t * .5, 'teary'); else k.setFace('teary');
      b.reset(); b.lie(1); b.eyes(.6); b.breathe(t); };
  },
  // ---------------- L17 ----------------
  mom_sits(c) {
    T.room(c, { night: true, wall: '#c9906a', stripe: 'rgba(255,220,180,.12)', rug: '#8a3a30', window: [8, 7.5, 5, 4.6], key: .6, lamp: 24, lampPos: [-9, 8, 2], hemi: .35, rugPos: [0, .03, 0] }); T.warmGrade(c, { warm: 1.2 }); dust(c, { n: 30 }); const fp = T.fireplace(c, [0, 0, -11]); const lp = T.lamp(); lp.position.set(-10, 0, 4); c.scene.add(lp);
    const k = kid(c, -1.4, 0, -2.2, -.9, OS); const m = mom(c, -3.6, 0, -.4, -1.2); const b = biscuit(c, .8, -5.6, -1.6, { gray: true, fur: '#d8a65a', dark: '#a87c3e' }, .8);
    return t => { fp.tick(t); frame(c, t, [[-1.4, -2.2], [-3.6, -.4]], { az: -.6, az1: -.45, margin: 2.0, hy: 3.0, fy: .38, minD: 10, push: .9 }); k.reset(); sitDown(k, OS, 0); k.userData.torso.rotation.x = .2; k.userData.head.rotation.y = -.4 * smooth(.5, 1.2, t); k.setFace('teary');
      const s = smooth(0, 1.0, t); m.reset(); if (s < 1) { m.userData.hips.position.y = 2 - 1.2 * s; m.userData.legL.rotation.x = m.userData.legR.rotation.x = -1.57 * s; m.position.y = -.3 * s; } else { sitDown(m, .95, 0); } m.setFace('teary'); b.reset(); b.lie(1); b.eyes(.7); b.breathe(t); };
  },
  // ---------------- L18 ----------------
  mom_tells(c) {
    T.room(c, { night: true, wall: '#c9906a', stripe: 'rgba(255,220,180,.12)', rug: '#8a3a30', window: [8, 7.5, 5, 4.6], key: .6, lamp: 24, lampPos: [-9, 8, 2], hemi: .35, rugPos: [0, .03, 0] }); T.warmGrade(c, { warm: 1.2 }); dust(c, { n: 30 }); const fp = T.fireplace(c, [0, 0, -11]);
    const m = mom(c, -3.6, 0, -.4, -1.2 + .5);
    return t => { fp.tick(t); c.closeup = false; frame(c, t, [[-3.6, -.4]], { az: -.2, az1: -.05, margin: 2.6, hy: 3.0, fy: .36, minD: 8, push: .88 }); m.reset(); sitDown(m, .95, 0); m.userData.armR.rotation.x = -.6; m.talk(t, 'teary', 1); };
  },
  // ---------------- L19 (flashback) ----------------
  nursery(c) {
    T.room(c, { night: true, wall: '#d9a8bc', stripe: 'rgba(255,255,255,.12)', rug: '#d99a7a', window: [-7, 7.5, 5, 4.2], key: .5, lamp: 26, lampPos: [6, 8, 2], hemi: .45, rugPos: [0, .03, 0] }); T.warmGrade(c, { warm: .9, sat: .85, vig: .5, bloom: .3 }); dust(c, { n: 60, color: '255,240,220', size: 1.3 });
    const cr = T.crib(); cr.position.set(0, 0, -5); c.scene.add(cr); const bb = T.baby(); bb.position.set(0, 3.2, -5); bb.rotation.y = .4; bb.scale.setScalar(.9); c.scene.add(bb); const m = mom(c, 2.8, 0, -1.6, -.9); const lp = T.lamp(); lp.position.set(7, 0, -8); c.scene.add(lp);
    return t => { T.dips(c, t, .5); cr.userData.mob.rotation.y = t * .5; T.move(c, t, [4, 6.4, 12], [1, 3.6, -3.5], [3.2, 6.0, 10], [1.2, 3.6, -3.5], 42); bb.setCry(true); bb.rotation.z = Math.sin(t * 14) * .04; m.reset(); m.walk(t, .35, .3); m.userData.armL.rotation.z = -.5; m.userData.armR.rotation.z = .5; m.userData.armL.rotation.x = m.userData.armR.rotation.x = -.9; m.setFace('sad'); m.position.x = 2.8 - Math.sin(t * .8) * .5; };
  },
  // ---------------- L20 ----------------
  crib_promise(c) {
    T.room(c, { night: true, wall: '#d9a8bc', stripe: 'rgba(255,255,255,.12)', rug: '#d99a7a', window: [-7, 7.5, 5, 4.2], key: .5, lamp: 26, lampPos: [6, 8, 2], hemi: .45, rugPos: [0, .03, 0] }); T.warmGrade(c, { warm: .9, sat: .85, vig: .5, bloom: .3 }); dust(c, { n: 60, color: '255,240,220', size: 1.3 });
    const cr = T.crib(); cr.position.set(0, 0, -5); c.scene.add(cr); const bb = T.baby(); bb.position.set(-.6, 3.2, -5); bb.rotation.y = .4; bb.scale.setScalar(.9); c.scene.add(bb); const b = biscuit(c, 0, 0, 0, {}, .78); b.position.set(1.0, 0, -2.2); b.rotation.y = Math.PI; c.scene.add(b); const tb = w(c, 'i', 0, 1.6);
    return t => { cr.userData.mob.rotation.y = t * .5; T.move(c, t, [5.5, 5.6, 8], [.2, 3.6, -4], [4.2, 5.2, 6.4], [.2, 3.6, -4], 42); bb.setCry(t < tb + .7); bb.rotation.z = t < tb + .7 ? Math.sin(t * 14) * .04 : 0;
      b.reset(); const up = smooth(.1, .8, t); b.userData.body.rotation.x = -1.0 * up; b.userData.body.position.y = 1.9 + 1.2 * up; b.userData.legs[0].rotation.x = b.userData.legs[1].rotation.x = -1.7 * up; b.userData.legs[0].position.y = b.userData.legs[1].position.y = 1.45 + 2.2 * up; b.userData.legs[0].position.z = b.userData.legs[1].position.z = 1.05 - 1.0 * up; b.userData.head.rotation.x = .55 * up; b.wag(t * .5, .5);
      bubble(c, 'I will take care of him.', [.6, 7.0, -3.2], tb, t, 60); };
  },
  // ---------------- L21 ----------------
  mom_smile(c) {
    T.room(c, { night: true, wall: '#c9906a', stripe: 'rgba(255,220,180,.12)', rug: '#8a3a30', window: [8, 7.5, 5, 4.6], key: .6, lamp: 24, lampPos: [-9, 8, 2], hemi: .35, rugPos: [0, .03, 0] }); T.warmGrade(c, { warm: 1.2 }); dust(c, { n: 30 }); const fp = T.fireplace(c, [0, 0, -11]);
    const k = kid(c, -1.4, 0, -2.2, -.9, OS); const m = mom(c, -3.2, 0, -.9, -1.0);
    return t => { T.dips(c, t, .4); fp.tick(t); frame(c, t, [[-1.4, -2.2], [-3.2, -.9]], { az: -.35, az1: -.2, margin: 2.6, hy: 3.0, fy: .38, minD: 11, push: .92 }); k.reset(); sitDown(k, OS, 0); k.userData.head.rotation.y = -.4; k.setFace('teary'); m.reset(); sitDown(m, .95, 0); m.userData.armL.rotation.z = -1.0; m.userData.armL.rotation.x = -.6; m.setFace('teary'); };
  },
  // ---------------- L22 ----------------
  asleep_feet(c) {
    T.room(c, { night: true, wall: '#c9906a', stripe: 'rgba(255,220,180,.12)', rug: '#8a3a30', window: [8, 7.5, 5, 4.6], key: .6, lamp: 24, lampPos: [-9, 8, 2], hemi: .35, rugPos: [0, .03, 0] }); T.warmGrade(c, { warm: 1.2 }); dust(c, { n: 30 }); const fp = T.fireplace(c, [0, 0, -11]);
    const k = kid(c, -1.4, 0, -2.2, .2, OS); const b = biscuit(c, 0, 0, 0, { gray: true, fur: '#d8a65a', dark: '#a87c3e' }, .8); b.position.set(-1.0, 0, 1.3); b.rotation.y = Math.PI + .2;
    return t => { fp.tick(t); frame(c, t, [[-1.4, -2.2], [-1.0, 1.0]], { az: 1.35, az1: 1.55, margin: 1.6, hy: 2.4, fy: .36, minD: 9, push: .88 }); k.reset(); sitDown(k, OS, 0); k.userData.torso.rotation.x = .35; k.userData.head.rotation.x = .45; k.setFace('teary'); b.reset(); b.lie(1); b.eyes(1); b.breathe(t, 1.2); };
  },
  // ---------------- L23 ----------------
  promise_end(c) {
    T.room(c, { night: true, wall: '#c9906a', stripe: 'rgba(255,220,180,.12)', rug: '#8a3a30', window: [8, 7.5, 5, 4.6], key: .6, lamp: 24, lampPos: [-9, 8, 2], hemi: .35, rugPos: [0, .03, 0] }); T.warmGrade(c, { warm: 1.2 }); dust(c, { n: 34 }); const fp = T.fireplace(c, [0, 0, -11]); const lp = T.lamp(); lp.position.set(-10, 0, 4); c.scene.add(lp);
    const k = kid(c, -1.4, 0, -2.2, .2, OS); const b = biscuit(c, 0, 0, 0, { gray: true, fur: '#d8a65a', dark: '#a87c3e' }, .8); b.position.set(-1.0, 0, 1.3); b.rotation.y = Math.PI + .2; const m = mom(c, -4.2, 0, -.9, .6);
    return t => { fp.tick(t); c.wide = false; T.move(c, t, [5, 5.2, 11], [-1.5, 2.6, -2], [7, 7, 16], [-1.5, 3.2, -2.5], 42); k.reset(); sitDown(k, OS, 0); k.userData.armR.rotation.x = -.8; k.userData.torso.rotation.x = .25; k.setFace('softsmile'); m.reset(); sitDown(m, .95, 0); m.setFace('softsmile'); b.reset(); b.lie(1); b.eyes(1); b.breathe(t); };
  },
  // ---------------- L24 ----------------
  ask(c) {
    T.room(c, { night: true, wall: '#c9906a', stripe: 'rgba(255,220,180,.12)', rug: '#8a3a30', window: [8, 7.5, 5, 4.6], key: .6, lamp: 24, lampPos: [-9, 8, 2], hemi: .35, rugPos: [0, .03, 0] }); T.warmGrade(c, { warm: 1.2 }); dust(c, { n: 30 }); const fp = T.fireplace(c, [0, 0, -11]);
    const k = kid(c, -1.4, 0, -2.2, .2, OS); const b = biscuit(c, 0, 0, 0, { gray: true, fur: '#d8a65a', dark: '#a87c3e' }, .8); b.position.set(-1.0, 0, 1.3); b.rotation.y = Math.PI + .2;
    return t => { T.dips(c, t, .4); fp.tick(t); frame(c, t, [[-1.4, -2.2]], { az: .45, az1: .45, margin: 3.0, hy: 3.0, fy: .35, minD: 10, push: .92, tilt: .2 }); k.reset(); sitDown(k, OS, 0); k.userData.armR.rotation.x = -.7; k.talk(t, 'softsmile'); b.reset(); b.lie(1); b.eyes(1); b.breathe(t); };
  },
};

// crisp: a much narrower depth-of-field blur on every shot
export const SHOTS = Object.fromEntries(Object.entries(SHOTS0).map(([k, f]) => [k, c => { c.aperture = .0009; c.maxblur = .006; return f(c); }]));
