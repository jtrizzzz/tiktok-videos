import json
p=json.load(open('../dig/parts.json'));post=p['post']
fx="""const FX={tDiffuse:{value:null},b:{value:0},h:{value:0},t:{value:0},fl:{value:0},fc:{value:V(1,1,1)},dep:{value:null}};
const Fx=new FullScreenQuad(new T.ShaderMaterial({uniforms:FX,vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D tDiffuse,dep;uniform float b,h,t,fl;float ZZ(vec2 p){float z=texture2D(dep,p).x;return .06*3200./(3200.-z*(3200.-.06));}uniform vec3 fc;'+noiseGLSL+'void main(){vec2 q=u;if(h>0.){q+=h*vec2(n2(vec2(u.x*14.,u.y*22.-t*3.))-.5,n2(vec2(u.x*16.+9.,u.y*20.-t*3.4))-.5)*2.;}vec3 s=vec3(0.);float w=0.;vec2 d=(q-vec2(.5,.52));float j=h2(gl_FragCoord.xy)*.9;float zc=ZZ(q);int N=b>.01&&zc>1.5?16:1;for(int i=0;i<16;i++){if(i>=N)break;float k=(float(i)+j*step(.01,b))/16.;float a=1.-k*b*.42*smoothstep(.02,.55,length(d));vec2 pp=vec2(.5,.52)+d*a;float ww=(1.-k*.5)*(i==0||ZZ(pp)>1.5?1.:0.);s+=texture2D(tDiffuse,pp).rgb*ww;w+=ww;}s/=w;gl_FragColor=vec4(mix(s,fc,fl),1.);}'}));
class FxP extends Pass{render(r,w,rd){FX.tDiffuse.value=rd.texture;FX.dep.value=ao.beautyRenderTarget.depthTexture;r.setRenderTarget(w);Fx.render(r)}}
"""
post=post.replace("comp.addPass(new OutputPass());","comp.addPass(new FxP());comp.addPass(new OutputPass());").replace("const dof=new Dof()",fx+"const dof=new Dof()")
h=p['head']+"const md=(a,n)=>((a%n)+n)%n;\n"+p['hlp']+p['noise']+p['blob']+"\nimport_mv\n"+"const pm0=new T.PMREMGenerator(ren),roomEnv=pm0.fromScene(new RoomEnvironment(),.03).texture;\n"+open('world.js').read()+p['sky']+p['envO'].replace("const roomEnv=pm.fromScene(new RoomEnvironment(),.03).texture;",'')+post+open('motion.js').read()+"</script>\n"
# sky: colored glow round the sun or moon, a disc, and cloud color
sky0=h
h=h.replace("k:{value:1},tm:{value:0}}","k:{value:1},tm:{value:0},gc:{value:new T.Color(1,.85,.6)},cc:{value:new T.Color(1,1,1)},ds:{value:V(3,.12,0)}}",1)
h=h.replace("uniform vec3 t,h,s;uniform float k,tm;","uniform vec3 t,h,s,gc,cc,ds;uniform float k,tm;",1)
h=h.replace("smoothstep(.45,.75,sh)*.7),f*.92)","smoothstep(.45,.75,sh)*.7)*cc,f*.92)",1)
h=h.replace("c+=vec3(1.,.85,.6)*(pow(g,350.)*3.+pow(g,14.)*.12);","float ms=smoothstep(.99955,.99968,g)*ds.z;c=mix(c,vec3(1.0,1.04,1.15)*(.66+.4*n2(d.xy*260.)),ms);c+=gc*(pow(g,350.)*ds.x*(1.-ms)+pow(g,9.)*ds.y+pow(g,2.5)*ds.y*.45*(1.-smoothstep(0.,.55,d.y)));",1)
assert h!=sky0 and 'ds.z' in h and '*cc,f' in h and 'gc,cc,ds' in h
h=h.replace("import_mv\n","").replace("{mergeGeometries as MG,mergeVertices as MV}","{mergeGeometries as MG,mergeVertices as MV}")
assert 'MV' in h.split('\n')[4]+h.split('\n')[5]+h[:2500]
open('film.html','w').write(h)
