#!/bin/sh
set -eu
mkdir -p modelo/web
for n in saquarema campeonato; do
  npx --yes gltfpack@1.3.0 -i modelo/$n.glb -o modelo/web/$n.glb -cc -kn -vpf -vp 17 -vn 8 -vc 8
  mv modelo/web/$n.glb modelo/web/$n.bin
done
cp modelo/pontos.json modelo/web/pontos.bin
