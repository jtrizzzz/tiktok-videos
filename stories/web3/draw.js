// Illustration kit for the 2D history niche: inked shapes with soft shading, paper look, cartoon people,
// the year-wheel intro, the globe zoom and the time bar. Everything draws into a 2D context in painting pixels.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
export function rng(seed) { let s = seed * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
export const INK = '#2a1a14';

// ---------- colour helpers ----------
function hex(c) { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); }
export function shade(c, k) { const [r, g, b] = hex(c); const f = v => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)); return `rgb(${f(r)},${f(g)},${f(b)})`; }

// ---------- inked shapes ----------
// path(x) builds a path; fill is a colour; o.lw outline width, o.shade 0..1 darker side, o.dir light direction in radians, o.hi highlight
export function ink(x, path, fill, o = {}) {
  x.save(); x.beginPath(); path(x); if (fill) { x.fillStyle = fill; x.fill(); }
  if (fill && o.shade !== 0) { const b = o.box; x.save(); x.clip(); const sh = o.shade ?? .22;
    if (b) { const [bx, by, bw, bh] = b; const d = o.dir ?? -2.4; const cx = bx + bw / 2, cy = by + bh / 2, r = Math.max(bw, bh) * .7;
      const g = x.createLinearGradient(cx + Math.cos(d) * r, cy + Math.sin(d) * r, cx - Math.cos(d) * r, cy - Math.sin(d) * r);
      g.addColorStop(0, 'rgba(255,245,220,' + (o.hi ?? .16) + ')'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,15,5,' + sh + ')'); x.fillStyle = g; x.fillRect(bx - 5, by - 5, bw + 10, bh + 10); }
    x.restore(); }
  if (o.lw !== 0) { x.lineWidth = o.lw ?? 6; x.strokeStyle = o.stroke || INK; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); }
  x.restore();
}
export const rr = (X, Y, w, h, r) => x => x.roundRect(X, Y, w, h, r);
export const el = (X, Y, rx, ry, rot = 0) => x => x.ellipse(X, Y, rx, ry, rot, 0, Math.PI * 2);
export const poly = pts => x => { x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) x.lineTo(p[0], p[1]); x.closePath(); };
export function box(x, X, Y, w, h, fill, o = {}) { ink(x, rr(X, Y, w, h, o.r ?? 8), fill, { ...o, box: [X, Y, w, h] }); }
export function oval(x, X, Y, rx, ry, fill, o = {}) { ink(x, el(X, Y, rx, ry, o.rot || 0), fill, { ...o, box: [X - rx, Y - ry, rx * 2, ry * 2] }); }
export function line(x, pts, w = 6, col = INK) { x.save(); x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) x.lineTo(p[0], p[1]); x.lineWidth = w; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); x.restore(); }
// a thick inked limb (arm/leg) from a to b with width w: outline then fill
export function limb(x, a, b, w, fill, end = null) {
  x.save(); x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineWidth = w + 12; x.strokeStyle = INK; x.stroke(); x.lineWidth = w; x.strokeStyle = fill; x.stroke();
  x.globalAlpha = .18; x.lineWidth = w * .35; x.strokeStyle = '#000'; x.beginPath(); const nx = -(b[1] - a[1]), ny = b[0] - a[0], L = Math.hypot(nx, ny) || 1; x.moveTo(a[0] + nx / L * w * .28, a[1] + ny / L * w * .28); x.lineTo(b[0] + nx / L * w * .28, b[1] + ny / L * w * .28); x.stroke(); x.restore();
  if (end) end(b);
}
export function text(x, s, X, Y, o = {}) { x.save(); x.font = `${o.weight || 800} ${o.size || 80}px ${o.font || 'Alegreya'}`; x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  if (o.rot) { x.translate(X, Y); x.rotate(o.rot); X = 0; Y = 0; }
  if (o.stroke !== false) { x.lineWidth = o.lw ?? 12; x.strokeStyle = o.strokeCol || INK; x.strokeText(s, X, Y); } x.fillStyle = o.col || '#fff'; x.fillText(s, X, Y); x.restore(); }

