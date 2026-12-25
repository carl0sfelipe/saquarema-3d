"""Converte fontes/saqua.b64 em modelo/saquarema.glb, saquarema.obj e pontos.json. Precisa de numpy, shapely, scipy e rasterio.
Eixos de saida (glTF): x = metros para LESTE, y = altura, z = metros para o SUL. Origem = -22.9390, -42.4785."""
import base64,zlib,struct,json,math
import numpy as np
D=zlib.decompress(base64.b64decode(open('fontes/saqua.b64').read()));o=0;B=[]
while o<len(D): n,=struct.unpack_from('<I',D,o);B.append(D[o+4:o+4+n]);o+=4+n
lin=lambda c:(np.asarray(c)/255.)**2.2
cor=lambda h:lin([h>>16&255,h>>8&255,h&255])
partes={}
class Peca:
    def __init__(s,nome):s.v=[];s.n=[];s.c=[];s.t=[];partes[nome]=s
    def quad(s,a,b,c,d,col):
        n=np.cross(np.subtract(c,a),np.subtract(d,b));n=n/(np.linalg.norm(n) or 1);i=len(s.v);s.v+=[a,b,c,d];s.n+=[n]*4;s.c+=[col]*4
        for t in((0,1,2),(0,2,3)):
            p=[s.v[i+k] for k in t]
            if np.linalg.norm(np.cross(np.subtract(p[1],p[0]),np.subtract(p[2],p[0])))>1e-6:s.t.append([i+k for k in t])
    def caixa(s,cx,y0,cz,w,d,h,yaw,par,tel,agua=0,beiral=.45):
        co,si=math.cos(yaw),math.sin(yaw);p=lambda u,v,y:(cx+u*co-v*si,y,cz+u*si+v*co);a,b,y1=w/2,d/2,y0+h;L=[(-a,-b),(a,-b),(a,b),(-a,b)]
        for i in range(4):
            q,t=L[i],L[(i+1)%4];s.quad(p(*t,y0),p(*q,y0),p(*q,y1),p(*t,y1),par)
        if not agua:s.quad(p(-a,-b,y1),p(-a,b,y1),p(a,b,y1),p(a,-b,y1),tel);return
        A,C,q=a+beiral,b+beiral,y1+agua;f=A>=C;r=min(A,C) if agua<2.6 else 0
        e1=p(-A+r,0,q) if f else p(0,-C+r,q);e2=p(A-r,0,q) if f else p(0,C-r,q);c=[p(-A,-C,y1),p(A,-C,y1),p(A,C,y1),p(-A,C,y1)]
        for x in([(e1,e2,c[1],c[0]),(e2,e1,c[3],c[2]),(e2,e2,c[2],c[1]),(e1,e1,c[0],c[3])] if f else [(e2,e1,c[1],c[2]),(e1,e2,c[3],c[0]),(e1,e1,c[0],c[1]),(e2,e2,c[2],c[3])]):s.quad(*x,tel)
def i16(b,n,m):return np.frombuffer(b,'<i2',n*m,4).reshape(n,m).astype(float)
for nome,b in zip(('terreno','costa_distante','lajes'),B):
    n,t,e=struct.unpack_from('<IIf',b);q=12;V=[]
    for a in range(3):V.append(np.cumsum(np.frombuffer(b,'<i2',n,q).astype(np.int64)).astype('<i2')*float(e));q+=2*n
    C=lin(np.frombuffer(b,'u1',3*n,q).reshape(3,n).T);q+=4*n;q+=-q%4;T=np.cumsum(np.frombuffer(b,'<i4',t,q)).reshape(-1,3);V=np.array(V).T
    F=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);ba=F[:,1]<0;T[ba]=T[ba][:,[0,2,1]];F[ba]*=-1;N=np.zeros_like(V)
    for k in range(3):np.add.at(N,T[:,k],F)
    p=Peca(nome);p.v=V;p.n=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);p.c=C;p.t=T
