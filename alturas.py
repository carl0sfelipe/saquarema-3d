"""Gera só a tabela usada no piloto. Para atualizar, uv run ... python alturas.py"""
import json
import numpy as np
import rasterio
from rasterio import features, warp, windows
from shapely.geometry import shape

# Manifesto v1/manifests/01_EPSG_32723_2023_06_30.json, banda 2 e presença na 3.
URL = 'https://storage.googleapis.com/open-buildings-temporal-data/v1/geotiffs/00974_2023_06_30/tile_4bl7nVRe9Es.tif'
def gera():
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open('/vsicurl/'+URL) as d:
        w=windows.from_bounds(756480,7461170,757680,7462180,d.transform)
        h,p=d.read([2,3],window=w)
        t=d.window_transform(w)
    dados={}
    for f in json.load(open('fontes/predios.geojson'))['features']:
        g=shape(f['geometry'])
        if not (-42.498<g.centroid.x<-42.488 and -22.937<g.centroid.y<-22.930):continue
        q=shape(warp.transform_geom(4326,32723,f['geometry']))
        w=windows.from_bounds(*q.bounds,t)
        x0,y0=int(w.col_off),int(w.row_off)
        x1,y1=x0+int(w.width)+2,y0+int(w.height)+2
        if x0<0 or y0<0 or x1>p.shape[1] or y1>p.shape[0]:continue
        rec=np.s_[y0:y1,x0:x1]
        piso=features.geometry_mask([q],p[rec].shape,t*rasterio.Affine.translation(x0,y0),invert=True)
        ok=piso & (p[rec]>=.65) & (h[rec]>0)
        if ok.sum()>=max(32,piso.sum()*.3):
            dados[f['id']]=round(float(np.median(h[rec][ok])),2)
    assert dados
    json.dump(dict(fonte=URL,licenca='Google Research Open Buildings Temporal V1, ODbL 1.0',metros=dados),
              open('fontes/alturas.json','w'),indent=1,sort_keys=True)
    print(len(dados),'estimativas')
if __name__=='__main__':gera()
