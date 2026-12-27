"""Gera uma cópia única para abrir o canal por file://, sem enviar nada."""
import base64,gzip,json,re,sys
from pathlib import Path

def pacote(b):
    return base64.b64encode(gzip.compress(b,compresslevel=6,mtime=0)).decode()
modulos={}
for f in [Path('mundo.js'),Path('drone.js'),*Path('vendor').rglob('*.js')]:
    chave={'three.module.min.js':'three','three.core.min.js':'three-core'}.get(f.name,
           str(f).replace('vendor/','three/'))
    s=f.read_text().replace('"./three.core.min.js"','"three-core"')
    s=s.replace("'../utils/BufferGeometryUtils.js'","'three/addons/utils/BufferGeometryUtils.js'")
    # Na cópia local, o link de um ponto só é válido junto com o próprio HTML.
    if f.name=='mundo.js':
        s=s.replace('fetch(u,{signal:','fetch(window.arquivos[u],{signal:')
        s=re.sub(r'loadAsync\((base\+"modelo/\w+.png"\+V)\)',r'loadAsync(window.arquivos[\1])',s)
    modulos[chave]=pacote(s.encode())
assets={str(f):pacote(f.read_bytes()) for f in [*Path('modelo/web').glob('*.bin'),Path('modelo/fundo.png'),Path('modelo/quadras.png')]}
html=Path('index.html').read_text()
app=html.split('<script type="module">')[1].split('</script>')[0]
app=re.sub(r'import\("\./(mundo|drone)\.js\?v=[^"]+"\)',r'import("\1.js")',app)
app=app.replace('window.pronto=1;', 'm.vista("canal",true);window.pronto=1;')
app=app.replace('Link copiado','Link local copiado')
inicio=html.split('<link rel="preload"')[0]
inicio=re.sub(r'@font-face\{[^}]+\}','',inicio)
inicio=inicio.replace('Copiar link','Link local').replace('Saquarema em 3D. Arraste para olhar em volta e use os botões para viajar.', 'Piloto local do canal. Os links de lugares abrem nesta cópia.')
inicio=inicio.replace('</style>',"""
.topo{top:22px;left:clamp(16px,4vw,44px);right:auto;isolation:isolate}
.topo::before{content:"";position:absolute;inset:-50px -100px -75px -12vw;background:radial-gradient(ellipse at 28% 30%,#05292ad9,transparent 70%);z-index:-1}
.topo h1{font-size:clamp(44px,7vw,84px);letter-spacing:-.065em}
.topo p{font-size:15px;max-width:26ch;font-weight:600;text-shadow:0 1px 3px #05292a}
.barra{gap:6px}.barra button{padding:0 13px;font-size:15px}
</style>""")
creditos=Path('vendor/LICENSE-three').read_text()+'\n'+Path('LICENSE').read_text()
js="""
async function blob64(d,t){
 const bytes=Uint8Array.from(atob(d),c=>c.charCodeAt(0));
 const fluxo=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
 return URL.createObjectURL(new Blob([await new Response(fluxo).arrayBuffer()],{type:t}));
}
(async()=>{
 const imports={};
 for(const [k,d] of Object.entries(MODULOS))imports[k]=await blob64(d,"text/javascript");
 const map=document.createElement("script");map.type="importmap";
 map.textContent=JSON.stringify({imports});document.head.appendChild(map);
 window.arquivos={};
 for(const [k,d] of Object.entries(ASSETS)){
  arquivos[k+"?v=canal1"]=await blob64(d,k.endsWith('.png')?"image/png":"application/octet-stream");
 }
 APLICATIVO
})().catch(e=>{document.querySelector('#carga').textContent=String(e);console.error(e)});
"""
js=js.replace('MODULOS',json.dumps(modulos)).replace('ASSETS',json.dumps(assets)).replace('APLICATIVO',app)
out=Path(sys.argv[1])/'canal.html'
out.write_text(inicio+'<!--'+creditos+'--><script>'+js+'</script></html>')
print('Cópia offline',out.stat().st_size,'bytes')
