// Episode 26 (history niche): When will you be born this time? 1909, Boston. The Great Molasses Flood of January 15, 1919.
import * as D from '/web3/draw.js';
const { clamp, smooth, lerp, ease, easeOut, rng, INK, shade, ink, box, oval, line, limb, text, gradient, stars, rays, wall, floor, windowFrame, timeBar, introWheel, globe, person, poly, rr } = D;

// ---------- cast ----------
const cap = col => x => { ink(x, q => { q.moveTo(-165, -70); q.quadraticCurveTo(-170, -200, 0, -205); q.quadraticCurveTo(175, -200, 170, -70); q.quadraticCurveTo(0, -110, -165, -70); }, col, { box: [-175, -205, 350, 140], shade: .3 }); ink(x, q => q.ellipse(30, -78, 150, 30, -.05, 0, Math.PI), shade(col, -.15), { box: [-120, -90, 300, 40] }); oval(x, 0, -200, 16, 10, shade(col, -.2)); };
const KID = { skin: '#f3c9a2', hair: 'short', hairCol: '#8a4a22', top: '#c8553d', top2: '#f4ead4', collar: '#f4ead4', pants: '#5a4634', shoes: '#3a2418', freckles: true, eyes: '#4a6a3a', hat: cap('#7a6a58') };
const FRIEND = { skin: '#c98a5a', hair: 'short', hairCol: '#1c120e', top: '#3f6fa8', collar: '#f4ead4', pants: '#4a3a2a', shoes: '#2a1a14', eyes: '#3a2414', hat: cap('#4a5a3a') };
const GIRL = { skin: '#f5d0b0', hair: 'braids', hairCol: '#c0702a', bow: '#c0392b', top: '#e8c84a', collar: '#ffffff', pants: '#5a4a8a', shoes: '#3a2418', eyes: '#3a5a9a', freckles: true };
const BOSS = { skin: '#f1c8a8', hair: 'bald', hairCol: '#9a9a9a', top: '#3a3a48', top2: '#ffffff', tie: '#9a2a2a', collar: '#ffffff', pants: '#2a2a34', shoes: '#140c08', eyes: '#3a3a3a' };
const kid = (c, X, Y, s, o = {}) => person(c, X, Y, { ...KID, s, ...o });

// ---------- painted sets ----------
// 1919 North End street: brick rows both sides, the elevated train on steel girders, cobbles, the giant tank at the far end
function brickTex(x, X, Y, w, h, col) { box(x, X, Y, w, h, col, { r: 0, shade: .28, lw: 6 }); x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.strokeStyle = 'rgba(60,25,15,.35)'; x.lineWidth = 2.5; for (let y = Y; y < Y + h; y += 22) { x.beginPath(); x.moveTo(X, y); x.lineTo(X + w, y); x.stroke(); for (let k = X + ((y - Y) / 22 % 2) * 24; k < X + w; k += 48) { x.beginPath(); x.moveTo(k, y); x.lineTo(k, y + 22); x.stroke(); } } x.restore(); }
function building(x, X, Y, w, h, col, o = {}) { brickTex(x, X, Y - h, w, h, col); box(x, X - 10, Y - h - 24, w + 20, 30, shade(col, -.35), { r: 2 });
  const cols = Math.max(2, Math.round(w / 110)), rows = Math.max(2, Math.round(h / 190));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const wx = X + (i + .5) * w / cols - 30, wy = Y - h + 50 + j * (h - 160) / rows; box(x, wx - 8, wy - 8, 76, 116, '#e8dcc0', { r: 3, shade: .1, lw: 4 }); box(x, wx, wy, 60, 100, o.night ? (((i + j) % 3) ? '#ffcf7a' : '#2a2a40') : '#8ab0c8', { r: 2, shade: .3, lw: 3 }); line(x, [[wx + 30, wy], [wx + 30, wy + 100]], 4, '#e8dcc0'); }
  box(x, X + w / 2 - 45, Y - 150, 90, 150, '#5a3424', { r: 4 }); }
