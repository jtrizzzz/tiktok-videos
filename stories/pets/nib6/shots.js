// Lord Nibbleton ep6: "Lord Nibbleton Opens His Present" — a gift with a giant gold bow, a velvet cushion, and the box.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as P from '/pets/lib.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp } = K;
export const CAPTION_MODE = 'line';

// ---------- layout in the cage (pig scale, bedding top y 0) ----------
const GB = [-3.0, 1.8];                 // gift box centre
const BW = 5.6, BD = 5.0, BH = 1.25, WT = .16, FLOOR = .12;
const LW = BW + .24, LD = BD + .24, LH = .45, LID_Y = BH + LH / 2 - .12;
const SIDE = [1.5, 4.4], SIDE_RY = -.4;  // Nibbleton beside the box
const LID_OFF = [7.6, 4.6];               // where the lid lands
const CW = 3.8, CH = 1.0, CD = 3.4;       // cushion
const CUSH_IN = [GB[0], FLOOR + CH / 2, GB[1]], CUSH_OUT = [-6.1, CH / 2 - .04, 6.5];
const ON_CUSH = FLOOR + CH - .06;          // pig root height sitting on the cushion

// ---------- props ----------
const wrapTex = () => K.canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#d32f3f'; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const cx = i * 32 + (j % 2) * 16 + 8, cy = j * 32 + 8; x.beginPath(); x.arc(cx, cy, 3.2, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(255,214,90,.9)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const cx = i * 32 + ((j + 1) % 2) * 16 + 8, cy = j * 32 + 24; x.fillRect(cx - 4, cy - 1, 8, 2); x.fillRect(cx - 1, cy - 4, 2, 8); } }, [2, 2]);
const GOLDM = () => mat('#e8b923', { metal: .7, rough: .3, env: 1.3 });
function bow(s = 1) { const g = new THREE.Group(); const m = GOLDM();
  for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(.55, .17, 12, 28), m); l.scale.set(1.25, 1, .7); l.position.set(sx * .62, .5, 0); l.rotation.set(0, 0, sx * .35); l.castShadow = true; g.add(l); }
  const knot = sphere(.3, m, 16); knot.scale.set(1, .9, .8); knot.position.y = .32; g.add(knot);
  for (const sx of [-1, 1]) { const tl = box(.34, .05, 1.2, m, .02); tl.position.set(sx * .4, .05, .55); tl.rotation.set(0, sx * .5, 0); g.add(tl); }
  g.scale.setScalar(s); return g; }