// ---------- backgrounds ----------
export function gradient(x, stops, X = 0, Y = 0, w = 1080, h = 1920, vertical = true) { const g = vertical ? x.createLinearGradient(0, Y, 0, Y + h) : x.createLinearGradient(X, 0, X + w, 0); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(X, Y, w, h); }
export function stars(x, n, seed, t = 0, w = 1080, h = 1100) { const r = rng(seed); x.save(); for (let i = 0; i < n; i++) { const X = r() * w, Y = r() * h, s = .8 + r() * 2.2, tw = .5 + .5 * Math.sin(t * 2 + i); x.globalAlpha = .35 + .5 * tw; x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, s, 0, 7); x.fill(); } x.restore(); }
export function rays(x, cx, cy, n, t, c1, c2, R = 2400) { x.save(); x.fillStyle = c1; x.fillRect(cx - R, cy - R, R * 2, R * 2); x.fillStyle = c2; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t * .15; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, a, a + Math.PI / n); x.closePath(); x.fill(); } x.restore(); }
// wall with vertical planks or wallpaper stripes, floor boards, window with curtains
export function wall(x, col, Y0 = 0, Y1 = 1300, stripe = null) { x.fillStyle = col; x.fillRect(-200, Y0, 1480, Y1 - Y0); if (stripe) { x.fillStyle = stripe; for (let X = -200; X < 1280; X += 90) x.fillRect(X, Y0, 38, Y1 - Y0); } x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(-200, Y1 - 30, 1480, 30); }
export function floor(x, col, Y0 = 1300, Y1 = 2100) { gradient(x, [[0, shade(col, -.25)], [1, shade(col, .06)]], -200, Y0, 1480, Y1 - Y0); x.save(); x.strokeStyle = 'rgba(40,20,10,.35)'; x.lineWidth = 4; for (let i = -12; i < 26; i++) { x.beginPath(); x.moveTo(540 + i * 40, Y0); x.lineTo(540 + i * 160, Y1); x.stroke(); } for (let k = 0; k < 8; k++) { const y = Y0 + Math.pow(k / 8, 1.6) * (Y1 - Y0); x.beginPath(); x.moveTo(-200, y); x.lineTo(1280, y); x.stroke(); } x.restore(); }
export function windowFrame(x, X, Y, w, h, sky, o = {}) { box(x, X - 18, Y - 18, w + 36, h + 36, o.frame || '#f2e6cf', { r: 6, shade: .15 }); x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); if (typeof sky === 'function') sky(x, X, Y, w, h); else gradient(x, [[0, sky[0]], [1, sky[1]]], X, Y, w, h); x.restore();
  line(x, [[X + w / 2, Y], [X + w / 2, Y + h]], 12, o.frame || '#f2e6cf'); line(x, [[X, Y + h / 2], [X + w, Y + h / 2]], 12, o.frame || '#f2e6cf'); x.strokeStyle = INK; x.lineWidth = 5; x.strokeRect(X, Y, w, h);
  if (o.curtain) for (const s of [-1, 1]) { const cx = s < 0 ? X - 40 : X + w + 40; ink(x, p => { p.moveTo(cx - 70, Y - 60); p.lineTo(cx + 70, Y - 60); p.quadraticCurveTo(cx + 40 * s, Y + h * .5, cx + 60, Y + h + 60); p.lineTo(cx - 60, Y + h + 60); p.quadraticCurveTo(cx - 40 * s, Y + h * .5, cx - 70, Y - 60); }, o.curtain, { box: [cx - 70, Y - 60, 140, h + 120], shade: .35 }); } }

// ---------- time bar (top) ----------
export function timeBar(x, label, k = .5, o = {}) { const X = 250, Y = 130, w = 580, h = 26; x.save();
  const g = x.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, '#2a3358'); g.addColorStop(.25, '#e9a45a'); g.addColorStop(.5, '#fff1c8'); g.addColorStop(.75, '#e9a45a'); g.addColorStop(1, '#2a3358');
  x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.roundRect(X - 6, Y - 4, w + 12, h + 12, 20); x.fill(); x.fillStyle = g; x.beginPath(); x.roundRect(X, Y, w, h, 14); x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke();
  const px = X + w * clamp(k); line(x, [[px, Y - 26], [px, Y + h + 4]], 6); x.fillStyle = '#fff'; x.beginPath(); x.arc(px, Y - 30, 13, 0, 7); x.fill(); x.lineWidth = 5; x.stroke();
  text(x, label, 540, Y + 82, { size: 56, font: 'AlegreyaSC', lw: 11 }); x.restore(); }