par=[cor(x) for x in(15921386,15262686,14996692,15459020,14208192,13622728)];tel=[cor(x) for x in(0xA0654C,0x935544,0xAE7658,0x8A5443)];laj=[cor(x) for x in(11579050,12763070,10131085)]
casas=Peca('casas');casas8=[]
for g in i16(B[3],struct.unpack_from('<I',B[3])[0],8):
    casas8.append((g[0]/10,g[1]/100,g[2]/10,g[3]/100,g[4]/100,g[6],g[5]/1e4,g[7]/30000));an,r=g[6],g[7]/30000;telha=an<4 and r<.8;casas.caixa(g[0]/10,g[1]/100-.8,g[2]/10,g[3]/100,g[4]/100,an*2.9+1.2,g[5]/1e4,par[min(5,int(r*6))],tel[int(r*37%4)] if telha else laj[int(r*29%3)],min(2.4,min(g[3],g[4])/100*.2) if telha else 0)
ig=Peca('igreja');br,te,mu=cor(16250353),cor(0xA84A3C),cor(13550277);rm=math.atan2(29.5,38.7);co,si=math.cos(rm),math.sin(rm)
def nave(u,y,w,d,h,t,ag,b=.4,pa=br):ig.caixa(1430.4+co*u,y,220.7+si*u,w,d,h,rm,pa,t,ag,b)
y=22.5;nave(0,y-5,54,20,5.2,mu,0,0,mu);nave(-17,y,18,13,4.4,te,1.9);nave(-6,y,14,14,7.6,te,2.2);nave(2.5,y,8,14,10,te,1.8);nave(12,y,12,15,14,te,1.7);nave(13,y+14,4.6,4.6,3.6,br,0,0);nave(13,y+17.6,3.4,3.4,1.3,br,2.6,.15);nave(13,y+21,.25,.25,1.8,br,0,0);nave(13,y+21.8,.25,1.1,.25,br,0,0)
G=(-396,199);ma,ve,t2,cz=cor(0x8A6A4C),cor(0xA8332B),cor(0xB5523A),cor(0xB9B4A8);br=cor(0xF2F0EA);y=3.9;gu=Peca('guarita')
for a,b in((-1,-1),(1,-1),(-1,1),(1,1)):gu.caixa(G[0]+a*1.3,y-.6,G[1]+b*1.3,.18,.18,2.6,0,ma,ma)
gu.caixa(G[0],y+1.8,G[1],3.6,3.6,.16,0,ma,ma);gu.caixa(G[0],y+1.95,G[1],2.9,2.9,2.4,0,ve,t2,1.1,.5);gu.caixa(G[0],y+2.55,G[1]-1.47,.28,.06,1.1,0,br,br);gu.caixa(G[0],y+2.96,G[1]-1.47,1.1,.06,.28,0,br,br)
ba=Peca('barcos');casco=[cor(x) for x in(0x2E6DA4,0xE8E4DA,0x3F8F6B,0xC9A23A,0xB8433A,0x5C6B78)]
for i in range(26):
    f=i%2;x=G[0]+16+(i>>1)*4.6+f*1.5;z=G[1]+.13*(x-G[0])+(-9 if f else 0)+((i*7)%5)*.5;w,h=1.45,.75;L=(5.6 if i%5 else 7.4)/2;t=.25+((i*13)%7)*.05;co,si=math.cos(t),math.sin(t);q=lambda u,v,e:(x+u*co-v*si,y-.45+e,z+u*si+v*co);c,d=casco[(i*5)%6],casco[(i*3+1)%6]
    for k in(-1,1):
        ba.quad(q(0,0,0),q(0,-L*.8,.1),q(k*w/2*.75,-L*.8,h),q(k*w/2,0,h),c);ba.quad(q(0,0,0),q(0,L*.8,.15),q(k*w/2*.5,L*.75,h+.1),q(k*w/2,0,h),c);ba.quad(q(0,L*.8,.15),q(0,L*.8,.15),q(0,L,h+.35),q(k*w/2*.5,L*.75,h+.1),c)
    ba.quad(q(-w/2*.75,-L*.8,h-.12),q(w/2*.75,-L*.8,h-.12),q(w/2*.9,L*.5,h-.12),q(-w/2*.9,L*.5,h-.12),d)
td=Peca('tendas')
for x,z in((140,302),(430,342)):
    for a,b in((-1,-1),(1,-1),(-1,1),(1,1)):td.caixa(x+a*1.45,3.2,z+b*1.45,.07,.07,2.6,0,cz,cz)
    td.caixa(x,5.5,z,2.9,2.9,.3,0,br,br,1.1,.05)
