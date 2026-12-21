// Lord Nibbleton ep4: "Lord Nibbleton vs The Birthday Candle" — a hay cake, one candle, a flame that does not care.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as P from '/pets/lib.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp } = K;
export const CAPTION_MODE = 'line';

// ---------- layout in the cage (pig scale) ----------
const PG = [-1.6, 2.2], RY = .95;                       // Nibbleton's spot and facing (towards the cake)
const FW = [Math.sin(RY), Math.cos(RY)];                 // his forward on the floor
const CK = [PG[0] + FW[0] * 4.4, PG[1] + FW[1] * 4.4];   // cake centre
const CH = 1.15, CR = 1.25;                              // cake height and radius
const HAT_REST = [-5.55, 2.57];                           // where the hat lands behind him

// ---------- props ----------
function partyHat() {
  const g = new THREE.Group();
  const tex = K.canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#ff5fa2'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23f'; for (let i = -4; i < 12; i++) { x.save(); x.translate(i * 32, 0); x.rotate(.5); x.fillRect(0, -40, 13, 420); x.restore(); } x.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc((i * 71) % w, (i * 113) % h, 6, 0, 7); x.fill(); } });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.25, 28), new THREE.MeshStandardMaterial({ map: tex, roughness: .55 })); cone.position.y = .62; cone.castShadow = true; g.add(cone);
  const pom = sphere(.17, mat('#ffd23f', { rough: .9 }), 12); pom.position.y = 1.28; pom.castShadow = true; g.add(pom);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.49, .05, 8, 28), mat('#ffffff', { rough: .8 })); rim.rotation.x = Math.PI / 2; rim.position.y = .03; g.add(rim);
  return g;
}
const HAT_ON = { p: [-.62, 2.62, .55], r: [.12, 0, .42] };
function wearHat(p) { const h = partyHat(); h.position.set(...HAT_ON.p); h.rotation.set(...HAT_ON.r); p.userData.body.add(h); p.userData.hat = h; return h; }
function hatOnFloor(c) { const h = partyHat(); h.position.set(HAT_REST[0], .5, HAT_REST[1]); h.rotation.set(0, RY, 1.5); c.scene.add(h); return h; }

