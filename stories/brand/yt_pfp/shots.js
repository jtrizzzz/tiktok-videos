// YouTube channel profile picture: a curious kid in the story-Shorts toy style with a glowing question mark.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
export const CAPTION_MODE = 'line';
function question(mat) {
  const g = new THREE.Group();
  const arc = new THREE.Mesh(new THREE.TorusGeometry(1.0, .32, 20, 48, Math.PI * 1.35), mat); arc.rotation.z = -Math.PI * .45; arc.position.y = 1.55; g.add(arc);
  const stem = new THREE.Mesh(new THREE.CapsuleGeometry(.32, .7, 8, 20), mat); stem.position.set(0, .25, 0); g.add(stem);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.38, 24, 16), mat); dot.position.y = -.95; g.add(dot);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}
export const SHOTS = {
  pfp(c) {
    const { scene } = c; scene.background = new THREE.Color('#1b3a8f');
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshBasicMaterial({ map: K.canvasTex(512, 512, (x, w, h) => {
      const g = x.createRadialGradient(w * .5, h * .42, 10, w / 2, h / 2, w * .7); g.addColorStop(0, '#5fd0ff'); g.addColorStop(.5, '#2f6fe8'); g.addColorStop(1, '#23217a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.globalAlpha = .1; x.fillStyle = '#ffffff'; for (let i = 0; i < 20; i++) { x.save(); x.translate(w / 2, h * .42); x.rotate(i / 20 * Math.PI * 2); x.beginPath(); x.moveTo(0, 0); x.lineTo(w, -30); x.lineTo(w, 30); x.fill(); x.restore(); } }) }));
    bg.position.set(0, 4, -10); scene.add(bg);
    const kid = K.person({ style: 'hoodie', top: '#ff7a3d', topDark: '#e05a20', pants: '#2b3a7a', hair: 'spiky', hairColor: '#3a2412', skin: K.SKIN.tan, shoes: '#ffffff', seed: .3 });
    kid.position.set(-.9, 0, 0); kid.rotation.y = .35; scene.add(kid);
    const qm = new THREE.MeshStandardMaterial({ color: '#ffc21a', emissive: '#ff9d00', emissiveIntensity: .18, roughness: .3, metalness: .2 });
    const q = question(qm); q.position.set(2.2, 6.0, -1.2); q.rotation.z = -.18; q.scale.setScalar(1.05); scene.add(q);
    const L = K.interiorLook(scene, { focus: [0, 4, 0], kx: -10, kz: 16, key: 2.0, hemi: .95, shadow: 8 });
    const rim = new THREE.DirectionalLight('#bfe8ff', 1.3); rim.position.set(8, 8, -8); scene.add(rim);
    const glow = new THREE.PointLight('#ffd23f', 8, 8, 1.6); glow.position.set(2.0, 6.0, .6); scene.add(glow);
    const s = K.sparkles(30, '#fff6c8', 11); s.material.size = .45; scene.add(s);
    return t => { c.cam([{ t: 0, p: [.75, 6.2, 27.5], l: [.75, 5.2, 0], fov: 34 }], 0);
      kid.reset(); const u = kid.userData; u.armR.rotation.x = -2.25; u.armR.rotation.z = .55; u.head.rotation.z = .1; u.head.rotation.y = .15; kid.setFace('happy');
      s.position.set(2.5, 6.3, -1.0); s.burst(.42, 2.2); };
  },
};