// ---------- the intro: "When will you be born this time?" ----------
// The year wheel is a big arc of ruler tiles with little icons under it; it spins fast through eras and settles on the final year.
const ERA_ICONS = ['pyramid', 'column', 'castle', 'ship', 'lamp', 'train', 'plane', 'tv', 'rocket', 'phone'];
export function icon(x, kind, X, Y, s = 1) { x.save(); x.translate(X, Y); x.scale(s, s);
  switch (kind) {
    case 'pyramid': ink(x, poly([[-60, 40], [0, -60], [60, 40]]), '#e6b552', { box: [-60, -60, 120, 100] }); break;
    case 'column': box(x, -26, -60, 52, 100, '#eadfc8'); box(x, -40, -72, 80, 16, '#eadfc8', { r: 4 }); break;
    case 'castle': box(x, -55, -30, 110, 70, '#a9a39a'); for (const k of [-55, -15, 25]) box(x, k, -52, 30, 26, '#a9a39a', { r: 3 }); box(x, -14, 5, 28, 35, '#5a3a24', { r: 12 }); break;
    case 'ship': ink(x, p => { p.moveTo(-70, 10); p.lineTo(70, 10); p.lineTo(50, 40); p.lineTo(-50, 40); p.closePath(); }, '#8a5a34', { box: [-70, 10, 140, 30] }); line(x, [[0, 10], [0, -70]], 7); ink(x, poly([[4, -65], [50, -10], [4, -10]]), '#f4ecd8', { box: [4, -65, 46, 55] }); break;
    case 'lamp': box(x, -8, -30, 16, 70, '#3a3a3a', { r: 4 }); oval(x, 0, -44, 26, 22, '#ffd36b'); break;
    case 'train': box(x, -70, -30, 110, 60, '#c0392b'); box(x, 20, -60, 30, 30, '#333', { r: 4 }); for (const k of [-45, 15]) oval(x, k, 34, 16, 16, '#333'); break;
    case 'plane': ink(x, p => { p.ellipse(0, 0, 70, 16, 0, 0, 7); }, '#d9dde2', { box: [-70, -16, 140, 32] }); ink(x, poly([[-10, 0], [25, -50], [35, -50], [20, 0]]), '#c0c6cc', { box: [-10, -50, 45, 50] }); break;
    case 'tv': box(x, -55, -45, 110, 85, '#8a5a34'); box(x, -42, -34, 70, 60, '#9ad0c8', { r: 14 }); break;
    case 'rocket': ink(x, p => { p.moveTo(0, -70); p.quadraticCurveTo(30, -30, 24, 30); p.lineTo(-24, 30); p.quadraticCurveTo(-30, -30, 0, -70); }, '#eef0f4', { box: [-30, -70, 60, 100] }); oval(x, 0, -20, 11, 11, '#5ab0e0'); break;
    case 'phone': box(x, -28, -55, 56, 100, '#222', { r: 12 }); box(x, -20, -45, 40, 76, '#6ac0ff', { r: 6 }); break;
    default: if (typeof kind === 'function') kind(x);
  } x.restore(); }
