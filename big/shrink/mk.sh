#!/usr/bin/env bash
# assemble world.js from kit helpers + places.js, then build film.html
cd "$(dirname "$0")"; python3 - <<'P'
k=open('../kit/world.js').read().split('\n')
take=list(range(0,20))+[25,26,29,30,31,32,33,34,35,36,37]+list(range(39,46))+[63]
out='\n'.join(k[i] for i in take)+"\nconst wh=white,win=glass,cn=conc;const _mc={},mat1=c=>_mc[c]??=mat({color:c,roughness:.55});const O_=new T.Object3D();\n"+open('places.js').read()
out=out.replace('(.50+.75*rH)*(.72+.42*r2)','(${(o.lo??.50).toFixed(3)}+${(o.hi??.75).toFixed(3)}*rH)*(${(o.lo2??.72).toFixed(3)}+${(o.hi2??.42).toFixed(3)}*r2)').replace('float hh=rH*.16/sc*.35','float hh=rH*${(o.bump??.16).toFixed(3)}/sc*.35')
assert 'o.bump' in out and 'o.lo2' in out
open('world.js','w').write(out)
P
python3 build.py