// hay cake on a plate, cut into 8 slices so it can be eaten slice by slice; candle on top
function cake() {
  const g = new THREE.Group();
  const hay = K.canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#d9b45c'; x.fillRect(0, 0, w, h); const R = K.rng(4); for (let i = 0; i < 900; i++) { x.strokeStyle = ['#e9cc7c', '#b98f3e', '#f2dc98', '#a8822f'][i % 4]; x.lineWidth = 2 + R() * 2; const a = R() * 6.28, l = 14 + R() * 30, px = R() * w, py = R() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l * .5); x.stroke(); } }, [2, 1]);
  const hayM = new THREE.MeshStandardMaterial({ map: hay, roughness: .95 });
  const plate = cyl(CR + .45, CR + .3, .14, mat('#ffffff', { rough: .25, env: 1 }), 40); plate.position.y = .07; plate.receiveShadow = true; plate.castShadow = true; g.add(plate);
  const slices = [];
  for (let i = 0; i < 8; i++) { const s = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(CR, CR, CH, 8, 1, false, i * Math.PI / 4, Math.PI / 4), hayM); m.position.y = .14 + CH / 2; m.castShadow = m.receiveShadow = true; s.add(m);
    const a = i * Math.PI / 4 + Math.PI / 8; const coin = cyl(.2, .2, .08, mat('#ff8a1c', { rough: .5 }), 14); coin.position.set(Math.sin(a) * (CR - .32), .14 + CH + .04, Math.cos(a) * (CR - .32)); coin.castShadow = true; s.add(coin);
    const lf = sphere(.16, mat('#5cbf3e', { rough: .7 }), 8); lf.scale.set(1, .35, 1.6); lf.position.set(Math.sin(a + .35) * (CR - .02), .14 + CH * .55, Math.cos(a + .35) * (CR - .02)); lf.rotation.y = a; s.add(lf);
    g.add(s); slices.push(s); }
  const candle = new THREE.Group(); candle.position.y = .14 + CH; g.add(candle);
  const ctex = K.canvasTex(64, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#4fc3f7'; for (let i = -2; i < 10; i++) { x.save(); x.translate(0, i * 40); x.rotate(-.5); x.fillRect(-20, 0, 120, 14); x.restore(); } });
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .95, 14), new THREE.MeshStandardMaterial({ map: ctex, roughness: .5 })); stick.position.y = .475; stick.castShadow = true; candle.add(stick);
  const wick = cyl(.018, .018, .14, mat('#2a1a10'), 6); wick.position.y = 1.0; candle.add(wick);
  const flame = new THREE.Group(); flame.position.y = 1.03; candle.add(flame);
  const drop = (r, hh) => { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector2(r * Math.sin(Math.PI * Math.pow(u, .75)) * (1 - .35 * u), hh * u)); } return new THREE.LatheGeometry(pts, 20); };
  const fo = new THREE.Mesh(drop(.13, .52), new THREE.MeshBasicMaterial({ color: '#ff9f1c', transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); flame.add(fo);
  const fi = new THREE.Mesh(drop(.07, .3), new THREE.MeshBasicMaterial({ color: '#fff7c8' })); fi.position.y = .02; flame.add(fi);
  const glow = new THREE.PointLight('#ffb347', 5, 9, 1.6); glow.position.y = 1.4; candle.add(glow);
  // smoke puffs (hidden until the candle is out)
  const smoke = []; for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshStandardMaterial({ color: '#d9dde3', transparent: true, opacity: 0, roughness: 1, depthWrite: false })); s.position.y = 1.1; candle.add(s); smoke.push(s); }
  g.userData = { slices, candle, flame, glow, fo, smoke,
    // lean: 0..1 flame bend along the blow direction (local), flick: flicker time
    setFlame(on, t = 0, lean = 0, dir = [1, 0]) { flame.visible = on; glow.intensity = on ? 5 + .8 * Math.sin(t * 17) + .5 * Math.sin(t * 29) : 0;
      const k = new THREE.Vector3(dir[1], 0, -dir[0]).normalize(); flame.quaternion.setFromAxisAngle(k, 1.25 * lean + .05 * Math.sin(t * 13));
      const sy = 1 + .07 * Math.sin(t * 19) + .05 * Math.sin(t * 31) - .25 * lean; flame.scale.set(1 + .2 * lean, Math.max(.4, sy), 1); },
    puff(age) { smoke.forEach((s, i) => { const a = age - i * .12; if (a < 0) { s.material.opacity = 0; return; } s.position.set(Math.sin(i * 2.1 + a * 2) * .18 * a, 1.1 + a * 1.0, Math.cos(i * 1.7) * .1 * a); s.scale.setScalar(.7 + a * .9); s.material.opacity = .55 * clamp(1 - a / 2.2); }); } };
  return g;
}
// cake direction for the flame bend: from Nibbleton to the cake, in the cake's local frame (cake is not rotated)
const BLOW = FW;
const BLOW_SIDE = [Math.sin(RY + .9), Math.cos(RY + .9)];   // bend direction that reads sideways in the cake-side two shots