// years: list of [time, label] keyframes shown big; icons: era icons for the final tile area; k: settle 0..1
export function introWheel(x, t, o) {
  const W = 1080; gradient(x, [[0, '#0d1433'], [.55, '#1d2a5c'], [1, '#22356a']]); stars(x, 140, 9, t, W, 900);
  const settle = o.settle ?? 3.4, flash = o.flash ?? settle + .2;
  if (t > flash) { x.save(); x.globalAlpha = smooth(flash, flash + .3, t) * .5; rays(x, 540, 700, 20, t, 'rgba(0,0,0,0)', 'rgba(255,240,200,.35)'); x.restore(); }
  // headline
  x.save(); x.font = '700 70px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const hl = 'When will you'; x.lineWidth = 12; x.strokeStyle = INK;
  const ww = x.measureText('When ').width, tw = x.measureText(hl).width; x.strokeText(hl, 540, 280); x.fillStyle = '#fff'; x.fillText(hl, 540, 280); x.textAlign = 'left'; x.fillStyle = '#ffc531'; x.fillText('When', 540 - tw / 2, 280);
  x.textAlign = 'center'; x.strokeText('be born this time?', 540, 360); x.fillStyle = '#fff'; x.fillText('be born this time?', 540, 360); x.restore();
  // spinning wheel: position p in "tile units" eases to the final index
  const P = o.pos(t); const R = 1350, cy = 880 + R; const tile = 176 / R; // radians per tile
  x.save(); x.beginPath(); x.arc(540, cy, R + 50, 0, 7); x.arc(540, cy, R - 360, 0, 7, true); x.fillStyle = '#26356e'; x.fill('evenodd'); x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.35)'; x.stroke(); x.restore();
  const blur = Math.min(1, Math.abs(o.speed(t)) / 6);
  for (let k = Math.floor(P) - 8; k <= Math.floor(P) + 8; k++) { const a = -Math.PI / 2 + (k - P) * tile; const X = 540 + Math.cos(a) * R, Y = cy + Math.sin(a) * R;
    x.save(); x.translate(X, Y); x.rotate(a + Math.PI / 2); const sel = Math.abs(k - P) < .5 && t > settle;
    box(x, -88, -46, 176, 92, sel ? '#f7d774' : '#dfe4ef', { r: 6, shade: .28, lw: 6 }); for (const s of [-88, 88]) { x.beginPath(); x.arc(s, -50, 9, 0, 7); x.fillStyle = '#e0b040'; x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); } for (let q = -70; q <= 70; q += 20) line(x, [[q, 30], [q, 44]], 3, 'rgba(40,30,30,.5)');
    if (blur < .5) text(x, o.label(k), 0, -4, { size: 50, font: 'Fredoka', weight: 700, col: INK, stroke: false });
    else { x.fillStyle = 'rgba(40,30,30,.35)'; x.fillRect(-50, -6, 100, 12); }
    const ic = o.icon(k); if (ic) { x.globalAlpha = blur > .5 ? .5 : 1; icon(x, ic, 0, 175, 1.25); if (blur > .5) { x.globalAlpha = .25; icon(x, ic, -34, 175, 1.25); icon(x, ic, 34, 175, 1.25); } }
    x.restore(); }
  // ground band under the wheel
  x.save(); x.beginPath(); x.arc(540, cy + 150, R - 40, 0, 7); x.fillStyle = '#2f5a62'; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); for (let k = 1; k < 5; k++) { x.beginPath(); x.arc(540, cy + 150 + k * 130, R - 40, 0, 7); x.fillStyle = shade('#2f5a62', -.08 * k); x.fill(); } x.globalAlpha = .12; const rr2 = rng(3); for (let i = 0; i < 14; i++) { x.save(); x.translate(80 + rr2() * 920, 1450 + rr2() * 420); x.rotate(rr2() * 6); line(x, [[-40, 0], [40, 0]], 14, '#cfe'); oval(x, -46, -8, 12, 12, '#cfe', { lw: 0, shade: 0 }); oval(x, -46, 8, 12, 12, '#cfe', { lw: 0, shade: 0 }); oval(x, 46, -8, 12, 12, '#cfe', { lw: 0, shade: 0 }); oval(x, 46, 8, 12, 12, '#cfe', { lw: 0, shade: 0 }); x.restore(); } x.restore();
  // eyeball pin
  const by = 690 + Math.sin(t * 6) * 3 * (t < settle ? 1 : 0); ink(x, poly([[530, by + 30], [550, by + 30], [540, by + 130]]), '#d23a2a', { box: [530, by + 30, 20, 100] });
  oval(x, 540, by, 44, 44, '#ffffff', { shade: .2 }); const look = t < settle ? Math.sin(t * 9) * 8 : 0; oval(x, 540 + look, by + 5, 19, 19, '#1c120e', { lw: 0, shade: 0 }); x.fillStyle = '#fff'; x.beginPath(); x.arc(548 + look, by - 3, 6, 0, 7); x.fill();
  // big year
  const big = o.year(t); const pop = t > settle ? 1 + .25 * (1 - smooth(settle, settle + .25, t)) : 1; x.save(); x.translate(540, 520); x.scale(pop, pop);
  text(x, big.n, big.era ? -40 : 0, 0, { size: 150, font: 'Fredoka', weight: 700, lw: 16, col: t > settle ? '#ffc531' : '#fff3dc' }); if (big.era) text(x, big.era, x.measureText ? 170 : 170, 18, { size: 66, font: 'Fredoka', weight: 700, lw: 12, col: '#fff3dc', align: 'left' }); x.restore();
}

