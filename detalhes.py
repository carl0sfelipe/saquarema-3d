"""Detalhes de Saquarema: terreno fino, ruas, lajes, igreja (planta do OpenStreetMap, volumes por fotos), escadaria, cemiterio e dia de campeonato.
Mesmos eixos do assar.py (x oeste, z norte); o exporta.py gira tudo no fim."""
import json,math
import numpy as np,shapely
from shapely.geometry import LineString,Point
A={};exec(open('assar.py').read().split("perto=grade(")[0],A)
altura,costa,terra,praia,pedra,mata,MORRO,ilhas,xy=[A[k] for k in 'altura costa terra praia pedra mata MORRO ilhas xy'.split()]
_alt=altura;RM=math.atan2(29.5,38.7);CO,SI=math.cos(RM),math.sin(RM);YI=22.6
def altura(X,Z):  # o relevo de satelite mede o topo da igreja; aqui o adro volta a ficar plano, e a escada desce a partir dele
    H,sd,ar,m,G=_alt(X,Z);u=(X-1430.4)*CO+(Z-220.7)*SI;v=-(X-1430.4)*SI+(Z-220.7)*CO;d=np.hypot(np.maximum(np.maximum(-26-u,u-27),0),np.maximum(np.abs(v)-14,0));k=np.clip((d-1)/38,0,1);k=k*k*(3-2*k)
    return np.where(d<39,(YI-.2)*(1-k)+np.minimum(H,YI-.2-d*.07)*k,H),sd,ar,m,G
lin=lambda c:(np.asarray(c,float)/255.)**2.2
h=lambda x:lin([x>>16&255,x>>8&255,x&255])
rng=np.random.default_rng(7)
def ruido(X,Z,e,s=0):
    X=X/e+s*17.3;Z=Z/e+s*9.1;i,j=np.floor(X),np.floor(Z);f,g=X-i,Z-j;f=f*f*(3-2*f);g=g*g*(3-2*g)
    r=lambda a,b:np.modf(np.abs(np.sin(a*127.1+b*311.7+s*3.7)*43758.5453))[0]
    return (r(i,j)*(1-f)+r(i+1,j)*f)*(1-g)+(r(i,j+1)*(1-f)+r(i+1,j+1)*f)*g
fbm=lambda X,Z,e,s=0:sum(ruido(X,Z,e/2**k,s+k)/2**k for k in range(4))/1.875
def mix(a,b,t):t=np.clip(t,0,1)[:,None];return a*(1-t)+b*t
def rocha(X,Z):  # granito em lajes inclinadas, com veios ferrugem, como nas fotos do costao
    q=X*.8+Z*.6+14*fbm(X,Z,40,3);b=np.abs(np.modf(q/7.5)[0]*2-1);n=fbm(X,Z,9,5);C=mix(h(0x6F675C)[None],h(0xA99C86)[None],b*.6+n*.5);C=mix(C,h(0x9A6F45)[None],(fbm(X,Z,18,8)-.55)*3);return C,b*.9+n*1.1-1
def alt1(x,z):return float(altura(np.array([x]),np.array([z]))[0][0])
def malha(xs,zs,V,C,keep):
    W=len(xs);J,I=np.meshgrid(np.arange(len(zs)-1),np.arange(W-1),indexing='ij');q=(J*W+I).ravel();k=keep[q]|keep[q+1]|keep[q+W]|keep[q+W+1];q=q[k]
    T=np.r_[np.c_[q,q+W,q+1],np.c_[q+1,q+W,q+W+1]];u=np.unique(T);m=np.zeros(len(V),int);m[u]=np.arange(len(u));V,C,T=V[u],C[u],m[T]
    F=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);b=F[:,1]<0;T[b]=T[b][:,[0,2,1]];F[b]*=-1;N=np.zeros_like(V)
    for i in range(3):np.add.at(N,T[:,i],F)
    return V,N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9),C,T
