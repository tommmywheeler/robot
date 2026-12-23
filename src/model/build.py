import numpy as np,trimesh,json,sys,fast_simplification as fs
from skimage.measure import marching_cubes
rng=np.random.default_rng(3)
V=lambda *a:np.array(a,float)
SHELL,BLACK,METAL,PANEL,GLASS,RED,EAR,RUBBER,DARKMETAL=range(9)
# ---------- sdf ----------
def smax(a,b,k):h=np.clip(.5-.5*(b-a)/k,0,1);return b*(1-h)+a*h+k*h*(1-h)
def smin(a,b,k):return -smax(-a,-b,k)
def ell(p,c,r):q=(p-c)/r;k=np.linalg.norm(q,axis=1);g=np.linalg.norm(q/r,axis=1)+1e-9;return k*(k-1)/g
def plane(p,n,d):n=np.array(n,float);n/=np.linalg.norm(n);return p@n-d
def planep(p,n,pt):n=np.array(n,float);n/=np.linalg.norm(n);return (p-np.array(pt))@n
def cyl(p,a,b,r,k=.002):
    a=np.array(a,float);b=np.array(b,float);L=np.linalg.norm(b-a);u=(b-a)/L;q=p-a;t=q@u;rad=np.linalg.norm(q-np.outer(t,u),axis=1)
    return smax(rad-r,np.abs(t-L/2)-L/2,k)
def rbox(p,c,h,r):q=np.abs(p-c)-(np.array(h)-r);return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def rpoly2(P,x,y,r):  # rounded convex/any polygon sdf in 2d
    P=np.array(P,float);d=np.full(x.shape,1e9);s=np.ones(x.shape);n=len(P)
    for i in range(n):
        a=P[i];b=P[i-1];ex,ey=b-a;wx,wy=x-a[0],y-a[1];t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1);bx,by=wx-ex*t,wy-ey*t;d=np.minimum(d,bx*bx+by*by)
        c1=y>=a[1];c2=y<b[1];c3=ex*wy>ey*wx;f=(c1&c2&c3)|(~c1&~c2&~c3);s=np.where(f,-s,s)
    return s*np.sqrt(d)-r
def mesh(f,lo,hi,h=.0018,tris=None,post=True):
    lo=np.array(lo,float);hi=np.array(hi,float);n=np.ceil((hi-lo)/h).astype(int)+1
    ax=[lo[i]+np.arange(n[i])*h for i in range(3)];D=np.empty(n,np.float32)
    for i in range(0,n[0],24):
        g=np.stack(np.meshgrid(ax[0][i:i+24],ax[1],ax[2],indexing='ij'),-1).reshape(-1,3);D[i:i+24]=f(g).reshape(-1,n[1],n[2])
    v,t,_,_=marching_cubes(D,0,spacing=(h,)*3);v=v+lo;t=t[:,::-1] if True else t
    if tris and len(t)>tris:v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_reduction=1-tris/len(t),agg=2)
    v=v.astype(float);e=4e-4
    def grad(v):return np.stack([(f(v+e*np.eye(3)[i])-f(v-e*np.eye(3)[i]))/(2*e) for i in range(3)],1)
    if post:
        for _ in range(2):
            g=grad(v);d=f(v);v=v-np.clip(d,-h,h)[:,None]*g/np.maximum((g**2).sum(1),.2)[:,None]
    g=grad(v);ln=np.linalg.norm(g,axis=1);nr=g/np.maximum(ln,1e-9)[:,None]
    fa=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);vn=np.zeros_like(v);[np.add.at(vn,t[:,i],fa) for i in range(3)];vn/=np.maximum(np.linalg.norm(vn,axis=1),1e-12)[:,None]
    if (vn*nr).sum()<0:vn=-vn
    bad=(ln<.45)|((vn*nr).sum(1)<.35)|~np.isfinite(ln);nr[bad]=vn[bad];nr[np.linalg.norm(nr,axis=1)<.5]=V(0,1,0)
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]];fn=np.cross(b-a,c-a)
    if (fn*(nr[t].mean(1))).sum()<0:t=t[:,::-1]
    return v,t,nr
# ---------- machined parts ----------
def basis(u):u=np.array(u,float);u/=np.linalg.norm(u);a=V(0,0,1) if abs(u[2])<.9 else V(1,0,0);x=np.cross(a,u);x/=np.linalg.norm(x);return x,u,np.cross(x,u)
def lathe(prof,o,u,seg=28):  # prof: (r,h), hard edges by duplicate rings
    x,u,z=basis(u);v=[];n=[];t=[];an=np.linspace(0,2*np.pi,seg+1)
    for (r0,h0),(r1,h1) in zip(prof[:-1],prof[1:]):
        nr=h1-h0;nh=-(r1-r0);L=np.hypot(nr,nh)
        if L<1e-9:continue
        nr/=L;nh/=L;b=len(v)
        for a in an:
            d=np.cos(a)*x+np.sin(a)*z
            for r,h in((r0,h0),(r1,h1)):v.append(o+d*r+u*h);n.append(d*nr+u*nh)
        for i in range(seg):
            k=b+i*2;t+=[[k,k+1,k+3],[k,k+3,k+2]]
    v=np.array(v);n=np.array(n);t=np.array(t);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);bad=(fn*n[t].mean(1)).sum(1)<0;t[bad]=t[bad][:,::-1];return v,t,n
def rod(a,b,r,c=.0012,seg=24):
    a=np.array(a,float);b=np.array(b,float);L=np.linalg.norm(b-a);c=min(c,r*.4,L*.4);return lathe([(0,0),(r-c,0),(r,c),(r,L-c),(r-c,L),(0,L)],a,b-a,seg)
