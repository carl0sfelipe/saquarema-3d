"""Assa Saquarema em malha para o jogo. Entradas: osm.json (OpenStreetMap), dem.tif (Copernicus GLO-30), predios.geojson (Overture).
Eixos do jogo: x = metros para OESTE, z = metros para o NORTE (terra), y = altura. Origem = take-off do Point."""
import json,zlib,base64,struct,math,sys
import numpy as np, rasterio, shapely
from shapely.geometry import Polygon,LineString,Point,MultiPolygon,box
from shapely.ops import linemerge,unary_union
from scipy.ndimage import gaussian_filter,minimum_filter,map_coordinates
LA0,LO0=-22.9390,-42.4785; KX=111320*math.cos(math.radians(22.939)); KZ=110800.
xy=lambda la,lo:(-(lo-LO0)*KX,(la-LA0)*KZ)
rng=np.random.default_rng(22); osm=json.load(open('fontes/osm.json'))
g=lambda e:[xy(p['lat'],p['lon']) for p in e['geometry']]
nat=lambda e:e.get('tags',{}).get('natural')
costa=linemerge([LineString(g(e)) for e in osm if nat(e)=='coastline' and e['tags'].get('place')!='islet'])
assert costa.geom_type=='LineString',costa.geom_type
c=list(costa.coords)
if c[0][0]>c[-1][0]: c=c[::-1]          # do leste (x menor) para oeste
terra=Polygon(c+[(c[-1][0],9000),(c[0][0],9000)]).buffer(0)
print('costa x de',round(c[0][0]),'a',round(c[-1][0]),'pontos',len(c))
poli=lambda cond:unary_union([Polygon(g(e)).buffer(0) for e in osm if cond(e) and len(e['geometry'])>3])
praia=poli(lambda e:nat(e)=='beach'); mata=poli(lambda e:nat(e) in('wood','scrub')); pedra=poli(lambda e:nat(e)=='bare_rock')
ilhas=[Polygon(g(e)).buffer(0) for e in osm if e.get('tags',{}).get('place')=='islet' and len(e['geometry'])>3]
ilhas=[i for i in ilhas if i.centroid.y<140 and abs(i.centroid.x)<1500]
# relevo: o GLO-30 mede o topo de casas e arvores; o minimo local devolve um chao aproximado
D=rasterio.open('fontes/dem.tif'); dem=D.read(1); inv=~D.transform
def alt(x,z,a):
    lo=LO0-np.asarray(x)/KX; la=LA0+np.asarray(z)/KZ; co,li=inv*(lo,la); return map_coordinates(a,[li-.5,co-.5],order=1,mode='nearest')
chao=gaussian_filter(minimum_filter(dem,5),1.2); topo=gaussian_filter(dem,.6)
MORRO=box(1050,60,1720,460)              # morro da igreja: ali o topo vale mais que o minimo
borda=costa
def altura(X,Z):
    P=shapely.points(X,Z); d=shapely.distance(P,borda); den=shapely.contains(terra,P); sd=np.where(den,d,-d)
    morro=shapely.contains(MORRO,P); areia=(shapely.distance(P,praia)<1)|(~morro&(sd<55))
    perfil=np.where(sd<0,sd*.32,np.where(sd<32,sd*.105,3.36+np.minimum(sd-32,40)*.012))   # rampa e berma da praia
    h=alt(X,Z,chao); h=np.maximum(h*.8,3.6+np.clip((sd-70)/80,0,1)*.8)
    k=np.clip((sd-55)/45,0,1); hp=perfil*(1-k)+h*k
    hm=np.where(sd<0,sd*.5,np.minimum(alt(X,Z,topo),np.where(sd<26,.5+sd*.16,4.7+(sd-26)*1.0)))
    m=np.clip((60-shapely.distance(P,MORRO))/60,0,1)*np.where(shapely.distance(P,praia)<12,.0,1)
    return hp*(1-m)+hm*m,sd,areia&(m<.5),m,P
