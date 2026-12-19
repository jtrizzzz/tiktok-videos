// Lord Nibbleton ep2: "Lord Nibbleton Meets His Rival" — the Staff puts a mirror in the cage.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as P from '/pets/lib.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp } = K;
export const CAPTION_MODE = 'line';

// ---------- the mirror (cage scale). Glass faces +z; opening MW x MH, bottom at MY0 ----------
const MX = -2.0, MZ = -1.5, MW = 6.0, MH = 5.0, MY0 = .75, FW = .42;
const GZ = MZ + .02;                       // glass plane z
function mirror(o = {}) {
  const g = new THREE.Group();
  const gold = mat('#d6a536', { metal: .55, rough: .34 }), wood = mat('#8a5a36', { rough: .7 });
  const yc = MY0 + MH / 2;
  const pc = (w, h, d, x, y) => { const b = box(w, h, d, gold, .1); b.position.set(x, y, 0); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  pc(MW + 2 * FW, FW, .5, 0, MY0 + MH + FW / 2); pc(MW + 2 * FW, FW, .5, 0, MY0 - FW / 2);
  for (const s of [-1, 1]) pc(FW, MH + 2 * FW, .5, s * (MW / 2 + FW / 2), yc);
  const crest = sphere(.42, gold, 16); crest.position.set(0, MY0 + MH + FW + .28, 0); crest.castShadow = true; g.add(crest);
  for (const s of [-1, 1]) { const sc = sphere(.26, gold, 12); sc.position.set(s * (MW / 2 + FW / 2), MY0 + MH + FW + .1, 0); g.add(sc); }
  for (const s of [-1, 1]) { const ft = box(.5, MY0 - FW + .05, .9, gold, .08); ft.position.set(s * (MW / 2 - .3), (MY0 - FW) / 2, 0); ft.castShadow = true; g.add(ft); }
  const back = box(MW + 2 * FW - .1, MH + 2 * FW - .1, .14, wood, .04); back.position.set(0, yc, -.3); back.castShadow = true; g.add(back);
  let glass;
  if (o.reflect) glass = new Reflector(new THREE.PlaneGeometry(MW, MH), { textureWidth: 900, textureHeight: 760, color: '#7f8488', clipBias: .003, multisample: 2 });
  else glass = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), mat('#d9ecf5', { metal: .9, rough: .06, env: 1.8 }));
  glass.position.set(0, yc, .02); g.add(glass);
  // two faint diagonal sheen streaks so it reads as glass (kept inside the opening)
  const shM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .08, depthWrite: false });
  for (const [x, wd] of [[-1.2, .6], [-.1, .28]]) { const st = new THREE.Mesh(new THREE.PlaneGeometry(wd, MH * .8), shM); st.position.set(x, yc, .05); st.rotation.z = .5; g.add(st); }
  g.userData = { glass, yc };
  return g;
}

// extra room walls so the mirror and the side cameras never show empty background
function walls(c, night) {
  const wm = new THREE.MeshStandardMaterial({ color: night ? '#344070' : '#ffcfae', roughness: .95, emissive: night ? '#000000' : '#ffcfae', emissiveIntensity: .32 });
  const lw = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), wm); lw.position.set(-34, 20, 0); lw.rotation.y = Math.PI / 2; c.scene.add(lw);
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), wm); fw.position.set(0, 20, 34); fw.rotation.y = Math.PI; c.scene.add(fw);
  const pic = K.sign('HOME', 9, 6, { bg: '#ffffff', color: '#ff8a80', size: 120, border: '#ff8a80' }); pic.position.set(10, 14, 33.8); pic.rotation.y = Math.PI; c.scene.add(pic);
}
// the cage with the mirror in it
const hutOf = r => r.cg.children.find(o => o.isGroup && Math.abs(o.position.x + 6.2) < .01 && Math.abs(o.position.z + 4.2) < .01);
function mset(c, o = {}) { const r = P.cageWorld(c, o); walls(c, o.night); const m = mirror({ reflect: true }); m.position.set(MX, 0, MZ); c.scene.add(m); return { ...r, m }; }
// Nibbleton looking into the mirror at an angle (facing -x,-z), so his reflection faces the camera on the left
const PP = [0.6, 1.8], PR = Math.atan2(-.6, -.8);
const pigLooking = (c, dz = 0) => P.pig(c, PP[0] + .6 * dz, PP[1] + .8 * dz, PR);
function faceOf(p) { p.updateMatrixWorld(true); const v = new THREE.Vector3(0, 1.92, 2.0); p.localToWorld(v); return v; }
const virt = v => new THREE.Vector3(v.x, v.y, 2 * GZ - v.z);
const onGlass = (C, V) => { const k = (GZ + .06 - C.z) / (V.z - C.z); return [C.x + (V.x - C.x) * k, C.y + (V.y - C.y) * k, GZ + .06]; };
// camera straight on to the reflection (the real pig is out of frame): k = distance, fy = where the face sits
function reflCam(c, t, p, k, o = {}) { const F = faceOf(p), V = virt(F); const fov = o.fov ?? 32;
  const d = new THREE.Vector3(Math.sin(p.rotation.y), 0, -Math.cos(p.rotation.y)); const sw = o.sw ?? 0; const dd = d.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), sw);
  const C = V.clone().addScaledVector(dd, k); C.y += o.up ?? .35; const H = 2 * k * Math.tan(fov * Math.PI / 360);
  const L = [V.x, V.y - (.5 - (o.fy ?? .40)) * H, V.z]; P.cam(c, t, C.toArray(), L, fov, o.push ?? .08);
  const G = onGlass(c.camera.position, V); c.focusDist = c.camera.position.distanceTo(new THREE.Vector3(...G)); return { F, V }; }
