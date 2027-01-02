// Bright toy-world kit v2: cube-head characters, colorful props, day/night looks.
import * as THREE from 'three';
import { rng, clamp, smooth, ease, lerp, canvasTex, box, cyl, sphere, mat } from '../web/kit.js';
export { rng, clamp, smooth, ease, lerp, canvasTex, box, cyl, sphere, mat };

export const SKIN = { light: '#f3cfa6', tan: '#e0ac7e', brown: '#b07a4f', dark: '#7a4a2c' };

// ---------- faces ----------
// expressions: smile, happy, talkA, talkB, shock, sad, angry, nervous, determined, smug, blink, sleep, chew, yawn, dream
export function drawFace2(x, w, h, k, o = {}) {
  x.clearRect(0, 0, w, h);
  const ink = '#1b1416', L = w * .32, R = w * .68, ey = h * .43;
  const eye = (cx, cy, rx, ry, small) => {
    x.fillStyle = ink; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill();
    if (!small) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx + rx * .25, cy - ry * .38, rx * .38, ry * .3, 0, 0, 7); x.fill(); x.beginPath(); x.arc(cx - rx * .3, cy + ry * .35, rx * .16, 0, 7); x.fill(); }
    if (o.lashes) { x.strokeStyle = ink; x.lineWidth = 9; x.lineCap = 'round'; const s = cx < w / 2 ? -1 : 1; x.beginPath(); x.moveTo(cx + s * rx * .7, cy - ry * .7); x.lineTo(cx + s * rx * 1.25, cy - ry * 1.05); x.stroke(); }
  };
  const brow = (x1, y1, x2, y2, lw = 15) => { x.strokeStyle = o.brow || ink; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };
  const mouthOpen = (cx, cy, rw, rh, tongue = true) => { x.fillStyle = '#5a1a22'; x.beginPath(); x.ellipse(cx, cy, rw, rh, 0, 0, Math.PI); x.lineTo(cx - rw, cy); x.fill(); if (tongue) { x.fillStyle = '#e8607a'; x.beginPath(); x.ellipse(cx, cy + rh * .62, rw * .55, rh * .32, 0, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.fillRect(cx - rw * .7, cy, rw * 1.4, rh * .2); };
  x.lineCap = 'round';
  const my = h * .7;
  switch (k) {
    case 'blink': case 'sleep': case 'dream': case 'yawn': brow(L - 34, ey - 62, L + 30, ey - 64); brow(R - 30, ey - 64, R + 34, ey - 62); x.strokeStyle = ink; x.lineWidth = 12; x.beginPath(); x.arc(L, ey - 6, 30, .15 * Math.PI, .85 * Math.PI); x.stroke(); x.beginPath(); x.arc(R, ey - 6, 30, .15 * Math.PI, .85 * Math.PI); x.stroke(); break;
    case 'shock': eye(L, ey, 30, 44); eye(R, ey, 30, 44); brow(L - 34, ey - 88, L + 30, ey - 100); brow(R - 30, ey - 100, R + 34, ey - 88); break;
    case 'sad': case 'teary': case 'cry': eye(L, ey + 6, 26, 34); eye(R, ey + 6, 26, 34); brow(L - 34, ey - 50, L + 30, ey - 70); brow(R - 30, ey - 70, R + 34, ey - 50); break;
    case 'calm': case 'softsmile': brow(L - 34, ey - 60, L + 30, ey - 64); brow(R - 30, ey - 64, R + 34, ey - 60); x.strokeStyle = ink; x.lineWidth = 12; x.beginPath(); x.arc(L, ey + 8, 28, 1.15 * Math.PI, 1.85 * Math.PI); x.stroke(); x.beginPath(); x.arc(R, ey + 8, 28, 1.15 * Math.PI, 1.85 * Math.PI); x.stroke(); break;
    case 'angry': eye(L, ey + 6, 26, 32); eye(R, ey + 6, 26, 32); brow(L - 36, ey - 70, L + 32, ey - 44, 18); brow(R - 32, ey - 44, R + 36, ey - 70, 18); break;
    case 'determined': eye(L, ey + 4, 26, 30); eye(R, ey + 4, 26, 30); brow(L - 36, ey - 62, L + 32, ey - 48, 18); brow(R - 32, ey - 48, R + 36, ey - 62, 18); break;
    case 'smug': eye(L, ey, 26, 26); eye(R, ey, 26, 32); brow(L - 34, ey - 50, L + 30, ey - 54); brow(R - 30, ey - 72, R + 34, ey - 62); break;
    default: eye(L, ey, 26, 36); eye(R, ey, 26, 36); brow(L - 34, ey - 64, L + 30, ey - 68); brow(R - 30, ey - 68, R + 34, ey - 64);
  }
  x.strokeStyle = ink; x.lineWidth = 12;
  switch (k) {
    case 'happy': case 'talkA': mouthOpen(w / 2, my - 14, k === 'happy' ? 64 : 46, k === 'happy' ? 56 : 44); break;
    case 'talkB': mouthOpen(w / 2, my - 8, 36, 24, false); break;
    case 'chew': x.beginPath(); x.ellipse(w / 2, my, 34, 16, 0, 0, 7); x.fillStyle = '#5a1a22'; x.fill(); break;
    case 'shock': x.fillStyle = '#5a1a22'; x.beginPath(); x.ellipse(w / 2, my + 6, 30, 38, 0, 0, 7); x.fill(); break;
    case 'sad': case 'angry': case 'cry': x.beginPath(); x.arc(w / 2, my + 40, 46, 1.2 * Math.PI, 1.8 * Math.PI); x.stroke(); break;
    case 'teary': case 'softsmile': case 'calm': x.beginPath(); x.arc(w / 2, my - 40, 40, .28 * Math.PI, .72 * Math.PI); x.stroke(); break;
    case 'nervous': x.fillStyle = '#fff'; x.strokeStyle = ink; x.lineWidth = 9; x.beginPath(); x.roundRect(w / 2 - 66, my - 30, 132, 50, 18); x.fill(); x.stroke(); x.beginPath(); x.moveTo(w / 2 - 60, my - 5); x.lineTo(w / 2 + 60, my - 5); x.stroke(); for (const dx of [-30, 0, 30]) { x.beginPath(); x.moveTo(w / 2 + dx, my - 30); x.lineTo(w / 2 + dx, my + 20); x.stroke(); }
      x.fillStyle = '#7ec8ff'; x.beginPath(); x.moveTo(w * .86, h * .18); x.quadraticCurveTo(w * .93, h * .32, w * .86, h * .35); x.quadraticCurveTo(w * .79, h * .32, w * .86, h * .18); x.fill(); break;
    case 'determined': x.beginPath(); x.moveTo(w / 2 - 40, my); x.lineTo(w / 2 + 40, my - 4); x.stroke(); break;
    case 'smug': x.beginPath(); x.moveTo(w / 2 - 40, my); x.quadraticCurveTo(w / 2 + 10, my + 18, w / 2 + 50, my - 18); x.stroke(); break;
    case 'sleep': x.beginPath(); x.moveTo(w / 2 - 20, my); x.lineTo(w / 2 + 20, my); x.stroke(); break;
    case 'yawn': x.fillStyle = '#5a1a22'; x.beginPath(); x.ellipse(w / 2, my, 50, 74, 0, 0, 7); x.fill(); x.fillStyle = '#e8607a'; x.beginPath(); x.ellipse(w / 2, my + 44, 30, 20, 0, 0, 7); x.fill(); break;
    default: x.beginPath(); x.arc(w / 2, my - 34, 52, .22 * Math.PI, .78 * Math.PI); x.stroke();
  }
  if (k === 'teary' || k === 'cry') { x.fillStyle = 'rgba(120,200,255,.95)'; for (const cx of [L + 6, R - 6]) { x.beginPath(); x.moveTo(cx, ey + 44); x.quadraticCurveTo(cx + 16, ey + 84, cx, ey + 96); x.quadraticCurveTo(cx - 16, ey + 84, cx, ey + 44); x.fill(); if (k === 'cry') { x.beginPath(); x.moveTo(cx, ey + 104); x.quadraticCurveTo(cx + 13, ey + 136, cx, ey + 146); x.quadraticCurveTo(cx - 13, ey + 136, cx, ey + 104); x.fill(); } } }
  if (o.blush) { x.fillStyle = 'rgba(255,110,130,.35)'; x.beginPath(); x.ellipse(L - 30, my - 30, 34, 18, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(R + 30, my - 30, 34, 18, 0, 0, 7); x.fill(); }
  if (o.glasses) { x.strokeStyle = '#222'; x.lineWidth = 10; x.beginPath(); x.arc(L, ey, 52, 0, 7); x.stroke(); x.beginPath(); x.arc(R, ey, 52, 0, 7); x.stroke(); x.beginPath(); x.moveTo(L + 52, ey); x.lineTo(R - 52, ey); x.stroke(); }
}

// ---------- character ----------
export function person(o = {}) {
  const skin = mat(o.skin || SKIN.light, { rough: .45 });
  const top = mat(o.top || '#3cb371', { rough: .7 });
  const pants = mat(o.pants || '#3a5a9c', { rough: .75 });
  const shoes = mat(o.shoes || '#f4f4f4', { rough: .5 });
  const g = new THREE.Group(); const R = o.soft ? 2.6 : 1; // o.soft: rounder, less blocky limbs and head (In this town style)
  const hips = new THREE.Group(); hips.position.y = 2; g.add(hips);
  const legs = [];
  for (const sx of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(sx * .5, 0, 0);
    const leg = box(.95, 1.72, .95, pants, .1 * R); leg.position.y = -.86; p.add(leg);
    const shoe = box(1.0, .36, 1.12, shoes, o.soft ? .17 : .12); shoe.position.set(0, -1.84, .06); p.add(shoe);
    const sole = box(1.02, .1, 1.14, mat(o.sole || '#3a3a3a')); sole.position.set(0, -1.98, .06); p.add(sole);
    hips.add(p); legs.push(p);
  }
  const torso = new THREE.Group(); hips.add(torso);
  const body = box(2, 2, 1, top, .12 * R); body.position.y = 1; torso.add(body);
  if (o.style === 'hoodie') {
    const dark = mat(o.topDark || '#2e9a5e', { rough: .7 });
    const pocket = box(1.3, .5, .08, dark, .05); pocket.position.set(0, .5, .52); torso.add(pocket);
    const hood = box(1.7, .55, .6, dark, .2); hood.position.set(0, 2.0, -.35); torso.add(hood);
    for (const sx of [-.25, .25]) { const s = box(.08, .55, .06, mat('#ffffff')); s.position.set(sx, 1.55, .53); torso.add(s); }
  } else if (o.style === 'suit') {
    const shirt = box(.6, 1.6, .06, mat('#ffffff'), .02); shirt.position.set(0, 1.15, .51); torso.add(shirt);
    const tie = box(.22, 1.2, .08, mat(o.tie || '#c0392b'), .03); tie.position.set(0, 1.2, .56); torso.add(tie);
  } else if (o.style === 'chef') {
    for (let i = 0; i < 3; i++) { const b = cyl(.08, .08, .05, mat('#333'), 10); b.rotation.x = Math.PI / 2; b.position.set(.35, 1.5 - i * .45, .53); torso.add(b); }
  } else if (o.style === 'cardigan') {
    const inner = box(.7, 1.9, .06, mat(o.inner || '#ffffff'), .02); inner.position.set(0, 1.0, .51); torso.add(inner);
  } else if (o.logo) {
    const lg = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshStandardMaterial({ map: o.logo, transparent: true, roughness: .7 })); lg.position.set(0, 1.15, .51); torso.add(lg);
  }
  const arms = [];
  for (const sx of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(sx * 1.5, 1.8, 0);
    const arm = box(.9, 1.55, .9, top, .12 * R); arm.position.y = -.68; p.add(arm);
    const hand = o.soft ? sphere(.44, skin, 20) : box(.82, .5, .82, skin, .18); if (o.soft) hand.scale.set(1, .8, 1); hand.position.y = -1.68; p.add(hand);
    torso.add(p); arms.push(p);
  }
  const head = new THREE.Group(); head.position.y = 2.05; torso.add(head);
  const neck = cyl(.36, .36, .25, skin, 12); neck.position.y = .05; head.add(neck);
  const skull = box(1.5, 1.42, 1.42, skin, o.soft ? .38 : .2); skull.position.y = .84; head.add(skull);
  const faceTex = canvasTex(512, 512, (x, w, h) => drawFace2(x, w, h, o.face || 'smile', o));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.32), new THREE.MeshStandardMaterial({ map: faceTex, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.position.set(0, .82, .715); head.add(face);
  hair(head, o);
  g.userData = { hips, torso, head, armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1], faceTex, face, o };
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  face.castShadow = false;
  g.setFace = k => { if (g.userData._f === k) return; g.userData._f = k; const c = faceTex.userData.canvas; drawFace2(c.getContext('2d'), c.width, c.height, k, o); faceTex.needsUpdate = true; };
  g.setFace(o.face || 'smile');
  g.base = o.face || 'smile';
  // ----- motion helpers (call one per frame, after reset) -----
  g.reset = () => { const u = g.userData; for (const p of [u.armL, u.armR, u.legL, u.legR]) p.rotation.set(0, 0, 0); u.hips.position.y = 2; u.torso.rotation.set(0, 0, 0); u.torso.position.y = 0; u.head.rotation.set(0, 0, 0); };
  g.idle = (t, a = 1) => { const u = g.userData; u.torso.position.y = Math.sin(t * 2.4) * .03 * a; u.armL.rotation.z = -.06 - Math.sin(t * 2.4) * .03 * a; u.armR.rotation.z = .06 + Math.sin(t * 2.4) * .03 * a; u.head.rotation.z = Math.sin(t * 1.3) * .03 * a; };
  g.walk = (t, sp = 1, amp = .7) => { const u = g.userData, s = Math.sin(t * 7 * sp); u.legL.rotation.x = s * amp; u.legR.rotation.x = -s * amp; u.armL.rotation.x = -s * amp * .8; u.armR.rotation.x = s * amp * .8; u.hips.position.y = 2 + Math.abs(Math.cos(t * 7 * sp)) * .12 * amp; };
  g.run = (t) => { g.walk(t, 1.7, 1.0); g.userData.torso.rotation.x = .18; };
  g.wave = (t, side = 'R') => { const a = side === 'R' ? g.userData.armR : g.userData.armL, s = side === 'R' ? 1 : -1; a.rotation.z = s * 2.6; a.rotation.x = 0; a.rotation.y = Math.sin(t * 9) * .35; };
  g.raise = (side = 'R', amt = 1) => { const a = side === 'R' ? g.userData.armR : g.userData.armL, s = side === 'R' ? 1 : -1; a.rotation.z = s * 2.95 * amt; };
  g.cheer = (t) => { const u = g.userData; u.armL.rotation.z = -2.5 - Math.sin(t * 10) * .25; u.armR.rotation.z = 2.5 + Math.sin(t * 10) * .25; u.hips.position.y = 2 + Math.abs(Math.sin(t * 6)) * .5; };
  g.point = (side = 'R') => { const a = side === 'R' ? g.userData.armR : g.userData.armL; a.rotation.x = -1.5; };
  g.sit = () => { const u = g.userData; u.legL.rotation.x = u.legR.rotation.x = -Math.PI / 2; };
  g.shrug = (t) => { const u = g.userData; u.armL.rotation.z = -.5; u.armR.rotation.z = .5; u.armL.rotation.x = u.armR.rotation.x = -.6; u.torso.position.y = .08; };
  g.talk = (t, base = 'smile', seed = 0) => { const v = Math.sin(t * 23 + seed) + Math.sin(t * 13.7 + seed * 2); g.setFace(v > .6 ? 'talkA' : v > -.4 ? 'talkB' : base); };
  g.blinkAt = (t, base) => { const ph = (t + (o.seed || 0)) % 2.9; g.setFace(ph < .1 ? 'blink' : base); };
  return g;
}

function hair(head, o) {
  const hm = mat(o.hairColor || '#5a3a22', { rough: .65 });
  const add = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, r = .14, m = hm) => { const b = box(w, h, d, m, r); b.position.set(x, y, z); b.rotation.set(rx, ry, rz); head.add(b); return b; };
  switch (o.hair) {
    case 'spiky':
      add(1.62, .5, 1.56, 0, 1.62, -.02); add(1.6, .8, .32, 0, 1.2, -.66); add(.24, .5, 1.2, -.76, 1.3, -.1); add(.24, .5, 1.2, .76, 1.3, -.1);
      add(1.0, .34, .42, -.25, 1.5, .62, .3, 0, .15, .1); add(.7, .3, .42, .45, 1.55, .6, .3, 0, -.2, .1);
      add(.62, .5, .72, -.42, 1.95, .12, -.5, 0, .3, .14); add(.62, .56, .72, .08, 2.0, .22, -.6, 0, 0, .14); add(.62, .5, .72, .5, 1.92, .0, -.4, 0, -.3, .14); add(.55, .45, .6, -.1, 1.95, -.4, .3, 0, .1, .14); break;
    case 'ponytail':
      add(1.62, .5, 1.56, 0, 1.6, -.02); add(1.6, 1.0, .3, 0, 1.15, -.66); add(.32, 1.1, 1.5, -.72, 1.05, -.05); add(.32, 1.1, 1.5, .72, 1.05, -.05);
      add(1.4, .3, .3, 0, 1.45, .66, 0, 0, 0, .1); { const p = add(.6, 1.3, .55, 0, .9, -1.0, .5); } add(.4, .3, .3, 0, 1.45, -.95, 0, 0, 0, .1, mat(o.bowColor || '#ff5fa2')); break;
    case 'broom':
      add(1.62, .4, 1.56, 0, 1.58, -.02);
      for (let i = 0; i < 26; i++) { const r = rng(91 + i); const b = add(.14 + r() * .1, 1.6 + r() * 1.0, .14 + r() * .1, (r() - .5) * 1.5, 2.3 + r() * .3, (r() - .5) * 1.4, (r() - .5) * .5, 0, (r() - .5) * .7, .03); }
      add(1.5, .25, .3, 0, 1.45, .66, .1, 0, 0, .08); break;
    case 'bun':
      add(1.62, .45, 1.56, 0, 1.6, -.02); add(1.6, 1.05, .3, 0, 1.15, -.66); add(.3, .9, 1.4, -.73, 1.15, -.1); add(.3, .9, 1.4, .73, 1.15, -.1);
      { const b = sphere(.48, hm, 18); b.position.set(0, 2.1, -.3); head.add(b); } break;
    case 'cap':
      add(1.62, .5, 1.58, 0, 1.62, 0, 0, 0, 0, .16, mat(o.capColor || '#e74c3c')); add(1.4, .12, .8, 0, 1.4, .95, 0, 0, 0, .05, mat(o.capColor || '#e74c3c'));
      add(1.6, .5, .3, 0, 1.15, -.66); break;
    case 'chef':
      add(1.6, .35, 1.55, 0, 1.55, 0, 0, 0, 0, .1, mat('#ffffff')); { const t = cyl(.85, .7, 1.2, mat('#ffffff', { rough: .9 }), 20); t.position.set(0, 2.3, 0); head.add(t); const p = sphere(.95, mat('#ffffff', { rough: .9 }), 18); p.position.set(0, 3.0, 0); p.scale.y = .6; head.add(p); } break;
    case 'gray':
      add(1.62, .3, 1.56, 0, 1.58, -.02); add(1.6, .7, .3, 0, 1.25, -.66); add(.25, .6, 1.2, -.75, 1.2, -.1); add(.25, .6, 1.2, .75, 1.2, -.1); break;
    case 'curly':
      for (let i = 0; i < 14; i++) { const r = rng(40 + i); const s = sphere(.42 + r() * .12, hm, 12); s.position.set((r() - .5) * 1.5, 1.65 + r() * .35, (r() - .5) * 1.4 - .1); head.add(s); } break;
    case 'none': break;
    default: add(1.62, .42, 1.56, 0, 1.6, -.02); add(1.6, .75, .3, 0, 1.25, -.66);
  }
  if (o.glasses3d) { const fm = mat('#222', { rough: .3 }); for (const sx of [-.33, .33]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.24, .04, 8, 24), fm); r.position.set(sx, .92, .75); head.add(r); } }
}