def bolt(p,u,r=.006,h=.004):  # socket cap screw
    p=np.array(p,float);return lathe([(r,-.002),(r,h-.0008),(r-.0008,h),(r*.52,h),(r*.48,h-.0004),(r*.44,h*.35),(0,h*.35)],p,u,20)
def ring(p,u,r0,r1,h):p=np.array(p,float);c=.0008;return lathe([(r0,0),(r1-c,0),(r1,c),(r1,h-c),(r1-c,h),(r0+c,h),(r0,h-c),(r0,0)],p,u,36)
def box(c,h,b=.002,R=None):
    h=np.array(h,float);b=min(b,h.min()*.6);v=[];n=[];t=[]
    def face(pts,nn):
        k=len(v);pts=[np.array(q) for q in pts];
        if np.dot(np.cross(pts[1]-pts[0],pts[2]-pts[0]),nn)<0:pts=pts[::-1]
        v.extend(pts);n.extend([nn]*len(pts))
        for i in range(1,len(pts)-1):t.append([k,k+i,k+i+1])
    for ax in range(3):
        i,j=(ax+1)%3,(ax+2)%3
        for s in(-1,1):
            q=[]
            for a,bq in((-1,-1),(1,-1),(1,1),(-1,1)):
                e=np.zeros(3);e[ax]=s*h[ax];e[i]=a*(h[i]-b);e[j]=bq*(h[j]-b);q.append(e)
            nn=np.zeros(3);nn[ax]=s;face(q,nn)
        for a in(-1,1):
            for c2 in(-1,1):
                q=[]
                for w,m in((-1,0),(1,0),(1,1),(-1,1)):
                    e=np.zeros(3);e[ax]=w*(h[ax]-b);e[i]=a*(h[i]-(b if m else 0));e[j]=c2*(h[j]-(0 if m else b));q.append(e)
                nn=np.zeros(3);nn[i]=a;nn[j]=c2;face(q,nn/np.sqrt(2))
    for a in(-1,1):
        for b2 in(-1,1):
            for c2 in(-1,1):
                s=V(a,b2,c2);face([s*(h-V(0,b,b)),s*(h-V(b,0,b)),s*(h-V(b,b,0))],s/np.sqrt(3))
    v=np.array(v);n=np.array(n)
    if R is not None:v=v@R.T;n=n@R.T
    return v+np.array(c),np.array(t),n
def tube(path,r,seg=12,sub=10):
    P=np.array(path,float);from scipy.interpolate import CubicSpline
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];cs=CubicSpline(s,P);S=np.linspace(0,s[-1],len(P)*sub);C=cs(S);T=cs(S,1);T/=np.linalg.norm(T,axis=1)[:,None]
    x=basis(T[0])[0];v=[];n=[];t=[]
    for i in range(len(S)):
        x=x-T[i]*(x@T[i]);x/=np.linalg.norm(x);y=np.cross(T[i],x)
        for k in range(seg):
            a=2*np.pi*k/seg;d=np.cos(a)*x+np.sin(a)*y;v.append(C[i]+d*r);n.append(d)
    for i in range(len(S)-1):
        for k in range(seg):
            a=i*seg+k;b=i*seg+(k+1)%seg;t+=[[a,b,b+seg],[a,b+seg,a+seg]]
    return np.array(v),np.array(t),np.array(n)
def Rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def Ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
NODES={};PARTS=[]
def node(n,par,pos):NODES[n]=(par,list(map(float,pos)))
def add(nd,mat,m):PARTS.append((nd,mat,m))
Q=float(sys.argv[1]) if len(sys.argv)>1 else 1.  # voxel multiplier: >1 is a quick draft
def sdf(nd,mat,f,lo,hi,h=.0018,tris=20000):add(nd,mat,mesh(f,lo,hi,h*Q,tris))
# ================= torso =================
node('root',None,[0,0,0]);node('waist','root',[0,-.194,0]);node('torso','waist',[0,0,0])
SH=V(.162,.317,-.004)
def tw(y):return .097+.026*ss(0,.27,y)
def td(y):return .068+.017*ss(0,.26,y)
def tbody(p):
    x,y,z=p.T;a=tw(y);b=td(y);n=2.7
    d=((np.abs(x/a)**n+np.abs(z/b)**n+1e-12)**(1/n)-1)*np.minimum(a,b)*.98
    d=smax(d,.008-y,.034)
    top=.378-.060*np.clip((np.abs(x)-.036)/.075,0,2)**1.5-.018*np.clip((np.abs(z)-.04)/.045,0,2)**2-.022*np.clip((z-.012)/.05,0,1.5)
    return smax(d,(y-top)*.8,.032)
def panel2(x,y):return rpoly2([(-.031,.309),(.031,.309),(.028,.284),(.016,.273),(-.016,.273),(-.028,.284)],x,y,.030)
def slot2(x,y):q=np.abs(x)-.031;return np.hypot(np.maximum(q,0),y-.209)-.0105
def torso(p):
    x,y,z=p.T;d=tbody(p);b=d
    d=smax(d,-np.maximum(np.maximum(panel2(x,y),-(b+.0075)),-z+.02),.0035)
    d=smax(d,-np.maximum(np.maximum(slot2(x,y),-(b+.012)),-z+.02),.003)
    ax=np.abs(x);r=np.hypot(y-SH[1],z-SH[2])
    d=smax(d,-np.maximum(r-.047,.078-ax),.004)
    d=smax(d,-np.maximum(np.maximum(np.abs(r-.061)-.0015,-(b+.003)),.05-ax),.0012)         # ring seam
    d=smax(d,-np.maximum(np.hypot(x,z+.006)-.056,.335-y),.005)                               # neck opening
    d=smax(d,-np.maximum(np.hypot(y-.02,z+.028)-.021,.05-ax),.006)                          # lower side notch
    d=smax(d,-np.maximum(np.maximum(np.abs(z+.030)-.0009,-(b+.0025)),(np.abs(y-.17)-.12)),.001) # side seam
    return d
