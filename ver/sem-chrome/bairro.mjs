// Assa modelo/bairro.json: as casas, ruas e árvores ao norte do que já está no modelo (leste do mapa).
// Lugar das casas: Overture. Ruas: OpenStreetMap. Chão: o terreno do próprio modelo. Altura, cor e árvores: estimadas, só cenário.
// xvfb-run -a node ver/sem-chrome/bairro.mjs
import {abre} from "./nav.mjs";import fs from "fs";
const RAIZ=process.env.SAQUA||new URL("../../",import.meta.url).pathname.replace(/\/$/,"");
const X0=600,X1=2060,Z0=-1560,Z1=-700,P=4,AREA={x0:640,x1:1560,z0:-1480,z1:-750},MATA={x0:1100,x1:1500,z0:-1300,z1:-860},CORTE=-857;
const a=await abre({w:64,h:64}),T=a.T;await a.M.pronto;const s=a.M.s;s.updateMatrixWorld(true);
const nx=(X1-X0)/P+1,nz=(Z1-Z0)/P+1,H=new Float64Array(nx*nz).fill(-99),casas=[],v=[0,1,2].map(()=>new T.Vector3());
s.traverse(m=>{if(!m.isMesh||m.isInstancedMesh)return;const g=m.geometry.attributes.position;
 if(/^casas/.test(m.name)){for(let i=0;i<g.count;i++){v[0].fromBufferAttribute(g,i).applyMatrix4(m.matrixWorld);if(v[0].z<Z1+80&&v[0].x>X0)casas.push([v[0].x,v[0].z])}return}
 if(m.name!=="terreno")return;const ix=m.geometry.index;
 for(let i=0;i<ix.count;i+=3){v.forEach((q,k)=>q.fromBufferAttribute(g,ix.getX(i+k)).applyMatrix4(m.matrixWorld));const[A,B,C]=v,f=(e,o,p)=>[Math.max(0,Math.ceil((Math.min(A[e],B[e],C[e])-o)/P)),Math.min(p-1,Math.floor((Math.max(A[e],B[e],C[e])-o)/P))],[x0,x1]=f("x",X0,nx),[z0,z1]=f("z",Z0,nz),d=(B.x-A.x)*(C.z-A.z)-(C.x-A.x)*(B.z-A.z);if(Math.abs(d)<1e-9)continue;
  for(let j=z0;j<=z1;j++)for(let q=x0;q<=x1;q++){const x=X0+q*P-A.x,z=Z0+j*P-A.z,b=(x*(C.z-A.z)-(C.x-A.x)*z)/d,c=((B.x-A.x)*z-x*(B.z-A.z))/d;if(b>-1e-6&&c>-1e-6&&b+c<1+1e-6)H[j*nx+q]=Math.max(H[j*nx+q],A.y+b*(B.y-A.y)+c*(C.y-A.y))}}});
