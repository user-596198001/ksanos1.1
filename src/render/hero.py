import sys; sys.path.insert(0,'.')
from kit import *
mob='m' in sys.argv; q=float(next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].replace('.','').isdigit()),'1')); spp=int(next((a[1:] for a in sys.argv if a[0]=='n'),'96'))
W,H=(1080,1860) if mob else (2560,1440); s=reset(int(W*q),int(H*q),spp,.02); P=pal(); random.seed(4)
vw=16 if not mob else 5.8; vh=vw*H/W; D=30; cam((0,-D-1,0),(0,0,0),36*(D)/vw*1.0 if not mob else 36*D/vh,s)
bot=-vh/2; top=vh/2; edge=(-.55 if not mob else 1.05); xl,xr=-vw/2-1.5,vw/2+1.5
mesh('skin',[(xl,0,bot-1),(xr,0,bot-1),(xr,0,top+1),(xl,0,top+1)],[(0,1,2,3)],P['green'])
fx=[-7.65,-3.8,.05,3.9,7.75] if not mob else [-2.55,2.7]; dep=1.25
bz=-1.55
def web(x):   # frame web with a flanged lightening hole for the bundle, and a cap facing us
    n=48; hy=-.62; hz=bz; hr=.42 if not mob else .3; vs=[];fs=[]; z0,z1=bot-1,edge+.6; ring=[(x,hy+hr*math.cos(2*math.pi*i/n),hz+hr*math.sin(2*math.pi*i/n)) for i in range(n)]
    def out(i):
        a=2*math.pi*i/n; c,sn=math.cos(a),math.sin(a); k=min((dep-.62)/max(1e-6,-c) if c<0 else .62/max(1e-6,c), (z1-hz)/sn if sn>1e-6 else (z0-hz)/sn if sn<-1e-6 else 1e9); return (x,hy+c*k,hz+sn*k)
    vs=ring+[out(i) for i in range(n)]; fs=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]; o=mesh('web',vs,fs,P['green']); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.05
    tube(ring,.05,P['green'],True,4); box((x+.24,-dep,(z0+z1)/2),(.52,.05,z1-z0),P['green'],.02); box((x+.2,-.03,(z0+z1)/2),(.45,.05,z1-z0),P['green'],.02)
    rivets([(x+.24,-dep-.03,z) for z in [bot+.22+.42*i for i in range(14)] if z<edge+.2],.05,P['green']); rivets([(x+.24,-.06,z) for z in [bot+.1+.36*i for i in range(16)] if z<edge+.2],.045,P['green'])
for x in fx: web(x)
for z in ((-1.02,-2.35,-3.7) if not mob else (.5,-.9,-2.3,-3.7)):   # stringers on the skin
    box(((xl+xr)/2,-.05,z),(xr-xl,.06,.34),P['green'],.02); box(((xl+xr)/2,-.17,z+.15),(xr-xl,.26,.05),P['green'],.02); rivets([(xl+.3*i,-.09,z-.06) for i in range(int((xr-xl)/.3))],.038,P['green'])
# access panel, closed, quarter-turn fasteners
ph=top+1-edge; pan=box((0,-dep-.16,edge+ph/2),(xr-xl,.06,ph),P['panel'],.03)
box((0,-dep-.09,edge+.13),(xr-xl,.1,.26),P['green'],.02)
fz=edge+.3; step=1.28 if not mob else 1.16
for i in range(20):
    x=-vw/2+step*.5+step*i
    if x>vw/2: break
    lathe((x,-dep-.19,fz),(0,-1,0),[(0,.13),(.025,.125),(.03,.11),(.03,0)],P['metal'],40); box((x,-dep-.222,fz),(.17,.008,.03),P['blk2'],0,(0,random.uniform(-.4,.4)+.7,0))
def ends(kind,x,z,y):
    if kind=='circ':
        lathe((x,y,z),(1,0,0),[(0,.12),(.02,.17),(.28,.17),(.3,.2),(.36,.2),(.37,.17),(.42,.17),(.43,.235),(.72,.235),(.74,.21),(.9,.21),(.9,.185),(.78,.185),(.78,0)],P['olive'])
        for i in range(30): a=2*math.pi*i/30; box((x+.575,y+.237*math.cos(a),z+.237*math.sin(a)),(.27,.02,.02),P['olive'],0,(a,0,0))
    if kind=='dsub':
        box((x+.22,y,z),(.44,.3,.62),P['blk2'],.05); box((x+.47,y,z),(.05,.34,1.0),P['cad'],.02); box((x+.58,y,z),(.18,.2,.6),P['cad'],.05)
        for k in(-1,1): lathe((x+.38,y,z+k*.41),(1,0,0),[(0,0),(0,.07),(.1,.07),(.1,.05),(.3,.05),(.3,0)],P['metal'],6 if k else 6)
    if kind=='plug':
        lathe((x,y,z),(1,0,0),[(0,.1),(.03,.13),(.1,.135),(.55,.17),(.58,.17),(.58,0)],P['blk2']); lathe((x+.58,y,z),(1,0,0),[(0,.12),(.05,.12),(.05,.075),(.3,.075)],P['gold']); lathe((x+.88,y,z),(1,0,0),[(0,.066),(.03,.066)],P['black']); lathe((x+.91,y,z),(1,0,0),[(0,.075),(.08,.075)],P['gold']); lathe((x+.99,y,z),(1,0,0),[(0,.066),(.03,.066)],P['black']); lathe((x+1.02,y,z),(1,0,0),[(0,.075),(.06,.075),(.09,.05),(.14,.06),(.2,.03),(.22,0)],P['gold'])