sdf('torso',SHELL,torso,(-.135,-.01,-.1),(.135,.39,.1),.0016,90000)
sdf('torso',PANEL,lambda p:np.maximum(np.maximum(np.maximum(tbody(p)+.0060,-(tbody(p)+.011)),panel2(p[:,0],p[:,1])-.004),-p[:,2]+.02),(-.07,.23,.02),(.07,.35,.1),.0014,9000)
sdf('torso',PANEL,lambda p:np.maximum(np.maximum(np.maximum(tbody(p)+.0100,-(tbody(p)+.015)),slot2(p[:,0],p[:,1])-.004),-p[:,2]+.02),(-.06,.19,.02),(.06,.23,.1),.0018,3000)
zf=lambda y:td(y)*.985
L=V(-.006,.2775,zf(.2775)-.0065)
add('torso',BLACK,ring(L,(0,0,1),.0085,.0135,.0065));add('torso',DARKMETAL,ring(L+V(0,0,.001),(0,0,1),.0062,.0088,.0068));sdf('torso',GLASS,lambda p:ell(p,L+V(0,0,.0015),V(.0068,.0068,.005)),L-.012,L+.012,.0008,1500)
add('torso',BLACK,rod(V(-.031,.321,zf(.32)-.0075),V(-.031,.321,zf(.32)-.0055),.0022))
for x in(-.018,.002,.020):add('torso',METAL if x>0 else BLACK,rod(V(x,.209,zf(.209)-.012),V(x,.209,zf(.209)-.0085),.0035))
for s in(-1,1):
    add('torso',BLACK,rod(V(s*.05,SH[1],SH[2]),V(s*.112,SH[1],SH[2]),.0415,.003,40));add('torso',DARKMETAL,ring(V(s*.110,SH[1],SH[2]),(s,0,0),.026,.036,.004));add('torso',SHELL,rod(V(s*.10,SH[1],SH[2]),V(s*.15,SH[1],SH[2]),.021,.003,32))
    add('torso',BLACK,rod(V(s*.055,.02,-.028),V(s*.083,.02,-.028),.0185,.002));add('torso',SHELL,rod(V(s*.07,.024,-.026),V(s*.092,.024,-.026),.011,.002))
    for q in((.12,-.055),(.24,-.062)):add('torso',METAL,bolt(V(s*tw(q[0])*.80,q[0],q[1]*.93),(s*.75,0,-.65),.003,.0014))
add('torso',BLACK,rod(V(0,.30,-.006),V(0,.345,-.006),.055,.003,40));add('torso',SHELL,ring(V(0,.342,-.006),(0,1,0),.0495,.0555,.018));add('torso',DARKMETAL,ring(V(0,.345,-.006),(0,1,0),.044,.049,.010))
for a in(.6,2.3,3.9,5.3):add('torso',METAL,bolt(V(.052*np.cos(a),.360,-.006+.052*np.sin(a)),(0,1,0),.0022,.001))
# back unit
add('torso',BLACK,box((.012,.215,-.118),(.092,.135,.032),.006));add('torso',BLACK,box((0,.215,-.088),(.055,.10,.02),.004))
for y in(.13,.165,.20,.235,.27):add('torso',DARKMETAL,box((0,y,-.1505),(.058,.006,.002),.001))
B=Rx(.42)
_k=len(PARTS)
add('torso',DARKMETAL,box((.052,.372,-.135),(.052,.013,.043),.004,B@Rz(-.10)));add('torso',BLACK,box((.052,.3615,-.139),(.055,.006,.046),.003,B@Rz(-.10)))
for i in range(4):add('torso',BLACK,box((.022+i*.02,.3835,-.108),(.007,.003,.012),.001,B@Rz(-.10)))
for i in range(4):add('torso',GLASS,box((.1035,.372-i*.0,-.155+i*.015),(.0025,.006,.005),.001,B@Rz(-.10)))
add('torso',BLACK,box((.0,.367,-.098),(.030,.022,.020),.003));add('torso',RED,box((.020,.392,-.098),(.0125,.0095,.011),.003))
# curved carry bracket and its rods
def brk(p):
    q=rpoly2([(-.135,.372),(-.112,.372),(-.100,.405),(-.112,.432),(-.128,.436),(-.142,.425),(-.150,.40)],p[:,2],p[:,1],.004);hole=np.hypot(p[:,2]+.125,p[:,1]-.408)-.011
    return smax(smax(q,-hole,.003),np.abs(p[:,0]+.004)-.0045,.002)
sdf('torso',BLACK,brk,(-.012,.36,-.16),(.004,.445,-.09),.0014,5000)
for z,y,r in((-.112,.428,.0045),(-.118,.401,.0055)):add('torso',METAL,rod(V(-.060,y,z),V(.032,y,z),r));add('torso',METAL,bolt(V(.032,y,z),(1,0,0),.007,.004));add('torso',BLACK,ring(V(.018,y,z),(1,0,0),r,.0095,.006))
for q in((.030,.43,-.112),(.036,.405,-.126),(.026,.415,-.13)):add('torso',BLACK,rod(V(*q),V(q[0]+.014,q[1]-.024,q[2]+.004),.0045));add('torso',METAL,bolt(V(*q),(.4,.8,0),.0045,.003))
for _i in range(_k,len(PARTS)):
    n_,m_,g_=PARTS[_i];PARTS[_i]=(n_,m_,(g_[0]+V(.034,.030,-.002),g_[1],g_[2]))
