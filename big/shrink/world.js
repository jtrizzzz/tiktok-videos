// rock texture, tinted per place
const rockH=cv(1024,(g,n)=>{const I=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*8,w=(a,b)=>{const t=x/n;return fb(a,b,6)*(1-t)+fb(a-8,b,6)*t};const a=w(u,y/n*8),r=1-Math.abs(vn(u*1.0,y/n*8)*2-1);const v=cl(a*.8+.25*Math.pow(r,3))*255,i=(y*n+x)*4;I.data[i]=I.data[i+1]=I.data[i+2]=v;I.data[i+3]=255}g.putImageData(I,0,0)});
const rockN=norm(rockH,1024,7);const rockC=new T.CanvasTexture(cv(1024,(g,n)=>{g.drawImage(rockH,0,0);const I=g.getImageData(0,0,n,n);for(let i=0;i<I.data.length;i+=4){const v=120+I.data[i]*.75;I.data[i]=I.data[i+1]=I.data[i+2]=Math.min(255,v)}g.putImageData(I,0,0)}));rockC.wrapS=rockC.wrapT=T.MirroredRepeatWrapping;rockC.colorSpace=T.SRGBColorSpace;rockC.anisotropy=16;
// world-space rock: triplanar-ish tint, strata and glowing cracks
const rock=(c1,c2,o={})=>{const m=new T.MeshStandardMaterial({color:0xffffff,roughness:o.rough??.92,metalness:o.metal??0,flatShading:false,envMapIntensity:o.env??.5});m.userData={U:{c1:{value:new T.Color(c1)},c2:{value:new T.Color(c2)},gl:{value:new T.Color(o.glow??0)},gi:{value:o.gi??0},sc:{value:o.sc??.35},of:{value:0},st:{value:o.strata??1},tx:{value:rockC}}};
m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=transformed;wN=normalize(objectNormal);');
s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;uniform vec3 c1,c2,gl;uniform float gi,sc,of,st;uniform sampler2D tx;'+noiseGLSL+`
float TX(vec3 p,vec3 n){vec3 b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;return texture2D(tx,p.zy).r*b.x+texture2D(tx,p.xz).r*b.y+texture2D(tx,p.xy).r*b.z;}float rH;float crk;`).replace('#include <color_fragment>',`#include <color_fragment>
vec3 q=wP;q.y+=of;vec3 nn=normalize(wN);rH=TX(q*sc,nn);float r2=TX(q*sc*3.1+.37,nn);float band=n2(vec2(q.y*1.1+rH*1.6,3.))*.6+n2(vec2(q.y*3.7+r2,9.))*.4;vec3 col_=mix(c1,c2,mix(rH*.9,band,st*.75));diffuseColor.rgb=col_*(${(o.lo??.50).toFixed(3)}+${(o.hi??.75).toFixed(3)}*rH)*(${(o.lo2??.72).toFixed(3)}+${(o.hi2??.42).toFixed(3)}*r2);
float ck=abs(TX(q*sc*.62+.11,nn)-.62);crk=smoothstep(.030,.0,ck)*smoothstep(.35,.65,n2(wP.xz*.9+wP.y*.7+of*.3))*gi;`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hh=rH*${(o.bump??.16).toFixed(3)}/sc*.35+TX((wP+vec3(0.,of,0.))*sc*3.1+.37,normalize(wN))*.05;vec3 R1=cross(dy,normal),R2=cross(normal,dx);float dt=dot(dx,R1);vec3 gr=sign(dt)*(dFdx(hh)*R1+dFdy(hh)*R2);normal=normalize(abs(dt)*normal+gr);}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gl*crk*(1.+.6*rH);')};return m};

const jig=(g,a,s=1,o=0)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x+a*(vn(y*s+o,z*s+5)-.5)*2,y+a*(vn(x*s+9+o,z*s)-.5)*2,z+a*(vn(x*s+o,y*s+3)-.5)*2)}g.computeVertexNormals();return g};
const boulder=(r,o)=>{let g=new T.IcosahedronGeometry(r,3);g.deleteAttribute('uv');g.deleteAttribute('normal');g=MV(g,r*1e-4);return jig(g,r*.35,1.3/r,o)};

function kid(){const g=new T.Group(),M=(c,r=.75)=>mat({color:c,roughness:r}),sk=M(0xe8a878,.6),ov=M(0x3f8f5a),sh=M(0xf4efe2),hr=M(0x5a2d1a);const A=(...a)=>add(g,...a);for(const s of[-1,1]){A(new T.CapsuleGeometry(.075,.34,6,14),ov,s*.10,.33,0);A(rbx(.15,.11,.26,.05),M(0xd8503c),s*.10,.06,.04)}
A(new T.CapsuleGeometry(.185,.26,8,20),sh,0,.80,0);A(lathe([[0,0],[.19,0],[.205,.10],[.198,.30],[0,.30]]),ov,0,.53,0);A(rbx(.24,.20,.06,.02),ov,0,.90,.165);for(const s of[-1,1])A(rbx(.05,.26,.04,.015),ov,s*.10,1.0,.15,-.35);
const H=g.H=new T.Group();H.position.set(0,1.28,0);g.add(H);const B=(...a)=>add(H,...a);const hd=sph(.215,32,24);hd.scale(1,1.04,.97);B(hd,sk);for(const s of[-1,1]){B(sph(.036),M(0xffffff,.25),s*.078,.015,.185).scale.set(1,1.25,.5);B(sph(.022),M(0x23150e,.2),s*.076,.012,.203).scale.set(1,1.2,.5);B(sph(.007),M(0xffffff,.2),s*.076+.008,.024,.215);B(sph(.045),M(0xf08a70,.8),s*.125,-.055,.150).scale.set(1,.6,.3);B(rbx(.07,.014,.02,.005),hr,s*.08,.088,.195,0,s*.3,-s*.12);const p=B(new T.CapsuleGeometry(.05,.17,6,14),hr,s*.235,-.13,-.02,0,0,s*.22);B(sph(.04),M(0xf2b632),s*.215,-.02,-.02)}
B(sph(.024),sk,0,-.028,.213);g.mo=B(new T.TorusGeometry(.042,.009,8,20,PI),M(0x8a2f2a),0,-.078,.196,.15,0,PI);g.yl=B(sph(.050,20,14),M(0x7a2522),0,-.105,.176);g.yl.scale.set(.9,1,.42);g.yt=B(sph(.030,16,10),M(0xe8707a),0,-.128,.190);g.yt.scale.set(.9,.55,.4);const hc=new T.SphereGeometry(.23,32,18,0,2*PI,0,PI*.55);B(hc,hr,0,.02,-.022,-.38);B(lathe([[0,.20],[.10,.195],[.17,.15],[.205,.06],[.215,0],[.33,-.045],[.335,-.03],[.225,.02]]),M(0xf6c02c,.6),0,.09,-.015,-.10);
g.ar=[1,-1].map(s=>{const a=new T.Group();a.position.set(s*.22,1.0,0);g.add(a);add(a,new T.CapsuleGeometry(.052,.16,6,12),sh,0,-.10,0);add(a,new T.CapsuleGeometry(.042,.15,6,12),sk,0,-.27,0);add(a,sph(.055),sk,0,-.40,0);return a});return g}
function bake(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),M=new Map(),keep=[];g.traverse(o=>{if(o.isInstancedMesh)keep.push(o);else if(o.isMesh){const k=o.material.uuid+(o.castShadow?1:0);if(!M.has(k))M.set(k,[o.material,o.castShadow,[]]);let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const a in q.attributes)if(!['position','normal','uv'].includes(a))q.deleteAttribute(a);if(!q.attributes.uv)q.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(q.attributes.position.count*2),2));q.morphAttributes={};q.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));M.get(k)[2].push(q)}});g.clear();for(const[m,cs,L]of M.values()){const q=new T.Mesh(MG(L),m);q.castShadow=cs;q.receiveShadow=true;g.add(q)}keep.forEach(o=>g.add(o))}
const speckT=(b,lo,hi,n,rx,ry,a=.45)=>tex(1024,(q,k)=>{q.fillStyle=b;q.fillRect(0,0,k,k);for(let i=0;i<n;i++){const v=rr(lo,hi)|0;q.fillStyle=`rgba(${v},${v},${v},${a})`;q.fillRect(rr(0,k),rr(0,k),rr(1,4),rr(1,4))}},rx,ry);
const asM=(rx,ry)=>mat({map:speckT('#55575b',50,125,52000,rx,ry),roughness:.88}),white=mat({color:0xf2efe6,roughness:.7}),yel=mat({color:0xf2c037,roughness:.7});
const steel=mat({color:0xc4cace,metalness:.8,roughness:.35}),dark=mat({color:0x24272b,roughness:.6}),conc=mat({map:speckT('#bdb9b0',120,205,30000,1,1,.3),roughness:.95}),glass=new T.MeshPhysicalMaterial({color:0x5b7f97,roughness:.06,metalness:.25,envMapIntensity:1.5});
const LV=[0x4d8a2f,0x5f9a38,0x3f7a34];
function tree(g,x,z,s,k=0){add(g,cyl(.11*s,.2*s,2.4*s,10),TK,x,1.2*s,z);for(let i=0;i<6;i++){const a=i*1.1+k,q=i?.85*s:0;add(g,blob(1.05*s,'',i+x+k),TL[(i+k)%3|0],x+Math.sin(a)*q,(i?2.8+.5*(i%2):3.7)*s,z+Math.cos(a)*q)}}
const TK=mat({color:0x6b4a30}),TL=LV.map(c=>mat({color:c,roughness:.95}));
const carC=['#d8453a','#2f74b8','#f0b53a','#f1f1ee','#3c8f6a','#7b5aa8'];
function car(c,pol){const g=new T.Group(),p=new T.MeshPhysicalMaterial({color:c,roughness:.25,metalness:.25,clearcoat:1,clearcoatRoughness:.08}),s=new T.Shape();s.moveTo(-2.1,.32);s.lineTo(2.1,.32);s.quadraticCurveTo(2.2,.75,2.0,.84);s.lineTo(1.15,.95);s.lineTo(-1.85,.98);s.quadraticCurveTo(-2.2,.9,-2.1,.32);const h=new T.Group();h.rotation.y=PI/2;g.add(h);add(h,new T.ExtrudeGeometry(s,{depth:1.5,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:4}),p,0,0,-.75);const t=new T.Shape();t.moveTo(1.1,.92);t.quadraticCurveTo(.55,1.44,.1,1.47);t.lineTo(-.9,1.46);t.quadraticCurveTo(-1.45,1.4,-1.75,.95);add(h,new T.ExtrudeGeometry(t,{depth:1.22,bevelEnabled:true,bevelSize:.05,bevelThickness:.1,bevelSegments:3}),glass,0,0,-.61);add(h,rbx(1.3,.07,1.2,.03),p,-.42,1.53,0);for(const x of[-1.32,1.32])for(const z of[-.8,.8]){add(h,cyl(.34,.34,.24,20),dark,x,.34,z,PI/2);add(h,cyl(.2,.2,.26,16),steel,x,.34,z,PI/2)}
for(const z of[-.6,.6]){add(h,rbx(.06,.14,.34,.03),TLm,-2.16,.74,z);add(h,rbx(.06,.13,.30,.03),HLm,2.12,.68,z)}if(pol){for(const z of[-.9,.9])add(h,rbx(2.2,.30,.03,.01),dark,-.1,.62,z);g.lb=[add(h,rbx(.3,.14,.5,.04),new T.MeshStandardMaterial({color:0xff2a20,emissive:0xff1a10,emissiveIntensity:2}),-.4,1.63,-.32),add(h,rbx(.3,.14,.5,.04),new T.MeshStandardMaterial({color:0x2a5cff,emissive:0x1a4cff,emissiveIntensity:2}),-.4,1.63,.32)]}S.add(g);return g}
const TLm=new T.MeshStandardMaterial({color:0xc02018,emissive:0xff2a18,emissiveIntensity:.6}),HLm=new T.MeshStandardMaterial({color:0xfff8e0,emissive:0xfff0c0,emissiveIntensity:.5});
function mkHouse(g){const house=(x,z,c1,c2,ry=0)=>{const h=new T.Group();h.position.set(x,0,z);h.rotation.y=ry;g.add(h);const sd=tex(512,(q,n)=>{q.fillStyle=c1;q.fillRect(0,0,n,n);for(let i=0;i<8;i++){const k=q.createLinearGradient(0,i*64,0,i*64+64);k.addColorStop(0,'rgba(0,0,0,.30)');k.addColorStop(.12,'rgba(0,0,0,.02)');k.addColorStop(1,'rgba(255,255,255,.10)');q.fillStyle=k;q.fillRect(0,i*64,n,64)}});const m=mat({map:sd});sd.repeat.set(2,3.2);const A=(...a)=>add(h,...a);
A(box(6.2,5.0,7),m,0,2.7,0);A(box(6.4,.4,7.2),mat({color:0x8d8579}),0,.2,0);const sh=new T.Shape();sh.moveTo(-3.1,0);sh.lineTo(3.1,0);sh.lineTo(0,1.75);const ga=new T.ExtrudeGeometry(sh,{depth:6.96,bevelEnabled:false});A(ga,mat({color:c1}),0,5.2,-3.48);
const rf=tex(512,(q,n)=>{q.fillStyle=c2;q.fillRect(0,0,n,n);for(let y=0;y<8;y++)for(let i=0;i<9;i++){const v=rr(-18,18);q.fillStyle=`rgba(${v>0?255:0},${v>0?255:0},${v>0?255:0},${Math.abs(v)/110})`;q.fillRect(i*64+(y%2)*32-32,y*64,62,60);q.fillStyle='rgba(0,0,0,.35)';q.fillRect(0,y*64,n,4)}},3,2);const L=Math.hypot(3.65,2.06),an=Math.atan2(1.75,3.1);for(const s of[-1,1])A(box(L,.14,7.7),mat({map:rf}),s*1.72,6.06,0,0,0,-s*an);
for(const s of[-1,1])A(box(L,.24,.1),wh,s*1.72,6.0,3.86,0,0,-s*an);
const wn=(x1,y1,w,hh)=>{A(box(w+.24,hh+.24,.1),wh,x1,y1,3.53);A(box(w,hh,.06),win,x1,y1,3.57);A(box(.05,hh,.05),wh,x1,y1,3.61);A(box(w,.05,.05),wh,x1,y1,3.61);A(box(w+.4,.1,.2),wh,x1,y1-hh/2-.14,3.6)};wn(-1.6,4.0,1.2,1.4);wn(1.6,4.0,1.2,1.4);wn(1.6,1.75,1.6,1.4);A(sph(.32),win,0,5.9,3.42).scale.z=.2;
A(box(1.3,2.4,.1),wh,-1.5,1.55,3.53);A(rbx(1.0,2.15,.08,.02),mat({color:0xb8412f,roughness:.4}),-1.5,1.5,3.6);A(sph(.05),mat({color:0xe0b650,metalness:1,roughness:.3}),-1.12,1.45,3.68);A(box(2.0,.36,1.2),cn,-1.5,.18,4.1);A(box(2.3,.14,1.6),wh,-1.5,3.0,4.2);for(const s of[-1,1])A(cyl(.08,.08,2.65),wh,-1.5+s*.95,1.66,4.8);A(box(.9,2.6,.9),mat({color:0xa65b44}),1.7,6.4,-1.2);return h};
return house}
const jet=new T.Group();S.add(jet);{const w=new T.MeshPhysicalMaterial({color:0xf6f7f8,roughness:.25,clearcoat:.8}),b=mat({color:0x2566b0,roughness:.4});const f=lathe([[0,-17],[.5,-16.4],[1.3,-14.6],[1.95,-11],[2.1,-7],[2.1,9],[1.7,13],[.9,17],[.3,19],[0,19.2]],40);f.rotateX(PI/2);add(jet,f,w,0,3.7,0);const wg=s=>{const q=new T.Shape();q.moveTo(0,-3.2);q.lineTo(s*17,4.6);q.lineTo(s*17,6.4);q.lineTo(0,3.6);const e=new T.ExtrudeGeometry(q,{depth:.34,bevelEnabled:true,bevelSize:.06,bevelThickness:.08});e.rotateX(PI/2);return e};for(const s of[-1,1]){add(jet,wg(s),w,s*1.4,3.2,0).rotation.z=s*.08;const n=lathe([[.9,-1.9],[1.15,-1.5],[1.15,.8],[.8,2.2],[.5,2.3]],26);n.rotateX(PI/2);add(jet,n,b,s*6.4,2.1,-.4);add(jet,new T.CircleGeometry(.92,26),dark,s*6.4,2.1,-2.1,0,PI);const t=wg(s);t.scale(.36,1,.5);add(jet,t,w,s*.5,4.6,15.2)}const tf=new T.Shape();tf.moveTo(0,0);tf.lineTo(4.6,0);tf.lineTo(6,6);tf.lineTo(4.2,6);const te=new T.ExtrudeGeometry(tf,{depth:.3,bevelEnabled:false});te.rotateY(-PI/2);add(jet,te,b,.15,5.3,11.5);for(let i=0;i<19;i++)for(const s of[-1,1])add(jet,rbx(.06,.42,.28,.02),dark,s*2.09,4.2,-9+i*1.05);add(jet,box(4.24,.35,24),b,0,3.35,0).scale.set(1.0,1,1);add(jet,rbx(2.3,.6,.9,.2),glass,0,4.6,-14.1);for(const[x,z]of[[0,-10],[-2.4,2],[2.4,2]]){add(jet,cyl(.1,.1,1.7,10),steel,x,1.2,z);for(const s of[-1,1])add(jet,cyl(.46,.46,.28,18),dark,x+s*.26,.46,z,0,0,PI/2)}bake(jet)}
const wh=white,win=glass,cn=conc;const _mc={},mat1=c=>_mc[c]??=mat({color:c,roughness:.55});const O_=new T.Object3D();
// ===== WAY TOO BIG: SHRINK. Every blink halves you. Everything is drawn in YOUR units (you are always 1.7 tall).
// A place built for blink n uses units of 2^-n metres and is scaled by 2^(ex-n), where ex is how many times you have halved.
const meta=await(await fetch('plan/meta.json')).json(),ZS=meta.zones,Z=Object.fromEntries(ZS.map(z=>[z.name,z]));
const cAt=t=>{const f=cl(t*30,0,meta.frames),i=Math.floor(f),u=f-i;return meta.c[i]+(meta.c[Math.min(meta.frames,i+1)]-meta.c[i])*u};
const exAt=t=>meta.blinks.reduce((s,[a])=>s+ez((t-a+.10)/.26),0);
await document.fonts.load('bold 40px Poppins').catch(()=>0);
const zn=n=>Z[n].arrive;
const plane=(g,w,l,m,x,y,z)=>{const q=add(g,new T.PlaneGeometry(w,l),m,x,y,z,-PI/2);q.castShadow=false;return q};
// ---- the floor: one endless surface that shows detail at whatever size you are, from planks to molecules
const GU={gex:{value:0},m0:{value:0},go:{value:Array.from({length:8},()=>new T.Vector2())},cA:{value:new T.Color()},cB:{value:new T.Color()},pk:{value:1},pz:{value:0},kk:{value:1},bm:{value:1},dust:{value:1}};
const GM=new T.MeshStandardMaterial({color:0xffffff,roughness:.8,envMapIntensity:.6});
GM.onBeforeCompile=s=>{Object.assign(s.uniforms,GU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 gP;').replace('#include <begin_vertex>','#include <begin_vertex>\ngP=(modelMatrix*vec4(transformed,1.)).xyz;');
s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 gP;uniform float gex,m0,pk,pz,kk,bm,dust;uniform vec2 go[8];uniform vec3 cA,cB;'+noiseGLSL+`
vec2 hh2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),r=o+hh2(i+o)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return clamp((sqrt(b)-sqrt(a))*2.2,0.,1.);}
float LAY(vec2 p,float m){float n=n2(p)*.6+n2(p*2.3+5.)*.4;float c=cell(p*.8);float fib=n2(vec2(p.x*.35,p.y*3.))*.7+n2(p*1.7)*.3;
 float wd=smoothstep(9.,11.,m)*(1.-smoothstep(17.,19.,m));float bd=smoothstep(26.,28.,m);
 float v=mix(n,fib,smoothstep(5.,8.,m)*(1.-smoothstep(10.,12.,m)));v=mix(v,c,wd);v=mix(v,smoothstep(.15,.75,1.-length(fract(p)-.5)*1.6),bd);
 vec2 si=floor(p*1.3),sf=fract(p*1.3)-.5;float sp=step(.975-.02*dust,h2(si+m))*smoothstep(.32,.12,length(sf))*(1.-wd);return v+sp*.6;}
