// ===== WAY TOO BIG: THE SLIDE. Every place is built along -z from its own start, in metres, then slid past the camera
const meta=await(await fetch('plan/meta.json')).json(),ZS=meta.zones,Z=Object.fromEntries(ZS.map(z=>[z.name,z]));
const G={};for(const n of['yard','roofs','town','forest','canyon','ocean','coast','dunes','home'])S.add(G[n]=new T.Group());
await document.fonts.load('bold 40px Poppins').catch(()=>0);
// the path: s, side offset x and height h per frame. fS(P) gives the fractional frame where the ride reaches path distance P
const SS=meta.s,NF=meta.frames;const fS=P=>{if(P<=SS[0])return 0;if(P>=SS[NF])return NF;let a=0,b=NF;while(b-a>1){const m=(a+b)>>1;if(SS[m]<=P)a=m;else b=m}while(a<NF&&SS[a+1]<=SS[a]+1e-9&&SS[a+1]<=P)a++;const d=SS[a+1]-SS[a];return a+(d>1e-9?(P-SS[a])/d:0)};
const atF=(A,f)=>{const i=Math.min(NF,Math.max(0,Math.floor(f))),j=Math.min(NF,i+1),u=f-Math.floor(f);return A[i]+(A[j]-A[i])*u};
const XP=P=>atF(meta.x,fS(P)),HP=P=>atF(meta.h,fS(P));
const zs=n=>Z[n].s0;