function tank(x, X, Y, w, h, k = 0, o = {}) { // k: 0 gray, 1 painted brown; o.leak dribbles, o.burst 0..1
  const col = o.col || (k < .5 ? '#9aa0a6' : '#7a4a2a'); x.save(); x.translate(X, Y);
  ink(x, q => { q.moveTo(-w / 2, -h); q.lineTo(-w / 2, 0); q.ellipse(0, 0, w / 2, w * .09, 0, Math.PI, 0, true); q.lineTo(w / 2, -h); }, col, { box: [-w / 2, -h, w, h], shade: .45, hi: .22, dir: Math.PI });
  ink(x, q => q.ellipse(0, -h, w / 2, w * .09, 0, 0, 7), shade(col, .12), { box: [-w / 2, -h - w * .09, w, w * .18] });
  ink(x, q => { q.moveTo(-w * .2, -h - w * .06); q.quadraticCurveTo(0, -h - w * .2, w * .2, -h - w * .06); }, shade(col, .05), { box: [-w * .2, -h - w * .2, w * .4, w * .14] });
  x.save(); x.beginPath(); x.moveTo(-w / 2, -h); x.lineTo(-w / 2, 0); x.ellipse(0, 0, w / 2, w * .09, 0, Math.PI, 0, true); x.lineTo(w / 2, -h); x.clip();
  for (let i = 1; i < 7; i++) { const yy = -h + i * h / 7; x.strokeStyle = 'rgba(30,20,15,.45)'; x.lineWidth = 4; x.beginPath(); x.ellipse(0, yy, w / 2, w * .09, 0, 0, Math.PI); x.stroke(); for (let r = -8; r <= 8; r++) { const a = r / 8 * Math.PI / 2; x.fillStyle = 'rgba(40,30,25,.55)'; x.beginPath(); x.arc(Math.sin(a) * w / 2 * .98, yy + Math.cos(a) * w * .09 - 6, 3.5, 0, 7); x.fill(); } }
  if (o.leak) { x.fillStyle = '#4a2410'; for (let i = 0; i < 9; i++) { const lx = -w * .4 + i * w * .1 + Math.sin(i * 7) * 20, ly = -h * (.2 + (i % 4) * .17); const L = 40 + (i % 3) * 40 + Math.sin((o.t || 0) * 2 + i) * 10; x.beginPath(); x.moveTo(lx - 7, ly); x.quadraticCurveTo(lx - 9, ly + L, lx, ly + L + 12); x.quadraticCurveTo(lx + 9, ly + L, lx + 7, ly); x.fill(); } }
  x.restore(); if (o.label) text(x, o.label, 0, -h * .55, { size: w * .09, font: 'AlegreyaSC', col: '#f4ead4', lw: 8 }); x.restore(); }
function elTrack(x, Y, o = {}) { const col = '#4a5058'; box(x, -200, Y, 1480, 46, col, { r: 0, shade: .3 }); for (let X = -180; X < 1300; X += 160) { box(x, X, Y + 40, 26, 900, shade(col, -.1), { r: 0, shade: .3 }); line(x, [[X + 13, Y + 50], [X + 173, Y + 250]], 7, shade(col, -.2)); line(x, [[X + 173, Y + 50], [X + 13, Y + 250]], 7, shade(col, -.2)); } for (let X = -200; X < 1300; X += 30) line(x, [[X, Y + 6], [X, Y + 40]], 3, 'rgba(0,0,0,.35)'); }
function cobbles(x, Y0 = 1350, col = '#8a7a6a') { gradient(x, [[0, shade(col, -.3)], [1, shade(col, .05)]], -200, Y0, 1480, 900); x.save(); const r = rng(3); x.strokeStyle = 'rgba(40,25,15,.35)'; x.lineWidth = 3; for (let j = 0; j < 22; j++) { const y = Y0 + Math.pow(j / 22, 1.5) * 800, hh = 8 + j * 2.4; for (let X = -200 + (j % 2) * hh; X < 1300; X += hh * 2.2) { x.beginPath(); x.ellipse(X, y, hh, hh * .45, 0, 0, 7); x.stroke(); } } x.restore(); }
function sky(x, warm = 0, night = false) { if (night) { gradient(x, [[0, '#0e1430'], [.6, '#24305c'], [1, '#3a4670']], 0, 0, 1080, 1400); stars(x, 90, 4, 0, 1080, 800); return; } gradient(x, [[0, warm ? '#f2b27a' : '#8ec0e0'], [.7, warm ? '#f8d6a8' : '#d6ecf4'], [1, '#f4ead4']], 0, 0, 1080, 1400); }
function streetScene(x, o = {}) { sky(x, o.warm, o.night); if (o.tank !== false) tank(x, 540, 1080, 560, 700, o.brown ? 1 : 0, { leak: o.leak, t: o.t, label: o.label });
  building(x, -120, 1340, 360, 900, '#a8553a', o); building(x, 860, 1340, 360, 860, '#9a4a34', o); building(x, 160, 1200, 150, 380, '#b86a4a', o); building(x, 770, 1200, 150, 420, '#a05a40', o);
  if (o.el !== false) elTrack(x, 860); cobbles(x, 1340); }