add('torso',BLACK,box((.030,.365,-.12),(.035,.030,.02),.004))
add('torso',METAL,tube([(.110,.365,-.150),(.132,.37,-.150),(.138,.355,-.150),(.138,.20,-.150),(.130,.188,-.150),(.10,.186,-.150)],.0024,8))
for s,o in((1,0),(1,.012),(-1,0)):add('torso',RUBBER,tube([(s*.055,.17,-.125-o),(s*(.100+o),.13,-.125),(s*(.112+o),.07,-.105),(s*(.085+o),.015,-.075),(s*.045,-.022,-.045),(s*.02,-.05,-.035)],.0052 if o==0 else .004))
add('torso',RUBBER,tube([(.07,.30,-.10),(.098,.24,-.105),(.103,.15,-.10),(.092,.06,-.085),(.055,-.02,-.05)],.0036))
# ================= waist and hips =================
W='waist'
add(W,BLACK,box((0,-.022,-.005),(.030,.028,.034),.004));add(W,BLACK,rod((0,-.075,-.005),(0,.012,-.005),.026,.003));add(W,BLACK,box((0,-.010,.010),(.044,.007,.020),.003))
for x in(-.014,.014):add(W,DARKMETAL,box((x,-.032,.033),(.0055,.021,.004),.0015))
add(W,DARKMETAL,box((0,-.030,.036),(.0065,.026,.004),.0015));add(W,METAL,box((0,-.014,.0405),(.0062,.0022,.0015),.0006))
for y,z,w in((-.020,.010,.058),(-.056,.012,.064)):
    add(W,BLACK,rod((-w,y,z),(w,y,z),.0105,.002))
    for s in(-1,1):add(W,BLACK,ring((s*w-(.012 if s>0 else 0),y,z),(1,0,0),.009,.0165,.012));add(W,METAL,bolt((s*(w+.0005),y,z),(s,0,0),.0095,.005));add(W,METAL,ring((s*.034-.004,y,z),(1,0,0),.010,.0145,.008))
def link(a,b,r,t,mat,nd):
    a=np.array(a,float);b=np.array(b,float)
    def f(p):
        q=p[:,1:];A=a[1:];Bb=b[1:];e=Bb-A;u=np.clip(((q-A)@e)/(e@e),0,1);d=np.linalg.norm(q-A-np.outer(u,e),axis=1)-(r*(1-.28*np.sin(np.pi*u)));return smax(d,np.abs(p[:,0]-a[0])-t,.0012)
    lo=np.minimum(a,b)-r-.004;hi=np.maximum(a,b)+r+.004;sdf(nd,mat,f,lo,hi,.0013,2500)
for s in(-1,1):link((s*.070,-.056,.012),(s*.070,-.100,.010),.0125,.0032,METAL,W);link((s*.045,-.020,.024),(s*.045,-.056,.026),.0095,.003,METAL,W);link((s*.050,-.012,-.026),(s*.050,-.09,-.03),.011,.004,BLACK,W)
add(W,RUBBER,tube([(.045,.0,-.045),(.078,-.03,-.04),(.082,-.07,-.03),(.06,-.105,-.03)],.0045));add(W,RUBBER,tube([(.035,.01,-.05),(.070,-.045,-.05),(.070,-.09,-.045)],.0035));add(W,RUBBER,tube([(-.045,.0,-.045),(-.072,-.03,-.04),(-.076,-.07,-.03),(-.055,-.105,-.03)],.0045))
for s in(-1,1):
    add(W,DARKMETAL,rod((s*.026,.0,.030),(s*.030,-.062,.034),.0042));add(W,METAL,bolt((s*.022,-.010,.0305),(0,0,1),.0042,.003));add(W,BLACK,box((s*.022,-.050,.028),(.0075,.012,.009),.002));add(W,METAL,rod((s*.0365,-.056,.027),(s*.0365,-.02,.025),.0022));add(W,RUBBER,tube([(s*.018,.005,.026),(s*.033,-.02,.040),(s*.031,-.055,.040),(s*.016,-.085,.030)],.0024))
HIP=V(.078,-.085,-.002)
node('hips','waist',[0,-.075,0]);P_='hips'
add(P_,BLACK,box((0,-.034,-.010),(.046,.028,.030),.006));add(P_,BLACK,box((0,-.075,-.004),(.036,.040,.034),.008));add(P_,DARKMETAL,box((0,-.012,.028),(.030,.008,.008),.002))
sdf(P_,SHELL,lambda p:smax(rbox(p,V(0,-.047,.043),(.046,.0165,.018),.0045),plane(p*[-1,1,1]*[np.sign(1),1,1],(0,0,1),.0605),.003),(-.055,-.07,.02),(.055,-.025,.068),.0014,5000)
for x in(-.021,.021):add(P_,BLACK,ring((x,-.049,.0595),(0,0,1),.0024,.0038,.0012));add(P_,RED if 0 else DARKMETAL,bolt((x,-.049,.0592),(0,0,1),.0024,.0008))
for s in(-1,1):
    add(P_,BLACK,box((s*.068,-.022,.008),(.022,.010,.020),.004,Rz(-s*.35)));add(P_,METAL,bolt((s*.057,-.062,.040),(s*.3,0,1),.0075,.005));add(P_,METAL,bolt((s*.040,-.098,.034),(0,0,1),.0068,.005));add(P_,DARKMETAL,rod((s*.03,-.098,.02),(s*.052,-.075,.032),.0055))
    _leg=len(PARTS)
    node(('l' if s>0 else 'r')+'leg','hips',HIP*V(s,1,1))
    sdf(P_,BLACK,lambda p:ell(p,V(s*.078,-.085,-.002),V(.047,.052,.049)),(s*.078-.055,-.145,-.06),(s*.078+.055,-.025,.056),.003,3000)
    C=V(s*.081,0,-.002)
    def th(p,off=0):
        y=p[:,1];r=.058+.004*np.sin(np.clip(-(y+.04)/.25,0,1)*np.pi)-.006*ss(-.18,-.45,y);n=2.3;q=((np.abs((p[:,0]-C[0])/r)**n+np.abs((p[:,2]-C[2])/(r*1.05))**n+1e-12)**(1/n)-1)*r;return q
    def thigh(p):
        d=th(p);x=(p[:,0]-C[0])*s;y=p[:,1]
        cut=y-(-.036-.004*0-.105*ss(.022,-.062,x)-.034*ss(.008,.062,x)-.10*np.clip((-x-.02)/.05,0,1)*0-.02*np.clip((p[:,2])/.06,-1,1)*ss(.03,-.05,x))
        d=smax(d,-(d+.0055),.0022);d=smax(d,cut*.72,.0035);return np.maximum(d,-y-.40)
    sdf(P_,SHELL,thigh,(C[0]-.072,-.402,-.075),(C[0]+.072,-.02,.072),.0021,24000)
    for q in((.042,-.085,.045),(.036,-.085,.0505)):add(P_,BLACK,rod(C+V(s*q[0],q[1],q[2]*1.0),C+V(s*q[0]*1.03,q[1],q[2]*1.03),.0021))
    for _i in range(_leg,len(PARTS)):          # the thigh swings from the hip
        n_,m_,g_=PARTS[_i];PARTS[_i]=(('l' if s>0 else 'r')+'leg',m_,(g_[0]-HIP*V(s,1,1),g_[1],g_[2]))
