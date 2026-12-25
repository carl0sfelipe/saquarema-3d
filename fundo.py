"""Distancia ate a terra (0 a 255 m) para a cor do mar no visualizador: modelo/fundo.png"""
import json,struct,zlib,numpy as np,shapely
A={};exec(open('assar.py').read().split("perto=grade(")[0],A)
W,H=1200,600;X,Z=np.meshgrid(np.linspace(-2400,2400,W),np.linspace(-1200,1200,H));G=shapely.points(-X.ravel(),-Z.ravel());d=shapely.distance(G,shapely.union_all([A['terra']]));l=shapely.distance(G,shapely.union_all(A['ilhas']))
v=np.minimum(d,l*1.6+4);v[d==0]=0;v=np.clip(v,0,255).astype('u1').reshape(H,W)
c=lambda t,b:struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b));open('modelo/fundo.png','wb').write(b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',W,H,8,0,0,0,0))+c(b'IDAT',zlib.compress(b''.join(b'\0'+r.tobytes() for r in v),9))+c(b'IEND',b''))
