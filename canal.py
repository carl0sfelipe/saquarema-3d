"""Geometria no sistema interno de assar.py, oeste/norte em metros."""
import json
import numpy as np
import shapely as sh
from shapely.geometry import LineString, Point, box
from shapely.ops import polygonize, unary_union
from scipy.spatial import Delaunay

dados=json.load(open('fontes/canal.json'))
area=box(1050,310,1940,965)
def inicia(A):
    global lagoa, margem, pontes, boca, terra, costa, praia, entradas
    xy=A['xy']
    def linha(e):
        return LineString([xy(v['lat'],v['lon']) for v in e['geometry']])
    def aneis(role):
        lados=[linha(m) for m in dados['relation']['members'] if m['role']==role]
        return unary_union(list(polygonize(unary_union(lados))))
    lagoa=aneis('outer').difference(aneis('inner'))
    assert lagoa.is_valid and len(lagoa.interiors)==1
    costa,praia=A['costa'],A['praia']
    terra=A['terra'].difference(lagoa)
    boca=costa.intersection(lagoa.boundary)
    margem=lagoa.boundary.difference(boca)
    pontes={e['id']:linha(e) for e in dados['pontes']}
    entradas=sh.multipoints([q for l in pontes.values() for q in (l.coords[0],l.coords[-1])])
    assert 100<boca.length<110 and 7e6<lagoa.area<7.2e6
    sh.prepare(lagoa)
    sh.prepare(terra)

def suave(a):
    a=np.clip(a,0,1)
    return a*a*(3-2*a)

def nivel(H,G):
    # Rampa contínua até água zero. Na barra, medir até a margem, sem
    # fabricar uma soleira na aresta que o oceano e a lagoa compartilham.
    perto=sh.dwithin(G,lagoa,100)
    if not perto.any():return H
    p=G[perto]
    d=sh.distance(p,margem)
    areia=sh.distance(p,praia)
    h=H[perto]
    rampa=4.4*(1-np.exp(-d/(12+22*suave((14-areia)/14))))
    rampa+=np.minimum(.15*d,2.0)*suave((26-sh.distance(p,entradas))/15)
    h=rampa+(h-rampa)*suave((d-9)/55)
    # Na face oceânica a rampa da praia permanece contínua.
    oceano=sh.distance(p,costa.difference(boca))
    h=np.minimum(h,oceano*.45)
    h=np.where(sh.covers(lagoa,p),-np.minimum(3,d*.36),h)
    # A encosta do lado da igreja não ultrapassa o adro.
    h=np.where(sh.covers(terra,p),np.maximum(h,0),np.minimum(h,0))
    h=np.where(sh.covers(lagoa,p)|sh.covers(terra,p),h,np.minimum(H[perto],0))
    h=np.where(sh.covers(terra,p),h+(4.4-h)*suave((28-sh.distance(p,entradas))/20)*suave(d/4),h)
    H[perto]=h
    return H