# ================= neck and head =================
node('neck','torso',[0,.355,-.006])
def neck(p):
    y=p[:,1];r=.0465-.006*ss(.02,.105,y);c=np.stack([0*y,0*y,-.002+.012*ss(0,.1,y)],1);d=np.hypot(p[:,0],p[:,2]-c[:,2])-r;d=d+.0008*np.cos(y*900)*0;d=smax(d,-np.maximum(np.maximum(np.abs(y-.042)-.0008,-(d+.0018)),0*y-1),.001);return smax(smax(d,-y-.02,.003),y-.138,.01)
sdf('neck',BLACK,neck,(-.052,-.022,-.055),(.052,.144,.062),.0018,14000)
for s in(-1,1):
    add('neck',BLACK,box((s*.036,.052,-.022),(.007,.040,.013),.003,Rx(-.15)));
    for y,z in((.022,-.030),(.045,-.034),(.075,-.036)):add('neck',METAL,bolt((s*.043,y,z),(s,0,-.25),.0062,.005));add('neck',BLACK,rod((s*.025,y,z-.006),(s*.045,y,z-.004),.0075))
    add('neck',DARKMETAL,rod((s*.046,.022,-.036),(s*.046,.078,-.042),.0032));add('neck',RUBBER,tube([(s*.03,.0,-.04),(s*.042,.03,-.052),(s*.034,.07,-.05),(s*.02,.10,-.03)],.003))
node('head','neck',[0,.130,.040]);H='head'
def hbase(p):
    d=ell(p,V(0,.083,-.018),V(.0865,.101,.131));d=smin(d,ell(p,V(0,.008,.026),V(.059,.094,.064)),.05)
    return smax(d,planep(p,(0,-.76,-.65),(0,-.068,.010)),.020)
def brow(p):return p[:,1]-(.0660-6.0*p[:,0]**2)
def fplane(p):return planep(p,(0,-.33,.944),(0,0,.0775))+p[:,0]**2*3.6
def ear2(z,y):return rpoly2([(-.034,.100),(-.004,.116),(.022,.098),(.020,.044),(.014,.040),(-.034,.082)],z,y,.024)
def head(p):
    x,y,z=p.T;b=hbase(p);d=smax(b,-smax(-fplane(p),brow(p)*.95,.0035),.0035)
    e=ear2(z,y);sd=np.abs(x)>.03;d=d-.0014*(1-ss(.006,.012,np.abs(e-.004)))*sd
    d=smax(d,-np.maximum(np.maximum(e,-(b+.0050)),.03-np.abs(x)),.0016)
    for s in(-1,1):d=smax(d,-np.maximum(np.hypot(x-s*.0268,(y-EY))-.0112,-z+.04),.0018)
    d=smax(d,-(ell(p,V(0,.045,-.012),V(.066,.080,.096))),.004);return d
EY=.0245
sdf(H,SHELL,head,(-.095,-.095,-.155),(.095,.195,.122),.0013,110000)
sdf(H,EAR,lambda p:np.maximum(np.maximum(np.maximum(hbase(p)+.0027,-(hbase(p)+.0085)),ear2(p[:,2],p[:,1])-.0035),.03-np.abs(p[:,0])),(-.095,.0,-.085),(.095,.155,.065),.0014,9000)
def zface(x,y):
    z=np.linspace(.12,.03,900);p=np.stack([np.full(900,x),np.full(900,y),z],1);d=np.maximum(hbase(p),fplane(p));return z[np.argmax(d<0)]
for s in(-1,1):
    c=V(s*.0268,EY,0);c[2]=zface(c[0],c[1]);u=V(s*.12,-.33,1);u/=np.linalg.norm(u)
    add(H,BLACK,rod(c-u*.030,c-u*.0045,.0128));add(H,BLACK,ring(c-u*.0040,u,.0078,.0114,.0030));add(H,DARKMETAL,ring(c-u*.0052,u,.0056,.0080,.0022))
    sdf(H,GLASS,lambda p,c=c:ell(p,c-u*.0052,V(.0062,.0062,.0042)),c-.012,c+.012,.0008,1200)
