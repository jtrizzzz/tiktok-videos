"""linear render to picture: haze by distance, then Blender's own AgX film look"""
import numpy as np,OpenEXR,os,bpy,PyOpenColorIO as ocio,glob,warnings
c=os.path.join(bpy.utils.resource_path('LOCAL'),'datafiles','colormanagement','config.ocio')
if not os.path.exists(c):c=[os.path.join(r,'config.ocio') for r,_,f in os.walk(os.path.dirname(os.path.realpath(bpy.__file__))+'/..') if 'config.ocio' in f][0]
CF=ocio.Config.CreateFromFile(c)
def proc(look='AgX - Medium High Contrast'):
    t=ocio.DisplayViewTransform();t.setSrc('Linear Rec.709');t.setDisplay('sRGB');t.setView('AgX');v=ocio.LegacyViewingPipeline();v.setDisplayViewTransform(t);v.setLooksOverrideEnabled(True);v.setLooksOverride(look);return v.getProcessor(CF,CF.getCurrentContext()).getDefaultCPUProcessor()
P_=proc()
def load(p):
    with OpenEXR.File(p) as f:
        ch=f.parts[0].channels if len(f.parts)==1 else {k:v for q in f.parts for k,v in q.channels.items()};g={}
        for k,v in ch.items():
            for w in('Combined','Depth','Vector'):
                if w in k:g[w]=v.pixels;g[k]=v.pixels
    def pick(w,n):
        if w in g and g[w].ndim==3:return g[w][...,:n]
        return None
    return {k:v for k,v in g.items()}
def view(x):
    a=np.ascontiguousarray(np.maximum(x,0),np.float32).copy();P_.applyRGB(a);return np.clip(a,0,1)
if __name__=='__main__':
    import sys
    for p in sys.argv[1:]:print({k:(v.shape,v.dtype,float(np.nanmin(v)),float(np.nanmax(v))) for k,v in load(p).items()})