// decorated cage: balloons, string lights and a birthday banner on the back bars
function party(c, o = {}) {
  const r = P.cageWorld(c);
  const ban = K.sign('HAPPY BIRTHDAY', 12, 2.2, { bg: '#ffffff', color: '#ff5fa2', size: 120, border: '#ffd23f' }); ban.position.set(1.5, 9.2, -7.75); c.scene.add(ban);
  c.scene.add(K.stringLights([-10.6, 11.6, -7.6], [10.6, 11.6, -7.6], 18, 1.0));
  for (const [x, z, col, h] of [[-9.6, -6.6, '#ff5fa2', 6.5], [-8.4, -6.9, '#4fc3f7', 7.6], [9.4, -6.4, '#ffd23f', 7.0]]) { const b = K.balloon(col, h); b.position.set(x, 0, z); c.scene.add(b); }
  const p = P.pig(c, PG[0], PG[1], RY); if (o.hat !== false) wearHat(p);
  let ck = null; if (o.cake !== false) { ck = cake(); ck.position.set(CK[0], 0, CK[1]); c.scene.add(ck); }
  let fh = null; if (o.hat === false && o.hatFloor !== false) fh = hatOnFloor(c);
  return { ...r, p, ck, fh };
}
// close-up on his face that keeps the party hat (on his right side, screen left) in frame
function hatCam(c, t, p, D, push, shake = 0) { p.updateMatrixWorld(true); const e = new THREE.Vector3(-.45, 2.0, 2.0); p.localToWorld(e); const a = p.rotation.y - .62; P.cam(c, t, [e.x + Math.sin(a) * D, e.y + .25, e.z + Math.cos(a) * D], [e.x, e.y - .45, e.z], 34, push, shake); }
// two shot from beyond the cake: candle flame in the foreground, his face behind it
function twoShot(c, t, r, D, push, shake = 0) { const fp = faceOf(r.p), f = flameAt(r.ck); const m = [lerp(f[0], fp.x, .78), lerp(f[1], fp.y, .7), lerp(f[2], fp.z, .78)]; const a = RY - .6;
  P.cam(c, t, [CK[0] + Math.sin(a) * D, 2.9, CK[1] + Math.cos(a) * D], [m[0], m[1] - .3, m[2]], 36, push, shake); c.focusDist = c.camera.position.distanceTo(fp); }
function faceOf(p) { p.updateMatrixWorld(true); const v = new THREE.Vector3(0, 1.92, 2.0); p.localToWorld(v); return v; }
const flameAt = ck => { const v = new THREE.Vector3(); ck.userData.flame.getWorldPosition(v); return [v.x, v.y + .3, v.z]; };

// ---------- living room (human scale) ----------
// the little cage on the table is the cage at 0.2 scale: cage coord (x, z) -> MCAGE + 0.2 * (x, z)
const MC = (x, z) => [P.MCAGE[0] + .2 * x, P.MCAGE[1] + .36, P.MCAGE[2] + .2 * z];
function livingRoom(c, o = {}) {
  const r = P.room(c); r.pig.position.set(...MC(PG[0], PG[1])); r.pig.rotation.y = RY; if (o.hat !== false) wearHat(r.pig);
  let ck = null; if (o.cakeInCage) { ck = cake(); ck.scale.setScalar(.2); ck.position.set(...MC(CK[0], CK[1])); ck.userData.glow.distance = 2; c.scene.add(ck); }
  r.sp.visible = false;
  return { ...r, ck };
}

