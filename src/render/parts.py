# The five printed radar parts, straight from the STL files, on a print bed
import sys; sys.path.insert(0,'.')
from kit import *
import glob
q=float(sys.argv[1]); spp=int(sys.argv[2]); s=reset(int(1800*q),int(1125*q),spp,-.25)
pl=mat('pla',(.86,.30,.05),.42,0,0); t=pl.node_tree; b=t.nodes['Principled BSDF']; co=t.nodes.new('ShaderNodeTexCoord'); sx=t.nodes.new('ShaderNodeSeparateXYZ'); mt=t.nodes.new('ShaderNodeMath'); mt.operation='SINE'; mu=t.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=2*math.pi/.4
t.links.new(co.outputs['Object'],sx.inputs[0]); t.links.new(sx.outputs['Z'],mu.inputs[0]); t.links.new(mu.outputs[0],mt.inputs[0]); bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.22; bp.inputs['Distance'].default_value=.12; t.links.new(mt.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal'])
pos={'Base':(-62,22,0,0),'Lid':(52,42,0,0),'Riser':(48,-42,0,0),'Mount':(-52,-54,0,.0),'Washer':(-8,-66,0,0)}
for f in glob.glob('../../radar/*.stl'):
    k=next((k for k in pos if k in f),None)
    if not k: continue
    bpy.ops.wm.stl_import(filepath=f); o=bpy.context.object; o.data.materials.clear(); o.data.materials.append(pl); bb=[V(c) for c in o.bound_box]; mn=[min(v[i] for v in bb) for i in range(3)]; mx=[max(v[i] for v in bb) for i in range(3)]
    x,y,z,r=pos[k]; o.location=(x-(mn[0]+mx[0])/2,y-(mn[1]+mx[1])/2,-mn[2]); print(k,mn,mx)
bed=mat('bed',(.035,.038,.045),.55,0,.25,3); mesh('bed',[(-900,-900,0),(900,-900,0),(900,900,0),(-900,900,0)],[(0,1,2,3)],bed)
gl=mat('gl',(.16,.17,.19),.6)
for i in range(-11,12): box((i*20,0,.02),(.35,440,.03),gl,0); box((0,i*20,.021),(440,.35,.03),gl,0)
cam((70,-300,235),(-6,-2,12),51,s,16,(0,-20,10)); area((-220,-60,300),(0,0,0),140,3.2e6,(1,.95,.88)); area((260,160,160),(0,0,10),180,1.1e6,(.75,.86,1)); shoot('parts.png')