const bar = (c, label, k) => { c.screen(); timeBar(c.ctx, label, k); };
const sweetTxt = (x, s, X, Y, size = 96, col = '#fff') => text(x, s, X, Y, { size, lw: 14, col });

// year labels and icons for the intro wheel: the final tile (index 0) is 1909
const FINAL = 1909, SPIN = ['2027', '1793', '793', '1325', '2012', '1651', '1969', '10,000', '1493', '1937'], ERA = ['', '', 'AD', 'BC', '', '', '', 'BC', '', ''];
function barrel(x) { box(x, -45, -60, 90, 110, '#8a5a30', { r: 20, shade: .35 }); line(x, [[-45, -30], [45, -30]], 7, '#3a3a3a'); line(x, [[-45, 20], [45, 20]], 7, '#3a3a3a'); text(x, 'M', 0, -5, { size: 40, font: 'Fredoka', weight: 700, col: '#f4ead4', lw: 6 }); }
const wheelIcon = k => ({ '-2': 'ship', '-1': 'lamp', '0': barrel, '1': 'train', '2': 'plane' })[k] || ['pyramid', 'column', 'castle', 'ship', 'train', 'plane', 'tv', 'rocket', 'phone'][((k % 9) + 9) % 9];
function wheelState(T0) { // T0: time since the intro began; spins ~40 tiles then eases onto tile 0
  const settle = 3.55; const pos = t => { const u = clamp(t / settle); return -46 * Math.pow(1 - u, 2.6); }; const speed = t => (pos(t + .02) - pos(t)) / .02;
  const year = t => { if (t < settle - 1.0) { const i = Math.floor(t * 4.5) % SPIN.length; return { n: SPIN[i], era: ERA[i] }; } return { n: String(FINAL + Math.round(pos(t))), era: '' }; };
  return { settle, pos, speed, year, label: k => String(FINAL + k), icon: wheelIcon }; }

