// ===== light per place
const E1=envO('#5d8fd6','#ffd6b0','#d8dce8',22,V(-14,6,-30)),E2=envO('#2f7fe0','#d8ecff','#e8eef6',26,V(-16,26,-10)),E3=envO('#4a78c8','#ffcc94','#e0d0c0',26,V(18,14,-24)),E4=envO('#4058a8','#ffb27a','#c8a8a0',24,V(-22,9,-20)),E5=envO('#2a3480','#ff8a50','#a07080',26,V(-4,3.5,-30)),E6=envO('#02040e','#3a5aa0','#506080',14,V(-6,4,-30));
const spaceEnv=(()=>{const e=new T.Scene();e.background=new T.Color(0x07080e);const a=(x,y,z,w,h,c,i)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));q.position.set(x,y,z);q.lookAt(0,0,0);e.add(q)};a(3,4,9,7,7,0xfff1dc,9);a(-8,1,2,4,9,0x7fb0ff,1.6);a(0,-8,3,9,6,0x6b7fb0,.6);return pm.fromScene(e,.02).texture})();
const YARD={fq:.9,fc:'#ffd0a0',s:['#ffc890',2.5,V(-14,6,-30)],h:['#b8cdf5','#a8aec4',.62],e:E1,ei:.5,sky:['#5d8fd6','#ffd6b0',.6],g:['#ffb878',6,.45,0,'#ffe8dc'],fog:['#ecdcd8',40,300],fl:.25,lp:.3,st:0},
STRT={fq:.4,fc:'#fff0d0',s:['#fff2de',3.0,V(-16,26,-10)],h:['#cfe2ff','#c0c8d8',.6],e:E2,ei:.5,sky:['#2f7fe0','#d8ecff',.75],g:['#fff0d0',2,.15,0,'#ffffff'],fog:['#cfe0f6',120,700],fl:.2,lp:.3,st:0},
TOWN={fq:.8,fc:'#ffc070',s:['#ffcf8a',3.0,V(18,12,-24)],h:['#c8c4f0','#b0a098',.62],e:E3,ei:.55,sky:['#4a78c8','#ffcc94',.85],g:['#ffb060',6,.4,0,'#fff0dc'],fog:['#f0d4b8',70,320],fl:.2,lp:1.5,st:0},
HILL={fq:.9,fc:'#ffa860',s:['#ffb070',2.8,V(-22,8,-20)],h:['#a8b4e8','#8a7078',.62],e:E4,ei:.6,sky:['#4058a8','#ffb27a',.9],g:['#ff9850',8,.5,0,'#ffd0b0'],fog:['#e8b4a4',60,300],fl:.2,lp:3,st:0},
PEAK={fq:1,fc:'#ffa060',s:['#ff9050',3.0,V(-3,3.2,-30)],h:['#9890d8','#5a4a5a',.62],e:E5,ei:.6,sky:['#2a3480','#ff8a50',1],g:['#ff7a30',10,.7,0,'#ffa080'],fog:['#d89080',70,360],fl:.25,lp:4,st:0},
HIGH={fq:.7,fc:'#ffb070',s:['#ffd8b0',2.6,V(-6,3.4,-30)],h:['#6070b8','#3a3050',.45],e:E6,ei:.5,sky:['#000000','#132a5e',.0],g:['#ff9a50',2,.07,0,'#806070'],gd:V(-6,1.0,-30),fog:0,fl:.2,lp:4,st:.6},
SPC={fq:0,fc:'#fff0dc',s:['#fff4e4',3.0,V(-8,14,12)],h:['#8ea0d8','#1a1f30',.35],e:spaceEnv,ei:.45,sky:0,fog:0,fl:.55,lp:4,st:0,g:['#000000',0,0,0,'#000000']};
const LS=[['yard',YARD],['street',STRT],['town',TOWN],['hills',HILL],['peaks',PEAK],['high',HIGH],['orbit',SPC]];
const lerpC=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k),kf=(t,L)=>{if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<L[i][0]){const[a,x]=L[i-1],[b,y]=L[i];return mix(x,y,ez((t-a)/(b-a)))}return L[L.length-1][1]};
const zn=n=>Z[n].arrive,thAt=t=>{const f=cl(t*30,0,meta.frames),i=Math.floor(f);return meta.th[i]+(meta.th[Math.min(meta.frames,i+1)]-meta.th[i])*(f-i)};
const TR=meta.truck,slow=t=>1-.84*Math.max(0,Math.min(1,Math.min((t-TR+.10)/.16,(TR+.80-t)/.22)));
const sclock=(a,t)=>{let s=0;const n=80;for(let i=0;i<n;i++){const x=a+(t-a)*(i+.5)/n;s+=slow(x)}return s*(t-a)/n};
const RE=6.371e6,RM=1.7374e6,PHI=.03,BZ=-1.65,EY=6+7.45*Math.cos(.03),EZ=-1.65-7.45*Math.sin(.03);const tmp=new T.Vector3(),fwd=new T.Vector3();
const pose=(o,A,B)=>{o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize());o.scale.set(1,A.distanceTo(B),1)};
const MOMp=MOM.position.clone();
window.draw=(name_,f,out=true)=>{const t=Math.min(f/30,meta.total-.001),z=ZS.find(q=>t>=q.arrive&&t<q.end)||ZS[ZS.length-1],n=z.name,u=t-z.arrive;
const ex=exAt(t),D=.3048*2**ex,dist=cAt(t),th=thAt(t),CL=meta.climb,cq=cl((t-CL)/1.25),ride=t>=CL;
let kick=0;for(const[a]of meta.rolls)if(t>=a-.1)kick=Math.exp(-(t-a+.1)*5);if(t<meta.t0)kick=0;
const space=t>=zn('orbit')-.05,Db=space?12:Math.min(12,D),k=Db/D;
// ---- the ball
let Bc;if(!ride){const e_=.95+.45*cl((D-.3)/.9);Bc=V(0,D/2,-(D/2+.30));BALL.scale.setScalar(D/2)}else{Bc=V(0,Db/2,BZ);BALL.scale.setScalar(Db/2)}
BALL.position.copy(Bc);BALL.rotation.set(-th,0,0);
// ---- the world, scaled round where you started
W_.scale.setScalar(k);W_.position.set(0,0,k*dist);W_.visible=!space;
const vis={yard:[0,zn('town')],street:[0,zn('hills')],town:[zn('street')-.6,zn('peaks')],hills:[zn('town')-.3,zn('high')],peaks:[zn('hills')-.3,zn('orbit')],high:[zn('peaks')+2.5,zn('orbit')+.4]};for(const q in vis)G[q].visible=t>=vis[q][0]&&t<vis[q][1];
CLD.u.cz.value=-dist;G.cl.position.set(0,9000,-dist);CLD.u.op.value=ez((t-zn('high')+.6)/.9)*(1-ez((t-zn('orbit')-.2)/.6));CLD.u.t.value=t;
// Mom on the porch, pointing at the sky as she says it
{const y=ez((t-5.35)/.3)*(1-ez((t-7.5)/.4));MOM.ar[1].rotation.set(0,0,-mix(.25,2.7+.25*Math.sin(t*9),y));MOM.ar[0].rotation.set(0,0,.25);MOM.H.rotation.set(0,.2*y,.06*Math.sin(t*6)*y);MOM.mo.visible=y<.3;MOM.yl.visible=MOM.yt.visible=y>=.3;MOM.yl.scale.set(.8,.3+.5*(.5+.5*Math.sin(t*14)),.42)}
// ---- camera: walking behind the ball, climbing on, then riding on top
let eye,pitch=-.36,yaw=0,roll=0;
if(!ride){eye=V(0,mix(.78,1.45,cl((D-.3)/.9))+Math.abs(Math.sin(th*1.6))*.025,0);pitch=mix(-.47,-.28,cl((D-.3)/.9))}
else{const top=Bc.clone().add(V(0,Math.cos(PHI),-Math.sin(PHI)).multiplyScalar(Db/2+1.45));if(cq<1){const a=V(0,1.4,0),m=V(0,Bc.y+Db/2+.9,-.5);const q=ez(cq),w=1-q;eye=a.clone().multiplyScalar(w*w).add(m.clone().multiplyScalar(2*w*q)).add(top.clone().multiplyScalar(q*q));pitch=kf(cq,[[0,-.28],[.35,-.52],[.75,-.46],[1,-.42]])}else eye=top;
 pitch=cq<1?pitch:kf(t,[[CL+1.25,-.42],[zn('street'),-.46],[zn('town'),-.50],[zn('hills'),-.44],[zn('peaks'),-.36],[zn('high')+.3,-.16],[zn('orbit'),-.22],[zn('station'),-.34],[zn('moon'),-.30],[zn('earth')-.2,-.50]]);
 roll=.035*Math.sin(t*1.25)+.02*Math.sin(t*2.9);eye.y+=.06*Math.sin(th*2)*cq}
// look back at Mom while she says the rule
{const m=MOMp.clone().multiplyScalar(1).add(V(0,0,dist)),a=Math.atan2(-(m.x-eye.x),-(m.z-eye.z));const w=ez((t-5.25)/.45)*(1-ez((t-7.35)/.4));yaw+=a*.92*w;pitch+=.22*w}
// flinch as the plane goes over, look round at the station and the Moon
const mq=t-zn('moon')+.6,mr=RM*12/DmAt(Math.max(t,zn('moon'))),mp=mq-1.75,MP=V(mr+3.0,EY-1.3,EZ-6+(mq-2.2)*14+Math.max(0,mq-2.2)**2*5);
const sq_=t-zn('station')-.4,SPp=V(-9+sq_*.25,EY+.4-sq_*.15,EZ-50+sq_*24);
const dk=ez((t-TR+.30)/.25)*(1-ez((t-TR-.75)/.35));pitch+=.10*dk;roll+=.08*dk;
{const w=ez((sq_-.6)/.6)*(1-ez((t-zn('moon')+.5)/.45));yaw+=Math.atan2(-SPp.x,-(SPp.z-EZ))*.5*w;const w2=ez((mq-.4)/.5)*(1-ez((t-zn('earth')+.35)/.5));yaw+=Math.atan2(-MP.x,-(MP.z-EZ))*.55*w2*(1-ez((mq-2.3)/.6))}
yaw+=kf(t,[[zn('peaks')+.9,0],[zn('peaks')+1.5,.30],[zn('peaks')+2.1,.30],[zn('peaks')+2.6,0]]);
pitch+=kf(t,[[zn('moon')+.3,0],[zn('moon')+1.6,.10],[zn('earth')-.15,0]]);
const shk=kick*.012+dk*.01;cam.position.copy(eye).add(V(Math.sin(t*41)*shk,Math.sin(t*53)*shk-dk*.35,0));cam.rotation.set(pitch+kick*.02,yaw,roll,'YXZ');cam.fov=70+kick*4-dk*3;
// ---- jet: comes straight at you, slow motion as it clears your head
{const a=TR-2.0,q=sclock(a,t)-sclock(a,TR);JET.visible=t>a&&t<TR+1.6;if(JET.visible){JET.scale.setScalar(.15);JET.position.set(.4-q*.3,eye.y+.4+Math.max(0,-q)*.35,eye.z+q*34);JET.rotation.set(-.03,0,-.22*ez(-q/1.2)+.05,'YXZ')}}
// ---- space
SP.visible=space||t>zn('orbit')-.4;const Re=RE*k;{const tS=zn('station')+.9,tM=zn('moon'),tE=zn('earth');let C;if(t<tS)C=V(0,-Re,BZ);else{const P1=V(0,-RE*12/DmAt(tS),BZ),P2=V(-26,-30,-60),P3=V(-2,.5,-24);if(t<tM){const q=ez((t-tM+.45)/.9),dr=V(0,-1,0).lerp(P2.clone().sub(V(0,6,BZ)).normalize(),q).normalize();C=V(0,6,BZ).add(dr.multiplyScalar(Math.max(Re+9,P2.clone().sub(V(0,6,BZ)).length())))}else C=P2.clone().lerp(P3,ez((t-tM)/(tE-tM+.6)));const Bk=V(0,6,BZ),dv=C.clone().sub(Bk),dl=dv.length();if(dl<Re+9)C=Bk.add(dv.multiplyScalar((Re+9)/dl))}
 const e=SP.earth;e.scale.setScalar(Re);e.position.copy(C);{const w=ez((t-zn('moon'))/2.6);e.rotation.set(mix(.62+(dist-Z.orbit.c0)/RE,-.15,w),mix(-.9,-2.0+t*.02,w),mix(0,.35,w))};SP.cloud.rotation.y=t*.004;SP.cloud.material.opacity=t<zn('station')?.3:.55;SP.atm.scale.setScalar((1+Math.min(.025,5/Re))/1.025)}
{const q=t-zn('moon')+.6;SP.moon.visible=q>0&&t<zn('earth')+.3;SP.moon.scale.setScalar(mr);SP.moon.position.copy(MP);SP.moon.rotation.set(.2,-1.2+q*.1,0)}
SP.stars.position.copy(cam.position);
{const q=t-zn('station')-.4;STA.visible=q>0&&t<zn('moon');STA.position.copy(SPp);STA.rotation.set(.35,.5+q*.08,.25)}
// ---- arms
cam.updateMatrixWorld(true);cam.updateProjectionMatrix();
ARM.forEach(({a,sl,m,s})=>{const sh=cam.localToWorld(V(s*.20,-.30,.06));let hand,qn=cam.quaternion.clone();
 if(!ride||cq<.08){const R_=D/2;hand=Bc.clone().add(V(s*.30,.8,.5).normalize().multiplyScalar(R_+.05));hand.z+=Math.sin(th*2+s)*.02}
 else if(cq<1){const top=Bc.clone().add(V(s*.32,.92,.25).normalize().multiplyScalar(Db/2+.07));const reach=cam.localToWorld(V(s*.28,-.25,-.55));hand=reach.lerp(top,Math.sin(Math.min(1,cq*1.6)*PI)*.9)}
 else{const sw=Math.sin(t*1.3+s*1.7)*.012;hand=cam.localToWorld(V(s*(.21-dk*.06),-.40+dk*.26+sw,-.82+dk*.26))}
 const wr=hand.clone().lerp(sh,.13);pose(sl,sh,wr);m.position.copy(hand);m.quaternion.copy(qn);if(ride&&cq>=1){m.rotateX(.95);m.rotateY(-s*.2);m.rotateZ(s*.25)}else{m.rotateX(.55);m.rotateZ(s*.2)}a.visible=true});
// ---- light: each place melts into the next just before you arrive
let A=YARD,B=YARD,kk=0;for(let i=1;i<LS.length;i++){const a=zn(LS[i][0]);if(t>a-.45){A=LS[i-1][1];B=LS[i][1];kk=ez((t-a+.45)/.85)}}
sun.color=lerpC(A.s[0],B.s[0],kk);sun.intensity=mix(A.s[1],B.s[1],kk);hemi.color=lerpC(A.h[0],B.h[0],kk);hemi.groundColor=lerpC(A.h[1],B.h[1],kk);hemi.intensity=mix(A.h[2],B.h[2],kk);
let sd=A.s[2].clone().normalize().lerp(B.s[2].clone().normalize(),kk).normalize();
// the eclipse: the sun swings in behind the ball, so the ball's shadow lands on Earth
const EC=SP.earth.position;if(t>zn('earth')-.3){const line=Bc.clone().sub(EC).normalize(),q=ez((t-meta.sun+.9)/1.6);const side=line.clone().applyAxisAngle(V(0,1,0),.62);sd=side.lerp(line,q).normalize()}
ECL.uB.value.copy(Bc);ECL.uD.value.copy(sd);ECL.uR.value=Db/2;ECL.uK.value=t>zn('earth')-.3?1:0;
S.environment=(kk<.5?A:B).e;S.environmentIntensity=mix(A.ei,B.ei,kk);HLm.emissiveIntensity=mix(A.lp,B.lp,kk);TLm.emissiveIntensity=HLm.emissiveIntensity*.7;
sk.visible=!!A.sky&&!(space&&kk>=1);if(sk.visible){const q=sk.material.uniforms,sa=B.sky||['#010208','#03060f',0];q.t.value.copy(lerpC(A.sky[0],sa[0],kk));q.h.value.copy(lerpC(A.sky[1],sa[1],kk));q.k.value=mix(A.sky[2],sa[2],kk);q.s.value.copy((A.gd||A.s[2]).clone().normalize().lerp((B.gd||B.s[2]).clone().normalize(),kk)).normalize();q.gc.value.copy(lerpC(A.g[0],B.g[0],kk));q.cc.value.copy(lerpC(A.g[4],B.g[4],kk));q.ds.value.set(mix(A.g[1],B.g[1],kk),mix(A.g[2],B.g[2],kk),0);q.tm.value=t*.25;sk.position.copy(cam.position);sk.scale.setScalar(1300)}
const fa=A.fog,fb_=B.fog||['#02040a',400,2500];S.fog=fa&&(B.fog||kk<1)?new T.Fog(lerpC(fa[0],fb_[0],kk),mix(fa[1],fb_[1],kk),mix(fa[2],fb_[2],kk)):null;if(space&&kk>=1)S.fog=null;S.background=sk.visible?null:new T.Color(0x010207);
SP.stars.material.opacity=space?Math.max(kk,1):mix(A.st,B.st,kk)*0;SP.stars.visible=space||t>zn('high')+.6;if(!space&&SP.stars.visible)SP.stars.material.opacity=.6*ez((t-zn('high')-.6)/1.2);
// darkness on Earth, then one porch light
{const dkE=ez((t-meta.sun-.2)/1.3);SP.porch.visible=t>meta.dark+1.4;const p=EC.clone().add(cam.position.clone().sub(EC).normalize().multiplyScalar(SP.earth.scale.x*1.012));SP.porch.position.copy(p);SP.porch.scale.setScalar(.85*ez((t-meta.dark-1.4)/.6)*(1+.06*Math.sin(t*7)));SP.atm.material.uniforms.k.value=1-.75*dkE}
cam.near=.06;cam.far=3200;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
const sc=sun.shadow.camera;let tg=V(0,0,-10),sq=ride?(space?24:20):12;if(!ride)tg=V(0,0,-5);if(space)tg=Bc.clone().lerp(EC,.5);sun.target.position.copy(tg);sun.position.copy(sd).multiplyScalar(80).add(tg);Object.assign(sc,{left:-sq,right:sq,top:sq,bottom:-sq,near:1,far:200});sc.updateProjectionMatrix();sun.shadow.normalBias=.03;sun.shadow.bias=-.0004;sun.castShadow=true;BALL.castShadow=!(t>zn('orbit')-.5&&t<zn('earth')-.3);
fill.color.set(0xfff4e6);fill.intensity=mix(A.fl,B.fl,kk);fill.position.copy(cam.position).add(V(0,.6,0));fill.target.position.copy(cam.position).add(cam.getWorldDirection(V(0,0,0)).multiplyScalar(5));fill.target.updateMatrixWorld();
ao.configuration.aoRadius=.8;ao.configuration.intensity=space?.6:1.6;U.n.value=.06;U.f.value=3200;U.fo.value=3;U.ra.value=8;U.rb.value=60;dof.mx=0;bl.strength=space?.16:.12;
let blur=kick*.18+(ride&&!space?.05:0)+dk*.1,flash=0;FX.b.value=Math.min(.6,blur);FX.h.value=0;FX.t.value=t;FX.fl.value=flash;FX.fc.value.set(1,1,1);
const fl_=()=>{const d=sk.visible?sk.material.uniforms.s.value.clone():sd.clone(),p=cam.position.clone().addScaledVector(d,1000).project(cam),f_=d.dot(cam.getWorldDirection(V(0,0,0)))>.2;const o=kk<.5?A:B;return f_&&Math.abs(p.x)<1.15&&Math.abs(p.y)<1.1?{x:+((p.x*.5+.5)).toFixed(4),y:+((.5-p.y*.5)).toFixed(4),q:+(o.fq??0),c:o.fc??'#ffffff'}:{}};comp.render();if(!out)return null;return{jpg:c.toDataURL('image/jpeg',.95),an:{z:n,b:+Math.min(.6,blur).toFixed(3),...fl_()}}};
window.dbg=()=>({sun:sun.position.toArray(),tg:sun.target.position.toArray(),bc:BALL.castShadow,ec:SP.earth.position.toArray(),re:SP.earth.scale.x,sh:sun.shadow.camera.left,em:SP.em.receiveShadow,ball:BALL.position.toArray(),bs:BALL.scale.x});window.ready=1;