def poe(P,nome,r):p=P[nome] if nome in P else None;p.v,p.n,p.c,p.t=r
def terreno(P,Peca):
    p=6;xs=np.arange(-2400,2101,p);zs=np.arange(-30,901,p);X,Z=[a.ravel().astype(float) for a in np.meshgrid(xs,zs)];H,sd,ar,m,G=altura(X,Z)
    n=fbm(X,Z,60);n2=fbm(X,Z,14,2);dp=shapely.distance(G,praia);C=mix(h(0x5F6F3C)[None],h(0x9B927C)[None],(n-.35)*2.2)*(.8+.4*n2[:,None])
    r=mix(h(0x4C5E2A)[None],h(0x7F8A4A)[None],n2*1.3-.2);C=mix(C,r,np.where((m<.5)&(sd>40)&(sd<112+25*np.sin(X/90)),1.,0));mt=shapely.contains(mata,G);C=mix(C,h(0x2F4520)[None],mt*1.)
    s=mix(h(0xE2D6BE)[None],h(0xCDBD9E)[None],n2);s=mix(s,h(0xA38F6E)[None],1-(H-.25)/1.5);a=((dp<1)|(ar&(sd<46)))&(sd>-60);C=mix(C,s,a*np.clip(1-(dp-1)/6,0,1));C=np.where((a&(sd<46))[:,None],s,C)
    mo=m>.5;gr=mix(h(0x4F6E27)[None],h(0x7D8B3C)[None],n*1.4-.2);cr,dh=rocha(X,Z);k=np.clip(1-(np.minimum(shapely.distance(G,pedra),np.maximum(sd-20,0))-2-8*(n2-.5))/7,0,1)
    cm=np.clip(gr*(1-k[:,None])+cr*k[:,None],0,1);C=np.where((mo&~(dp<1))[:,None],cm,C);H=H+np.where(mo&(dp>4)&(sd>0),dh*k*1.1+(n2-.5)*.5*(1-k)*np.clip((np.hypot(X-1430,Z-221)-36)/20,0,1),0)
    du=np.hypot(X-1430,Z-221);H=H-np.where(du<34,(n2-.5)*.5*(1-k),0)*0;H=H+np.where(a&(sd>14),(n2-.5)*.35,0);poe(P,'terreno',malha(xs,zs,np.c_[X,H,Z],np.clip(C,0,1),sd>-1.5))
def lajes(P):
    R=[];n0=0
    for i,p in enumerate(ilhas):
        x0,z0,x1,z1=p.bounds;e=1.4 if p.area>150 else 1.;xs=np.arange(x0-5,x1+5,e);zs=np.arange(z0-5,z1+5,e);X,Z=[a.ravel() for a in np.meshgrid(xs,zs)];G=shapely.points(X,Z);d=shapely.distance(G,p.exterior);sd=np.where(shapely.contains(p,G),d,-d)
        hm=2.6 if p.area>900 else 1.4 if p.area>150 else .9;C,dh=rocha(X*1.6,Z*1.6);f=fbm(X,Z,16,i);H=np.where(sd<0,sd*.55,np.minimum(.75*np.maximum(sd,0)**.8,hm)*(.45+.9*f)+dh*.42*np.clip(sd/3,0,1)+.12)
        C=C*mix(np.array([[.28,.27,.22]]),np.ones((1,3)),(H-.1)/1.1);C=mix(C,h(0x77744A)[None],(H-hm*.85)*.5*(f>.6));v,n,c,t=malha(xs,zs,np.c_[X,H,Z],np.clip(C,0,1),sd>-3.5);R.append((v,n,c,t+n0));n0+=len(v)
    poe(P,'lajes',[np.concatenate(x) for x in zip(*R)])
def fita(p,pts,larg,col,dy=.12,passo=5,fora=None):
    L=LineString(pts);n=max(2,int(L.length/passo)+1);S=[L.interpolate(i/(n-1),True) for i in range(n)];Q=np.array([(s.x,s.y) for s in S]);D=np.gradient(Q,axis=0);D/=np.maximum(np.linalg.norm(D,axis=1,keepdims=True),1e-9);N=np.c_[-D[:,1],D[:,0]]
    a,b=Q+N*larg/2,Q-N*larg/2;A_,B_,M=[altura(q[:,0],q[:,1])[0] for q in(a,b,Q)];y=np.maximum(np.maximum(A_,B_),M)+dy
    for i in range(n-1):
        if fora and (fora(Q[i]) or fora(Q[i+1])):continue
        p.quad((a[i][0],y[i],a[i][1]),(a[i+1][0],y[i+1],a[i+1][1]),(b[i+1][0],y[i+1],b[i+1][1]),(b[i][0],y[i],b[i][1]),col)