export const SHOTS = {
  // L0 "Today is my birthday."
  nib_bday(c) {
    const r = party(c); const s = P.sparkle(c, '#fff6c8', 26, 3); const tb = P.w(c, 'birthday', 0, .6);
    return t => { c.closeup = true; hatCam(c, t, r.p, 10.6, .07); r.ck.userData.setFlame(true, t);
      r.p.idle(t); const u = smooth(tb - .1, tb + .3, t); r.p.expr({ brows: [.25 + .35 * u, .25 + .35 * u], lid: .2, blink: r.p.blinkAt(t + 1.4) });
      const hv = new THREE.Vector3(); r.p.userData.hat.getWorldPosition(hv); s.position.set(hv.x, hv.y + 1.2, hv.z); s.visible = t > tb; s.burst((t - tb) * .7 + .05, 1.6); };
  },
  // L1 "The Staff made me a cake."
  staff_cake(c) {
    const r = livingRoom(c); const st = P.STAFF(); st.position.set(...P.ST); st.rotation.y = -.5; c.scene.add(st);
    const ck = cake(); ck.scale.setScalar(.4); c.scene.add(ck); ck.userData.glow.distance = 2.5; ck.userData.glow.intensity = 2;
    return t => { P.cam(c, t, [4.2, 5.4, 9.4], [7.6, 3.5, -3.2], 40);
      st.reset(); st.idle(t); const a = st.userData; a.armR.rotation.x = a.armL.rotation.x = -1.35; a.armR.rotation.z = -.3; a.armL.rotation.z = .3; st.blinkAt(t, 'happy');
      const hR = new THREE.Vector3(), hL = new THREE.Vector3(); st.updateMatrixWorld(true); a.armR.children[1].getWorldPosition(hR); a.armL.children[1].getWorldPosition(hL);
      ck.position.set((hR.x + hL.x) / 2, (hR.y + hL.y) / 2 - .02, (hR.z + hL.z) / 2); ck.userData.setFlame(true, t); ck.userData.glow.intensity = 1.5;
      r.pig.idle(t); r.pig.expr({ brows: [.4, .4] }); };
  },
  // L2 "It is made of hay."
  cake_close(c) {
    const r = party(c); const th = P.w(c, 'hay', 0, .8);
    return t => { c.closeup = true; const f = flameAt(r.ck); P.cam(c, t, [CK[0] - 1.4, 2.6, CK[1] + 5.3], [CK[0], 1.05, CK[1]], 36, .12); c.focusDist = c.camera.position.distanceTo(new THREE.Vector3(CK[0], .9, CK[1] + CR));
      r.ck.userData.setFlame(true, t); r.p.idle(t); r.p.expr({ brows: [.3, .3], blink: r.p.blinkAt(t) }); };
  },
  // L3 "With one candle."
  candle_close(c) {
    const r = party(c); const to = P.w(c, 'one', 0, .3);
    return t => { c.closeup = true; const f = flameAt(r.ck); P.cam(c, t, [f[0] - 1.0, f[1] - .1, f[2] + 3.6], [f[0], f[1] - .2, f[2]], 34, .14); c.focusDist = 3.6;
      r.ck.userData.setFlame(true, t); r.p.idle(t); r.p.expr({ brows: [.3, .3] });
      if (t > to) c.ov.pops.push({ text: '1 CANDLE', color: P.GOLD, x: .5, y: .12, age: t - to, size: 120 }); };
  },
  // L4 "Very thoughtful."
  nib_thought(c) {
    const r = party(c); const tv = P.w(c, 'thoughtful', 0, .4);
    return t => { c.closeup = true; hatCam(c, t, r.p, 10.2, .08); r.ck.userData.setFlame(true, t);
      r.p.idle(t); const k = smooth(tv - .1, tv + .25, t); r.p.userData.body.rotation.x = .07 * Math.sin(clamp((t - tv) / .45) * Math.PI);
      r.p.expr({ brows: [.15 + .45 * k, .15 + .45 * k], lid: .35, blink: r.p.blinkAt(t + 2.2) }); };
  },
  // L5 "I took a deep breath."
  nib_breath(c) {
    const r = party(c); const td = P.w(c, 'deep', 0, .5);
    return t => { c.closeup = true; hatCam(c, t, r.p, 10.6, .05); r.ck.userData.setFlame(true, t);
      r.p.idle(t); const u = smooth(td - .1, td + .9, t); const b = r.p.userData.body; b.scale.set(1 + .14 * u, b.scale.y * (1 + .1 * u), 1 + .08 * u);
      r.p.expr({ brows: [.2 + .4 * u, .2 + .4 * u], lid: .1, blink: u < .02 ? r.p.blinkAt(t) : 0 }); };
  },
  // L6 "I blew."  (two shot: him puffing at the cake, the flame bends and springs back)
  nib_blow(c) {
    const r = party(c); const tb = P.w(c, 'blew', 0, .3);
    return t => { c.closeup = true; twoShot(c, t, r, 9.6, .06);
      r.p.idle(t); const u = smooth(tb - .05, tb + .1, t) * (1 - smooth(tb + .75, tb + 1.0, t)); const b = r.p.userData.body;
      const infl = 1 - smooth(tb, tb + .8, t); b.scale.set(1 + .14 * infl, b.scale.y * (1 + .1 * infl), 1 + .08 * infl);
      r.p.expr({ brows: [.4, .4], lid: .15, mouth: .3 * u });
      const lean = u * (.55 + .1 * Math.sin(t * 25)); r.ck.userData.setFlame(true, t, lean, BLOW_SIDE); };
  },
  // L7 "The flame did not care."
  flame_care(c) {
    const r = party(c); const tc = P.w(c, 'care', 0, .9);
    return t => { c.closeup = true; const f = flameAt(r.ck); P.cam(c, t, [f[0] - .8, f[1] - .45, f[2] + 3.6], [f[0], f[1] - .55, f[2]], 34, .1); c.focusDist = 3.6;
      const lean = .25 * Math.exp(-t * 4) * Math.cos(t * 14); r.ck.userData.setFlame(true, t, Math.max(0, lean), BLOW);
      const s = 1 + .12 * smooth(tc - .2, tc + .2, t); r.ck.userData.flame.scale.multiplyScalar(s); r.p.idle(t); r.p.expr({}); };
  },
  // L8 "I blew harder."
  nib_harder(c) {
    const r = party(c); const th = P.w(c, 'blew', 0, .2);
    return t => { c.closeup = true; const u = smooth(th, th + .15, t);
      twoShot(c, t, r, 9.0, .06, .06 * u);
      r.p.idle(t); const b = r.p.userData.body; const infl = 1 - u; b.scale.set(1 + .16 * infl, b.scale.y * (1 + .12 * infl), 1 + .1 * infl); b.position.x += .05 * Math.sin(t * 60) * u;
      r.p.expr({ brows: [-.6, -.6], frown: u > .5, lid: .1, mouth: .35 * u }); r.ck.userData.setFlame(true, t, u * (.8 + .15 * Math.sin(t * 30)), BLOW_SIDE); };
  },
  // L9 "My hat flew off."
  hat_off(c) {
    const r = party(c); const tf = P.w(c, 'flew', 0, .4); const h = r.p.userData.hat;
    return t => { const mid = [(PG[0] + CK[0]) / 2 - 1.0, 1.25, (PG[1] + CK[1]) / 2 - 1.0]; P.cam(c, t, [mid[0] - 1.6, 4.0, mid[1] + 13.5], [mid[0], mid[1], mid[2]], 42, .04); c.focusDist = c.camera.position.distanceTo(faceOf(r.p));
      r.p.idle(t); const u = clamp((t - tf + .15) / .85); const blow = 1 - smooth(tf + .2, tf + .5, t);
      r.p.expr({ brows: [-.5 * blow + .8 * (1 - blow), -.5 * blow + .8 * (1 - blow)], frown: blow > .5, mouth: .35 * blow + .3 * (1 - blow) * (t > tf + .5 ? 1 : 0), blink: 0 });
      r.ck.userData.setFlame(true, t, .8 * blow, BLOW);
      // hat flies backwards in his local frame (-z), arcs up, tumbles and lands on the bedding
      const e = u * u * (3 - 2 * u);
      h.position.set(lerp(HAT_ON.p[0], -2.6, e), HAT_ON.p[1] + Math.sin(u * Math.PI) * 2.0 - (2.62 - .55) * e, lerp(HAT_ON.p[2], -3.0, e));
      h.rotation.set(HAT_ON.r[0] - 3.4 * e, 0, lerp(HAT_ON.r[2], 1.5, e)); };
  },
  // L10 "The flame still did not care."
  flame_still(c) {
    const r = party(c, { hat: false });
    return t => { c.closeup = true; twoShot(c, t, r, 9.6, .06);
      r.ck.userData.setFlame(true, t, 0, BLOW_SIDE); r.ck.userData.flame.scale.multiplyScalar(1.1);
      r.p.idle(t); r.p.expr({ brows: [-.4, -.4], frown: true, lid: .45 }); };
  },
  // L11a "Then the Staff blew it out."
  staff_blow(c) {
    const r = livingRoom(c, { cakeInCage: true, hat: false }); const st = P.STAFF(); const cw = MC(CK[0], CK[1]); st.position.set(8.6, 0, -4.4); st.rotation.y = -Math.PI / 2 + .5; c.scene.add(st);
    const tb = P.w(c, 'blew', 0, .7); const puffs = [0, 1, 2, 3].map(() => { const q = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false })); c.scene.add(q); return q; });
    return t => { P.cam(c, t, [0.4, 6.6, 6.4], [7.4, 4.9, -4.0], 40, .05);
      st.reset(); st.idle(t); const lean = smooth(tb - .5, tb - .1, t) * (1 - smooth(tb + .6, tb + .9, t)); st.userData.torso.rotation.x = .16 * lean; st.userData.head.rotation.x = -.08 * lean;
      st.updateMatrixWorld(true); const mo = new THREE.Vector3(); st.userData.head.getWorldPosition(mo); puffs.forEach((q, i) => { const a = t - tb + .05 - i * .07; q.visible = a > 0 && a < .7; q.position.set(mo.x - .88 * .95 - a * 4.6, mo.y + .55 - a * .6, mo.z + .48 * .95 - a * 2.7); q.scale.setScalar(.6 + a * 1.5); q.material.opacity = .9 * clamp(1 - a / .75); });
      if (t > tb - .15 && t < tb + .55) st.setFace('shock'); else st.blinkAt(t, 'happy');
      const out = t > tb + .2; r.ck.userData.setFlame(!out, t, smooth(tb - .1, tb + .2, t), [-1, 0]);
      r.ck.userData.glow.intensity = out ? 0 : 1.2; r.ck.userData.puff(out ? t - tb - .2 : -1); r.pig.idle(t); r.pig.expr({ brows: [.6, .6] }); };
  },
  // L11b "In one puff."
  smoke(c) {
    const r = party(c, { hat: false });
    return t => { c.closeup = true; const f = flameAt(r.ck); P.cam(c, t, [f[0] - 1.7, f[1] + .1, f[2] + 5.0], [f[0] + .15, f[1] + .15, f[2]], 36, .1); c.focusDist = 5.3;
      r.ck.userData.setFlame(false, t); r.ck.userData.puff(t + .5); r.p.idle(t); r.p.expr({ brows: [.9, .9], mouth: .3 }); };
  },
  // L12 'She said, "Make a wish."'
  staff_wish(c) {
    const r = livingRoom(c, { cakeInCage: true, hat: false }); const st = P.STAFF(); const cw = MC(CK[0], CK[1]); st.position.set(8.6, 0, -4.4); st.rotation.y = -Math.PI / 2 + .55; c.scene.add(st);
    const tm = P.w(c, 'make', 0, .6);
    return t => { c.closeup = true; P.cam(c, t, [2.4, 6.6, 4.2], [7.9, 5.0, -4.0], 38, .07);
      st.reset(); st.idle(t); st.userData.head.rotation.y = -.25; st.userData.head.rotation.x = .12; const a = st.userData; a.armR.rotation.x = -.5;
      if (t > tm - .05 && t < c.I.lineEnd + .05) st.talk(t, 'happy'); else st.blinkAt(t, 'happy');
      r.ck.userData.setFlame(false, t); r.pig.idle(t); r.pig.expr({}); };
  },
  // L13 "I wished for weaker candles."
  nib_wish(c) {
    const r = party(c, { hat: false }); r.ck.userData.setFlame(false, 0); const s = P.sparkle(c, '#fff6c8', 34, 7); const tw = P.w(c, 'weaker', 0, .7);
    return t => { c.closeup = true; hatCam(c, t, r.p, 10.2, .08);
      r.p.idle(t); const u = smooth(.05, .35, t); r.p.userData.body.rotation.x = -.08 * u; r.p.expr({ brows: [.5 * u, .5 * u], lid: u, blink: u });
      const fp = faceOf(r.p); s.position.set(fp.x, fp.y + 1.6, fp.z); s.visible = t > tw; s.burst((t - tw) * .6 + .05, 1.8); };
  },
  // L14 "Then I ate the cake."
  nib_eat(c) {
    const r = party(c, { hat: false }); const ck = r.ck; const ud = ck.userData; ud.setFlame(false, 0);
    // he has walked up to the cake; candle lies on the plate
    const near = 2.95; r.p.position.set(CK[0] - FW[0] * near, 0, CK[1] - FW[1] * near);
    ud.candle.rotation.set(0, 0, Math.PI / 2); ud.candle.position.set(.35, .2, CR + .28);
    const ta = P.w(c, 'ate', 0, .5);
    // eat order: slices nearest to him first
    const order = [...ud.slices.keys()].sort((a, b) => { const ang = i => { const q = i * Math.PI / 4 + Math.PI / 8; return -(Math.sin(q) * -FW[0] + Math.cos(q) * -FW[1]); }; return ang(a) - ang(b); });
    return t => { const mid = [(r.p.position.x + CK[0]) / 2, 1.3, (r.p.position.z + CK[1]) / 2]; const fp = faceOf(r.p); const lk = [(fp.x + CK[0]) / 2, .9, (fp.z + CK[1]) / 2]; P.cam(c, t, [lk[0] - 3.4, 4.0, lk[2] + 12.5], lk, 40, .06); c.focusDist = c.camera.position.distanceTo(faceOf(r.p));
      const n = Math.floor(clamp((t - ta) / Math.max(.4, c.I.dur - ta - .15)) * 8.0); order.forEach((i, k) => ud.slices[i].visible = k >= n);
      r.p.idle(t); const chew = t > ta ? .12 + .22 * (Math.sin(t * 22) * .5 + .5) : 0; r.p.expr({ brows: [.35, .35], lid: .3, mouth: chew }); r.p.userData.body.rotation.x = t > ta ? .05 * Math.sin(t * 11) + .04 : 0; };
  },
  // L15 "All of it. Happy birthday to me."
  nib_end(c) {
    const r = party(c, { hat: false }); const ud = r.ck.userData; ud.slices.forEach(s => s.visible = false); ud.candle.rotation.set(0, 0, Math.PI / 2); ud.candle.position.set(.35, .2, CR + .28);
    const near = 2.95; r.p.position.set(CK[0] - FW[0] * near, 0, CK[1] - FW[1] * near);
    for (let i = 0; i < 9; i++) { const cr = box(.12, .07, .1, mat('#d9b45c', { rough: .95 })); const a = i * 2.3; cr.position.set(Math.sin(a) * (.3 + i * .09), .17, Math.cos(a) * (.3 + i * .09)); cr.rotation.y = a; r.ck.add(cr); }
    const s = P.sparkle(c, '#fff6c8', 26, 9); const tm = P.w(c, 'me', 0, 1.4), tb = P.w(c, 'happy', 0, .8);
    return t => { c.closeup = true; hatCam(c, t, r.p, 10.0, .1);
      r.p.idle(t); const b = r.p.userData.body; b.scale.set(1.13, b.scale.y * 1.05, 1.08);
      const u = smooth(tb - .1, tb + .3, t); b.rotation.x = -.07 * u; r.p.expr({ brows: [.6 * u, -.1], arch: true, lid: .25 + .3 * u, blink: u < .05 ? r.p.blinkAt(t) : 0 });
      r.p.updateMatrixWorld(true); const mv = new THREE.Vector3(.56, 2.02, 2.3); r.p.localToWorld(mv); s.position.copy(mv); s.visible = t > tm; s.burst((t - tm) * .6 + .05, .8);
      c.fx.grade.fade.value = smooth(c.I.dur - .45, c.I.dur, t); };
  },
};
