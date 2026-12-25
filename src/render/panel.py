# Landing gear control panel, three greens (illustration for M.A.J.I.N CB)
import sys; sys.path.insert(0,'.')
from kit import *
QQ,SPP=float(sys.argv[1]),int(sys.argv[2]); s=reset(int(1800*QQ),int(1125*QQ),SPP,.05); P=pal(); s.world.node_tree.nodes['Background'].inputs[1].default_value=.10
pn=mat('pan',(.055,.06,.066),.55,0,.3,320); lab=mat('lab',(.82,.82,.78),.5); rim=mat('rim',(.35,.36,.37),.35,1); f=bpy.data.fonts.load('b612b.ttf')
box((0,0,-.3),(9,5.6,.5),mat('sub',(.02,.022,.025),.7),.1); box((0,0,0),(8.4,5.0,.16),pn,.09)
def tx(t,x,y,z=.081,sz=.27,m=lab):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.font=f; c.size=sz; c.align_x='CENTER'; c.align_y='CENTER'; o=bpy.data.objects.new('t',c); o.location=(x,y,z); c.materials.append(m); bpy.context.collection.objects.link(o)
def lamp(x,y,col,on,t):
    lathe((x,y,.08),(0,0,1),[(0,.40),(.10,.40),(.13,.36),(.13,.30),(.05,.30)],rim); m=bpy.data.materials.new('l'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*[c*(.9 if on else .12) for c in col],1); b.inputs['Roughness'].default_value=.18; b.inputs['Coat Weight'].default_value=1
    if on: b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=5.5
    o=ball((x,y,.10),.30,m,(1,1,.55)); tx(t,x,y-.62)
    if on:
        l=bpy.data.lights.new('p','POINT'); l.energy=10; l.color=col; l.shadow_soft_size=.25; q=bpy.data.objects.new('p',l); q.location=(x,y,.7); bpy.context.collection.objects.link(q)
g=(.04,1,.22)
lamp(-.7,1.25,g,1,'NOSE'); lamp(-1.75,-.15,g,1,'LEFT'); lamp(.35,-.15,g,1,'RIGHT'); lamp(-2.9,-1.55,(.1,.3,1),0,'UP'); lamp(-.7,-1.55,(1,.65,.05),0,'TRANSIT'); lamp(.75,-1.55,(1,.05,.03),0,'UNSAFE')
tx('LANDING GEAR',-.7,2.12,sz=.3); tx('UP',2.55,1.95); tx('DOWN',2.55,-2.0)
box((2.55,0,.085),(.62,3.1,.03),mat('slot',(.004,.004,.005),.8),.01)
for x in(2.10,3.0): box((x,0,.12),(.14,3.4,.12),rim,.03)
ar=V((0,-.42,.9)).normalized(); b0=V((2.55,-.95,.05)); lathe(b0,ar,[(0,.13),(1.35,.10),(1.36,0)],P['metal'],32)
c=b0+ar*1.55; lathe(c-V((.24,0,0)),(1,0,0),[(0,.0),(0,.34),(.02,.42),(.07,.47),(.14,.49),(.34,.49),(.41,.47),(.46,.42),(.48,.34),(.48,0)],mat('tyre',(.03,.03,.032),.75,0,.2,200),64)
for k in(-1,1): lathe(c+V((k*.235,0,0)),(k,0,0),[(0,.26),(.03,.26),(.035,.10),(.05,.10),(.05,0)],mat('hub',(.78,.78,.76),.4),48)
for x in(-3.8,3.85):
    for y in(-2.15,2.15): lathe((x,y,.08),(0,0,1),[(0,.13),(.04,.13),(.06,.1),(.06,0)],P['metal'],32); box((x,y,.142),(.19,.03,.008),P['blk2'],0,(0,0,x+y))
cam((-3.6,-8.4,6.6),(.05,-.2,.1),50,s,3.2,(-.6,.0,.2)); area((-5,3,6),(0,0,0),2.2,300,(1,.86,.66)); area((6,3,4),(1,0,0),3,90,(.7,.82,1)); shoot('panel.png')