sdf(H,BLACK,lambda p:smax(ell(p,V(0,.045,-.012),V(.063,.077,.092)),planep(p,(0,-.80,-.60),(0,-.045,.022)),.01),(-.07,-.06,-.115),(.07,.15,.09),.003,5000)
add(H,BLACK,rod((-.028,.012,-.03),(.028,.012,-.03),.012));[add(H,METAL,bolt((s*.029,.012,-.03),(s,0,0),.007,.004)) for s in(-1,1)]
# ================= arm, built for the robot's left side, mirrored for the right =================
L1=.245;L2=.215
ARM=[]
def aadd(n,m,g):ARM.append((n,m,g))
def asdf(n,m,f,lo,hi,h=.0017,tris=14000):ARM.append((n,m,mesh(f,lo,hi,h*Q,tris)))
# shoulder cap: an open dome over the joint
def cap(p):
    d=ell(p,V(.004,-.002,0),V(.0545,.0600,.0560));d=smin(d,ell(p,V(.010,-.035,0),V(.047,.050,.050)),.02);b=d
    d=smax(d,-(d+.0048),.0018);cut=planep(p,(.18,-1,.04),(.0,-.056,0));d=smax(d,cut,.0032)
    d=smax(d,planep(p,(-1,.10,0),(-.040,0,0)),.0045);return d
asdf('upper',SHELL,cap,(-.06,-.08,-.07),(.075,.07,.07),.0017,22000)
aadd('upper',BLACK,rod((-.038,0,0),(.022,0,0),.034,.003,36));aadd('upper',BLACK,rod((.0,.010,0),(.0,-.075,0),.027,.003,30))
for z in(-.02,.02):aadd('upper',DARKMETAL,box((-.030,-.034,z),(.007,.026,.007),.002))
aadd('upper',METAL,bolt((-.036,-.046,.012),(-1,0,.3),.009,.005));aadd('upper',METAL,ring((-.034,-.046,.012),(-1,0,.3),.009,.0125,.004));aadd('upper',DARKMETAL,rod((-.028,-.03,.02),(-.022,-.095,.022),.0042))
def oval(p,cx,cz,rx,rz,n=2.25):return ((np.abs((p[:,0]-cx)/rx)**n+np.abs((p[:,2]-cz)/rz)**n+1e-12)**(1/n)-1)*np.minimum(rx,rz)
def sleeve(p):
    d=oval(p,.006,0,np.full(len(p),.0340),np.full(len(p),.0350));d=smax(d,-(d+.004),.0016);d=smax(d,planep(p,(.12,-1,0),(0,-.112,0)),.002);d=smax(d,p[:,1]+.045,.002)
    return smax(d,-rbox(p,V(-.034,-.085,.0),(.018,.050,.022),.006),.003)
asdf('upper',SHELL,sleeve,(-.04,-.125,-.045),(.052,-.04,.045),.0017,9000)
for q in((.6,-.075),(-.5,-.075)):aadd('upper',BLACK,rod(V(.006+.0355*np.cos(q[0]),q[1],.0365*np.sin(q[0])),V(.006+.0372*np.cos(q[0]),q[1],.0382*np.sin(q[0])),.0026))
def uarm(p):
    y=p[:,1];rx=.0395-.0060*ss(-.10,-.235,y);rz=.0420-.0050*ss(-.10,-.235,y);d=oval(p,.004,0,rx,rz,2.35);d=smax(d,-(d+.0046),.0018)
    d=smax(d,planep(p,(-.10,1,0),(0,-.098,0)),.0028);d=smax(d,-.262-y,.004)
    z=p[:,2];x=p[:,0]-.004
    win=rpoly2([(-.017,-.176),(.013,-.176),(.017,-.30),(-.021,-.30)],x,y,.013);d=smax(d,-np.maximum(win,.004-z),.0038)
    end=-.216-.030*ss(-.004,-.026,z)*(1-ss(.014,.026,np.abs(x)));d=smax(d,(end-y)*.7,.0045);return d
asdf('upper',SHELL,uarm,(-.048,-.27,-.054),(.056,-.09,.054),.0017,24000)
for q in((.55,-.118),(2.6,-.13)):aadd('upper',BLACK,rod(V(.004+.0372*np.cos(q[0]),q[1],.0392*np.sin(q[0])),V(.004+.0396*np.cos(q[0]),q[1],.0418*np.sin(q[0])),.0026)) if q[1]>-.2 else aadd('upper',BLACK,rod(V(.004+.0318*np.cos(q[0]),q[1],.0350*np.sin(q[0])),V(.004+.0338*np.cos(q[0]),q[1],.0370*np.sin(q[0])),.0021))
aadd('upper',BLACK,box((.002,-.170,-.006),(.021,.055,.022),.005))
for x in(-.0175,.0215):aadd('upper',BLACK,box((x,-.222,.002),(.0042,.032,.0145),.003))
aadd('upper',DARKMETAL,box((.002,-.199,.017),(.011,.012,.004),.002));aadd('upper',METAL,rod((-.012,-.212,.018),(.016,-.212,.018),.0036));aadd('upper',DARKMETAL,rod((.009,-.18,.018),(.007,-.232,.020),.0036));aadd('upper',DARKMETAL,rod((-.007,-.18,.018),(-.006,-.232,.020),.0028))
aadd('upper',RUBBER,tube([(-.012,-.16,.018),(-.014,-.195,.026),(-.012,-.235,.020),(-.008,-.262,.012)],.0026))
E0=-L1
aadd('upper',BLACK,rod((-.026,E0,0),(.030,E0,0),.0165,.002,30))
for s,x in((-1,-.0255),(1,.0295)):aadd('upper',METAL,ring((x,E0,0),(s,0,0),.0085,.0145,.0045));aadd('upper',METAL,bolt((x+s*.002,E0,0),(s,0,0),.0085,.0046))
# forearm
def farm(p):
    y=p[:,1];z=p[:,2];rx=.0385-.0085*ss(-.05,-.185,y);rz=.0410-.0095*ss(-.05,-.185,y);cz=-.006*ss(-.09,.0,y);d=oval(p,.003,cz,rx,rz,2.3);d=smax(d,-(d+.0046),.0018)
    top=-.040+.040*ss(-.004,-.034,z)*(1-ss(.012,.030,np.abs(p[:,0]-.003)));d=smax(d,(y-top)*.65,.0050)
    bot=-.186+.018*ss(.004,.026,z)*(np.abs(p[:,0]-.003)<.0175);d=smax(d,-(y-(-.186)),.0035)
    d=smax(d,-np.maximum(rpoly2([(-.013,-.21),(.013,-.21),(.013,-.170),(-.013,-.170)],p[:,0]-.003,y,.004),.004-z),.003);return d
