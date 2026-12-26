// ---------- THE SLIDE: a yellow plastic trough that follows the path, bent in the vertex shader
const NS=200,ZB=150,ZA=420;const TU={xA:{value:new Float32Array(NS)},yA:{value:new Float32Array(NS)},sN:{value:0},zMin:{value:-1e4},zMax:{value:1e4}};
function troughGeo(pts,nz){const P=[],N_=[],I=[];const zAt=i=>{const u=i/nz;return ZB-(ZB+ZA)*u};for(let i=0;i<=nz;i++){const z=zAt(i);for(const[x,y,nx,ny]of pts){P.push(x,y,z);N_.push(nx,ny,0)}}const m=pts.length;for(let i=0;i<nz;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;I.push(a,c,b,b,c,d)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N_,3));g.setIndex(I);return g}
// cross-section: inner U, rounded lip, outer shell
const sec=(r,o)=>{const q=[];for(let i=0;i<=20;i++){const a=PI*(1+i/20);const x=Math.cos(a)*r*1.05,y=Math.sin(a)*r*.62+.34;q.push([x,y,-Math.cos(a)*o,-Math.sin(a)*o])}return q};
const inner=sec(.40,1).reverse(),outer=sec(.46,-1);for(const p of outer){p[1]-=.04}
const lipL=[],lipR=[];for(let i=0;i<=8;i++){const a=PI*i/8;lipR.push([.43+Math.cos(PI-a)*.03,.34+Math.sin(a)*.035,-Math.cos(a),Math.sin(a)]);lipL.push([-.43-Math.cos(PI-a)*.03*-1-0,.34+Math.sin(a)*.035,Math.cos(a),Math.sin(a)])}
const trM=(c,sh)=>{const m=new T.MeshPhysicalMaterial({color:c,roughness:.62,clearcoat:.12,clearcoatRoughness:.5,envMapIntensity:.4,side:sh?T.DoubleSide:T.FrontSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,TU);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform float xA[${NS}],yA[${NS}];varying float zl;`).replace('#include <begin_vertex>',`#include <begin_vertex>
zl=position.z;float u=clamp((${ZB}.-position.z)/${ZB+ZA}.*${NS-1}.,0.,${NS-1.001});int i=int(u);float f=u-float(i);transformed.x+=mix(xA[i],xA[i+1],f);transformed.y+=mix(yA[i],yA[i+1],f);
{float sl=(xA[i+1]-xA[i])/${((ZB+ZA)/(NS-1)).toFixed(5)};objectNormal.z+=-objectNormal.x*sl;}`);
s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float zl;uniform float sN,zMin,zMax;').replace('#include <color_fragment>',`#include <color_fragment>
if(zl<zMin||zl>zMax)discard;float P=sN-zl;float sm=fract(P/2.4);diffuseColor.rgb*=1.-.45*smoothstep(.012,.0,abs(sm-.5)-.0)*1.;diffuseColor.rgb*=.92+.08*sin(P*.7);`)};return m};
const TRY=trM(0xffc21c),TRO=trM(0xe8562a),TRL=trM(0xfff1c0);const TRG=new T.Group();S.add(TRG);
for(const[pt,m]of[[inner,TRY],[outer,TRO],[lipL,TRL],[lipR,TRL]]){const q=new T.Mesh(troughGeo(pt,900),m);q.frustumCulled=false;q.castShadow=true;q.receiveShadow=true;TRG.add(q)}
// steel legs under the slide
const LEG=new T.InstancedMesh(cyl(.07,.09,1,10).translate(0,-.5,0),mat({color:0xb9c1c8,metalness:.75,roughness:.35}),160);LEG.frustumCulled=false;LEG.castShadow=true;S.add(LEG);const CRS=new T.InstancedMesh(box(1.15,.08,.12),mat({color:0x9aa3ab,metalness:.7,roughness:.4}),160);CRS.frustumCulled=false;S.add(CRS);
// ---------- YOU: teal hoodie sleeves, hands on the rims, jeans and sneakers in front
const ME=new T.Group();S.add(ME);const MP={};{const hd=new T.MeshPhysicalMaterial({color:0x1f9e98,roughness:.85,sheen:.5,sheenColor:new T.Color(0x9ff0e8)}),sk=mat({color:0xe0a27a,roughness:.55}),jn=mat({color:0x34496e,roughness:.95,map:tex(256,(q,n)=>{q.fillStyle='#fff';q.fillRect(0,0,n,n);for(let i=0;i<3000;i++){q.fillStyle=`rgba(0,0,40,${rr(0,.12)})`;q.fillRect(rr(0,n),rr(0,n),1,rr(2,6))}},2,2)}),sn=mat({color:0xd2cec6,roughness:.7}),so=mat({color:0xe8453a,roughness:.7});
const tb=(a,b,r1,r2,m,h=ME)=>{const d=V(...b).sub(V(...a)),q=add(h,new T.CylinderGeometry(r2,r1,d.length(),20),m,...V(...a).add(V(...b)).multiplyScalar(.5).toArray());q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return q};
for(const s of[-1,1]){tb([s*.12,.15,.10],[s*.12,.14,-.55],.072,.064,jn);tb([s*.12,.14,-.55],[s*.115,.13,-.98],.062,.054,jn);const f=new T.Group();f.position.set(s*.115,.14,-1.05);ME.add(f);add(f,rbx(.13,.12,.27,.05),sn,0,0,-.04);add(f,rbx(.14,.04,.29,.02),so,0,-.06,-.04);add(f,rbx(.135,.03,.07,.015),mat1('#2a3a5a'),0,.055,.02);MP[s>0?'fr':'fl']=f;
const hnd=new T.Group();hnd.position.set(s*.16,.25,-.42);ME.add(hnd);MP[s>0?'hr':'hl']=hnd;const pa=sph(.05,20,14);pa.scale(1,.75,1.25);add(hnd,pa,sk,-s*.015,.02,0);for(let i=0;i<4;i++){add(hnd,new T.CapsuleGeometry(.014,.04,6,10),sk,s*.02,.01,-.045+i*.025,0,0,s*1.2);add(hnd,sph(.015,10,8),sk,s*.045,-.02,-.045+i*.025)}add(hnd,new T.CapsuleGeometry(.016,.04,6,10),sk,-s*.02,.03,-.07,PI/2-.4,0,0);
const A=V(s*.17,.27,-.33),Bp=V(s*.26,.62,.30);tb(A.toArray(),Bp.toArray(),.05,.085,hd);add(ME,new T.TorusGeometry(.05,.016,10,22),hd,...A.toArray()).quaternion.setFromUnitVectors(V(0,0,1),Bp.clone().sub(A).normalize())}
// hoodie front and drawstrings, just visible when you look down
add(ME,new T.CapsuleGeometry(.2,.25,8,20),hd,0,.30,.36);for(const s of[-1,1]){const g=new T.CylinderGeometry(.007,.007,.3,6);add(ME,g,mat1('#f4f1ea'),s*.06,.48,.13,.5,0,0)}}