const y=(x,z)=>{const u=(x-X0)/P,w=(z-Z0)/P,i=Math.floor(u),j=Math.floor(w),e=u-i,f=w-j;return H[j*nx+i]*(1-e)*(1-f)+H[j*nx+i+1]*e*(1-f)+H[(j+1)*nx+i]*(1-e)*f+H[(j+1)*nx+i+1]*e*f};
const KX=111320*Math.cos(22.939*Math.PI/180),xy=p=>[(p[0]+42.4785)*KX,-(p[1]+22.939)*110800],r1=n=>Math.round(n*10)/10,area=p=>p.reduce((s,q,i)=>{const n=p[(i+1)%p.length];return s+q[0]*n[1]-n[0]*q[1]},0)/2,meio=p=>[0,1].map(k=>p.reduce((s,q)=>s+q[k],0)/p.length);
const dentro=(b,x,z)=>x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1,plantas=[];
for(const f of JSON.parse(fs.readFileSync(RAIZ+"/fontes/predios.geojson")).features){const g=f.geometry;for(const q of g.type==="Polygon"?[g.coordinates[0]]:g.coordinates.map(q=>q[0])){let p=q.slice(0,-1).map(xy);if(Math.abs(area(p))<8)continue;const[x,z]=meio(p);if(!dentro(AREA,x,z)||casas.some(c=>Math.max(Math.abs(c[0]-x),Math.abs(c[1]-z))<6))continue;if(area(p)<0)p.reverse();const h=p.map(q=>y(...q));plantas.push([r1(Math.min(...h)),r1(Math.max(...h)),...p.flat().map(r1)])}}
const ruas=[],eixos=[];
for(const e of JSON.parse(fs.readFileSync(RAIZ+"/fontes/ruas.json"))){const t=e.tags,l=({primary:11,secondary:10,tertiary:9,residential:7,unclassified:6.5,service:4,living_street:5})[t.highway]||2.6,p=e.geometry.map(q=>xy([q.lon,q.lat]));let c=[];const fim=()=>{if(c.length>1)ruas.push([l,t.surface==="asphalt"||l>8?1:0,...c.flat()]);c=[]};
 for(let i=0;i<p.length-1;i++){const[A,B]=[p[i],p[i+1]],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/6));for(let k=i?1:0;k<=n;k++){const x=A[0]+(B[0]-A[0])*k/n,z=A[1]+(B[1]-A[1])*k/n;if(x>X0+5&&x<X1-5&&z>Z0+5&&z<Z1-5)eixos.push([x,z,l]);if(x>X0+5&&x<X1-5&&z>Z0+5&&z<CORTE)c.push([r1(x),r1(y(x,z)),r1(z)].map((q,k)=>k===1?Math.round(y(x,z)*100)/100:q));else fim()}}fim()}
let semente=22;const acaso=()=>{semente=semente*1664525+1013904223>>>0;return semente/4294967296};
const seg=(x,z,p)=>{let m=1e9,d=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,e]=p[j],t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(e-b))/((c-a)**2+(e-b)**2||1)));m=Math.min(m,Math.hypot(x-a-(c-a)*t,z-b-(e-b)*t));if((b>z)!==(e>z)&&x<(c-a)*(z-b)/(e-b)+a)d=!d}return d?-m:m};
const pol=plantas.map(p=>{const q=[];for(let i=2;i<p.length;i+=2)q.push([p[i],p[i+1]]);return{q,c:meio(q)}}),arv=[];
for(let n=0;n<26000&&arv.length<1500;n++){const x=AREA.x0+acaso()*(AREA.x1-AREA.x0),z=AREA.z0+acaso()*(AREA.z1-20-AREA.z0),ma=dentro(MATA,x,z),k=.5+.5*Math.sin(x/47+Math.sin(z/39)*1.7)*Math.cos(z/53+1),e=.55+acaso()*.85;if(acaso()>(ma?.35+k*.65:.10+.16*k))continue;
 if(y(x,z)<2.5||arv.some(q=>Math.hypot(q[0]-x,q[2]-z)<(ma?2.6:4)*(q[3]+e)/1.4+1.2))continue;if(eixos.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]/2+3+2*e))continue;if(pol.some(o=>Math.abs(o.c[0]-x)<50&&Math.abs(o.c[1]-z)<50&&seg(x,z,o.q)<1.2+2.2*e))continue;arv.push([r1(x),r1(y(x,z)-.2),r1(z),Math.round(e*100)/100,acaso()<.06?1:0])}
const j={nota:"Casas: Overture Maps (ODbL). Ruas: OpenStreetMap (ODbL). Altura, cor e arvores estimadas.",casas:plantas,ruas,arvores:arv};fs.writeFileSync(RAIZ+"/modelo/bairro.json",JSON.stringify(j));console.log("casas",plantas.length,"ruas",ruas.length,"arvores",arv.length,"bytes",fs.statSync(RAIZ+"/modelo/bairro.json").size);process.exit(0);
