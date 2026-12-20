// Lord Nibbleton ep3: "Lord Nibbleton Gets a Royal Carriage" — floor time, a robot vacuum, a royal tour and a palace.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as P from '/pets/lib.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp } = K;
export const CAPTION_MODE = 'line';

// ---------- the living room at pig scale: P.room built at human scale, then scaled x5 ----------
const S = 5;
function bigRoom(c, o = {}) {
  const before = new Set(c.scene.children); const r = P.room(c);
  const G = new THREE.Group(); G.scale.setScalar(S);
  for (const ch of [...c.scene.children]) { if (before.has(ch)) continue; c.scene.remove(ch); if (ch.isLight || ch === r.L.key.target) continue; G.add(ch); }
  c.scene.add(G); r.pig.visible = false;   // he is out on the floor today, not in the little cage on the table
  const L = K.interiorLook(c.scene, { focus: o.focus || [0, 0, 0], kx: -14, kz: 26, key: 1.95, hemi: 1.02, shadow: o.shadow || 34 });
  return { ...r, G, L };
}
const staff = (c, x, z, ry) => { const st = P.STAFF(); st.scale.setScalar(S); st.position.set(x, 0, z); st.rotation.y = ry; c.scene.add(st); return st; };

// ---------- robot vacuum (pig scale): front is local +z, top at y TOP ----------
const VR = 2.8, TOP = 1.24;
function vacuum() {
  const g = new THREE.Group();
  const shell = cyl(VR, VR, 1.0, mat('#2b2f37', { rough: .32, env: 1.1 }), 56); shell.position.y = .62; g.add(shell);
  const top = cyl(VR - .14, VR - .14, .12, mat('#eef1f5', { rough: .22, env: 1.2 }), 56); top.position.y = 1.18; g.add(top);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(VR - .14, .05, 8, 64), mat('#b9c2cf', { metal: .8, rough: .25 })); trim.rotation.x = Math.PI / 2; trim.position.y = 1.22; g.add(trim);
  const bump = new THREE.Mesh(new THREE.CylinderGeometry(VR + .07, VR + .07, .62, 40, 1, true, -Math.PI * .45, Math.PI * .9), mat('#16181d', { rough: .6, side: THREE.DoubleSide })); bump.position.y = .55; g.add(bump);
  const ledM = new THREE.MeshStandardMaterial({ color: '#0d3a40', emissive: '#3ef0ff', emissiveIntensity: 2.2, roughness: .3 });
  const led = new THREE.Mesh(new THREE.BoxGeometry(1.0, .06, .16), ledM); led.position.set(0, 1.25, VR - .45); g.add(led);
  const brushes = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(s * 1.75, .07, 1.95); for (let i = 0; i < 3; i++) { const arm = box(1.25, .04, .07, mat('#ffffff', { rough: .8 }), .01); arm.position.x = .55; const a = new THREE.Group(); a.rotation.y = i * 2.094; a.add(arm); b.add(a); } g.add(b); return b; });
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); led.castShadow = false;
  g.userData = { led, ledM, brushes, step(t, on = 1) { brushes.forEach((b, i) => b.rotation.y = (i ? -1 : 1) * t * 14 * on); }, light(col, v) { ledM.emissive.set(col); ledM.emissiveIntensity = v; } };
  return g;
}
function dock() {
  const g = new THREE.Group(); const white = mat('#f4f6f9', { rough: .3, env: 1 }), dark = mat('#23262d', { rough: .4 });
  const plate = box(6.4, .22, 3.2, dark, .08); plate.position.set(0, .11, 1.0); g.add(plate);
  const tower = box(5.2, 3.9, 1.7, white, .35); tower.position.set(0, 1.95, -.65); g.add(tower);
  const face = box(3.6, 1.5, .1, dark, .05); face.position.set(0, 2.2, .22); g.add(face);
  const ledM = new THREE.MeshStandardMaterial({ color: '#0f3a1a', emissive: '#4dff7a', emissiveIntensity: 0, roughness: .3 });
  const led = new THREE.Mesh(new THREE.CircleGeometry(.2, 20), ledM); led.position.set(0, 2.2, .28); g.add(led);
  for (const s of [-1, 1]) { const ct = box(.5, .06, .9, mat('#d8b65a', { metal: .8, rough: .3 }), .02); ct.position.set(s * 1.1, .25, 1.2); g.add(ct); }
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.userData = { set(v) { ledM.emissiveIntensity = 2.6 * v; } };
  return g;
}
const ride = (p, v) => { p.position.set(v.position.x, v.position.y + TOP, v.position.z); p.rotation.y = v.rotation.y; };
function faceOf(p) { p.updateMatrixWorld(true); const v = new THREE.Vector3(0, 1.92, 2.0); p.localToWorld(v); return v; }

