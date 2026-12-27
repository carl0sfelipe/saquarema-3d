// Integração no WebGL 2 e extração da geometria decodificada para medir.py.
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(process.env.PW+'/x.js')('playwright');
const [, ,out,url='http://127.0.0.1:8872/']=process.argv;
mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 for(const leve of [true,false]){
  const p=await b.newPage({viewport:{width:720,height:405}});
  p.on('pageerror',e=>{console.error(e);process.exitCode=1});
  p.on('console',m=>{if(m.type()==='error'){console.error(m.text());process.exitCode=1}});
  await p.goto(url+'?foto'+(leve?'&leve':''));
  await p.waitForFunction('window.pronto',null,{timeout:90000});
  if(leve){
   for(const name of ['terreno','ruas','casas','casas_canal','muros','pontes']){
    const dados=await p.evaluate(nome=>{
     M.s.updateMatrixWorld(true);
     const obj=M.s.getObjectByName(nome),g=obj.geometry;
     const xyz=g.attributes.position.clone().applyMatrix4(obj.matrixWorld);
     const V=new Float32Array(xyz.count*3);
     for(let i=0;i<xyz.count;i++)V.set([xyz.getX(i),xyz.getY(i),xyz.getZ(i)],3*i);
     const indices=Uint32Array.from(g.index.array);
     function base64(a){
      const v=new Uint8Array(a.buffer);let s='';
      for(let i=0;i<v.length;i+=8192)s+=String.fromCharCode(...v.subarray(i,i+8192));
      return btoa(s);
     }
     return {V:base64(V),T:base64(indices)};
    },name);
    for(const [k,a] of Object.entries(dados))writeFileSync(out+'/'+name+'.'+k,Buffer.from(a,'base64'));
   }
  }
  const t=await p.evaluate(()=>{
   let vistas={};
   for(const nome of ['canal','vista','alto','praia','point','campeonato']){
    M.campeonato(nome==='campeonato');M.vista(nome,true);M.quadro(0);
    vistas[nome]=M.pt().triangles;
   }
   M.campeonato(false);M.vista('canal',true);M.quadro(0);
   const agua=M.marca(-1590,-790);
   const casa=M.marca(-1514.93,-770.81);
   M.mede();M.tira();
   return {vistas,agua,casa};
  });
  console.log(leve?'leve':'normal',t);
  assert.equal(t.agua,null);
  assert(t.casa.y>5&&t.casa.mar>250);
  assert(Math.max(...Object.values(t.vistas))<=1000000);
  if(leve){
   await p.locator('#marcar').click();
   await p.locator('#gps input').fill('-22.93204323, -42.49327738');
   await p.locator('#gps button').click();
   await p.evaluate(()=>M.quadro(7.1));
   assert(p.url().endsWith('#lugar=-1514.9,-770.8'));
   assert.match(await p.locator('#diz').innerText(),/Planta mapeada/);
   await p.goto(url+'?leve&foto#lugar=-1514.9,-770.8');
   await p.waitForFunction('window.pronto');
   await p.evaluate(()=>M.quadro(7.1));
   assert(await p.locator('#ficha').isVisible());
   console.log('Link aberto',await p.locator('#diz').innerText());
   await p.screenshot({path:out+'/lugar.jpg'});
  }
  await p.close();
 }
}finally{await b.close()}