// open box (floor + 4 walls) and a separate lid with the ribbon and the bow
function giftBox() {
  const paper = mat('#ffffff', { rough: .45, map: wrapTex() }), rib = GOLDM(), inner = mat('#fff3e6', { rough: .9 });
  const g = new THREE.Group();
  const fl = box(BW, FLOOR, BD, paper, .03); fl.position.y = FLOOR / 2; g.add(fl);
  const tissue = box(BW - 2 * WT - .05, .04, BD - 2 * WT - .05, inner); tissue.position.y = FLOOR + .02; g.add(tissue);
  for (const s of [-1, 1]) { const wz = box(BW, BH, WT, paper, .03); wz.position.set(0, BH / 2, s * (BD / 2 - WT / 2)); g.add(wz); const wx = box(WT, BH, BD - 2 * WT, paper, .03); wx.position.set(s * (BW / 2 - WT / 2), BH / 2, 0); g.add(wx);
    const rz = box(.5, BH + .01, WT + .04, rib); rz.position.set(0, BH / 2, s * (BD / 2 - WT / 2)); g.add(rz); const rx = box(WT + .04, BH + .01, .5, rib); rx.position.set(s * (BW / 2 - WT / 2), BH / 2, 0); g.add(rx); }
  const lid = new THREE.Group(); const lb = box(LW, LH, LD, paper, .05); lid.add(lb);
  const r1 = box(.5, LH + .02, LD + .02, rib); lid.add(r1); const r2 = box(LW + .02, LH + .02, .5, rib); lid.add(r2);
  const bw = bow(1.15); bw.position.y = LH / 2 - .02; lid.add(bw);
  for (const o of [g, lid]) o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { g, lid };
}
function cushion() { const g = new THREE.Group(); const v = mat('#8e1b3a', { rough: .78, env: .4 }); const b = box(CW, CH, CD, v, .42); g.add(b);
  const pip = GOLDM(); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const k = sphere(.13, pip, 10); k.position.set(x * (CW / 2 - .18), 0, z * (CD / 2 - .18)); g.add(k); const ts = new THREE.Mesh(new THREE.ConeGeometry(.16, .5, 8), pip); ts.position.set(x * (CW / 2 - .05), -.2, z * (CD / 2 - .05)); g.add(ts); }
  const btn = sphere(.16, pip, 10); btn.scale.y = .5; btn.position.y = CH / 2 - .04; g.add(btn);
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; }
function xmasTree(h = 15) { const g = new THREE.Group(); const tr = cyl(.05 * h, .07 * h, .14 * h, mat('#7a4a2c', { rough: .8 }), 10); tr.position.y = .07 * h; g.add(tr);
  const pot = cyl(.13 * h, .1 * h, .12 * h, mat('#c62828', { rough: .5 }), 18); pot.position.y = .06 * h; g.add(pot);
  const green = mat('#2e8b57', { rough: .75, extra: { flatShading: true } });
  for (let i = 0; i < 4; i++) { const r = (.34 - .07 * i) * h, hh = .3 * h; const cn = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 9), green); cn.position.y = .2 * h + i * .18 * h + hh / 2; cn.castShadow = true; g.add(cn); }
  const cols = ['#ff5252', '#ffd54f', '#40c4ff', '#ffffff', '#ff80ab']; const R = K.rng(11);
  for (let i = 0; i < 22; i++) { const lv = R() * .72; const y = .22 * h + lv * h; const r = Math.max(.04, (.36 - .44 * lv)) * h * .92; const a = R() * 6.28; const c = cols[i % cols.length];
    const o = sphere(.022 * h, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .55, roughness: .3 }), 10); o.position.set(Math.cos(a) * r * .8, y - .05 * h, Math.sin(a) * r * .8); g.add(o); }
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? .035 * h : .085 * h; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? st.lineTo(x, y) : st.moveTo(x, y); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: .02 * h, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#ffd54f', emissive: '#ffc107', emissiveIntensity: .7, metalness: .4, roughness: .3 })); star.position.y = .99 * h; g.add(star);
  return g; }
// hide the food bowl so the gift has room
function hideBowl(cg) { cg.traverse(m => { if (m.isMesh && m.material && m.material.color && ['ff9eb5', '9ccc65'].includes(m.material.color.getHexString())) m.visible = false; }); }

// everything in the cage, in cage coordinates. state: lid 'on' | 'off' | 'none', cushion 'in' | 'out' | 'none'
function cageProps(o = {}) { const g = new THREE.Group(); const gb = giftBox(); gb.g.position.set(GB[0], 0, GB[1]); g.add(gb.g); g.add(gb.lid);
  const lid = o.lid || 'on'; gb.lid.visible = lid !== 'none'; if (lid === 'on') gb.lid.position.set(GB[0], LID_Y, GB[1]); else { gb.lid.position.set(LID_OFF[0], LH / 2, LID_OFF[1]); gb.lid.rotation.y = .1; }
  const cu = cushion(); g.add(cu); const cs = o.cushion || 'in'; cu.visible = cs !== 'none'; if (cs === 'in') cu.position.set(...CUSH_IN); else { cu.position.set(...CUSH_OUT); cu.rotation.y = .25; }
  return { g, lid: gb.lid, cu, box: gb.g }; }
