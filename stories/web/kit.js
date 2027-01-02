// Toy-world building kit: materials, characters, houses, props, rooms, lighting.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const lerp = (a, b, t) => a + (b - a) * t;

const matCache = new Map();
export function mat(color, o = {}) {
  const nocache = o.unique || o.map;
  const key = nocache ? '' : color + JSON.stringify(o);
  if (!nocache && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.55, metalness: o.metal ?? 0, envMapIntensity: o.env ?? 0.6, ...(o.extra || {}) });
  if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
  if (o.map) m.map = o.map;
  if (!nocache) matCache.set(key, m);
  return m;
}
export function box(w, h, d, m, r = 0) {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, r > .25 ? 6 : 3, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001)) : new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}
export function cyl(rt, rb, h, m, seg = 24) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}
export function sphere(r, m, seg = 24) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg * 3 / 4 | 0), m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}
export function at(o, x, y, z) { o.position.set(x, y, z); return o; }

// ---------- canvas textures ----------
export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.userData.canvas = c; return t;
}
function noise(ctx, w, h, amt, seed = 1) {
  const r = rng(seed), d = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < d.data.length; i += 4) { const n = (r() - .5) * amt; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
  ctx.putImageData(d, 0, 0);
}
export const tex = {
  wood: (base = '#9a6a42', rep = [4, 4]) => canvasTex(512, 512, (x, w, h) => {
    const r = rng(7); x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(${r() * 40 | 0},${r() * 20 | 0},0,${.08 + r() * .12})`; x.fillRect(0, i * 64, w, 64); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, i * 64, w, 3); const o = r() * w; x.fillRect(o, i * 64, 3, 64); }
    noise(x, w, h, 18, 3);
  }, rep),
  grass: (rep = [20, 20]) => canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#4f9a3a'; x.fillRect(0, 0, w, h); noise(x, w, h, 30, 5); }, rep),
  asphalt: (rep = [6, 30]) => canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#3d4250'; x.fillRect(0, 0, w, h); noise(x, w, h, 26, 9); }, rep),
  concrete: (rep = [4, 30]) => canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#b9bcc2'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, w, 3); noise(x, w, h, 14, 11); }, rep),
  wall: (base, rep = [2, 2]) => canvasTex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); noise(x, w, h, 8, 13); }, rep),
  siding: (base, rep = [1, 6]) => canvasTex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, h - 10, w, 10); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, 0, w, 6); noise(x, w, h, 6, 17); }, rep),
  shingles: (base, rep = [6, 6]) => canvasTex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) { x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, j * 64 + 60, w, 4); for (let i = 0; i < 4; i++) x.fillRect(i * 64 + (j % 2) * 32, j * 64, 3, 64); } noise(x, w, h, 12, 19); }, rep),
  radial: (inner = 'rgba(255,210,140,1)', outer = 'rgba(255,180,90,0)') => canvasTex(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, w, h); }),
};

// ---------- face ----------
export function drawFace(x, w, h, kind) {
  x.clearRect(0, 0, w, h);
  const ink = '#1d1a1a';
  const eye = (cx, cy, rx, ry) => { x.fillStyle = ink; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx - rx * .3, cy - ry * .35, rx * .32, ry * .28, 0, 0, Math.PI * 2); x.fill(); };
  const brow = (x1, y1, x2, y2) => { x.strokeStyle = ink; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };
  const L = w * .33, R = w * .67, ey = h * .44;
  x.lineCap = 'round'; x.strokeStyle = ink; x.lineWidth = 13;
  if (kind === 'blink') { brow(L - 30, ey, L + 30, ey); brow(R - 30, ey, R + 30, ey); }
  else if (kind === 'scared' || kind === 'shock') { eye(L, ey, 30, 40); eye(R, ey, 30, 40); brow(L - 34, ey - 70, L + 26, ey - 86); brow(R - 26, ey - 86, R + 34, ey - 70); }
  else if (kind === 'worried') { eye(L, ey, 26, 32); eye(R, ey, 26, 32); brow(L - 32, ey - 52, L + 26, ey - 66); brow(R - 26, ey - 66, R + 32, ey - 52); }
  else if (kind === 'sleep') { x.beginPath(); x.arc(L, ey - 8, 26, .15 * Math.PI, .85 * Math.PI); x.stroke(); x.beginPath(); x.arc(R, ey - 8, 26, .15 * Math.PI, .85 * Math.PI); x.stroke(); }
  else { eye(L, ey, 24, 30); eye(R, ey, 24, 30); brow(L - 28, ey - 56, L + 28, ey - 60); brow(R - 28, ey - 60, R + 28, ey - 56); }
  const my = h * .72;
  x.lineWidth = 12;
  if (kind === 'scared') { x.fillStyle = '#4a1f1f'; x.beginPath(); x.ellipse(w / 2, my + 6, 34, 40, 0, 0, Math.PI * 2); x.fill(); }
  else if (kind === 'shock') { x.fillStyle = '#4a1f1f'; x.beginPath(); x.ellipse(w / 2, my, 22, 26, 0, 0, Math.PI * 2); x.fill(); }
  else if (kind === 'worried') { x.beginPath(); x.arc(w / 2, my + 30, 44, 1.2 * Math.PI, 1.8 * Math.PI); x.stroke(); }
  else if (kind === 'smile') { x.beginPath(); x.arc(w / 2, my - 22, 50, .2 * Math.PI, .8 * Math.PI); x.stroke(); }
  else if (kind === 'sleep') { x.beginPath(); x.moveTo(w / 2 - 22, my); x.lineTo(w / 2 + 22, my); x.stroke(); }
  else { x.beginPath(); x.moveTo(w / 2 - 30, my); x.quadraticCurveTo(w / 2, my + 10, w / 2 + 30, my); x.stroke(); }
}

// ---------- character ----------
export function character(o = {}) {
  const skin = mat(o.skin || '#f2c94c', { rough: .35 });
  const shirt = mat(o.shirt || '#1fa3a8', { rough: .6 });
  const pants = mat(o.pants || '#2c3e66', { rough: .65 });
  const shoes = mat('#26262b', { rough: .5 });
  const g = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 2; g.add(hips);
  const mkLeg = sx => { const p = new THREE.Group(); p.position.set(sx * .5, 0, 0); const leg = box(.96, 1.75, .96, pants, .12); leg.position.y = -.875 + .0; p.add(leg); const shoe = box(1, .3, 1.08, shoes, .1); shoe.position.set(0, -1.85, .04); p.add(shoe); hips.add(p); return p; };
  const legL = mkLeg(-1), legR = mkLeg(1);
  const torso = new THREE.Group(); hips.add(torso);
  const body = box(2, 2, 1, shirt, .14); body.position.y = 1; torso.add(body);
  if (o.hood !== false && o.hoodie) { const pocket = box(1.2, .45, .06, mat(o.shirtDark || '#178286'), .06); pocket.position.set(0, .45, .52); torso.add(pocket); const hood = box(1.5, .5, .5, mat(o.shirtDark || '#178286'), .2); hood.position.set(0, 1.95, -.45); torso.add(hood); }
  const mkArm = sx => { const p = new THREE.Group(); p.position.set(sx * 1.5, 1.8, 0); const arm = box(.92, 1.6, .92, shirt, .14); arm.position.y = -.7; p.add(arm); const hand = box(.86, .5, .86, skin, .2); hand.position.y = -1.7; p.add(hand); torso.add(p); return p; };
  const armL = mkArm(-1), armR = mkArm(1);
  const head = new THREE.Group(); head.position.y = 2.05; torso.add(head);
  const skull = box(1.3, 1.2, 1.2, skin, .42); skull.position.y = .62; head.add(skull);
  const neck = cyl(.35, .35, .2, skin); neck.position.y = 0; head.add(neck);
  // face
  const faceTex = canvasTex(512, 512, (x, w, h) => drawFace(x, w, h, o.face || 'neutral'));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshStandardMaterial({ map: faceTex, transparent: true, roughness: .4, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.position.set(0, .6, .605); head.add(face);
  if (o.glowEyes) { face.visible = false; const em = mat('#ffffff', { emissive: '#e8f2ff', ei: 1.6 }); for (const sx of [-.27, .27]) { const e = sphere(.09, em, 12); e.castShadow = false; e.position.set(sx, .72, .6); e.scale.set(1, .6, .4); e.userData.eye = true; head.add(e); } }
  // hair
  const hm = mat(o.hairColor || '#5a3a22', { rough: .7 });
  if (o.hair === 'messy') {
    const cap = box(1.42, .5, 1.32, hm, .2); cap.position.set(0, 1.18, -.02); head.add(cap);
    const back = box(1.4, .8, .35, hm, .15); back.position.set(0, .85, -.5); head.add(back);
    for (const [x, z, r] of [[-.4, .45, .3], [.1, .5, -.2], [.5, .35, .25], [-.1, .1, .1]]) { const tuft = box(.55, .35, .5, hm, .14); tuft.position.set(x, 1.42, z - .15); tuft.rotation.set(-.3, 0, r); head.add(tuft); }
    const fringe = box(1.3, .28, .25, hm, .1); fringe.position.set(-.1, 1.05, .55); fringe.rotation.z = .12; head.add(fringe);
  } else if (o.hair === 'bun') {
    const cap = box(1.42, .45, 1.32, hm, .2); cap.position.set(0, 1.2, -.02); head.add(cap);
    const back = box(1.42, 1.1, .4, hm, .15); back.position.set(0, .75, -.5); head.add(back);
    const bun = sphere(.38, hm, 16); bun.position.set(0, 1.55, -.3); head.add(bun);
  } else if (o.hair === 'cap') {
    const c = box(1.42, .45, 1.34, mat(o.capColor || '#c0392b'), .2); c.position.set(0, 1.2, 0); head.add(c);
    const brim = box(1.2, .1, .7, mat(o.capColor || '#c0392b'), .04); brim.position.set(0, 1.02, .8); head.add(brim);
  } else if (o.hair === 'bald') { } else {
    const cap = box(1.42, .42, 1.32, hm, .2); cap.position.set(0, 1.2, -.02); head.add(cap);
  }
  g.userData = { hips, torso, head, armL, armR, legL, legR, faceTex, face, mats: { shirt, pants, skin } };
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  g.setFace = k => { if (g.userData._f === k) return; g.userData._f = k; const c = faceTex.userData.canvas; drawFace(c.getContext('2d'), c.width, c.height, k); faceTex.needsUpdate = true; };
  g.setFace(o.face || 'neutral');
  // poses
  g.idle = (t, amt = 1) => { const u = g.userData; u.torso.position.y = Math.sin(t * 2.2) * .03 * amt; u.armL.rotation.x = Math.sin(t * 2.2) * .03 * amt; u.armR.rotation.x = -Math.sin(t * 2.2) * .03 * amt; u.head.rotation.z = Math.sin(t * 1.1) * .03 * amt; };
  g.walk = (t, speed = 1, amp = .7) => { const u = g.userData, s = Math.sin(t * 7 * speed); u.legL.rotation.x = s * amp; u.legR.rotation.x = -s * amp; u.armL.rotation.x = -s * amp * .8; u.armR.rotation.x = s * amp * .8; u.hips.position.y = 2 + Math.abs(Math.cos(t * 7 * speed)) * .12; };
  g.blinkAt = (t, base) => { const ph = t % 3.1; g.setFace(ph < .12 ? 'blink' : base); };
  return g;
}

// ---------- environment pieces ----------
export function house(o = {}) {
  const w = o.w || 12, d = o.d || 10, h = o.h || 7, g = new THREE.Group();
  const wallM = mat(o.color || '#d9cbb4', { map: tex.siding(o.color || '#d9cbb4', [1, 7]), rough: .8, unique: true });
  const base = box(w, h, d, wallM); base.position.y = h / 2; g.add(base);
  const found = box(w + .4, .6, d + .4, mat('#8a8a8a', { rough: .9 })); found.position.y = .3; g.add(found);
  // roof prism
  const rh = o.roofH || 4.2, ov = .8;
  const shape = new THREE.Shape(); shape.moveTo(-w / 2 - ov, 0); shape.lineTo(w / 2 + ov, 0); shape.lineTo(0, rh); shape.lineTo(-w / 2 - ov, 0);
  const rg = new THREE.ExtrudeGeometry(shape, { depth: d + ov * 2, bevelEnabled: false }); rg.translate(0, 0, -(d + ov * 2) / 2);
  const roofM = mat(o.roof || '#5b4a4a', { rough: .85, map: tex.shingles(o.roof || '#5b4a4a', [.25, .25]), unique: true });
  const roof = new THREE.Mesh(rg, roofM); roof.castShadow = roof.receiveShadow = true; roof.position.y = h; g.add(roof);
  const gable = new THREE.Shape(); gable.moveTo(-w / 2, 0); gable.lineTo(w / 2, 0); gable.lineTo(0, rh - .6); gable.lineTo(-w / 2, 0);
  for (const s of [1, -1]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), wallM); gm.position.set(0, h, s * d / 2 * .999); if (s < 0) gm.rotation.y = Math.PI; g.add(gm); }
  if (o.chimney !== false) { const ch = box(1.2, 3, 1.2, mat('#8d4a3a', { rough: .9 })); ch.position.set(w * .28, h + rh * .55, -d * .15); g.add(ch); }
  const trimM = mat(o.trim || '#f4f1ea', { rough: .5 });
  // windows
  const windows = [], winParts = [];
  const litM = () => mat('#ffd08a', { emissive: '#ffb860', ei: 1.6, rough: .2, unique: true });
  const addWin = (x, y, z, ww = 2.2, wh = 2.4) => {
    const fr = box(ww + .4, wh + .4, .3, trimM); fr.position.set(x, y, z); g.add(fr);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), litM()); glass.position.set(x, y, z + .17); g.add(glass);
    const mul = box(.12, wh, .06, trimM); mul.position.set(x, y, z + .2); g.add(mul); const mul2 = box(ww, .12, .06, trimM); mul2.position.set(x, y, z + .2); g.add(mul2);
    const sill = box(ww + .8, .2, .5, trimM); sill.position.set(x, y - wh / 2 - .2, z + .2); g.add(sill);
    windows.push(glass); winParts.push([fr, mul, mul2, sill]);
  };
  addWin(-w * .28, h * .62, d / 2); addWin(w * .28, h * .62, d / 2);
  if (o.second) { addWin(-w * .28, h * .62 + 3.2, d / 2); }
  // door + porch
  const door = box(2, 3.6, .25, mat(o.door || '#7a2e2e', { rough: .45 })); door.position.set(0, 2.4, d / 2 + .05); g.add(door);
  const knob = sphere(.12, mat('#d4af37', { metal: .9, rough: .25 }), 10); knob.position.set(.7, 2.3, d / 2 + .25); g.add(knob);
  const dfr = box(2.5, 4, .2, trimM); dfr.position.set(0, 2.4, d / 2 + .02); g.add(dfr);
  const porch = box(w * .55, .5, 3.2, mat('#a7a39c', { rough: .9 })); porch.position.set(0, .45, d / 2 + 1.6); g.add(porch);
  const step = box(3, .3, 1, mat('#a7a39c', { rough: .9 })); step.position.set(0, .15, d / 2 + 3.6); g.add(step);
  const porchLight = sphere(.25, mat('#fff1c8', { emissive: '#ffd27a', ei: 2.5, unique: true }), 12); porchLight.position.set(1.7, 3.6, d / 2 + .3); porchLight.castShadow = false; g.add(porchLight);
  g.userData = { doorFrame: dfr, windows, winParts, door, porchLight, w, d, h, lit: true };
  g.setLit = (on) => { if (g.userData.lit === on) return; g.userData.lit = on; for (const wi of windows) { wi.material.emissiveIntensity = on ? 1.6 : 0; wi.material.color.set(on ? '#ffd08a' : '#1b2233'); } porchLight.material.emissiveIntensity = on ? 2.5 : 0; porchLight.material.color.set(on ? '#fff1c8' : '#333'); };
  return g;
}

export function lampPost(o = {}) {
  const g = new THREE.Group(), m = mat('#2a2d33', { rough: .4, metal: .6 });
  const pole = cyl(.18, .26, 11, m, 12); pole.position.y = 5.5; g.add(pole);
  const base = cyl(.5, .6, .8, m, 12); base.position.y = .4; g.add(base);
  const arm = box(2.6, .18, .18, m); arm.position.set(1.2, 10.8, 0); g.add(arm);
  const headM = box(1.3, .45, .9, m, .1); headM.position.set(2.4, 10.65, 0); g.add(headM);
  const bulbM = mat('#fff4d6', { emissive: '#ffdd99', ei: 5, unique: true });
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(1.0, .12, .7), bulbM); bulb.position.set(2.4, 10.38, 0); g.add(bulb);
  // fake light pool + volumetric cone
  const pool = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshBasicMaterial({ map: tex.radial('rgba(255,200,120,.75)', 'rgba(255,170,80,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(2.4, .06, 0); g.add(pool);
  const coneTex = canvasTex(64, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,215,150,.0)'); gr.addColorStop(.06, 'rgba(255,215,150,.45)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(4.6, 10.3, 40, 1, true), new THREE.MeshBasicMaterial({ map: coneTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: .32 }));
  cone.position.set(2.4, 10.3 / 2 + .1, 0); g.add(cone);
  g.userData = { bulb, pool, cone, on: 1 };
  g.setOn = (v) => { g.userData.on = v; bulbM.emissiveIntensity = 5 * v; bulbM.color.setScalar(.2 + .8 * v); pool.material.opacity = v; cone.material.opacity = .32 * v; };
  return g;
}

export function tree(o = {}, r = Math.random) {
  const g = new THREE.Group();
  const trunk = cyl(.4, .55, 4, mat('#6b4a2f', { rough: .9 }), 10); trunk.position.y = 2; g.add(trunk);
  const lm = mat(o.leaf || '#5daa3c', { rough: .75 });
  if (o.pine) { for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(3 - i * .7, 3.2, 14), mat(o.leaf || '#2f6b3a', { rough: .8 })); c.castShadow = c.receiveShadow = true; c.position.y = 4 + i * 1.7; g.add(c); } }
  else { for (let i = 0; i < 4; i++) { const s = sphere(1.6 + r() * .9, lm, 18); s.position.set((r() - .5) * 2.2, 5 + r() * 1.8, (r() - .5) * 2.2); g.add(s); } }
  return g;
}

export function car(color = '#c0392b') {
  const g = new THREE.Group(), body = mat(color, { rough: .25, metal: .3, env: 1 });
  const b = box(4.4, 1.3, 8.4, body, .35); b.position.y = 1.25; g.add(b);
  const cab = box(3.8, 1.3, 4.4, body, .35); cab.position.set(0, 2.4, -.5); g.add(cab);
  const glass = mat('#1a2233', { rough: .05, metal: .5, env: 1.2 });
  const ws = box(3.9, 1.0, .1, glass); ws.position.set(0, 2.45, 1.75); g.add(ws);
  const sw = box(3.9, 1.0, 4.0, glass); sw.position.set(0, 2.45, -.5); sw.scale.set(1.0, 1, .98); g.add(sw);
  const wm = mat('#1c1c1f', { rough: .8 });
  for (const [x, z] of [[-2.1, 2.7], [2.1, 2.7], [-2.1, -2.7], [2.1, -2.7]]) { const wh = cyl(.85, .85, .6, wm, 18); wh.rotation.z = Math.PI / 2; wh.position.set(x, .85, z); g.add(wh); }
  const hl = mat('#cfc8b4', { rough: .5 }); for (const x of [-1.4, 1.4]) { const l = box(.9, .35, .1, hl, .05); l.position.set(x, 1.4, 4.22); g.add(l); }
  const tl = mat('#ff3333', { emissive: '#550000', rough: .2 }); for (const x of [-1.5, 1.5]) { const l = box(.8, .3, .1, tl, .05); l.position.set(x, 1.4, -4.22); g.add(l); }
  return g;
}

export function fence(len, m = mat('#f4f1ea', { rough: .6 })) {
  const g = new THREE.Group(); const n = Math.floor(len / .9);
  for (let i = 0; i < n; i++) { const p = box(.4, 2, .2, m, .05); p.position.set(i * .9 - len / 2, 1, 0); g.add(p); }
  const rail = box(len, .25, .15, m); rail.position.set(0, 1.5, -.15); g.add(rail); const rail2 = rail.clone(); rail2.position.y = .6; g.add(rail2);
  return g;
}

// Street with houses on both sides. Street runs along z. Returns refs.
export function street(o = {}) {
  const g = new THREE.Group(), r = rng(o.seed || 42);
  const len = o.len || 220;
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(260, len), mat('#4f9a3a', { map: tex.grass([40, 40]), rough: .95 })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; g.add(grass);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(14, len), mat('#3d4250', { map: tex.asphalt([3, 60]), rough: .85 })); road.rotation.x = -Math.PI / 2; road.position.y = .03; road.receiveShadow = true; g.add(road);
  const lineM = mat('#e8d27a', { rough: .6 });
  for (let z = -len / 2; z < len / 2; z += 8) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.3, 4), lineM); l.rotation.x = -Math.PI / 2; l.position.set(0, .05, z); l.receiveShadow = true; g.add(l); }
  for (const s of [-1, 1]) { const sw = box(4, .3, len, mat('#b9bcc2', { map: tex.concrete([2, 60]), rough: .9 })); sw.position.set(s * 9, .15, 0); g.add(sw); const curb = box(.4, .4, len, mat('#9a9da3')); curb.position.set(s * 7.1, .2, 0); g.add(curb); }
  const palette = ['#e6d3b3', '#b8d4e3', '#f1e3a0', '#d7b8c9', '#c7dcb4', '#e9c39b', '#c9c9d6', '#f2efe6'];
  const roofs = ['#5b4a4a', '#3f4a5a', '#6a3d33', '#4d4d4d', '#2f3e4e'];
  const doors = ['#7a2e2e', '#2e4a7a', '#2e6b4a', '#6b5a2e', '#3a3a3a'];
  const houses = [], lamps = [], cars = [];
  const spacing = o.spacing || 22, n = o.n || 8;
  for (let side of [-1, 1]) for (let i = 0; i < n; i++) {
    const z = (i - (n - 1) / 2) * spacing + (side > 0 ? 0 : spacing * .15);
    const hs = house({ color: palette[(r() * palette.length) | 0], roof: roofs[(r() * roofs.length) | 0], door: doors[(r() * doors.length) | 0], w: 12 + r() * 2, d: 10, h: 6.5 + r() * 1.5, second: r() > .6 });
    hs.position.set(side * 24, 0, z); hs.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(hs); houses.push(hs);
    const walk = box(2.5, .1, 8, mat('#b9bcc2', { rough: .9 })); walk.position.set(side * 15, .05, z); walk.rotation.y = Math.PI / 2; g.add(walk);
    if (r() > .35) { const t = tree({ pine: r() > .6 }, r); t.position.set(side * (14 + r() * 3), 0, z + spacing * .45); t.scale.setScalar(.9 + r() * .3); g.add(t); }
    const f = fence(9); f.position.set(side * 13, 0, z + 7.5); f.rotation.y = Math.PI / 2; if (r() > .5) g.add(f);
    if (i % 2 === 0) { const L = lampPost(); L.position.set(side * 7.8, 0, z + spacing / 2); L.rotation.y = side > 0 ? Math.PI : 0; g.add(L); lamps.push(L); }
    if (r() > .55) { const c = car(['#c0392b', '#2e86de', '#f1c40f', '#27ae60', '#ecf0f1', '#8e44ad'][(r() * 6) | 0]); c.position.set(side * 5, 0, z + (r() - .5) * 8); c.scale.setScalar(.85); g.add(c); cars.push(c); }
  }
  // back rows of trees for depth
  for (let i = 0; i < 40; i++) { const t = tree({ pine: r() > .4 }, r); t.position.set((r() > .5 ? 1 : -1) * (40 + r() * 40), 0, (r() - .5) * len); t.scale.setScalar(1 + r()); g.add(t); }
  g.userData = { houses, lamps, cars };
  return g;
}

// ---------- sky & lighting ----------
export function sky(top, bottom, stars = 0, seed = 3) {
  const t = canvasTex(64, 1024, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.5, bottom); gr.addColorStop(1, bottom); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  });
  const m = new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false });
  const s = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), m);
  const g = new THREE.Group(); g.add(s);
  if (stars) {
    const r = rng(seed), pos = [];
    for (let i = 0; i < stars; i++) { const th = r() * Math.PI * 2, ph = r() * .45 * Math.PI; pos.push(Math.cos(th) * Math.cos(ph) * 560, Math.sin(ph) * 560 + 20, Math.sin(th) * Math.cos(ph) * 560); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#dfe8ff', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: .85 })));
    const moon = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshBasicMaterial({ color: '#f4f1e0', fog: false }));
    moon.position.set(-200, 330, -380); moon.lookAt(0, 0, 0); g.add(moon);
    const halo = new THREE.Mesh(new THREE.CircleGeometry(70, 48), new THREE.MeshBasicMaterial({ map: tex.radial('rgba(200,215,255,.35)', 'rgba(150,170,255,0)'), transparent: true, fog: false, depthWrite: false }));
    halo.position.copy(moon.position).multiplyScalar(.99); halo.lookAt(0, 0, 0); g.add(halo);
  }
  return g;
}

export function nightLights(scene, o = {}) {
  scene.fog = new THREE.FogExp2(o.fog || '#0b1024', o.density ?? .008);
  const hemi = new THREE.HemisphereLight('#6b83c9', '#141826', o.hemi ?? .55); scene.add(hemi);
  const moon = new THREE.DirectionalLight('#9fb4ff', o.moon ?? .9);
  moon.position.set(-60, 90, -40); moon.castShadow = true; setShadow(moon, o.shadowSize || 60); scene.add(moon); scene.add(moon.target);
  return { hemi, moon };
}
export function dayLights(scene, o = {}) {
  scene.fog = new THREE.Fog(o.fog || '#cfe3f2', 80, 360);
  const hemi = new THREE.HemisphereLight('#cfe6ff', '#5c7a3a', o.hemi ?? 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0d6', o.sun ?? 2.6);
  sun.position.set(50, 80, 40); sun.castShadow = true; setShadow(sun, o.shadowSize || 60); scene.add(sun); scene.add(sun.target);
  return { hemi, sun };
}
export function setShadow(l, size, res = 2048) {
  l.shadow.mapSize.set(res, res); const c = l.shadow.camera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 1; c.far = 400; l.shadow.bias = -0.0004; l.shadow.normalBias = .04; l.shadow.radius = 3;
}

// ---------- interior ----------
export function room(o = {}) {
  const g = new THREE.Group(), W = o.w || 24, D = o.d || 20, H = o.h || 12;
  const wallM = mat(o.wall || '#6c7fa6', { map: tex.wall(o.wall || '#6c7fa6'), rough: .9, unique: true });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mat('#8a5a36', { map: tex.wood(o.floor || '#8a5a36', [3, 3]), rough: .55, unique: true })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const back = new THREE.Group(); g.add(back); back.position.z = -D / 2;
  // back wall with window hole
  const wx = o.winX ?? 0, ww = o.winW ?? 7, wy = o.winY ?? 6.2, wh = o.winH ?? 5.5;
  if (o.window !== false) {
    const parts = [[(-W / 2 + (wx - ww / 2)) / 2, H / 2, (wx - ww / 2) + W / 2, H], [((wx + ww / 2) + W / 2) / 2, H / 2, W / 2 - (wx + ww / 2), H], [wx, (wy - wh / 2) / 2, ww, wy - wh / 2], [wx, (H + wy + wh / 2) / 2, ww, H - (wy + wh / 2)]];
    for (const [x, y, w, h] of parts) { const p = box(w, h, .5, wallM); p.position.set(x, y, 0); back.add(p); }
    const trimM = mat('#f1efe8', { rough: .5 });
    for (const [x, y, w, h] of [[wx, wy + wh / 2, ww + .6, .35], [wx, wy - wh / 2, ww + 1.2, .45], [wx - ww / 2, wy, .35, wh], [wx + ww / 2, wy, .35, wh], [wx, wy, .18, wh], [wx, wy, ww, .18]]) { const p = box(w, h, .7, trimM); p.position.set(x, y, .1); back.add(p); }
  } else { const p = box(W, H, .5, wallM); p.position.set(0, H / 2, 0); back.add(p); }
  const left = box(.5, H, D, wallM); left.position.set(-W / 2, H / 2, 0); g.add(left);
  const right = box(.5, H, D, wallM); right.position.set(W / 2, H / 2, 0); g.add(right);
  const ceil = box(W, .5, D, mat('#e8e6e0', { rough: .95 })); ceil.position.set(0, H, 0); g.add(ceil);
  const bm = mat('#f1efe8', { rough: .5 });
  for (const [x, z, w, d] of [[0, -D / 2 + .3, W, .2], [-W / 2 + .3, 0, .2, D], [W / 2 - .3, 0, .2, D]]) { const b = box(w, .6, d, bm); b.position.set(x, .3, z); g.add(b); }
  g.userData = { W, D, H, wallM };
  return g;
}
export function bed(color = '#3b5bb5') {
  const g = new THREE.Group(), wood = mat('#6b4428', { rough: .6 });
  const frame = box(7, 1.4, 11, wood, .15); frame.position.y = .9; g.add(frame);
  const head = box(7.4, 4.6, .6, wood, .2); head.position.set(0, 2.3, -5.4); g.add(head);
  const matt = box(6.6, .9, 10.4, mat('#f3f1ec', { rough: .9 }), .3); matt.position.set(0, 2, .1); g.add(matt);
  const blanket = box(6.9, .6, 7, mat(color, { rough: .85 }), .28); blanket.position.set(0, 2.55, 1.8); g.add(blanket);
  const pillow = box(4.6, .9, 2.2, mat('#ffffff', { rough: .9 }), .4); pillow.position.set(0, 2.7, -4); g.add(pillow);
  return g;
}
export function clock(text = '3:33') {
  const g = new THREE.Group();
  const b = box(2.4, 1.2, 1, mat('#1b1b1f', { rough: .4 }), .12); b.position.y = .6; g.add(b);
  const t = canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#100'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff3b30'; x.font = 'bold 92px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ff2a1a'; x.shadowBlur = 18; x.fillText(text, w / 2, h / 2 + 4); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.0, .9), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 2.2 })); s.position.set(0, .62, .51); g.add(s);
  return g;
}
export function tableLamp(on = 1) {
  const g = new THREE.Group();
  const base = cyl(.5, .7, .3, mat('#d8c7a0'), 16); base.position.y = .15; g.add(base);
  const stem = cyl(.1, .1, 1.8, mat('#d8c7a0'), 8); stem.position.y = 1.1; g.add(stem);
  const shadeM = mat('#fff2d0', { emissive: '#ffcc80', ei: on ? 1.6 : 0, unique: true, rough: .8 });
  const shade = cyl(.6, 1.0, 1.2, shadeM, 20); shade.position.y = 2.2; shade.castShadow = false; g.add(shade);
  const light = new THREE.PointLight('#ffbf73', on ? 40 : 0, 30, 1.6); light.position.y = 2.1; g.add(light);
  g.userData = { shadeM, light };
  g.setOn = v => { shadeM.emissiveIntensity = 1.6 * v; light.intensity = 40 * v; };
  return g;
}
export function note(text, o = {}) {
  const t = canvasTex(1024, 1280, (x, w, h) => {
    x.fillStyle = '#f7f2e3'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(80,120,200,.25)'; x.lineWidth = 3; for (let y = 200; y < h; y += 110) { x.beginPath(); x.moveTo(40, y); x.lineTo(w - 40, y); x.stroke(); }
    x.strokeStyle = 'rgba(220,80,80,.35)'; x.beginPath(); x.moveTo(130, 0); x.lineTo(130, h); x.stroke();
    x.fillStyle = o.ink || '#141a3a'; x.font = `700 ${o.size || 150}px Caveat`; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    const lines = text.split('\n'); lines.forEach((l, i) => { x.save(); x.translate(170, (o.top || 380) + i * 195); x.rotate(-0.03 + i * .01); x.fillText(l, 0, 0); x.restore(); });
    if (o.drip) { x.fillStyle = o.ink || '#141a3a'; x.beginPath(); x.ellipse(420, 600, 10, 60, 0, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(420, 665, 14, 0, Math.PI * 2); x.fill(); }
    noise(x, w, h, 10, 23);
  });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: o.wet ? .5 : .85, metalness: 0, envMapIntensity: o.wet ? .35 : .2 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(4, 5), m); p.receiveShadow = true; p.castShadow = true;
  return p;
}
export function flashlight() {
  const g = new THREE.Group();
  const body = cyl(.2, .2, 1.4, mat('#222', { rough: .3, metal: .5 }), 12); body.rotation.x = Math.PI / 2; g.add(body);
  const headp = cyl(.32, .22, .4, mat('#333', { rough: .3, metal: .6 }), 12); headp.rotation.x = Math.PI / 2; headp.position.z = .85; g.add(headp);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(.28, 16), mat('#fff', { emissive: '#fff8e0', ei: 2.5 })); lens.position.z = 1.06; g.add(lens);
  const spot = new THREE.SpotLight('#fff4dc', 500, 60, .42, .45, 1.6); spot.position.z = 1.1; spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0005;
  const tgt = new THREE.Object3D(); tgt.position.z = 10; g.add(tgt); spot.target = tgt; g.add(spot);
  const beamTex = canvasTex(64, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,240,210,0)'); gr.addColorStop(.7, 'rgba(255,240,210,.18)'); gr.addColorStop(1, 'rgba(255,240,210,.5)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 8, 32, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  beam.rotation.x = -Math.PI / 2; beam.position.z = 1.1 + 4; beam.material.opacity = .2; g.add(beam);
  g.userData = { spot, beam };
  return g;
}
