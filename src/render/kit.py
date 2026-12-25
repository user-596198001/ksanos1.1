import bpy, math, random, sys
from mathutils import Vector as V, noise
def reset(w,h,spp,exposure=0):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.adaptive_threshold=.03
    s.render.resolution_x=w; s.render.resolution_y=h; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=exposure; s.render.image_settings.file_format='PNG'
    wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,1,1); wd.node_tree.nodes['Background'].inputs[1].default_value=.35; return s
M={}
def mat(n,col,rough=.45,metal=0,bump=0,scale=40,var=0,coat=0,trans=0):
    if n in M:
        try: M[n].name; return M[n]
        except ReferenceError: pass
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Transmission Weight'].default_value=trans
    if bump or var:
        co=t.nodes.new('ShaderNodeTexCoord'); nz=t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=scale; nz.inputs['Detail'].default_value=6; t.links.new(co.outputs['Object'],nz.inputs['Vector'])
        if bump: bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02; t.links.new(nz.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal'])
        if var:
            n2=t.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=1.1; n2.inputs['Detail'].default_value=8; t.links.new(co.outputs['Object'],n2.inputs['Vector']); r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72; r.color_ramp.elements[0].color=(*[c*(1-var) for c in col],1); r.color_ramp.elements[1].color=(*[min(1,c*(1+var*.6)) for c in col],1); t.links.new(n2.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],b.inputs['Base Color'])
    M[n]=m; return m
def mesh(n,vs,fs,m,smooth=False,bevel=0):
    me=bpy.data.meshes.new(n); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new(n,me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    if smooth: me.shade_smooth()
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=3; b.limit_method='ANGLE'
    return o
def box(c,s,m,bevel=.015,rot=None):
    x,y,z=[a/2 for a in s]; vs=[(i,j,k) for i in(-x,x) for j in(-y,y) for k in(-z,z)]; o=mesh('box',vs,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,bevel=bevel); o.location=c
    if rot: o.rotation_euler=rot
    return o
def lathe(p,axis,prof,m,seg=64):   # prof: (along, radius)
    a=V(axis).normalized(); u=a.orthogonal().normalized(); w=a.cross(u); vs=[]; fs=[]
    for l,r in prof:
        for i in range(seg): t=2*math.pi*i/seg; vs.append(tuple(V(p)+a*l+(u*math.cos(t)+w*math.sin(t))*max(r,1e-4)))
    for j in range(len(prof)-1):
        for i in range(seg): k=(i+1)%seg; fs.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    o=mesh('lathe',vs,fs,m,True); e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=.6; return o
def tube(pts,r,m,cyc=False,res=5):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res; c.resolution_u=2; s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=cyc
    for q,p in zip(s.points,pts): q.co=(*p,1)
    s.use_smooth=True; c.use_fill_caps=True; o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def smooth(pts,n=24):  # catmull-rom
    P=[V(p) for p in pts]; P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; out=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(n): t=k/n; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out+[P[-2]]
def frames(path):
    T=[(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized() for i in range(len(path))]; n=T[0].orthogonal().normalized(); N=[]
    for t in T: n=(n-t*n.dot(t)).normalized(); N.append(n)
    return T,N
def packing(n):
    if n==1: return [(0,0)]
    if n<=4: R=1/math.sin(math.pi/n); return [(R*math.cos(2*math.pi*i/n),R*math.sin(2*math.pi*i/n)) for i in range(n)]
    o=[(0,0)]; k=1
    while len(o)<n: o+=[(2*k*math.cos(2*math.pi*i/(6*k)+k*.3),2*k*math.sin(2*math.pi*i/(6*k)+k*.3)) for i in range(6*k)]; k+=1
    return o[:n]
def bundle(path,mats,r,twist=.5,loose=0,seed=1):  # wires laid along path with a slow twist; returns bundle radius
    T,N=frames(path); pk=packing(len(mats)); L=0; D=[0]
    for i in range(1,len(path)): L+=(path[i]-path[i-1]).length; D.append(L)
    for w,(a,b) in enumerate(pk):
        pts=[]
        for i,p in enumerate(path):
            t=D[i]*twist; x=a*math.cos(t)-b*math.sin(t); y=a*math.sin(t)+b*math.cos(t); j=loose*noise.noise(V((D[i]*.9,w*3.1,seed)))
            B=T[i].cross(N[i]); pts.append(p+(N[i]*(x+j)+B*(y+j*.7))*r*1.01)
        tube(pts,r,mats[w])
    return r*(1+max(math.hypot(a,b) for a,b in pk)),T,N,D
def lace(p,t,R,m,cord=.022,seed=0):   # clove hitch and square knot
    t=t.normalized(); u=t.orthogonal().normalized()
    fw=V((0,-1,0)); u=(fw-t*fw.dot(t)).normalized(); w=t.cross(u)
    for s in(-1,1): tube([p+t*s*cord*1.05+(u*math.cos(a)+w*math.sin(a))*(R+cord*.55) for a in [2*math.pi*i/40 for i in range(40)]],cord,m,True,3)
    q=p+(u*math.cos(.5)+w*math.sin(.5))*(R+cord*1.8); n=(q-p).normalized(); tube([q-t*cord*2.2,q+n*cord*.8,q+t*cord*2.2],cord*1.1,m,res=3)
    for s in(-1,1): tube([q+t*cord*s*1.2,q+t*cord*s*2.6+n*cord*1.4+w*cord*3,q+t*cord*s*3.4+n*cord*1.2+w*cord*5.5],cord*.85,m,res=3)
def ball(p,r,m,sx=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=10,radius=r,location=p); o=bpy.context.object; o.scale=sx; o.data.materials.append(m); o.data.shade_smooth(); return o
def rivets(ps,r,m,flat=.42,axis='y'):
    base=None
    for p in ps:
        if base is None: base=ball(p,r,m,(1,flat,1) if axis=='y' else (flat,1,1))
        else: o=bpy.data.objects.new('rv',base.data); o.location=p; o.scale=base.scale; bpy.context.collection.objects.link(o)
def area(loc,to,size,power,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=col; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); return o
def cam(loc,to,lens,s,fstop=0,focus=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); s.camera=o
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=(V(focus)-V(loc)).length
    return o
def shoot(f):
    bpy.context.scene.render.filepath=f; bpy.ops.render.render(write_still=True)
def pal():
    return dict(green=mat('green',(.30,.345,.075),.5,0,.12,60,.14),panel=mat('panel',(.345,.39,.095),.46,0,.08,90,.07),dk=mat('dk',(.17,.2,.05),.6),white=mat('white',(.80,.79,.74),.32,coat=.3),wh2=mat('wh2',(.70,.69,.63),.34,coat=.3),blue=mat('blue',(.05,.12,.42),.35),org=mat('org',(.85,.25,.03),.35),cord=mat('cord',(.80,.72,.5),.8,0,.3,200),sleeve=mat('sleeve',(.86,.86,.82),.42),metal=mat('metal',(.75,.76,.77),.28,1),cad=mat('cad',(.62,.52,.28),.35,1),olive=mat('olive',(.09,.10,.05),.45,.5),gold=mat('gold',(.95,.66,.25),.2,1),black=mat('black',(.012,.012,.014),.5),red=mat('red',(.5,.02,.02),.35),cu=mat('cu',(.85,.45,.28),.3,1),blk2=mat('blk2',(.03,.032,.03),.65))
