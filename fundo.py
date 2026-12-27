"""Máscara linear de 4 m/pixel. R oceano, G mistura na barra, B profundidade visual."""
import numpy as np
from rasterio import Affine, features
from scipy.ndimage import distance_transform_edt
from PIL import Image
import canal

def gera(A):
    canal.inicia(A)
    def raster(gs):
        return features.rasterize([(g,1) for g in gs],out_shape=(1440,1920),
                                  transform=Affine(-4,0,5120,0,-4,4480),dtype='uint8')
    mar=distance_transform_edt(1-raster([A['terra']]))*4
    ilha=distance_transform_edt(1-raster(A['ilhas']))*6.4+4
    agua=raster([canal.lagoa])
    # 36 m de transição para o mar, sem espuma na água interna.
    lag=1-canal.suave(distance_transform_edt(1-agua)/9)
    prof=distance_transform_edt(agua)*4
    prof=np.maximum(prof,72*raster([canal.boca.buffer(46)]))
    rgb=np.stack([np.minimum(mar,ilha),lag*255,prof],axis=-1)
    Image.fromarray(rgb.clip(0,255).astype('uint8')).save('modelo/fundo.png')

if __name__=='__main__':
    A={};exec(open('assar.py').read().split("perto=grade(")[0],A)
    gera(A)
