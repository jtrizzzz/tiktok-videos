// Lord Nibbleton ep5: "Lord Nibbleton vs The Scale" — weigh-in day, a very honest scale, and a treat that was worth it.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as P from '/pets/lib.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp } = K;
export const CAPTION_MODE = 'line';

// ---------- layout in the cage (pig scale) ----------
const SC = [-1, 1];              // scale centre on the bedding
const PT = .56;                  // platform top (pig root height when standing on it)
const COL = [-2.15, 2.3];        // display column, local to the scale (his right side, screen left)
const DH = 2.75;                 // display head height above the bedding
const DW = [SC[0] + COL[0], DH, SC[1] + COL[1] + .2];   // display face in world
const MONO_FLOOR = [2.5, .07, .4];                       // where the monocle lands on the bedding

// ---------- props ----------
function readout(text) { return K.sign(text, 1.32, .33, { bg: '#b8f0a8', color: '#0f2a14', size: 190, border: '#6fa864', emissive: .28 }); }
function scaleProp() {
  const g = new THREE.Group();
  const white = mat('#f5f7fa', { rough: .32, env: 1 }), steel = mat('#cfd8dc', { metal: .75, rough: .28, env: 1.2 }), dark = mat('#37474f', { rough: .4 });
  const base = box(5.2, .42, 5.6, white, .18); base.position.y = .25; g.add(base);
  for (const [x, z] of [[-2.2, -2.4], [2.2, -2.4], [-2.2, 2.4], [2.2, 2.4]]) { const f = cyl(.25, .3, .1, dark, 12); f.position.set(x, .05, z); g.add(f); }
  const plate = box(4.7, .1, 5.1, steel, .04); plate.position.y = .51; g.add(plate);
  const stripe = box(5.22, .08, 5.62, mat('#2f55b8', { rough: .4 }), .03); stripe.position.y = .2; g.add(stripe);
  const col = cyl(.13, .13, DH - .5, steel, 12); col.position.set(COL[0], .45 + (DH - .5) / 2 - .2, COL[1]); g.add(col);
  const head = new THREE.Group(); head.position.set(COL[0], DH, COL[1]); g.add(head);
  const hous = box(1.6, .64, .36, dark, .12); head.add(hous);
  const signs = {}; for (const v of ['0.0', '1.2', '1.3']) { const s = readout(v + ' kg'); s.position.z = .185; s.visible = false; head.add(s); signs[v] = s; }
  const btn = sphere(.07, mat('#e53935', { rough: .4 }), 8); btn.position.set(.66, -.24, .19); head.add(btn);
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.userData = { signs, show(v) { for (const k in signs) signs[k].visible = k === v; } };
  return g;
}
function monoProp() { const g = new THREE.Group(); const gold = mat('#e8b923', { metal: .85, rough: .25, env: 1.4 });
  const r = new THREE.Mesh(new THREE.TorusGeometry(.4, .055, 10, 36), gold); r.castShadow = true; g.add(r);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(.38, 30), new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: .3, roughness: .05, metalness: .3, envMapIntensity: 2 })); g.add(gl);
  return g; }
