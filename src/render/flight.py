# Blender scene (pip install bpy). Run from this folder. Text uses B612 Bold as b612b.ttf (github.com/polarsys/b612)
# The portfolio opening: a cabin sidewall that lifts away to show the wiring behind it. python3 flight.py out scale spp first last step
import sys; sys.path.insert(0,'.')
out,QQ,SPP,a0,a1,st=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6]); sys.argv=['x']
src=open('hero.py').read(); src=src[:src.index("area((-7,-16,12)")]
def cut(a,b):
    global src; i=src.index(a); j=src.index(b,i); src=src[:i]+src[j:]
cut("ph=top+1-edge","def ends("); src=src.replace("cam((0,-D-1,0)","0 and cam((0,-D-1,0)").replace("edge=(-.55 if not mob else 1.05)","edge=5.2").replace("range(14)","range(26)").replace("range(16)","range(30)").replace("(-1.02,-2.35,-3.7)","(4.35,.45,-1.02,-2.35,-3.7)")
exec(src)
from mathutils import Euler
N=64; s.render.resolution_x=int(1440*QQ); s.render.resolution_y=int(810*QQ); s.cycles.samples=SPP; s.cycles.adaptive_threshold=.05; s.cycles.max_bounces=5; s.render.use_persistent_data=True; s.world.node_tree.nodes['Background'].inputs[1].default_value=.06
f=bpy.data.fonts.load('b612b.ttf'); ink=mat('ink',(.012,.014,.01),.5)
for n,(x,z) in enumerate(brk):
    c=bpy.data.curves.new('lb','FONT'); c.body=['M.A.J.I.N CB','ESP32 radar','Wiring harness','Headset tester'][(n+2)%4]; c.font=f; c.size=.215; c.align_x='CENTER'; c.align_y='CENTER'; o=bpy.data.objects.new('lb',c); o.location=(x+1.36,yb-R-.05-.256,z); o.rotation_euler=(math.pi/2,0,0); c.materials.append(ink); bpy.context.collection.objects.link(o)
def sup(cx,cz,a,b,k=64,e=2.7): return [(cx+a*abs(math.cos(t))**(2/e)*(1 if math.cos(t)>=0 else -1),cz+b*abs(math.sin(t))**(2/e)*(1 if math.sin(t)>=0 else -1)) for t in [2*math.pi*(i+.5)/k for i in range(k)]]
def loft(L,m,sm=True):
    k=len(L[0]); vs=[p for r in L for p in r]; fs=[(j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i) for j in range(len(L)-1) for i in range(k)]; return mesh('loft',vs,fs,m,sm)
