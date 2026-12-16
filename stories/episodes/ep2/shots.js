// Episode 2: "The Truth Dollar" — shot list.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
const { box, cyl, sphere, mat, smooth, clamp, ease, lerp } = K;
const { CAST } = S;

// ---------- helpers ----------
const GREEN = '#7dff7a', RED = '#ff5a4f';
function theo(c, money = null, face = 'smile') { const t = CAST.theo(); c.scene.add(t); t.base = face; if (money !== null) { t.band = S.wristBand(t); t.band.set(money, money < 0 ? RED : GREEN); } return t; }
function counter(c, v, dir = 0, popT = null, t = 0) { c.ov.counter = { value: v, dir, pop: popT === null ? 0 : Math.max(0, 1 - Math.abs(t - popT) / .18) * (t >= popT ? 1 : 0) }; }
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project ? c.project(...world) : window.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .18, .82), y: clamp(y, .27, .8), age: t - t0, size }); }
function coinFx(c, at) { const cn = K.coin(); cn.scale.setScalar(.8); cn.visible = false; c.scene.add(cn); const sp = K.sparkles(40, '#fff3a0', 3); sp.position.set(...at); c.scene.add(sp); sp.visible = false;
  return (t, t0) => { const a = t - t0; cn.visible = a >= 0 && a < 1.4; sp.visible = a >= 0 && a < 1.2; if (a < 0) return; cn.position.set(at[0], at[1] + Math.min(a, .5) * 3, at[2]); cn.rotation.y = a * 12; const s = a < .15 ? a / .15 : 1; cn.scale.setScalar(.8 * s); sp.burst(a, 5); }; }
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function punch(fov0, fov1, t, t0, d = .25) { return lerp(fov0, fov1, 1 - Math.pow(1 - clamp((t - t0) / d), 3)); }
function sitAt(p, x, y, z, ry) { p.position.set(x, y, z); p.rotation.y = ry; }
function chair(scene, x, z, ry = 0, col = '#ff7043') { const g = new THREE.Group(); const s = box(3, .3, 2.6, mat(col), .08); s.position.y = 2.05; g.add(s); const b = box(3, 3, .3, mat(col), .08); b.position.set(0, 3.5, -1.2); g.add(b); for (const [lx, lz] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]]) { const l = box(.22, 2, .22, mat('#90a4ae')); l.position.set(lx, 1, lz); g.add(l); } g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; }
function seated(p) { p.reset(); p.sit(); }

// world position of Theo's wrist screen (after pose)
function wristWorld(p) { p.updateMatrixWorld(true); const v = new THREE.Vector3(); p.band.scr.getWorldPosition(v); return v; }

