const E1=envO('#4d8fd6','#e6eef4','#6b7a4a',24,V(-20,30,14)),E2=envO('#5a7fc0','#ffd7a8','#7a6a40',26,V(12,10,-30)),E3=envO('#4a4f9c','#ffb070','#6a4a3a',26,V(-3,5,-30));
const E5=envO('#2a3a7a','#e88a8a','#2a3850',12,V(10,10,-30)),E6=envO('#0c1c44','#2c5288','#0c1a2a',10,V(-6,14,-30)),E7=envO('#6a6aa8','#ffb8a0','#a8705a',20,V(8,4,-30));
// light per place: s sun, h fill, e/ei reflections, sky, g glow, fog, fl front fill, lp lamps, st stars, fq/fc flare
const AFT={fq:.0,fc:'#ffe0b0',s:['#fff0d8',3.2,V(-16,22,14)],h:['#cfe0ff','#7a8a50',.55],e:E1,ei:.55,sky:['#3f86d0','#e9f0f4',.95],g:['#fff0c8',3,.12,0,'#ffffff'],fog:['#dfe8ee',80,420],fl:.30,lp:.4,st:0},
ROOF={...AFT,s:['#ffe8c8',3.2,V(-20,18,8)],sky:['#3a7ccc','#f2e6d2',1],g:['#ffe0a0',3,.16,0,'#fff6ea'],fog:['#e8e0d4',80,420]},
TWN={fq:.35,fc:'#ffd090',s:['#ffd498',3.1,V(14,14,-24)],h:['#c8d4f0','#8a7a58',.55],e:E2,ei:.6,sky:['#4a80c8','#ffd8a8',.9],g:['#ffc070',3,.3,0,'#fff0dc'],fog:['#f0d8b8',70,380],fl:.4,lp:.8,st:0},
GOLD={fq:.75,fc:'#ffc070',s:['#ffb868',3.3,V(10,7,-30)],h:['#b8c8e8','#6a6a38',.6],e:E2,ei:.6,sky:['#4f78c0','#ffc888',1],g:['#ffaa50',6,.5,0,'#ffe0b8'],fog:['#e8c090',60,360],fl:.5,lp:1,st:0},
SUNS={fq:1,fc:'#ffa860',s:['#ff9a50',3.4,V(-12,4.5,-30)],h:['#c7b4ea','#8a5a48',.65],e:E3,ei:.6,sky:['#4a4f9c','#ffa45c',1],g:['#ff9240',9,.62,0,'#ffb08c'],fog:['#c88a70',300,2200],fl:.6,lp:2,st:0},
DUSK={fq:.5,fc:'#ff9a8a',s:['#f08a9a',1.7,V(10,3.5,-30)],h:['#8f9cf0','#3a3a5a',.85],e:E5,ei:.85,sky:['#1a2260','#f07a7a',.8],g:['#ff7a5a',4,.4,0,'#d888a8'],fog:['#9a6a90',150,1100],fl:.5,lp:4,st:.35},
NSEA={fq:.45,fc:'#a9c8ff',s:['#b4d0ff',.7,V(10,20,-30)],h:['#5f8ae0','#0c2a4a',.7],e:E6,ei:.85,sky:['#030820','#1f4a80',.3],g:['#9cc4ff',0,.25,1,'#4a6898'],fog:['#16365e',180,1200],fl:.45,lp:6,st:1},
DAWN={fq:1,fc:'#ffb090',s:['#ffb48a',3.0,V(6,3.2,-30)],h:['#b8b0e8','#a06a50',.7],e:E7,ei:.7,sky:['#6a70b8','#ffb898',1],g:['#ff9a70',8,.6,0,'#ffd0c0'],fog:['#f0b0a0',110,700],fl:.55,lp:1,st:.08},
HOME={...AFT,s:['#fff0d8',3.2,V(-14,20,-18)],fq:.0};
const darkEnv=(()=>{const e=new T.Scene();e.add(new T.Mesh(sph(10,32,16),new T.MeshBasicMaterial({color:0x1a3260,side:T.BackSide})));e.add(new T.Mesh(new T.PlaneGeometry(40,40).rotateX(PI/2),new T.MeshBasicMaterial({color:0x050a18,side:T.DoubleSide})));return pm.fromScene(e,.02).texture})();
const LS=[['yard',AFT],['roofs',ROOF],['town',TWN],['forest',GOLD],['canyon',SUNS],['sea',DUSK],['night',NSEA],['dawn',DAWN],['home',HOME]];
const O=new T.Object3D(),lerpC=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k),kf=(t,L)=>{if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<L[i][0]){const[a,x]=L[i-1],[b,y]=L[i];return mix(x,y,ez((t-a)/(b-a)))}return L[L.length-1][1]};
const zn=n=>Z[n].arrive;const PEND=SS[Math.round((meta.land-.35)*30)],PL=SS[NF]+.6;
const sAt=t=>atF(SS,cl(t*30,0,NF));const wd=w=>meta.bends.filter(([a,n])=>n==w)[0][0];
const TH=wd(21)+.55,PB=sAt(meta.truck+.32),PC=zs('roofs');
// chimneys sit on the row houses at x = XP*.6 +- 1.9: find the ones that pass closest to note the flinch
window.draw=(name_,f,out=true)=>{const t=Math.min(f/30,meta.total-.001),z=ZS.find(q=>t>=q.arrive&&t<q.end)||ZS[ZS.length-1],n=z.name,s=atF(SS,f);let xc=atF(meta.x,f),hc=atF(meta.h,f);
const xd=1.9*ez((t-meta.land+.25)/1.1);xc+=xd;const spd=(atF(SS,f+1)-atF(SS,f-1))*15;let bn=0,bk=9;for(const[a,b]of meta.bends)if(t>=a){bn=b;bk=t-a}const kick=bn?Math.exp(-bk*5):0;
// places slide past
const PLC={yard:[0,0,70],roofs:[zs('roofs'),-20,Z.roofs.len+80],town:[zs('town'),-20,Z.town.len+80],forest:[zs('forest'),-30,Z.forest.len+90],canyon:[zs('canyon'),-40,Z.canyon.len+120],coast:[zs('sea')+10,-90,420],dunes:[zs('dawn'),-60,Z.dawn.len+60],home:[zs('home'),-40,zs('end')-zs('home')]};
const BASE={yard:0,roofs:0,town:0,forest:-7,canyon:0,coast:-24,dunes:-14,home:0};const ob=mix(-24,-14,ez((t-zn('night')+.6)/1.2));
for(const k in PLC){const[s0,a,b]=PLC[k];G[k].position.set(0,-hc+BASE[k],-s0+s);G[k].visible=s>s0+a-420&&s<s0+b}G.coast.rotation.y=PI;G.coast.visible=G.coast.visible&&t>zn('sea')-.4;G.dunes.visible=G.dunes.visible&&t<zn('home')+.35&&t>zn('night');G.canyon.visible=G.canyon.visible&&t<zn('sea')+.8;
HY.position.set(0,-hc,s-PL);HY.visible=t>zn('home');G.forest.visible=G.forest.visible&&t<zn('canyon')+.8;G.town.visible=G.town.visible&&t<zn('forest')+.9;G.roofs.visible=G.roofs.visible&&t<zn('town')+.9;
// ocean from the coast to the dunes
const seaOn=t>zn('sea')-.6&&t<zn('dawn')+1.2;OC.m.visible=G.ocean.visible=seaOn;if(seaOn){const p=OC.q.attributes.position,b=OC.b,off=s;for(let i=0;i<p.count;i++){const x=b[i*3],zz=b[i*3+2],w=zz-off,r=Math.hypot(x,zz),d=smooth(320,40,r)*.8+.2;p.setY(i,(.26*Math.sin(x*.12+t*1.2+w*.08)+.16*Math.sin(w*.17-t*1.5+x*.1)+.07*Math.sin((x+w)*.4+t*2.1))*d)}p.needsUpdate=true;OC.q.computeVertexNormals();OC.U.t.value=t;OC.U.o.value=off;OC.m.position.set(0,-hc+ob-.4,0);OC.m.material.roughness=mix(.08,.08,ez((t-zn('night')+.5)/.8));{const nk=ez((t-zn('night')+.5)/.8);OC.m.material.envMap=nk>.5?darkEnv:null;OC.m.material.envMapIntensity=nk>.5?1:1.1;OC.m.material.needsUpdate=true}}
// the slide itself: drawn tipping gently downhill ahead
const KS=.02*(1-ez((t-zn('home'))/1.2));
for(let i=0;i<NS;i++){const zl=ZB-(ZB+ZA)*i/(NS-1),P=s-zl;TU.xA.value[i]=XP(P);TU.yA.value[i]=HP(P)-hc-KS*(P-s)}TU.sN.value=s;TU.zMax.value=s+.15;TU.zMin.value=-(PEND-s);
{let k=0;const P0=Math.ceil((s-30)/3.6)*3.6;for(let P=P0;P<s+300&&k<160;P+=3.6){if(P<1.6||P>PEND-.6)continue;const hp=HP(P),zl=-(P-s);let gt=0;const zz=ZS.find(q=>P>=q.s0&&P<q.s0+q.len)?.name;if(zz=='roofs')gt=4.0;const yt=hp-hc+.03-KS*(P-s);let L=yt+hc-gt-(zz in BASE?BASE[zz]:0);if(zz=='sea'||zz=='night')L=yt+hc-ob;if(zz=='canyon'||zz=='forest'||zz=='dunes')L+=zz=='canyon'?320:14;if(zz=='dawn')L+=14+12;O.position.set(XP(P),yt,zl);O.rotation.set(0,0,0);O.scale.set(1,L,1);O.updateMatrix();LEG.setMatrixAt(k,O.matrix);O.scale.set(1,1,1);O.position.y-=.02;O.updateMatrix();CRS.setMatrixAt(k,O.matrix);k++}LEG.count=CRS.count=k;LEG.instanceMatrix.needsUpdate=CRS.instanceMatrix.needsUpdate=true}
// the branch, the ship, the balloon
BRN.visible=Math.abs(PB-s)<160&&t<zn('canyon');BRN.position.set(XP(PB),HP(PB)-hc+1.03-KS*(PB-s),-(PB-s));BRN.rotation.set(0,.12,0);
{SHIP.visible=t>zn('night')-.4&&t<zn('dawn')+.3;const zc=(s-sAt(TH))+9*(t-TH)-122;SHIP.position.set(31,-hc+ob-.2,zc);SHIP.rotation.set(0,PI,.01*Math.sin(t*.7));SHIP.nav[2].material.emissiveIntensity=Math.sin(t*6)>0?7:1}
{const Pb=zs('dawn')+Z.dawn.len*.62;BAL.visible=t>zn('dawn')-.3&&t<zn('home')+.6;BAL.position.set(XP(Pb)-13,HP(Pb)-hc+3.6-KS*Math.min(300,Pb-s)+.4*Math.sin(t*.8),-(Pb-s));BAL.rotation.y=t*.08;BAL.fire.material.emissiveIntensity=2.5+2*Math.abs(Math.sin(t*7))}
if(G.coast.lamp)G.coast.lamp.material.emissiveIntensity=t>zn('sea')+.5?6:3;
// how fast it feels
const F=cl(spd/95);let blur=F*.22+kick*.18,flash=0,fcol=[1,1,1],fov=66+F*12+kick*5;
// heading follows the slide, the body leans into bends
const dx=(XP(s+1.5)-XP(s-1.5))/3,d2=(XP(s+4)-2*XP(s)+XP(s-4))/16,yaw=-Math.atan(dx),lat=cl(d2*spd*spd/9.8,-1.4,1.4),roll=-lat*.10;const dh=(HP(s+3)-HP(s-3))/6;
const vib=spd>.5?(Math.sin(t*37)*.004+Math.sin(t*53)*.003)*(1+F*2.2):0;
// head: two looks back (the coastline, then the slide at the end), a glance at the ship, a duck
const Lb=zn('sea')+1.05,lb=ez((t-Lb)/.32)*(1-ez((t-Lb-1.0)/.32));const Lm=meta.mom+.1,lm=ez((t-Lm)/.35)*(1-ez((t-Lm-1.05)/.35));const Lc=zn('canyon')+.55,lc=ez((t-Lc)/.3)*(1-ez((t-Lc-1.1)/.35));const Le=meta.last-.55,le=ez((t-Le)/.75);const gs=ez((t-TH+.6)/.4)*(1-ez((t-TH-.7)/.5));
let cy=lm*3.08+lb*2.5+le*2.98-gs*.32+-lc*.30,cp=-.07+Math.atan(dh)*.55+lb*.30+lm*.04+le*.32+gs*.16-lc*.50-kick*.03;
if(t<meta.go+.2)cp=mix(-.30,-.07,ez((t-meta.t0-1.4)/1.2));if(t>meta.land-.3&&t<Le){const q=t-meta.land;cp+=-.06*Math.exp(-Math.max(0,q)*3)*Math.sin(Math.max(0,q)*14)}
const dk=ez((t-meta.truck+.12)/.22)*(1-ez((t-meta.truck-.62)/.25));
ME.position.set(xc,vib*.6,0);ME.rotation.set(Math.atan(dh)*.6,yaw,0,'YXZ');
const ey=V(lc*.42+lb*.12-lm*.1,.86-dk*.30+vib+lb*.12+lm*.1,.04).applyEuler(new T.Euler(Math.atan(dh)*.6,yaw,0,'YXZ'));cam.position.set(xc+ey.x,ey.y,ey.z);cam.rotation.set(cp-dk*.10,yaw+cy,roll-lc*.22+Math.sin(t*2.6)*.006+vib*.5,'YXZ');cam.fov=fov-dk*5;
// hands hold the rim, squeeze at each bend, lift when you fly off the end
const off=t>meta.land-.45?ez((t-meta.land+.45)/.4)*(1-ez((t-meta.land-.4)/.6)):0;for(const k of['hl','hr']){const sd=k=='hr'?1:-1,q=MP[k];q.position.set(sd*(.16+dk*.18),.25+off*.25-dk*.12,-.42-off*.05+dk*.12);q.rotation.set(-off*.6,0,sd*(.15*kick+off*.4))}
for(const k of['fl','fr'])MP[k].rotation.set(.12*Math.sin(t*1.7+(k=='fl'?0:1))+off*.4,0,0);
// light: each place melts into the next just before you arrive
let A=AFT,B=AFT,k=0;for(let i=1;i<LS.length;i++){const a=zn(LS[i][0]);if(t>a-.45){A=LS[i-1][1];B=LS[i][1];k=ez((t-a+.45)/.8)}}
sun.color=lerpC(A.s[0],B.s[0],k);sun.intensity=mix(A.s[1],B.s[1],k);hemi.color=lerpC(A.h[0],B.h[0],k);hemi.groundColor=lerpC(A.h[1],B.h[1],k);hemi.intensity=mix(A.h[2],B.h[2],k);const D={...(k<.5?A:B)};D.s=[0,0,A.s[2].clone().normalize().lerp(B.s[2].clone().normalize(),k)];S.environment=D.e;S.environmentIntensity=mix(A.ei,B.ei,k);
HLm.emissiveIntensity=mix(A.lp,B.lp,k);TLm.emissiveIntensity=HLm.emissiveIntensity*.7;G.stars.material.opacity=mix(A.st,B.st,k);G.stars.visible=G.stars.material.opacity>.01;G.stars.position.copy(cam.position);
sk.visible=true;{const q=sk.material.uniforms;q.t.value.copy(lerpC(A.sky[0],B.sky[0],k));q.h.value.copy(lerpC(A.sky[1],B.sky[1],k));q.k.value=mix(A.sky[2],B.sky[2],k);q.s.value.copy((A.gd||A.s[2]).clone().normalize().lerp((B.gd||B.s[2]).clone().normalize(),k)).normalize();q.gc.value.copy(lerpC(A.g[0],B.g[0],k));q.cc.value.copy(lerpC(A.g[4],B.g[4],k));q.ds.value.set(mix(A.g[1],B.g[1],k),mix(A.g[2],B.g[2],k),k<.5?A.g[3]*(1-k*2):B.g[3]*(k*2-1));q.tm.value=t+s*.002;sk.position.copy(cam.position);sk.scale.setScalar(1300)}
S.fog=new T.Fog(lerpC(A.fog[0],B.fog[0],k),mix(A.fog[1],B.fog[1],k),mix(A.fog[2],B.fog[2],k));S.background=null;
cam.near=.06;cam.far=3200;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
const sq=26;const sc=sun.shadow.camera;sun.target.position.set(xc,0,-12);sun.position.copy(D.s[2]).normalize().multiplyScalar(80).add(sun.target.position);Object.assign(sc,{left:-sq,right:sq,top:sq,bottom:-sq,near:1,far:200});sc.updateProjectionMatrix();sun.shadow.normalBias=.035;sun.shadow.bias=-.0005;sun.castShadow=true;
fill.color.set(0xfff4e6);fill.intensity=mix(A.fl,B.fl,k);fill.position.copy(cam.position).add(V(0,.6,0));fill.target.position.copy(cam.position).add(cam.getWorldDirection(V(0,0,0)).multiplyScalar(5));fill.target.updateMatrixWorld();
ao.configuration.aoRadius=.8;ao.configuration.intensity=1.8;U.n.value=.06;U.f.value=3200;U.fo.value=3;U.ra.value=8;U.rb.value=60;dof.mx=t<meta.go?4:0;bl.strength=n=='night'?.30:n=='dawn'||n=='canyon'?.22:.14;
FX.b.value=Math.min(.7,blur*(1-.6*Math.max(lb,le)));FX.h.value=0;FX.t.value=t;FX.fl.value=flash;FX.fc.value.set(...fcol);
const fl_=()=>{const d=sk.material.uniforms.s.value.clone(),p=cam.position.clone().addScaledVector(d,1000).project(cam),f_=d.dot(cam.getWorldDirection(V(0,0,0)))>.2;const o=k<.5?A:B;return f_&&Math.abs(p.x)<1.15&&Math.abs(p.y)<1.1?{x:+((p.x*.5+.5)).toFixed(4),y:+((.5-p.y*.5)).toFixed(4),q:+(o.fq??0),c:o.fc??'#ffffff'}:{}};if(window.HIDE)for(const k of window.HIDE){if(G[k])G[k].visible=false;if(k=='OC')OC.m.visible=false;if(k=='HY')HY.visible=false;if(k=='LEG')LEG.visible=CRS.visible=false;if(k=='SUN')sun.intensity=0;if(k=='FILL')fill.intensity=0;if(k=='HEMI')hemi.intensity=0;if(k=='ENV')S.environmentIntensity=0}if(window.CAM){cam.position.set(...window.CAM[0]);cam.lookAt(...window.CAM[1]);cam.fov=50;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)}comp.render();if(!out)return null;return{jpg:c.toDataURL('image/jpeg',.95),an:{z:n,b:+Math.min(.7,blur).toFixed(3),...fl_()}}};
window.ready=1;
