// Bairro ao norte do modelo principal: levanta casas e ruas a partir das plantas em modelo/bairro.json.
// Altura, cor, telhado e janelas são estimados. Um arquivo de detalhe (opcional) troca as casas de um lote por um modelo mais fiel.
export function bairro(T,B,detalhe){
 const pos=[],cor=[],k=new T.Color(),tinta=(h,f=1)=>{k.set(h);return[k.r*f,k.g*f,k.b*f]};
 const tri=(a,b,c,t)=>{pos.push(...a,...b,...c);cor.push(...t,...t,...t)},quad=(a,b,c,d,t)=>{tri(a,b,c,t);tri(a,c,d,t)};
 const malha=(nome)=>{const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos.splice(0),3));g.setAttribute("color",new T.Float32BufferAttribute(cor.splice(0),3));g.computeVertexNormals();const m=new T.Mesh(g);m.name=nome;return m};
 const PAR=[0xf4f0e6,0xf1e6cf,0xe9d8b8,0xe6c79c,0xdde3df,0xc9d8d6,0xe8bfa6,0xd9a98a,0xf7f5f0,0xe3dccb],TEL=[0xb0623f,0x9c5338,0xbc7550,0x8a5443],LAJ=[0xb0aeaa,0xc2beb4,0x9a9790],POR=[0x6b4427,0x8a5a33,0xe8e4da,0x3a5f7a];
 const naPlanta=(x,z,p)=>{let d=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])d=!d;return d};
 const fora=(detalhe||[]).flatMap(d=>d.tira||[]),some=(x,z,f=0)=>fora.some(p=>naPlanta(x,z,p)||f&&[[f,0],[-f,0],[0,f],[0,-f]].some(([a,b])=>naPlanta(x+a,z+b,p)));
 B.casas.forEach((q,n)=>{
  const y0=q[0],yb=q[1],p=[];for(let i=2;i<q.length;i+=2)p.push([q[i],q[i+1]]);const N=p.length,cx=p.reduce((s,v)=>s+v[0],0)/N,cz=p.reduce((s,v)=>s+v[1],0)/N;if(some(cx,cz))return;
  let al=(n*2654435761>>>0)/4294967296;const sorte=()=>al=al*9301.7+.2113-Math.floor(al*9301.7+.2113),lado=i=>{const a=p[i],b=p[(i+1)%N];return Math.hypot(b[0]-a[0],b[1]-a[1])},L=p.map((_,i)=>lado(i)),area=Math.abs(p.reduce((s,v,i)=>{const w=p[(i+1)%N];return s+v[0]*w[1]-w[0]*v[1]},0)/2),menor=Math.min(...L);
  const an=area>75&&area<330&&sorte()<.3?2:1,H=yb+an*2.8+.35,c=tinta(PAR[Math.floor(sorte()*10)]),re=c.map(v=>v*.55),P=(i,y,e=0)=>{const a=p[(i+N)%N];if(!e)return[a[0],y,a[1]];const o=p[(i+N-1)%N],b=p[(i+1)%N],u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-a[0],b[1]-a[1]],lu=Math.hypot(...u)||1,lv=Math.hypot(...v)||1,n1=[u[1]/lu,-u[0]/lu],n2=[v[1]/lv,-v[0]/lv],d=Math.max(.35,1+n1[0]*n2[0]+n1[1]*n2[1]);return[a[0]+(n1[0]+n2[0])/d*e,y,a[1]+(n1[1]+n2[1])/d*e]};
  // paredes, rodapé e aberturas
  for(let i=0;i<N;i++){quad(P(i,y0-.6),P(i+1,y0-.6),P(i+1,H),P(i,H),c);const l=L[i];if(l<2.4)continue;const a=p[i],b=p[(i+1)%N],u=[(b[0]-a[0])/l,(b[1]-a[1])/l],w=[u[1],-u[0]],F=(s,y,o)=>[a[0]+u[0]*s+w[0]*o,y,a[1]+u[1]*s+w[1]*o],pn=(s,m,ya,yc,o,t)=>quad(F(s-m,ya,o),F(s+m,ya,o),F(s+m,yc,o),F(s-m,yc,o),t);
   quad(F(0,y0-.6,.04),F(l,y0-.6,.04),F(l,yb+.28,.04),F(0,yb+.28,.04),re);
   const m=Math.max(1,Math.floor(l/3.4)),porta=i===Math.floor(al*N)?m>>1:-1;for(let f=0;f<an;f++)for(let j=0;j<m;j++){const s=(j+.5)*l/m,y=yb+.3+f*2.8;if(!f&&j===porta){pn(s,.48,yb,yb+2.35,.07,tinta(POR[Math.floor(sorte()*4)]));continue}if(sorte()<.22)continue;pn(s,.72,y+.9,y+2.15,.05,tinta(0xefebe2));pn(s,.62,y+1,y+2.05,.08,tinta(0x2b3a44,.8+sorte()))}}
  const telha=N===4&&menor>2.2&&menor<21&&sorte()<.82;
  if(telha){// quatro águas com beiral, ou duas quando é comprida e estreita
   const t=tinta(TEL[Math.floor(sorte()*4)],.85+sorte()*.25),e=.5,i0=L[0]+L[2]>=L[1]+L[3]?0:1,E=[0,1,2,3].map(i=>P(i0+i,H,e)),M=(a,b,s)=>a.map((v,i)=>v+(b[i]-v)*s),cu=[Math.min(L[i0+1],L[(i0+3)%4])][0]+1,alt=Math.min(2.6,cu*.21),com=L[i0]+1,rec=sorte()<.7?Math.min(.5,cu/2/com):.01,A=M(E[0],E[3],.5),Z=M(E[1],E[2],.5),R1=M(A,Z,rec),R2=M(Z,A,rec);R1[1]=R2[1]=H+alt;
   quad(E[0],E[1],R2,R1,t);quad(E[2],E[3],R1,R2,t);tri(E[1],E[2],R2,rec>.02?t:c);tri(E[3],E[0],R1,rec>.02?t:c);const be=tinta(0xefebe2,.85);for(let i=0;i<4;i++){const a=E[i],b=E[(i+1)%4];quad([a[0],H-.15,a[2]],[b[0],H-.15,b[2]],b,a,be)}quad(...E.map(v=>[v[0],H-.15,v[2]]).reverse(),be);
  }else{const lj=tinta(LAJ[Math.floor(sorte()*3)]),pl=.45;for(let i=0;i<N;i++){quad(P(i,H),P(i+1,H),P(i+1,H+pl),P(i,H+pl),c);quad(P(i+1,H,-.16),P(i,H,-.16),P(i,H+pl,-.16),P(i+1,H+pl,-.16),c);quad(P(i,H+pl),P(i+1,H+pl),P(i+1,H+pl,-.16),P(i,H+pl,-.16),c)}T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[]).forEach(f=>tri(...f.map(i=>P(i,H+.02)),lj))}
 });
 const casas=malha("casas_bairro");
 // ruas: calçada e pista assentadas no chão
 for(const q of B.ruas){const l=q[0],v=[];for(let i=2;i<q.length;i+=3)v.push([q[i],q[i+1],q[i+2]]);const faixa=(w,sobe,t)=>{const b=v.map((a,i)=>{const o=v[Math.max(0,i-1)],n=v[Math.min(v.length-1,i+1)],d=Math.hypot(n[0]-o[0],n[2]-o[2])||1,x=(n[2]-o[2])/d*w/2,z=-(n[0]-o[0])/d*w/2;return[[a[0]+x,a[1]+sobe,a[2]+z],[a[0]-x,a[1]+sobe,a[2]-z]]});for(let i=0;i<b.length-1;i++)quad(b[i][0],b[i][1],b[i+1][1],b[i+1][0],t)};if(l>5)faixa(l+3,.09,tinta(0xbdb7ab));faixa(l,.16,tinta(q[1]?0x6b6a68:0xa39c90))}
 const ruas=malha("ruas_bairro"),M=[casas,ruas];
 // detalhe: faces já prontas, [cor, x,y,z, x,y,z, ...] em leque
 for(const d of detalhe||[]){for(const[nome,L]of Object.entries(d.faces)){for(const[c,...q]of L){const t=tinta(c),v=[];for(let i=0;i<q.length;i+=3)v.push(q.slice(i,i+3));for(let i=1;i<v.length-1;i++)tri(v[0],v[i],v[i+1],t)}M.push(malha(nome))}}
 const arv=a=>({p:[a[0],a[1],a[2]],escala:a[3],tipo:a[4]?"palmeira":"copa_larga"});
 return{malhas:M,arvores:[...B.arvores.filter(a=>!some(a[0],a[2],3)).map(arv),...(detalhe||[]).flatMap(d=>(d.arvores||[]).map(arv))]}}
