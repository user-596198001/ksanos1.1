# Close view: a laced bundle, a circular connector and a ground stud (illustration)
import sys; sys.path.insert(0,'.')
from kit import *
q=float(sys.argv[1]); spp=int(sys.argv[2]); s=reset(int(1800*q),int(1125*q),spp,.05); P=pal(); random.seed(11); r=.062
mesh('sk',[(-20,-20,0),(20,-20,0),(20,20,0),(-20,20,0)],[(0,1,2,3)],P['green']); rivets([(-9+.55*i,1.9,0) for i in range(34)],.07,P['green'],1); 
for o in bpy.data.objects:
    if o.name.startswith(('Sphere','rv')): o.scale=(1,1,.42)
box((0,2.6,.35),(40,.06,.7),P['green'],.02); box((0,2.2,.03),(40,.8,.05),P['green'],.02)
def g(): return P['white'] if random.random()<.55 else random.choice([P['wh2'],P['white'],P['blue'],P['org']])
main=smooth([(-9,.7,.52),(-6,.55,.5),(-3.2,.15,.5),(-1.2,-.1,.5),(.2,-.1,.52)],50); R,T,N,D=bundle(main,[g() for _ in range(19)],r,.45,.3)
for i in range(11):
    x=-6.2+.52*i; k=min(range(len(main)),key=lambda j:abs(main[j].x-x)); 
    if x<-.7: 
        # knots face the camera
        lace(main[k],T[k],R*.985,P['cord'])
# fan into the connector
pk=packing(19); T2,N2=frames(main); 
cx=1.25
lathe((cx-.95,-.1,.52),(1,0,0),[(0,R*1.02),(.04,R+.1),(.35,R+.12),(.4,.5),(.72,.56),(.75,.62),(1.0,.62),(1.02,.58),(1.1,.58)],P['olive'])
for k in(-1,1): box((cx-.78,-.1+k*.36,.52),(.3,.14,.3),P['olive'],.04); lathe((cx-.78,-.1+k*.36,.67),(0,0,1),[(0,.07),(.07,.07),(.08,.06),(.08,0)],P['metal'],24)
lathe((cx+.15,-.1,.52),(1,0,0),[(0,.6),(.02,.7),(.95,.7),(1.0,.66),(1.0,.56),(.55,.56),(.55,0)],P['olive'],96)
for i in range(56): a=2*math.pi*i/56; box((cx+.62,-.1+.705*math.cos(a),.52+.705*math.sin(a)),(.72,.035,.035),P['olive'],.008,(a,0,0))
lathe((cx+.69,-.1,.52),(1,0,0),[(0,.55),(.03,.55),(.03,0)],mat('ins',(.25,.035,.03),.5),64)
for a,b in packing(19): lathe((cx+.7,-.1+a*.11,.52+b*.11),(1,0,0),[(0,.045),(.24,.045),(.29,.02),(.3,0)],P['gold'],20)
# ground stud: washer, two terminals, washer, lock washer, nut
gx,gy=2.0,-2.3; al=mat('al',(.8,.81,.83),.35,1,.1,120); lathe((gx,gy,0),(0,0,1),[(0,.62),(.012,.62),(.012,0)],al); lathe((gx,gy,.012),(0,0,1),[(0,.4),(.05,.4),(.05,0)],P['metal'])
def lug(ang,z,col,R0,wm):
    d=V((math.cos(ang),math.sin(ang),0)); n=40; vs=[]
    for rr in(.13,R0): vs+=[(gx+rr*math.cos(2*math.pi*i/n),gy+rr*math.sin(2*math.pi*i/n),z) for i in range(n)]
    o=mesh('lug',vs,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],P['metal']); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.04; box(tuple(V((gx,gy,z-.02))+d*(R0+.1)),(.34,.2,.04),P['metal'],.01,(0,0,ang)); c=V((gx,gy,z+.05))+d*(R0+.2); lathe(c,d,[(0,.09),(.02,.115),(.5,.115),(.54,.09)],col); w=smooth([c+d*.4,c+d*1.1+V((0,0,.03)),c+d*2.2+V((-.4,.5,.05)),V((-2.6,-.75,.2)),V((-3.7,-.02,.32)),V((-4.5,.32,.4))],30); tube(w,.075,wm)
lug(math.radians(168),.11,P['red'],.3,P['white']); lug(math.radians(197),.155,P['blue'],.28,P['white'])
lathe((gx,gy,.17),(0,0,1),[(0,.13),(0,.31),(.045,.31),(.045,.13)],P['cad']); lathe((gx,gy,.22),(0,0,1),[(0,.13),(0,.24),(.06,.24),(.06,.13)],P['metal']); lathe((gx,gy,.285),(0,0,1),[(0,.3),(.2,.3),(.23,.26),(.23,.13)],P['cad'],6); lathe((gx,gy,0),(0,0,1),[(0,.125)]+[(.02*i,.125 if i%2 else .112) for i in range(1,36)]+[(.72,.09),(.72,0)],P['cad'],32)
cam((4.6,-8.2,5.6),(-.3,-1.05,.2),52,s,5.6,(1.6,-.6,.6)); area((-5,-3,9),(0,0,0),4,1500,(1,.96,.88)); area((8,-3,5),(1,0,0),4,500,(.8,.9,1)); area((0,9,4),(0,0,0),6,300)
shoot('harness.png')