srgb=lambda r,gg,b:np.array([r,gg,b])/255.
AREIA,MOLHADA,RESTINGA,MATO,CIDADE,ROCHA,RVERDE=map(lambda t:srgb(*t),[(214,205,190),(158,138,112),(104,110,70),(58,74,40),(150,143,128),(134,122,102),(112,108,58)])
def cor(X,Z,H,sd,areia,m,P):
    n=len(X); C=np.tile(CIDADE,(n,1)); K=np.full(n,2)
    r=rng.random(n)
    C=np.where((r<.45)[:,None],MATO,C)
    dn=(sd>=45)&(sd<100+25*np.sin(X/90))&(m<.5); C[dn]=RESTINGA; K[dn]=1
    na=shapely.distance(P,praia)<1; a=(na|(areia&(sd<48)))&(sd>-60); C[a]=AREIA; K[a]=0; C[a&(sd<13)]=MOLHADA
    mt=shapely.contains(mata,P); C[mt]=MATO; K[mt]=1
    mo=m>.5; C[mo]=MATO; K[mo]=1; ro=mo&((shapely.distance(P,pedra)<6)|(sd<24+7*np.sin(X/23)*np.sin(Z/17))); C[ro]=ROCHA; K[ro]=3
    ap=mo&na; C[ap]=AREIA; K[ap]=0
    return C,K
def grade(x0,x1,z0,z1,p,fora=None):
    xs=np.arange(x0,x1+1,p); zs=np.arange(z0,z1+1,p); X,Z=[v.ravel() for v in np.meshgrid(xs,zs)]
    H,sd,ar,m,P=altura(X,Z); C,K=cor(X,Z,H,sd,ar,m,P); W=len(xs); use=np.zeros(len(X),bool); T=[]
    for j in range(len(zs)-1):
        for i in range(W-1):
            q=[j*W+i,j*W+i+1,(j+1)*W+i,(j+1)*W+i+1]
            if max(sd[q])<-1.5 or (fora is not None and fora(X[q[0]],Z[q[0]],p)): continue
            T+=[(q[0],q[2],q[1]),(q[1],q[2],q[3])]
    return np.c_[X,H,Z],C,K,np.array(T)
def compacta(V,C,K,T):
    u=np.unique(T); mp=np.zeros(len(V),int); mp[u]=np.arange(len(u)); return V[u],C[u],K[u],mp[T]
blocos=[]
def bloco(nome,esc,V,C,K,T):
    V,C,K,T=compacta(V,C,K,T); q=np.round(V/esc).astype(int); assert abs(q).max()<32767,(nome,abs(q).max()); t=T.ravel()
    b=struct.pack('<IIf',len(V),len(t),esc)
    for i in range(3): b+=np.diff(q[:,i],prepend=0).astype('<i2').tobytes()   # da a volta em 16 bits; o jogo soma dando a mesma volta
    b+=np.round(np.clip(C,0,1)*255).astype('u1').T.tobytes()+K.astype('u1').tobytes(); b+=b'\0'*(-len(b)%4)
    b+=np.diff(t,prepend=0).astype('<i4').tobytes(); blocos.append(b); print(nome,'vertices',len(V),'triangulos',len(T))
perto=grade(-2400,2100,-30,900,12); bloco('perto',.1,*perto)
bloco('longe',.5,*grade(c[0][0]+80,c[-1][0]-80,-500,2600,75,lambda x,z,p:x>=-2400-p*.5 and x+p<=2100+p*.5 and z+p<=900))
# lajes: contorno real, altura estimada pelo video
def laje(p,hm,s):
    x0,z0,x1,z1=p.bounds; e=6; xs=np.arange(x0-e,x1+e,2.5); zs=np.arange(z0-e,z1+e,2.5); X,Z=[v.ravel() for v in np.meshgrid(xs,zs)]
    P=shapely.points(X,Z); d=shapely.distance(P,p.exterior); sd=np.where(shapely.contains(p,P),d,-d); r=np.random.default_rng(s); f=r.random(6)*6
    n=.5+.25*np.sin(X*.31+f[0]+1.3*np.sin(Z*.17+f[1]))+.25*np.sin(Z*.43+f[2]+1.1*np.sin(X*.23+f[3])); H=np.where(sd<0,-.2+sd*.8,np.minimum(1.1*sd**.75,hm)*(.55+.6*n)+.3)
    C=np.where((H>hm*.42)[:,None],RVERDE*(.6+.4*n[:,None]),ROCHA*(.30+.35*n[:,None])); W=len(xs); T=[]
    for j in range(len(zs)-1):
        for i in range(W-1):
            q=[j*W+i,j*W+i+1,(j+1)*W+i,(j+1)*W+i+1]
            if max(sd[q])>-5: T+=[(q[0],q[2],q[1]),(q[1],q[2],q[3])]
    return np.c_[X,H,Z],C,np.full(len(X),3),np.array(T)