export const SHOTS = {
  intro_wheel(c) { const W = wheelState(); return t => { c.caption = false; c.vig = .25; c.screen(); introWheel(c.ctx, t, W); }; },
  intro_land(c) { const W = wheelState(); const t0 = c.seg.start; return t => { c.caption = false; c.vig = .25; c.screen(); const T = t + t0; introWheel(c.ctx, T, W); }; },
  globe_zoom(c) {
    return t => { c.caption = false; const x = c.ctx; c.screen(); x.save(); rays(x, 540, 1020, 22, t, '#1c2a5c', '#24356c'); x.restore(); stars(x, 60, 7, t);
      const k = easeOut(t / c.I.dur); const R = lerp(300, 420, k); const lon = lerp(-20, -71, easeOut(t / (c.I.dur * .8))), lat = lerp(20, 38, easeOut(t / (c.I.dur * .8)));
      globe(x, 540, 1080, R, lon, lat, { pin: [-71.05, 42.36], hiRing: [[-73.5, 42], [-71.8, 42], [-70.6, 41.6], [-69.9, 41.9], [-70.6, 42.6], [-70.8, 42.9], [-73.3, 42.75]] });
      const a = smooth(.05, .35, t); x.save(); x.globalAlpha = a; text(x, '1909', 540, 300, { size: 150, font: 'Fredoka', weight: 700, col: '#ffc531', lw: 16 }); text(x, 'Boston', 540, 450, { size: 100, font: 'Fredoka', weight: 700, lw: 14 }); x.restore(); };
  },
  kid_intro(c) {
    return t => { const x = c.ctx; const z = lerp(1.0, 1.12, ease(t / c.I.dur)); c.view(540, 1150, z); streetScene(x, { leak: true, t });
      kid(c, 420, 1780, 1.05, { t, mood: 'happy', armR: 2.4, armL: .2 }); person(c, 820, 1640, { ...FRIEND, s: .78, t: t + 1, mood: 'smile', armL: .3 }); bar(c, '1919', .5); };
  },
  tank_reveal(c) {
    return t => { const x = c.ctx; const k = ease(t / c.I.dur); c.view(540, lerp(1250, 900, k), lerp(1.35, 1.0, k)); streetScene(x, { leak: true, t }); kid(c, 300, 1880, .9, { t, mood: 'shock', look: 1, tilt: -.12, armL: .5, armR: .5, gaze: 1 }); bar(c, '1919', .5); };
  },
  tank_gallons(c) {
    return t => { const x = c.ctx; c.view(540, 1000, lerp(1.0, 1.06, t / c.I.dur)); sky(x); tank(x, 540, 1420, 800, 1000, 0, { leak: true, t }); const n = Math.round(2300000 * smooth(.2, c.I.dur - .5, t));
      c.screen(); box(x, 190, 380, 700, 190, '#f4ead4', { r: 24, shade: .15, lw: 8 }); text(x, n.toLocaleString('en-US'), 540, 445, { size: 104, font: 'Fredoka', weight: 700, col: '#7a4a2a', stroke: false }); text(x, 'GALLONS', 540, 530, { size: 52, font: 'AlegreyaSC', col: '#3a2a1a', stroke: false }); bar(c, '1919', .5); };
  },
  leak(c) {
    return t => { const x = c.ctx; c.view(560, 900, lerp(1.6, 1.75, t / c.I.dur)); sky(x); tank(x, 540, 1420, 800, 1000, 0, { leak: true, t: t * 2 }); const r = rng(5);
      for (let i = 0; i < 6; i++) { const X = 300 + i * 90, ph = (t * 1.4 + r()) % 1; oval(x, X, 900 + ph * 400, 10, 16, '#4a2410', { lw: 3 }); } c.screen(); bar(c, '1919', .5); };
  },
  kids_drip(c) {
    return t => { const x = c.ctx; c.view(540, 1300, lerp(1.08, 1.0, ease(t / c.I.dur))); streetScene(x, { leak: true, t });
      const P = [[300, 1800, KID, .95, 'grin'], [640, 1780, GIRL, .9, 'happy'], [880, 1700, FRIEND, .78, 'happy']];
      P.forEach(([X, Y, o, s, m], i) => { const h = person(c, X, Y, { ...o, s, t: t + i, mood: m, armR: 2.3 + Math.sin(t * 3 + i) * .15, armL: .2 }); const hx = X + h.hR[0] * s, hy = Y + h.hR[1] * s; line(x, [[hx, hy], [hx + 30 * s, hy - 170 * s]], 10 * s, '#c8a070'); oval(x, hx + 32 * s, hy - 182 * s, 18 * s, 26 * s, '#5a2a10', { lw: 4 }); });
      bar(c, '1919', .5); };
  },
  night_groan(c) {
    return t => { const x = c.ctx; const sh = Math.sin(t * 40) * 3 * smooth(.3, .6, t); c.view(540 + sh, 1000, lerp(1.0, 1.08, t / c.I.dur)); streetScene(x, { night: true, leak: true, t });
      c.screen(); text(x, 'CREEEAK', 560, 560, { size: 110, font: 'Fredoka', weight: 700, col: '#e8d8b8', lw: 14, rot: -.08 }); bar(c, 'NIGHT', .9); };
  },
  paint_brown(c) {
    return t => { const x = c.ctx; c.view(540, 1000, 1.0); sky(x); const k = clamp(t / c.I.dur); tank(x, 540, 1420, 800, 1000, 0, { leak: true, t });
      x.save(); x.beginPath(); x.rect(140, 1420 - 1000 * k - 120, 800, 1400); x.clip(); tank(x, 540, 1420, 800, 1000, 1); x.restore();
      const py = 1420 - 1000 * k - 80; person(c, 760, py + 560, { ...BOSS, s: .7, mood: 'proud', armR: 2.0, armL: .2, t }); line(x, [[880, py + 100], [1000, py - 60]], 10, '#8a5a30'); box(x, 985, py - 110, 40, 60, '#7a4a2a', { r: 6 });
      c.screen(); bar(c, '1918', .4); };
  },
  painted(c) {
    return t => { const x = c.ctx; c.view(540, 1000, lerp(1.05, 1.0, t / c.I.dur)); sky(x); tank(x, 540, 1420, 800, 1000, 1, {}); person(c, 300, 1900, { ...BOSS, s: .9, mood: 'grin', armL: .3, armR: 1.2, t });
      c.screen(); box(x, 240, 330, 600, 130, '#f4ead4', { r: 18, lw: 7 }); text(x, 'NO LEAKS HERE', 540, 398, { size: 70, font: 'AlegreyaSC', col: '#5a2a1a', stroke: false }); bar(c, '1918', .4); };
  },
  warm_day(c) {
    return t => { const x = c.ctx; c.view(540, 1250, lerp(1.0, 1.1, ease(t / c.I.dur))); streetScene(x, { warm: true, brown: true });
      const sy = 260; oval(x, 880, sy, 90, 90, '#ffe08a', { shade: .1 }); kid(c, 460, 1820, 1.0, { t, mood: 'smile', armR: .5, armL: .5, top: '#c8553d' }); c.screen();
      box(x, 800, 1360, 130, 260, '#f4ead4', { r: 60, lw: 6 }); box(x, 850, 1400, 30, 200, '#e04a3a', { r: 14, lw: 0, shade: 0 }); text(x, '40°', 865, 1660, { size: 56, font: 'Fredoka', weight: 700 }); bar(c, 'JAN 15, 1919', .42); };
  },
  rat_tat(c) {
    return t => { const x = c.ctx; const sh = smooth(.5, .8, t); c.view(540 + Math.sin(t * 50) * 6 * sh, 1100, lerp(1.2, 1.35, t / c.I.dur)); streetScene(x, { brown: true }); kid(c, 540, 1950, 1.2, { t, mood: t > .8 ? 'shock' : 'smile', armL: .3, armR: .3, gaze: 1 });
      c.screen(); if (t > .7) text(x, 'RAT-TAT-TAT', 540, 540, { size: 120, font: 'Fredoka', weight: 700, col: '#ffcf4a', lw: 16, rot: -.06 }); bar(c, '12:40 PM', .52); };
  },
  rivets(c) {
    return t => { const x = c.ctx; c.view(560, 900, lerp(1.7, 1.9, t / c.I.dur)); sky(x); tank(x, 540, 1420, 800, 1000, 1, {}); const r = rng(8);
      for (let i = 0; i < 12; i++) { const ph = ((t * 1.6 + r()) % 1), a = -1.2 + r() * 2.4; const X = 540 + Math.sin(a) * 400 * (1 + ph * .8), Y = 700 + r() * 500 - ph * 120; oval(x, X, Y, 12, 12, '#5a5a60', { lw: 4 }); line(x, [[X, Y], [X - Math.sin(a) * 60, Y + 10]], 4, 'rgba(255,220,150,.8)'); }
      x.save(); x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.moveTo(540, 600); x.lineTo(510, 760); x.lineTo(560, 880); x.lineTo(520, 1020); x.stroke(); x.restore(); c.screen(); bar(c, '12:40 PM', .52); };
  },
  wave(c) {
    return t => { const x = c.ctx; const k = ease(t / c.I.dur); c.view(540, 1100, lerp(1.0, 1.08, k)); streetScene(x, { brown: true, tank: false });
      tank(x, 540 - 120, 1080, 560, 700 * (1 - .4 * k), 1, {}); const wy = lerp(1050, 700, k), wf = lerp(300, 1500, k);
      ink(x, q => { q.moveTo(-200, 2000); q.lineTo(-200, wy + 300); for (let X = -200; X <= 1280; X += 60) q.lineTo(X, wy + Math.sin(X * .012 + t * 4) * 50 + Math.abs(X - 540) * .25); q.lineTo(1280, 2000); q.closePath(); }, '#5a2a10', { box: [-200, wy - 100, 1480, 2100 - wy], shade: .4, hi: .25, dir: -1.6 });
      x.save(); x.globalAlpha = .5; for (let X = -160; X <= 1240; X += 110) oval(x, X, wy + Math.sin(X * .012 + t * 4) * 50 + Math.abs(X - 540) * .25 + 20, 30, 10, '#a0602a', { lw: 0, shade: 0 }); x.restore(); c.screen(); bar(c, '12:41 PM', .55); };
  },
  run(c) {
    return t => { const x = c.ctx; c.view(540, 1200, 1.15); streetScene(x, { brown: true, tank: false, el: false }); const ph = t * 12;
      kid(c, 540, 1900, 1.1, { t, mood: 'shock', armL: .9 + Math.sin(ph) * .6, armR: .9 - Math.sin(ph) * .6, legs: [Math.sin(ph) * .5, -Math.sin(ph) * .5], gaze: -1 });
      const wy = lerp(1500, 1250, t / c.I.dur); ink(x, q => { q.moveTo(-200, 2100); q.lineTo(-200, wy); for (let X = -200; X <= 1280; X += 60) q.lineTo(X, wy - 80 + Math.sin(X * .015 + t * 6) * 40); q.lineTo(1280, 2100); q.closePath(); }, '#5a2a10', { box: [-200, wy - 150, 1480, 2100 - wy], shade: .4, hi: .25 });
      x.globalAlpha = 1; bar(c, '12:41 PM', .55); };
  },
  smash(c) {
    return t => { const x = c.ctx; c.view(540 + Math.sin(t * 30) * 4, 1050, lerp(1.0, 1.08, t / c.I.dur)); sky(x); building(x, -120, 1340, 360, 900, '#a8553a'); building(x, 860, 1340, 360, 860, '#9a4a34');
      x.save(); x.translate(540, 860); x.rotate(Math.sin(t * 2) * .04); const col = '#4a5058'; for (let i = 0; i < 9; i++) { const X = -700 + i * 160; const bend = Math.max(0, 1 - Math.abs(X) / 500) * 160 * smooth(0, 1.5, t); box(x, X, bend - 20, 160, 46, col, { r: 0, shade: .3 }); box(x, X + 10, bend + 20, 26, 900, shade(col, -.1), { r: 0 }); } x.restore();
      const wy = 1250; ink(x, q => { q.moveTo(-200, 2100); q.lineTo(-200, wy); for (let X = -200; X <= 1280; X += 60) q.lineTo(X, wy + Math.sin(X * .015 + t * 5) * 40); q.lineTo(1280, 2100); q.closePath(); }, '#5a2a10', { box: [-200, wy - 60, 1480, 900], shade: .4 });
      const r = rng(4); for (let i = 0; i < 8; i++) { const a = t * (1 + r()) + r() * 6; box(x, 200 + r() * 700, 700 + ((t * 300 + r() * 600) % 700), 40, 26, '#a8553a', { r: 3, lw: 4 }); } c.screen(); bar(c, '12:41 PM', .56); };
  },
  climb(c) {
    return t => { const x = c.ctx; c.view(540, 1150, lerp(1.05, 1.0, t / c.I.dur)); sky(x); building(x, 80, 1500, 920, 1400, '#a8553a');
      const fe = '#2a2a30'; for (const Y of [700, 1050]) { box(x, 160, Y, 760, 24, fe, { r: 0 }); for (let X = 170; X < 920; X += 40) line(x, [[X, Y], [X, Y - 110]], 5, fe); line(x, [[160, Y - 110], [920, Y - 110]], 7, fe); } for (let k = 0; k < 10; k++) line(x, [[700 + k * 14, 1050 - k * 35], [760 + k * 14, 1050 - k * 35]], 6, fe); line(x, [[700, 1050], [840, 700]], 7, fe); line(x, [[760, 1050], [900, 700]], 7, fe);
      const u = ease(clamp(t / (c.I.dur * .8))); kid(c, lerp(720, 860, u), lerp(1060, 700, u) + 0, .62, { t, mood: 'worried', armR: 2.6, armL: 2.2 + Math.sin(t * 8) * .3, gaze: -1 });
      const wy = lerp(1300, 1150, t / c.I.dur); ink(x, q => { q.moveTo(-200, 2100); q.lineTo(-200, wy); for (let X = -200; X <= 1280; X += 60) q.lineTo(X, wy + Math.sin(X * .015 + t * 4) * 30); q.lineTo(1280, 2100); q.closePath(); }, '#5a2a10', { box: [-200, wy - 60, 1480, 900], shade: .4 }); c.screen(); bar(c, '12:42 PM', .57); };
  },
  glue(c) {
    return t => { const x = c.ctx; c.view(540, 1300, lerp(1.0, 1.1, t / c.I.dur)); streetScene(x, { brown: true, tank: false, el: false }); gradient(x, [[0, '#4a2410'], [1, '#3a1a08']], -200, 1250, 1480, 900);
      x.save(); x.globalAlpha = .4; for (let i = 0; i < 20; i++) oval(x, (i * 137) % 1200 - 60, 1300 + (i * 71) % 500, 60, 14, '#8a4a1a', { lw: 0, shade: 0 }); x.restore();
      box(x, 380, 1240, 320, 200, '#7a5a3a', { r: 10 }); oval(x, 430, 1440, 50, 50, '#3a2a1a'); oval(x, 650, 1440, 50, 50, '#3a2a1a'); x.save(); x.globalAlpha = .9; gradient(x, [[0, 'rgba(74,36,16,.0)'], [.2, 'rgba(74,36,16,1)'], [1, 'rgba(58,26,8,1)']], -200, 1380, 1480, 700); x.restore();
      for (let i = 0; i < 3; i++) { const X = 700 + i * 60, Y = 900 + ((t * 40 + i * 30) % 90); x.save(); x.globalAlpha = .7; line(x, [[X, Y], [X + 10, Y - 60]], 14, 'rgba(255,255,255,.6)'); x.restore(); }
      c.screen(); text(x, '2°F → 40°F → cold again', 540, 560, { size: 56, font: 'Fredoka', weight: 700, col: '#e8f4ff', lw: 10 }); bar(c, 'JAN 15, 1919', .6); };
  },
  rescuers(c) {
    return t => { const x = c.ctx; c.view(540, 1250, lerp(1.0, 1.08, t / c.I.dur)); sky(x, 0); building(x, -120, 1340, 360, 900, '#8a4a34'); building(x, 860, 1340, 360, 860, '#7a4030'); gradient(x, [[0, '#4a2410'], [1, '#3a1a08']], -200, 1250, 1480, 900);
      const P = [[300, 1900, '#5a5a6a'], [560, 1860, '#3a4a6a'], [820, 1920, '#6a5a4a']]; P.forEach(([X, Y, col], i) => { person(c, X, Y, { skin: '#f1c8a8', hair: 'short', hairCol: '#3a2a1a', top: col, collar: '#e8e0d0', pants: '#2a2a2a', s: .8, t: t + i, mood: 'sad', armL: .7, armR: .7, hat: cap('#2a2a2a') }); });
      gradient(x, [[0, 'rgba(74,36,16,0)'], [.15, 'rgba(74,36,16,1)'], [1, 'rgba(58,26,8,1)']], -200, 1560, 1480, 600); c.vig = .45; c.fade = smooth(c.I.dur - .5, c.I.dur, t) * .6; c.screen(); bar(c, 'JAN 16, 1919', .7); };
  },
  blame(c) {
    return t => { const x = c.ctx; c.view(540, 1100, lerp(1.1, 1.0, t / c.I.dur)); wall(x, '#6a4a3a', 0, 1400, 'rgba(0,0,0,.08)'); floor(x, '#6a4a30', 1400); person(c, 540, 1900, { ...BOSS, s: 1.1, mood: 'talk', armR: 1.6 + Math.sin(t * 4) * .2, armL: .3, t, gaze: 1 });
      c.screen(); box(x, 190, 330, 700, 170, '#f4ead4', { r: 10, lw: 7 }); text(x, 'IT WAS A BOMB!', 540, 415, { size: 84, font: 'AlegreyaSC', col: '#7a1a1a', stroke: false }); bar(c, '1919', .75); };
  },
  court(c) {
    return t => { const x = c.ctx; c.view(540, 1100, lerp(1.0, 1.08, t / c.I.dur)); wall(x, '#5a3a2a', 0, 1400); box(x, 160, 700, 760, 700, '#6a3a1e', { r: 10, shade: .35 }); box(x, 120, 680, 840, 60, '#7a4a2a', { r: 6 });
      person(c, 540, 1320, { skin: '#f1c8a8', hair: 'bald', hairCol: '#e0e0e0', top: '#1c1c24', collar: '#ffffff', s: .9, mood: 'worried', armL: .2, armR: .2, t }); c.screen();
      const a = smooth(.6, 1.0, t); x.save(); x.globalAlpha = a; x.translate(540, 1560); x.rotate(-.05); box(x, -330, -110, 660, 220, '#f4ead4', { r: 8, lw: 8 }); text(x, 'TANK NEVER', 0, -40, { size: 70, font: 'AlegreyaSC', col: '#7a1a1a', stroke: false }); text(x, 'PROPERLY TESTED', 0, 40, { size: 62, font: 'AlegreyaSC', col: '#7a1a1a', stroke: false }); x.restore(); bar(c, '1925', .85); };
  },
  harbor(c) {
    return t => { const x = c.ctx; c.view(540, 1100, lerp(1.0, 1.06, t / c.I.dur)); sky(x); gradient(x, [[0, '#6a4a2a'], [1, '#4a2a14']], -200, 1100, 1480, 1000);
      for (let i = 0; i < 12; i++) { const Y = 1150 + i * 70; x.save(); x.globalAlpha = .3; line(x, [[-100 + Math.sin(t + i) * 30, Y], [1180, Y + 10]], 6, '#a0703a'); x.restore(); }
      box(x, 600, 980, 360, 130, '#7a4a2a', { r: 20 }); box(x, 700, 900, 120, 90, '#e8dcc0', { r: 6 }); line(x, [[760, 900], [760, 760]], 8); oval(x, 330, 360, 70, 70, '#ffe08a', { shade: .1 }); c.screen(); bar(c, 'SUMMER 1919', .9); };
  },
  sweet_end(c) {
    return t => { const x = c.ctx; const k = ease(t / c.I.dur); c.view(540, lerp(1250, 1150, k), lerp(1.1, 1.0, k)); sky(x, 1); building(x, -120, 1340, 360, 900, '#a8553a'); building(x, 860, 1340, 360, 860, '#9a4a34'); cobbles(x, 1340, '#9a8a7a');
      person(c, 540, 1850, { ...KID, hat: cap('#5a5a5a'), hairCol: '#c8c8c8', s: 1.0, mood: 'smile', armL: .2, armR: .2, t, bags: true }); // you, grown old
      x.save(); x.globalAlpha = .55; for (let i = 0; i < 5; i++) { const X = 260 + i * 140, Y = 1100 - ((t * 60 + i * 80) % 300); line(x, [[X, Y], [X + 20, Y - 40], [X - 10, Y - 90]], 10, '#c88a4a'); } x.restore(); c.screen(); bar(c, '1969', .95); };
  },
  outro(c) { const W = wheelState();
    return t => { c.screen(); const x = c.ctx; introWheel(x, 1.0 + t * .6, { ...W, year: () => ({ n: '????', era: '' }), settle: 99 }); c.fade = smooth(c.I.dur - .6, c.I.dur, t); };
  },
};