pt=dict(eixos='x leste, y altura, z sul, metros',origem=[-22.9390,-42.4785],arvores=[],guarda_sois=[],pessoas=[],ondas=dict(point_esquerda=[0,0,115],barrinha_direita=[-923,0,65]))
for g in i16(B[4],struct.unpack_from('<I',B[4])[0],6):pt['arvores'].append(dict(p=[-g[0]/10,round(g[1]/100-.25,2),-g[2]/10],escala=g[3]/1000,tipo='palmeira' if g[4]<8 else 'copa_larga'))
for g in i16(B[5],struct.unpack_from('<I',B[5])[0],4):pt['guarda_sois' if g[3]<10 else 'pessoas'].append([-g[0]/10,g[1]/100,-g[2]/10])
import detalhes
evento=detalhes.aplica(partes,Peca,pt,casas8)
json.dump(pt,open('modelo/pontos.json','w'),separators=(',',':'))
def grava(partes,arq):
    R=np.array([-1,1,-1]);J=dict(asset=dict(version='2.0',generator='saquarema-3d exporta.py',copyright='OpenStreetMap contributors (ODbL); Overture Maps Foundation; Copernicus DEM (c) DLR/Airbus, EU/ESA'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],materials=[dict(name='cor_por_vertice',doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.95))],accessors=[],bufferViews=[],buffers=[]);bi=b''
    def ac(a,tp,ct,alvo,mm=False):
        nonlocal bi
        d=a.tobytes();J['bufferViews'].append(dict(buffer=0,byteOffset=len(bi),byteLength=len(d),target=alvo));bi+=d+b'\0'*(-len(d)%4);x=dict(bufferView=len(J['bufferViews'])-1,componentType=ct,count=len(a),type=tp)
        if ct==5121:x['normalized']=True
        if mm:x.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        J['accessors'].append(x);return len(J['accessors'])-1
    ob=open(f'modelo/{arq}.obj','w');mt=open(f'modelo/{arq}.mtl','w');ob.write('mtllib '+arq+'.mtl\n');base=1
    for nome,p in partes.items():
        V=(np.array(p.v)*R).astype('<f4');N=(np.array(p.n)*R).astype('<f4');C=np.array(p.c).astype('<f4');T=np.array(p.t).astype('<u4');assert np.isfinite(V).all() and np.isfinite(N).all() and T.max()<len(V)
        J['meshes'].append(dict(name=nome,primitives=[dict(attributes=dict(POSITION=ac(V,'VEC3',5126,34962,True),NORMAL=ac(N,'VEC3',5126,34962),COLOR_0=ac(np.c_[np.round(np.clip(C,0,1)*255),np.full(len(C),255)].astype('u1'),'VEC4',5121,34962)),indices=ac(T.ravel(),'SCALAR',5125,34963),material=0)]));J['nodes'].append(dict(name=nome,mesh=len(J['meshes'])-1));J['scenes'][0]['nodes'].append(len(J['nodes'])-1)
        ob.write(f'o {nome}\nusemtl {nome}\n'+''.join('v %.2f %.2f %.2f %.3f %.3f %.3f\n'%(*v,*c) for v,c in zip(V,C**(1/2.2)))+''.join('f %d %d %d\n'%tuple(t+base) for t in T));base+=len(V);m=(C.mean(0))**(1/2.2);mt.write('newmtl %s\nKd %.3f %.3f %.3f\n'%(nome,*m));print(nome,len(V),'vertices',len(T),'triangulos')
    J['buffers']=[dict(byteLength=len(bi))];j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(f'modelo/{arq}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(bi))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(bi),0x4E4942)+bi)
grava(partes,'saquarema');grava(evento,'campeonato')
print({k:len(v) for k,v in pt.items() if isinstance(v,list)})
import zipfile,os
for a in('saquarema','campeonato'):  # o OBJ e grande como texto; vai comprimido
    with zipfile.ZipFile(f'modelo/{a}-obj.zip','w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for e in('obj','mtl'):z.write(f'modelo/{a}.{e}',f'{a}.{e}');os.remove(f'modelo/{a}.{e}')