// ---------- globe ----------
// very simplified continents as [lon, lat] rings (orthographic projection, rotating)
export const LAND = {
  namerica: [[-165, 65], [-140, 70], [-110, 72], [-80, 72], [-65, 60], [-55, 50], [-70, 43], [-76, 35], [-81, 25], [-90, 29], [-97, 26], [-97, 20], [-88, 16], [-83, 9], [-80, 8], [-92, 15], [-105, 20], [-112, 29], [-118, 34], [-124, 41], [-124, 48], [-133, 55], [-150, 60], [-165, 62]],
  samerica: [[-80, 8], [-72, 12], [-62, 10], [-50, 2], [-35, -6], [-39, -15], [-48, -26], [-58, -38], [-65, -45], [-68, -54], [-74, -50], [-72, -35], [-71, -18], [-81, -5]],
  europe: [[-10, 36], [0, 43], [-2, 48], [-5, 54], [-3, 58], [5, 58], [8, 55], [12, 57], [18, 60], [22, 66], [30, 70], [40, 66], [42, 55], [40, 45], [28, 41], [23, 38], [18, 40], [12, 44], [8, 44], [3, 42]],
  uk: [[-5.5, 50], [1.5, 51], [1.7, 53], [-0.5, 54.5], [-2, 57.6], [-5, 58.6], [-6.2, 56.5], [-4.8, 54.8], [-3, 53.4], [-4.5, 51.6]],
  africa: [[-17, 21], [-10, 30], [-5, 36], [10, 37], [20, 32], [32, 31], [35, 24], [43, 12], [51, 12], [42, -2], [40, -15], [33, -26], [20, -35], [14, -22], [12, -6], [9, 4], [-8, 5], [-15, 10]],
  asia: [[28, 41], [40, 45], [42, 55], [40, 66], [60, 70], [90, 76], [120, 73], [140, 72], [170, 66], [160, 58], [142, 52], [135, 43], [128, 35], [121, 30], [120, 22], [108, 20], [106, 10], [100, 14], [98, 8], [92, 21], [80, 15], [72, 22], [62, 25], [52, 27], [48, 30], [36, 34]],
  australia: [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [151, -34], [146, -39], [138, -35], [130, -32], [118, -35], [114, -30]],
  greenland: [[-55, 60], [-44, 60], [-22, 70], [-18, 80], [-45, 83], [-65, 79], [-58, 70]],
};
function ortho(lon, lat, lon0, lat0) { const r = Math.PI / 180, cl = Math.cos(lat * r), x = cl * Math.sin((lon - lon0) * r), y = Math.cos(lat0 * r) * Math.sin(lat * r) - Math.sin(lat0 * r) * cl * Math.cos((lon - lon0) * r); const vis = Math.sin(lat0 * r) * Math.sin(lat * r) + Math.cos(lat0 * r) * cl * Math.cos((lon - lon0) * r); return [x, -y, vis]; }
export function globe(x, cx, cy, R, lon0, lat0, o = {}) {
  x.save(); const g = x.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R); g.addColorStop(0, '#5fb6e6'); g.addColorStop(1, '#2a6fa8'); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fillStyle = g; x.fill(); x.clip();
  const draw = (ring, col) => { const pts = ring.map(([lo, la]) => ortho(lo, la, lon0, lat0)); if (pts.every(p => p[2] < 0)) return; x.beginPath(); pts.forEach(([px, py, v], i) => { const k = v < 0 ? 1 / Math.hypot(px, py || 1e-6) : 1; const X = cx + px * R * k, Y = cy + py * R * k; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); x.fillStyle = col; x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); };
  for (const [k, ring] of Object.entries(LAND)) draw(ring, o.hi === k ? '#f6c945' : '#f0e4c0');
  if (o.hiRing) draw(o.hiRing, '#f6c945');
  const sh = x.createRadialGradient(cx - R * .4, cy - R * .45, R * .2, cx, cy, R * 1.05); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,10,40,.45)'); x.fillStyle = sh; x.fillRect(cx - R, cy - R, R * 2, R * 2); x.restore();
  x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); x.restore();
  if (o.pin) { const [px, py, v] = ortho(o.pin[0], o.pin[1], lon0, lat0); if (v > 0) { const X = cx + px * R, Y = cy + py * R; line(x, [[X, Y], [X, Y - 60]], 9, '#c0392b'); oval(x, X, Y - 80, 26, 26, '#fff'); oval(x, X, Y - 77, 11, 11, '#1c120e', { lw: 0, shade: 0 }); } }
}