// key places on the big floor
const P0 = [14, 16];                 // floor time spot
const V0 = [7.5, 16];                // where the carriage parks in front of him
const DK = [62, -62.3];              // charging dock against the back wall, right of the table
const DOCKED = DK[1] + 3.0;          // vacuum centre z when docked

export const SHOTS = {
  // L0 "The Staff let me out for floor time."
  staff_floor(c) {
    const r = bigRoom(c, { focus: [22, 0, 4], shadow: 50 }); const st = staff(c, 30, -4, -.5); const p = P.pig(c, P0[0], P0[1], -.25);
    return t => { P.cam(c, t, [4, 15, 64], [21, 12.5, -1], 40, .06);
      st.reset(); st.idle(t); const a = st.userData; a.armR.rotation.x = a.armL.rotation.x = -.55; st.blinkAt(t, 'happy');
      p.idle(t); p.expr({ brows: [.3, .3], lid: .2, blink: p.blinkAt(t + .7) }); };
  },
  // L1 "Then a carriage rolled up."
  vac_arrive(c) {
    const r = bigRoom(c, { focus: [10, 0, 14], shadow: 30 }); const p = P.pig(c, P0[0], P0[1], -Math.PI / 2); const v = vacuum(); c.scene.add(v);
    const tc = P.w(c, 'carriage', 0, .3);
    return t => { P.cam(c, t, [-2.5, 4.4, 28], [11.2, 1.5, 14.5], 44, .05);
      const u = 1 - Math.pow(1 - clamp((t - tc + .25) / 1.1), 3); v.position.set(V0[0], 0, lerp(-6, V0[1], u)); v.rotation.y = 0; v.userData.step(t);
      v.userData.light('#3ef0ff', 1.6 + .8 * Math.sin(t * 6));
      p.idle(t); const k = smooth(tc + .5, tc + .8, t); p.expr({ brows: [.8 * k, .8 * k], blink: k < .05 ? p.blinkAt(t + 1.1) : 0 }); };
  },
  // L2 "No horses. No driver."
  vac_close(c) {
    const r = bigRoom(c, { focus: [8, 0, 16], shadow: 24 }); const p = P.pig(c, P0[0], P0[1], -Math.PI / 2); const v = vacuum(); v.position.set(V0[0], 0, V0[1]); c.scene.add(v);
    return t => { c.dof = true; P.cam(c, t, [V0[0] - 5.2, 2.8, V0[1] + 7.6], [V0[0] - .2, .7, V0[1]], 38, .1);
      v.userData.step(t, .25); v.userData.light('#3ef0ff', 1.6 + .8 * Math.sin(t * 6)); p.idle(t); p.expr({ brows: [.5, .5] }); };
  },
  // L3 "Very modern."
  nib_modern(c) {
    const r = bigRoom(c, { focus: [12, 0, 16], shadow: 22 }); const p = P.pig(c, P0[0], P0[1], -Math.PI / 2); const v = vacuum(); v.position.set(V0[0], 0, V0[1]); c.scene.add(v);
    const tm = P.w(c, 'modern', 0, .3);
    return t => { c.closeup = true; P.pigCam(c, t, p, 7.6, 1.0, { push: .08 }); v.userData.light('#3ef0ff', 1.6 + .8 * Math.sin(t * 6));
      p.idle(t); const k = smooth(tm - .1, tm + .25, t); p.userData.body.rotation.x = .07 * Math.sin(clamp((t - tm) / .4) * Math.PI);
      p.expr({ brows: [.2 + .5 * k, .2 + .5 * k], lid: .15, blink: p.blinkAt(t + 2.0) }); };
  },
  // L4 "Clearly, it was sent for me."
  nib_sent(c) {
    const r = bigRoom(c, { focus: [12, 0, 16], shadow: 22 }); const p = P.pig(c, P0[0], P0[1], -Math.PI / 2 + .35); const v = vacuum(); v.position.set(V0[0], 0, V0[1]); c.scene.add(v);
    const tm = P.w(c, 'me', 0, 1.0);
    return t => { c.closeup = true; P.pigCam(c, t, p, 7.4, .45, { push: .08 });
      p.idle(t); const u = smooth(.1, .45, t); p.userData.body.rotation.x = -.06 * u; p.expr({ brows: [.55 * u, -.15 * u], arch: true, lid: .5 * u, blink: u < .05 ? p.blinkAt(t) : 0 }); };
  },
  // L5 "So I climbed aboard."
  nib_climb(c) {
    const r = bigRoom(c, { focus: [10, 0, 16], shadow: 24 }); const p = P.pig(c, P0[0], P0[1], -Math.PI / 2); const v = vacuum(); v.position.set(V0[0], 0, V0[1]); c.scene.add(v);
    const th = P.w(c, 'climbed', 0, .3);
    return t => {
      p.idle(t); const u = smooth(th, th + .45, t);
      p.position.set(lerp(P0[0], V0[0], u), TOP * u + Math.sin(u * Math.PI) * 1.4, lerp(P0[1], V0[1], u)); p.rotation.y = lerp(-Math.PI / 2, 0, smooth(th, th + .5, t));
      const land = t > th + .45 ? Math.sin(clamp((t - th - .45) / .25) * Math.PI) : 0; p.userData.body.scale.y *= 1 - .08 * land;
      p.expr({ brows: [.4, .4], lid: .25 * smooth(th + .7, th + 1, t), blink: p.blinkAt(t + .4) }); const lx = lerp(11.2, 7.4, smooth(th, th + .6, t)); P.cam(c, t, [lx + .2, 4.8, 31], [lx, 1.8, 16], 46, .06); v.userData.light('#3ef0ff', 1.6 + .8 * Math.sin(t * 6)); };
  },
  // L6 "It took me on a royal tour of the living room."  (high wide: gliding across the floor toward us)
  tour_wide(c) {
    const r = bigRoom(c, { focus: [18, 0, 6], shadow: 60 }); const p = P.pig(c, 0, 0); const v = vacuum(); c.scene.add(v); const tr = P.w(c, 'royal', 0, .8);
    return t => { c.wide = true; P.cam(c, t, [12, 21, 54], [21, 1, 20], 36, .08);
      const th = lerp(1.25, .35, t / c.I.dur); v.position.set(5 + 26 * Math.sin(th), 0, -2 + 26 * Math.cos(th)); v.rotation.y = th - Math.PI / 2; v.userData.step(t); v.userData.light('#3ef0ff', 2);
      ride(p, v); p.idle(t); p.expr({ brows: [.35, .35], lid: .35 }); };
  },
  // L7 "Past the sofa."
  tour_sofa(c) {
    const r = bigRoom(c, { focus: [-36, 0, -32], shadow: 30 }); const p = P.pig(c, 0, 0); const v = vacuum(); c.scene.add(v);
    return t => { c.closeup = true; v.position.set(lerp(-28, -42, t / c.I.dur), 0, -29); v.rotation.y = -Math.PI / 2; v.userData.step(t); v.userData.light('#3ef0ff', 2);
      ride(p, v); P.pigCam(c, t, p, 11, 1.0, { push: 0 }); p.idle(t); p.expr({ brows: [.3, .3], lid: .45, blink: p.blinkAt(t + .9) }); };
  },
  // L8 "Under the table."  (low, from in front of the table: the table top overhead)
  tour_table(c) {
    const r = bigRoom(c, { focus: [16, 0, -22], shadow: 40 }); const p = P.pig(c, 0, 0); const v = vacuum(); c.scene.add(v);
    return t => { c.wide = true; const x = lerp(2, 14, t / c.I.dur); v.position.set(x, 0, -25.5); v.rotation.y = Math.PI / 2 - .12; v.userData.step(t); v.userData.light('#3ef0ff', 2);
      ride(p, v); P.cam(c, t, [33, 1.4, -24], [14, 1.6, -25.5], 62, 0); c.focusDist = c.camera.position.distanceTo(faceOf(p));
      p.idle(t); p.expr({ brows: [.25, .25], lid: .4, blink: p.blinkAt(t + .3) }); };
  },
  // L9 "Into the same wall. Eleven times."
  tour_wall(c) {
    const r = bigRoom(c, { focus: [-8, 0, -56], shadow: 26 }); const p = P.pig(c, 0, 0); const v = vacuum(); c.scene.add(v);
    const RY = Math.PI - .8, f = [Math.sin(RY), Math.cos(RY)]; const B = [-8, -59.9 + .0];
    const tw = P.w(c, 'wall', 0, .7), te = P.w(c, 'eleven', 0, 1.5);
    // distance back from the wall: drive in, bump at "wall", back up, bump again at "eleven"
    const back = t => t < tw ? 6 * (1 - smooth(tw - 1.0, tw, t)) : t < te ? 1.6 * Math.sin(clamp((t - tw) / (te - tw)) * Math.PI) : 1.6 * Math.sin(clamp((t - te) / .9) * Math.PI) * .8;
    return t => { c.closeup = true; const d = back(t); v.position.set(B[0] - f[0] * d, 0, B[1] - f[1] * d); v.rotation.y = RY; v.userData.step(t); v.userData.light('#3ef0ff', 2);
      ride(p, v); const hit = Math.max(Math.exp(-Math.max(0, t - tw) * 9) * (t >= tw ? 1 : 0), Math.exp(-Math.max(0, t - te) * 9) * (t >= te ? 1 : 0));
      p.userData.body.rotation.x = .12 * hit; p.userData.body.position.z = .25 * hit;
      P.pigCam(c, t, p, 10, -1.05, { push: 0, shake: .12 * hit });
      p.idle(t); p.userData.body.rotation.x = .12 * hit; p.expr({ brows: [-.15, -.15], lid: .45, blink: hit > .3 ? hit : 0 });
      if (t >= te) c.ov.pops.push({ text: '11 TIMES', color: P.GOLD, x: .5, y: .2, age: t - te, size: 120 }); };
  },
  // L10 'The Staff said, "That's a robot vacuum."'
  staff_say(c) {
    const r = bigRoom(c, { focus: [36, 0, -12], shadow: 40 }); const st = staff(c, 43, -17, -1.0); const v = vacuum(); v.position.set(31, 0, -7); v.rotation.y = -.9; c.scene.add(v);
    const p = P.pig(c, 0, 0); ride(p, v); const tq = P.w(c, "that's", 0, .7);
    return t => { P.cam(c, t, [18, 30, 48], [36, 20, -16], 40);
      st.reset(); st.idle(t); st.point('L'); st.userData.armL.rotation.x = -1.05; st.userData.head.rotation.y = -.25; st.userData.head.rotation.x = .12;
      if (t > tq - .05 && t < c.I.lineEnd) st.talk(t, 'happy'); else st.blinkAt(t, 'happy');
      v.userData.light('#3ef0ff', 2); p.idle(t); p.expr({ brows: [.3, .3], lid: .4 }); };
  },
  // L11 "A vacuum?"
  nib_vac(c) {
    const r = bigRoom(c, { focus: [31, 0, -7], shadow: 22 }); const v = vacuum(); v.position.set(31, 0, -7); v.rotation.y = -.9; c.scene.add(v);
    const p = P.pig(c, 0, 0); ride(p, v);
    return t => { c.closeup = true; P.pigCam(c, t, p, 7.5, .1, { push: .1 }); v.userData.light('#3ef0ff', 2);
      p.idle(t); const u = smooth(0, .18, t); p.userData.body.rotation.x = -.07 * u; p.expr({ brows: [1.0 * u, 1.0 * u], mouth: .34 * u, blink: t > .62 ? Math.sin(clamp((t - .62) / .2) * Math.PI) : 0 }); };
  },
  // L12 "Then it parked in its little palace."
  dock(c) {
    const r = bigRoom(c, { focus: [62, 0, -56], shadow: 26 }); const d = dock(); d.position.set(DK[0], 0, DK[1]); c.scene.add(d);
    const v = vacuum(); c.scene.add(v); const p = P.pig(c, 0, 0); const s = P.sparkle(c, '#fff6c8', 30, 6); const tp = P.w(c, 'palace', 0, 1.3), tk = P.w(c, 'parked', 0, .5);
    return t => { const u = 1 - Math.pow(1 - clamp(t / (tk + .5)), 3); v.position.set(DK[0], 0, lerp(DOCKED + 9, DOCKED, u)); v.rotation.y = 0; v.userData.step(t, 1 - u);
      const on = t > tk + .5 ? 1 : 0; v.userData.light(on ? '#4dff7a' : '#3ef0ff', 2); d.userData.set(on ? .6 + .4 * Math.sin(t * 5) : 0);
      ride(p, v); P.cam(c, t, [DK[0] - 3.5, 6.2, DK[1] + 21], [DK[0] + .3, 2.4, DK[1] + 2.5], 40, .08); c.focusDist = c.camera.position.distanceTo(faceOf(p));
      p.idle(t); const k = smooth(tp - .1, tp + .3, t); p.expr({ brows: [.3 + .3 * k, .3], arch: true, lid: .3 + .2 * k, blink: p.blinkAt(t + .5) });
      s.position.set(DK[0], 4.4, DK[1] + .3); s.visible = t > tp; s.burst((t - tp) * .7 + .05, 2.2); };
  },
  // L13 "I live here now."
  nib_end(c) {
    const r = bigRoom(c, { focus: [62, 0, -58], shadow: 22 }); const d = dock(); d.position.set(DK[0], 0, DK[1]); c.scene.add(d); d.userData.set(.8);
    const v = vacuum(); v.position.set(DK[0], 0, DOCKED); c.scene.add(v); v.userData.light('#4dff7a', 2); const p = P.pig(c, 0, 0); ride(p, v);
    const s = P.sparkle(c, '#fff6c8', 24, 9); const tn = P.w(c, 'now', 0, .8);
    return t => { c.closeup = true; P.pigCam(c, t, p, 7.4, -.15, { push: .1 });
      p.idle(t); const u = smooth(.1, .45, t); p.userData.body.rotation.x = -.07 * u; p.expr({ brows: [.6 * u, -.1], arch: true, lid: .55 * u, blink: u < .05 ? p.blinkAt(t) : 0 });
      p.updateMatrixWorld(true); const mv = new THREE.Vector3(.56, 2.02, 2.3); p.localToWorld(mv); s.position.copy(mv); s.visible = t > tn; s.burst((t - tn) * .6 + .05, .8);
      c.fx.grade.fade.value = smooth(c.I.dur - .45, c.I.dur, t); };
  },
};