export const SHOTS = {
  // ---------------- L0 ----------------
  town_open(c) { S.town(c); c.fx.grade.fade.value = 0; return t => { c.fx.grade.fade.value = 1 - smooth(0, .25, t); c.cam([{ t: 0, p: [26, 78, 170], l: [0, 0, 30], fov: 46 }, { t: c.I.dur, p: [14, 44, 92], l: [0, 4, -50], fov: 44 }], t); }; },
  coin_hero(c) {
    S.town(c); const p = theo(c); p.position.set(-10.5, .35, 30); p.rotation.y = .25;
    const fx = coinFx(c, [-8.2, 5.5, 31]); const td = w(c, 'dollar', 0, .5);
    return t => { p.reset(); if (t > td) p.cheer(t); else p.idle(t); p.blinkAt(t, t > td ? 'happy' : 'smile'); fx(t, td - .05);
      c.cam([{ t: 0, p: [-8.2, 5.6, 41], l: [-10.2, 4.6, 30], fov: 40 }, { t: c.I.dur, p: [-8.6, 5.2, 38.5], l: [-10.2, 4.8, 30], fov: 38 }], t);
      popAt(c, '+$1', GREEN, [-8.2, 8.5, 31], td, t); };
  },
  // ---------------- L1 ----------------
  lie_cost(c) {
    S.town(c); const p = theo(c); p.position.set(-10.5, .35, 30); p.rotation.y = .25; const tt = w(c, 'ten', 0, .8), tl = w(c, 'lie', 0, .3);
    return t => { p.reset(); p.idle(t); p.setFace(t > tt ? 'shock' : t > tl ? 'nervous' : 'smile');
      c.cam([{ t: 0, p: [-8.6, 5.3, 37], l: [-10.3, 4.9, 30], fov: 38 }, { t: tt, p: [-8.8, 5.2, 36], l: [-10.3, 4.9, 30], fov: 36 }, { t: tt + .2, p: [-9.2, 5.1, 34.5], l: [-10.3, 5.0, 30], fov: 30, e: 'out' }, { t: c.I.dur + .5, p: [-9.3, 5.1, 34.2], l: [-10.3, 5.0, 30], fov: 30 }], t, t > tt ? .05 * Math.exp(-(t - tt) * 3) : 0);
      popAt(c, '-$10', RED, [-9, 8.4, 30], tt, t); c.ov.speed = t > tt ? .9 * Math.exp(-(t - tt) * 2) : 0; };
  },
  // ---------------- L2 ----------------
  theo_intro(c) {
    S.bedroom(c); const p = theo(c, 0); p.position.set(-3, 0, -1); p.rotation.y = .15;
    return t => { p.reset(); p.wave(t, 'R'); p.idle(t); p.blinkAt(t, 'happy');
      c.cam([{ t: 0, p: [-1, 5.6, 13], l: [-3, 4.6, -1], fov: 40 }, { t: c.I.dur, p: [-1.4, 5.4, 10.5], l: [-3, 4.7, -1], fov: 40 }], t); };
  },
  bed_wake(c) {
    S.bedroom(c); const p = theo(c, 0, 'sleep'); p.position.set(6, .95, -6.1); const u = p.userData;
    const cov = box(6.4, 1.3, 6.4, mat('#ff8a65', { rough: .85 }), .5); cov.position.set(6, 2.95, -3.0); c.scene.add(cov);
    return t => { p.reset(); u.legL.rotation.x = u.legR.rotation.x = -Math.PI / 2; const up = ease(smooth(.15, .7, t)); u.torso.rotation.x = lerp(-Math.PI / 2 + .05, 0, up);
      p.setFace(t < .2 ? 'sleep' : t < .9 ? 'shock' : 'smile'); if (up >= 1) { u.armL.rotation.z = -.4; u.armR.rotation.z = 2.7; u.armR.rotation.y = .3; }
      c.cam([{ t: 0, p: [13, 7.5, 5.5], l: [6, 3.6, -6], fov: 42 }, { t: c.I.dur, p: [12, 7.0, 3.5], l: [6, 4.4, -6], fov: 40 }], t); };
  },
  wrist_zero(c) {
    S.bedroom(c); const p = theo(c, 0, 'shock'); p.position.set(6, .95, -6.1); const u = p.userData;
    const cov = box(6.4, 1.3, 6.4, mat('#ff8a65', { rough: .85 }), .5); cov.position.set(6, 2.95, -3.0); c.scene.add(cov);
    p.reset(); u.legL.rotation.x = u.legR.rotation.x = -Math.PI / 2; u.armL.rotation.x = -1.55; u.armL.rotation.z = .55; u.head.rotation.x = .25;
    const wp = wristWorld(p); const tg = w(c, 'glowing', 0, .1);
    return t => { p.blinkAt(t, 'shock'); counter(c, 0, 0, 0, t);
      c.cam([{ t: 0, p: [wp.x + .9, wp.y + 2.4, wp.z + 1.6], l: [wp.x, wp.y, wp.z], fov: 36 }, { t: c.I.dur, p: [wp.x + .6, wp.y + 1.7, wp.z + 1.1], l: [wp.x, wp.y, wp.z], fov: 34 }], t);
      c.fx.bloom.strength = .3; };
  },
  // ---------------- L3 ----------------
  kitchen_mom(c) {
    S.kitchen(c); const m = CAST.mom(); c.scene.add(m); m.position.set(-4, 0, -6.4); m.rotation.y = .3;
    const p = theo(c, 0); chair(c.scene, 0, 5.2, Math.PI, '#ffb74d'); seated(p); p.position.set(0, .5, 5.6); p.rotation.y = Math.PI;
    return t => { m.reset(); m.idle(t); m.userData.armL.rotation.z = -.9; m.userData.armL.rotation.x = -.3; m.talk(t, 'smile', 1); seated(p); p.blinkAt(t, 'smile'); counter(c, 0);
      c.cam([{ t: 0, p: [4.5, 7.2, 12.5], l: [-3, 4.9, -5], fov: 40 }, { t: c.I.dur, p: [3.6, 6.8, 10.8], l: [-3.3, 5.0, -5.5], fov: 38 }], t); };
  },
  // ---------------- L4 ----------------
  theo_fib(c) {
    S.kitchen(c); const p = theo(c, 0); chair(c.scene, 0, 5.2, Math.PI, '#ffb74d'); p.position.set(0, .5, 5.6); p.rotation.y = Math.PI; const ty = w(c, 'yes', 0, .3);
    return t => { seated(p); p.idle(t, .5); if (t < ty + .25) p.talk(t, 'smile', 2); else p.setFace('nervous'); counter(c, 0);
      c.cam([{ t: 0, p: [.4, 5.9, -1.2], l: [0, 5.1, 5.6], fov: 38 }, { t: c.I.dur, p: [.3, 5.8, -.2], l: [0, 5.1, 5.6], fov: 36 }], t); };
  },
  dry_brush(c) {
    S.bathSink(c);
    const sp = K.sparkles(16, '#ffffff', 9); sp.position.set(3.4, 8.2, -1.1); c.scene.add(sp);
    return t => { counter(c, 0); sp.burst(.35 + (t % .7) * .2, 1.5);
      c.cam([{ t: 0, p: [6.8, 8.6, 5.5], l: [3.2, 6.6, -1.2], fov: 38 }, { t: c.I.dur, p: [5.6, 8.0, 3.6], l: [3.3, 6.8, -1.2], fov: 36 }], t); };
  },
  // ---------------- L5 ----------------
  minus_ten(c) {
    S.kitchen(c); const p = theo(c, 0); chair(c.scene, 0, 5.2, Math.PI, '#ffb74d'); p.position.set(0, .5, 5.6); p.rotation.y = Math.PI; const tm = w(c, 'minus', 0, .05);
    return t => { seated(p); const hit = t >= tm; p.setFace(hit ? 'shock' : 'nervous'); if (hit) { p.userData.armL.rotation.z = -2.2; p.userData.armR.rotation.z = 2.2; } p.band.set(hit ? -10 : 0, hit ? RED : GREEN);
      counter(c, hit ? -10 : 0, hit ? -1 : 0, tm, t);
      c.cam([{ t: 0, p: [.3, 5.8, -.6], l: [0, 5.2, 5.6], fov: 40 }, { t: tm + .02, p: [.3, 5.8, -.6], l: [0, 5.2, 5.6], fov: 40 }, { t: tm + .25, p: [.2, 5.6, 1.6], l: [0, 5.2, 5.6], fov: 32, e: 'out' }, { t: c.I.dur, p: [.2, 5.6, 1.9], l: [0, 5.2, 5.6], fov: 32 }], t, hit ? .06 * Math.exp(-(t - tm) * 3) : 0);
      popAt(c, '-$10', RED, [1.2, 7.6, 5.6], tm, t, .12); c.ov.speed = hit ? .9 * Math.exp(-(t - tm) * 1.5) : 0; };
  },
  // ---------------- L6 ----------------
  new_rule(c) {
    S.town(c); const p = theo(c, -10, 'determined'); p.position.set(-10.5, .35, 30); p.rotation.y = .1;
    return t => { p.reset(); p.idle(t, .4); p.userData.armL.rotation.z = -.25; p.userData.armR.rotation.z = .25; p.blinkAt(t, 'determined'); counter(c, -10, -1);
      c.cam([{ t: 0, p: [-9.2, 1.4, 37.5], l: [-10.4, 5.4, 30], fov: 44 }, { t: c.I.dur, p: [-9.4, 1.6, 35.5], l: [-10.4, 5.6, 30], fov: 42 }], t); c.ov.speed = .35; };
  },
  // ---------------- L7 ----------------
  class_wide(c) {
    const R = S.classroom(c); const tch = CAST.teacher(); c.scene.add(tch); tch.position.set(-2.5, 0, -11.5); tch.rotation.y = .1;
    const kids = []; R.desks.forEach((d, i) => { if (i === 5) return; const k = CAST.kid(i); c.scene.add(k); seated(k); k.position.set(d.position.x, .5, d.position.z + 2.8); k.rotation.y = Math.PI; kids.push(k); });
    const p = theo(c, -10); seated(p); const d5 = R.desks[5]; p.position.set(d5.position.x, .5, d5.position.z + 2.8); p.rotation.y = Math.PI;
    return t => { tch.reset(); tch.idle(t); tch.talk(t, 'smile', 3); tch.userData.armR.rotation.x = -.9; kids.forEach((k, i) => { seated(k); k.idle(t + i, .4); }); seated(p); counter(c, -10, -1);
      c.cam([{ t: 0, p: [16, 13, 24], l: [-3, 3.5, -6], fov: 44 }, { t: c.I.dur, p: [13, 11.5, 20], l: [-3, 4, -7], fov: 42 }], t); };
  },
  cookie_jar(c) {
    const R = S.classroom(c);
    return t => { counter(c, -10, -1); c.cam([{ t: 0, p: [-4.2, 7.8, -1.5], l: [-8, 4.2, -10], fov: 38 }, { t: c.I.dur, p: [-5, 7.2, -3.2], l: [-8, 4.2, -10], fov: 36 }], t); };
  },
  // ---------------- L8 ----------------
  class_silent(c) {
    const R = S.classroom(c); const tch = CAST.teacher(); c.scene.add(tch); tch.position.set(-2.5, 0, -11.5); tch.rotation.y = .1;
    const kids = []; R.desks.forEach((d, i) => { if (i === 5) return; const k = CAST.kid(i); c.scene.add(k); seated(k); k.position.set(d.position.x, .5, d.position.z + 2.8); k.rotation.y = Math.PI; kids.push(k); });
    const p = theo(c, -10); const d5 = R.desks[5]; p.position.set(d5.position.x, .5, d5.position.z + 2.8); p.rotation.y = Math.PI;
    return t => { tch.reset(); tch.userData.armL.rotation.z = -.9; tch.userData.armR.rotation.z = .9; tch.setFace('smug'); kids.forEach((k, i) => { seated(k); k.userData.head.rotation.y = (i % 2 ? .4 : -.4) * smooth(0, .4, t); k.setFace('shock'); }); seated(p); p.setFace('nervous'); counter(c, -10, -1);
      c.cam([{ t: 0, p: [-2.2, 8.2, 1.8], l: [-3.6, 5, 8.3], fov: 46 }, { t: c.I.dur, p: [-2.4, 7.8, 2.8], l: [-3.6, 5, 8.3], fov: 44 }], t); };
  },
  // ---------------- L9 ----------------
  raise_hand(c) {
    const R = S.classroom(c); const kids = []; R.desks.forEach((d, i) => { if (i === 5) return; const k = CAST.kid(i); c.scene.add(k); seated(k); k.position.set(d.position.x, .5, d.position.z + 2.8); k.rotation.y = Math.PI; kids.push(k); });
    const p = theo(c, -10); const d5 = R.desks[5]; const px = d5.position.x, pz = d5.position.z + 2.8; p.position.set(px, .5, pz); p.rotation.y = Math.PI; const tr = w(c, 'raised', 0, .1);
    return t => { seated(p); p.raise('R', smooth(tr, tr + .3, t)); p.blinkAt(t, 'determined'); kids.forEach((k, i) => { seated(k); k.userData.head.rotation.y = (k.position.x < px ? -1 : 1) * .5 * smooth(tr + .2, tr + .6, t); }); counter(c, -10, -1);
      c.cam([{ t: 0, p: [px + 2.2, 6.4, pz - 8.5], l: [px, 6, pz], fov: 40 }, { t: c.I.dur, p: [px + 1.6, 6.2, pz - 7], l: [px, 6.4, pz], fov: 40 }], t); };
  },
  // ---------------- L10 ----------------
  plus_one_class(c) {
    const R = S.classroom(c); const p = theo(c, -10); const d5 = R.desks[5]; const px = d5.position.x, pz = d5.position.z + 2.8; p.position.set(px, .5, pz); p.rotation.y = Math.PI; const tp = w(c, 'plus', 0, .05);
    const fx = coinFx(c, [px - 1.6, 7, pz - 1]);
    return t => { seated(p); p.raise('R', 1); p.setFace(t > tp ? 'happy' : 'determined'); p.band.set(t > tp ? -9 : -10, RED); fx(t, tp); counter(c, t > tp ? -9 : -10, t > tp ? 1 : -1, tp, t);
      c.cam([{ t: 0, p: [px + 1.2, 6.2, pz - 6], l: [px, 5.6, pz], fov: 40 }, { t: c.I.dur, p: [px + 1, 6.1, pz - 5.2], l: [px, 5.7, pz], fov: 40 }], t);
      popAt(c, '+$1', GREEN, [px - 1.6, 9, pz - 1], tp, t); };
  },
  teacher_point(c) {
    S.classroom(c); const tch = CAST.teacher(); c.scene.add(tch); tch.position.set(-2.5, 0, -11.5); tch.rotation.y = .1;
    return t => { tch.reset(); tch.point('R'); tch.talk(t, 'angry', 4); counter(c, -9, 1); c.cam([{ t: 0, p: [-1.4, 5.9, -3.5], l: [-2.6, 5.1, -11.5], fov: 40 }, { t: c.I.dur, p: [-1.6, 5.8, -4.6], l: [-2.6, 5.2, -11.5], fov: 38 }], t, .02); };
  },
  // ---------------- L11 ----------------
  yard_maya(c) {
    S.schoolyard(c); const p = theo(c, -9); p.position.set(6.6, 0, 6); p.rotation.y = -Math.PI / 2; const m = CAST.maya(); c.scene.add(m); m.position.set(3, 0, 6); m.rotation.y = Math.PI / 2;
    return t => { p.reset(); p.idle(t); p.blinkAt(t, 'smile'); m.reset(); m.idle(t, 1.4); m.talk(t, 'happy', 5); m.userData.armR.rotation.z = 2.4 + Math.sin(t * 3) * .1; counter(c, -9, 1);
      c.cam([{ t: 0, p: [13, 6.2, 15], l: [4.6, 4.8, 6], fov: 40 }, { t: c.I.dur, p: [12, 6, 14], l: [4.6, 4.9, 6], fov: 40 }], t); };
  },
  maya_hair(c) {
    S.schoolyard(c); const m = CAST.maya(); c.scene.add(m); m.position.set(3, 0, 6); m.rotation.y = Math.PI / 2;
    return t => { m.reset(); m.userData.armL.rotation.z = -2.6; m.userData.armR.rotation.z = 2.6; m.userData.head.rotation.z = Math.sin(t * 4) * .08; m.blinkAt(t, 'happy'); counter(c, -9, 1);
      c.cam([{ t: 0, p: [9.5, 5.4, 8.4], l: [2.2, 6.6, 6], fov: 38 }, { t: c.I.dur, p: [8.6, 5.6, 7.9], l: [2.2, 6.9, 6], fov: 38 }], t); };
  },
  // ---------------- L12 ----------------
  theo_broom(c) {
    S.schoolyard(c); const p = theo(c, -9); p.position.set(6.6, 0, 6); p.rotation.y = -Math.PI / 2;
    return t => { p.reset(); p.idle(t); p.shrug(t); p.talk(t, 'smug', 6); counter(c, -9, 1);
      c.cam([{ t: 0, p: [-.5, 5.6, 7.8], l: [7, 5, 6], fov: 36 }, { t: c.I.dur, p: [.4, 5.5, 7.5], l: [7, 5.1, 6], fov: 36 }], t); };
  },
  maya_shock(c) {
    S.schoolyard(c); const m = CAST.maya(); c.scene.add(m); m.position.set(3, 0, 6); m.rotation.y = Math.PI / 2;
    return t => { m.reset(); m.setFace(t < .5 ? 'shock' : 'angry'); m.userData.armL.rotation.z = -.6; m.userData.armR.rotation.z = .6; counter(c, -9, 1);
      c.cam([{ t: 0, p: [12, 6, 7], l: [3, 5.6, 6], fov: 44 }, { t: .25, p: [10, 6, 6.8], l: [3, 5.8, 6], fov: 38, e: 'out' }, { t: c.I.dur + .5, p: [9.6, 6, 6.8], l: [3, 5.9, 6], fov: 38 }], t, .03 * Math.exp(-t * 2)); c.ov.speed = .7 * Math.exp(-t * 1.6); };
  },
  // ---------------- L13 ----------------
  plus_one_yard(c) {
    S.schoolyard(c); const p = theo(c, -9); p.position.set(6.6, 0, 6); p.rotation.y = -Math.PI / 2; const tp = w(c, 'plus', 0, .05); const fx = coinFx(c, [6.4, 7.4, 8]);
    return t => { p.reset(); p.idle(t); p.setFace('nervous'); p.userData.armR.rotation.z = 2.4; p.userData.armR.rotation.x = -.6; p.band.set(t > tp ? -8 : -9, RED); fx(t, tp); counter(c, t > tp ? -8 : -9, t > tp ? 1 : 0, tp, t);
      c.cam([{ t: 0, p: [.8, 5.8, 10], l: [7, 5.4, 6.4], fov: 40 }, { t: c.I.dur, p: [1.6, 5.7, 9.4], l: [7, 5.5, 6.4], fov: 40 }], t); popAt(c, '+$1', GREEN, [6.4, 9.4, 8], tp, t); };
  },
  maya_leave(c) {
    S.schoolyard(c); const p = theo(c, -8); p.position.set(6.6, 0, 6); p.rotation.y = -Math.PI / 2 - .6; const m = CAST.maya(); c.scene.add(m);
    return t => { const u = clamp(t / c.I.dur); m.reset(); m.position.set(lerp(2.2, -4, u), 0, lerp(6, -6, u)); m.rotation.y = Math.PI + .5; m.walk(t, 1.1, .7); m.setFace('angry');
      p.reset(); p.idle(t, .5); p.setFace('sad'); counter(c, -8, 1);
      c.cam([{ t: 0, p: [14, 7.5, 17], l: [2, 4, -1], fov: 42 }, { t: c.I.dur, p: [13.5, 7.2, 16], l: [1, 4, -2], fov: 42 }], t); };
  },
  // ---------------- L14 ----------------
  crowd_gather(c) {
    S.schoolyard(c); const p = theo(c, -8); p.position.set(4, 0, 2); p.rotation.y = 0;
    const kids = []; for (let i = 0; i < 12; i++) { const k = CAST.kid(i + 20); c.scene.add(k); const a = i / 12 * 6.28; k.userData.a = a; kids.push(k); }
    return t => { p.reset(); p.idle(t); p.blinkAt(t, 'shock'); kids.forEach((k, i) => { const a = k.userData.a, u = ease(clamp(t / (c.I.dur * .9))); const r = lerp(28, 6 + (i % 2) * 2.2, u); k.position.set(4 + Math.cos(a) * r, 0, 2 + Math.sin(a) * r); k.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); k.reset(); if (u < 1) k.run(t + i); else k.idle(t); k.setFace('happy'); }); counter(c, -8, 1);
      c.cam([{ t: 0, p: [4, 24, 30], l: [4, 2, 0], fov: 46 }, { t: c.I.dur, p: [4, 19, 25], l: [4, 2, 1], fov: 46 }], t); };
  },
  crowd_cheer(c) {
    S.schoolyard(c); const p = theo(c, -8); p.position.set(4, 0, 2); p.rotation.y = 0;
    const kids = []; for (let i = 0; i < 12; i++) { const k = CAST.kid(i + 20); c.scene.add(k); const a = i / 12 * 6.28, r = 6 + (i % 2) * 2.2; k.position.set(4 + Math.cos(a) * r, 0, 2 + Math.sin(a) * r); k.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); kids.push(k); }
    return t => { p.reset(); p.cheer(t * .8); p.blinkAt(t, 'happy'); kids.forEach((k, i) => { k.reset(); k.cheer(t + i * .3); k.setFace('happy'); }); counter(c, -8, 1);
      c.cam([{ t: 0, p: [4, 13, 18], l: [4, 4.4, 2], fov: 44 }, { t: c.I.dur, p: [4, 12, 16.5], l: [4, 4.6, 2], fov: 44 }], t); };
  },
  // ---------------- L15 ----------------
  drawing_line(c) {
    S.schoolyard(c); const p = theo(c, -8); p.position.set(6, 0, 4); p.rotation.y = -Math.PI / 2;
    const kids = []; for (let i = 0; i < 6; i++) { const k = CAST.kid(i + 40); c.scene.add(k); k.position.set(2.2 - i * 3.2, 0, 4 + (i % 2) * .6); k.rotation.y = Math.PI / 2; kids.push(k); }
    const drawTex = K.canvasTex(512, 640, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.lineWidth = 14; x.lineCap = 'round'; x.strokeStyle = '#ff7043'; x.beginPath(); x.arc(256, 330, 140, 0, 7); x.stroke(); x.beginPath(); x.moveTo(150, 220); x.lineTo(170, 120); x.lineTo(220, 200); x.moveTo(290, 200); x.lineTo(340, 120); x.lineTo(360, 220); x.stroke(); x.fillStyle = '#222'; x.beginPath(); x.arc(205, 310, 16, 0, 7); x.arc(305, 310, 16, 0, 7); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 8; x.beginPath(); x.moveTo(256, 360); x.lineTo(236, 390); x.moveTo(256, 360); x.lineTo(276, 390); x.stroke(); x.strokeStyle = '#4caf50'; x.lineWidth = 12; x.beginPath(); x.moveTo(20, 600); x.lineTo(492, 600); x.stroke(); });
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshStandardMaterial({ map: drawTex, roughness: .8, side: THREE.DoubleSide })); paper.castShadow = true; c.scene.add(paper);
    return t => { p.reset(); p.idle(t); p.userData.head.rotation.x = .1; p.blinkAt(t, 'smile'); kids.forEach((k, i) => { k.reset(); k.idle(t + i); k.blinkAt(t + i, i === 0 ? 'happy' : 'smile'); });
      const k0 = kids[0]; k0.userData.armL.rotation.x = -1.4; k0.userData.armR.rotation.x = -1.4; paper.position.set(3.9, 4.6, 4); paper.rotation.y = Math.PI / 2; counter(c, -8, 1);
      c.cam([{ t: 0, p: [10.8, 6.8, 7.8], l: [-2, 4.6, 4], fov: 42 }, { t: c.I.dur, p: [10, 6.6, 7.2], l: [-2, 4.8, 4], fov: 40 }], t); };
  },
  // ---------------- L16 ----------------
  food_taste(c) {
    S.foodcourt(c); const ch = CAST.chef(); c.scene.add(ch); ch.position.set(0, 0, -16.8);
    const p = theo(c, -8); p.position.set(0, 0, -11.2); p.rotation.y = 0;
    const slice = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, .25, 3, 1, false, 0, Math.PI * 2), mat('#ffca28', { rough: .6 })); slice.scale.set(1, 1, .6); c.scene.add(slice);
    return t => { ch.reset(); ch.idle(t); ch.userData.armL.rotation.z = -.5; ch.userData.armR.rotation.z = .5; ch.setFace(t > c.I.dur * .6 ? 'happy' : 'nervous');
      p.reset(); p.idle(t); p.userData.armR.rotation.x = -1.9; p.userData.armR.rotation.z = .5; p.setFace(Math.sin(t * 14) > 0 ? 'chew' : 'smile');
      p.updateMatrixWorld(true); const hv = new THREE.Vector3(); p.userData.armR.children[1].getWorldPosition(hv); slice.position.set(hv.x - .3, hv.y + .5, hv.z + .2); slice.rotation.set(.3, 0, .8); counter(c, -8, 1);
      c.cam([{ t: 0, p: [2.6, 6.2, -2.5], l: [0, 5, -12.5], fov: 42 }, { t: c.I.dur, p: [2, 6, -4], l: [0, 5.2, -12.5], fov: 40 }], t); };
  },
  // ---------------- L17 ----------------
  food_coins(c) {
    S.foodcourt(c); const p = theo(c, -8); p.position.set(0, 0, -4); const ps = c.I.allWords('plus');
    const fxs = ps.map((tp, i) => coinFx(c, [-2.5 + i * 2.5, 7.5, -3]));
    const chefs = [-18, 0, 18].map((x, i) => { const ch = CAST.chef(); ch.position.set(x, 0, -16.8); c.scene.add(ch); return ch; });
    return t => { const n = ps.filter(x => t >= x).length; p.reset(); p.cheer(t); p.setFace('happy'); p.band.set(-8 + n, RED); fxs.forEach((f, i) => f(t, ps[i]));
      chefs.forEach((ch, i) => { ch.reset(); ch.cheer(t + i); ch.setFace('happy'); });
      counter(c, -8 + n, 1, n ? ps[n - 1] : null, t);
      c.cam([{ t: 0, p: [10, 7.5, 12], l: [0, 5, -6], fov: 44 }, { t: c.I.dur, p: [-6, 7.5, 12], l: [0, 5, -6], fov: 44, e: 'lin' }], t);
      ps.forEach((tp, i) => popAt(c, '+$1', GREEN, [0, 7, -4], tp, t, (i - 1) * .26)); };
  },
  // ---------------- L18 ----------------
  mansion_wide(c) {
    S.mansion(c);
    return t => { const u = ease(clamp(t / (c.I.dur * .95))); const v = Math.round(lerp(-5, 1000000, u * u)); counter(c, u >= 1 ? 1000000 : v, 1, u >= 1 ? c.I.dur * .95 : null, t);
      c.cam([{ t: 0, p: [40, 40, 90], l: [0, 6, -20], fov: 46 }, { t: c.I.dur, p: [24, 22, 52], l: [0, 8, -20], fov: 44 }], t); };
  },
  pool_shot(c) {
    S.mansion(c);
    return t => { counter(c, 1000000, 1); c.cam([{ t: 0, p: [-16, 4, 2], l: [6, 3, -16], fov: 44 }, { t: c.I.dur, p: [-12, 4.4, 0], l: [6, 4, -18], fov: 44 }], t); };
  },
  money_pile(c) {
    const R = S.mansion(c); const p = theo(c, 1000000); p.position.set(R.pileTop[0], R.pileTop[1] - .2, R.pileTop[2]); const sp = K.sparkles(60, '#fff6a8', 4); sp.position.set(R.pileTop[0], R.pileTop[1] + 4, R.pileTop[2]); c.scene.add(sp);
    return t => { p.reset(); p.cheer(t); p.setFace('happy'); sp.burst((t % 1.1), 6); counter(c, 1000000, 1);
      c.cam([{ t: 0, p: [10, 3, 24], l: [0, 7, 4], fov: 44 }, { t: c.I.dur, p: [7, 3.6, 19], l: [0, 8, 4], fov: 42 }], t); c.fx.bloom.strength = .3; };
  },
  // ---------------- L20 ----------------
  party_wide(c) {
    S.party(c); const p = theo(c, 1000000); p.position.set(0, .4, -6);
    const kids = []; for (let i = 0; i < 14; i++) { const k = CAST.kid(i + 60); c.scene.add(k); const a = i / 14 * 6.28; k.position.set(Math.cos(a) * (9 + (i % 3) * 3), .4, -3 + Math.sin(a) * 7); k.rotation.y = Math.atan2(-k.position.x, -6 - k.position.z) ; kids.push(k); }
    return t => { p.reset(); p.idle(t); p.blinkAt(t, 'happy'); kids.forEach((k, i) => { k.reset(); if (i % 3 === 0) k.cheer(t + i); else { k.idle(t + i, 2); k.walk(t * .6 + i, .7, .3); } k.blinkAt(t + i, 'happy'); }); counter(c, 1000000, 1);
      c.cam([{ t: 0, p: [0, 20, 36], l: [0, 4, -6], fov: 46 }, { t: c.I.dur, p: [0, 14, 28], l: [0, 4.5, -6], fov: 44 }], t); c.fx.bloom.strength = .35; c.fx.bloom.threshold = 1; };
  },
  reporter_arrive(c) {
    S.party(c); const p = theo(c, 1000000); p.position.set(0, .4, -6);
    const rp = CAST.reporter(); c.scene.add(rp); const cg = CAST.camguy(); c.scene.add(cg);
    const mic = new THREE.Group(); const mh = cyl(.12, .12, 1.2, mat('#222'), 10); mic.add(mh); const mb = sphere(.32, mat('#555', { rough: .4, metal: .5 }), 14); mb.position.y = .7; mic.add(mb); c.scene.add(mic);
    const camr = box(1.6, 1.4, 2.6, mat('#222', { rough: .4 }), .15); c.scene.add(camr); const lens = cyl(.45, .45, .6, mat('#111', { metal: .6, rough: .2 }), 18); lens.rotation.x = Math.PI / 2; camr.add(lens); lens.position.z = 1.5;
    const flashL = new THREE.PointLight('#ffffff', 0, 30, 1.2); c.scene.add(flashL);
    return t => { const u = ease(clamp(t / (c.I.dur * .8))); rp.reset(); rp.position.set(lerp(12, 3, u), .4, lerp(10, -2.5, u)); rp.rotation.y = -2.3; if (u < 1) rp.walk(t, 1, .6); rp.point('R'); rp.blinkAt(t, 'smile');
      cg.reset(); cg.position.set(lerp(15, 6.5, u), .4, lerp(12, 0, u)); cg.rotation.y = -2.2; if (u < 1) cg.walk(t + .5, 1, .6); cg.userData.armL.rotation.x = -1.3; cg.userData.armR.rotation.x = -1.3; cg.setFace('smile');
      p.reset(); p.idle(t); p.setFace('shock');
      rp.updateMatrixWorld(true); const hv = new THREE.Vector3(); rp.userData.armR.children[1].getWorldPosition(hv); mic.position.copy(hv); mic.rotation.set(-1.2, -2.3, 0);
      cg.updateMatrixWorld(true); cg.userData.head.getWorldPosition(hv); camr.position.set(hv.x + .9, hv.y + .2, hv.z - .4); camr.rotation.y = -2.2;
      const fl = (t % .8) < .06 ? 1 : 0; flashL.position.set(camr.position.x, camr.position.y + 1, camr.position.z); flashL.intensity = fl * 120; c.ov.flash = fl * .08; counter(c, 1000000, 1);
      c.cam([{ t: 0, p: [-8, 7, 14], l: [3, 4.5, -2], fov: 44 }, { t: c.I.dur, p: [-7, 6.6, 11], l: [2, 4.8, -3], fov: 42 }], t); c.fx.bloom.strength = .3; c.fx.bloom.threshold = 1; };
  },
  // ---------------- L21 ----------------
  reporter_ask(c) {
    S.party(c); const rp = CAST.reporter(); c.scene.add(rp); rp.position.set(0, .4, 1.5); rp.rotation.y = Math.PI;
    const mic = new THREE.Group(); const mh = cyl(.12, .12, 1.2, mat('#222'), 10); mic.add(mh); const mb = sphere(.32, mat('#555', { rough: .4, metal: .5 }), 14); mb.position.y = .7; mic.add(mb); c.scene.add(mic);
    return t => { rp.reset(); rp.userData.armR.rotation.x = -1.5; rp.talk(t, 'smile', 7); rp.updateMatrixWorld(true); const hv = new THREE.Vector3(); rp.userData.armR.children[1].getWorldPosition(hv); mic.position.copy(hv); mic.rotation.set(1.4, 0, 0); counter(c, 1000000, 1);
      c.cam([{ t: 0, p: [1.0, 5.7, -5.5], l: [0, 5.2, 1.5], fov: 38 }, { t: c.I.dur + .4, p: [.8, 5.6, -4.2], l: [0, 5.3, 1.5], fov: 36 }], t); c.fx.bloom.threshold = 1; };
  },
  // ---------------- L22 ----------------
  theo_open(c) {
    S.party(c); const p = theo(c, 1000000); p.position.set(0, .4, -6);
    return t => { p.reset(); p.idle(t, .3); const k = t / c.I.dur; p.setFace(k < .35 ? 'smile' : k < .7 ? 'talkB' : 'talkA'); counter(c, 1000000, 1);
      c.cam([{ t: 0, p: [.4, 5.9, 2.6], l: [0, 5.3, -6], fov: 36 }, { t: c.I.dur, p: [.3, 5.8, 1.0], l: [0, 5.3, -6], fov: 34 }], t); c.fx.bloom.threshold = 1; };
  },
  // ---------------- L23 ----------------
  theo_feel(c) {
    S.party(c); const p = theo(c, 1000000); p.position.set(0, .4, -6);
    return t => { p.reset(); const u = smooth(0, .5, t); p.userData.armL.rotation.x = -1.4 * u; p.userData.armL.rotation.z = .5 * u; p.userData.head.rotation.x = .3 * u; p.setFace('worried' === 'x' ? 'sad' : 'sad'); counter(c, 1000000, 1);
      c.cam([{ t: 0, p: [2.2, 6, 4], l: [0, 4.6, -6], fov: 40 }, { t: c.I.dur, p: [1.8, 5.8, 2.5], l: [0, 4.6, -6], fov: 40 }], t); c.fx.bloom.threshold = 1; };
  },
  wrist_drop(c) {
    S.party(c); const p = theo(c, 1000000); p.position.set(0, .4, -6); const u = p.userData;
    p.reset(); u.armL.rotation.x = -1.4; u.armL.rotation.z = .5; u.head.rotation.x = .3; const wp = wristWorld(p); const td = w(c, 'dropping', 0, .6);
    return t => { const dropped = t >= td; p.band.set(dropped ? 999990 : 1000000, dropped ? RED : GREEN); p.setFace('sad'); counter(c, dropped ? 999990 : 1000000, dropped ? -1 : 1, td, t);
      c.cam([{ t: 0, p: [wp.x + .9, wp.y + 2.2, wp.z + 1.8], l: [wp.x, wp.y, wp.z], fov: 36 }, { t: c.I.dur, p: [wp.x + .6, wp.y + 1.6, wp.z + 1.2], l: [wp.x, wp.y, wp.z], fov: 34 }], t, dropped ? .02 : 0); c.fx.bloom.strength = .3; c.fx.bloom.threshold = 1; };
  },
  // ---------------- L24 ----------------
  final_minus(c) {
    S.party(c); const p = theo(c, 999990); p.position.set(0, .4, -6); const ms = c.I.allWords('minus');
    return t => { const n = ms.filter(x => t >= x).length; const v = 999990 - 10 * n; p.reset(); p.idle(t, .3); p.setFace('shock'); p.band.set(v, RED);
      const last = n ? ms[n - 1] : 0; c.ov.speed = n ? .8 * Math.exp(-(t - last) * 2) : 0;
      c.cam([{ t: 0, p: [.3, 5.6, 2], l: [0, 5.2, -6], fov: 38 }, { t: c.I.dur, p: [.2, 5.5, -1.5], l: [0, 5.2, -6], fov: 34 }], t, n ? .05 * Math.exp(-(t - last) * 3) : 0); c.fx.bloom.threshold = 1;
      counter(c, v, -1, n ? ms[n - 1] : null, t); ms.forEach((tm, i) => popAt(c, '-$10', RED, [0, 5.2, -6], tm, t, (i - 1) * .28)); };
  },
  theo_ask(c) {
    S.party(c); const p = theo(c, 999960); p.position.set(0, .4, -6);
    return t => { p.reset(); p.idle(t, .3); p.blinkAt(t, 'sad'); counter(c, 999960, -1);
      c.cam([{ t: 0, p: [.2, 5.5, -.5], l: [0, 5.2, -6], fov: 34 }, { t: c.I.dur, p: [.2, 5.4, -1.6], l: [0, 5.2, -6], fov: 32 }], t);
      c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); c.fx.bloom.threshold = 1; };
  },
};
