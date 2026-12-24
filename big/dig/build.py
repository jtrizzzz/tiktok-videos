import json
p=json.load(open('parts.json'));post=p['post']
fx="""const FX={tDiffuse:{value:null},b:{value:0},h:{value:0},t:{value:0},fl:{value:0},fc:{value:V(1,1,1)}};
const Fx=new FullScreenQuad(new T.ShaderMaterial({uniforms:FX,vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D tDiffuse;uniform float b,h,t,fl;uniform vec3 fc;'+noiseGLSL+'void main(){vec2 q=u;if(h>0.){q+=h*vec2(n2(vec2(u.x*14.,u.y*22.-t*3.))-.5,n2(vec2(u.x*16.+9.,u.y*20.-t*3.4))-.5)*2.;}vec3 s=vec3(0.);float w=0.;vec2 d=(q-vec2(.5,.52));float j=h2(gl_FragCoord.xy)*.9;int N=b>.01?16:1;for(int i=0;i<16;i++){if(i>=N)break;float k=(float(i)+j*step(.01,b))/16.;float a=1.-k*b*.42*smoothstep(.02,.55,length(d));float ww=1.-k*.5;s+=texture2D(tDiffuse,vec2(.5,.52)+d*a).rgb*ww;w+=ww;}s/=w;gl_FragColor=vec4(mix(s,fc,fl),1.);}'}));
class FxP extends Pass{render(r,w,rd){FX.tDiffuse.value=rd.texture;r.setRenderTarget(w);Fx.render(r)}}
"""
post=post.replace("comp.addPass(new OutputPass());","comp.addPass(new FxP());comp.addPass(new OutputPass());").replace("const dof=new Dof()",fx+"const dof=new Dof()")
h=p['head']+"const md=(a,n)=>((a%n)+n)%n;\n"+p['hlp']+p['noise']+p['blob']+"\nimport_mv\n"+open('world.js').read()+p['sky']+p['envO']+post+open('motion.js').read()+"</script>\n"
h=h.replace("import_mv\n","").replace("{mergeGeometries as MG,mergeVertices as MV}","{mergeGeometries as MG,mergeVertices as MV}")
assert 'MV' in h.split('\n')[4]+h.split('\n')[5]+h[:2500]
open('film.html','w').write(h)
