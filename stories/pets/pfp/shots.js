// Profile picture for Lord Nibbleton: centred portrait on a regal backdrop (crop the middle square).
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import { nibbleton } from '/pets/nib1/shots.js';
export const CAPTION_MODE = 'line';
export const SHOTS = {
  pfp(c) {
    const { scene } = c; scene.background = new THREE.Color('#2b1f5c');
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ map: K.canvasTex(512, 512, (x, w, h) => { const g = x.createRadialGradient(w / 2, h * .45, 20, w / 2, h / 2, w * .62); g.addColorStop(0, '#ffd27a'); g.addColorStop(.45, '#ff8a5c'); g.addColorStop(1, '#5b2a86'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.globalAlpha = .12; x.fillStyle = '#ffffff'; for (let i = 0; i < 24; i++) { x.save(); x.translate(w / 2, h * .45); x.rotate(i / 24 * Math.PI * 2); x.beginPath(); x.moveTo(0, 0); x.lineTo(w, -26); x.lineTo(w, 26); x.fill(); x.restore(); } }) }));
    bg.position.set(0, 2, -6); scene.add(bg);
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, .5, 48), K.mat('#7a3fb0', { rough: .4 })); floor.position.y = -.25; floor.receiveShadow = true; scene.add(floor);
    const p = nibbleton(); p.rotation.y = .18; scene.add(p);
    const L = K.interiorLook(scene, { focus: [0, 1.5, 0], kx: -8, kz: 14, key: 2.1, hemi: .9, shadow: 6 });
    const rim = new THREE.DirectionalLight('#ffe0a0', 1.4); rim.position.set(6, 6, -6); scene.add(rim);
    const s = K.sparkles(26, '#fff6c8', 5); s.material.size = .35; scene.add(s);
    return t => { c.cam([{ t: 0, p: [.9, 2.3, 15.0], l: [0, 1.55, 0], fov: 34 }], 0);
      p.idle(0); p.expr({ brows: [-.2, .9], lid: .35 }); s.position.set(1.0, 2.6, 2.2); s.burst(.35, 1.4); };
  },
};