// ---------- people ----------
// p: { skin, hair, hairCol, top, top2, pants, shoes, eyes, age, female, mood, bags, freckles, hat, s (scale), look, armL, armR (angles), legs }
export function person(c, X, Y, p = {}) {
  const x = c.ctx, s = p.s || 1; x.save(); x.translate(X, Y); x.scale(s * (p.flip ? -1 : 1), s);
  const skin = p.skin || '#f1c9a0', top = p.top || '#3c5a8a', pants = p.pants || '#4a3a2a', shoes = p.shoes || '#2a1a14';
  const t = p.t || 0, bob = Math.sin(t * 2.2) * 3;
  // legs
  if (!p.seated) { const la = p.legs ? p.legs[0] : 0, lb = p.legs ? p.legs[1] : 0;
    for (const [sx, a] of [[-38, la], [38, lb]]) { const hx = sx, hy = -300, fx = hx + Math.sin(a) * 280, fy = hy + Math.cos(a) * 280; limb(x, [hx, hy], [fx, fy - 20], 58, pants); ink(x, p2 => p2.ellipse(fx + 14, fy - 8, 44, 24, 0, 0, 7), shoes, { box: [fx - 30, fy - 32, 88, 48] }); } }
  // torso
  const ty = -560 + bob; ink(x, q => { q.moveTo(-110, ty + 40); q.quadraticCurveTo(-118, ty + 240, -92, ty + 280); q.lineTo(92, ty + 280); q.quadraticCurveTo(118, ty + 240, 110, ty + 40); q.quadraticCurveTo(0, ty - 10, -110, ty + 40); }, top, { box: [-118, ty, 236, 280], shade: .3 });
  if (p.top2) { ink(x, poly([[-30, ty + 14], [0, ty + 110], [30, ty + 14]]), p.top2, { box: [-30, ty, 60, 110] }); }
  if (p.tie) { ink(x, poly([[-12, ty + 30], [12, ty + 30], [18, ty + 170], [0, ty + 196], [-18, ty + 170]]), p.tie, { box: [-18, ty + 30, 36, 166] }); }
  if (p.collar !== false) { ink(x, poly([[-52, ty + 4], [0, ty + 50], [-12, ty + 72], [-62, ty + 30]]), p.collar || '#ffffff', { box: [-62, ty, 62, 72] }); ink(x, poly([[52, ty + 4], [0, ty + 50], [12, ty + 72], [62, ty + 30]]), p.collar || '#ffffff', { box: [0, ty, 62, 72] }); }
  // arms: angles in radians from straight down (positive = out to the side); hands at ends
  const arm = (sx, a, reach = 250) => { const sxp = sx * 100, sy = ty + 60; const ex = sxp + Math.sin(a) * reach * sx, ey = sy + Math.cos(a) * reach; limb(x, [sxp, sy], [ex, ey], 54, top); oval(x, ex, ey + 8, 30, 30, skin, { shade: .2 }); return [ex, ey + 8]; };
  const hL = arm(-1, p.armL ?? .12), hR = arm(1, p.armR ?? .12);
  // head
  const hx = (p.look || 0) * 6, hy = ty - 150 + bob * .5, HR = 150; x.save(); x.translate(hx, hy); x.rotate(p.tilt || 0);
  if (p.hairBack) p.hairBack(x); else hairBack(x, p);
  ink(x, q => q.rect(-34, 90, 68, 70), skin, { box: [-34, 90, 68, 70], shade: .35 }); // neck
  oval(x, -HR + 8, 20, 30, 40, skin, { shade: .3 }); oval(x, HR - 8, 20, 30, 40, skin, { shade: .3 }); // ears
  ink(x, q => { q.moveTo(-HR, -40); q.quadraticCurveTo(-HR, -HR - 20, 0, -HR - 20); q.quadraticCurveTo(HR, -HR - 20, HR, -40); q.quadraticCurveTo(HR + 6, 110, 0, 140); q.quadraticCurveTo(-HR - 6, 110, -HR, -40); }, skin, { box: [-HR, -HR - 20, HR * 2, HR * 2 + 20], shade: .22, hi: .2 });
  face(x, p, t); hairFront(x, p); if (p.hat) p.hat(x);
  // face box in screen space for the framing check
  const m = x.getTransform(); const pt = (a, b) => [(m.a * a + m.c * b + m.e) / 1080, (m.b * a + m.d * b + m.f) / 1920]; const [a0, b0] = pt(-HR, -HR - 20), [a1, b1] = pt(HR, 140);
  (c.faces = c.faces || []).push({ x0: Math.min(a0, a1), x1: Math.max(a0, a1), y0: Math.min(b0, b1), y1: Math.max(b0, b1), h: Math.abs(b1 - b0) }); c.faces.sort((u, v) => v.h - u.h);
  x.restore(); x.restore(); return { hL: hL.map(v => v), hR, head: [hx, hy] };
}
function hairBack(x, p) { const col = p.hairCol || '#4a2c1a'; if (p.hair === 'braids') { for (const s of [-1, 1]) { ink(x, q => q.ellipse(s * 150, 90, 38, 110, s * .2, 0, 7), col, { box: [s * 150 - 38, -20, 76, 220] }); oval(x, s * 158, 210, 20, 16, p.bow || '#2a4a8a'); } }
  if (p.hair === 'bob' || p.hair === 'long') ink(x, q => { q.moveTo(-170, -60); q.quadraticCurveTo(-190, p.hair === 'long' ? 240 : 120, -120, p.hair === 'long' ? 260 : 130); q.lineTo(120, p.hair === 'long' ? 260 : 130); q.quadraticCurveTo(190, p.hair === 'long' ? 240 : 120, 170, -60); q.quadraticCurveTo(0, -220, -170, -60); }, col, { box: [-190, -220, 380, 480], shade: .3 }); }