asdf('fore',SHELL,farm,(-.044,-.195,-.056),(.05,.035,.052),.0017,24000)
aadd('fore',BLACK,box((.002,-.034,-.001),(.0130,.040,.0165),.004));aadd('fore',BLACK,rod((-.0125,0,0),(.0165,0,0),.0185,.002,30));aadd('fore',DARKMETAL,box((.002,-.024,.0175),(.0085,.014,.003),.0015));aadd('fore',BLACK,rod((.002,-.05,-.002),(.002,-.192,0),.0215,.003))
aadd('fore',METAL,rod((-.011,-.036,.021),(.015,-.036,.021),.0034))
for q in((.9,-.172),(-.4,-.075),(1.9,-.172)):rx=.0385-.0085*ss(-.05,-.185,q[1]);rz=.0410-.0095*ss(-.05,-.185,q[1]);aadd('fore',BLACK,rod(V(.003+(rx-.002)*np.cos(q[0]),q[1],(rz-.002)*np.sin(q[0])),V(.003+(rx+.0002)*np.cos(q[0]),q[1],(rz+.0002)*np.sin(q[0])),.0022))
aadd('fore',BLACK,ring((.002,-.190,0),(0,-1,0),.014,.0255,.006))
for x in(-.0155,.0195):aadd('fore',BLACK,box((x,-.203,.0),(.0038,.016,.0105),.0028));aadd('fore',METAL,bolt((x+np.sign(x)*.0036,-L2,0),(np.sign(x),0,0),.0072,.0036))
aadd('fore',DARKMETAL,rod((-.004,-.18,.019),(-.006,-.222,.016),.0033));aadd('fore',DARKMETAL,rod((.010,-.18,.019),(.010,-.222,.016),.0033));aadd('fore',RUBBER,tube([(.0,-.175,-.018),(.004,-.20,-.024),(.002,-.232,-.016)],.0028));aadd('fore',METAL,bolt((.002,-.196,.0215),(0,0,1),.0044,.003))
# hand: fingers run down -y, palm faces -x, thumb on +z
h='hand'
aadd(h,BLACK,rod((-.0125,0,0),(.0165,0,0),.0125,.0015));aadd(h,BLACK,box((.002,-.014,0),(.0125,.014,.0135),.004));aadd(h,BLACK,box((.001,-.055,0),(.0085,.045,.029),.004))
for z in(-.012,.012):aadd(h,DARKMETAL,rod((-.009,-.008,z),(-.009,-.030,z),.003));aadd(h,METAL,bolt((.0145,-.012,z),(1,0,0),.0036,.0025))
def palm(p):
    x,y,z=p.T;w=.0245+.0125*ss(-.022,-.062,y);t=.0135+.0022*ss(-.02,-.06,y);n=3.2
    d=((np.abs((x-.0025)/t)**n+np.abs((z)/w)**n+1e-12)**(1/n)-1)*t*1.0;d=np.minimum(d,np.maximum(np.abs(x-.0025)-t,np.abs(z)-w)+0) if False else d
    d=smax(d,(y+.020),.005);kn=-.104+.010*np.clip(np.abs(z-.006)/.035,0,1)**1.6;d=smax(d,(kn-y)*.9,.0035)
    d=smax(d,-np.maximum(rpoly2([(-.012,-.03),(.012,-.03),(.012,0),(-.012,0)],z,y,.003),x-.0),.002);b=d
    for zz in(-.0185,0.,.0185):d=smax(d,-np.maximum(np.maximum(np.abs(z-zz)-.0006,-(b+.0016)),np.maximum(y+.050,-x)),.001)
    d=smax(d,-np.maximum(np.maximum(np.abs(y+.048)-.0006,-(b+.0014)),x-.002),.001);return d
asdf(h,SHELL,palm,(-.022,-.112,-.044),(.026,-.012,.044),.0013,14000)
for q in((.0165,-.030,-.010),(.0165,-.030,.010),(.0178,-.092,.0)):aadd(h,BLACK,rod(V(*q)-V(.0015,0,0),V(*q)+V(.0004,0,0),.0017))
FZ=[.0285,.0095,-.0095,-.0275];FY=[-.101,-.104,-.102,-.096];FL=[(.036,.027,.023),(.039,.029,.024),(.036,.027,.023),(.030,.022,.020)];FR=[.0089,.0091,.0088,.0081]
def seg(nm,L,r,tip):
    aadd(nm,BLACK,rod((0,0,-r*.95),(0,0,r*.95),r*.74,.0008,20));aadd(nm,METAL,rod((0,0,-r*1.0),(0,0,r*1.0),r*.30,.0004,12));aadd(nm,BLACK,rod((0,0,0),(0,-L,0),r*.62,.001,14))
    y0=-r*.34
    if tip:
        def f(p):
            t=np.clip((-p[:,1]-.004)/(L-.004-r*.8),0,1);R=r*(1-.16*t);q=p.copy();q[:,1]=p[:,1]+.004+t*(L-.004-r*.8);d=np.sqrt((q[:,0]*1.06)**2+q[:,1]**2+q[:,2]**2)-R;return smax(d,p[:,1]-y0,.0016)
        asdf(nm,SHELL,f,(-r-.003,-L-.004,-r-.003),(r+.003,.002,r+.003),.0009,2600)
        aadd(nm,BLACK,rod((0,y0-.007,-r*1.0),(0,y0-.007,r*1.0),.0011,.0002,8))
    else:
        def f(p):
            t=np.clip(-p[:,1]/L,0,1);R=r*(1.03-.09*t);d=np.sqrt((p[:,0]*1.04)**2+p[:,2]**2)-R;d=smax(d,p[:,1]-y0,.0016);d=smax(d,-(p[:,1]+L-r*.36),.0016);return smax(d,-np.maximum(np.abs(p[:,2])-r*.55,np.maximum(p[:,0]+r*.35,-(p[:,1]+L-r*1.5))),.0014)
        asdf(nm,SHELL,f,(-r-.003,-L-.002,-r-.003),(r+.003,.002,r+.003),.0009,2600)