def malha(D,P):
    # Uma triangulação contínua substitui a sobreposição das grades de 6 e 75 m.
    def grade(x,X,z,Z,p):
        return np.stack(np.meshgrid(np.arange(x,X,p),np.arange(z,Z,p)),axis=-1).reshape(-1,2)
    def faixa(v,geom,r):
        return sh.dwithin(sh.points(v),geom,r)
    fundo=grade(-9600,10500,-600,5800,92)
    media=grade(-2400,2480,0,1230,21)
    costa_fina=grade(-2400,2401,36,600,6)
    canal=grade(1020,1950,90,980,5)
    beira=sh.get_coordinates(sh.segmentize(margem,6))
    ilhas=np.vstack([grade(x-2,X+3,z-2,Z+3,3) for x,z,X,Z in
                      (anel.bounds for anel in lagoa.interiors)])
    externa=sh.get_coordinates(sh.segmentize(lagoa.buffer(5).boundary,7))
    borda=sh.get_coordinates(sh.segmentize(margem.intersection(area.buffer(180)),2.5))
    # Anéis de suporte para controlar a inclinação e a cor entre os pontos OSM.
    aneis=[sh.get_coordinates(sh.segmentize(lagoa.buffer(r).boundary.intersection(area.buffer(130)),4))
           for r in (3,10,-4)]
    # Nenhum vértice da grade deve substituir os pontos da linha d’água.
    grade_base=np.vstack([fundo,media,costa_fina[faixa(costa_fina,costa,150)],canal,ilhas])
    grade_base=grade_base[~faixa(grade_base,margem,3.1)]
    V=np.vstack([grade_base,beira,borda,externa,*aneis])
    V=np.unique(np.round(V,4),axis=0)
    X,Z=V.T
    H,sd,ar,m,G=D.altura(X,Z)
    n=D.fbm(X,Z,60);n2=D.fbm(X,Z,14,2);dp=sh.distance(G,praia)
    mix,h=D.mix,D.h
    C=mix(h(0x556934)[None],h(0x998e75)[None],(n-.35)*2.2)*(.8+.4*n2[:,None])
    C=mix(C,h(0x40542d)[None],suave((Z-780)/440)*.72+sh.contains(D.mata,G))
    r=mix(h(0x4C5E2A)[None],h(0x7F8A4A)[None],n2*1.3-.2)
    C=mix(C,r,(m<.5)*suave((110+22*np.sin(X/90)-sd)/36))
    cr,dh=D.rocha(X,Z)
    k=1-suave((np.minimum(sh.distance(G,D.pedra),np.maximum(sd-20,0))-2-8*(n2-.5))/7)
    gr=mix(h(0x4F6E27)[None],h(0x7D8B3C)[None],n*1.4-.2)
    C=mix(C,mix(gr,cr,k),m)
    H+=np.where((m>.5)&(dp>4)&(sd>0),dh*k*suave(sd/8)*suave(sh.distance(G,lagoa)/18),0)
    d=sh.distance(G,margem)
    H[d<.001]=0
    s=mix(h(0xE2D6BE)[None],h(0xCDBD9E)[None],n2)
    s=mix(s,h(0xA38F6E)[None],1-(H-.25)/1.5)
    # Barrinha: o polígono de areia se afunila junto à margem.
    areia=np.maximum(1-suave((dp+2)/12), (1-m)*(1-suave((sd-34)/20)))
    areia=np.where(d<65,areia*(1-suave((H-1.2)/3.2)),areia)
    C=mix(C,mix(h(0x756349)[None],h(0xb6a17d)[None],n2),1-suave((d-2)/6))
    C=mix(C,s,areia)
    V=np.c_[X,H,Z]
    T=Delaunay(V[:,[0,2]]).simplices[:,::-1]
    # Manter as faces que chegam ao zero, mas nenhuma tampa sobre a lagoa.
    T=T[np.max(H[T],axis=1)>0.001]
    u,T=np.unique(T,return_inverse=True)
    p=P['terreno'];P.pop('costa_distante')
    p.v,p.c,p.t=V[u],np.clip(C[u],0,1),T.reshape(-1,3)
    a,b,c=p.v[p.t].transpose(1,0,2)
    F=np.cross(b-a,c-a)
    N=np.zeros_like(p.v)
    for j in range(3):np.add.at(N,p.t[:,j],F)
    p.n=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-8)