float gH;vec3 gC;`).replace('#include <color_fragment>',`#include <color_fragment>
{float s=0.,w=0.;for(int j=0;j<8;j++){float m=m0+float(j);float d=gex-m;float ww=exp(-pow((d-1.)/1.5,2.));vec2 p=gP.xz*exp2(m-gex)+go[j];s+=LAY(p,m)*ww;w+=ww;}gH=s/max(w,1e-4);
 vec2 r=vec2(gP.x/kk,gP.z/kk-pz);float pl=fract(r.x/.142);float seam=smoothstep(.0,.03,pl)*smoothstep(1.,.97,pl);float gr=n2(vec2(r.x*30.,r.y*2.2+floor(r.x/.142)*7.))*.6+n2(vec2(r.x*160.,r.y*9.))*.4;
 vec3 wood=mix(vec3(.42,.25,.14),vec3(.62,.40,.22),gr)*mix(.55,1.,seam)*(.85+.3*h2(vec2(floor(r.x/.142),3.)));
 gC=mix(cA,cB,smoothstep(.25,.8,gH));diffuseColor.rgb=mix(gC,wood,pk);}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hh=gH*.22*bm*(1.-pk);vec3 R1=cross(dy,normal),R2=cross(normal,dx);float dt=dot(dx,R1);vec3 g=sign(dt)*(dFdx(hh)*R1+dFdy(hh)*R2);normal=normalize(abs(dt)*normal+g);}`)};
const GROUND=add(S,new T.PlaneGeometry(900,900),GM,0,0,0,-PI/2,0,0,false);GROUND.receiveShadow=true;
// ---- materials
const M_=(c,r=.6,o={})=>mat({color:c,roughness:r,...o});
const wood=M_(0x8a5a3a,.7),woodD=M_(0x5e3b24,.75),wallM=M_(0xd9cdb8,.95),duvet=new T.MeshPhysicalMaterial({color:0x2f5fa8,roughness:.9,sheen:1,sheenColor:new T.Color(0x9cc0ff)}),sheet=M_(0xf2efe8,.9),slat=M_(0x6b4a30,.85);
// ---- YOUR ROOM, built in real metres. You start at the origin facing -z, the bed just ahead
const ROOM=new T.Group();S.add(ROOM);
{const g=ROOM;seed=21;const A=(...a)=>add(g,...a);
 // walls and skirting
 A(box(4.4,2.6,.08),wallM,0,1.3,-2.6);A(box(.08,2.6,4.4),wallM,-2.0,1.3,-.5);A(box(.08,2.6,4.4),wallM,2.2,1.3,-.5);A(box(4.4,.08,4.4),wallM,0,2.6,-.5,0,0,0,false);
 A(box(4.4,.1,.03),M_(0xf4efe6),0,.05,-2.55);A(box(.03,.1,4.4),M_(0xf4efe6),-1.95,.05,-.5);A(box(.03,.1,4.4),M_(0xf4efe6),2.15,.05,-.5);
 // window with the night outside
 const nt=tex(512,(q,n)=>{const k=q.createLinearGradient(0,0,0,n);k.addColorStop(0,'#0a1638');k.addColorStop(1,'#27477e');q.fillStyle=k;q.fillRect(0,0,n,n);for(let i=0;i<90;i++){q.fillStyle=`rgba(255,255,255,${rr(.3,.9)})`;q.fillRect(rr(0,n),rr(0,n*.7),2,2)}q.fillStyle='#fff6dc';q.beginPath();q.arc(n*.7,n*.25,34,0,7);q.fill();q.fillStyle='#16244c';for(let i=0;i<9;i++)q.fillRect(i*60-10,n*.78+rr(-20,10),56,n)});
 A(new T.PlaneGeometry(1.1,1.2),new T.MeshBasicMaterial({map:nt,fog:false}),-1.955,1.45,-1.0,0,PI/2,0,false);for(const[y,h]of[[.85,.06],[2.05,.06]])A(box(.08,h,1.3),M_(0xf4efe6),-1.94,y,-1.0);for(const z of[-1.62,-.38,-1.0])A(box(.08,1.26,.06),M_(0xf4efe6),-1.94,1.45,z);
 // the bed: 0.28 m of space under it, front edge 0.30 m ahead of where you start
 const BX=.15,Z0=-.50,Z1=-2.40;for(const x of[BX-.5,BX+.5])for(const z of[Z0-.04,Z1+.04])A(box(.07,.30,.07),woodD,x,.15,z);
 A(box(1.06,.05,2.04),wood,BX,.305,(Z0+Z1)/2);for(let i=0;i<11;i++)A(box(1.0,.018,.09),slat,BX,.275,Z0-.12-i*.18);A(box(1.1,.10,.05),wood,BX,.32,Z0);for(const s of[-1,1])A(box(.04,.10,2.04),wood,BX+s*.53,.32,(Z0+Z1)/2);
 A(rbx(1.0,.20,1.96,.06),sheet,BX,.43,(Z0+Z1)/2);const dv=A(rbx(1.08,.08,1.5,.04),duvet,BX,.56,Z0-.70);dv.scale.y=1;A(rbx(1.02,.05,.12,.025),duvet,BX,.47,Z0-.02,0,0,0);
 A(rbx(.7,.13,.38,.06),sheet,BX,.6,Z1+.32);A(box(1.1,.9,.06),wood,BX,.6,Z1-.02);A(box(.04,.36,.04),M_(0x2c2c30),0,0,0,0,0,0,false).visible=false;
 // dust bunnies, a sock, lost bricks and a crumb under the bed
 const dustM=new T.MeshStandardMaterial({color:0x8d8a86,roughness:1});for(let i=0;i<7;i++){const b=A(blob(rr(.012,.03),'',i*3),dustM,BX+rr(-.42,.42),.006,rr(-.5,-2.1));b.scale.y=.5}
 const sock=A(new T.CapsuleGeometry(.03,.13,6,14),M_(0xd8453a,.95),-.20,.022,-1.25,0,.4,PI/2);sock.scale.y=.6;
 window.BRICK=[];const lego=(x,z,ry,c)=>{const b=new T.Group();b.position.set(x,0,z);b.rotation.y=ry;g.add(b);const m=new T.MeshPhysicalMaterial({color:c,roughness:.18,clearcoat:1,clearcoatRoughness:.06});add(b,rbx(.0318,.0096,.0158,.0006),m,0,.0048,0);for(let i=0;i<4;i++)for(const s of[-1,1])add(b,cyl(.0024,.0024,.0018,24),m,-.0119+i*.0079,.0105,s*.0039);return b};
 lego(.0165,-.818,.35,0xd8302a);lego(-.022,-.856,-.6,0xf2c037);lego(.03,-.92,1.2,0x2f74b8);lego(-.6,-1.1,.2,0x3c8f6a);
 A(blob(.0035,'',5),M_(0xc98a3a,.9),-.01,.0015,-.805);}
// the lamp on the nightstand and your little brother
const LAMPB=new T.MeshStandardMaterial({color:0xfff0c8,emissive:0xffc070,emissiveIntensity:2.4,side:T.DoubleSide});
{const g=ROOM,A=(...a)=>add(g,...a);A(rbx(.45,.5,.4,.02),wood,-1.2,.25,-2.2);A(cyl(.07,.09,.05,20),M_(0x2c2c30),-1.2,.525,-2.2);A(cyl(.012,.012,.3,10),M_(0x2c2c30),-1.2,.7,-2.2);A(new T.CylinderGeometry(.09,.16,.18,28,1,true),LAMPB,-1.2,.86,-2.2);}
const BRO=kid();BRO.traverse(o=>{if(o.isMesh){const h=o.material.color.getHex();if(h==0x3f8f5a)o.material=mat({color:0x3d6fb0,roughness:.8});else if(h==0xf6c02c||h==0xf2b632)o.material=mat({color:0x3a2418,roughness:.8});else if(h==0xf4efe2)o.material=mat({color:0xf2d24a,roughness:.8})}});BRO.traverse(o=>{if(o.isMesh&&((o.geometry.type=='CapsuleGeometry'&&o.geometry.parameters.radius==.05)||(o.geometry.type=='SphereGeometry'&&o.geometry.parameters.radius==.04)))o.visible=false});BRO.scale.setScalar(.80);BRO.position.set(-.78,0,-.95);BRO.rotation.y=.55;ROOM.add(BRO);
// ---- THE ANT, built in units of 2^-11 m (0.49 mm). About 3 mm = 6.1 units long
const ANT=new T.Group();S.add(ANT);const antL=[];
{const sh=new T.MeshPhysicalMaterial({color:0x3a160c,roughness:.32,clearcoat:.8,clearcoatRoughness:.25,sheen:.4,sheenColor:new T.Color(0x9a4a30)}),lg=new T.MeshPhysicalMaterial({color:0x4a1d10,roughness:.45,clearcoat:.5});const body=new T.Group();body.position.y=1.45;ANT.add(body);ANT.body=body;
 const e=(r,sx,sy,sz,x,y,z)=>{const q=add(body,sph(r,40,28),sh,x,y,z);q.scale.set(sx,sy,sz);return q};
 e(.62,1,.86,1.05,0,.18,2.15);e(.5,1,.8,1.7,0,.05,.95);e(.22,1,1,1,0,-.02,.18);e(1.0,1,.7,1.32,0,.25,-1.25);
 for(const s of[-1,1]){add(body,sph(.17,20,14),mat({color:0x0c0606,roughness:.15}),s*.42,.33,2.42);const md=add(body,new T.ConeGeometry(.12,.6,10),sh,s*.2,-.05,2.8,PI/2+.3,0,s*.4);
  const an=new T.Group();an.position.set(s*.22,.55,2.55);body.add(an);add(an,cyl(.035,.04,1.2,8),lg,0,.6,0);const a2=new T.Group();a2.position.y=1.2;an.add(a2);add(a2,cyl(.03,.035,1.3,8),lg,0,.65,0);an.rotation.set(.6,0,-s*.5);a2.rotation.set(.9,0,0);ANT['an'+s]=[an,a2]}
 for(const s of[-1,1])for(let i=0;i<3;i++){const hip=new T.Group();hip.position.set(s*.32,-.15,1.35-i*.42);body.add(hip);const up=new T.Group();hip.add(up);add(up,cyl(.07,.06,1.25,10),lg,0,.62,0);const kn=new T.Group();kn.position.y=1.25;up.add(kn);add(kn,cyl(.055,.03,2.3,10),lg,0,1.15,0);add(kn,sph(.07,10,8),lg,0,0,0);antL.push({hip,up,kn,s,i})}}
ANT.visible=false;
// ---- THE DUST MITE, units of 2^-13 m (0.12 mm). 0.25 mm = 2.05 units long
const MITE=new T.Group();S.add(MITE);const miteL=[];
{const cm=new T.MeshPhysicalMaterial({color:0xc8ab84,roughness:.45,transmission:0,clearcoat:.3,sheen:.5,sheenColor:new T.Color(0xffe8c8)}),lm=M_(0xd4bfa0,.5);const b=new T.Group();b.position.y=.62;MITE.add(b);MITE.b=b;
 const bd=add(b,sph(1,48,32),cm,0,0,0);bd.scale.set(.62,.42,1.0);const hd=add(b,sph(.3,24,16),cm,0,-.05,.95);hd.scale.set(1,.7,1.1);
 const hr=new T.InstancedMesh(new T.CylinderGeometry(.008,.014,.42,5).translate(0,.21,0),lm,60);for(let i=0;i<60;i++){const a=rr(0,6.28),u=rr(-.2,1);const p=V(Math.cos(a)*.62*Math.sqrt(1-u*u),u*.42,Math.sin(a)*Math.sqrt(1-u*u)).multiplyScalar(1);const O_=new T.Object3D();O_.position.copy(p);O_.lookAt(p.clone().multiplyScalar(2));O_.rotateX(PI/2);O_.updateMatrix();hr.setMatrixAt(i,O_.matrix)}b.add(hr);
 for(const s of[-1,1])for(let i=0;i<4;i++){const hip=new T.Group();hip.position.set(s*.5,-.12,.55-i*.36);b.add(hip);const up=new T.Group();hip.add(up);add(up,cyl(.06,.05,.42,10),lm,0,.21,0);const kn=new T.Group();kn.position.y=.42;up.add(kn);add(kn,cyl(.05,.03,.5,10),lm,0,.25,0);miteL.push({hip,up,kn,s,i})}}
MITE.visible=false;
// ---- THE HAIR: units of 2^-15 m (30.5 um). 70 um thick = 2.3 units. Cuticle scales like shingles
const HAIR=new T.Group();S.add(HAIR);
{const ht=tex(512,(q,n)=>{q.fillStyle='#5a3420';q.fillRect(0,0,n,n);for(let y=0;y<8;y++)for(let x=0;x<6;x++){const X=x*n/6+(y%2)*n/12,Y=y*n/8;const k=q.createLinearGradient(0,Y,0,Y+n/8);k.addColorStop(0,'#8a5a38');k.addColorStop(.75,'#5e3822');k.addColorStop(1,'#2a160c');q.fillStyle=k;q.beginPath();q.ellipse(X,Y+n/16,n/10,n/14,0,0,7);q.fill()}},3,140);
 const hm=new T.MeshPhysicalMaterial({map:ht,roughness:.35,clearcoat:.7,clearcoatRoughness:.3,bumpMap:ht,bumpScale:2});const c=new T.CylinderGeometry(1.15,1.15,260,64,1);c.rotateZ(PI/2);c.rotateY(.45);const h=add(HAIR,c,hm,0,1.12,-8.0);HAIR.h=h;
 const fm=M_(0xcfc6b8,.9);for(let i=0;i<5;i++){const f=new T.CylinderGeometry(.18,.18,120,16);f.rotateZ(PI/2);f.rotateY(rr(-1.2,1.2));add(HAIR,f,fm,rr(-15,15),.17,rr(-30,-9))}
 for(let i=0;i<26;i++){const b=add(HAIR,blob(rr(.2,.9),'',i+60),M_(0xa69c90,1),rr(-14,14),rr(-.1,.2),rr(-35,6));b.scale.y=.6}}
HAIR.visible=false;
// ---- GERMS: units of 2^-20 m (0.95 um). Rod germs 2 um long = 2.1 units, with whip tails
const GERM=new T.Group();S.add(GERM);const germs=[];
{const gm=new T.MeshPhysicalMaterial({color:0x58c4a0,roughness:.25,clearcoat:1,transmission:.0,sheen:.8,sheenColor:new T.Color(0xb8ffe0),emissive:0x0c3a2c,emissiveIntensity:.6}),tm=M_(0x8fe0c4,.4);
 const mk=()=>{const g=new T.Group();add(g,new T.CapsuleGeometry(.27,1.56,12,28),gm,0,0,0,0,0,PI/2);const tails=[];for(let i=0;i<4;i++){const pts=[];for(let j=0;j<24;j++)pts.push(V(-1.0-j*.09,0,0));const tb=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.025,6),tm);g.add(tb);tails.push(tb)}g.tails=tails;GERM.add(g);return g};
 for(let i=0;i<9;i++){const g=mk();g.ph=i*1.7;germs.push(g)}}
GERM.visible=false;
// ---- THE VIRUS: units of 2^-24 m (60 nm). 100 nm = 1.68 units, spiked
const VIR=new T.Group();S.add(VIR);
{const vm=new T.MeshPhysicalMaterial({color:0xc8506a,roughness:.5,sheen:1,sheenColor:new T.Color(0xffb0c0),clearcoat:.4}),sp=M_(0xf0c060,.4);const c=add(VIR,sph(.62,48,32),vm,0,0,0);const n=70;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996;const d=V(Math.cos(a)*r,y,Math.sin(a)*r);const s=new T.Group();s.position.copy(d.clone().multiplyScalar(.6));s.quaternion.setFromUnitVectors(V(0,1,0),d);VIR.add(s);add(s,cyl(.03,.03,.22,6),sp,0,.11,0);add(s,sph(.065,10,8),sp,0,.24,0)}}
VIR.visible=false;const VIR2=VIR.clone();S.add(VIR2);VIR2.visible=false;
// ---- AIR: units of 2^-32 m (0.23 nm). Nitrogen pairs (blue) and oxygen pairs (red), and the floor's own molecules
const AIR=new T.Group();S.add(AIR);const NM=170;
const nMol=new T.InstancedMesh(sph(1,28,18),new T.MeshPhysicalMaterial({color:0x4a78e8,roughness:.25,clearcoat:1,emissive:0x0a1440,emissiveIntensity:.5}),NM*2),oMol=new T.InstancedMesh(sph(1,28,18),new T.MeshPhysicalMaterial({color:0xe84a4a,roughness:.25,clearcoat:1,emissive:0x400a0a,emissiveIntensity:.5}),NM);AIR.add(nMol,oMol);
const FLM=(()=>{const L=[];const cM=new T.MeshPhysicalMaterial({color:0x6a6e78,roughness:.4,clearcoat:.6}),oM=new T.MeshPhysicalMaterial({color:0xd84848,roughness:.4,clearcoat:.6}),hM=new T.MeshPhysicalMaterial({color:0xf2f2f2,roughness:.4,clearcoat:.6});const C=new T.InstancedMesh(sph(.62,24,16),cM,2400),O=new T.InstancedMesh(sph(.6,24,16),oM,900),Hh=new T.InstancedMesh(sph(.42,20,14),hM,1600);let ic=0,io=0,ih=0;const o3=new T.Object3D();
 for(let r=-9;r<=9;r++)for(let i=0;i<60;i++){const x=r*2.6+Math.sin(i*.9)*.25,z=-i*1.15+20,y=.25+.1*Math.sin(i*1.3+r);o3.position.set(x,y,z);o3.updateMatrix();C.setMatrixAt(ic++,o3.matrix);if(i%3==0){o3.position.set(x+.9,y+.25,z);o3.updateMatrix();O.setMatrixAt(io++,o3.matrix)}else{o3.position.set(x-.75,y+.35,z+.2);o3.updateMatrix();Hh.setMatrixAt(ih++,o3.matrix)}}
 C.count=ic;O.count=io;Hh.count=ih;AIR.add(C,O,Hh);return[C,O,Hh]})();
const air=[];seed=8;for(let i=0;i<NM;i++)air.push({p:V(rr(-14,14),rr(.3,7),rr(-40,6)),d:V(rr(-1,1),rr(-.4,.4),rr(-1,1)).normalize(),s:rr(6,16),r:V(rr(0,6),rr(0,6),rr(0,6)),o:i<NM*.78?0:1});
AIR.visible=false;
// ---- THE ATOM: units of 2^-35 m (29 pm). Floor atoms 170 pm across their cloud = 5.8 units radius. Inside one: a tiny world
const ATOM=new T.Group();S.add(ATOM);const CLOUD={t:{value:0},k:{value:1}};
const cloudM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:CLOUD,vertexShader:'varying vec3 n,w,p;void main(){n=normalize(normalMatrix*normal);p=position;vec4 q=modelViewMatrix*vec4(position,1.);w=normalize(q.xyz);gl_Position=projectionMatrix*q;}',
 fragmentShader:'varying vec3 n,w,p;uniform float t,k;'+noiseGLSL+'void main(){float r=abs(dot(n,w));float b=n2(p.xy*2.2+t*.6)*.6+n2(p.yz*3.1-t*.5)*.4;float e=pow(1.-r,1.6)*.16+.05*b*b;vec3 c=mix(vec3(.10,.40,1.),vec3(.45,.9,1.),b);gl_FragColor=vec4(c*e*k,1.);}'});
const ATOMS=[];{const pos=[];for(let i=-3;i<=3;i++)for(let j=-5;j<=2;j++)pos.push([i*12+(j%2)*6,-4.2,j*10.4]);for(const[x,y,z]of pos){const a=new T.Group();a.position.set(x,y,z);ATOM.add(a);for(let s=0;s<2;s++){const q=new T.Mesh(sph(5.8*(1-s*.35),48,32),cloudM);a.add(q)}const nu=add(a,sph(.25,16,12),new T.MeshBasicMaterial({color:0xfff0c0}),0,0,0,0,0,0,false);a.nu=nu;ATOMS.push(a)}}
// the electrons: bright points racing round inside the clouds
const ELS=new T.InstancedMesh(sph(.16,12,10),new T.MeshBasicMaterial({color:new T.Color(1.6,2.4,3.2)}),ATOMS.length*6);ATOM.add(ELS);
// the tiny world in the middle of the atom right under you: grass planet, a sea, your house, a tree, your brother
const TW=new T.Group();ATOM.add(TW);
{const pl=add(TW,sph(1,96,64),new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),0,0,0,0,0,0,false);pl.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 oP;').replace('#include <begin_vertex>','#include <begin_vertex>\noP=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 oP;'+noiseGLSL).replace('#include <color_fragment>',`#include <color_fragment>
 float l=n2(oP.xz*2.2+oP.y)*.6+n2(oP.xy*5.)*.4;vec3 sea=vec3(.10,.42,.72),gr=mix(vec3(.30,.62,.22),vec3(.50,.72,.30),n2(oP.xz*14.));diffuseColor.rgb=mix(sea,gr,smoothstep(.40,.46,l+smoothstep(.75,.98,oP.y)*.6));`)};TW.pl=pl;
 const top=new T.Group();top.position.y=1.0;TW.add(top);const hs=mkHouse(top);const onS=(o,x,z)=>{const y=Math.sqrt(1-x*x-z*z)-1;o.position.set(x,y-.002,z);o.quaternion.setFromUnitVectors(V(0,1,0),V(x,y+1,z).normalize())};
 const h=hs(0,0,'#c9dbe6','#7a4a3c',0);h.scale.setScalar(.03);h.position.set(0,0,0);const hw=new T.Group();top.add(hw);hw.add(h);h.rotation.y=-.25;onS(hw,.02,-.30);
 for(const[x,z]of[[.17,-.36],[-.16,-.26],[.24,-.12],[-.3,-.05]]){const tr=new T.Group();tr.scale.setScalar(.035);top.add(tr);tree(tr,0,0,1,x*9);onS(tr,x,z)}
 const b2=BRO.clone();b2.scale.setScalar(.03);top.add(b2);onS(b2,.05,-.12);b2.rotateY(.3);TW.bro=b2;
 TW.add(new T.Mesh(sph(1.06,64,48),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec3 n,w;void main(){n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);w=normalize(q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 n,w;void main(){float a=pow(clamp(dot(n,w)*1.4,0.,1.),2.);gl_FragColor=vec4(vec3(.45,.75,1.)*a,1.);}'})));
 TW.sun=add(TW,sph(.06,20,14),new T.MeshBasicMaterial({color:0xfff2c8}),2.2,1.4,-1.8,0,0,0,false)}
// ---- YOUR HANDS: green pyjama sleeves, a yellow flashlight in the right hand
const slv=new T.MeshPhysicalMaterial({color:0x3f8f6a,roughness:.9,sheen:.8,sheenColor:new T.Color(0xa8f0c8)}),skin=M_(0xe8a878,.55);
const ARM=[-1,1].map(s=>{const a=new T.Group();S.add(a);const sl=add(a,new T.CylinderGeometry(.045,.058,1,20),slv,0,0,0,0,0,0,false),m=new T.Group();a.add(m);
 const pm_=add(m,new T.CapsuleGeometry(.034,.05,8,16),skin,0,0,0,PI/2,0,0,false);pm_.scale.set(1.15,.75,1);for(let i=0;i<4;i++)add(m,new T.CapsuleGeometry(.0105,.03,6,10),skin,-.03+i*.02,-.012,-.06,PI/2+.9,0,0,false);add(m,new T.CapsuleGeometry(.012,.03,6,10),skin,-s*.04,0,-.02,PI/2,s*.7,0,false);
 if(s>0){const fl=new T.Group();fl.position.set(0,-.005,-.04);m.add(fl);const y=new T.MeshPhysicalMaterial({color:0xf2c037,roughness:.3,clearcoat:1});add(fl,cyl(.022,.022,.16,24),y,0,0,0,PI/2,0,0,false);add(fl,cyl(.034,.024,.05,24),y,0,0,-.1,PI/2,0,0,false);add(fl,cyl(.03,.03,.005,24),new T.MeshStandardMaterial({color:0xfff6dc,emissive:0xfff0c0,emissiveIntensity:3}),0,0,-.126,PI/2,0,0,false);m.fl=fl}
 return{a,sl,m,s}});
const FLASH=new T.SpotLight(0xfff2d8,0,60,.5,.75,1.0);FLASH.castShadow=true;FLASH.shadow.mapSize.set(1024,1024);FLASH.shadow.bias=-.0005;S.add(FLASH,FLASH.target);
jet.visible=false;S.remove(jet);
const LAMP=new T.PointLight(0xffc070,0,0,1.6);S.add(LAMP);