for i in range(4):
    for k in range(3):seg(f'f{i}{k}',FL[i][k],FR[i],k==2)
    aadd(h,BLACK,rod((0,FY[i]+.008,FZ[i]),(0,FY[i],FZ[i]),FR[i]*.7,.001,14))
TL=(.034,.031,.027);TR=.0098
aadd(h,BLACK,rod((.0,-.030,.020),(-.004,-.036,.037),.0095,.002));aadd(h,SHELL,rod((.0,-.026,.026),(.0,-.043,.030),.0088,.003))
for k in range(3):seg(f't{k}',TL[k],TR,k==2)
FN={}
for side,s in(('l',1),('r',-1)):
    m=V(s,1,1)
    node(side+'upper','torso',SH*m);node(side+'fore',side+'upper',[0,-L1,0]);node(side+'hand',side+'fore',[0,-L2,0])
    for i in range(4):
        node(f'{side}f{i}0',side+'hand',[s*.002,FY[i],FZ[i]]);node(f'{side}f{i}1',f'{side}f{i}0',[0,-FL[i][0],0]);node(f'{side}f{i}2',f'{side}f{i}1',[0,-FL[i][1],0])
    node(side+'t0',side+'hand',[s*-.004,-.036,.036]);node(side+'t1',side+'t0',[0,-TL[0],0]);node(side+'t2',side+'t1',[0,-TL[1],0])
    for n,mt,(v,t,nn) in ARM:add(side+n,mt,(v*m,t if s>0 else t[:,::-1],nn*m))
# ================= ambient occlusion, baked per moving part =================
by={}
for nd,mt,g in PARTS:by.setdefault(nd,[]).append((mt,g))
out=[];blob=bytearray();tot=0
N=48 if Q<=1 else 16
u=rng.random((N,2));ph=2*np.pi*u[:,0];ct=np.sqrt(1-u[:,1]);st=np.sqrt(u[:,1]);D=np.stack([np.cos(ph)*st,np.sin(ph)*st,ct],1)
def pad():
    while len(blob)%4:blob.append(0)
for nd,L_ in by.items():
    vv=np.concatenate([g[0] for _,g in L_]);k=0;tt=[]
    for _,g in L_:tt.append(g[1]+k);k+=len(g[0])
    tm=trimesh.Trimesh(vv,np.concatenate(tt),process=False);ray=trimesh.ray.ray_pyembree.RayMeshIntersector(tm) if hasattr(trimesh.ray,'ray_pyembree') else tm.ray
    mats={}
    for mt,g in L_:mats.setdefault(mt,[]).append(g)
    for mt,gs in mats.items():
        k=0;T=[]
        for g in gs:T.append(g[1]+k);k+=len(g[0])
        v=np.concatenate([g[0] for g in gs]);n=np.concatenate([g[2] for g in gs]);t=np.concatenate(T);n=n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
        a=np.where(np.abs(n[:,2:3])<.9,V(0,0,1)[None],V(1,0,0)[None]);x=np.cross(a,n);x/=np.linalg.norm(x,axis=1)[:,None];y=np.cross(n,x);ao=np.zeros(len(v))
        for d in D:
            dr=x*d[0]+y*d[1]+n*d[2];
            loc,ir,_=ray.intersects_location(v+n*.0012,dr,multiple_hits=False);dist=np.full(len(v),1.);dist[ir]=np.linalg.norm(loc-(v+n*.0012)[ir],axis=1);ao+=np.clip(dist/.10,0,1)**.6
        ao/=N;lo=v.min(0);hi=v.max(0);sc=np.maximum(hi-lo,1e-6)
        q=np.zeros((len(v),4),np.uint16);q[:,:3]=np.round((v-lo)/sc*65535);nb=np.zeros((len(v),4),np.int8);nb[:,:3]=np.round(n*127);nb[:,3]=np.round(ao*127)
        pad();o0=len(blob);blob+=q.tobytes();o1=len(blob);blob+=nb.tobytes();big=len(v)>65535;pad();o2=len(blob);blob+=t.astype(np.uint32 if big else np.uint16).tobytes()
        out.append(dict(node=nd,mat=mt,nv=len(v),ni=int(t.size),lo=[round(float(c),6) for c in lo],sc=[round(float(c),6) for c in sc],p=o0,n=o1,i=o2,b=int(big)));tot+=len(t)
import os
import base64;M=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../shared/media/');json.dump({'mesh':base64.b64encode(bytes(blob)).decode()},open(M+'mesh.json','w'));json.dump(dict(nodes=NODES,meshes=out),open(M+'robot.json','w'),separators=(',',':'))
print('tris',tot,'MB',len(blob)/1e6,'meshes',len(out))