// ---------- environment ----------
export function skyDome(top, mid, bot, o = {}) {
  const t = canvasTex(64, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(.42, mid); g.addColorStop(.5, bot); g.addColorStop(1, bot); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const s = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
  const g = new THREE.Group(); g.add(s);
  if (o.stars) { const r = rng(4), pos = []; for (let i = 0; i < o.stars; i++) { const th = r() * 6.28, ph = .05 + r() * .5 * Math.PI; pos.push(Math.cos(th) * Math.cos(ph) * 850, Math.sin(ph) * 850, Math.sin(th) * Math.cos(ph) * 850); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: 2.6, sizeAttenuation: false, fog: false }))); }
  if (o.moon) { const m = new THREE.Mesh(new THREE.CircleGeometry(30, 40), new THREE.MeshBasicMaterial({ color: '#fff6dc', fog: false })); m.position.set(...o.moon); m.lookAt(0, 0, 0); g.add(m); }
  if (o.clouds) { const r = rng(8); const cm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: .35, fog: false }); for (let i = 0; i < o.clouds; i++) { const c = new THREE.Group(); for (let j = 0; j < 4; j++) { const s = new THREE.Mesh(new THREE.SphereGeometry(14 + r() * 10, 16, 12), cm); s.position.set(j * 16 - 24, r() * 6, r() * 8); s.scale.y = .7; c.add(s); } const th = r() * 6.28; c.position.set(Math.cos(th) * (500 + r() * 200), 140 + r() * 120, Math.sin(th) * (500 + r() * 200)); c.lookAt(0, c.position.y, 0); g.add(c); } }
  return g;
}
export function mountains(n = 14, radius = 380, colors = ['#4caf50', '#43a047', '#66bb6a', '#388e3c'], seed = 3) {
  const g = new THREE.Group(), r = rng(seed);
  for (let i = 0; i < n; i++) { const th = (i / n) * 6.28 + r() * .3, h = 90 + r() * 110; const m = new THREE.Mesh(new THREE.ConeGeometry(110 + r() * 70, h, 5 + (r() * 3 | 0)), mat(colors[i % colors.length], { rough: 1 })); m.position.set(Math.cos(th) * radius, h / 2 - 5, Math.sin(th) * radius); m.rotation.y = r() * 3; g.add(m); }
  return g;
}
export function ground(size, color, map) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat(color, { rough: .95, map })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; }
export function palm(h = 12, r = Math.random) {
  const g = new THREE.Group(), tm = mat('#a0763f', { rough: .8 });
  let y = 0, x = 0; for (let i = 0; i < 7; i++) { const s = cyl(.55 - i * .04, .6 - i * .04, h / 7, tm, 10); x += .18; s.position.set(x, y + h / 14, 0); s.rotation.z = -.05; g.add(s); y += h / 7; }
  const lm = mat('#2fa84f', { rough: .7 });
  for (let i = 0; i < 7; i++) { const th = i / 7 * 6.28; const leaf = box(1.4, .15, 6.5, lm, .07); const p = new THREE.Group(); p.position.set(x, y, 0); p.rotation.y = th; leaf.position.set(0, -.8, 3.0); leaf.rotation.x = .45; p.add(leaf); g.add(p); }
  const co = mat('#6b4423'); for (let i = 0; i < 3; i++) { const c = sphere(.45, co, 10); c.position.set(x + Math.cos(i * 2) * .5, y - .5, Math.sin(i * 2) * .5); g.add(c); }
  return g;
}
export function roundTree(scale = 1, leaf = '#6cc644', r = Math.random) {
  const g = new THREE.Group(); const t = cyl(.45, .75, 5, mat('#7a5230', { rough: .95 }), 10); t.position.y = 2.5; g.add(t);
  for (const a of [.8, 2.6, 4.4]) { const br = cyl(.12, .25, 2.4, mat('#7a5230', { rough: .95 }), 6); br.position.set(Math.cos(a) * .7, 4.8, Math.sin(a) * .7); br.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); g.add(br); }
  // fluffy canopy: many small faceted clumps in three shades
  const base = new THREE.Color(leaf), cols = [base.clone().multiplyScalar(.78), base, base.clone().lerp(new THREE.Color('#e8f5a0'), .22)];
  const geo = new THREE.IcosahedronGeometry(1, 1), N = 46, im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .85, flatShading: true }), N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  for (let i = 0; i < N; i++) { const th = r() * 6.28, ph = Math.acos(1 - 2 * r()) * .85, rad = 2.6 + r() * .6; v.set(Math.sin(ph) * Math.cos(th) * rad, 6.6 + Math.cos(ph) * rad * .8, Math.sin(ph) * Math.sin(th) * rad);
    const k = .8 + r() * .7; sc.set(k, k * .85, k); e.set(r() * 3, r() * 3, r() * 3); q.setFromEuler(e); m4.compose(v, q, sc); im.setMatrixAt(i, m4); im.setColorAt(i, cols[v.y > 7.4 ? 2 : v.y < 5.8 ? 0 : (i % 3 === 0 ? 0 : 1)]); }
  im.castShadow = true; im.receiveShadow = true; g.add(im);
  const core = sphere(2.6, mat(cols[0].getStyle(), { rough: .9 }), 14); core.position.y = 6.6; core.scale.y = .8; g.add(core);
  g.scale.setScalar(scale); return g;
}
// dense grass blades. o: { cx, cz, r (radius) or w/d (rect), n, h, colors, exclude(x, z) -> true to skip }
export function grass(o = {}) {
  const n = o.n ?? 26000, h = o.h ?? .42, r = rng(o.seed ?? 17), cols = (o.colors ?? ['#3f8a2c', '#4f9a35', '#5aa83c', '#357a26', '#6bb544', '#2f6e22']).map(c => new THREE.Color(c));
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([-.045, 0, 0, .045, 0, 0, 0, 1, 0], 3)); geo.computeVertexNormals();
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide }), n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(); let k = 0;
  for (let tries = 0; k < n && tries < n * 3; tries++) {
    let x, z; if (o.w) { x = (o.cx ?? 0) + (r() - .5) * o.w; z = (o.cz ?? 0) + (r() - .5) * o.d; } else { const a = r() * 6.28, d = Math.pow(r(), .85) * (o.r ?? 40); x = (o.cx ?? 0) + Math.cos(a) * d; z = (o.cz ?? 0) + Math.sin(a) * d; }
    if (o.exclude && o.exclude(x, z)) continue;
    const hh = h * (.55 + r() * .9); v.set(x, 0, z); e.set((r() - .5) * .5, r() * 6.28, (r() - .5) * .5); q.setFromEuler(e); sc.set(1 + r() * .6, hh, 1); m4.compose(v, q, sc); im.setMatrixAt(k, m4); im.setColorAt(k, cols[(r() * cols.length) | 0]); k++; }
  im.count = k; im.receiveShadow = true; im.castShadow = false; return im;
}
// flower bed: little pastel blossoms on stems. o: { x, z, w, d, n, colors }
export function flowers(o = {}) {
  const n = o.n ?? 400, r = rng(o.seed ?? 5), cols = (o.colors ?? ['#ffffff', '#ffd1e8', '#f7a8d8', '#c9b6ff', '#fff4a8', '#ffb3c1']).map(c => new THREE.Color(c));
  const g = new THREE.Group(); const head = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.16, 0), new THREE.MeshStandardMaterial({ roughness: .6 }), n);
  const stem = new THREE.InstancedMesh(new THREE.CylinderGeometry(.02, .02, 1, 4), mat('#4f9a35'), n); const leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.2, 0), mat('#5aa83c', { rough: .8 }), n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) { const x = (o.x ?? 0) + (r() - .5) * (o.w ?? 4), z = (o.z ?? 0) + (r() - .5) * (o.d ?? 2), hh = .5 + r() * .7;
    v.set(x, hh, z); sc.set(1.3, .7, 1.3); e.set(0, r() * 6, 0); q.setFromEuler(e); m4.compose(v, q, sc); head.setMatrixAt(i, m4); head.setColorAt(i, cols[(r() * cols.length) | 0]);
    v.set(x, hh / 2, z); sc.set(1, hh, 1); q.identity(); m4.compose(v, q, sc); stem.setMatrixAt(i, m4);
    v.set(x + (r() - .5) * .3, .18, z + (r() - .5) * .3); sc.set(1.2, .5, 1.2); e.set(0, r() * 6, 0); q.setFromEuler(e); m4.compose(v, q, sc); leaf.setMatrixAt(i, m4); }
  head.castShadow = true; leaf.receiveShadow = true; g.add(head, stem, leaf); return g;
}
export function sidingTex(c = '#f4ead8') { return canvasTex(512, 512, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { const y = i * 32; x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(0, y + 28, w, 4); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, y, w, 3); } }, [3, 3]); }
export function bush(scale = 1, c = '#4fb848') { const g = new THREE.Group(), m = mat(c, { rough: .8 }); for (let i = 0; i < 3; i++) { const s = sphere(1 + i * .15, m, 14); s.position.set(i * 1.1 - 1.1, .8, (i % 2) * .4); g.add(s); } g.scale.setScalar(scale); return g; }
export function signTex(text, o = {}) {
  return canvasTex(o.w || 1024, o.h || 256, (x, w, h) => {
    x.fillStyle = o.bg || '#ff4f9a'; x.fillRect(0, 0, w, h);
    if (o.border !== false) { x.strokeStyle = o.border || '#ffffff'; x.lineWidth = 16; x.strokeRect(10, 10, w - 20, h - 20); }
    x.fillStyle = o.color || '#ffffff'; x.font = `700 ${o.size || 150}px Fredoka`; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (o.glow) { x.shadowColor = o.glow; x.shadowBlur = 30; }
    x.fillText(text, w / 2, h / 2 + 8);
  });
}
export function sign(text, w, h, o = {}) {
  const t = signTex(text, o); const m = new THREE.MeshStandardMaterial({ map: t, roughness: .5, emissive: o.emissive ? '#ffffff' : '#000000', emissiveMap: o.emissive ? t : null, emissiveIntensity: o.emissive || 0 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); return p;
}
export function stringLights(a, b, n = 16, sag = 2, colors = ['#ffd36b', '#ff7bd5', '#7bd8ff', '#b4ff7b']) {
  const g = new THREE.Group(); const pts = [];
  for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag, lerp(a[2], b[2], u))); }
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#222' })));
  for (let i = 1; i < n; i++) { const u = i / n; const p = new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag - .25, lerp(a[2], b[2], u)); const c = colors[i % colors.length]; const s = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 3 })); s.position.copy(p); g.add(s); }
  return g;
}
export function balloon(c, h = 8) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), mat(c, { rough: .25, env: 1 })); b.scale.set(1, 1.2, 1); b.position.y = h; b.castShadow = true; g.add(b); const s = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, h, 4), mat('#eee')); s.position.y = h / 2; g.add(s); return g; }
export function coin() {
  const t = canvasTex(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); g.addColorStop(0, '#ffe066'); g.addColorStop(1, '#e0a800'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#b8860b'; x.lineWidth = 14; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 20, 0, 7); x.stroke(); x.fillStyle = '#b8860b'; x.font = '700 150px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', w / 2, h / 2 + 8); });
  const side = mat('#e6b422', { metal: .8, rough: .25, env: 1.2 });
  const face = new THREE.MeshStandardMaterial({ map: t, metalness: .6, roughness: .3, envMapIntensity: 1.2, emissive: '#3a2a00', emissiveIntensity: .5 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .22, 36), [side, face, face]); m.rotation.x = Math.PI / 2; m.castShadow = true;
  const g = new THREE.Group(); g.add(m); return g;
}
export function sparkles(n = 40, color = '#fff6a8', seed = 1) {
  const r = rng(seed), pos = [], vel = [];
  for (let i = 0; i < n; i++) { pos.push(0, 0, 0); const th = r() * 6.28, ph = r() * 3.14; vel.push(Math.cos(th) * Math.sin(ph), Math.cos(ph) * .6 + .6, Math.sin(th) * Math.sin(ph)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const tex = canvasTex(64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,250,200,.8)'); g.addColorStop(1, 'rgba(255,240,150,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(30, 4, 4, 56); x.fillRect(4, 30, 56, 4); });
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, color, size: .9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  p.burst = (t, spread = 4) => { const a = geo.attributes.position.array; for (let i = 0; i < n; i++) { const k = t * spread; a[i * 3] = vel[i * 3] * k; a[i * 3 + 1] = vel[i * 3 + 1] * k - 2 * t * t; a[i * 3 + 2] = vel[i * 3 + 2] * k; } geo.attributes.position.needsUpdate = true; p.material.opacity = clamp(1 - t / 1.1); };
  return p;
}
export function setShadow(l, size, res = 2048) { l.shadow.mapSize.set(res, res); const c = l.shadow.camera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 1; c.far = 500; l.shadow.bias = -.0004; l.shadow.normalBias = .05; }
export function dayLook(scene, o = {}) {
  scene.fog = new THREE.Fog(o.fog || '#d6ecff', o.near ?? 120, o.far ?? 640);
  const hemi = new THREE.HemisphereLight(o.sky || '#d6eeff', o.gnd || '#9fc77a', o.hemi ?? 1.0); scene.add(hemi);
  const sun = new THREE.DirectionalLight(o.sunColor || '#fff3df', o.sun ?? 2.3); const f = o.focus || [0, 0, 0];
  sun.position.set(f[0] + 40, f[1] + 70, f[2] + 50); sun.target.position.set(...f); sun.castShadow = true; setShadow(sun, o.shadow || 40); scene.add(sun, sun.target);
  return { hemi, sun };
}
export function nightLook(scene, o = {}) {
  scene.fog = new THREE.Fog(o.fog || '#2a1850', o.near ?? 120, o.far ?? 600);
  const hemi = new THREE.HemisphereLight(o.sky || '#8f7bff', o.gnd || '#3a2a5a', o.hemi ?? .55); scene.add(hemi);
  const moon = new THREE.DirectionalLight('#b8b2ff', o.moon ?? .7); const f = o.focus || [0, 0, 0];
  moon.position.set(f[0] - 40, f[1] + 70, f[2] + 30); moon.target.position.set(...f); moon.castShadow = true; setShadow(moon, o.shadow || 40); scene.add(moon, moon.target);
  return { hemi, moon };
}
export function interiorLook(scene, o = {}) {
  const hemi = new THREE.HemisphereLight(o.sky || '#fff6e8', o.gnd || '#c9a27a', o.hemi ?? .95); scene.add(hemi);
  const key = new THREE.DirectionalLight(o.keyColor || '#fff1d6', o.key ?? 1.9); const f = o.focus || [0, 0, 0];
  key.position.set(f[0] + (o.kx ?? -20), f[1] + 30, f[2] + (o.kz ?? 25)); key.target.position.set(...f); key.castShadow = true; setShadow(key, o.shadow || 22, 2048); scene.add(key, key.target);
  return { hemi, key };
}
// simple interior shell: floor + 3 walls (back, left, right), optional window on back wall
export function shell(o = {}) {
  const g = new THREE.Group(), W = o.w || 30, D = o.d || 24, H = o.h || 13;
  const fm = mat(o.floor || '#d9a46c', { rough: .6, map: o.floorMap, unique: true });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W, D), fm); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; g.add(f);
  const wm = mat(o.wall || '#bfe3f2', { rough: .9 });
  const back = box(W, H, .5, wm); back.position.set(0, H / 2, -D / 2); g.add(back);
  const l = box(.5, H, D, wm); l.position.set(-W / 2, H / 2, 0); g.add(l);
  const r = box(.5, H, D, wm); r.position.set(W / 2, H / 2, 0); g.add(r);
  const tm = mat(o.trim || '#ffffff', { rough: .5 });
  const b1 = box(W, .7, .3, tm); b1.position.set(0, .35, -D / 2 + .3); g.add(b1);
  if (o.window) {
    const [wx, wy, ww, wh] = o.window;
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, o.winTop || '#7cc8ff'); gr.addColorStop(1, o.winBot || '#d8f1ff'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }) }));
    glow.position.set(wx, wy, -D / 2 + .27); g.add(glow);
    for (const [x, y, w, h] of [[wx, wy + wh / 2, ww + .6, .35], [wx, wy - wh / 2, ww + 1, .4], [wx - ww / 2, wy, .35, wh], [wx + ww / 2, wy, .35, wh], [wx, wy, .2, wh], [wx, wy, ww, .2]]) { const p = box(w, h, .5, tm); p.position.set(x, y, -D / 2 + .35); g.add(p); }
  }
  g.userData = { W, D, H };
  return g;
}
export function tileTex(c1, c2, n = 8) { return canvasTex(512, 512, (x, w, h) => { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? c1 : c2; x.fillRect(i * s, j * s, s, s); } x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 3; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, h); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke(); } }, [4, 4]); }
export function plankTex(c = '#d9a46c') { return canvasTex(512, 512, (x, w, h) => { const r = rng(5); x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(${r() * 60 | 0},${r() * 30 | 0},0,${.05 + r() * .08})`; x.fillRect(0, i * 64, w, 64); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, i * 64, w, 3); x.fillRect(r() * w, i * 64, 3, 64); } }, [4, 4]); }

// ---------- In this town look: warm golden hour / sunset ----------
// sky: purple top, orange middle, peach horizon; long warm key light from low sun, cool lavender fill
export function sunsetLook(scene, o = {}) {
  scene.add(skyDome(o.top || '#5b4a9e', o.mid || '#ff8a5c', o.bot || '#ffd1a1', { clouds: o.clouds ?? 0, stars: o.stars || 0 }));
  scene.fog = new THREE.Fog(o.fog || '#f4b99a', o.near ?? 140, o.far ?? 700);
  const hemi = new THREE.HemisphereLight(o.sky || '#c9b3ff', o.gnd || '#8a6a5a', o.hemi ?? .75); scene.add(hemi);
  const sun = new THREE.DirectionalLight(o.sunColor || '#ffb27a', o.sun ?? 3.0); const f = o.focus || [0, 0, 0];
  const az = o.az ?? .6; sun.position.set(f[0] + Math.sin(az) * 90, f[1] + (o.elev ?? 32), f[2] + Math.cos(az) * 90); sun.target.position.set(...f); sun.castShadow = true; setShadow(sun, o.shadow || 40); scene.add(sun, sun.target);
  return { hemi, sun };
}
// warm cozy interior: lamp-lit, low sun through the window
export function cozyLook(scene, o = {}) {
  const hemi = new THREE.HemisphereLight(o.sky || '#ffe2c4', o.gnd || '#7a5a48', o.hemi ?? .7); scene.add(hemi);
  const key = new THREE.DirectionalLight(o.keyColor || '#ffb37a', o.key ?? 2.6); const f = o.focus || [0, 0, 0];
  key.position.set(f[0] + (o.kx ?? -14), f[1] + (o.ky ?? 12), f[2] + (o.kz ?? 18)); key.target.position.set(...f); key.castShadow = true; setShadow(key, o.shadow || 22); scene.add(key, key.target);
  const lamp = new THREE.PointLight(o.lampColor || '#ffc98a', o.lamp ?? 60, 40, 1.4); lamp.position.set(...(o.lampPos || [f[0] + 6, f[1] + 9, f[2] + 4])); scene.add(lamp);
  return { hemi, key, lamp };
}
