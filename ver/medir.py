"""Auditoria do que saiu no GLB, independente das máscaras de cor."""
from pathlib import Path
import sys,struct,json
import numpy as np
import shapely as sh
from shapely.ops import unary_union
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import canal
A={}
exec(open('assar.py').read().split('perto=grade(')[0],A)
canal.inicia(A)
with open('modelo/saquarema.glb','rb') as f:
    f.seek(12)
    n,_=struct.unpack('<II',f.read(8))
    gltf=json.loads(f.read(n))
    f.read(8)
    buf=f.read()
def array(i,dtype):
    a=gltf['accessors'][i]
    off=gltf['bufferViews'][a['bufferView']]['byteOffset']
    return np.frombuffer(buf,dtype,a['count']*(3 if a['type']=='VEC3' else 1),off).reshape(a['count'],-1)
resultado={}
for m in gltf['meshes']:
    nome=m['name']
    p=m['primitives'][0]
    V=array(p['attributes']['POSITION'],'<f4').astype(float)
    T=array(p['indices'],'<u4').reshape(-1,3)
    if len(sys.argv)>1:
        if nome not in ['casas','casas_canal','muros','ruas','pontes','terreno']:continue
        raiz=Path(sys.argv[1])
        V=np.fromfile(raiz/(nome+'.V'),'<f4').astype(float).reshape(-1,3)
        T=np.fromfile(raiz/(nome+'.T'),'<u4').reshape(-1,3)
    pts=-V[:,[0,2]]
    if nome=='terreno':
        # Bordas abertas da malha ao nível da água. Não contar o corte do modelo no horizonte.
        E=np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[0,2]]]),axis=1)
        E,cont=np.unique(E,axis=0,return_counts=True)
        E=E[(cont==1)&(np.abs(V[E,1]).max(1)<.002)]
        linhas=sh.linestrings(pts[E])
        linhas=linhas[sh.dwithin(linhas,canal.margem,1)]
        limite=unary_union(linhas)
        for k,ref in [('total',canal.margem),('canal',canal.margem.intersection(canal.area))]:
            passos=sh.line_interpolate_point(ref,np.arange(0,ref.length,2))
            erros=sh.distance(passos,limite)
            resultado[k]=dict(metros=ref.length,amostras=len(erros),media_m=float(erros.mean()),max_m=float(erros.max()))
            print(k,resultado[k])
        continue
    if nome not in ['casas','casas_canal','muros','ruas','pontes']:continue
    tris=sh.polygons(pts[T])
    tocou=sh.intersects(canal.lagoa,tris)
    mar=~sh.contains_xy(A['terra'],pts[:,0],pts[:,1])
    assert not mar.any(),(nome,pts[mar][:4])
    resultado[nome]=int(tocou.sum())
    print(nome,len(tris),'triângulos que tocam a água',resultado[nome])
print('area km²',canal.lagoa.area/1e6,'perimetro',canal.lagoa.length)
assert resultado['pontes']>0 and not any(resultado[k] for k in ['casas','casas_canal','muros','ruas'])
assert all(resultado[k]['media_m']<5 for k in ['total','canal'])