def edificios(D,Peca,pt):
    from cidade import Monte,PAR,TEL,LAJ
    from shapely.geometry import shape
    from shapely.affinity import affine_transform
    from shapely.ops import orient
    import math
    m=Monte()
    alturas=json.load(open('fontes/alturas.json'))['metros']
    K,L=D.A['KX'],D.A['KZ']
    plantas=[]
    recusados=[]
    tabela=[]
    for f in json.load(open('fontes/predios.geojson'))['features']:
        pol=affine_transform(shape(f['geometry']),[-K,0,0,L,K*D.A['LO0'],-L*D.A['LA0']])
        for q in sh.get_parts(sh.make_valid(pol)):
            if q.geom_type!='Polygon' or not area.covers(q.centroid):continue
            if not terra.covers(q) or lagoa.distance(q)<.3:
                recusados.append(f['id']);continue
            if q.distance(Point(1430,221))<50:continue
            q=orient(q)
            ponto=q.representative_point()
            x,z=ponto.coords[0]
            y=D.alt1(x,z)
            if y<=0:continue
            plantas.append(q)
            rng=np.random.default_rng(int(f['id'][:8],16))
            alt=alturas.get(f['id'])
            if alt and alt>max(9,2*np.sqrt(q.area)):alt=None
            # A presença é uma probabilidade do raster, não uma medição da fachada.
            altura=alt if alt else (3.7 if q.area<135 else 6.6)
            topo=y+altura
            tabela.append([f['id'],round(-x,2),round(-z,2),alt])
            parede=PAR[rng.integers(len(PAR))]
            telha=altura<=8 and q.area<420 and rng.random()<.76
            telhado=TEL[rng.integers(len(TEL))] if telha else LAJ[rng.integers(len(LAJ))]
            # Quatro águas só quando todas as águas cabem na planta.
            inclinacao=min(1.7,math.sqrt(q.area)*.105) if telha and q.equals(q.convex_hull) else 0
            beiral=topo-inclinacao
            def v(p,h):return (p[0],h,p[1])
            for ring in [q.exterior,*q.interiors]:
                for a,b in zip(ring.coords, list(ring.coords)[1:]):
                    for h0,h1,c in ((min(y-2,0),y+.32,parede*.48),(y+.32,beiral-.18,parede),(beiral-.18,beiral,telhado*.78)):
                        m.quad(v(a,h0),v(a,h1),v(b,h1),v(b,h0),c)
                    if inclinacao:
                        m.quad(v(b,beiral),v(a,beiral),v((x,z),topo),v((x,z),topo),telhado)
            if not inclinacao:
                for tri in sh.constrained_delaunay_triangles(q).geoms:
                    a,b,c,_=tri.exterior.coords
                    m.quad(v(a,topo),v(b,topo),v(c,topo),v(c,topo),telhado)
    m.fecha(Peca('casas_canal'))
    json.dump(dict(legenda=['id Overture','x','z','altura temporal ou null'],plantas=tabela,
                   conflitos_agua=recusados),open('modelo/imoveis.json','w'),separators=(',',':'))
    print('plantas',len(plantas),'com altura',sum(t[-1]!=None for t in tabela),'conflitos',len(recusados))
    # Árvores são cenografia. Evitar praia, água, casas e ruas, inclusive as copas baixas.
    ruas=[LineString([D.xy(p['lat'],p['lon']) for p in e['geometry']]) for e in json.load(open('fontes/ruas.json'))]
    T=sh.STRtree(plantas)
    R=sh.STRtree(ruas)
    def livre(p):
        return (terra.contains(p) and not len(T.query(p,predicate='dwithin',distance=2.5))
                and not len(R.query(p,predicate='dwithin',distance=6)) and praia.distance(p)>2)
    pt['arvores']=[a for a in pt['arvores'] if not area.contains(Point(-a['p'][0],-a['p'][2])) or livre(Point(-a['p'][0],-a['p'][2]))]
    # Oclusão de contato e entorno construído, calculados no chão, sem fotos.
    from rasterio import features,Affine
    from scipy.ndimage import distance_transform_edt,gaussian_filter
    from PIL import Image
    def raster(gs):
        return features.rasterize([(g,1) for g in gs],out_shape=(768,1024),
                    transform=Affine(1,0,980,0,1,250),dtype='uint8')
    casario=raster(plantas)
    blocos=gaussian_filter(casario.astype(float),9)
    rua=raster([l.buffer(4) for l in ruas])
    d=distance_transform_edt(1-casario)
    dr=distance_transform_edt(1-rua)
    tecido=np.maximum(1-suave(d/7),np.maximum(.7*suave(blocos/.26),1-suave(dr/5)))
    ao=np.maximum(np.exp(-d/2.4),.32*np.exp(-dr/1.9))
    Image.fromarray((np.stack([tecido,ao],axis=-1)*255).astype('uint8')).save('modelo/quadras.png')
    r=np.random.default_rng(110)
    # Árvores e arbustos de margem apenas onde o mapa não tem edificações ou areia.
    for x,z in sh.get_coordinates(sh.segmentize(margem.intersection(area),3.5)):
        for _ in range(2):
            q=Point(x+r.uniform(-16,16),z+r.uniform(-16,16))
            if not livre(q) or not 2<lagoa.distance(q)<14 or entradas.distance(q)<12:continue
            if len(T.query(q,predicate='dwithin',distance=4)):continue
            tipo='palmeira' if r.random()<.15 else 'copa_larga'
            esc=r.uniform(.5,.95) if tipo=='palmeira' else r.uniform(.25,1.45)
            pt['arvores'].append(dict(p=[round(-q.x,2),round(D.alt1(q.x,q.y)-.19,2),round(-q.y,2)],
                                      escala=round(esc,2),tipo=tipo))
    for x,z in r.uniform([1050,320],[1940,965],size=(1850,2)):
        p=Point(x,z)
        if not livre(p) or lagoa.distance(p)<3:continue
        pt['arvores'].append(dict(p=[round(-x,2),round(D.alt1(x,z)-.2,2),round(-z,2)],
                                  escala=round(r.uniform(.55,1.05),2),tipo='palmeira' if r.random()<.18 else 'copa_larga'))

