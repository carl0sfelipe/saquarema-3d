#!/usr/bin/env bash
# Reconstrói e confere o piloto local. Não envia arquivos e não inicia serviço público.
set -euo pipefail
cd "$(dirname "$0")"
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
base=13fcc15b79c4c5f2f3cda291c49bb521f98fa883
saida=${SAIDA:-"$PWD/../saquarema-3d-copias/piloto-canal"}
mkdir -p "$saida"/{antes,depois,leve,testes}
saida=$(realpath "$saida")
tmp=$(mktemp -d)
servidor=''
limpa(){
  if [[ -n "$servidor" ]]; then kill "$servidor" 2>/dev/null || true; fi
  rm -rf "$tmp"
}
trap limpa EXIT
exec > >(tee "$saida/execucao.log") 2>&1
SECONDS=0
echo "Base $base"
mkdir -p "$tmp/base"
git archive "$base" | tar -x -C "$tmp/base"
if [[ ! -f fontes/dem.tif ]]; then
  curl -fLSs --retry 2 https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_S23_00_W043_00_DEM/Copernicus_DSM_COG_10_S23_00_W043_00_DEM.tif -o "$tmp/dem.tif"
  mv -T "$tmp/dem.tif" fontes/dem.tif
fi
echo "2dd12534053bc8718d5a5e61a812a01877c86ddda9576343ca39bb181154a7be  fontes/dem.tif" | sha256sum -c -
export PW="$tmp"
npm install --no-audit --no-fund --prefix "$PW" playwright@1.66.1
py(){ uv run --python 3.13 --with numpy==2.5.5 --with shapely==2.2.0 --with rasterio==1.5.2 --with scipy==1.18.1 --with pillow==13.0.0 python "$@"; }
inicio=$SECONDS
if [[ ${ATUALIZAR_ALTURAS:-0} = 1 ]]; then py alturas.py; fi
py exporta.py
py fundo.py
./prepara.sh
echo "Geração em $((SECONDS-inicio)) s"
py ver/medir.py
# O sistema operacional escolhe a porta. Falhar se o servidor não abriu.
servir(){
  if [[ -n "$servidor" ]]; then kill "$servidor"; wait "$servidor" || true; fi
  : > "$tmp/porta"
  python3 -u -c 'import http.server as h,sys,os
os.chdir(sys.argv[1])
with h.ThreadingHTTPServer(("127.0.0.1",0),h.SimpleHTTPRequestHandler) as s:
    print(s.server_port)
    s.serve_forever()' "$1" >"$tmp/porta" 2>"$tmp/http.log" &
  servidor=$!
  until [[ -s "$tmp/porta" ]]; do kill -0 "$servidor"; sleep .1; done
  url="http://127.0.0.1:$(head -1 "$tmp/porta")/"
}
servir "$tmp/base"
node ver/piloto.mjs "$saida/antes" "$url"
servir "$PWD"
node ver/piloto.mjs "$saida/depois" "$url"
node ver/piloto.mjs "$saida/leve" "$url" '&leve'
python3 ver/comparar.py "$saida"
python3 ver/offline.py "$saida"
node ver/canal.mjs "$tmp/web" "$url"
cp "$tmp/web/lugar.jpg" "$saida/testes/"
py ver/medir.py "$tmp/web"
for modo in cel deitado desk; do
  node ver/drone-teste.mjs "$saida/testes" "$modo" "$url"
done
node ver/drone-dedos.mjs "$url"
echo "Tempo total $SECONDS s. Gasto novo US$ 0. Fotos em $saida"
