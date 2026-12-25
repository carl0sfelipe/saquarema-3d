// Filma o mundo quadro a quadro, na vertical. Uso: node filma.mjs PASTA plano[,plano] [prova]
import {createRequire} from "module";import fs from "fs";
const {chromium}=createRequire(process.env.PW+"/x.js")("playwright"),[,,out,quais,prova]=process.argv,F=30;
export const P={ // de, ate, olhar de, olhar ate, segundos, campeonato, hora do mar
 a:{p:[-1521,33,-292],q:[-1518,56,-244],a:[-1440,31,-228],b:[-1395,24,-220],s:4.5},
 b:{p:[-1482,27,-268],q:[-1470,43,-262],a:[-1449,28,-235],b:[-1441,41,-226],s:3.5},
 c:{p:[-250,9,-286],q:[-425,7,-302],a:[-380,4,-330],b:[-590,5,-332],s:4.5},
 d:{segue:1,s:5,ev:1,t:7.2},
 e:{p:[-88,19,-222],q:[-150,13,-248],a:[-140,8,-305],b:[-205,9,-318],s:4.5,ev:1},
 f:{p:[-212,7,-292],q:[-240,15,-268],a:[-262,17,-335],b:[-264,17,-335],s:3.5,ev:1},
 g:{p:[-566,11,-366],q:[-552,42,-226],a:[-580,6,-402],b:[-585,3,-345],s:5},
 v:{p:[-395,64,-150],q:[-568,11,-369],a:[-520,4,-330],b:[-581,6,-403],s:5,pino:1},
 w:{p:[-528,40,-262],q:[-548,30,-282],a:[-580,4,-362],b:[-582,3,-372],s:3.2,lugar:[-582,-404]},
 z:{p:[-1518,50,-262],q:[-1566,104,-226],a:[-1400,24,-222],b:[-1190,6,-236],s:5},
 h:{p:[-1345,38,-120],q:[-1262,78,-52],a:[-1425,27,-212],b:[-1425,14,-200],s:5}};
const b=await chromium.launch({channel:"chrome",args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]}),e=prova?1/3:1;
const p=await b.newPage({viewport:{width:prova?360:540,height:prova?640:960},deviceScaleFactor:prova?1:4/3});p.on("pageerror",x=>{console.log("ERRO",x.message.slice(0,400));process.exit(1)});
await p.goto("http://127.0.0.1:8872/?foto");await p.waitForFunction("window.pronto",null,{timeout:60000});
for(const k of quais.split(",")){const o=P[k],n=Math.round(o.s*F),L=prova?[0,n>>1,n-1]:[...Array(n).keys()],t0=Date.now();
 await p.evaluate(([o])=>{M.campeonato(!!o.ev);M.o.manual=true;M.o.enabled=false;M.c.fov=o.segue?44:56;M.c.updateProjectionMatrix();M.U.t.value=o.t??9;if(o.segue)M.vista("point",true)},[o]);
 if(o.lugar)console.log(JSON.stringify(await p.evaluate(([o])=>{const l=M.marca(...o.lugar);M.mede();return l},[o])));
 if(o.pino)await p.evaluate(([o])=>{const T=M.T,r=new T.Raycaster(new T.Vector3(...o.q),new T.Vector3(...o.b).sub(new T.Vector3(...o.q)).normalize()),h=r.intersectObjects(M.s.children,true).find(x=>x.object.name==="casas"),g=new T.Group(),m=new T.MeshBasicMaterial({color:0xf0b429,toneMapped:false,fog:false});
  const c=new T.Mesh(new T.ConeGeometry(1.5,3.6,24).rotateX(Math.PI).translate(0,1.8,0),m),e=new T.Mesh(new T.SphereGeometry(1.9,24,16).translate(0,4.4,0),m),d=new T.Mesh(new T.SphereGeometry(.8,16,12).translate(0,4.4,0),new T.MeshBasicMaterial({color:0x0a3a42,fog:false}));d.scale.z=2.5;d.renderOrder=1;const q=h?h.point:new T.Vector3(...o.b);g.add(c,e);const anel=new T.Mesh(new T.TorusGeometry(1.95,.28,8,30).translate(0,4.4,0),new T.MeshBasicMaterial({color:0x0a3a42}));g.add(anel);g.position.set(q.x-1,q.y+5.2,q.z-3);M.s.add(g);window.pino=g;window.pinoY=g.position.y;console.log(h?.object.name,q.toArray())},[o]);
 for(const i of L){const f=`${out}/${k}-${String(i).padStart(4,"0")}.jpg`;if(!prova&&fs.existsSync(f)&&!o.segue)continue;
  const d=await p.evaluate(([o,i,n,F])=>{const u=n>1?i/(n-1):0,w=u*u*(3-2*u)*.6+u*.4,m=(a,b)=>a.map((x,j)=>x+(b[j]-x)*w);M.U.t.value=(o.t??9)+i/F;if(!o.segue){M.c.position.set(...m(o.p,o.q));M.o.target.set(...m(o.a,o.b))}else M.vista("point",true);M.c.lookAt(M.o.target);if(window.pino){pino.position.y=pinoY+Math.sin(i*.16)*.45;pino.rotation.y=Math.atan2(M.c.position.x-pino.position.x,M.c.position.z-pino.position.z);const e=Math.max(1,M.c.position.distanceTo(pino.position)/75);pino.scale.setScalar(e)}M.quadro(0);window.info=[M.r.info.render.triangles,M.r.info.render.calls];return M.r.domElement.toDataURL("image/jpeg",.94)},[o,i,n,F]);fs.writeFileSync(f,Buffer.from(d.split(",")[1],"base64"))}
 console.log(k,L.length,await p.evaluate(()=>info.join("/")),((Date.now()-t0)/L.length|0)+" ms por quadro")}
await b.close();