// two-shot from the front left: his face in three quarter and the reflection's face in the glass
function twoCam(c, t, p, C, o = {}) { const F = faceOf(p), V = virt(F); const G = onGlass(new THREE.Vector3(...C), V);
  const wf = o.wf ?? .74; const L = [F.x * wf + G[0] * (1 - wf), F.y * wf + G[1] * (1 - wf) - (o.dy ?? .3), F.z * wf + G[2] * (1 - wf)]; P.cam(c, t, C, L, o.fov ?? 52, o.push ?? .06);
  c.focusDist = c.camera.position.distanceTo(new THREE.Vector3(...L)); }

// Staff-scale: a tiny mirror and Nibbleton in the little cage on the table
function miniCage(r) { r.pig.visible = false; const m = mirror({}); m.position.set(MX, 0, MZ); r.mc.add(m); const p = P.nibbleton(); p.position.set(PP[0], 0, PP[1]); p.rotation.y = PR; r.mc.add(p); return { m, p }; }
const QX = MX + .6, QZ = 3.4;   // where he sits when he turns to talk to us (mirror behind him)

export const SHOTS = {
  // L0 "The Staff put a mirror in my cage."
  staff_mirror(c) {
    const r = P.room(c); const st = P.STAFF(); st.position.set(...P.ST); st.rotation.y = -.5; c.scene.add(st); r.pig.expr({});
    const mm = mirror({}); mm.scale.setScalar(.2); c.scene.add(mm);
    return t => { P.cam(c, t, [4.4, 5.6, 9.6], [7.6, 3.1, -3.2], 40);
      st.reset(); st.idle(t); const a = st.userData; a.armR.rotation.x = a.armL.rotation.x = -1.55; a.armR.rotation.z = -.3; a.armL.rotation.z = .3; st.blinkAt(t, 'happy');
      const hR = new THREE.Vector3(), hL = new THREE.Vector3(); st.updateMatrixWorld(true); a.armR.children[1].getWorldPosition(hR); a.armL.children[1].getWorldPosition(hL);
      mm.position.set((hR.x + hL.x) / 2, (hR.y + hL.y) / 2 - 1.0, (hR.z + hL.z) / 2 + .3); mm.rotation.y = st.rotation.y; };
  },
  mirror_land(c) {
    const r = mset(c); const p = P.pig(c, 1.9, 4.0, -1.1); const s = P.sparkle(c, '#fff6c8', 30, 4); const tl = .5;
    return t => { P.cam(c, t, [-0.5, 8.6, 20.0], [-1.1, -0.8, 0], 46, .07); c.focusDist = c.camera.position.distanceTo(faceOf(p)) - 1.5;
      const u = smooth(0, tl, t); const bounce = t > tl ? Math.sin(clamp((t - tl) / .3) * Math.PI) * .25 : 0; r.m.position.y = (1 - u * u) * 11 + bounce;
      p.idle(t); const jump = t > tl ? Math.sin(clamp((t - tl) / .25) * Math.PI) * .35 : 0; p.userData.body.position.y += jump;
      p.expr({ brows: [.7, .7], blink: p.blinkAt(t + .4) });
      s.position.set(MX, r.m.userData.yc + r.m.position.y, MZ + .6); s.visible = t > tl; s.burst((t - tl) * .7 + .05, 2.6); };
  },
  // L1 "Inside it lived another guinea pig."  (the whole mirror, with the other pig inside it)
  refl_reveal(c) {
    const r = mset(c); const p = pigLooking(c); const ta = P.w(c, 'another', 0, .8);
    return t => { c.closeup = true; reflCam(c, t, p, 12.5, { push: .1, sw: -.3, fy: .42, fov: 34 });
      p.idle(t); const perk = smooth(ta, ta + .2, t); p.userData.ears.forEach((e, i) => e.rotation.z += (i ? 1 : -1) * .25 * perk);
      p.expr({ brows: [.3 + .5 * perk, .3 + .5 * perk], blink: p.blinkAt(t + 1.3) }); };
  },
  // L2 "He was wearing my monocle."
  refl_monocle(c) {
    const r = mset(c); const p = pigLooking(c); const tm = P.w(c, 'monocle', 0, .9); const s = P.sparkle(c, '#fff6c8', 26, 5);
    return t => { c.closeup = true; reflCam(c, t, p, 9.4, { push: .12, sw: -.12 });
      p.idle(t); p.expr({ brows: [.1, -.3], lid: .3, blink: p.blinkAt(t + .5) });
      p.updateMatrixWorld(true); const mo = new THREE.Vector3(.56, 2.02, 2.22); p.localToWorld(mo);
      s.position.set(...onGlass(c.camera.position, virt(mo))); s.visible = t > tm; s.burst((t - tm) * .7 + .05, .9); };
  },
  // L3 "And my bow tie."
  refl_bowtie(c) {
    const r = mset(c); const p = pigLooking(c); const tb = P.w(c, 'bow', 0, .5); const s = P.sparkle(c, '#cfe0ff', 24, 6);
    return t => { c.closeup = true; reflCam(c, t, p, 9.6, { push: .1, sw: .1, fy: .36, up: .1 });
      p.idle(t); p.expr({ brows: [-.3, -.3], lid: .35, blink: p.blinkAt(t + 1.9) });
      p.updateMatrixWorld(true); const bt = new THREE.Vector3(0, .88, 2.12); p.localToWorld(bt);
      s.position.set(...onGlass(c.camera.position, virt(bt))); s.visible = t > tb; s.burst((t - tb) * .7 + .05, .55); };
  },
  // L4 "Bold."  (he turns to us; the mirror behind him)
  nib_bold(c) {
    const r = mset(c); const p = P.pig(c, QX, QZ, .18);
    return t => { c.closeup = true; P.pigCam(c, t, p, 7.6, .12, { push: .08 });
      p.idle(t); p.expr({ brows: [-.55, -.55], lid: .5, blink: p.blinkAt(t + 2.2) }); };
  },
  // L5 "I raised one eyebrow."  (seen from where the mirror is: he looks straight at his rival)
  nib_brow(c) {
    const r = mset(c); r.m.visible = false; hutOf(r).visible = false; const p = pigLooking(c); const tr = P.w(c, 'raised', 0, .2);
    const fill = new THREE.PointLight('#fff1dc', 30, 16, 1.6); c.scene.add(fill);
    return t => { c.closeup = true; P.pigCam(c, t, p, 7.6, 0, { push: .08 }); fill.position.copy(c.camera.position).add(new THREE.Vector3(0, 2.5, 0));
      p.idle(t); const u = smooth(tr, tr + .3, t); p.expr({ brows: [-.35 * u, 1.0 * u], arch: true, lid: .3 * u, blink: u < .05 ? p.blinkAt(t + .9) : 0 }); };
  },
  // L6 "So did he."
  refl_brow(c) {
    const r = mset(c); const p = pigLooking(c); const td = P.w(c, 'did', 0, .3);
    return t => { c.closeup = true; reflCam(c, t, p, 9.0, { push: .1 });
      p.idle(t); const k = 1 + .3 * Math.sin(clamp((t - td) / .35) * Math.PI); p.expr({ brows: [-.35, 1.0 * k], arch: true, lid: .3 }); };
  },
  // L7 "So I challenged him to a staring contest."  (from the mirror's side again: a slow standoff push-in)
  stare_wide(c) {
    const r = mset(c); r.m.visible = false; hutOf(r).visible = false; const p = pigLooking(c); const ts = P.w(c, 'staring', 0, 1.2);
    const fill = new THREE.PointLight('#fff1dc', 30, 18, 1.6); c.scene.add(fill);
    return t => { c.closeup = true; P.pigCam(c, t, p, 8.4, .2, { push: .22, up: -.2 }); fill.position.copy(c.camera.position).add(new THREE.Vector3(0, 2.5, 0));
      p.idle(t); const u = smooth(.1, .6, t); p.userData.body.rotation.x = .08 * u;
      p.expr({ brows: [-.6 * u, -.6 * u], frown: u > .5, lid: .25 * u });
      if (t >= ts) c.ov.pops.push({ text: 'STARING CONTEST', color: P.GOLD, x: .5, y: .2, age: t - ts, size: 86 }); };
  },
  // L8 "Four hours. Neither of us blinked."
  stare_close(c) {
    const r = mset(c); const p = pigLooking(c); const tf = P.w(c, 'four', 0, .1);
    return t => { c.closeup = true; reflCam(c, t, p, 9.0, { push: .12 });
      p.idle(t); p.userData.body.rotation.x = .08; const tw = Math.sin(t * 31) * .015;
      p.expr({ brows: [-.6, -.6], frown: true, lid: 0 }); p.userData.eyes.forEach(e => e.scale.set(1.12 + tw, 1.18, .62));
      if (t >= tf) c.ov.pops.push({ text: '4 HOURS', color: P.GOLD, x: .5, y: .2, age: t - tf, size: 120 }); };
  },
  // L9 'The Staff said, "That's just you, silly."'
  staff_say(c) {
    const r = P.room(c); const mc = miniCage(r); const st = P.STAFF(); st.position.set(...P.ST); st.rotation.y = -1.0; c.scene.add(st); const tq = P.w(c, "that's", 0, .7);
    return t => { P.cam(c, t, [3.6, 6.0, 9.6], [7.2, 4.2, -3.4], 40);
      st.reset(); st.idle(t); st.point('L'); st.userData.head.rotation.y = -.3;
      if (t > tq - .05 && t < c.I.lineEnd) st.talk(t, 'happy'); else st.blinkAt(t, 'happy'); mc.p.expr({}); };
  },
  // L10 "Me?"
  nib_me(c) {
    const r = mset(c); const p = P.pig(c, QX, QZ, .1);
    return t => { c.closeup = true; P.pigCam(c, t, p, 7.6, -.1, { push: .1 });
      p.idle(t); const u = smooth(0, .2, t); p.userData.body.rotation.x = -.06 * u; p.expr({ brows: [.9 * u, .9 * u], mouth: .3 * u }); };
  },
  // L11 "But he's devastatingly handsome."
  refl_handsome(c) {
    const r = mset(c); const p = pigLooking(c); const s = P.sparkle(c, '#fff6c8', 40, 8); const th = P.w(c, 'handsome', 0, 1.2);
    return t => { c.closeup = true; const { V } = reflCam(c, t, p, 9.6, { push: .14, sw: .08 });
      p.idle(t); p.expr({ brows: [.45, .45], lid: .5 });
      s.position.set(...onGlass(c.camera.position, V.clone().setY(V.y + .3))); s.visible = t > .15; s.burst((t - .15) * .5 + .05, 1.7);
      r.L.key.userData.k0 ??= r.L.key.intensity; r.L.key.intensity = r.L.key.userData.k0 * (1 + .12 * smooth(th - .2, th + .3, t)); };
  },
  // L12 "Oh."
  nib_oh(c) {
    const r = mset(c); const p = P.pig(c, QX, QZ, .1);
    return t => { c.closeup = true; P.pigCam(c, t, p, 7.4, -.05, { push: .12 });
      p.idle(t); p.expr({ brows: [1.0, 1.0], mouth: .32, blink: t > .55 ? Math.sin(clamp((t - .55) / .22) * Math.PI) : 0 }); };
  },
  // L13 "Well. That explains everything."
  nib_explains(c) {
    const r = mset(c); const p = P.pig(c, QX, QZ, .16); const s = P.sparkle(c, '#fff6c8', 24, 9); const te = P.w(c, 'everything', 0, 1.2);
    return t => { c.closeup = true; P.pigCam(c, t, p, 7.4, .08, { push: .1 });
      p.idle(t); const u = smooth(.1, .5, t); p.userData.body.rotation.x = -.07 * u; p.expr({ brows: [.6 * u, -.1], arch: true, lid: .55 * u, blink: u < .05 ? p.blinkAt(t) : 0 });
      p.updateMatrixWorld(true); const mv = new THREE.Vector3(.56, 2.02, 2.3); p.localToWorld(mv); s.position.copy(mv); s.visible = t > te; s.burst((t - te) * .6 + .05, .8);
      c.fx.grade.fade.value = smooth(c.I.dur - .45, c.I.dur, t); };
  },
};