wm=lambda n:[P['white'] if random.random()<.6 else P['wh2'] if random.random()<.45 else random.choice([P['blue'],P['org'],P['white']]) for _ in range(n)]
yb=-.62; r=.062 if not mob else .05; KIND=['circ','dsub','ring','plug']
def ringterm(x,y,z,m):
    lathe((x,y,z),(1,0,0),[(0,.045),(.02,.06),(.26,.06),(.28,.045)],m,24); n=28; c=(x+.42,y,z); vs=[]
    for R in(.055,.12): vs+=[(c[0]+R*math.cos(2*math.pi*i/n),y,c[2]+R*math.sin(2*math.pi*i/n)) for i in range(n)]
    o=mesh('ring',vs,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],P['metal']); k=o.modifiers.new('s','SOLIDIFY'); k.thickness=.025; box((x+.29,y,z),(.1,.025,.08),P['metal'],.005)
if not mob:
    main=smooth([(xl-1,yb,bz+.05),(-7.65,yb,bz),(-5.7,yb+.05,bz-.1),(-3.8,yb,bz),(-1.9,yb+.05,bz-.09),(.05,yb,bz),(1.95,yb+.05,bz-.1),(3.9,yb,bz),(5.85,yb+.05,bz-.08),(7.75,yb,bz),(xr+1,yb,bz)],40); R,T,N,Dd=bundle(main,wm(19),r,.35,.25)
    brk=[(f+.62,-3.3) for f in fx[:4]]
    def at(x): i=min(range(len(main)),key=lambda i:abs(main[i].x-x)); return main[i],T[i]
    skip=[b[0]-.1 for b in brk]
    for i in range(33):
        x=-8.3+.52*i
        if min(abs(x-f-.2) for f in fx)<.4 or min(abs(x-k) for k in skip)<.24: continue
        p,t=at(x); lace(p,t,R*.985,P['cord'])
    for n,(x,z) in enumerate(brk):
        p0,_=at(x-.75); p1,_=at(x-.1); f=V((0,-R*1.0,0)); path=smooth([p0+f*.9,p1+f,V((x+.1,yb-R-.02,bz-.55)),V((x+.12,yb-R-.03,z+.6)),V((x+.34,yb-R-.05,z+.08)),V((x+.72,yb-R-.05,z)),V((x+2.2,yb-R-.05,z))],26); k=4 if KIND[n]!='ring' else 3
        Rb,_,_,_=bundle(path,wm(k),r,.9,.05,n); lace(p1,(1,0,0) and V((1,0,0)),R*1.12,P['cord']); q=min(path,key=lambda v:abs(v.z-(z+.8))); lace(q,V((0,0,1)),Rb,P['cord'])
        sx=x+.5; lathe((sx,yb-R-.05,z),(1,0,0),[(0,Rb*.95),(.03,.235),(.08,.25),(1.62,.25),(1.67,.235),(1.7,Rb*.95)],P['sleeve'])
        if KIND[n]=='ring':
            for j in range(3): tube(smooth([(x+2.15,yb-R-.05,z),(x+2.35,yb-R-.05,z+(j-1)*.1),(x+2.5,yb-R-.05,z+(j-1)*.27)]),r,P['white']); ringterm(x+2.48,yb-R-.05,z+(j-1)*.27,[P['red'],P['blue'],P['red']][j])
        else: ends(KIND[n],x+2.22,z,yb-R-.05)
    for x in(-4.2,3.4):   # cushioned clamps
        p,t=at(x); 
else:
    xb=-2.05; main=smooth([(xb-.03,yb,1.9),(xb,yb,.7),(xb+.05,yb,-.8),(xb-.03,yb,-2.4),(xb+.02,yb,-4),(xb,yb,bot-1)],50); R,T,N,Dd=bundle(main,wm(19),r,.4,.25)
    brk=[.28,-.92,-2.12,-3.32]; 
    def at(z): i=min(range(len(main)),key=lambda i:abs(main[i].z-z)); return main[i],T[i]
    for i in range(13):
        z=.85-.46*i
        if min(abs(z-b-.42) for b in brk)<.12: continue
        p,t=at(z); lace(p,t,R*.985,P['cord'],.019)
    for n,z in enumerate(brk):
        p0,_=at(z+.95); p1,_=at(z+.42); f=V((0,-R,0)); path=smooth([p0+f*.9,p1+f,V((xb+.12,yb-R-.02,z+.16)),V((xb+.42,yb-R-.04,z+.01)),V((xb+.8,yb-R-.05,z)),V((xb+3.3,yb-R-.05,z))],24); k=4 if KIND[n]!='ring' else 3
        Rb,_,_,_=bundle(path,wm(k),r,.9,.05,n); lace(p1,V((0,0,1)),R*1.12,P['cord'],.019)
        lathe((xb+.62,yb-R-.05,z),(1,0,0),[(0,Rb*.95),(.03,.24),(.08,.26),(2.42,.26),(2.47,.24),(2.5,Rb*.95)],P['sleeve'])
        if KIND[n]=='ring':
            for j in range(3): tube(smooth([(xb+3.1,yb-R-.05,z),(xb+3.3,yb-R-.05,z+(j-1)*.1),(xb+3.42,yb-R-.05,z+(j-1)*.25)]),r,P['white']); ringterm(xb+3.4,yb-R-.05,z+(j-1)*.25,[P['red'],P['blue'],P['red']][j])
        else: ends(KIND[n],xb+3.16,z,yb-R-.05)
area((-7,-16,12),(0,0,-1),5,2600,(1,.97,.9)); area((9,-12,3),(0,0,-2),7,650,(.85,.92,1)); area((0,-14,-7),(0,0,-2),8,260,(1,.95,.85))
shoot(f"{'hero-m' if mob else 'hero'}.png")