function world(c, o = {}) {
  const r = P.cageWorld(c); hideBowl(r.cg);
  const tree = xmasTree(15); tree.position.set(-2.5, -2.4, -12.6); c.scene.add(tree);
  const pr = cageProps(o); c.scene.add(pr.g);
  const at = o.pig || 'side'; const p = P.pig(c, 0, 0, 0);
  if (at === 'side') { p.position.set(SIDE[0], 0, SIDE[1]); p.rotation.y = SIDE_RY; } else if (at === 'box') p.position.set(GB[0], FLOOR, GB[1]); else p.position.set(GB[0], ON_CUSH, GB[1]);
  return { ...r, ...pr, p };
}
const faceOf = p => { p.updateMatrixWorld(true); const v = new THREE.Vector3(0, 1.92, 2.0); p.localToWorld(v); return v; };
// camera on any point: D distance, az swing, up height, fy where the point sits (fraction from the top)
function aim(c, t, Pt, D, az, o = {}) { const fov = o.fov ?? 34; const H = 2 * D * Math.tan(fov * Math.PI / 360);
  P.cam(c, t, [Pt[0] + Math.sin(az) * D, Pt[1] + (o.up ?? 1), Pt[2] + Math.cos(az) * D], [Pt[0], Pt[1] - (.5 - (o.fy ?? .42)) * H, Pt[2]], fov, o.push ?? .06);
  if (o.focus) c.focusDist = c.camera.position.distanceTo(o.focus); }

// ---------- living room (human scale): the little cage is the cage at 0.2 scale ----------
const MC = (x, z, y = 0) => [P.MCAGE[0] + .2 * x, P.MCAGE[1] + .36 + .2 * y, P.MCAGE[2] + .2 * z];
function livingRoom(c, o = {}) {
  const r = P.room(c); r.sp.visible = false; r.pig.rotation.y = 0;
  const tree = xmasTree(4.2); tree.position.set(11.8, 0, -11.2); c.scene.add(tree);
  hideBowl(r.mc);
  if (o.props) { const pr = cageProps(o.props); pr.g.scale.setScalar(.2); pr.g.position.set(...MC(0, 0)); c.scene.add(pr.g); }
  const at = o.pig || 'free'; if (at === 'box') r.pig.position.set(...MC(GB[0], GB[1], FLOOR)); else r.pig.position.set(...MC(SIDE[0], SIDE[1]));
  return r;
}
const handOf = (st, side) => { const v = new THREE.Vector3(); st.updateMatrixWorld(true); st.userData[side].children[1].getWorldPosition(v); return v; };

