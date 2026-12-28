// Drone com os comandos da DJI (Modo 2): esquerda sobe, desce e gira; direita anda. Soltou, ele para no ar.
// Velocidades perto das de um drone pequeno: C (Cine), N (Normal), S (Sport). A camera fica nivelada, como num gimbal.
const MODO={C:{v:6,sobe:3,desce:3,gira:35,ac:3},N:{v:12,sobe:5,desce:5,gira:65,ac:6},S:{v:16,sobe:5,desce:5,gira:95,ac:8}};
const TETO=120,LIM=[-2650,2300,-1600,1150],CASA=[-1010,-372],OLHA=[-1437,-226],G=Math.PI/180;
const CSS=`#dr{position:absolute;inset:0;color:#fff;font:600 14px/1.25 system-ui,sans-serif;pointer-events:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;text-shadow:0 1px 3px #05232ab0;--l:max(12px,env(safe-area-inset-left));--r:max(12px,env(safe-area-inset-right))}#dr[hidden]{display:none}
#dr button{pointer-events:auto;min-height:44px;padding:0 13px;font-size:14px;background:#0a3a42c9;color:#fff;touch-action:manipulation}#dr button[aria-pressed=true]{background:var(--a);color:var(--e)}
.dt{position:absolute;top:max(10px,env(safe-area-inset-top));left:var(--l);right:var(--r);display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between}.dt div{display:flex;gap:6px}.dt .dm{gap:0}.dm button{border-radius:0;min-width:44px;justify-content:center}.dm button:first-child{border-radius:5px 0 0 5px}.dm button:last-child{border-radius:0 5px 5px 0}
.dp{position:absolute;bottom:calc(26px + env(safe-area-inset-bottom));width:148px;height:148px;border-radius:50%;pointer-events:auto;touch-action:none;background:#0a3a4270;box-shadow:inset 0 0 0 2px #ffffff9c}.dp.e{left:calc(var(--l) + 8px)}.dp.d{right:calc(var(--r) + 8px)}
.dp i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;border-radius:50%;background:#f3f1eaf0;box-shadow:0 2px 8px #05232a80}.dp span{position:absolute;font-size:11px;left:0;right:0;text-align:center}.dp .c{top:7px}.dp .b1{bottom:7px}.dp .l1,.dp .r1{top:50%;margin-top:-7px;width:44px}.dp .l1{left:0;right:auto}.dp .r1{left:auto;right:0}
.dn{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(22px + env(safe-area-inset-bottom));display:grid;grid-template-columns:auto auto;gap:3px 16px;background:#0a3a4299;padding:7px 12px;border-radius:5px;font-variant-numeric:tabular-nums;white-space:nowrap}.dn b{font-size:16px}#dseta{display:inline-block;font-size:20px;line-height:14px;font-weight:800;color:var(--a)}
.dg{position:absolute;right:var(--r);top:50%;transform:translateY(-62%);height:150px;width:48px;pointer-events:auto;touch-action:none;cursor:ns-resize}.dg::before{content:"";position:absolute;left:32px;top:0;bottom:0;width:4px;border-radius:2px;background:#ffffffa8}.dg i{position:absolute;left:22px;width:24px;height:24px;margin-top:-12px;border-radius:50%;background:var(--a);box-shadow:0 1px 5px #05232a90}.dg span{position:absolute;right:30px;margin-top:-9px;font-variant-numeric:tabular-nums}
#davi{position:absolute;left:50%;top:calc(max(10px,env(safe-area-inset-top)) + 56px);transform:translateX(-50%);width:max-content;max-width:min(430px,calc(100% - 24px));padding:10px 14px;border-radius:5px;background:var(--c);color:var(--e);text-shadow:none;font-size:16px;text-align:center}#davi[hidden]{display:none}
@media(max-width:600px){#davi{top:calc(max(10px,env(safe-area-inset-top)) + 108px)}.dn{bottom:calc(190px + env(safe-area-inset-bottom))}.dg{transform:translateY(-70%)}}
@media(max-height:430px){.dp{width:128px;height:128px;bottom:calc(14px + env(safe-area-inset-bottom))}.dg{height:104px;transform:translateY(-78%)}}`;
const HTML=`<div class="dt"><div><button id="dsai">Sair</button><button id="dpou">Pousar</button><button id="dcas" aria-pressed="false">Voltar para casa</button></div><div class="dm" role="group" aria-label="Velocidade"><button data-m="C" title="Cine: devagar" aria-label="Cine, devagar">C</button><button data-m="N" title="Normal" aria-label="Normal">N</button><button data-m="S" title="Sport: rápido" aria-label="Sport, rápido">S</button></div></div>
<div id="davi" role="status" hidden></div>
<div class="dg" role="slider" aria-label="Inclinação da câmera" aria-valuemin="-90" aria-valuemax="60" aria-orientation="vertical"><i></i><span></span></div>
<div class="dn"><span>Altura <b id="dh"></b></span><span>Casa <b id="dd"></b> <span id="dseta" aria-hidden="true">↑</span></span><span>Anda <b id="dv"></b></span><span>Sobe <b id="ds"></b></span></div>
<div class="dp e"><span class="c">sobe</span><span class="b1">desce</span><span class="l1">gira</span><span class="r1">gira</span><i></i></div>
<div class="dp d"><span class="c">frente</span><span class="b1">trás</span><span class="l1">lado</span><span class="r1">lado</span><i></i></div>`;
export function drone(m,el){
 const {T,c,o,r,s}=m,st=document.createElement("style");st.textContent=CSS;document.head.append(st);
 const ui=document.createElement("div");ui.id="dr";ui.hidden=true;ui.innerHTML=HTML;el.append(ui);const $=q=>ui.querySelector(q),toque=matchMedia("(pointer:coarse)").matches;
 // mapa de alturas: desenha o chao visto de cima, em volta do drone, e le os metros de volta
 const N=512,rt=new T.WebGLRenderTarget(N,N),oc=new T.OrthographicCamera(-N/2,N/2,N/2,-N/2,1,900),alt=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`varying float y;void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
p=modelMatrix*p;y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`varying float y;void main(){float v=clamp((y+20.)/300.,0.,.9999)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}`});
 let H=null,buf=new Uint8Array(N*N*4),lendo=false;
 const foto=()=>{const x=Math.round(p.x),z=Math.round(p.z),some=[];oc.position.set(x,500,z);oc.up.set(0,0,-1);oc.lookAt(x,0,z);oc.updateMatrixWorld();s.traverse(k=>{if(k.visible&&k.userData.semAltura){k.visible=false;some.push(k)}});
  const f=s.fog,sm=r.shadowMap.needsUpdate;s.fog=null;s.overrideMaterial=alt;r.shadowMap.needsUpdate=false;const cor=r.getClearColor(new T.Color()),al=r.getClearAlpha();r.setClearColor(0,0);r.setRenderTarget(rt);r.clear();r.render(s,oc);r.setRenderTarget(null);r.setClearColor(cor,al);s.overrideMaterial=null;s.fog=f;r.shadowMap.needsUpdate=sm;some.forEach(k=>k.visible=true);
  const pr=(b)=>{H={x,z,b,ev:m.evento.visible}};if(!H){r.readRenderTargetPixels(rt,0,0,N,N,buf);pr(buf);return}
  lendo=true;const b=new Uint8Array(N*N*4);r.readRenderTargetPixelsAsync(rt,0,0,N,N,b).then(()=>pr(b)).catch(()=>{}).finally(()=>lendo=false)};
 const chao=(x,z)=>{const i=Math.floor(x-H.x+N/2),j=Math.floor(H.z-z+N/2);if(i<0||j<0||i>=N||j>=N)return 0;const k=(j*N+i)*4,b=H.b;return b[k+3]?Math.max(0,(b[k]+b[k+1]/255)/255*300-20):0};
 // no mar o piso sobe onde as ondas quebram
 const mar=(x,z)=>chao(x,z)<.4,piso=(x,z)=>mar(x,z)?((x>-420&&x<170&&z>-190&&z<210)||(x>-1100&&x<-580&&z>-160&&z<230)?5:2.2):Math.max(chao(x,z),chao(x+1,z),chao(x-1,z),chao(x,z+1),chao(x,z-1))+.6;
 // de onde olhar uma casa: acha o contorno dela no mapa de alturas e escolhe o lugar no ar que ve mais paredes sem nada na frente
 const mira=l=>{p.set(l.x,0,l.z);const mato=[];s.traverse(k=>{if(k.isInstancedMesh&&k.visible){k.visible=false;mato.push(k)}});H=null;foto();mato.forEach(k=>k.visible=true);let px=l.x,pz=l.z;const sobra=(x,z)=>{let m=1e9;for(let a=0;a<12;a++)for(const k of[9,14,19])m=Math.min(m,chao(x+k*Math.cos(a*Math.PI/6),z+k*Math.sin(a*Math.PI/6)));return chao(x,z)-m};
  // o ponto caiu no quintal: vai para o telhado mais perto, ate 8 m
  if(sobra(px,pz)<2.2)busca:for(let k=1;k<=8;k++)for(let a=0;a<24;a++){const x=l.x+k*Math.cos(a*Math.PI/12),z=l.z+k*Math.sin(a*Math.PI/12),x2=x+1.5*Math.cos(a*Math.PI/12),z2=z+1.5*Math.sin(a*Math.PI/12);if(sobra(x,z)>2.4&&sobra(x2,z2)>2.4){px=x2;pz=z2;break busca}}
  const X=Math.round(px),Z=Math.round(pz),y0=chao(px,pz);const R=[];for(let a=0;a<24;a++)for(const k of[8,12,17,22]){const x=px+k*Math.cos(a*Math.PI/12),z=pz+k*Math.sin(a*Math.PI/12);if(!mar(x,z))R.push(chao(x,z))}R.sort((a,b)=>a-b);const pe=Math.min(y0,R[R.length*.15|0]??y0);
  const V=new Set(),F=[[X,Z,y0]],P=[];while(F.length){const[x,z,y]=F.pop(),k=x+","+z,h=chao(x+.5,z+.5);if(V.has(k)||Math.hypot(x-X,z-Z)>16||h<pe+2||Math.abs(h-y)>1.3||Math.abs(h-y0)>4)continue;V.add(k);P.push([x+.5,z+.5]);F.push([x+1,z,h],[x-1,z,h],[x,z+1,h],[x,z-1,h])}
  if(P.length<9)for(let a=0;a<12;a++)P.push([px+5*Math.cos(a*Math.PI/6),pz+5*Math.sin(a*Math.PI/6)]);const cx=P.reduce((a,q)=>a+q[0],0)/P.length,cz=P.reduce((a,q)=>a+q[1],0)/P.length,topo=P.reduce((a,q)=>Math.max(a,chao(q[0],q[1])),pe),raio=Math.max(5,...P.map(q=>Math.hypot(q[0]-cx,q[1]-cz))),alt=topo-pe;
  H=null;foto();const B=[];for(let a=0;a<24;a++){const n=[Math.cos(a*Math.PI/12),Math.sin(a*Math.PI/12)];let m=0;for(const q of P)m=Math.max(m,(q[0]-cx)*n[0]+(q[1]-cz)*n[1]);let k=0;for(const q of P){const d=(q[0]-cx)*n[0]+(q[1]-cz)*n[1],e=Math.abs((q[0]-cx)*n[1]-(q[1]-cz)*n[0]);if(e<1.5)k=Math.max(k,d)}for(const h of[.35,.8])B.push([cx+n[0]*((k||m)+1.6),pe+Math.max(1,alt*h),cz+n[1]*((k||m)+1.6),n])}
  const livre=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[2]-a[2]);for(let k=2;k<d;k+=1){const u=k/d;if(chao(a[0]+(b[0]-a[0])*u,a[2]+(b[2]-a[2])*u)>a[1]+(b[1]-a[1])*u)return false}return true},larg=el.clientWidth/el.clientHeight,dist=Math.max(20,raio*(larg<.8?2.9:2.4)+4),dm=Math.hypot(l.bx-cx,l.bz-cz)||1;let melhor=null;
  for(const k of[1,1.25,1.5])for(const sobe of[5,9,14,20])for(let a=0;a<24;a++){const n=[Math.cos(a*Math.PI/12),Math.sin(a*Math.PI/12)],x=cx+n[0]*dist*k,z=cz+n[1]*dist*k,y=topo+sobe;if(x<LIM[0]||x>LIM[1]||z<LIM[2]||z>LIM[3])continue;let perto=0;for(let i=-4;i<=4;i+=2)for(let j=-4;j<=4;j+=2)perto=Math.max(perto,chao(x+i,z+j));if(perto>y-2.5)continue;
   let ve=0,t=0;for(const b of B)if(b[3][0]*n[0]+b[3][1]*n[1]>.3){t++;if(livre([x,y,z],b))ve++}let tapa=0;for(let u=.1;u<.65;u+=.05)if(chao(x+(cx-x)*u,z+(cz-z)*u)>pe+2.2)tapa++;const nota=ve/t-.02*tapa-.012*sobe-.25*(k-1)+.1*((l.bx-cx)*n[0]+(l.bz-cz)*n[1])/dm;if(!melhor||nota>melhor.nota)melhor={nota,ve:ve/t,x,y,z}}
  melhor||={x:cx,y:topo+28,z:cz+18,ve:0,nota:0};const q=Math.hypot(melhor.x-cx,melhor.z-cz),f=(larg<.8?66:52)/2*G;return{...melhor,cx,cz,pe,topo,raio,giro:Math.atan2(cx-melhor.x,melhor.z-cz),inclina:(Math.atan2((pe+topo)/2-melhor.y,q)-Math.atan((larg<.8?.16:.04)*Math.tan(f)))/G}};
 const p=new T.Vector3(),v=new T.Vector3(),casa=new T.Vector3(),foco=new T.Vector3();let ponto=null,espera=false,on=false,gz=0,vy=0,tilt=-8,vt=0,modo="N",estado="voa",fase=0,baixo=0,guarda=null,aula=-1,feito=0,bloq=0,ultimo="",some=0,nt=0;
 const E={x:0,y:0},D={x:0,y:0},tecla=new Set();let giz=0;
 const curva=k=>Math.abs(k)<.06?0:Math.sign(k)*Math.pow((Math.abs(k)-.06)/.94,1.6),lim=(k,a,b)=>Math.min(b,Math.max(a,k)),chega=(a,b,q)=>a+lim(b-a,-q,q);
 const diz=(t,seg=3)=>{some=seg;if(t!==ultimo){ultimo=t;$("#davi").textContent=t;$("#davi").hidden=!t}};
 const AULA=[[()=>E.y>.3,toque?"Alavanca esquerda para cima: ele sobe. Solte e ele para no ar.":"Tecla W: ele sobe. S desce. Solte e ele para no ar."],[()=>Math.abs(E.x)>.3,toque?"Alavanca esquerda para o lado: ele gira.":"Teclas A e D: ele gira."],[()=>D.y>.3,toque?"Alavanca direita para cima: ele vai para a frente.":"Seta para cima: ele vai para a frente."],[()=>Math.abs(D.x)>.3,toque?"Alavanca direita para o lado: ele anda de lado, sem girar.":"Setas para os lados: ele anda de lado, sem girar."],[()=>Math.abs(vt)>4,toque?"Arraste a bolinha amarela: a câmera olha para cima ou para baixo.":"Teclas Q e E, ou a roda do mouse: a câmera olha para baixo ou para cima."]];
 const fimAula=()=>{aula=-1;try{localStorage.setItem("saqua-drone","1")}catch{}diz("Pronto, você já sabe voar. "+(ponto?"Dê a volta na casa.":"Que tal ir até a igreja?"),5)};
 // alavancas na tela
 const alav=(q,S)=>{const a=$(q),n=a.querySelector("i");let id=null;const R=()=>a.clientWidth/2-26,mexe=e=>{const b=a.getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/R(),y=(b.top+b.height/2-e.clientY)/R();const h=Math.hypot(x,y);if(h>1){x/=h;y/=h}S.tx=x;S.ty=y};
  a.addEventListener("pointerdown",e=>{e.preventDefault();id=e.pointerId;a.setPointerCapture(id);mexe(e)});a.addEventListener("pointermove",e=>{if(e.pointerId===id)mexe(e)});const larga=e=>{if(e.pointerId===id){id=null;S.tx=S.ty=0}};a.addEventListener("pointerup",larga);a.addEventListener("pointercancel",larga);a.addEventListener("lostpointercapture",larga);S.tx=S.ty=0;S.pinta=()=>{n.style.transform=`translate(${S.x*R()}px,${-S.y*R()}px)`};S.solta=()=>{id=null;S.tx=S.ty=0}};
 alav(".dp.e",E);alav(".dp.d",D);
 const poe=k=>{tilt=lim(k,-90,60)},gb=$(".dg");
 const pega=(a,f)=>{let id=null,y=0;a.addEventListener("pointerdown",e=>{if(!on||id!==null)return;id=e.pointerId;y=e.clientY;a.setPointerCapture(id);f(e,0)});a.addEventListener("pointermove",e=>{if(e.pointerId===id){f(e,e.clientY-y);y=e.clientY}});for(const n of["pointerup","pointercancel"])a.addEventListener(n,e=>{if(e.pointerId===id)id=null})};
 pega(gb,e=>{const b=gb.getBoundingClientRect(),a=tilt;poe(60-150*(e.clientY-b.top)/b.height);vt+=Math.abs(tilt-a)});
 pega(r.domElement,(e,d)=>{const a=tilt;poe(tilt-d*.18);vt+=Math.abs(tilt-a)});
 r.domElement.addEventListener("wheel",e=>{if(on){e.preventDefault();poe(tilt-Math.sign(e.deltaY)*3);vt+=3}},{passive:false});
 const poeModo=k=>{modo=k;ui.querySelectorAll("[data-m]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===k))};ui.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{poeModo(b.dataset.m);diz({C:"Cine: devagar, bom para filmar.",N:"Normal.",S:"Sport: mais rápido."}[modo],2)});
 const TE=["KeyW","KeyS","KeyA","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyQ","KeyE"];
 addEventListener("keydown",e=>{if(!on||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==="Escape")return sai();if(TE.includes(e.code)){e.preventDefault();tecla.add(e.code)}});
 addEventListener("keyup",e=>tecla.delete(e.code));const larga=()=>{tecla.clear();E.solta();D.solta()};addEventListener("blur",larga);document.addEventListener("visibilitychange",()=>{if(document.hidden)larga()});
 const le=()=>{const k=(a,b)=>(tecla.has(a)?1:0)-(tecla.has(b)?1:0);let ex=E.tx+k("KeyD","KeyA"),ey=E.ty+k("KeyW","KeyS"),dx=D.tx+k("ArrowRight","ArrowLeft"),dy=D.ty+k("ArrowUp","ArrowDown");giz=k("KeyE","KeyQ");
  for(const g of navigator.getGamepads?.()||[]){if(!g||!g.connected||g.axes.length<4)continue;const z=i=>Math.abs(g.axes[i])<.1?0:g.axes[i];ex+=z(0);ey-=z(1);dx+=z(2);dy-=z(3);giz+=(g.buttons[12]?.pressed||g.buttons[7]?.pressed?1:0)-(g.buttons[13]?.pressed||g.buttons[6]?.pressed?1:0);break}
  E.x=lim(ex,-1,1);E.y=lim(ey,-1,1);D.x=lim(dx,-1,1);D.y=lim(dy,-1,1);giz=lim(giz,-1,1)};
 const pousa=()=>{if(estado==="chao"){estado="decola";diz("Decolando")}else if(estado==="pousa"){estado="voa";diz("Pouso cancelado",2)}else if(mar(p.x,p.z))diz("Aqui é mar. Vá para a areia para pousar.");else{estado="pousa";diz("Pousando. Toque de novo para parar.",4)}};
 const volta=()=>{if(estado==="volta"){estado="voa";diz("Volta cancelada",2)}else if(estado!=="chao"){estado="volta";fase=0;diz("Voltando para casa. Toque de novo para parar.",4)}else diz("Ele está no chão. Toque em Decolar.")};
 $("#dpou").onclick=pousa;$("#dcas").onclick=volta;$("#dsai").onclick=()=>sai();
 const alvoV=new T.Vector3();
 const passo=dt=>{if(!on)return;le();const M=MODO[modo],pre=p.y;if(!lendo&&(Math.hypot(p.x-H.x,p.z-H.z)>110||H.ev!==m.evento.visible))foto();
  let gira=curva(E.x)*M.gira,sobe=curva(E.y);sobe*=sobe>0?M.sobe:M.desce;const fx=Math.sin(gz),fz=-Math.cos(gz);alvoV.set(fx*curva(D.y)-fz*curva(D.x),0,fz*curva(D.y)+fx*curva(D.x));if(alvoV.length()>1)alvoV.normalize();alvoV.multiplyScalar(M.v);
  const chaoY=piso(p.x,p.z);
  if(estado==="chao"){alvoV.set(0,0,0);v.set(0,0,0);gira=0;if(sobe>1)estado="decola";sobe=0}
  if(estado==="decola"){alvoV.set(0,0,0);gira=0;sobe=1.2;if(p.y>chaoY+.7){estado="voa";diz("No ar. Use as alavancas.",2)}}
  if(estado==="pousa"){alvoV.set(0,0,0);gira=0;sobe=-Math.min(3,.5+(p.y-chaoY)*.6)}
  if(estado==="volta"){const dx=casa.x-p.x,dz=casa.z-p.z,q=Math.hypot(dx,dz);alvoV.set(0,0,0);sobe=0;gira=0;
   if(q<1.2)fase=2;else if(fase===0&&(q<20||p.y>=59))fase=1;
   if(fase===0)sobe=5;else if(fase===1){const a=Math.atan2(dx,-dz),f=Math.atan2(Math.sin(a-gz),Math.cos(a-gz));if(q>4)gira=lim(f/G*2,-65,65);const w=Math.abs(f)<.5||q<4?Math.min(12,Math.sqrt(2*2.5*q)):0;alvoV.set(dx/q*w,0,dz/q*w)}
   else if(ponto){const f=Math.atan2(Math.sin(ponto.giro-gz),Math.cos(ponto.giro-gz)),h=ponto.y-p.y;sobe=lim(h,-5,5);gira=lim(f/G*2,-65,65);tilt=chega(tilt,ponto.inclina,40*dt);if(Math.abs(h)<.2&&Math.abs(f)<.02){estado="voa";diz("De volta à casa.",2)}}else{sobe=-Math.min(5,.5+(p.y-chaoY)*.5)}}
  // sensor: freia antes de bater; os limites sao os do mapa e 120 m de altura
  let barra=0;const w=alvoV.length(),va=v.length();if(w>.1||va>.3){const d=(va>.3?v:alvoV).clone().normalize(),h=(w>.1?alvoV:v).clone().normalize();for(const q of[d,h]){const ate=va*va/(2*M.ac)+5;for(let k=1;k<=ate;k+=.75)if(piso(p.x+q.x*k,p.z+q.z*k)>p.y+.15){const mx=Math.sqrt(Math.max(0,2*M.ac*.8*(k-3)));if(q===h&&w>mx){alvoV.setLength(Math.max(mx,1e-4));barra=1}if(q===d&&va>mx)v.setLength(Math.max(mx,1e-4));break}}}
  if(barra&&estado==="volta"&&fase===1){sobe=4;barra=0}
  const a=M.ac*dt;{const dx=alvoV.x-v.x,dz=alvoV.z-v.z,q=Math.hypot(dx,dz),k=q<1e-6?0:Math.min(1,a/q,1);v.x+=dx*k;v.z+=dz*k}
  v.y=chega(v.y,sobe,(estado==="decola"?4:9)*dt);vy=chega(vy,gira,M.gira*4*dt);gz+=vy*G*dt;
  let nx=p.x+v.x*dt,nz=p.z+v.z*dt;if(estado!=="chao"&&piso(nx,nz)>p.y+.5){nx=p.x;nz=p.z;v.x=v.z=0}
  const bx=lim(nx,LIM[0],LIM[1]),bz=lim(nz,LIM[2],LIM[3]),borda=bx!==nx||bz!==nz;if(bx!==nx)v.x=0;if(bz!==nz)v.z=0;p.x=bx;p.z=bz;p.y+=v.y*dt;
  const f=piso(p.x,p.z),teto=casa.y+TETO;if(p.y>teto){p.y=teto;v.y=0;if(sobe>.5)diz("Altura máxima: 120 metros. É o limite de drone no Brasil sem autorização.",2.5)}
  if(p.y<=f){p.y=pre<f&&estado!=="chao"?Math.min(f,Math.max(pre,p.y)+4*dt):f;if(v.y<0)v.y=0;
   if(estado==="pousa"||(estado==="volta"&&fase===2)){if(mar(p.x,p.z)){estado="voa"}else{estado="chao";diz("No chão. Toque em Decolar para voar de novo.",5)}}
   else if(estado==="voa"&&sobe<-1&&!mar(p.x,p.z)){baixo+=dt;if(baixo>1.2){estado="chao";baixo=0;diz("No chão. Toque em Decolar para voar de novo.",5)}}}else baixo=0;
  if(borda)diz("Fim do mapa. Vire e volte.",2);else if(barra)diz("Tem algo na frente. Suba ou desvie.",1.2);
  if(giz){poe(tilt+giz*45*dt);vt+=45*dt}
  // primeira vez: ensina um comando de cada vez; no link de uma casa, so depois que a pessoa mexe
  if(espera&&(Math.abs(E.x)+Math.abs(E.y)+Math.abs(D.x)+Math.abs(D.y)>.1||vt>0)){espera=false;aula=0;feito=0;vt=0}
  if(aula>=0&&estado==="voa"&&!barra&&!borda){feito=AULA[aula][0]()?feito+dt:feito;if(feito>(aula===4?0:.7)){aula++;feito=0;vt=0;if(aula>=AULA.length)fimAula()}if(aula>=0)diz(AULA[aula][1],1)}
  if(some>0&&(some-=dt)<=0)diz("",0);
  pinta();nt-=dt;if(nt<=0){nt=.1;numeros()}};
 const pinta=()=>{c.position.copy(p);c.rotation.set(tilt*G,-gz,0,"YXZ");o.target.set(p.x+Math.sin(gz)*55,Math.max(0,p.y-20),p.z-Math.cos(gz)*55);E.pinta();D.pinta();const g=(60-tilt)/150*100,i=gb.querySelector("i"),t=gb.querySelector("span");i.style.top=t.style.top=g+"%";t.textContent=Math.round(tilt)+"°";gb.setAttribute("aria-valuenow",Math.round(tilt))};
 const numeros=()=>{const n=k=>(Math.abs(k)<.05?0:k).toFixed(1).replace(".",","),d=Math.hypot(p.x-foco.x,p.z-foco.z);$("#dh").textContent=Math.round(p.y-casa.y)+" m";$("#dd").textContent=Math.round(d)+" m";$("#dv").textContent=Math.round(Math.hypot(v.x,v.z)*3.6)+" km/h";$("#ds").textContent=n(v.y)+" m/s";$("#dseta").style.transform=`rotate(${Math.atan2(foco.x-p.x,p.z-foco.z)-gz}rad)`;$("#dpou").textContent=estado==="chao"?"Decolar":estado==="pousa"?"Parar pouso":"Pousar";$("#dcas").setAttribute("aria-pressed",estado==="volta")};
 const lente=()=>{const a=el.clientWidth/el.clientHeight;c.fov=a<.8?66:52;c.updateProjectionMatrix()};new ResizeObserver(()=>{if(on)lente()}).observe(el);
 const entra=l=>{if(on)return;m.para();guarda={fov:c.fov,near:c.near,rolo:document.documentElement.style.overflow,hash:location.hash};on=true;scrollTo({top:0,behavior:"instant"});document.documentElement.style.overflow="hidden";c.near=.3;o.manual=true;o.enabled=false;el.classList.add("voando");ui.hidden=false;
  ponto=l?mira(l):null;p.set(ponto?ponto.x:CASA[0],0,ponto?ponto.z:CASA[1]);H=null;foto();casa.set(p.x,ponto?ponto.pe:piso(p.x,p.z)-.6,p.z);p.y=ponto?ponto.y:casa.y+10;foco.copy(casa);if(ponto){foco.set(ponto.cx,ponto.topo,ponto.cz);m.aponta(ponto.cx,ponto.topo,ponto.cz)}m.risco(false);v.set(0,0,0);vy=0;gz=ponto?ponto.giro:Math.atan2(OLHA[0]-p.x,-(OLHA[1]-p.z));tilt=ponto?ponto.inclina:-8;vt=0;estado="voa";ultimo="";poeModo("N");lente();larga();
  let ja=null;try{ja=localStorage.getItem("saqua-drone")}catch{}aula=ja||ponto?-1:0;espera=!ja&&!!ponto;feito=0;if(ponto)diz("O drone está parado na frente da casa. Voe em volta e veja o que está diferente.",9);else if(ja)diz(toque?"No ar. Esquerda sobe e gira, direita anda.":"No ar. W A S D sobe e gira, setas andam, Q e E mexem a câmera.",5);
  history.replaceState(null,"",l?"#drone="+l.x.toFixed(1)+","+l.z.toFixed(1):"#drone");o.passo=passo;pinta();numeros();$("#dsai").focus({preventScroll:true});if(toque&&el.requestFullscreen&&navigator.userActivation?.isActive)el.requestFullscreen({navigationUI:"hide"}).catch(()=>{})};
 const sai=()=>{if(!on)return;on=false;if(ponto)m.risco(true);larga();o.passo=null;ui.hidden=true;el.classList.remove("voando");document.documentElement.style.overflow=guarda.rolo;c.fov=guarda.fov;c.near=guarda.near;c.updateProjectionMatrix();const k=lim(tilt,-80,-3)*G,q=60;o.target.set(p.x+Math.sin(gz)*Math.cos(k)*q,p.y+Math.sin(k)*q,p.z-Math.cos(gz)*Math.cos(k)*q);o.manual=false;o.enabled=true;o.update();history.replaceState(null,"",location.pathname+(ponto?location.hash.replace("#drone=","#lugar="):guarda.hash==="#drone"?"":guarda.hash));if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});document.querySelector("#pilotar")?.focus({preventScroll:true})};
 return{entra,sai,get estado(){return{on,estado,modo,aula,p:p.toArray(),v:v.toArray(),giro:gz/G,tilt,casa:casa.toArray(),foco:foco.toArray(),ponto,piso:H&&piso(p.x,p.z)}},leva(x,y,z,g){p.set(x,y,z);v.set(0,0,0);if(g!=null)gz=g*G;H=null;foto()},chao:(x,z)=>chao(x,z)};}
