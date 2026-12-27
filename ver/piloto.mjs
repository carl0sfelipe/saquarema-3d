// Dois renders da mesma cena, câmera e relógio sem a interface do site.
import {createRequire} from 'node:module';
import {mkdirSync, writeFileSync} from 'node:fs';
const {chromium}=createRequire(process.env.PW+'/x.js')('playwright');
const [, ,out,url='http://127.0.0.1:8872/',modo='']=process.argv;
const cameras={
  '10m':[[-1603,10,-801],[-1571,4,-722]],
  '60m':[[-1638,60,-887],[-1512,2,-663]],
  '120m':[[-1370,120,-292],[-1510,1,-605]],
  morro:[[-1458,31,-249],[-1408,3,-470]]
};
mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const p=await b.newPage({viewport:{width:1440,height:810}});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text());process.exitCode=1}});
 await p.goto(url+'?foto'+modo);
 await p.waitForFunction('window.pronto',null,{timeout:90000});
 await p.evaluate(()=>{document.querySelector('#mundo').classList.add('voando');M.o.manual=true;M.o.enabled=false});
 await p.waitForTimeout(200);
 let bytes=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+r.encodedBodySize,performance.getEntriesByType('navigation')[0].encodedBodySize));
 const rel={bytes,cameras};
 for(const [nome,[pos,alvo]] of Object.entries(cameras)){
  const {foto,...dados}=await p.evaluate(([pos,alvo])=>{
    M.c.position.set(...pos);M.o.target.set(...alvo);M.c.lookAt(...alvo);
    M.c.fov=52;M.c.updateProjectionMatrix();M.U.t.value=4;M.sombra();M.quadro(0);
    const foto=M.r.domElement.toDataURL('image/jpeg',.95).split(',')[1];
    return {foto,triangulos:M.pt().triangles,chamadas:M.pt().calls};
  },[pos,alvo]);
  writeFileSync(out+'/'+nome+'.jpg',Buffer.from(foto,'base64'));rel[nome]=dados;
 }
 if(out.endsWith('depois')||modo){
  if(bytes>8000000||Object.keys(cameras).some(n=>rel[n].triangulos>1000000))throw Error('Orçamento de carga ou de triângulos excedido');
 }
 console.log(rel);
 writeFileSync(out+'/medidas.json',JSON.stringify(rel,null,2));
}finally{await b.close()}