function chainOf(p) { let ch = null; p.userData.face.traverse(m => { if (m.geometry && m.geometry.type === 'TubeGeometry') ch = m; }); return ch; }
function noMono(p) { p.userData.mono.visible = false; p.userData.glass.visible = false; const ch = chainOf(p); if (ch) ch.visible = false; }
function carrotTreat(s = .8) { const cr = P.carrot(s); const g = new THREE.Group(); cr.rotation.z = Math.PI / 2; cr.position.x = -1.05 * s; g.add(cr); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
const faceOf = p => { p.updateMatrixWorld(true); const v = new THREE.Vector3(0, 1.92, 2.0); p.localToWorld(v); return v; };

// the cage, with a weigh-in banner on the back bars, the scale and Nibbleton on it
function world(c, o = {}) {
  const r = P.cageWorld(c);
  const ban = K.sign('WEIGH-IN DAY', 4.4, 1.1, { bg: '#ffffff', color: '#2f55b8', size: 150, border: '#e8b923' }); ban.position.set(-3.3, 6.0, -7.75); c.scene.add(ban);
  let sc = null; if (o.scale !== false) { sc = scaleProp(); sc.position.set(SC[0], 0, SC[1]); sc.userData.show(o.show || '1.2'); c.scene.add(sc); }
  const p = P.pig(c, SC[0], SC[1], 0); p.position.y = o.scale === false ? 0 : PT;
  let mf = null; if (o.mono === false) { noMono(p); mf = monoProp(); mf.position.set(...MONO_FLOOR); mf.rotation.set(-Math.PI / 2, 0, .4); c.scene.add(mf); }
  return { ...r, sc, p, mf };
}
// two shot: display on the left, his face on the right
function twoShot(c, t, r, o = {}) { const f = faceOf(r.p); const lo = DW[0] - .85, hi = f.x + 1.2; const m = [(lo + hi) / 2, (DW[1] + f.y) / 2, (DW[2] + f.z) / 2]; const D = o.dist ?? 12, a = o.az ?? -.1, fov = 34;
  const H = 2 * D * Math.tan(fov * Math.PI / 360); const ly = m[1] - .1 * H;
  P.cam(c, t, [m[0] + Math.sin(a) * D, m[1] + (o.up ?? .5), m[2] + Math.cos(a) * D], [m[0], ly, m[2]], fov, o.push ?? .05); c.focusDist = c.camera.position.distanceTo(f); }

// ---------- living room (human scale): the little cage is the cage at 0.2 scale ----------
const MC = (x, z, y = 0) => [P.MCAGE[0] + .2 * x, P.MCAGE[1] + .36 + .2 * y, P.MCAGE[2] + .2 * z];
function livingRoom(c, o = {}) {
  const r = P.room(c); r.sp.visible = false; r.pig.rotation.y = 0;
  const ban = K.sign('WEIGH-IN DAY', 4.4 * .2, 1.1 * .2, { bg: '#ffffff', color: '#2f55b8', size: 150, border: '#e8b923' }); ban.position.set(...MC(-3.3, -7.75, 6.0)); c.scene.add(ban);
  if (o.scaleInCage) { const sc = scaleProp(); sc.scale.setScalar(.2); sc.position.set(...MC(SC[0], SC[1])); sc.userData.show('1.2'); c.scene.add(sc); r.pig.position.set(...MC(SC[0], SC[1], PT)); }
  else r.pig.position.set(...MC(SC[0], SC[1]));
  if (o.mono === false) { noMono(r.pig); const mf = monoProp(); mf.scale.setScalar(.2); mf.position.set(...MC(MONO_FLOOR[0], MONO_FLOOR[2], MONO_FLOOR[1])); mf.rotation.set(-Math.PI / 2, 0, .4); c.scene.add(mf); }
  return r;
}
const handOf = (st, side) => { const v = new THREE.Vector3(); st.updateMatrixWorld(true); st.userData[side].children[1].getWorldPosition(v); return v; };

export const SHOTS = {
  // L0 "Today was weigh-in day."
  nib_open(c) {
    const r = world(c, { scale: false }); const tw = P.w(c, 'weigh-in', 0, .35);
    return t => { P.pigCam(c, t, r.p, 11.2, .18, { up: -.4, fy: .5, push: .06 });
      r.p.idle(t); const u = smooth(tw, tw + .35, t); r.p.expr({ brows: [.2 + .4 * u, .2 + .4 * u], lid: .25, blink: r.p.blinkAt(t + 1.2) }); r.p.userData.body.rotation.x = -.05 * u; };
  },
  // L1 "The Staff brought out a scale."
  staff_scale(c) {
    const r = livingRoom(c); const st = P.STAFF(); st.position.set(...P.ST); st.rotation.y = -.5; c.scene.add(st);
    const sc = scaleProp(); sc.scale.setScalar(.45); sc.userData.show('0.0'); c.scene.add(sc);
    return t => { P.cam(c, t, [4.2, 5.4, 9.4], [7.4, 3.6, -3.2], 40);
      st.reset(); st.idle(t); const a = st.userData; a.armR.rotation.x = a.armL.rotation.x = -1.3; a.armR.rotation.z = -.3; a.armL.rotation.z = .3; st.blinkAt(t, 'happy');
      const hR = handOf(st, 'armR'), hL = handOf(st, 'armL'); sc.position.set((hR.x + hL.x) / 2, (hR.y + hL.y) / 2 - .12, (hR.z + hL.z) / 2); sc.rotation.y = st.rotation.y;
      r.pig.idle(t); r.pig.expr({ brows: [.4, .4] }); };
  },
  // L2 "I stepped on with great dignity."  (he hops up onto the platform, the readout wakes up)
  nib_step(c) {
    const r = world(c, { show: '0.0' }); const p = r.p; const t0 = .05, t1 = 1.0; const tg = P.w(c, 'dignity', 0, 1.2);
    return t => { P.cam(c, t, [-.5, 4.4, 13.8], [-1.7, 2.0, 1.4], 42, .05); c.focusDist = c.camera.position.distanceTo(faceOf(p));
      const u = clamp((t - t0) / (t1 - t0)); const e = smooth(0, 1, u);
      p.position.z = lerp(SC[1] - 4.2, SC[1], e); p.position.y = PT * smooth(.5, .8, u) + .9 * Math.sin(Math.PI * clamp((u - .4) / .45));
      p.userData.body.rotation.x = u < 1 ? -.12 * Math.sin(Math.PI * clamp((u - .35) / .5)) : -.07 * smooth(tg - .1, tg + .3, t);
      r.sc.userData.show(u >= .86 ? '1.2' : '0.0');
      p.idle(t); const k = smooth(tg - .1, tg + .3, t); p.expr({ brows: [.25 + .35 * k, .25 + .35 * k], lid: .15 + .3 * k, blink: k < .05 ? p.blinkAt(t + .5) : 0 }); };
  },
  // L3 "It said one point two kilos."
  disp_a(c) {
    const r = world(c);
    return t => { twoShot(c, t, r, { dist: 12, az: .12 }); r.p.idle(t); r.p.expr({ brows: [.3, .3], lid: .2, blink: r.p.blinkAt(t + .7) }); };
  },
  // L4 "Clearly a mistake."
  nib_mistake(c) {
    const r = world(c); const tm = P.w(c, 'mistake', 0, .5);
    return t => { c.closeup = true; P.pigCam(c, t, r.p, 7.6, .28, { push: .08 });
      r.p.idle(t); const k = smooth(tm - .15, tm + .2, t); r.p.expr({ brows: [-.1 + .8 * k, -.2], arch: true, lid: .3, blink: k < .05 ? r.p.blinkAt(t) : 0 }); };
  },
  // L5 "I removed my monocle."  (a dignified head shake, the monocle pops off and lands on the bedding)
  nib_mono(c) {
    const r = world(c); const u0 = r.p.userData; const ch = chainOf(r.p); const tm = P.w(c, 'monocle', 0, .9) - .15; const ts = Math.max(.1, tm - .6);
    return t => { c.closeup = true; P.pigCam(c, t, r.p, 7.9, .3, { push: .05 });
      r.p.idle(t); const sh = clamp((t - ts) / (tm - ts)); u0.body.rotation.y = .16 * Math.sin(sh * Math.PI * 3) * (1 - sh * .3) * (t < tm ? 1 : 0);
      const u = clamp((t - tm) / .7); const e = u * u * (3 - 2 * u); const off = t >= tm;
      for (const m of [u0.mono, u0.glass]) { m.position.set(lerp(.56, 3.5, e), 2.02 + 1.4 * Math.sin(Math.PI * u) - 2.5 * e, lerp(2.22, -.6, e) - (m === u0.glass ? .01 : 0)); m.rotation.set(-1.57 * e + 5 * u * (1 - u), 2.5 * u * (1 - u), 0); m.visible = u < .98; }
      if (ch) ch.visible = !off;
      r.p.expr({ brows: [.35, .35], lid: off ? .35 : .05, blink: off ? 0 : r.p.blinkAt(t + .3), mouth: 0 }); };
  },
  // L6 "One point two."
  disp_b(c) {
    const r = world(c, { mono: false }); const tt = P.w(c, 'two', 0, .6);
    return t => { twoShot(c, t, r, { dist: 11.6, az: .1, push: .07 }); r.p.idle(t); const k = smooth(tt - .1, tt + .2, t); r.p.expr({ brows: [.3 - .8 * k, .3 - .8 * k], frown: k > .5, lid: .25 }); };
  },
  // L7 "I breathed out completely."  (he deflates into a flat, determined pancake)
  nib_exhale(c) {
    const r = world(c, { mono: false }); const tb = P.w(c, 'breathed', 0, .1); const b = r.p.userData.body;
    const puffs = [0, 1, 2, 3, 4].map(() => { const q = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false })); c.scene.add(q); return q; });
    return t => { c.closeup = true; P.pigCam(c, t, r.p, 8.6, .26, { push: .04 });
      r.p.idle(t); const k = smooth(tb, tb + 1.1, t); b.scale.set(1 + .12 * k, b.scale.y * (1 - .2 * k), 1 + .06 * k);
      const blow = smooth(tb, tb + .15, t) * (1 - smooth(tb + 1.0, tb + 1.25, t));
      r.p.expr({ brows: [-.4 * k, -.4 * k], frown: k > .6, lid: .2 + .3 * k, mouth: .45 * blow });
      const mo = new THREE.Vector3(0, 1.3, 2.3); r.p.updateMatrixWorld(true); r.p.localToWorld(mo);
      puffs.forEach((q, i) => { const a = ((t - tb - i * .18) % 1.0 + 1.0) % 1.0; const on = blow > .2 && t - tb - i * .18 > 0; q.visible = on; q.position.set(mo.x + a * .5, mo.y - a * .3, mo.z + a * 1.6); q.scale.setScalar(.6 + a * 1.4); q.material.opacity = .7 * (1 - a); }); };
  },
  // L8 "One point two."  (still flat, still one point two)
  disp_c(c) {
    const r = world(c, { mono: false }); const b = r.p.userData.body; const tt = P.w(c, 'two', 0, .6);
    return t => { twoShot(c, t, r, { dist: 12.4, az: .18, up: 1.1, push: .05 });
      r.p.idle(t); b.scale.set(1.12, b.scale.y * .8, 1.06); const k = smooth(tt - .05, tt + .25, t); r.p.expr({ brows: [-.4, -.4], frown: true, lid: .5 - .35 * k }); };
  },
  // L9 'The Staff said, "Very brave."'  (holding a carrot)
  staff_brave(c) {
    const r = livingRoom(c, { scaleInCage: true, mono: false }); const st = P.STAFF(); st.position.set(...P.ST); st.rotation.y = -.5; c.scene.add(st);
    const cr = carrotTreat(.45); c.scene.add(cr); const tv = P.w(c, 'very', 0, .9); const b = r.pig.userData.body;
    return t => { P.cam(c, t, [4.6, 5.4, 9.6], [7.7, 3.5, -3.2], 40, .05);
      st.reset(); st.idle(t); const a = st.userData; a.armL.rotation.x = -1.35; a.armL.rotation.z = .25;
      const h = handOf(st, 'armL'); const tc = c.camera.position.clone().sub(h).normalize().multiplyScalar(.55); cr.position.set(h.x + tc.x, h.y + tc.y + .05, h.z + tc.z); cr.rotation.set(0, st.rotation.y, .6);
      if (t > tv - .05 && t < c.I.lineEnd + .05) st.talk(t, 'happy'); else st.blinkAt(t, 'happy');
      r.pig.idle(t); b.scale.set(1.12, b.scale.y * .8, 1.06); r.pig.expr({ brows: [.5, .5] }); };
  },
  // L10 "Then she gave me a treat."  (a carrot drops onto the scale in front of him)
  treat_drop(c) {
    const r = world(c, { mono: false }); const cr = carrotTreat(.7); c.scene.add(cr); const tg = P.w(c, 'gave', 0, .3); const rest = [SC[0] + 2.1, PT + .25, SC[1] + 2.3];
    return t => { c.closeup = true; P.pigCam(c, t, r.p, 11.2, .3, { fy: .38, push: .05 });
      const u = clamp((t - tg) / .55); const land = u >= 1; const bt = Math.max(0, t - tg - .55);
      cr.position.set(rest[0], land ? rest[1] + .35 * Math.abs(Math.sin(bt * 9)) * Math.exp(-bt * 6) : lerp(rest[1] + 6.5, rest[1], u * u), rest[2]); cr.rotation.set(0, .15, land ? 0 : (1 - u) * 2.2);
      r.p.idle(t); const k = smooth(tg + .35, tg + .7, t); r.p.userData.body.rotation.x = -.12 * (1 - k) * smooth(tg - .1, tg + .2, t) + .06 * k;
      r.p.expr({ brows: [.3 + .5 * smooth(tg, tg + .3, t), .3 + .5 * smooth(tg, tg + .3, t)], lid: .05, mouth: .25 * k, blink: 0 }); };
  },
  // L11 "I ate it on the scale."
  nib_eat(c) {
    const r = world(c, { mono: false }); const cr = carrotTreat(.7); c.scene.add(cr); const ta = P.w(c, 'ate', 0, .2); const b = r.p.userData.body;
    const rest = [SC[0] + 2.1, PT + .25, SC[1] + 2.3];
    return t => { c.closeup = true; P.pigCam(c, t, r.p, 9.0, .22, { fy: .36, up: -.3, push: .06 });
      const k = clamp((t - ta) / Math.max(.5, c.I.dur - ta - .1)); const s = 1 - k; cr.visible = s > .06; cr.scale.setScalar(Math.max(.06, s)); cr.position.set(lerp(rest[0], SC[0] + .55, smooth(0, .35, k)), rest[1], lerp(rest[2], SC[1] + 2.7, smooth(0, .35, k)));
      r.p.idle(t); const lk = smooth(ta - .2, ta + .1, t); b.rotation.x = lk * (.2 + .03 * Math.sin(t * 11));
      const chew = t > ta ? .12 + .25 * (Math.sin(t * 22) * .5 + .5) : 0; r.p.expr({ brows: [.4, .4], lid: .45, mouth: chew }); };
  },
  // L12 "One point three."
  disp_d(c) {
    const r = world(c, { mono: false }); const to = P.w(c, 'one', 0, .05), th = P.w(c, 'three', 0, .6); const b = r.p.userData.body;
    for (let i = 0; i < 6; i++) { const q = box(.12, .07, .1, mat('#ff8a1c', { rough: .6 })); const a = i * 2.1; q.position.set(SC[0] + .6 + Math.sin(a) * (.3 + i * .08), PT + .03, SC[1] + 2.4 + Math.cos(a) * .25); q.rotation.y = a; q.castShadow = true; c.scene.add(q); }
    return t => { twoShot(c, t, r, { dist: 11.8, az: .14, push: .07 }); r.sc.userData.show(t < Math.max(.12, to - .05) ? '1.2' : '1.3');
      r.p.idle(t); b.scale.set(1.06, b.scale.y * 1.03, 1.05); r.p.expr({ brows: [.5, .5], lid: .3, mouth: t < .6 ? .1 + .2 * (Math.sin(t * 22) * .5 + .5) : 0, blink: r.p.blinkAt(t + 2) });
      if (t > th) c.ov.pops.push({ text: '+0.1 kg', color: P.GOLD, x: .5, y: .16, age: t - th, size: 120 }); };
  },
  // L13 "Absolutely worth it."
  nib_end(c) {
    const r = world(c, { mono: false, show: '1.3' }); const b = r.p.userData.body; const s = P.sparkle(c, '#fff6c8', 26, 9); const tw = P.w(c, 'worth', 0, .6);
    for (let i = 0; i < 6; i++) { const q = box(.12, .07, .1, mat('#ff8a1c', { rough: .6 })); const a = i * 2.1; q.position.set(SC[0] + .6 + Math.sin(a) * (.3 + i * .08), PT + .03, SC[1] + 2.4 + Math.cos(a) * .25); q.rotation.y = a; q.castShadow = true; c.scene.add(q); }
    return t => { c.closeup = true; P.pigCam(c, t, r.p, 7.6, .26, { push: .1 });
      r.p.idle(t); b.scale.set(1.08, b.scale.y * 1.04, 1.06); const u = smooth(tw - .2, tw + .2, t); b.rotation.x = -.07 * u;
      r.p.expr({ brows: [.6 * u, -.1], arch: true, lid: .3 + .25 * u, blink: u < .05 ? r.p.blinkAt(t + .4) : 0 });
      const fp = faceOf(r.p); s.position.set(fp.x + .4, fp.y + .9, fp.z); s.visible = t > tw; s.burst((t - tw) * .6 + .05, .8);
      c.fx.grade.fade.value = smooth(c.I.dur - .45, c.I.dur, t); };
  },
};