sky=bpy.data.materials.new('sky'); sky.use_nodes=True; t=sky.node_tree; t.nodes.clear(); ou=t.nodes.new('ShaderNodeOutputMaterial'); em=t.nodes.new('ShaderNodeEmission'); co=t.nodes.new('ShaderNodeTexCoord'); sx=t.nodes.new('ShaderNodeSeparateXYZ'); rp=t.nodes.new('ShaderNodeValToRGB'); mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.9; mr.inputs[2].default_value=3.7
r0=rp.color_ramp; r0.elements[0].color=(.10,.13,.24,1); r0.elements[1].color=(.10,.22,.55,1); e=r0.elements.new(.30); e.color=(.95,.42,.16,1); e=r0.elements.new(.42); e.color=(1,.70,.42,1); e=r0.elements.new(.66); e.color=(.40,.52,.75,1)
t.links.new(co.outputs['Object'],sx.inputs[0]); t.links.new(sx.outputs['Z'],mr.inputs[0]); t.links.new(mr.outputs[0],rp.inputs[0]); t.links.new(rp.outputs[0],em.inputs[0]); em.inputs[1].default_value=2.6; t.links.new(em.outputs[0],ou.inputs[0])
lin=mat('lining',(.66,.645,.605),.62,0,.10,130,.03); trim=mat('trim',(.74,.73,.70),.45); dado=mat('dado',(.20,.215,.235),.85,0,.4,240); alu=mat('alu2',(.8,.81,.82),.3,1); seat=mat('seat',(.045,.055,.075),.8,0,.35,300)
WZ=2.3; YL=-1.75; groups=[]
for k in range(5):
    x0=-7.65+3.85*k; cx=x0+1.93; before=set(bpy.data.objects)
    w=sup(cx,WZ,.92,1.32); mesh('win',[(x,-.05,z) for x,z in w]+[(cx,-.05,WZ)],[(i,(i+1)%64,64) for i in range(64)],sky); loft([[(x,-.02,z) for x,z in sup(cx,WZ,1.12,1.52)],[(x,-.16,z) for x,z in sup(cx,WZ,1.10,1.50)],[(x,-.16,z) for x,z in sup(cx,WZ,.92,1.32)],[(x,-.03,z) for x,z in sup(cx,WZ,.90,1.30)]],alu,False)
    before=set(bpy.data.objects); g=.018; xa,xb_=x0+.0+g,x0+3.85-g; H=sup(cx,WZ,1.18,1.62); ob=[]
    for x,z in H:
        dx,dz=x-cx,z-WZ; u=min(((xb_-cx) if dx>0 else (cx-xa))/max(abs(dx),1e-6),((5.6-WZ) if dz>0 else (WZ+2.55))/max(abs(dz),1e-6)); ob.append((cx+dx*u,YL,WZ+dz*u))
    # corners so the panel is a true rectangle
    out_=[]; 
    for i,p in enumerate(ob):
        p=list(p); q_=ob[(i+1)%64]; pr=ob[i-1]; out_.append(tuple(p))
    for (sx_,sz_,X,Z) in ((1,1,xb_,5.6),(-1,1,xa,5.6),(-1,-1,xa,-2.55),(1,-1,xb_,-2.55)):
        i=min(range(64),key=lambda i:abs(out_[i][0]-X)+abs(out_[i][2]-Z)); out_[i]=(X,YL,Z)
    pl=loft([out_,[(x,YL,z) for x,z in H]],lin,False); m=pl.modifiers.new('s','SOLIDIFY'); m.thickness=.07; m.offset=-1
    loft([[(x,YL-.0,z) for x,z in sup(cx,WZ,1.24,1.68)],[(x,YL-.05,z) for x,z in sup(cx,WZ,1.21,1.65)],[(x,YL-.055,z) for x,z in sup(cx,WZ,1.16,1.60)],[(x,YL+.10,z) for x,z in sup(cx,WZ,1.08,1.52)],[(x,YL+.75,z) for x,z in sup(cx,WZ,1.0,1.42)],[(x,YL+1.35,z) for x,z in sup(cx,WZ,.96,1.37)]],trim)
    sh=.62 if k in(0,3) else .14; loft([[(x,YL+.62,max(z,WZ+1.42-2.84*sh)) for x,z in sup(cx,WZ,1.0,1.42)],[(cx,YL+.62,WZ+1.2)]*1+[(cx,YL+.62,WZ+1.2)]*63],trim,False)
    box((cx,YL+.02,-3.95),(3.85-2*g,.12,2.72),dado,.05); box((cx,YL-.03,-2.62),(3.85-2*g,.10,.10),alu,.02)
    for i in range(9): box((cx-1.2+.3*i,YL-.045,-4.75),(.2,.02,.05),P['blk2'],.004)
    groups.append((abs(cx-2),[o for o in bpy.data.objects if o not in before]))
base=[(d,[(o,o.location.copy()) for o in g]) for d,g in groups]
# the seat in front, out of focus
sb=box((-4.9,-6.2,-2.6),(2.3,1.0,6.4),seat,.42,(math.radians(-7),0,0)); hr_=box((-4.9,-6.35,1.05),(1.7,.75,1.3),seat,.3,(math.radians(-7),0,0))
key=area((-3,-11,8.5),(1,-1,0),5,900,(1,.86,.68)); fill=area((8,-12,2),(1,0,0),7,170,(.75,.85,1)); lamp=area((1.2,-4.6,.6),(2.1,-.4,-2.7),.7,0,(1,.95,.86)); lamp2=area((6.5,-4,-1),(2,-.4,-2.4),1.6,0,(.8,.9,1))
C=cam((0,-13,1.2),(0,0,0),38,s,2.8,(0,-1.7,1))
def ss(a,b,x): x=max(0,min(1,(x-a)/(b-a))); return x*x*x*(x*(x*6-15)+10)
mix=lambda a,b,k:V(a)*(1-k)+V(b)*k
for i in range(a0,a1,st):
    t=i/(N-1); k1=ss(0,.62,t); k2=ss(.48,1,t)
    p=mix(mix((.2,-13.2,1.15),(1.4,-10.4,-.35),k1),(4.15,-5.0,-1.75),k2); tg=mix(mix((.55,0,1.15),(1.85,0,-1.45),k1),(2.08,-.8,-2.98),k2)
    C.location=p; C.rotation_euler=(tg-p).to_track_quat('-Z','Y').to_euler(); C.data.lens=38+8*k2; C.data.dof.focus_distance=(p-mix((.5,YL,1),(2.2,-1.0,-3.0),max(k2,ss(.2,.5,t)))).length; C.data.dof.aperture_fstop=1.4+1.6*k2
    for d,g in base:
        u=ss(.14+.028*d,.58+.028*d,t); pull=ss(.10+.028*d,.24+.028*d,t)
        for o,l in g: o.location=l+V((0,-.42*pull,9.2*u))
    lamp.data.energy=470*ss(.26,.56,t); lamp2.data.energy=90*ss(.3,.6,t); key.data.energy=640-560*ss(.2,.6,t); fill.data.energy=120-85*ss(.2,.6,t)
    for o in(sb,hr_): o.location.x=-4.9-5*ss(.05,.5,t)
    shoot(f'{out}/f{i:03d}.png'); print('frame',i,flush=True)
