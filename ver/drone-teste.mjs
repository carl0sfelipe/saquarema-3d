// Testa o drone pela tela de verdade. PW=pasta-do-playwright node ver/drone-teste.mjs PASTA cel|deitado|desk [URL]
import {createRequire} from "module";const {chromium}=createRequire(process.env.PW+"/x.js")("playwright"),[,,out,dev="cel",url="http://127.0.0.1:8872/"]=process.argv;
const V={desk:{width:1280,height:720},cel:{width:390,height:844},deitado:{width:844,height:390}}[dev],mob=dev!=="desk";let ruim=0;
const b=await chromium.launch({channel:"chrome",args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]}),x=await b.newContext({viewport:V,hasTouch:mob,isMobile:mob}),p=await x.newPage();
p.on("pageerror",e=>{ruim++;console.log("ERRO",e.message.slice(0,300))});p.on("console",m=>{if(m.type()==="error"){ruim++;console.log("console",m.text().slice(0,300))}});
await p.goto(url+(mob?"?foto&leve":"?foto"));await p.waitForFunction("window.pronto",null,{timeout:90000});
const ok=(n,v,d)=>{v||ruim++;console.log(v?"certo ":"ERRADO",n,d===undefined?"":JSON.stringify(d))};
// anda no tempo sem desenhar; so desenha nas fotos
await p.evaluate(()=>{const r=M.r,f=r.render.bind(r);window.anda=async(s,dt=1/30)=>{r.render=(a,b)=>{if(b!==M.c)f(a,b)};for(let i=0;i<s/dt;i++){M.quadro(dt);if(i%15==14)await new Promise(z=>setTimeout(z))}r.render=f}});
const est=()=>p.evaluate(()=>D.estado),anda=s=>p.evaluate(s=>anda(s),s),foto=async n=>{await p.evaluate(()=>M.quadro(.001));await p.screenshot({path:`${out}/${dev}-${n}.jpg`,type:"jpeg",quality:85})};
const solta=async()=>{await p.mouse.up()},puxa=async(q,dx,dy)=>{const a=await p.locator(q).boundingBox(),cx=a.x+a.width/2,cy=a.y+a.height/2;await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx+dx*a.width*.45,cy-dy*a.height*.45,{steps:3})};
const f1=(a)=>a.map(v=>+v.toFixed(1)),dist=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
await foto("0-inicio");await p.locator("#pilotar").click();await p.waitForFunction("window.D&&D.estado.on");let e=await est(),z;await foto("1-entrou");
await anda(3);z=await est();ok("fica parado no ar",dist(e.p,z.p)<.01&&Math.abs(e.p[1]-z.p[1])<.01,f1(z.p));ok("aula no primeiro passo",z.aula===0);
await puxa(".dp.e",0,1);await anda(2);await solta();await anda(2);e=await est();ok("esquerda para cima sobe",e.p[1]>z.p[1]+6&&dist(e.p,z.p)<.01,f1(e.p));ok("aula avancou",e.aula===1);await anda(1);z=await est();ok("soltou, parou",Math.abs(z.p[1]-e.p[1])<.01);
const g0=z.giro;await puxa(".dp.e",1,0);await anda(1);await foto("2-aula");await solta();await anda(1);e=await est();ok("esquerda para o lado gira a direita",e.giro>g0+30&&dist(e.p,z.p)<.01,[g0,e.giro]);
await p.evaluate(()=>{const s=D.estado;D.leva(...s.p,-90)});z=await est();await puxa(".dp.d",0,1);await anda(3);await foto("3-frente");await solta();e=await est();ok("frente vai para o oeste",e.p[0]<z.p[0]-15&&Math.abs(e.p[2]-z.p[2])<.5,f1(e.p));ok("normal chega a 12 m/s",Math.abs(Math.hypot(...e.v)-12)<.2,Math.hypot(...e.v));z=e;await anda(3);e=await est();ok("freia e para",Math.hypot(...e.v)<.01&&dist(e.p,z.p)<16,dist(e.p,z.p));
z=e;await puxa(".dp.d",1,0);await anda(2);await solta();await anda(2);e=await est();ok("lado direito vai para o norte, sem girar",e.p[2]<z.p[2]-5&&Math.abs(e.p[0]-z.p[0])<.5&&e.giro===z.giro,f1(e.p));
z=e;{const a=await p.locator(".dg").boundingBox();await p.mouse.move(a.x+34,a.y+a.height*.5);await p.mouse.down();await p.mouse.move(a.x+34,a.y+a.height*.75,{steps:3});await solta()}await anda(.2);e=await est();ok("camera inclina para baixo",e.tilt<-30,e.tilt);ok("aula terminou",e.aula===-1);await foto("4-camera-baixo");
const bot=t=>p.locator("#dr button",{hasText:t}).first();
if(!mob){z=await est();await p.keyboard.down("KeyW");await p.keyboard.down("ArrowUp");await anda(1);await p.keyboard.up("KeyW");await p.keyboard.up("ArrowUp");await anda(3);e=await est();ok("teclado sobe e anda",e.p[1]>z.p[1]+1&&dist(e.p,z.p)>3);await p.keyboard.down("KeyE");await anda(1);await p.keyboard.up("KeyE");ok("E levanta a camera",(await est()).tilt>e.tilt+30);}
await p.evaluate(()=>{const g={connected:true,axes:[0,0,0,-1],buttons:[]};navigator.getGamepads=()=>[g]});z=await est();await anda(1.5);await p.evaluate(()=>{navigator.getGamepads=()=>[]});await anda(3);ok("controle de videogame anda",dist((await est()).p,z.p)>5);
// contra a igreja, na altura das paredes
for(const m of["N","S"]){await p.locator(`[data-m="${m}"]`).click();const h=await p.evaluate(()=>{D.leva(-1500,120,-226,90);const c=D.chao(-1437,-226);D.leva(-1500,Math.max(D.chao(-1500,-226)+3,c-3),-226,90);return[c,D.chao(-1500,-226),D.estado.p[1]]});await puxa(".dp.d",0,1);let bateu=0;for(let i=0;i<20;i++){await anda(.4);const q=await p.evaluate(()=>[D.estado.p[1]-D.chao(D.estado.p[0],D.estado.p[2]),D.estado.p[0]]);if(q[0]<.2)bateu++;if(i==15&&m=="N")await foto("5-igreja")}await solta();await anda(2);e=await est();ok("freia antes da igreja "+m,!bateu&&e.p[0]<-1410,[h.map(Math.round),f1(e.p),bateu])}
await p.locator('[data-m="N"]').click();
await p.evaluate(()=>D.leva(-500,40,-100,0));await puxa(".dp.e",0,-1);await anda(14);await solta();e=await est();ok("no mar nao afunda nem pousa",e.estado==="voa"&&e.p[1]>=2,f1(e.p));await bot("Pousar").click();ok("nao pousa no mar",(await est()).estado==="voa");
await p.evaluate(()=>{const c=D.estado.casa;D.leva(c[0],c[1]+110,c[2],0)});await puxa(".dp.e",0,1);await anda(5);await foto("6-alto");await solta();e=await est();ok("teto de 120 m",Math.abs(e.p[1]-e.casa[1]-120)<.1);
await p.evaluate(()=>D.leva(-1300,45,-150,0));await bot("Voltar para casa").click();let s=0;while(s<200&&(await est()).estado!=="chao"){await anda(5);s+=5;if(s==20)await foto("7-voltando")}e=await est();ok("voltou e pousou em casa",e.estado==="chao"&&dist(e.p,e.casa)<2,[s,f1(e.p)]);await foto("8-chao");
await bot("Decolar").click();await anda(3);e=await est();ok("decola e paira a um metro",e.estado==="voa"&&e.p[1]-e.casa[1]>.9&&e.p[1]-e.casa[1]<2,e.p[1]-e.casa[1]);await puxa(".dp.e",0,-1);await anda(4);await solta();ok("segurar para baixo pousa",(await est()).estado==="chao");await puxa(".dp.e",0,1);await anda(3);await solta();ok("para cima decola",(await est()).estado==="voa");
await p.evaluate(()=>D.leva(-2640,40,-150,-90));await puxa(".dp.d",0,1);await anda(4);await solta();ok("para no fim do mapa",Math.abs((await est()).p[0]+2650)<.01);
const canal=await p.evaluate(()=>{
  D.leva(-1588,30,-723,0);
  const tabuleiro=D.chao(-1588,-723),agua=D.chao(-1590,-790);
  D.leva(-1590,4,-790,0);
  return {tabuleiro,agua};
});
ok("sensor distingue ponte e água",canal.tabuleiro>5&&canal.agua<.4,canal);
await bot("Pousar").click();await anda(3);ok("não pousa na lagoa",(await est()).estado==="voa");
await p.evaluate(()=>D.leva(-1750,55,-1570,0));await puxa(".dp.d",0,1);await anda(5);await solta();
ok("avança além do limite antigo e para ao norte",Math.abs((await est()).p[2]+1600)<.01);
const lados=await p.evaluate(()=>{const q=[...document.querySelectorAll("#dr button,.dp,.dg,.dn")].map(k=>[k.className||k.id||k.dataset.m,k.getBoundingClientRect()]),f=[];q.forEach(([n,a],i)=>{if(a.left<0||a.right>innerWidth+.5||a.top<0||a.bottom>innerHeight+.5)f.push(n+" fora");q.slice(i+1).forEach(([m,b])=>{if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)f.push(n+" x "+m)})});return f});ok("nada por cima de nada",!lados.length,lados);
await bot("Sair").click();const w=await p.evaluate(()=>({on:D.estado.on,m:M.o.manual,e:M.o.enabled,h:location.hash,b:getComputedStyle(document.querySelector("#barra")).display,o:document.documentElement.style.overflow}));ok("sair devolve o mapa",!w.on&&!w.m&&w.e&&!w.h&&w.b==="flex"&&!w.o,w);await anda(.5);await foto("9-saiu");
await p.locator('[data-v="praia"]').click();await anda(3);ok("botoes de lugar funcionam",await p.evaluate(()=>M.c.position.distanceTo({x:-330,y:6,z:-262})<60));await p.locator("#pilotar").click();e=await est();ok("entra de novo sem repetir a aula",e.on&&e.aula===-1);
process.exitCode=ruim?1:0;console.log(ruim?ruim+" problemas":"TUDO CERTO");await b.close();