def ruas(Peca):
    p=Peca('ruas');fora=lambda q:not(-2000<q[0]<2050 and 40<q[1]<860) or not terra.contains(Point(q)) or costa.distance(Point(q))<34 or praia.distance(Point(q))<1.5 or MORRO.contains(Point(q)) and costa.distance(Point(q))<60
    for r in json.load(open('fontes/ruas.json')):
        t=r['tags'];k=t['highway'];w=dict(primary=11,secondary=10,tertiary=9,residential=7,unclassified=6.5,service=4).get(k,2.6);col=h(0x6B6A68) if t.get('surface')=='asphalt' or w>8 else h(0xA39C90)
        if w>5:fita(p,[xy(g['lat'],g['lon']) for g in r['geometry']],w+3,h(0xBDB7AB),.07,6,fora)
        fita(p,[xy(g['lat'],g['lon']) for g in r['geometry']],w,col,.14,6,fora)
def igreja(P,Peca):
    P.pop('igreja');p=Peca('igreja');rm=math.atan2(29.5,38.7);co,si=math.cos(rm),math.sin(rm);Y=22.6
    W=lambda u,y,v:(1430.4+co*u-si*v,Y+y,220.7+si*u+co*v)
    br,ped,tel,te2,az,vi,ci=h(0xF4F1EA),h(0xA89F8E),h(0xB5512F),h(0x93402A),h(0x1E4FA3),h(0x25313A),h(0xCFC9BC)
    def q(a,b,c,d,col):p.quad(W(*a),W(*b),W(*c),W(*d),col)
    def cx(u0,u1,y0,y1,v0,v1,col):
        q((u1,y0,v0),(u1,y0,v1),(u1,y1,v1),(u1,y1,v0),col);q((u0,y0,v1),(u0,y0,v0),(u0,y1,v0),(u0,y1,v1),col);q((u0,y0,v0),(u1,y0,v0),(u1,y1,v0),(u0,y1,v0),col);q((u1,y0,v1),(u0,y0,v1),(u0,y1,v1),(u1,y1,v1),col);q((u0,y1,v0),(u1,y1,v0),(u1,y1,v1),(u0,y1,v1),col);q((u0,y0,v1),(u1,y0,v1),(u1,y0,v0),(u0,y0,v0),col)
    def agua2(u0,u1,v0,v1,y,alt,b=.55,frente=True):  # telhado de duas aguas com fiadas de telha
        m=(v0+v1)/2
        for a,s in((v0-b,1),(v1+b,-1)):
            n=int(abs(m-a)/.55)
            for i in range(n):
                f,g=i/n,(i+1)/n;va,vb=a+(m-a)*f,a+(m-a)*g;ya,yb=y-.15+(alt+.15)*f,y-.15+(alt+.15)*g;q((u0-b,ya+.09,va),(u1+(0 if frente else b),ya+.09,va),(u1+(0 if frente else b),yb,vb),(u0-b,yb,vb),tel if i%2 else te2)
        q((u0,y,v0),(u0,y,v1),(u0,y+alt,m),(u0,y+alt,m),br);q((u1,y,v1),(u1,y,v0),(u1,y+alt,m),(u1,y+alt,m),br);cx(u0-b,u1,y+alt-.05,y+alt+.16,m-.16,m+.16,te2)
    def arco(u,y0,y1,v,l,col,d=0,n=8):  # vao com topo em arco na face da frente
        r=l/2;pts=[(y0,v-r),(y0,v+r)]+[(y1-r*.45+r*.45*math.sin(t),v+r*math.cos(t)) for t in np.linspace(0,math.pi,n)];c=((y0+y1)/2,v)
        for i in range(len(pts)):a,b=pts[i],pts[(i+1)%len(pts)];q((u+d,*c),(u+d,*a),(u+d,*b),(u+d,*b),col)
    def janela(u,y,v,l=1.35,a=2.1):
        arco(u,y-.2,y+a+.28,v,l+.5,ped,.05);arco(u,y,y+a,v,l,vi,.09)
        for k in range(1,4):cx(u+.1,u+.14,y,y+a-.1,v-l/2+l*k/4-.03,v-l/2+l*k/4+.03,br)
        for k in range(1,6):cx(u+.1,u+.14,y+a*k/6-.03,y+a*k/6+.03,v-l/2+.05,v+l/2-.05,br)
        cx(u,u+.3,y+a+.45,y+a+.6,v-l/2-.35,v+l/2+.35,br)
    def porta(u,v,l,a):
        arco(u,0,a+.35,v,l+.75,ped,.05);arco(u,0,a,v,l,az,.1);cx(u+.1,u+.14,0,a-.1,v-.04,v+.04,h(0x15396F));cx(u,u+.32,a+.6,a+.78,v-l/2-.6,v+l/2+.6,br)
    def janlado(u,y,v,s,l=1.1,a=1.7,col=vi):q((u-l/2,y,v+s*.06),(u+l/2,y,v+s*.06),(u+l/2,y+a,v+s*.06),(u-l/2,y+a,v+s*.06),col);[cx(u-l/2-.1,u+l/2+.1,yy,yy+.12,v-.1,v+.1,ped) for yy in(y-.12,y+a)]
    cx(-25,26.5,-7,0,-13,13,ci);cx(-24.4,26,0,.02,-12.5,12.5,h(0xB9B2A6))
    # nave, capela-mor, sacristia e alas baixas
    cx(5.3,22,0,10.4,-5.5,8.4,br);agua2(5.3,21.7,-5.5,8.4,10.4,3.5);cx(-8,5.3,0,7.2,-4.6,7.2,br);agua2(-8,5.3,-4.6,7.2,7.2,2.7);cx(-24,-8,0,4.6,-6,6.6,br);agua2(-24,-8,-6,6.6,4.6,2.2)
    for v0,v1 in((-10.5,-4.6),(7.2,10.6)):
        cx(-20,4,0,3.7,min(v0,v1),max(v0,v1),br);f=v0 if v0<0 else v1;d=v1 if v0<0 else v0
        for i in range(7):a,b=i/7,(i+1)/7;s=-.45 if f<0 else .45;q((-20.4,3.6+1.7*a,f+s+(d-f-s)*a),(4.3,3.6+1.7*a,f+s+(d-f-s)*a),(4.3,3.6+1.7*b,f+s+(d-f-s)*b),(-20.4,3.6+1.7*b,f+s+(d-f-s)*b),tel if i%2 else te2)
        for u in(-17,-12.5,-8,-3.5,1):janlado(u,1.3,f,-1 if f<0 else 1,1.,1.3)
    for u in(8,12.5,17.5):janlado(u,6.6,8.4,1);
    for u in(8,12):janlado(u,6.6,-5.5,-1)
    janlado(14.5,0,8.4,1,1.8,3.2,az);cx(5.1,22.1,10.2,10.55,-5.8,8.75,br)
    # fachada: cornija, frontao com volutas e cruz, portas e janelas
    F=22.;cx(F,F+.35,10.1,10.55,-5.5,8.8,br);cx(F,F+.22,10.55,10.8,-5.5,8.8,ci);m=1.45
    for a,b in(((10.8,-5.4),(15.2,m)),((15.2,m),(10.8,8.4))):q((F,10.8,a[1]),(F,10.8,b[1]),(F,b[0],b[1]),(F,a[0],a[1]),br);q((F-.6,b[0],b[1]),(F-.6,a[0],a[1]),(F-.6,10.8,a[1]),(F-.6,10.8,b[1]),br)
    for s,b in((-1,-5.4),(1,8.4)):
        for i in range(9):f,g=i/9,(i+1)/9;o=lambda t:.28+.22*math.sin(t*9.4);va,vb=b+(m-b)*f,b+(m-b)*g;ya,yb=10.8+4.4*f,10.8+4.4*g;q((F-.7,ya+o(f),va),(F+.3,ya+o(f),va),(F+.3,yb+o(g),vb),(F-.7,yb+o(g),vb),ci);q((F+.3,ya-.1,va),(F+.3,yb-.1,vb),(F+.3,yb+o(g),vb),(F+.3,ya+o(f),va),br)
        cx(F-.7,F+.3,11.1,12.,b-s*-.15-.35,b-s*-.15+.35,br);cx(F-.7,F+.3,13.3,14.1,(b+m)/2-.4,(b+m)/2+.4,br)
    arco(F,11.7,12.5,m,.75,vi,.06);cx(F-.6,F+.3,15.1,15.9,m-.45,m+.45,br);cx(F-.25,F-.05,15.9,18.3,m-.1,m+.1,h(0x4A443B));cx(F-.25,F-.05,17.2,17.42,m-.75,m+.75,h(0x4A443B))
    porta(F,m,2.4,4.1);[janela(F,6.2,m+v) for v in(-3.4,0,3.4)];cx(F,F+.25,0,.7,-5.5,8.6,ci)
    for v in(8.35,-5.3):cx(F-.4,F+.28,0,10.3,v-.35,v+.35,br)
    # torre com sino, cupula e pinaculos
    a,b,c,d=15.6,22.05,-11.6,-5.45;cx(a,b,0,18.6,c,d,br);porta(b,-8.5,1.5,3.6);janela(b,6.2,-8.5,1.35,2.1);janlado(18.8,6.4,c,-1)
    for y,e in((10.2,.35),(10.55,.2),(18.3,.55),(18.65,.35)):cx(a-e,b+e,y,y+.32,c-e,d+e,br if e>.3 else ci)
    for u,v in((a,c),(b,c),(a,d),(b,d)):cx(u-.42,u+.42,0,18.3,v-.42,v+.42,br);cx(u-.35,u+.35,18.9,19.5,v-.35,v+.35,br);lathe(p,W,u,v,[(.32,19.5),(.38,19.9),(.12,20.5),(0,21.)],6,br)
    arco(b,11.9,16.4,-8.5,1.5,vi,.45);cx(b,b+.4,11.5,11.8,-9.6,-7.4,br)
    for v,s in((c,-1),(d,1)):janlado(18.8,11.9,v+s*.42,s,1.5,4.2,vi)
    q((a-.44,11.9,-9.25),(a-.44,11.9,-7.75),(a-.44,16.2,-7.75),(a-.44,16.2,-9.25),vi);lathe(p,W,b+.05,-8.5,[(.02,14.9),(.25,14.7),(.4,14),(.6,13.4)],10,h(0x6B5A33))
    lathe(p,W,(a+b)/2,(c+d)/2,[(3.35,18.95),(3.3,19.15),(2.9,19.65),(2.1,20.2),(1.2,20.55),(.95,20.7),(.9,20.95),(.62,21.3),(.5,22.4),(.36,23.4),(.2,23.75),(0,23.85)],20,br)
    # adro, escadaria e luminarias
    g=lambda u,v:alt1(W(u,0,v)[0],W(u,0,v)[2])-Y
    L=92;ys=[];top=-.02
    for i in range(L):
        u=26+i*.75;ys.append([u,max(g(u+a,v) for v in(-2.4,1.5,5.2) for a in(-3,0,3))+.22 if i else -.02])
    for i in range(L-2,-1,-1):ys[i][1]=min(-.02,max(ys[i][1],ys[i+1][1]))
    for i,(u,y) in enumerate(ys):
        cx(u,u+.76,y-1.6,y,-1.7,4.6,h(0xD9D3C6) if i%9 else ci)
        for v in(-2.05,4.6):cx(u,u+.76,y-1.8,y+.75,v,v+.35,br)
        if i%14==4:
            for v in(-1.88,4.78):cx(u-.09,u+.09,y+.7,y+4.2,v-.09,v+.09,az);lathe(p,W,u,v,[(.02,y+4.75),(.24,y+4.55),(.24,y+4.3),(.02,y+4.15)],8,h(0xFFF6DC))
    for u0,u1,v0,v1 in((24.5,26.5,-13,-2.1),(24.5,26.5,5,13)):
        cx(26.2,26.5,0,.95,v0,v1,br)
    for v in(-13,12.7):cx(-25,26.5,0,.8,v,v+.3,br)
    # cemiterio, do lado oposto da escadaria
    ce=Peca('cemiterio');gx=0
    for i in range(24):
        for j in range(17):
            u,v=-29-i*1.75,-18+j*2.5+(i%2)*.4;x,_,z=W(u,0,v)
            if costa.distance(Point(x,z))<27 or rng.random()<.14 or j%6==5:continue
            y=alt1(x,z)+.1;t=rng.random();k=[br,br,h(0xC9CCCC),h(0xDCE4E6),h(0xE4DFD2)][int(rng.integers(5))];H=.35+.4*t if t<.93 else 1.7;ce.caixa(x,y-.7,z,2.,.95,H+.7,rm,k,k)
            if t>.45:ce.caixa(x+co*.7,y+H,z+si*.7,.1,.1,.95,rm,br,br);ce.caixa(x+co*.7,y+H+.55,z+si*.7,.1,.55,.1,rm,br,br)
