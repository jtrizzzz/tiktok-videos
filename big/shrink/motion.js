const c_=document.getElementById('c');
// ===== light per place
const E_ROOM=envO('#2a2230','#d89a5c','#3a2a20',9,V(-1.2,.6,-2.2)),E_UND=envO('#0a1020','#3a4a66','#1a1410',3,V(0,1,4)),E_ANT=envO('#1a1410','#8a6440','#2a2018',4,V(0,1,4)),E_MIT=envO('#141028','#7a6aa0','#1c1828',4,V(1,1,1)),E_HAI=envO('#2a1a0c','#e0a050','#3a2410',6,V(-4,3,-6)),E_GRM=envO('#04201c','#30b89a','#062a24',6,V(0,4,-3)),E_VIR=envO('#200814','#d0507a','#2a0c18',6,V(3,3,-4)),E_AIR=envO('#06061c','#4a40c0','#0c0a24',5,V(-2,3,-4)),E_ATM=envO('#020818','#2a80ff','#04102a',6,V(0,4,0)),E_END=envO('#1a3a80','#ffd8a0','#2a3a5a',16,V(2.2,1.4,-1.8));
// s: key light color, strength, direction it comes from. h: sky and ground fill. bg: what lies beyond the fog. fl: flashlight. lp: bedside lamp. fq,fc: flare
const ROOMp={s:['#ffb868',2.0,V(-1.2,1.0,-2.2)],h:['#5a6ab8','#4a3020',.55],e:E_ROOM,ei:.6,bg:'#1a1420',fog:0,fl:0,lp:1,fq:.8,fc:'#ffc070',ao:1.6},
UNDp={s:['#ff9a50',.55,V(0,.35,1)],h:['#3a5288','#20180e',.35],e:E_UND,ei:.5,bg:'#0c1018',fog:['#0c1220',14,90],fl:1,lp:.5,fq:0,fc:'#fff0d0',ao:1.8},
ANTp={s:['#ffa860',1.7,V(-.6,.5,1)],h:['#6a5a48','#22180e',.4],e:E_ANT,ei:.55,bg:'#1a130c',fog:['#22180e',10,70],fl:1,lp:0,fq:0,fc:'#fff0d0',ao:1.8},
MITp={s:['#b8a0ff',.9,V(.6,.8,.4)],h:['#6a5a9a','#1a1426',.45],e:E_MIT,ei:.6,bg:'#141020',fog:['#1a1430',8,55],fl:.9,lp:0,fq:0,fc:'#fff0d0',ao:1.6},
HAIp={s:['#ffb050',2.2,V(-.8,.45,-1)],h:['#8a6a48','#2a1a0c',.5],e:E_HAI,ei:.7,bg:'#3a2410',fog:['#4a2e14',12,80],fl:.6,lp:0,fq:.7,fc:'#ffb860',ao:1.6},
GRMp={s:['#a0ffe0',1.4,V(.3,1,-.6)],h:['#2a9a80','#062018',.6],e:E_GRM,ei:.8,bg:'#05241e',fog:['#063028',9,60],fl:.5,lp:0,fq:0,fc:'#c0fff0',ao:1.4},
VIRp={s:['#ffb0c8',1.5,V(.8,.9,-.4)],h:['#b04a70','#200810',.55],e:E_VIR,ei:.8,bg:'#2a0a18',fog:['#300c1c',9,60],fl:.5,lp:0,fq:0,fc:'#ffd0e0',ao:1.4},
AIRp={s:['#a8b0ff',1.6,V(-.5,1,-.3)],h:['#5048c8','#0a0820',.6],e:E_AIR,ei:.9,bg:'#08061c',fog:['#0c0a2a',12,70],fl:.4,lp:0,fq:0,fc:'#d0d8ff',ao:1.2},
ATMp={s:['#8ac0ff',.8,V(0,1,0)],h:['#2a70e0','#020818',.5],e:E_ATM,ei:.8,bg:'#020a1c',fog:0,fl:0,lp:0,fq:0,fc:'#d0e8ff',ao:.6},
ENDp={s:['#ffd8a0',3.0,V(2.2,1.4,-1.8)],h:['#8ab0ff','#3a4a2a',.6],e:E_END,ei:.7,bg:'#061430',fog:0,fl:0,lp:0,fq:1,fc:'#ffd8a0',ao:1.2};
const LS=[['room',ROOMp],['run',UNDp],['ant',ANTp],['mite',MITp],['hair',HAIp],['germ',GRMp],['virus',VIRp],['air',AIRp],['atom',ATMp],['end',ENDp]];
const lerpC=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k),kf=(t,L)=>{if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<L[i][0]){const[a,x]=L[i-1],[b,y]=L[i];return mix(x,y,ez((t-a)/(b-a)))}return L[L.length-1][1]};
const TR=meta.truck,slow=t=>1-.84*Math.max(0,Math.min(1,Math.min((t-TR+.10)/.16,(TR+.80-t)/.22)));
const sclock=(a,t)=>{let s=0;const n=80;for(let i=0;i<n;i++){const x=a+(t-a)*(i+.5)/n;s+=slow(x)}return s*(t-a)/n};
const pose=(o,A,B)=>{o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize());o.scale.set(1,A.distanceTo(B),1)};
const O3=new T.Object3D();const sz=(ex,n)=>2**(ex-n);
const win_=(ex,a,b)=>ex>a&&ex<b;
const LAMPP=V(-1.2,.86,-2.2);
// legs: a tripod walk. ph is the step phase
const walk=(L,ph,up0,kn0,sw)=>L.forEach(({hip,up,kn,s,i})=>{const g=((i%2)+(s>0?0:1))%2,a=ph+g*PI,lift=Math.max(0,Math.sin(a));hip.rotation.set(0,s*(.55-i*.5)+Math.cos(a)*sw*s,0);up.rotation.set(0,0,-s*(up0-lift*.25));kn.rotation.set(0,0,-s*(kn0-lift*.2))});
window.draw=(name_,f,out=true)=>{const t=Math.min(f/30,meta.total-.001),z=ZS.find(q=>t>=q.arrive&&t<q.end)||ZS[ZS.length-1],n=z.name,u=t-z.arrive;
const ex=exAt(t),K=2**ex,c=cAt(t);
let bn=0,bk=9;for(const[a,b]of meta.blinks)if(t>=a-.1){bn=b;bk=t-a+.1}const kick=t>=meta.t0?Math.exp(-bk*5):0;
// ---- the room and everything in real metres
ROOM.visible=ex<12.3;ROOM.scale.setScalar(K);ROOM.position.set(0,0,c*K);
// brother points at the bed as you hear about the tiny world, then watches you go
{const y=ez((t-5.9)/.35)*(1-ez((t-9.4)/.5));BRO.ar[0].rotation.set(-1.25*y,0,mix(.25,.35+.06*Math.sin(t*7),y));BRO.ar[1].rotation.set(0,0,-.25);BRO.H.rotation.set(.25*y+.1,.15*Math.sin(t*.8),0);BRO.mo.visible=y<.3;BRO.yl.visible=BRO.yt.visible=y>=.3;BRO.yl.scale.set(.8,.3+.4*(.5+.5*Math.sin(t*13)),.42)}
// ---- the endless floor
GROUND.visible=ex<31.6;GROUND.position.set(cam.position.x,0,cam.position.z);{const m0=Math.floor(ex)-3;GU.m0.value=m0;GU.gex.value=ex;for(let j=0;j<8;j++){const s=2**(m0+j);GU.go.value[j].set(0,-((c*s)%512))}GU.kk.value=K;GU.pz.value=-c+0;GU.pk.value=1-smooth(1.5,4.2,ex);GU.bm.value=1;GU.dust.value=ex<9?1:0}
{const P=[[0,'#5a3a22','#8a6a4a'],[4,'#4a4440','#8a8078'],[8,'#5a4a3c','#a08a70'],[10.5,'#6a5440','#c8a880'],[14,'#7a5a38','#d0a878'],[17.5,'#2a6a5a','#7ad0b0'],[22,'#5a2a3a','#c07890'],[27,'#2a2860','#7a78d0'],[31,'#202050','#6060c0']];let a=P[0],b=P[0];for(let i=1;i<P.length;i++)if(ex>=P[i-1][0]){a=P[i-1];b=P[i]}const q=ex>=P[P.length-1][0]?1:ez((ex-a[0])/(b[0]-a[0]));GU.cA.value.copy(lerpC(a[1],b[1],q));GU.cB.value.copy(lerpC(a[2],b[2],q))}
// ---- camera: a head. Look at your brother, down under the bed, run, look up at things passing
let eye=V(0,1.55,0),pitch=-.12,yaw=0,roll=0;
const run=t>meta.run0-.2&&t<meta.run1+.2;if(run){const q=(t-meta.run0)*9.5;eye.y+=Math.abs(Math.sin(q))*.07-.03;roll+=.025*Math.sin(q*.5)}
eye.y+=.012*Math.sin(t*1.7);roll+=.018*Math.sin(t*.9)+.012*Math.sin(t*2.3);yaw+=.03*Math.sin(t*.45);
// room: look up at brother while he talks, then down at the dark gap under the bed
{const w=ez((t-5.5)/.5)*(1-ez((t-8.0)/.5));yaw+=.55*w;pitch+=.34*w;pitch+=kf(t,[[meta.t0,-.05],[8.2,-.12],[8.9,-.30],[10.2,-.22],[meta.run0,-.10],[meta.run1,-.06]])+.06}
// ant: looking up as it walks over you, a flinch and a duck
const dk=ez((t-TR+.30)/.25)*(1-ez((t-TR-.75)/.35));
pitch+=kf(t,[[zn('ant'),0],[meta.come,0],[meta.come+.6,.06],[TR-1.0,.22],[TR-.2,.55],[TR+.5,.8],[TR+1.3,.2],[zn('mite'),0]]);
// mite: follow it across; hair: look up the wall; germ overhead; virus past on the right; flinch at the hail; look down into the atom
yaw+=kf(t,[[zn('mite'),.25],[zn('mite')+1.2,.05],[zn('mite')+2.6,-.35],[zn('hair'),0]]);
pitch+=kf(t,[[zn('hair'),0],[zn('hair')+.8,.35],[zn('hair')+2.0,.25],[zn('germ'),.0],[zn('germ')+.7,.0],[zn('germ')+1.4,.55],[zn('germ')+2.4,.05],[zn('virus'),0]]);
yaw+=kf(t,[[zn('virus'),0],[zn('virus')+.4,-.45],[zn('virus')+1.6,.0],[zn('virus')+2.6,.4],[zn('air'),0]]);
pitch+=kf(t,[[zn('air'),0],[meta.hail-.3,.1],[meta.hail+.4,.05],[zn('atom'),-.15],[meta.inside-.6,-.25],[meta.inside+.6,-.95],[meta.world-.3,-.9],[meta.world+.9,-.35],[meta.house-.3,-.12],[meta.right,-.05],[meta.right+1.4,.04]]);
const fl=Math.exp(-Math.max(0,t-meta.hail)*6)*(t>meta.hail?1:0);yaw+=fl*.10;roll+=fl*.08;pitch+=fl*.05;
pitch+=.10*dk;roll+=.06*dk;
const shk=kick*.012+dk*.01+fl*.03;cam.position.copy(eye).add(V(Math.sin(t*41)*shk,Math.sin(t*53)*shk-dk*.38,0));cam.rotation.set(pitch-kick*.015,yaw,roll,'YXZ');cam.fov=68+kick*5-dk*3;
// ---- the ant: walks straight at you, slow motion as it steps over
{ANT.visible=win_(ex,8.6,13.3)&&t<TR+2.2;if(ANT.visible){const sc=sz(ex,11),a=TR-2.6,q=sclock(TR,t);const zz=q*7.5;ANT.scale.setScalar(sc);ANT.position.set(.15+.6*Math.max(0,-q)*.2,0,zz);ANT.rotation.y=.04*Math.sin(t*1.3);walk(antL,sclock(a,t)*9,.7,2.2,.32);ANT.body.rotation.z=.03*Math.sin(sclock(a,t)*9);for(const s of[-1,1]){const[an,a2]=ANT['an'+s];an.rotation.set(.6+.25*Math.sin(t*3+s),0,-s*(.5+.15*Math.sin(t*2.3+s)))}}}
// ---- the mite: crosses in front, left to right
{MITE.visible=win_(ex,12.2,15)&&t>zn('mite')-.4&&t<zn('hair')+.6;if(MITE.visible){const sc=sz(ex,13),q=t-zn('mite');MITE.scale.setScalar(sc);MITE.position.set(-2.6+q*1.6,0,-3.6);MITE.rotation.y=PI/2-.25;walk(miteL,q*10,.9,1.9,.35);MITE.b.position.y=.62+.02*Math.sin(q*20)}}
// ---- the hair, lying across your way
{HAIR.visible=win_(ex,13.4,19.6);const sc=sz(ex,15);HAIR.scale.setScalar(sc);HAIR.position.set(0,0,(c-cAt(zn('hair')))*K+(-4.0+8.0)*sc)}
// ---- germs: crawling about, one swims right over your head
{GERM.visible=win_(ex,17.6,23.4)&&t>zn('hair')+1;if(GERM.visible){const sc=sz(ex,20);germs.forEach((g,i)=>{let p,yw,rl=0;if(i==0){const q=t-zn('germ')-1.45;p=V(.3+q*.4,2.25+q*.15,-q*5.5);yw=PI/2+.1;rl=q*.8}else{const a=i*2.1;p=V(Math.sin(a)*(3+i*1.3),.29*sc,-4-i*2.2+Math.cos(a)*2);yw=a+t*.2;p.x+=Math.sin(t*.7+i)*.5}g.scale.setScalar(sc);g.position.copy(p);if(i>0){g.position.multiplyScalar(1).setY(.29*sc)};g.rotation.set(rl,yw,0);g.tails.forEach((tb,j)=>tb.rotation.set(Math.sin(t*9+j*1.6+g.ph)*.25,Math.sin(t*7+j)*.2,0))})}}
// ---- the virus: drifts past your face. Like everything that is not alive it keeps its place, so it slides away as you shrink
{VIR.visible=win_(ex,22,27.3)&&t>zn('virus')-.5;const sc=sz(ex,24);if(VIR.visible){const q=t-zn('virus');VIR.scale.setScalar(sc);VIR.position.set(1.9-q*1.15,.95+.08*Math.sin(q*1.3),-1.9+q*.1).multiplyScalar(sc);VIR.rotation.set(q*.4,q*.6,q*.2)}VIR2.visible=VIR.visible;if(VIR2.visible){const q=t-zn('virus');VIR2.scale.setScalar(sc*.9);VIR2.position.set(-3.5+q*.5,1.9,-8+q*.3).multiplyScalar(sc);VIR2.rotation.set(q*.3,-q*.5,0)}}
// ---- the air: molecules flying everywhere, one hits right by your head
{AIR.visible=win_(ex,28.6,32.7);if(AIR.visible){const sc=sz(ex,32);let i_=0,io=0;air.forEach((m,i)=>{let p=m.p.clone().addScaledVector(m.d,m.s*t);if(i==0){const q=t-meta.hail;p=V(.55-q*9,1.6+q*.4,-.6+q*2)}p.x=((p.x+14)%28+28)%28-14;p.y=((p.y-.3)%7.7+7.7)%7.7+.3;p.z=((p.z+40)%46+46)%46-40;const ax=V(Math.sin(m.r.x+t*3),Math.cos(m.r.y+t*2.7),Math.sin(m.r.z+t*2.2)).normalize().multiplyScalar(.235*sc);const r=.66*sc;for(const s of[-1,1]){O3.position.copy(p).addScaledVector(ax,s);O3.scale.setScalar(r);O3.updateMatrix();if(m.o){oMol.setMatrixAt(io++,O3.matrix)}else nMol.setMatrixAt(i_++,O3.matrix)}});nMol.count=i_;oMol.count=io;nMol.instanceMatrix.needsUpdate=oMol.instanceMatrix.needsUpdate=true;
 const fs=sc;for(const q of FLM){q.scale.setScalar(fs);q.position.set(0,0,(c-cAt(zn('air')))*K)}}}
// ---- the atom: clouds of the floor's atoms; you fall into the one under you, and find a world in it
{ATOM.visible=ex>32.2;if(ATOM.visible){const sc=sz(ex,35);const fall=3.2*ez((t-meta.inside+.1)/(meta.house-meta.inside+.4));ATOM.scale.setScalar(sc);ATOM.position.set(0,fall*sc,(c-cAt(zn('atom')))*K);CLOUD.t.value=t;CLOUD.k.value=mix(1,.55,ez((t-meta.world)/1.5));
 let j=0;ATOMS.forEach((a,i)=>{a.nu.visible=i!=ATOMS.findIndex(b=>b.position.x==0&&b.position.z==0);for(let e=0;e<6;e++){const w=t*(2.2+e*.37)+i*1.3+e,r=3.4+e*.35;O3.position.set(a.position.x+Math.cos(w)*r,a.position.y+Math.sin(w*1.3+e)*r*.6,a.position.z+Math.sin(w)*r);O3.scale.setScalar(1);O3.updateMatrix();ELS.setMatrixAt(j++,O3.matrix)}});ELS.instanceMatrix.needsUpdate=true;
 TW.position.set(0,-4.2,0);TW.visible=t>meta.inside-1.2;TW.rotation.y=.25;TW.pl.rotation.y=0;
 // your brother waves; you walk a few steps toward him
 TW.bro.arms??=TW.bro.children.filter(o=>o.isGroup&&Math.abs(o.position.y-1.0)<1e-6&&Math.abs(Math.abs(o.position.x)-.22)<1e-6);const wv=ez((t-meta.house-.3)/.4);TW.bro.arms.forEach(a=>{const s=Math.sign(a.position.x);a.rotation.set(0,0,s>0?mix(.25,2.7+.35*Math.sin(t*10),wv):-.25)});
 ATOM.position.z+=.28*Math.max(0,t-meta.house-.2);}}
// ---- arms: flashlight held out ahead, the other hand at your side, both duck with you
cam.updateMatrixWorld(true);cam.updateProjectionMatrix();
ARM.forEach(({a,sl,m,s})=>{const sh=cam.localToWorld(V(s*.20,-.30,.06));const sw=Math.sin(t*1.3+s*1.7)*.012+(run?Math.sin((t-meta.run0)*9.5+s*PI)*.05:0);
 let hand=s>0?cam.localToWorld(V(.17-dk*.05,-.36+dk*.2+sw,-.62+dk*.2)):cam.localToWorld(V(-.24-dk*.04,-.47+dk*.25+sw,-.55+dk*.22));
 a.visible=s>0||run||dk>.05||t>meta.world;const wr=hand.clone().lerp(sh,.13);pose(sl,sh,wr);m.position.copy(hand);m.quaternion.copy(cam.quaternion);if(s>0){m.rotateX(.08);m.rotateY(.06)}else{m.rotateX(.6);m.rotateZ(-.3)}});
// ---- light: each place melts into the next just before you arrive
let A=ROOMp,B=ROOMp,kk=0;for(let i=1;i<LS.length;i++){const a=zn(LS[i][0]);if(t>a-.45){A=LS[i-1][1];B=LS[i][1];kk=ez((t-a+.45)/.85)}}
sun.color=lerpC(A.s[0],B.s[0],kk);sun.intensity=mix(A.s[1],B.s[1],kk);hemi.color=lerpC(A.h[0],B.h[0],kk);hemi.groundColor=lerpC(A.h[1],B.h[1],kk);hemi.intensity=mix(A.h[2],B.h[2],kk);
const sd=A.s[2].clone().normalize().lerp(B.s[2].clone().normalize(),kk).normalize();
S.environment=(kk<.5?A:B).e;S.environmentIntensity=mix(A.ei,B.ei,kk);sk.visible=false;S.background=lerpC(A.bg,B.bg,kk);
const fa=A.fog||[A.bg,200,3000],fb_=B.fog||[B.bg,200,3000];S.fog=(A.fog||B.fog)?new T.Fog(lerpC(fa[0],fb_[0],kk),mix(fa[1],fb_[1],kk),mix(fa[2],fb_[2],kk)):null;
// the lamp in the room is a real point of light; it is left behind once you are under the bed
const lp=mix(A.lp,B.lp,kk);LAMPB.emissiveIntensity=2.4;LAMP.position.copy(LAMPP).multiplyScalar(K).add(V(0,0,c*K));LAMP.intensity=lp*2.2*K**1.6*(ROOM.visible?1:0);LAMP.distance=0;
// flashlight from the right hand
const flI=mix(A.fl,B.fl,kk);const fh=ARM[1].m.fl;fh.updateMatrixWorld(true);FLASH.position.copy(fh.localToWorld(V(0,0,-.13)));FLASH.target.position.copy(fh.localToWorld(V(0,-.02,-3)));FLASH.target.updateMatrixWorld();FLASH.intensity=flI*7;FLASH.distance=60;FLASH.castShadow=flI>.05;ARM[1].m.fl.children[2].material.emissiveIntensity=.4+flI*3;
cam.near=.03;cam.far=3200;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
const sc_=sun.shadow.camera;let tg=cam.localToWorld(V(0,0,-8));tg.y=0;const sq=16;sun.target.position.copy(tg);sun.position.copy(sd).multiplyScalar(60).add(tg);Object.assign(sc_,{left:-sq,right:sq,top:sq,bottom:-sq,near:1,far:160});sc_.updateProjectionMatrix();sun.shadow.normalBias=.03;sun.shadow.bias=-.0004;sun.castShadow=n!='atom';
fill.color.set(0xfff4e6);fill.intensity=.25;fill.position.copy(cam.position).add(V(0,.6,0));fill.target.position.copy(cam.position).add(cam.getWorldDirection(V(0,0,0)).multiplyScalar(5));fill.target.updateMatrixWorld();
ao.configuration.aoRadius=.8;ao.configuration.intensity=mix(A.ao,B.ao,kk);U.n.value=.03;U.f.value=3200;U.fo.value=3;U.ra.value=8;U.rb.value=60;dof.mx=0;bl.strength=n=='atom'||n=='end'?.3:.14;
let blur=kick*.2+(run?.12:0)+dk*.1,flash=0;
// the blink: lids shut for a moment, darker and longer on the blinks you hear
let bl_=0;for(const[a,b]of meta.blinks){const q=t-a;if(q>-.09&&q<.11)bl_=Math.max(bl_,(1-Math.abs(q-.01)/.10)*(Object.values({}).length?1:.92))}
FX.b.value=Math.min(.6,blur);FX.h.value=0;FX.t.value=t;FX.fl.value=Math.min(.94,bl_);FX.fc.value.set(.01,.008,.01);
// flare: from the lamp in the room, from the tiny world's sun at the end
const fl_=()=>{const o=kk<.5?A:B;let p=null;if(o===ROOMp&&ROOM.visible)p=LAMP.position.clone();if(o===ENDp||o===ATMp){TW.sun.updateMatrixWorld(true);p=TW.sun.getWorldPosition(V(0,0,0))}if(o===HAIp)p=cam.position.clone().addScaledVector(sd,800);if(!p||!(o.fq>0))return{};const d=p.clone().sub(cam.position).normalize();if(d.dot(cam.getWorldDirection(V(0,0,0)))<.2)return{};const q=p.clone().project(cam);return Math.abs(q.x)<1.1&&Math.abs(q.y)<1.05?{x:+(q.x*.5+.5).toFixed(4),y:+(.5-q.y*.5).toFixed(4),q:o.fq,c:o.fc}:{}};
comp.render();if(!out)return null;return{jpg:c_.toDataURL('image/jpeg',.95),an:{z:n,b:+Math.min(.6,blur).toFixed(3),...fl_()}}};
window.ready=1;