export const SHOTS = {
  // L0 "The Staff gave me a present."
  staff_gift(c) {
    const r = livingRoom(c); const st = P.STAFF(); st.position.set(...P.ST); st.rotation.y = -.5; c.scene.add(st);
    const gb = giftBox(); const gift = new THREE.Group(); gift.add(gb.g); gb.lid.position.y = LID_Y; gift.add(gb.lid); gift.scale.setScalar(.32); c.scene.add(gift);
    const tp = P.w(c, 'present', 0, .9); const s = P.sparkle(c, '#fff6c8', 22, 5);
    return t => { P.cam(c, t, [4.2, 5.4, 9.4], [7.4, 3.6, -3.2], 40);
      st.reset(); st.idle(t); const a = st.userData; a.armR.rotation.x = a.armL.rotation.x = -1.3; a.armR.rotation.z = -.3; a.armL.rotation.z = .3; st.blinkAt(t, 'happy');
      const hR = handOf(st, 'armR'), hL = handOf(st, 'armL'); gift.position.set((hR.x + hL.x) / 2, (hR.y + hL.y) / 2 - .05, (hR.z + hL.z) / 2); gift.rotation.y = st.rotation.y;
      s.position.set(gift.position.x, gift.position.y + .9, gift.position.z); s.visible = t > tp; s.burst((t - tp) * .6 + .05, 1.0);
      r.pig.idle(t); r.pig.rotation.y = .6; r.pig.expr({ brows: [.4, .4], blink: r.pig.blinkAt(t) }); };
  },
  // L1 "It had a giant gold bow."
  gift_bow(c) {
    const r = world(c); const p = r.p; p.rotation.y = -.65; const tg = P.w(c, 'gold', 0, .7); const s = P.sparkle(c, '#ffe9a0', 30, 7);
    return t => { c.closeup = true; aim(c, t, [-.8, 2.0, 3.6], 19, .2, { up: 2.6, fy: .42, push: .07, focus: [-1.5, 2.3, 2.6] });
      p.idle(t); const k = smooth(tg - .2, tg + .2, t); p.expr({ brows: [.3 + .6 * k, .3 + .6 * k], lid: 0, mouth: .12 * k, blink: k < .05 ? p.blinkAt(t + .9) : 0 });
      p.userData.body.rotation.x = -.08 * k;
      s.position.set(GB[0], LID_Y + 1.6, GB[1]); s.visible = t > tg; s.burst((t - tg) * .6 + .05, 1.8); };
  },
  // L2 "I opened it with great dignity."  (one dignified nudge, the lid pops off and lands on the bedding)
  nib_open(c) {
    const r = world(c); const p = r.p; const to = P.w(c, 'opened', 0, .4); const tg = P.w(c, 'dignity', 0, 1.3); const s = P.sparkle(c, '#fff6c8', 30, 3);
    return t => { aim(c, t, [-.8, 1.6, 3.2], 24, .18, { up: 4.2, fy: .46, push: .05, focus: faceOf(p).toArray() });
      p.idle(t); const n = Math.sin(Math.PI * clamp((t - to + .3) / .45)); p.position.x = SIDE[0] - .25 * n; p.userData.body.rotation.x = .1 * n;
      const k = smooth(tg - .2, tg + .2, t); p.expr({ brows: [.2 + .4 * k, .2 + .4 * k], lid: .2 + .3 * k, blink: p.blinkAt(t + .4) * (1 - k) }); p.userData.body.rotation.x += -.07 * k;
      const u = clamp((t - to) / .95), e = u * u * (3 - 2 * u); const L = r.lid;
      L.position.set(lerp(GB[0], LID_OFF[0], e), lerp(LID_Y, LH / 2, e) + 5.2 * Math.sin(Math.PI * u), lerp(GB[1], LID_OFF[1], e)); L.rotation.set(0, lerp(0, .1 + Math.PI * 2, e), .5 * Math.sin(Math.PI * u));
      s.position.set(GB[0], BH + .4, GB[1]); s.visible = t > to; s.burst((t - to) * .7 + .05, 2.4); };
  },
  // L3 "Inside was a velvet cushion."
  cushion_reveal(c) {
    const r = world(c, { lid: 'off' }); const p = r.p; p.rotation.y = -.7; const tv = P.w(c, 'velvet', 0, .5); const s = P.sparkle(c, '#ffe0f0', 26, 4);
    return t => { c.closeup = true; aim(c, t, [-.9, 1.3, 3.2], 16.5, .2, { up: 7.0, fy: .38, push: .08, focus: [-2.0, 1.2, 2.2] });
      p.idle(t); const k = smooth(tv - .15, tv + .25, t); p.expr({ brows: [.2 + .7 * k, .2 + .7 * k], lid: 0, mouth: .18 * k, blink: k < .05 ? p.blinkAt(t) : 0 });
      r.cu.position.y = CUSH_IN[1] + .12 * Math.sin(Math.PI * clamp((t - tv) / .5));
      s.position.set(GB[0], 1.8, GB[1]); s.visible = t > tv; s.burst((t - tv) * .55 + .05, 1.8); };
  },
  // L4 "Very soft. Very royal."  (two slow approving nods)
  nib_approve(c) {
    const r = world(c, { lid: 'off' }); const p = r.p; p.rotation.y = -.3; const ts = P.w(c, 'soft', 0, .5), tr = P.w(c, 'royal', 0, 1.3);
    return t => { c.closeup = true; P.pigCam(c, t, p, 7.7, .2, { push: .07 });
      p.idle(t); const nod = Math.sin(Math.PI * clamp((t - ts + .1) / .45)) + Math.sin(Math.PI * clamp((t - tr + .1) / .45)); p.userData.body.rotation.x = .1 * nod;
      const k = smooth(ts - .2, ts + .1, t); p.expr({ brows: [.1 + .5 * k, .05], arch: true, lid: .15 + .4 * k, blink: k < .05 ? p.blinkAt(t + 1.4) : 0 }); };
  },
  // L5 "Then I pushed it out."  (a firm shove, the cushion sails over the far wall onto the bedding)
  nib_push(c) {
    const r = world(c, { lid: 'off' }); const p = r.p; p.rotation.y = -.9; const tp = P.w(c, 'pushed', 0, .35); const cu = r.cu;
    return t => { aim(c, t, [-2.4, 1.5, 3.8], 27, .2, { up: 5.0, fy: .47, push: .05, focus: [GB[0], 1.2, GB[1]] });
      p.idle(t); const n = Math.sin(Math.PI * clamp((t - tp + .2) / .5)); p.position.x = SIDE[0] - .3 * n; p.position.z = SIDE[1] - .1 * n; p.userData.body.rotation.x = .15 * n;
      p.expr({ brows: [-.2, -.2], lid: .35, mouth: .2 * n, blink: n > .1 ? 0 : p.blinkAt(t) });
      const u = clamp((t - tp) / .7), e = u * (2 - u); const land = Math.max(0, t - tp - .7);
      cu.position.set(lerp(CUSH_IN[0], CUSH_OUT[0], e), lerp(CUSH_IN[1], CUSH_OUT[1], u) + 3.4 * Math.sin(Math.PI * u), lerp(CUSH_IN[2], CUSH_OUT[2], e));
      cu.rotation.set(0, .25 * u, .9 * Math.sin(Math.PI * u)); const sq = u >= 1 ? .14 * Math.exp(-land * 7) * Math.cos(land * 20) : 0; cu.scale.set(1 + sq, 1 - sq, 1 + sq); };
  },
  // L6 "And climbed into the box."
  nib_climb(c) {
    const r = world(c, { lid: 'off', cushion: 'out' }); const p = r.p; const tc = P.w(c, 'climbed', 0, .15);
    return t => { aim(c, t, [-.9, 1.8, 3.0], 25, .2, { up: 4.4, fy: .46, push: .05, focus: faceOf(p).toArray() });
      const u = clamp((t - tc) / .9), e = smooth(0, 1, u);
      p.position.set(lerp(SIDE[0], GB[0], e), lerp(0, FLOOR, smooth(.6, 1, u)) + 2.4 * Math.sin(Math.PI * clamp((u - .1) / .8)), lerp(SIDE[1], GB[1], e));
      p.rotation.y = u < .5 ? lerp(SIDE_RY, -1.45, smooth(0, .3, u)) : lerp(-1.45, 0, smooth(.55, 1, u));
      p.userData.body.rotation.x = -.15 * Math.sin(Math.PI * clamp((u - .1) / .8));
      p.idle(t); p.expr({ brows: [.3, .3], lid: u >= 1 ? .3 : .1, blink: u >= 1 ? p.blinkAt(t + .2) : 0 }); };
  },
  // L7 'The Staff said, "You prefer the box?"'
  staff_ask(c) {
    const r = livingRoom(c, { props: { lid: 'off', cushion: 'out' }, pig: 'box' }); const st = P.STAFF(); st.position.set(...P.ST); st.rotation.y = -.75; c.scene.add(st);
    const ty = P.w(c, 'you', 0, .7);
    return t => { P.cam(c, t, [4.4, 5.6, 9.6], [7.3, 3.9, -3.4], 40, .05);
      st.reset(); st.idle(t); st.shrug(t); st.userData.head.rotation.y = -.25; if (t > ty - .05 && t < c.I.lineEnd + .05) st.talk(t, 'happy'); else st.blinkAt(t, 'happy');
      r.pig.idle(t); r.pig.expr({ brows: [.2, .2], lid: .3 }); };
  },
  // L8 "I said nothing."
  nib_silent(c) {
    const r = world(c, { lid: 'off', cushion: 'out', pig: 'box' }); const p = r.p;
    return t => { c.closeup = true; P.pigCam(c, t, p, 7.6, -.12, { up: .9, push: .06 });
      p.idle(t); const bl = smooth(.35, .6, t) * (1 - smooth(.85, 1.1, t)); p.expr({ brows: [0, 0], lid: .45 + .45 * bl, mouth: 0 }); };
  },
  // L9 "A lord never explains himself."
  nib_lord(c) {
    const r = world(c, { lid: 'off', cushion: 'out', pig: 'box' }); const p = r.p; const tl = P.w(c, 'lord', 0, .1); const s = P.sparkle(c, '#fff6c8', 16, 9);
    return t => { c.closeup = true; P.pigCam(c, t, p, 9.2, .34, { up: 1.0, push: .07 });
      p.idle(t); const k = smooth(tl, tl + .35, t); p.userData.body.rotation.x = -.09 * k; p.rotation.y = .08 * k;
      p.expr({ brows: [.6 * k, .1], arch: true, lid: .25 + .3 * k, blink: k < .05 ? p.blinkAt(t) : 0 });
      const fp = faceOf(p); s.position.set(fp.x + .55, fp.y + .1, fp.z + .3); s.visible = t > tl + .3; s.burst((t - tl - .3) * .6 + .05, .6); };
  },
  // L10 "So she put the cushion in too."  (it drops in, he hops up and lands on top)
  cushion_drop(c) {
    const r = world(c, { lid: 'off', cushion: 'out', pig: 'box' }); const p = r.p; const tc = P.w(c, 'cushion', 0, .6); const t0 = tc - .25;
    return t => { aim(c, t, [GB[0], 1.6, GB[1]], 17, .16, { up: 5.4, fy: .45, push: .06, focus: [GB[0], 1.8, GB[1] + 1.5] });
      const u = clamp((t - t0) / .75); const cu = r.cu; const d = clamp((t - t0 - .12) / .4);
      cu.rotation.set(0, 0, 0); cu.position.set(...CUSH_IN); cu.position.y = t < t0 + .12 ? 14 : lerp(9, CUSH_IN[1], d * d); cu.visible = t >= t0 + .12;
      const land = Math.max(0, t - t0 - .52); const sq = d >= 1 ? .12 * Math.exp(-land * 7) * Math.cos(land * 18) : 0; cu.scale.set(1 + sq, 1 - sq, 1 + sq);
      p.position.y = lerp(FLOOR, ON_CUSH, smooth(.5, .8, u)) + 2.8 * Math.sin(Math.PI * u);
      p.idle(t); const air = u > 0 && u < 1; p.expr({ brows: air ? [.8, .8] : u >= 1 ? [.3, .3] : [0, 0], lid: air ? 0 : .35, mouth: air ? .35 : 0, blink: !air && u < 1 ? p.blinkAt(t) : 0 }); };
  },
  // L11 "Now it is a palace."
  palace(c) {
    const r = world(c, { lid: 'off', cushion: 'in', pig: 'cushion' }); const p = r.p; const tp = P.w(c, 'palace', 0, .5); const s = P.sparkle(c, '#ffe9a0', 40, 12);
    return t => { aim(c, t, [GB[0] + .3, 2.2, GB[1]], 15, -.28, { up: 3.2, fy: .44, push: .1, focus: faceOf(p).toArray() });
      p.idle(t); p.rotation.y = -.15; const k = smooth(tp - .2, tp + .2, t); p.userData.body.rotation.x = -.08 * k;
      p.expr({ brows: [.3 + .3 * k, .3 + .3 * k], lid: .35, blink: k < .05 ? p.blinkAt(t + .6) : 0 });
      s.position.set(GB[0], 4.4, GB[1]); s.visible = t > tp; s.burst((t - tp) * .55 + .05, 3.2);
      P.popAt(c, 'PALACE', P.GOLD, [GB[0], 5.2, GB[1]], tp, t, 0, 130); };
  },
  // L12 "Merry Christmas to me."
  nib_end(c) {
    const r = world(c, { lid: 'off', cushion: 'in', pig: 'cushion' }); const p = r.p; const tm = P.w(c, 'merry', 0, .2); const s = P.sparkle(c, '#fff6c8', 26, 9);
    return t => { c.closeup = true; P.pigCam(c, t, p, 7.5, .22, { up: .7, push: .1 });
      p.idle(t); const u = smooth(tm, tm + .4, t); p.userData.body.rotation.x = -.06 * u;
      p.expr({ brows: [.6 * u, -.1], arch: true, lid: .3 + .25 * u, blink: u < .05 ? p.blinkAt(t + .4) : 0 });
      const fp = faceOf(p); s.position.set(fp.x + .4, fp.y + .9, fp.z); s.visible = t > tm + .2; s.burst((t - tm - .2) * .6 + .05, .8);
      c.fx.grade.fade.value = smooth(c.I.dur - .45, c.I.dur, t); };
  },
};
