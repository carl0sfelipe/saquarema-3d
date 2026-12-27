"""Casas, predios, postes, carros e quiosques. Lugar e tamanho das casas: Overture Maps. Aparencia, altura, carros e postes: estimados."""
import json,math
import numpy as np
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree
import detalhes as D
h=D.h
class Monte:  # junta quadrilateros e calcula tudo de uma vez no fim
    def __init__(s):s.q=[];s.c=[]
    def quad(s,a,b,c,d,col):s.q.append((a,b,c,d));s.c.append(col)
    def base(s,x,y,z,yaw):
        co,si=math.cos(yaw),math.sin(yaw);return lambda u,yy,v:(x+u*co-v*si,y+yy,z+u*si+v*co)
    def cx(s,W,u0,u1,y0,y1,v0,v1,col,topo=None,baixo=False):
        a,b,c,d=(u0,v0),(u1,v0),(u1,v1),(u0,v1)
        for p,q in((a,b),(b,c),(c,d),(d,a)):s.quad(W(p[0],y0,p[1]),W(p[0],y1,p[1]),W(q[0],y1,q[1]),W(q[0],y0,q[1]),col)
        s.quad(*[W(p[0],y1,p[1]) for p in(a,d,c,b)],col if topo is None else topo)
        if baixo:s.quad(*[W(p[0],y0,p[1]) for p in(a,b,c,d)],col)
    def fecha(s,p):
        Q=np.array(s.q,float);n=np.cross(Q[:,2]-Q[:,0],Q[:,3]-Q[:,1]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);k=len(Q);i=np.arange(k)*4
        T=np.r_[np.c_[i,i+1,i+2],np.c_[i,i+2,i+3]];V=Q.reshape(-1,3);ar=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1)
        p.v,p.n,p.c,p.t=V,np.repeat(n,4,0),np.repeat(np.array(s.c),4,0),T[ar>1e-6]