V=[];C=[];K=[];T=[];n=0
for i,p in enumerate(ilhas):
    v,cc,k,t=laje(p,2.3 if p.area>900 else 1.2 if p.area>150 else .8,i); V.append(v);C.append(cc);K.append(k);T.append(t+n);n+=len(v); print('  laje area',round(p.area),'centro',round(p.centroid.x),round(p.centroid.y))
bloco('lajes',.1,*map(np.concatenate,(V,C,K,T)))
# predios
B=[]
for f in json.load(open('fontes/predios.geojson'))['features']:
    ge=shapely.geometry.shape(f['geometry']); ps=ge.geoms if ge.geom_type=='MultiPolygon' else [ge]
    for p in ps:
        q=Polygon([xy(b,a) for a,b,*_ in p.exterior.coords]); ce=q.centroid
        if q.area<35 or not -1900<ce.x<2050 or not terra.contains(ce): continue
        d=costa.distance(ce)
        if d>420 or d<50 or praia.distance(ce)<4 or (1480>ce.x>1380 and 170<ce.y<290): continue
        r=list(q.minimum_rotated_rectangle.exterior.coords); a=np.subtract(r[1],r[0]);b=np.subtract(r[2],r[1]);w,dd=np.hypot(*a),np.hypot(*b)
        s=1+int(rng.random()<.5) if q.area<300 else int(rng.choice([2,3,4,5,6],p=[.35,.27,.2,.12,.06]))
        B.append((ce.x,ce.y,w*.96,dd*.96,math.atan2(a[1],a[0]),s,rng.random()))
B=np.array(B); hb=altura(B[:,0],B[:,1])[0]; print('predios',len(B))
b=struct.pack('<I',len(B))+np.round(np.c_[B[:,0]*10,hb*100,B[:,1]*10,B[:,2]*100,B[:,3]*100,B[:,4]*10000,B[:,5],B[:,6]*30000]).astype('<i2').tobytes(); blocos.append(b)
# plantas (atlas do jogo: 0-7 palmeira, 8-11 copa larga), guarda-sois e gente
def espalha(n,x0,x1,z0,z1,ok):
    o=[]
    while len(o)<n:
        x,z=rng.uniform(x0,x1),rng.uniform(z0,z1); p=Point(x,z)
        if terra.contains(p) and ok(p,costa.distance(p)): o.append((x,z))
    return np.array(o)
so=lambda p:praia.distance(p)>6
rest=espalha(420,-1500,1200,150,900,lambda p,d:so(p) and 58<d<115); arv=espalha(1300,-1700,1400,150,1000,lambda p,d:so(p) and 95<d<420)
mor=espalha(330,1060,1720,60,460,lambda p,d:d>30 and praia.distance(p)>8 and MORRO.contains(p) and pedra.distance(p)>8 and Point(1430,228).distance(p)>38)
pl=[(x,z,.16+.16*rng.random(),8+rng.integers(4)) for x,z in rest]+[(x,z,.6+.7*rng.random(),8+rng.integers(4)) if rng.random()<.72 else (x,z,.45+.25*rng.random(),rng.integers(8)) for x,z in arv]+[(x,z,.4+.4*rng.random(),8+rng.integers(4)) for x,z in mor]
cas=espalha(46,1190,1390,330,470,lambda p,d:d>22 and praia.distance(p)>5); pl+=[(x,z,1.3+.8*rng.random(),8+rng.integers(4)) for x,z in cas]
pl+=[(rng.uniform(-480,-405),rng.uniform(212,262),.5+.25*rng.random(),rng.integers(8)) for _ in range(20)]   # coqueiros da pracinha atras da guarita
pl=np.array(pl); hp=altura(pl[:,0],pl[:,1])[0]
blocos.append(struct.pack('<I',len(pl))+np.round(np.c_[pl[:,0]*10,hp*100,pl[:,1]*10,pl[:,2]*1000,pl[:,3],rng.integers(0,30000,len(pl))]).astype('<i2').tobytes())
u=[]
while len(u)<430:                          # mais cheio perto da ponta de areia e das lajes, como no video
    x=rng.normal(-390,120) if rng.random()<.7 else rng.uniform(-900,1100); z=rng.uniform(120,420); p=Point(x,z)
    if terra.contains(p) and 14<costa.distance(p)<46: u.append((x,z,rng.integers(6)))