function hairFront(x, p) { const col = p.hairCol || '#4a2c1a';
  switch (p.hair) {
    case 'bald': ink(x, q => { q.moveTo(-150, -20); q.quadraticCurveTo(-160, -70, -130, -90); q.lineTo(-120, 10); q.closePath(); }, col, { box: [-160, -90, 40, 100] }); ink(x, q => { q.moveTo(150, -20); q.quadraticCurveTo(160, -70, 130, -90); q.lineTo(120, 10); q.closePath(); }, col, { box: [120, -90, 40, 100] }); break;
    case 'none': break;
    default: ink(x, q => { q.moveTo(-158, -20); q.quadraticCurveTo(-170, -190, 0, -185); q.quadraticCurveTo(170, -190, 158, -20); q.quadraticCurveTo(150, -80, 110, -100); q.quadraticCurveTo(p.part === 'l' ? -20 : 40, -60, -60, -110); q.quadraticCurveTo(-120, -90, -158, -20); }, col, { box: [-170, -190, 340, 190], shade: .3, hi: .22 });
      x.save(); x.globalAlpha = .35; line(x, [[-60, -150], [-10, -120]], 5, shade(col, .4)); line(x, [[30, -160], [80, -130]], 5, shade(col, .4)); x.restore();
  } }
// moods: smile, happy, grin, worried, sad, shock, sick, proud, sleepy, talk
export function face(x, p, t = 0) { const mood = p.mood || 'smile', eyeCol = p.eyes || '#5a3a20';
  const ey = -14, ex = 58; const lid = mood === 'sleepy' ? .55 : mood === 'sick' ? .35 : mood === 'proud' ? .3 : 0; const big = mood === 'shock' ? 1.2 : 1;
  if (p.bags) for (const s of [-1, 1]) { x.save(); x.globalAlpha = .55; oval(x, s * ex, ey + 34, 38, 16, '#8a6a9a', { lw: 0, shade: 0 }); x.restore(); }
  for (const s of [-1, 1]) { oval(x, s * ex, ey, 34 * big, 40 * big, '#ffffff', { lw: 5, shade: .12 }); const lk = (p.gaze || 0) * 8; oval(x, s * ex + lk, ey + 4, 20 * big, 22 * big, eyeCol, { lw: 0, shade: 0 }); oval(x, s * ex + lk, ey + 4, 11 * big, 12 * big, '#140c08', { lw: 0, shade: 0 }); x.fillStyle = '#fff'; x.beginPath(); x.arc(s * ex + lk + 8, ey - 6, 6, 0, 7); x.fill();
    if (lid > 0) { x.save(); x.beginPath(); x.ellipse(s * ex, ey, 36 * big, 42 * big, 0, 0, 7); x.clip(); x.fillStyle = p.skin || '#f1c9a0'; x.fillRect(s * ex - 40, ey - 44, 80, 84 * lid); x.restore(); line(x, [[s * ex - 34, ey - 42 + 84 * lid], [s * ex + 34, ey - 42 + 84 * lid]], 5); }
    const br = { worried: [.35, -8], sad: [.35, -4], shock: [0, -22], sick: [.25, -4], proud: [-.15, 0], grin: [-.1, 0] }[mood] || [0, 0]; x.save(); x.translate(s * ex, ey - 64 + br[1]); x.rotate(s * br[0]); line(x, [[-30, 0], [30, -4]], 11, shade(p.hairCol || '#4a2c1a', -.2)); x.restore(); }
  if (p.freckles) { x.fillStyle = 'rgba(160,80,40,.5)'; for (const [a, b] of [[-70, 48], [-55, 60], [-85, 62], [70, 48], [55, 60], [85, 62]]) { x.beginPath(); x.arc(a, b, 4, 0, 7); x.fill(); } }
  x.save(); x.globalAlpha = .35; oval(x, -86, 56, 26, 14, '#ff7a6a', { lw: 0, shade: 0 }); oval(x, 86, 56, 26, 14, '#ff7a6a', { lw: 0, shade: 0 }); x.restore();
  ink(x, q => { q.moveTo(-6, 20); q.quadraticCurveTo(-18, 56, 4, 60); }, null, { lw: 5 });
  const talk = mood === 'talk' ? Math.abs(Math.sin(t * 14)) : 0;
  if (mood === 'happy' || mood === 'grin' || talk > .3) { ink(x, q => { q.moveTo(-50, 84); q.quadraticCurveTo(0, 84 - 6, 50, 84); q.quadraticCurveTo(0, 150 - (mood === 'talk' ? 40 * (1 - talk) : 0), -50, 84); }, '#7a2a2a', { lw: 5, shade: 0 }); if (mood === 'grin') { x.save(); x.beginPath(); x.moveTo(-46, 86); x.lineTo(46, 86); x.lineTo(40, 104); x.lineTo(-40, 104); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.restore(); } }
  else if (mood === 'shock') oval(x, 0, 100, 22, 30, '#5a1a1a');
  else if (mood === 'worried' || mood === 'sick') ink(x, q => { q.moveTo(-36, 104); q.quadraticCurveTo(0, 90, 36, 104); }, null, { lw: 6 });
  else if (mood === 'sad') ink(x, q => { q.moveTo(-36, 108); q.quadraticCurveTo(0, 84, 36, 108); }, null, { lw: 6 });
  else ink(x, q => { q.moveTo(-42, 88); q.quadraticCurveTo(0, 122, 42, 88); }, null, { lw: 6 });
}
