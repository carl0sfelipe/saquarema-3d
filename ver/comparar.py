"""Página autônoma com as oito capturas reais da câmera WebGL."""
import base64,json,sys
from pathlib import Path
raiz=Path(sys.argv[1])
def foto(f):
    return 'data:image/jpeg;base64,'+base64.b64encode(f.read_bytes()).decode()
def dados(pasta):
    return json.loads((raiz/pasta/'medidas.json').read_text())
antes,depois=dados('antes'),dados('depois')
assert antes['cameras']==depois['cameras']
capturas={}
for nome in antes['cameras']:
    capturas[nome]=[foto(raiz/'antes'/(nome+'.jpg')),foto(raiz/'depois'/(nome+'.jpg')),
                    antes[nome]['triangulos'],depois[nome]['triangulos']]
html="""<!doctype html>
<html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Saquarema • Canal e pontes</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;max-width:1480px;background:#f5f3eb;color:#0b3535;font:16px/1.55 system-ui,sans-serif;padding:3vw}
header,nav,footer,section{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px}
h1{font:normal clamp(32px,5vw,68px)/1.12 Georgia,serif;letter-spacing:-.04em;margin:8px 0 15px}
small{font-size:12px;letter-spacing:.14em;font-weight:700}
button,a{font:inherit;font-size:15px;color:inherit;cursor:pointer}
button{border:none;border-radius:6px;padding:9px 14px;background:#e4e7dc}
button[aria-pressed=true]{background:#104c48;color:white}
nav{justify-content:start;gap:5px}section{margin:8px 0 14px}
figure{margin:0;position:relative;aspect-ratio:16/9;overflow:hidden;background:#123;color:#fff;border-radius:8px}
img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}
#b{clip-path:inset(0 0 0 var(--x))}i{position:absolute;top:0;bottom:0;left:var(--x);width:2px;background:white;box-shadow:0 0 5px #0004}
i:after{content:"↔";font:22px/40px system-ui;position:absolute;top:50%;background:#fff;color:#123;text-align:center;border-radius:50%;width:40px;transform:translate(-50%,-50%)}
span{position:absolute;top:12px;padding:5px 12px;background:#062928ca;border-radius:4px;pointer-events:none;font-size:14px}
input{position:absolute;inset:0;margin:0;width:100%;height:100%;opacity:0;cursor:ew-resize;touch-action:pan-y}
figure:focus-within{outline:3px solid #c58219}figure.unica i{display:none}
footer{margin-top:16px;border-top:1px solid #ccd4cc;padding-top:16px;font-size:14px}
p{margin:4px 0}aside{max-width:82ch;font-size:14px;color:#486462}
</style>
<header><div><small>SAQUAREMA &nbsp; / &nbsp; PILOTO LOCAL</small><h1>O canal e as pontes</h1></div>
<p>Arraste a divisão para comparar as fotos.</p></header>
<section><nav id="cam"><button value="10m">10 m</button><button value="60m">60 m</button><button value="120m">120 m</button><button value="morro">Morro da igreja</button></nav>
<nav id="modo"><button value="100">Antes</button><button value="50">Comparar</button><button value="0">Depois</button></nav></section>
<figure><img id="a" alt="Modelo anterior"><img id="b" alt="Piloto do canal"><i></i>
<span style="left:12px">Antes</span><span style="right:12px">Depois</span>
<input aria-label="Quanto mostrar da foto anterior" type="range" min="0" max="100" value="50"></figure>
<section><p id="conta"></p><nav><a id="aa">Baixar antes</a> · <a id="bb">Baixar depois</a></nav></section>
<aside>Capturas do navegador em 1440 × 810, na mesma posição e no mesmo instante da simulação. Os números contam o desenho principal. Plantas e traçados vêm de mapas abertos. Alturas, fachadas, reflexos e profundidade visual são aproximações.</aside>
<footer>Saquarema 3D de Carlos Felipe · © OpenStreetMap contributors · Overture Maps Foundation · Google Research Open Buildings Temporal V1 · ODbL 1.0<br>
Produzido com Copernicus WorldDEM-30 © DLR e.V. 2010–2014 e © Airbus Defence and Space GmbH 2014–2018, fornecido no âmbito do COPERNICUS pela União Europeia e pela ESA. Todos os direitos reservados.</footer>
<script>
const fotos=DADOS,$=s=>document.querySelector(s),r=$('input');
function seletor(id,v){for(const b of document.querySelectorAll(id+' button'))b.setAttribute('aria-pressed',b.value===String(v))}
function muda(v){
 r.value=v;const f=$('figure');f.style.setProperty('--x',v+'%');f.classList.toggle('unica',+v===100||+v===0);
 $('span').hidden=v<16;$('span+span').hidden=v>84;seletor('#modo',v>0&&v<100?50:v)
}
function mostra(n){
 const [a,b,x,y]=fotos[n];seletor('#cam',n);$('#a').src=$('#aa').href=a;$('#b').src=$('#bb').href=b;
 $('#aa').download=n+'-antes.jpg';$('#bb').download=n+'-depois.jpg';
 $('#conta').textContent=x.toLocaleString('pt-BR')+' → '+y.toLocaleString('pt-BR')+' triângulos por quadro';
}
$('#cam').onclick=e=>{if(e.target.value)mostra(e.target.value)};
$('#modo').onclick=e=>{if(e.target.value)muda(e.target.value)};
r.oninput=()=>muda(r.value);mostra('60m');muda(50);
</script></html>"""
(raiz/'comparar.html').write_text(html.replace('DADOS',json.dumps(capturas)))