VI,MO,FE=h(0x2B3A44),h(0xEFEBE2),h(0x4C5054)
PAR=[h(x) for x in(0xF4F0E6,0xF1E6CF,0xE9D8B8,0xE6C79C,0xDDE3DF,0xC9D8D6,0xE8BFA6,0xD9A98A,0xF7F5F0,0xE3DCCB,0xC7B79C,0xF0DFA8)]
TEL=[h(x) for x in(0xB0623F,0x9C5338,0xBC7550,0x8A5443)];LAJ=[h(x) for x in(0xB0AEAA,0xC2BEB4,0x9A9790)];POR=[h(x) for x in(0x6B4427,0x8A5A33,0xE8E4DA,0x3A5F7A,0x4F6B4A)]
def casa(m,g,frente,perto,r,longe=False):
    x,yb,z,w,d,an,yaw,al=g;an=int(an);W0=m.base(x,yb,z,yaw);H=an*2.9+.35;par=PAR[r.integers(len(PAR))];a,b=w/2,d/2
    telha=an<4 and al<.72 and min(w,d)<22;m.cx(W0,-a,a,-1.2,H,-b,b,par,LAJ[int(al*29)%3]);m.cx(W0,-a-.05,a+.05,-1.2,.3,-b-.05,b+.05,par*.55)
    # telhado de quatro aguas com beiral, ou laje com platibanda e caixa-d'agua
    if telha:
        t=TEL[int(al*37)%4]*r.uniform(.85,1.1);e=.6;A,C=a+e,b+e;q=min(2.7,min(A,C)*.42);f=A>=C;rr=min(A,C)*(.98 if r.random()<.6 else .02);y=H-.02
        m.cx(W0,-A,A,H-.16,H+.0,-C,C,MO*.9,None,True);e1,e2=((-A+rr,0),(A-rr,0)) if f else ((0,-C+rr),(0,C-rr));P=lambda p,yy=0:W0(p[0],y+yy,p[1]);c=[(-A,-C),(A,-C),(A,C),(-A,C)];E1,E2=P(e1,q),P(e2,q)
        for s_ in ([(P(c[0]),P(c[1]),E2,E1),(P(c[2]),P(c[3]),E1,E2),(P(c[1]),P(c[2]),E2,E2),(P(c[3]),P(c[0]),E1,E1)] if f else [(P(c[1]),P(c[2]),E2,E1),(P(c[3]),P(c[0]),E1,E2),(P(c[0]),P(c[1]),E1,E1),(P(c[2]),P(c[3]),E2,E2)]):m.quad(*s_,t)
    else:
        for u0,u1,v0,v1 in((-a,a,-b,-b+.15),(-a,a,b-.15,b),(-a,-a+.15,-b,b),(a-.15,a,-b,b)):m.cx(W0,u0,u1,H,H+.75,v0,v1,par*.96)
        if min(w,d)>5:
            u,v=r.uniform(-a+2,a-2),r.uniform(-b+2,b-2);k=1.6 if an<3 else 2.6;m.cx(W0,u-k,u+k,H,H+(1. if an<3 else 2.6),v-k*.8,v+k*.8,par*.9);n=8;ro=.75;az=h(0x2F6FA8) if r.random()<.7 else h(0xD8D8D2);y0=H+(1. if an<3 else 2.6)
            for i in range(n):p,q=2*math.pi*i/n,2*math.pi*(i+1)/n;f=lambda t,y,k_:W0(u+ro*k_*math.cos(t),y,v+ro*k_*math.sin(t));m.quad(f(p,y0,.85),f(p,y0+1.05,1),f(q,y0+1.05,1),f(q,y0,.85),az);m.quad(f(p,y0+1.05,1),f(p,y0+1.3,.0),f(q,y0+1.3,.0),f(q,y0+1.05,1),az*1.1)
    # quatro faces: a da rua ganha porta, garagem e varanda
    for k in range(4):
        L,T=(w,d) if k%2==0 else (d,w);W=m.base(x,yb,z,yaw+k*math.pi/2);o=-T/2;fr=k==frente;n=max(1,int(L/(3.1 if an<4 else 2.9)))
        if not perto and not fr and (longe or k!=(frente+1)%4):continue
        var=fr and an>1 and r.random()<(.55 if an<4 else .95);vv=r.random()<.5
        for f in range(an):
            y=.35+f*2.9
            for i in range(n):
                u=(i-(n-1)/2)*L/n
                if fr and f==0 and i==n//2:c=POR[r.integers(5)];m.quad(W(u-.48,.3,o-.05),W(u+.48,.3,o-.05),W(u+.48,2.45,o-.05),W(u-.48,2.45,o-.05),c);m.cx(W,u-.9,u+.9,2.6,2.72,o-.8,o,MO) if perto else None;continue
                if fr and f==0 and i==0 and n>2:c=h(0xB9BDBE) if vv else POR[1];m.quad(W(u-1.25,.3,o-.05),W(u+1.25,.3,o-.05),W(u+1.25,2.5,o-.05),W(u-1.25,2.5,o-.05),c);continue
                if r.random()<.1:continue
                pv=var and f>0;l=.95 if pv else .62 if L/n<3.4 else .8;y0,y1=y+(.05 if pv else .95),y+2.2
                if perto:m.quad(W(u-l-.1,y0-.1,o-.03),W(u+l+.1,y0-.1,o-.03),W(u+l+.1,y1+.1,o-.03),W(u-l-.1,y1+.1,o-.03),MO)
                m.quad(W(u-l,y0,o-.06),W(u+l,y0,o-.06),W(u+l,y1,o-.06),W(u-l,y1,o-.06),VI*r.uniform(.7,1.7))
                if perto:
                    m.quad(W(u-.03,y0,o-.08),W(u+.03,y0,o-.08),W(u+.03,y1,o-.08),W(u-.03,y1,o-.08),MO)
                    if not pv:m.cx(W,u-l-.15,u+l+.15,y0-.17,y0-.08,o-.2,o,MO)
                    if not fr and an>2 and r.random()<.2:m.cx(W,u-.4,u+.4,y0-.85,y0-.3,o-.35,o,h(0xDCDCD6),None,True)
            if var and f>0:
                s=L/2-.3;m.cx(W,-s,s,y-.18,y,o-1.35,o,MO,None,True);g_=h(0x9FBFC4) if vv else MO*.93
                for u0,u1,v0,v1 in((-s,s,o-1.35,o-1.3),(-s,-s+.05,o-1.35,o),(s-.05,s,o-1.35,o)):m.cx(W,u0,u1,y,y+.95,v0,v1,g_)
                m.cx(W,-s-.03,s+.03,y+.95,y+1.02,o-1.4,o-1.28,FE)