gn=espalha(420,-700,1000,100,420,lambda p,d:2<d<48); gu=np.array(u+[(x,z,10+rng.integers(6)) for x,z in gn]); hu=altura(gu[:,0],gu[:,1])[0]
blocos.append(struct.pack('<I',len(gu))+np.round(np.c_[gu[:,0]*10,hu*100,gu[:,1]*10,gu[:,2]]).astype('<i2').tobytes())
# serra ao fundo: maior angulo de elevacao em tres faixas de distancia, com a curvatura da Terra
az=np.radians(np.linspace(-20,200,331)); S=[]
for a,b_ in((3500,9000),(9000,19000),(19000,42000)):
    ds=np.arange(a,b_,60.); XX=np.outer(np.cos(az),ds); ZZ=np.outer(np.sin(az),ds); h=alt(XX,ZZ,dem); h=h-ds**2/(2*7.4e6)-3; an=h/ds; k=an.argmax(1); S.append((np.maximum(an.max(1),0),ds[k]))
    print('serra',a,b_,'altura max',round(float(h.max())),'angulo max',round(math.degrees(an.max()),2),'graus')
blocos.append(struct.pack('<I',len(az))+b''.join(np.round(np.r_[s[0]*1e5,s[1]]).astype('<i4').tobytes() for s in S))
o=b''.join(struct.pack('<I',len(b)+(-len(b)%4))+b+b'\0'*(-len(b)%4) for b in blocos); z=zlib.compress(o,9); open('fontes/saqua.b64','w').write(base64.b64encode(z).decode()); print('bytes',len(o),'gzip',len(z))
q=[(xy(-22.9390,-42.4785),'point'),(xy(-22.9386,-42.4875),'barrinha')]
for (x,z),n in q: p=Point(x,z);print(n,round(x),round(z),'ate a areia',round(costa.distance(p)),'ate a laje mais perto',round(min(i.distance(p) for i in ilhas)))
i=[e for e in osm if e.get('tags',{}).get('name')=='Igreja Nossa Senhora de Nazaré'][0]; q=Polygon(g(i)); r=q.minimum_rotated_rectangle; print('igreja',q.centroid,[tuple(np.round(p,1)) for p in r.exterior.coords],[tuple(np.round(p,1)) for p in q.exterior.coords],'alt',altura(np.array([q.centroid.x]),np.array([q.centroid.y]))[0])
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
v,cc,k,t=perto; f,a=plt.subplots(figsize=(19,6)); a.scatter(-v[:,0],v[:,2],c=np.clip(cc,0,1),s=5,marker='s'); a.plot(*(np.array(c)*[-1,1]).T,'b',lw=1)
for p in ilhas: a.fill(*(np.array(p.exterior.coords)*[-1,1]).T,'k')
a.scatter(-B[:,0],B[:,1],s=2,c='r'); a.scatter(-gu[:,0],gu[:,1],s=2,c='m'); a.plot([0,-q[0].x if 0 else -xy(-22.9386,-42.4875)[0]],[0,xy(-22.9386,-42.4875)[1]],'g*',ms=14); a.set_xlim(-2100,2400);a.set_ylim(-550,900);a.set_aspect('equal');plt.tight_layout();plt.savefig('mapa.png',dpi=95)
