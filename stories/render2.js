// usage: node render2.js ep2 [--only i,j] [--stills t1,t2] [--force] [--stage web3]   (an episode folder holding a file named stage3 uses the 2D stage)
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const ep = process.argv[2]; const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const root = __dirname; const T = JSON.parse(fs.readFileSync(path.join(root, ep, 'timing.json'))); const SC = JSON.parse(fs.readFileSync(path.join(root, ep, 'script.json')));
const FPS = 30;
const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r); }).listen(0);
const segs = [];
SC.forEach((l, li) => { const L = T.lines[li]; const lw = T.words.filter(w => w.line === li);
  l.shots.forEach(([shot, wi], j) => { let st = j === 0 ? (li === 0 ? 0 : L.start - .1) : lw[wi].t - .06; segs.push({ shot, start: +st.toFixed(3), line: li, lineStart: L.start, lineEnd: L.end, words: lw }); }); });
segs.forEach((s, i) => { s.end = i < segs.length - 1 ? segs[i + 1].start : T.total; s.f0 = Math.round(s.start * FPS); s.f1 = Math.round(s.end * FPS); if (s.f1 - s.f0 < 10) console.log('WARN short shot', s.shot, s.f1 - s.f0); });
fs.writeFileSync(path.join(root, ep, 'segments.json'), JSON.stringify(segs.map(s => ({ shot: s.shot, start: s.start, end: s.end, f0: s.f0, f1: s.f1, line: s.line })), null, 1));
(async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => { if (m.type() === 'error') console.log('PAGE', m.text().slice(0, 300)); }); p.on('pageerror', e => console.log('PAGEERR', e.message));
  const stage = arg('--stage') || (fs.existsSync(path.join(root, ep, 'stage3')) ? 'web3' : 'web2'); await p.goto(`http://localhost:${port}/${stage}/index.html?ep=${ep}`); await p.waitForFunction('window.stageReady === true', null, { timeout: 120000 });
  const META = fs.existsSync(path.join(root, ep, 'meta.json')) ? JSON.parse(fs.readFileSync(path.join(root, ep, 'meta.json'))) : {};
  const red = META.red || [], green = META.green || [];
  await p.evaluate(([w, le, r, g]) => window.setWords(w, le, r, g), [T.words, T.lines.map(l => l.end), red, green]);
  const outDir = path.join(root, ep, 'scenes'); fs.mkdirSync(outDir, { recursive: true });
  const stills = arg('--stills'), only = arg('--only');
  if (stills) { const sd = path.join(root, ep, 'stills'); fs.mkdirSync(sd, { recursive: true });
    const FI = fs.existsSync(path.join(sd, 'frames.json')) ? JSON.parse(fs.readFileSync(path.join(sd, 'frames.json'))) : {};
    const list = stills === 'mid' ? segs.map(s => +((s.start + s.end) / 2).toFixed(2)) : stills.split(',').map(Number);
    for (const ts of list) { const s = segs.find(s => ts >= s.start && ts < s.end) || segs[segs.length - 1];
      await p.evaluate(([sh, sg]) => window.setupShot(null, sh, sg), [s.shot, s]);
      const d = await p.evaluate(([lt, at]) => window.renderFrame(lt, at), [ts - s.start, ts]);
      fs.writeFileSync(path.join(sd, `st_${ts.toFixed(2)}_${s.shot}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
      FI[`st_${ts.toFixed(2)}_${s.shot}.jpg`] = await p.evaluate(() => window.frameInfo()); console.log('still', ts, s.shot, JSON.stringify(await p.evaluate(() => window.camInfo()))); }
    fs.writeFileSync(path.join(sd, 'frames.json'), JSON.stringify(FI, null, 1)); await b.close(); srv.close(); return; }
  for (let i = 0; i < segs.length; i++) { const s = segs[i]; const name = `s${String(i).padStart(2, '0')}_${s.shot}.mp4`; const final = path.join(outDir, name);
    if (only && !only.split(',').includes(String(i))) continue; if (!only && !process.argv.includes('--force') && fs.existsSync(final)) { console.log('skip', name); continue; }
    await p.evaluate(([sh, sg]) => window.setupShot(null, sh, sg), [s.shot, s]);
    const tmp = path.join(outDir, `tmp_${name}`);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = s.f0; f < s.f1; f++) { const abs = f / FPS; const d = await p.evaluate(([lt, at]) => window.renderFrame(lt, at), [abs - s.start, abs]); const buf = Buffer.from(d.split(',')[1], 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); const code = await new Promise(r => ff.on('close', r)); if (code === 0) fs.renameSync(tmp, final); else console.log('ffmpeg failed', name);
    console.log('done', name, s.f1 - s.f0, 'frames', ((Date.now() - t0) / Math.max(1, s.f1 - s.f0)).toFixed(0), 'ms/f'); }
  await b.close(); srv.close();
})();