def cidade(P,Peca,g8):
    r=np.random.default_rng(11);R=[];LG=[];NO=[]
    for e in json.load(open('fontes/ruas.json')):
        t=e['tags'];k=t['highway'];L=LineString([D.xy(g['lat'],g['lon']) for g in e['geometry']])
        if k in('footway','steps','pedestrian'):continue
        R.append(L);LG.append(dict(primary=11,secondary=10,tertiary=9,residential=7,unclassified=6.5,service=4).get(k,5));NO.append(k)
    T=STRtree(R);m=Monte();mu=Monte();P.pop('casas');pc=[]
    for g in g8:
        x,yb,z,w,d,an,yaw,al=g;pc.append(Point(x,z));i=int(T.nearest(Point(x,z)));L=R[i];q=L.interpolate(L.project(Point(x,z)));dx,dz=q.x-x,q.y-z;co,si=math.cos(yaw),math.sin(yaw);u,v=dx*co+dz*si,-dx*si+dz*co
        # faces: 0 olha para -v, 1 para +u, 2 para +v, 3 para -u
        k=(1 if u>0 else 3) if abs(u)/w>abs(v)/d else (2 if v>0 else 0);dc=D.costa.distance(Point(x,z));perto=dc<125 or (an>3 and dc<200);casa(m,g,k,perto,r,dc>210)
        T_=(d if k%2==0 else w)/2;L_=(w if k%2==0 else d)/2;folga=(abs(v) if k%2==0 else abs(u))-T_-LG[i]/2-1.3
        if folga>1.2 and an<4 and r.random()<.7:
            W=mu.base(x,yb,z,yaw+k*math.pi/2);f=min(folga,5);c=PAR[r.integers(len(PAR))]*.92;o=-T_-f;hm=r.uniform(1.3,2.1)
            for u0,u1 in((-L_,-1.5),(1.5,L_)):mu.cx(W,u0,u1,-1,hm,o,o+.16,c,MO)
            for u0 in(-L_,L_-.16):mu.cx(W,u0,u0+.16,-1,hm,o,-T_,c,MO)
            mu.cx(W,-1.45,1.45,.1,hm-.1,o+.05,o+.1,h(0x3E4A4F) if r.random()<.5 else h(0x7A5230))
    m.fecha(Peca('casas'));mu.fecha(Peca('muros'))
    # postes com fiacao e carros estacionados ao longo das ruas
    po=Monte();ca=Monte();CC=[h(x) for x in(0xE9E9E6,0xC9CCCE,0x33373A,0x8E1F1F,0x24508A,0xF2F2EE,0x6D7276,0xB9A27A)];con=h(0xB3AFA6);fio=h(0x23262A);ncar=0
    terra_ok=lambda p:-1900<p.x<1950 and 40<p.y<800 and D.terra.contains(p) and D.canal.lagoa.distance(p)>6 and D.costa.distance(p)>42 and D.praia.distance(p)>2 and not(D.MORRO.contains(p) and p.y<300)
    ctree=STRtree(pc);meio=np.array([math.hypot(g[3],g[4])/2 for g in g8])
    for L,lg,k in zip(R,LG,NO):
        if k=='service' or any(L.equals(l) for l in D.canal.pontes.values()):continue
        n=int(L.length/36);ant=None
        for i in range(n+1):
            s=min(L.length,18+i*36);a=L.interpolate(s);b=L.interpolate(min(L.length,s+1)) if s<L.length-1 else L.interpolate(s-1);t=np.array([b.x-a.x,b.y-a.y]);t=t/(np.linalg.norm(t) or 1)*(1 if s<L.length-1 else -1);nn=np.array([-t[1],t[0]]);p=np.array([a.x,a.y])+nn*(lg/2+.9)
            if not terra_ok(Point(p)):ant=None;continue
            y=D.alt1(*p);W=po.base(p[0],y,p[1],math.atan2(t[1],t[0]));po.cx(W,-.13,.13,-.5,8.6,-.13,.13,con);po.cx(W,-.06,.06,7.9,8.05,-1.,1.,h(0x6A5138));po.cx(W,-.04,.04,6.9,6.98,-2.2,0,FE);po.cx(W,-.12,.12,6.8,6.9,-2.7,-1.9,h(0xDAD8CC));pts=[W(0,8.1,v) for v in(-.9,0,.9)]+[W(0,6.6,-.18)]
            if ant and math.dist(ant[0],pts[0])<48:
                for A,B in zip(ant,pts):
                    A,B=np.array(A),np.array(B);S=[A+(B-A)*f-np.array([0,2.4*f*(1-f),0]) for f in(0,.25,.5,.75,1)]
                    for c,d in zip(S,S[1:]):po.quad(tuple(c),tuple(d),tuple(d+[0,.045,0]),tuple(c+[0,.045,0]),fio)
            ant=pts
        for i in range(int(L.length/9)):
            if r.random()<.72:continue
            s=4+i*9;a=L.interpolate(s);b=L.interpolate(s+1);t=np.array([b.x-a.x,b.y-a.y]);q=np.linalg.norm(t)
            if q<.5:continue
            t/=q;p=np.array([a.x,a.y])+np.array([-t[1],t[0]])*(lg/2-1.05)*(-1 if r.random()<.5 else 1);pt=Point(p)
            if not terra_ok(pt):continue
            carro(ca,p[0],D.alt1(*p)+.16,p[1],math.atan2(t[1],t[0]),CC[r.integers(8)],r);ncar+=1
    # estacionamento no pe da escadaria da igreja
    co,si=D.CO,D.SI
    for v,s in((-10,1),(13,-1)):
        for i in range(9):
            if r.random()<.25:continue
            u=97+i*2.9;x,z=1430.4+co*u-si*v,220.7+si*u+co*v
            if D.terra.contains(Point(x,z)):carro(ca,x,D.alt1(x,z)+.16,z,D.RM+math.pi/2+.2*s,CC[r.integers(8)],r);ncar+=1
    po.fecha(Peca('postes'));ca.fecha(Peca('carros'))
    # quiosques na beira da praia de Itauna
    qi=Monte();S=np.linspace(-520,760,11)
    for x0 in S:
        s=D.costa.project(Point(x0,200));a,b,c=[D.costa.interpolate(s+k) for k in(0,-15,15)];t=np.array([c.x-b.x,c.y-b.y]);t/=np.linalg.norm(t);n=np.array([-t[1],t[0]]);n=n if n[1]>0 else -n;p=np.array([a.x,a.y])+n*62
        if not D.terra.contains(Point(p)):continue
        W=qi.base(p[0],D.alt1(*p),p[1],math.atan2(t[1],t[0]));cor=[h(0xF1EEE4),h(0x2F6FA8),h(0xE0B13A),h(0x2B8C6B)][r.integers(4)];qi.cx(W,-3.5,3.5,-.8,.15,-5,2.5,h(0xA88762));qi.cx(W,-3,3,.15,1.1,-.6,-.4,cor);qi.cx(W,-3,3,.15,2.7,1.8,2.2,MO);[qi.cx(W,u-.1,u+.1,.15,2.7,-.6,2.,MO) for u in(-3,3)]
        ap=W(0,4.9,-.3);cs=[(-4.6,-5.6),(4.6,-5.6),(4.6,3.2),(-4.6,3.2)]
        for i in range(4):A,B=cs[i],cs[(i+1)%4];qi.quad(W(A[0],2.6,A[1]),W(B[0],2.6,B[1]),ap,ap,h(0xA58A55))
        [qi.cx(W,u-.08,u+.08,.15,2.8,-5,-4.84,h(0x6A5138)) for u in(-3.4,0,3.4)]
        for u in(-2.2,0,2.2):qi.cx(W,u-.4,u+.4,.8,.86,-3.4,-2.6,MO);qi.cx(W,u-.05,u+.05,.15,.8,-3.05,-2.95,FE);[qi.cx(W,u+e-.2,u+e+.2,.15,.6,-3.2,-2.8,cor) for e in(-.8,.8)]
    qi.fecha(Peca('quiosques'));print('carros',ncar)