def travessias(D,Peca):
    from cidade import Monte
    import math
    m=Monte()
    branco,cimento,ferro,asfalto,amarelo=map(D.h,(0xf5f4e8,0xb5ad9c,0x42525b,0x626366,0xf2bc49))
    for ident,l in pontes.items():
        principal=ident==30596036
        meia=3.65 if principal else 2.65
        largura=meia+(1.95 if principal else .95)
        # Suaviza o eixo levantado, mantendo os dois encontros.
        from scipy.interpolate import CubicSpline
        q=np.array(l.coords)
        S=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
        curva=CubicSpline(S,q,bc_type='natural')
        L=S[-1]
        def base(s):
            x,z=curva(s)
            dx,dz=curva(s,1)
            y=4.54+(2.7 if principal else 1.5)*4*s/L*(1-s/L)
            return m.base(x,y,z,math.atan2(dz,dx))
        a=base(0)
        for s in np.linspace(0,L,42)[1:]:
            b=base(s)
            def tira(v0,h0,v1,h1,c):
                m.quad(a(0,h0,v0),a(0,h1,v1),b(0,h1,v1),b(0,h0,v0),c)
            tira(-largura,-.84,largura,-.84,ferro)
            tira(-meia,0,meia,0,asfalto)
            for k in (-1,1):
                u,v=k*meia,k*largura
                tira(u,0,u,.19,branco)
                tira(u,.19,v,.19,cimento)
                tira(v,.19,v,-.23,branco)
                tira(v,-.23,v,-.84,cimento)
                tira(u-k*.28,.025,u-k*.4,.025,branco)
                tira(k*.07,.029,k*.16,.029,amarelo)
                for h in (.57,1.31):
                    tira(v,h,v,h+.13,branco)
                    tira(v,h+.13,v-k*.17,h+.13,branco)
                    tira(v-k*.17,h+.13,v-k*.17,h,branco)
                if principal:
                    tira(u,.19,u,.78,branco)
                    tira(u,.78,u+k*.24,.78,branco)
                    tira(u+k*.24,.78,u+k*.24,.19,cimento)
            a=b
        for s in np.linspace(0,L,round(L/2)+1):
            W=base(s)
            for k in (-1,1):
                v=k*(largura-.085)
                m.cx(W,-.075,.075,.15,1.4,v-.085,v+.085,branco)
        for s in np.linspace(0,L,8):
            W=base(s)
            m.cx(W,-1,1,-1.52,-.81,-largura+.2,largura-.2,cimento)
            for k in (-1,1):
                v=k*meia*.74
                m.cx(W,-.68,.68,-9,-1.5,v-.76,v+.76,cimento)
                m.cx(W,-1.1,1.1,-1.95,-1.48,v-1,v+1,cimento)
        if principal:
            for i,s in enumerate(np.linspace(6,L-6,7)):
                W=base(s)
                v=(-1)**i*(meia+.4)
                m.cx(W,-.095,.095,.19,8.6,v-.095,v+.095,ferro)
                for k in (-1,1):
                    w=v+k*1.45
                    m.quad(W(-.05,7.8,v),W(.05,7.96,v),W(.05,8.6,w),W(-.05,8.48,w),ferro)
                    m.cx(W,-.16,.16,8.45,8.63,w-.38,w+.38,ferro)
        # Encontros de concreto fecham a transição da pista para o talude.
        for st in [0,L]:
            W=base(st)
            m.cx(W,-.9,.9,-6,-.15,-largura,largura,cimento)
    m.fecha(Peca('pontes'))