def lathe(p,W,u,v,R,n,col):
    for (r0,y0),(r1,y1) in zip(R,R[1:]):
        for i in range(n):a,b=2*math.pi*i/n,2*math.pi*(i+1)/n;f=lambda r,y,t:W(u+r*math.cos(t),y,v+r*math.sin(t));p.quad(f(r0,y0,a),f(r0,y0,b),f(r1,y1,b),f(r1,y1,a),col)
def campeonato(Peca,pt):
    """Montagem inventada, no tamanho tipico de uma etapa, sem marca nenhuma."""
    p=Peca('palanque');tn=Peca('tendas_evento');rd=Peca('roda_gigante');bd=Peca('bandeiras');br,me,az,am,co_,md=h(0xF3F1EA),h(0x8D949A),h(0x0B6A75),h(0xF0B429),h(0xE4572E),h(0xB08A5B)
    def base(x0,d):  # ponto na areia a d metros da agua, com a direcao da costa
        s=costa.project(Point(x0,150));a,b,c=[costa.interpolate(s+k) for k in(0,-25,25)];t=np.array([c.x-b.x,c.y-b.y]);t/=np.linalg.norm(t);n=np.array([-t[1],t[0]]);n=n if n[1]>0 else -n;q=np.array([a.x,a.y])+n*d;return q,t,n,math.atan2(t[1],t[0])
    q,t,n,yaw=base(150,40);y=alt1(*q);L=lambda u,v:q+t*u+n*v
    def bx(P,u,v,y0,w,d,hh,c):x=L(u,v);P.caixa(x[0],y0,x[1],w,d,hh,yaw,c,c)
    niv=3.1
    for k in range(3):
        l=44-k*12;bx(p,0,0,y+.6+niv*k,l,10,.22,md)
        for i in range(int(l/4)+1):
            for v in(-4.9,0,4.9):bx(p,-l/2+i*4,v,y-1 if k==0 else y+.6+niv*(k-1),.12,.12,niv+(1.6 if k==0 else 0),me)
        bx(p,0,-4.95,y+.8+niv*k,l,.06,1.05,[az,co_,am][k]);bx(p,0,4.95,y+.8+niv*k,l,.06,niv-.3,br)
        for i in range(int(l/4)):bx(p,-l/2+2+i*4,-4.92,y+1.9+niv*k,.05,.05,niv-1.3,me)
    for i in range(5):x=L(-8+i*4,0);p.caixa(x[0],y+.6+niv*3-.2,x[1],4.2,10.6,.12,yaw,br,br,2.7,.1)
    for s in(-1,1):
        for i in range(5):x=L(s*(9.5+i*3),0);p.caixa(x[0],y+.6+niv*2,x[1],3,9,.1,yaw,br,br,1.6,.05) if i<2 else None
    for k in range(5):bx(p,31,-1,y-.5+2.7*k,5.5,5.5,.2,md);[bx(p,31+a,-1+b,y-1,.14,.14,14.2,me) for a in(-2.7,2.7) for b in(-2.7,2.7)] if k==0 else bx(p,31,-3.72,y-.3+2.7*k,5.5,.06,1.,[az,co_,am,az][k-1])
    x=L(31,-1);p.caixa(x[0],y+13.2,x[1],6,6,.1,yaw,br,br,2,.2);bx(p,-34,-3,y-1,12.6,.7,2.6,me);bx(p,-34,-3,y+1.6,12.6,.5,7.2,h(0x15191C));bx(p,-34,-3.3,y+1.9,12,.05,6.6,h(0x2C8FA3))
    for i in range(7):bx(p,-60,-4+i*.9,y-.6,20,.9,1.+i*.45,md if i%2 else me)
    for i in range(16):
        qq,tt,nn,ya=base(20-i*7.5 if i<8 else 215+(i-8)*7.5,47);yy=alt1(*qq);c=[br,az,br,am][i%4]
        for a,b in((-2.3,-2.3),(2.3,-2.3),(-2.3,2.3),(2.3,2.3)):z=qq+tt*a+nn*b;tn.caixa(z[0],yy-.6,z[1],.08,.08,3.1,ya,me,me)
        tn.caixa(qq[0],yy+2.4,qq[1],5,5,.35,ya,c,c,1.7,.05)
    qq,tt,nn,ya=base(290,52);yy=alt1(*qq);R=15.;cy=yy+R+3.5
    f=lambda r,a,o:(qq[0]+tt[0]*r*math.cos(a)+nn[0]*o,cy+r*math.sin(a),qq[1]+tt[1]*r*math.cos(a)+nn[1]*o);N=24
    def viga(a,b,w,c):
        a,b=np.array(a),np.array(b);d=b-a;d/=np.linalg.norm(d);u=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]);u/=np.linalg.norm(u);v=np.cross(d,u);K=[a+u*w+v*w,a-u*w+v*w,a-u*w-v*w,a+u*w-v*w];M=[k+b-a for k in K]
        for i in range(4):rd.quad(tuple(K[i]),tuple(K[(i+1)%4]),tuple(M[(i+1)%4]),tuple(M[i]),c)
    for o in(-1.1,1.1):
        for i in range(N):
            a,b=2*math.pi*i/N,2*math.pi*(i+1)/N;viga(f(R,a,o),f(R,b,o),.14,br);viga(f(R*.55,a,o),f(R*.55,b,o),.08,br)
            if i%2==0:viga(f(0,a,o),f(R,a,o),.07,br)
        for s in(-1,1):viga(f(0,0,o*1.6),(qq[0]+tt[0]*s*8+nn[0]*o*2.6,yy-.5,qq[1]+tt[1]*s*8+nn[1]*o*2.6),.28,az)
    for i in range(0,N,2):
        a=2*math.pi*i/N;c=f(R,a,0);k=[co_,am,az][i//2%3];rd.caixa(c[0],c[1]-2.1,c[2],1.7,1.7,1.1,ya,k,k);rd.caixa(c[0],c[1]-.1,c[2],2,2,.12,ya,k,k,.5,.05);[rd.caixa(c[0]+dx,c[1]-1,c[2]+dz,.06,.06,1,ya,br,br) for dx in(-.8,.8) for dz in(-.8,.8)]
    for i in range(34):
        qq,tt,nn,ya=base(-60+i*13,25+5*(i%2));yy=alt1(*qq);c=[az,co_,am,br][i%4];bd.caixa(qq[0],yy-.4,qq[1],.07,.07,5.2,ya,me,me);v=[(qq[0]+tt[0]*a,yy+b,qq[1]+tt[1]*a) for a,b in((0,1.3),(.95,1.5),(.85,4.4),(0,4.8))];bd.quad(*v,c)
    G=[]
    while len(G)<1700:
        x0=rng.normal(130,75) if rng.random()<.75 else rng.uniform(-150,420);qq,tt,nn,_=base(x0,float(np.clip(rng.gamma(2.2,6)+9,9,44)));yy=alt1(*qq)
        if yy>.5:G.append([round(-qq[0],1),round(yy,2),round(-qq[1],1)])
    pt['publico_campeonato']=G
def aplica(P,Peca,pt,casas8):
    a=[]
    for i,t in enumerate(pt['arvores']):
        x,z=-t['p'][0],-t['p'][2];u=(x-1430.4)*CO+(z-220.7)*SI;v=-(x-1430.4)*SI+(z-220.7)*CO
        if MORRO.contains(Point(x,z)) and (math.hypot(u,v)<62 or abs(v-1.5)<16 and 0<u<115 or -75<u<-20 and abs(v)<32 or z<330 and i%5):continue
        t['p'][1]=round(alt1(x,z)-.2,2);a.append(t)
    pt['arvores']=a;terreno(P,Peca);lajes(P);ruas(Peca);igreja(P,Peca);import cidade;cidade.cidade(P,Peca,casas8);base=set(P);campeonato(Peca,pt);return {k:P.pop(k) for k in list(P) if k not in base}