def carro(m,x,y,z,yaw,c,r):
    W=m.base(x,y,z,yaw);v=h(0x1B2227);k=r.choice([0,1,2],p=[.55,.3,.15]);H=1.45 if k==0 else 1.75;t0,t1=((-1.7,.75) if k==0 else (-2.05,.8) if k==1 else (-.4,.9))
    m.cx(W,-2.1,2.1,.32,.86,-.86,.86,c);y1,b=H,.66;A=[(t0,-.8),(t1,-.8),(t1,.8),(t0,.8)];B=[(t0+.28,-b),(t1-.6,-b),(t1-.6,b),(t0+.28,b)]
    for i in range(4):p,q,P,Q=A[i],A[(i+1)%4],B[i],B[(i+1)%4];m.quad(W(p[0],.86,p[1]),W(q[0],.86,q[1]),W(Q[0],y1-.08,Q[1]),W(P[0],y1-.08,P[1]),v)
    m.cx(W,t0+.26,t1-.58,y1-.08,y1,-b-.02,b+.02,c)
    for u in(-1.3,1.3):
        for s in(-.88,.88):
            pts=[(u+.33*math.cos(a),.33+.33*math.sin(a)) for a in np.arange(6)*math.pi/3];m.quad(*[W(q[0],q[1],s) for q in pts[:4]],v);m.quad(*[W(pts[i%6][0],pts[i%6][1],s) for i in(3,4,5,6)],v)
    m.quad(W(2.11,.6,-.75),W(2.11,.6,.75),W(2.11,.76,.75),W(2.11,.76,-.75),h(0xF3F0DC));m.quad(W(-2.11,.6,-.75),W(-2.11,.6,.75),W(-2.11,.76,.75),W(-2.11,.76,-.75),h(0x9A1C1C))
