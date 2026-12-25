#!/bin/sh
# Versao leve do mapa para a pagina (precisa do gltfpack). Rode depois do exporta.py e troque o ?v= em mundo.js e index.html.
set -e; for n in saquarema campeonato; do npx --yes gltfpack -i modelo/$n.glb -o modelo/web/$n.glb -cc -kn -vpf -vn 8 -vc 8; mv modelo/web/$n.glb modelo/web/$n.bin; done; cp modelo/pontos.json modelo/web/pontos.bin
