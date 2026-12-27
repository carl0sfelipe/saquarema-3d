// Dois polegares ao mesmo tempo, link direto e relogio de verdade. node ver/drone-dedos.mjs [URL]
import {createRequire} from "module";const {chromium}=createRequire(process.env.PW+"/x.js")("playwright"),url=process.argv[2]||"http://127.0.0.1:8872/";let ruim=0;
const b=await chromium.launch({channel:"chrome",args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]}),x=await b.newContext({viewport:{width:500,height:260},hasTouch:true,isMobile:true}),p=await x.newPage();p.on("pageerror",e=>{ruim++;console.log("ERRO",e.message)});p.on("console",m=>{if(m.type()==="error"){ruim++;console.log("console",m.text())}});
await p.goto(url+"?leve#drone");await p.waitForFunction("window.D&&D.estado.on",null,{timeout:60000});await p.evaluate(()=>{const f=M.r.render.bind(M.r);M.r.render=(a,b)=>{if(b!==M.c)f(a,b)}});await p.waitForTimeout(500);
const c=await x.newCDPSession(p),m=async q=>{const a=await p.locator(q).boundingBox();return[a.x+a.width/2,a.y+a.height/2]},[ex,ey]=await m(".dp.e"),[dx,dy]=await m(".dp.d"),t=(type,l)=>c.send("Input.dispatchTouchEvent",{type,touchPoints:l.map(([x,y,id])=>({x,y,id}))}),e=()=>p.evaluate(()=>({...D.estado,t:M.U.t.value,rolo:scrollY}));
const ok=(n,v,d)=>{v||ruim++;console.log(v?"certo ":"ERRADO",n,d===undefined?"":JSON.stringify(d))};
const a=await e();await t("touchStart",[[ex,ey,0]]);await t("touchStart",[[ex,ey,0],[dx,dy,1]]);await t("touchMove",[[ex,ey-50,0],[dx,dy-50,1]]);const alvo=a.t+1.2;await p.waitForFunction(v=>M.U.t.value>v,alvo,{timeout:15000});const z=await e();ok("os dois polegares juntos: sobe e anda",z.p[1]>a.p[1]+1&&z.p[0]<a.p[0]-1,[a.p,z.p].map(q=>q.map(Math.round)));
await t("touchEnd",[]);await p.waitForFunction(v=>M.U.t.value>v,z.t+2.6,{timeout:15000});const s=await e();ok("soltou os dois, parou",Math.hypot(...s.v)<.01,s.v);ok("a pagina nao rolou",s.rolo===0);
await p.evaluate(()=>D.leva(-1750,55,-1260,0));
await t("touchStart",[[dx,dy,1]]);await t("touchMove",[[dx,dy-50,1]]);
await p.waitForFunction(v=>M.U.t.value>v,s.t+4,{timeout:15000});
await t("touchEnd",[]);ok("com o dedo voa na extensão norte",(await e()).p[2]<-1262);
process.exitCode=ruim?1:0;console.log(ruim?ruim+" problemas":"TUDO CERTO");await b.close();
