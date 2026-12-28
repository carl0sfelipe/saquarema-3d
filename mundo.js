// Saquarema 3D no navegador. three.js (WebGL 2). O mar e as ondas sao desenho, nao previsao.
import * as T from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
import {MeshoptDecoder} from "three/addons/libs/meshopt_decoder.module.js";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import {Sky} from "three/addons/objects/Sky.js";
const Q=new URLSearchParams(location.search),leve=Q.has("leve")||/Android|iPhone|iPad/i.test(navigator.userAgent);
export const VISTAS={
 canal:{p:[-1638,60,-887],a:[-1512,2,-663]},vista:{p:[-1512,49,-262],a:[-1405,27,-216]},mar:{p:[-20,26,-60],a:[-420,4,-285]},igreja:{p:[-1500,43,-262],a:[-1437,31,-226]},morro:{p:[-1190,64,120],a:[-1430,20,-190]},
 point:{p:[60,7,-70],a:[-90,2,-40],segue:1},campeonato:{p:[-92,17,-112],a:[-158,7,-214]},alto:{p:[-420,620,760],a:[-640,0,-260]},lajes:{p:[128,13,30],a:[215,2,92]},
 rua:{p:[-470,9,-258],a:[-560,4,-285]},praia:{p:[-330,6,-262],a:[-520,5,-292]},frente:{p:[-1398,27,-262],a:[-1420,31,-228]}};
export function mundo(el,andou){
 const r=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance",preserveDrawingBuffer:Q.has("foto")});r.setPixelRatio(Math.min(devicePixelRatio,leve?1.5:2));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.62;r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false;r.shadowMap.type=T.PCFSoftShadowMap;el.append(r.domElement);r.domElement.setAttribute("aria-label","Saquarema em 3D");
 const s=new T.Scene(),c=new T.PerspectiveCamera(46,1,.8,16000),o=new OrbitControls(c,r.domElement);Object.assign(o,{maxPolarAngle:1.56,minDistance:12,maxDistance:3200,enableDamping:true,dampingFactor:.07});
 const sol=new T.Vector3(-.66,.55,.42).normalize(),nev=new T.Color(0xb9d3df);s.fog=new T.FogExp2(nev,.00016);
 const ceu=new Sky();ceu.scale.setScalar(12000);Object.assign(ceu.material.uniforms,{});const cu=ceu.material.uniforms;cu.turbidity.value=3.2;cu.rayleigh.value=.9;cu.mieCoefficient.value=.004;cu.mieDirectionalG.value=.8;cu.sunPosition.value.copy(sol);s.add(ceu);
 s.add(new T.HemisphereLight(0xcfe4f5,0x8d7f64,2.1));const l=new T.DirectionalLight(0xfff0d6,4.3);l.castShadow=true;l.shadow.mapSize.setScalar(leve?1024:2048);l.shadow.bias=-.0006;l.shadow.normalBias=.35;s.add(l,l.target);
 const U={t:{value:0},sol:{value:sol},nev:{value:nev},forca:{value:1}};
 const RU=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*ru(p);p=p*2.03+17.1;w*=.5;}return a;}`;
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide});mat.onBeforeCompile=h=>{h.vertexShader=h.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vW;").replace("#include <fog_vertex>","#include <fog_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;");h.fragmentShader=h.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vW;"+RU).replace("#include <color_fragment>",`#include <color_fragment>
  float d=distance(vW,cameraPosition),k=smoothstep(420.,20.,d);vec2 g=vW.xz+vW.y*vec2(.7,.4);diffuseColor.rgb*=1.+(fb(g*.9)-.47)*.55*k+(fb(g*.11)-.47)*.35;diffuseColor.rgb*=mix(1.,.62+.38*smoothstep(-.1,1.1,vW.y),step(vW.y,1.1));`)};
 // mar: ondulacao, cor pela distancia da praia e duas ondas que quebram (Point para oeste, Barrinha para leste)
 const W=leve?190:270,mg=new T.PlaneGeometry(1,1,W,W);mg.rotateX(-Math.PI/2);
 const ONDA=`uniform float t,forca;uniform sampler2D fundo;varying vec3 vW;varying vec4 vO;varying vec2 vQ;
 vec2 mapaUV(vec2 q){return (q+vec2(5120.,4480.))/vec2(7680.,5760.);}
 float perfil(float x){return x<0.?exp(x/9.):exp(-x*x/26.);}
 vec4 quebra(vec2 q,vec2 pico,vec2 dir,vec2 lado,float ph,float H){ // devolve altura, lancamento, espuma, crista
  float c=mod(t*.055+ph,1.);vec2 e=q-pico;if(abs(dot(e,lado)-110.)>330.||abs(dot(e,dir)+60.)>330.)return vec4(0.);float s=dot(e,dir)+mix(190.,-70.,c),u=dot(e,lado);float viva=smoothstep(0.,.18,c)*smoothstep(1.,.72,c);
  float ombro=smoothstep(-130.,-20.,u)*smoothstep(330.,170.,u);float ponta=mix(-30.,300.,smoothstep(.22,.95,c));float cai=smoothstep(ponta+16.,ponta-26.,u);
  float a=H*viva*ombro*mix(1.,.42,cai),y=a*perfil(s);float lab=exp(-pow((u-ponta)/13.,2.))*viva;float esp=cai*viva*ombro*smoothstep(-46.,2.,s)*smoothstep(7.,2.,s);
  return vec4(y,lab*a*1.25*smoothstep(.35,1.,perfil(s)),max(esp,lab*.75*smoothstep(-3.,2.5,s)*smoothstep(6.,3.,s)),y);}
 vec4 soma(vec2 q){
  vec3 mask=texture2D(fundo,mapaUV(q)).rgb;
  if(mask.g>.999)return vec4(0.);
  float y=0.;for(int i=0;i<6;i++){float f=float(i),a=1.25+sin(f*2.4)*.75,w=.028*pow(1.75,f);y+=.62/pow(1.62,f)*sin(dot(q,vec2(cos(a),sin(a)))*w+t*sqrt(9.8*w)+f*2.1);}
  float fd=texture2D(fundo,mapaUV(q)).r*255.;float raso=smoothstep(4.,70.,fd);vec4 w=vec4(y*.55*raso*forca,0.,0.,0.);
  vec2 d1=normalize(vec2(-.32,-1.)),l1=normalize(vec2(-1.,.32)),d2=normalize(vec2(.35,-1.)),l2=normalize(vec2(1.,.35));
  w+=quebra(q,vec2(10.,-30.),d1,l1,0.,3.4);w+=quebra(q,vec2(10.,-30.),d1,l1,.5,2.9);w+=quebra(q,vec2(-930.,10.),d2,l2,.25,2.5);w+=quebra(q,vec2(-930.,10.),d2,l2,.75,2.2);
  w.xyw*=smoothstep(2.,22.,fd);return w*(1.-mask.g);}`;
 // Reflexo do canal. Só três conjuntos de geometria estática, sem texturas de terceiros.
 const espelho=new T.WebGLRenderTarget(leve?320:640,leve?180:360);
 const reflexo=new T.Scene(),olho=new T.PerspectiveCamera(),projecao=new T.Matrix4();
 const mm=new T.ShaderMaterial({uniforms:Object.assign(U,{espelho:{value:espelho.texture},proj:{value:projecao},peso:{value:0},fundo:{value:null},ceuA:{value:new T.Color(0x5f9fc9)},centro:{value:new T.Vector2()}}),vertexShader:`uniform vec2 centro;${ONDA}
 void main(){vec2 u=uv*2.-1.;vec2 au=abs(u);vec2 q=centro+sign(u)*mix(au/.6*170.,170.*pow(vec2(7000./170.),(au-.6)/.4),step(.6,au));vQ=q;vec4 w=soma(q);vO=w;vec2 d=q.x>-480.?normalize(vec2(-.32,-1.)):normalize(vec2(.35,-1.));vec3 p=vec3(q.x+d.x*w.y,w.x,q.y+d.y*w.y);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform vec3 sol,nev,ceuA;${ONDA}${RU}

 uniform sampler2D espelho;
 uniform mat4 proj;
 uniform float peso;
 // Sombra simplificada dos tabuleiros, ao longo dos dois eixos OSM.
 float tabuleiro(vec2 p,vec2 a,vec2 b,float r){
  vec2 v=b-a;
  return 1.-smoothstep(r-1.,r+1.,length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.)));
 }
 float pontes(vec2 p){
  return max(max(tabuleiro(p,vec2(-1657,-709),vec2(-1588,-723),5.6),
                 tabuleiro(p,vec2(-1588,-723),vec2(-1514,-747),5.6)),
             tabuleiro(p,vec2(-1645,-663),vec2(-1522,-732),3.7));
 }
 vec3 lagoa(vec2 q,float d,float margem){
  vec2 a=q*vec2(.8,2.3)+t*vec2(.21,.47),b=q*vec2(2.,5.)-t*vec2(.15,.53);
  vec2 n=vec2(ru(a)-ru(a+.4),ru(b)-ru(b+.6));
  n*=1./(1.+.009*d);
  vec3 N=normalize(vec3(n.x*.085,1.,n.y*.12+n.x*.04));
  vec3 V=normalize(cameraPosition-vW),R=reflect(-V,N);
  float fr=.045+.88*pow(1.-clamp(dot(N,V),0.,1.),4.);
  float man=fb(q*.014),raso=smoothstep(0.,32.,margem*(.7+man));
  float canal=1.-smoothstep(580.,1060.,-q.y+man*125.);
  vec3 fundoL=mix(vec3(.028,.155,.14),vec3(.018,.255,.244),canal);
  vec3 cor=mix(vec3(.33,.31,.19),fundoL,sqrt(raso))*(.76+.46*man);
  cor=mix(cor,vec3(.018,.12,.145),smoothstep(60.,240.,margem)*.68);
  cor*=.74+.26*smoothstep(.0,6.,margem);
  // Mancha rasa observada ao norte da ponte. Localização e extensão ilustrativas.
  vec2 delta=q-vec2(-1500.,-913.);
  float banco=length(mat2(.91,.41,-.41,.91)*delta/vec2(114.,45.));
  cor=mix(cor,vec3(.46,.405,.29)*(.84+.42*man),.75*(1.-smoothstep(.35,1.42,banco+man*.58)));
  vec3 ce=mix(nev*.94,ceuA*.8,sqrt(abs(R.y)));
  if(distance(q,vec2(-1585,-722))<150.)cor*=1.-.48*pontes(q+sol.xz*10.);
  if(peso>.001){
   vec4 clip=proj*vec4(vW,1.);
   vec2 st=clip.xy/clip.w*.5+.5+n*vec2(.012,.022);
   vec4 re=texture2D(espelho,st);
   float vis=peso*step(0.,clip.w)*(1.-smoothstep(.46,.5,max(abs(st.x-.5),abs(st.y-.5))));
   ce=mix(ce,re.rgb*.8,vis*re.a);
   fr=mix(fr,max(fr,.41),vis*re.a);
  }
  cor=mix(cor,ce,fr);
  cor+=vec3(1.,.94,.83)*pow(max(dot(R,sol),0.),650.)*.95;
  return cor*(.99+.05*n.y);
 }
 void main(){vec2 q=vQ;float d=distance(vW,cameraPosition);
 vec3 mask=texture2D(fundo,mapaUV(q)).rgb;
 vec3 finalCor=vec3(0.);
 if(mask.g<.999){
 vec4 w=soma(q);float e=max(.5,d*.004);vec3 N=normalize(vec3(w.x-soma(q+vec2(e,0.)).x,e,w.x-soma(q+vec2(0.,e)).x));
  float k=1./(1.+d*.006);vec2 a=q*.42+t*vec2(.25,-.5),b=q*1.3-t*vec2(.5,.3);float pl=1.-smoothstep(.4,2.2,w.w);N=normalize(N+k*(.16+.24*pl)*vec3(ru(a)-ru(a+vec2(.6,0.))+.5*(ru(b)-ru(b+vec2(.6,0.))),0.,ru(a)-ru(a+vec2(0.,.6))+.5*(ru(b)-ru(b+vec2(0.,.6)))));
  vec3 V=normalize(cameraPosition-vW);float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.);float fd=texture2D(fundo,mapaUV(q)).r*255.;vec2 dentro=step(vec2(-5120.,-4480.),q)*step(q,vec2(2560.,1280.));fd=mix(255.,fd,dentro.x*dentro.y);
  vec2 c4=q*4.3+t*vec2(-.6,.5);N=normalize(N+.10*k*vec3(ru(c4)-ru(c4+vec2(.5,0.)),0.,ru(c4)-ru(c4+vec2(0.,.5))));fr=.02+.98*pow(1.-max(dot(N,V),0.),5.);float man=fb(q*.012)*.5+.75;vec3 cor=mix(vec3(.17,.40,.36),vec3(.018,.155,.20),smoothstep(4.,120.,fd*man));cor=mix(cor,vec3(.008,.07,.125),smoothstep(90.,255.,fd*man));cor=mix(vec3(.42,.40,.30),cor,smoothstep(0.,9.,fd));
  float pa=smoothstep(.35,2.8,w.w);cor=mix(cor,mix(vec3(.02,.20,.22),vec3(.10,.46,.40),smoothstep(.8,3.2,w.w)),pa*.85);{vec2 dd=q.x>-480.?normalize(vec2(-.32,-1.)):normalize(vec2(.35,-1.));float uu=dot(q,vec2(-dd.y,dd.x)),ss=dot(q,dd);cor*=1.+pa*.45*(fb(vec2(uu*1.1+t*1.2,ss*.16))-.47);cor+=vec3(.5,.56,.55)*pa*smoothstep(.62,.78,fb(vec2(uu*.8+t*.9,ss*.10+4.)))*.35;}vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 ce=mix(nev*.86,ceuA*.62,pow(R.y,.5));cor=mix(cor,ce,fr*.82);cor+=vec3(1.,.93,.78)*pow(max(dot(R,sol),0.),420.)*.9*k;
  float lf=smoothstep(520.,60.,d);float n=mix(.47,fb(q*.55+t*vec2(.12,-.35)),lf),n2=fb(q*.13-t*.04);float praia=smoothstep(26.+9.*sin(t*.32+q.x*.012),2.,fd)*dentro.x*dentro.y;float linhas=smoothstep(.5,1.,sin(fd*.34+t*.55+n2*7.))*smoothstep(46.,8.,fd);
  float gr=mix(.5,fb(q*2.3+t*vec2(.4,-.9)),lf);float esp=smoothstep(.12,.62,w.z*(.45+n*.75+gr*.55)-(1.-w.z)*(gr*.7)-(1.-lf)*1.1*fb(q*.085+t*vec2(.02,-.06))*(1.35-w.z))*mix(.8,1.,lf)+smoothstep(.42,.72,n+.16)*max(praia*.75,linhas*.7);esp=clamp(esp,0.,1.);cor=mix(cor,vec3(.86,.90,.90)*(.58+.32*n+.30*gr),esp);
  finalCor=cor;}
  if(mask.g>0.)finalCor=mix(finalCor,lagoa(q,d,mask.b*255.),mask.g);
  gl_FragColor=vec4(mix(finalCor*1.25,nev*.92,1.-exp(-pow(d*.00016,2.))),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`,side:T.DoubleSide});
 const mar=new T.Mesh(mg,mm);mar.frustumCulled=false;s.add(mar);
 const evento=new T.Group(),dia=new T.Group();s.add(evento,dia);evento.visible=false;
 const lote=(pai,geo,lista,f,som=true)=>{const i=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:1}),lista.length),x=new T.Object3D(),k=new T.Color();lista.forEach((q,n)=>{x.rotation.set(0,n*2.4,0);x.scale.setScalar(1);k.set(f(x,q,n));x.updateMatrix();i.setMatrixAt(n,x.matrix);i.setColorAt(n,k)});i.castShadow=som;i.computeBoundingSphere();pai.add(i);return i};
 // A malha continua compartilhada. Recortar por setor permite descartar instâncias fora da câmera.
 const grupos=[];
 const inst=(pai,geo,lista,f,som=true,pessoa=false)=>{
  const setores=new Map();
  const lado=pessoa?90:390;
  for(const q of lista){
   const v=q.p||q,key=Math.floor(v[0]/lado)+","+Math.floor(v[2]/lado);
   if(!setores.has(key))setores.set(key,[]);
   setores.get(key).push(q);
  }
  const lotes=[];
  for(const a of setores.values()){
   const i=lote(pai,geo,a,f,som);
   grupos.push({i,n:a.length,pessoa});lotes.push(i);
  }
  return lotes;
 };
 const ROU=[0xe4572e,0x0b6a75,0xf0b429,0xf3f1ea,0x2f6fa8,0x222a33,0xd96a8b,0x59a14f],PEL=[0x8a5a3a,0xb97a56,0xd9a066,0x4b2f20,0x6b442c];
 const cap=(r,l,x,y,z,rx=0,rz=0,n=6)=>new T.CapsuleGeometry(r,l,1,n).rotateX(rx).rotateZ(rz).translate(x,y,z),CAL=[0x24405c,0x1d2226,0x7a2e2e,0xcfc6b0,0x2f6b5a];
 const PECAS=[[mergeGeometries([cap(.15,.3,0,1.2,0),cap(.12,.12,0,1.36,0,0,Math.PI/2)]).scale(1.05,1,.8),n=>ROU[n*5%8]],[mergeGeometries([new T.SphereGeometry(.105,6,4).translate(0,1.66,.01),cap(.045,.42,-.24,1.13,.03,.12,-.14,4),cap(.045,.42,.24,1.13,.03,-.25,.14,4),cap(.055,.34,-.09,.25,0,.1,0,4),cap(.055,.34,.09,.25,.03,-.1,0,4)]),n=>PEL[n*3%5]],[new T.SphereGeometry(.118,6,4,0,7,0,1.7).translate(0,1.68,-.015),n=>[0x1b1512,0x2b1c14,0x5a3b22,0x15110f][n*7%4]],[mergeGeometries([cap(.085,.3,-.09,.66,0,.08,0,5),cap(.085,.3,.09,.66,.02,-.08,0,5)]),n=>CAL[n*11%5]]];
 const gente=(pai,a)=>PECAS.forEach(([g,co],j)=>inst(pai,g,a,(x,q,n)=>{x.position.set(...q);x.scale.setScalar(.92+(n*7%10)*.018);return co(n)},j%2==0||j==3,true));
 const arvores=a=>{const amas=(n,r,e)=>{const g=new T.IcosahedronGeometry(1,0),p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+.26*Math.sin(v.x*7+n)*Math.sin(v.y*6+n*2)*Math.sin(v.z*8);p.setXYZ(i,v.x*k*r,v.y*k*r*e,v.z*k*r)}g.computeVertexNormals();return g};
  const co=a.filter(q=>q.tipo!=="palmeira"),pa=a.filter(q=>q.tipo==="palmeira"),V=[0x3f5a26,0x4c6a2e,0x35501f,0x5b7336];[0,1,2].forEach(j=>inst(s,amas(j*3+1,[2.3,1.7,1.5][j],[.8,.85,.8][j]),co,(x,q,n)=>{const e=q.escala*1.25,w=n+j*2.1;x.scale.setScalar(e);x.position.set(q.p[0]+[0,1.5,-1.3][j]*e*Math.cos(w),q.p[1]+[2.7,3.4,2.3][j]*e,q.p[2]+[0,1.2,1.5][j]*e*Math.sin(w));return V[(n+j)%4]}));
  inst(s,new T.CylinderGeometry(.12,.24,3,5),co,(x,q)=>{x.scale.setScalar(q.escala*1.25);x.position.set(q.p[0],q.p[1]+1.2*q.escala,q.p[2]);return 0x5b4a35});
  inst(s,new T.CylinderGeometry(.13,.24,9,6),pa,(x,q)=>{const e=q.escala*1.7;x.scale.setScalar(e);x.position.set(q.p[0],q.p[1]+4.4*e,q.p[2]);return 0x85745a});const P=[],I=[];for(let k=0;k<11;k++){const w=k*Math.PI*2/11,b=P.length/3;for(let i=0;i<6;i++){const u=i/5,R=3.3*u,y=.9*u-2.6*u*u,z=.42*Math.sin(Math.PI*Math.min(1,u+.14));for(const m of[-1,0,1])P.push(R*Math.cos(w)-m*z*Math.sin(w),y-(m?.22:0),R*Math.sin(w)+m*z*Math.cos(w));if(i)for(const m of[0,1]){const q=b+(i-1)*3+m;I.push(q,q+1,q+3,q+1,q+4,q+3)}}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=inst(s,g,pa,(x,q,n)=>{const e=q.escala*1.7;x.scale.setScalar(e);x.position.set(q.p[0],q.p[1]+8.8*e,q.p[2]);return n%3?0x55722f:0x668238});m.forEach(i=>i.material.side=T.DoubleSide)};
 const G=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),feito={},V="?v=canal1";
 // baixa mostrando quanto falta; se a rede cair ou parar por 12 s, tenta de novo
 const baixa=async(u,n=0)=>{const ab=new AbortController();let q=setTimeout(()=>ab.abort(),12000);try{const x=await fetch(u,{signal:ab.signal});if(!x.ok)throw Error(x.status);const l=x.body.getReader(),P=[];let k=0;for(;;){const{done,value}=await l.read();if(done)break;clearTimeout(q);q=setTimeout(()=>ab.abort(),12000);P.push(value);k+=value.length;feito[u]=k;andou&&andou(Object.values(feito).reduce((a,b)=>a+b,0))}return await new Blob(P).arrayBuffer()}catch(e){if(n>=3)throw e;await new Promise(z=>setTimeout(z,600*(n+1)));return baixa(u,n+1)}finally{clearTimeout(q)}};
 const pega=n=>baixa(n).then(b=>G.parseAsync(b,"")).then(g=>{g.scene.traverse(m=>{if(m.isMesh){m.material=m.name==="casas_canal"?fachada:/^(casas|muros)$/.test(m.name)?casa:m.name==='igreja'?templo:m.name==='terreno'?chao:m.name==='costa_distante'?longe:mat;m.castShadow=!/terreno|costa|ruas|postes/.test(m.name);m.receiveShadow=true;m.frustumCulled=!/terreno|costa/.test(m.name)}});return g.scene});
 const base=(document.currentScript?.dataset?.base)||"";let alvo=null;
 const varia=(k,x)=>{const m=mat.clone();m.onBeforeCompile=h=>{mat.onBeforeCompile(h);h.fragmentShader=h.fragmentShader.replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\n"+x)};m.customProgramCacheKey=()=>k;return m};
 const casa=varia("casa",`{vec3 gn=normalize(cross(dFdx(vW),dFdy(vW)));if(abs(gn.y)>.25&&diffuseColor.r>diffuseColor.b*1.9){vec2 ld=normalize(gn.xz+1e-5);float fi=dot(vW.xz,vec2(-ld.y,ld.x))*3.6,fa=dot(vW.xz,ld)*2.4;diffuseColor.rgb*=mix(.92,.72+.42*abs(sin(fi*1.57))*(.8+.2*step(.18,fract(fa))),smoothstep(190.,30.,d));}else if(abs(gn.y)<.3)diffuseColor.rgb*=mix(1.,.80+.30*fb(vec2((vW.x+vW.z)*1.3,vW.y*.22)),smoothstep(260.,40.,d));if(diffuseColor.b>diffuseColor.r*1.15&&diffuseColor.b<.12)roughnessFactor=.18;}`);
 // Os detalhes de fachada são gráficos, não ampliam nem deslocam a planta.
 const fachada=varia("fachada",`{
   vec3 face=normalize((vec4(vNormal,0.)*viewMatrix).xyz);
   if(abs(face.y)<.15 && diffuseColor.r>.36){
     vec2 uv=vec2(dot(vec2(-face.z,face.x),vW.xz)/3.3,vW.y/3.12);
     vec2 cell=abs(fract(uv)-.5),aa=min(fwidth(uv),vec2(.25));
     vec2 win=1.-smoothstep(vec2(.24,.26)-aa,vec2(.24,.26)+aa,cell);
     vec3 vidro=mix(vec3(.042,.077,.105),vec3(.2,.27,.29),h2(floor(uv)));
     diffuseColor.rgb=mix(diffuseColor.rgb,vidro,win.x*win.y*(1.-smoothstep(260.,680.,d)));
   }
 }`);
 const templo=varia("templo",`{float br=smoothstep(.5,.8,min(diffuseColor.r,diffuseColor.b));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.92,.88)*(1.-.10*smoothstep(.5,.75,fb(vec2((vW.x+vW.z)*.9,vW.y*.16)))),br*.9);}`);
 const chao=varia("chao",`{float ve=smoothstep(.0,.06,diffuseColor.g-diffuseColor.r*1.02);float a1=fb(vW.xz*3.1),a2=fb(mat2(.8,.6,-.6,.8)*vW.xz*7.3+a1*2.);diffuseColor.rgb*=1.+ve*k*((a1-.47)*.8+(a2-.47)*.9);diffuseColor.rgb*=1.+(1.-ve)*k*(a2-.47)*.28;float ro=(1.-ve)*smoothstep(.56,.40,diffuseColor.r)*step(.9,vW.y)*(1.-smoothstep(90.,175.,length(vW.xz+vec2(1430.,195.))));vec2 rq=mat2(.8,.6,-.6,.8)*vW.xz;float tr=abs(fb(rq*vec2(.5,.09))-.47);diffuseColor.rgb*=1.-ro*(.55*smoothstep(.035,.0,tr)*smoothstep(500.,60.,d)-.35*(a1-.47));}`);chao.onBeforeCompile=(o=>h=>{o(h);h.fragmentShader=h.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
  {float e2=.35,b0=fb(vW.xz*.8);vec3 gg=vec3(fb(vW.xz*.8+vec2(e2,0.))-b0,0.,fb(vW.xz*.8+vec2(0.,e2))-b0);normal=normalize(normal-(viewMatrix*vec4(gg,0.)).xyz*1.1*k);}`)})(chao.onBeforeCompile);
 const longe=varia("longe",`{float f1=fb(vW.xz*.004),f2=fb(vW.xz*.021+9.),f3=fb(vW.xz*.09);vec3 mt=mix(vec3(.035,.07,.022),vec3(.10,.14,.045),f2*1.5-.25),pa=mix(vec3(.17,.18,.08),vec3(.27,.23,.14),f3);vec3 cc=mix(mt,pa,smoothstep(.44,.6,f1*.6+f2*.4));cc*=.8+.45*f3;diffuseColor.rgb=mix(cc,diffuseColor.rgb,smoothstep(.45,.55,diffuseColor.r)*.9);}`);
 const quadras={value:null};
 const anterior=chao.onBeforeCompile;
 chao.onBeforeCompile=h=>{
  anterior(h);h.uniforms.quadras=quadras;
  h.fragmentShader='uniform sampler2D quadras;\n'+h.fragmentShader.replace('#include <normal_fragment_begin>',`
   vec2 qv=(-vW.xz-vec2(980.,250.))/vec2(1024.,768.);
   if(all(greaterThan(qv,vec2(0.)))&&all(lessThan(qv,vec2(1.)))){
    vec4 tint=texture2D(quadras,qv);
    float fade=1.-smoothstep(.435,.5,max(abs(qv.x-.5),abs(qv.y-.5)));
    float peso=fade*smoothstep(.4,2.4,vW.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.338,.273)*(.7+.5*fb(vW.xz*.27)),tint.r*peso);
    diffuseColor.rgb*=1.-tint.a*peso*.65;
   }
   #include <normal_fragment_begin>`);
 };
 const pronto=Promise.all([new T.TextureLoader().loadAsync(base+"modelo/quadras.png"+V),pega(base+"modelo/web/saquarema.bin"+V),pega(base+"modelo/web/campeonato.bin"+V),baixa(base+"modelo/web/pontos.bin"+V).then(b=>JSON.parse(new TextDecoder().decode(b))),new T.TextureLoader().loadAsync(base+"modelo/fundo.png"+V),
  baixa(base+"modelo/bairro.json?v=casa3").then(b=>JSON.parse(new TextDecoder().decode(b))).catch(()=>null),
  // lotes modelados com mais cuidado: o arquivo fica só no servidor, e sem ele o mapa segue normal
  fetch(base+"modelo/detalhe.json?v=casa3").then(x=>x.ok?x.json():null).catch(()=>null),import("./bairro.js?v=casa3").catch(()=>null)]).then(([q,a,b,p,f,ba,de,mb])=>{
  if(ba&&mb){const n=mb.bairro(T,ba,de);n.malhas.forEach(m=>{m.material=/^casas/.test(m.name)?casa:mat;m.castShadow=/^casas/.test(m.name);m.receiveShadow=true;a.add(m)});p.arvores=p.arvores.concat(n.arvores)}
  q.flipY=false;quadras.value=q;
  a.updateMatrixWorld(true);
  const simples=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  simples.onBeforeCompile=h=>{
   h.vertexShader="varying float nivel;\n"+h.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nnivel=(modelMatrix*vec4(position,1.)).y;");
   h.fragmentShader="varying float nivel;\n"+h.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\nif(nivel<0.)discard;");
  };
  a.traverse(m=>{
   if(m.isMesh&&/^(pontes|casas_canal|igreja)$/.test(m.name)){
    const copia=new T.Mesh(m.geometry,simples);
    copia.applyMatrix4(m.matrixWorld);reflexo.add(copia);
   }
  });
  f.flipY=false;f.colorSpace=T.NoColorSpace;f.generateMipmaps=false;f.minFilter=T.LinearFilter;mm.uniforms.fundo.value=f;s.add(a);evento.add(b);arvores(p.arvores);gente(dia,p.pessoas);gente(evento,p.publico_campeonato);
  sujo=1;const gs=p.guarda_sois;inst(dia,new T.ConeGeometry(1.35,.55,8),gs,(x,q,n)=>{x.position.set(q[0],q[1]+2.25,q[2]);return[0xc8402f,0xf1eee4,0x2f6fa8,0xe0b13a,0x2b8c6b][n%5]});inst(dia,new T.CylinderGeometry(.03,.03,2.2,4),gs,(x,q)=>{x.position.set(q[0],q[1]+1.1,q[2]);return 0xe8e8e8},false)});
 // surfistas na onda do Point, so no dia de campeonato
 const surf=[0xf2542d,0x2aa7e0].map((co,i)=>{const g=new T.Group(),m=k=>new T.MeshStandardMaterial({color:k,roughness:.6,emissive:k,emissiveIntensity:.22}),P=(...a)=>new T.Mesh(mergeGeometries(a),m(0)),c1=(a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);return new T.CapsuleGeometry(r,d.length(),3,7).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())).translate(...A.add(B).multiplyScalar(.5).toArray())};
  // em pe, joelhos dobrados, bracos abertos no sentido da prancha
  const pele=P(c1([0,1.02,.2],[.12,.98,.62],.05),c1([.12,.98,.62],[.1,1.12,.95],.04),c1([0,1.02,-.05],[-.1,1.1,-.42],.05),c1([-.1,1.1,-.42],[-.05,1.3,-.68],.04),c1([.05,.08,.38],[.24,.42,.3],.065),c1([.05,.08,-.38],[.24,.4,-.22],.065),new T.SphereGeometry(.115,10,8).translate(.06,1.3,.2)),cam=P(c1([.0,.62,-.02],[.05,1.0,.1],.15)),cal=P(c1([.24,.42,.3],[0,.58,.05],.095),c1([.24,.4,-.22],[0,.58,-.08],.095)),cab=P(new T.SphereGeometry(.125,9,6,0,7,0,1.7).translate(.055,1.325,.185)),pr=new T.Mesh(new T.SphereGeometry(1,16,8).scale(.26,.045,.98),m(0xf7f4ea));
  [[pele,0xa06a45],[cam,co],[cal,0x27414f],[cab,0x2b1c14]].forEach(([x,k])=>{x.material=m(k)});g.add(pele,cam,cal,cab,pr);g.traverse(x=>x.castShadow=true);g.scale.setScalar(1.25);evento.add(g);return g});
 let seg=0,sujo=1,evA=false,voo=null;
 const vista=(k,ja)=>{const v=VISTAS[k];if(!v)return;voo=null;seg=v.segue?2:0;if(seg){alvo=null;return}const e=el.clientWidth/el.clientHeight<.8?1.25:1,p=new T.Vector3(...v.p),a=new T.Vector3(...v.a);p.sub(a).multiplyScalar(e).add(a);if(ja){c.position.copy(p);o.target.copy(a);o.update();alvo=null}else alvo={p,a,p0:c.position.clone(),a0:o.target.clone(),t:0}};
 r.domElement.addEventListener("pointerdown",()=>{alvo=null;seg=0});
 const ajusta=()=>{const w=el.clientWidth,h=el.clientHeight;r.setSize(w,h);c.aspect=w/h;c.updateProjectionMatrix()};new ResizeObserver(ajusta).observe(el);ajusta();vista("vista",true);
 const onda=()=>{const i=((U.t.value*.055)%1)<.86&&((U.t.value*.055)%1)>.3?0:.5,cc=(U.t.value*.055+i)%1,z=Math.min(1,Math.max(0,(cc-.22)/.73)),u=-30+330*z*z*(3-2*z),cr=-190+260*cc,n=1/Math.hypot(.32,1);return(a,b)=>[10-.32*n*(cr+b)-n*(u+a),-30-n*(cr+b)+.32*n*(u+a)]};
 const quadro=dt=>{U.t.value+=dt;if(seg){const f=onda(),p=el.clientWidth<el.clientHeight*.8?f(-9,15):f(-20,18),a=el.clientWidth<el.clientHeight*.8?f(12,3):f(60,17);const P=new T.Vector3(p[0],4.2,p[1]),A=new T.Vector3(a[0],2.4,a[1]);const k=seg===2?1:1-Math.exp(-dt*1.6);if(seg===2||c.position.distanceTo(P)>140){c.position.copy(P);o.target.copy(A)}else{c.position.lerp(P,k);o.target.lerp(A,k)}seg=1}if(alvo){alvo.t=Math.min(1,alvo.t+dt/2.4);const k=alvo.t*alvo.t*(3-2*alvo.t);c.position.lerpVectors(alvo.p0,alvo.p,k);c.position.y+=Math.sin(Math.PI*k)*Math.min(90,alvo.p0.distanceTo(alvo.p)*.12);o.target.lerpVectors(alvo.a0,alvo.a,k);if(alvo.t>=1)alvo=null}
  if(voo){voo.t=Math.min(1,voo.t+dt/7);const u=voo.t,k=.6*u*u*(3-2*u)+.4*u;c.position.lerpVectors(voo.p0,voo.p1,k);o.target.copy(voo.L);if(u>=1){const f=voo.fim;voo=null;f&&f()}}
  if(pino.visible){const q=c.position.distanceTo(pino.position)/75,e=o.manual?Math.max(.28,q):Math.max(1,q);pino.scale.setScalar(e);pino.rotation.y=Math.atan2(c.position.x-pino.position.x,c.position.z-pino.position.z);pino.position.y=pinoY+1+.4*Math.sin(U.t.value*2.4)}
  if(o.passo)o.passo(dt);if(!o.manual)o.update();if(!o.manual&&c.position.y<2.5)c.position.y=2.5;const f=o.target,R=Math.min(620,Math.max(90,c.position.distanceTo(f)*1.1)),k=l.shadow.camera;
  if(sujo||evento.visible!==evA||l.target.position.distanceTo(f)>R*.22||Math.abs(k.right-R)>R*.3){sujo=0;evA=evento.visible;l.target.position.copy(f);l.position.copy(f).addScaledVector(sol,1400);k.left=k.bottom=-R*1.25;k.right=k.top=R*1.25;k.near=100;k.far=3000;k.updateProjectionMatrix();r.shadowMap.needsUpdate=true}
  mar.material.uniforms.centro.value.set(c.position.x,c.position.z);ceu.position.copy(c.position);
  surf.forEach((g,i)=>{const cc=(U.t.value*.055+i*.5)%1,z=Math.min(1,Math.max(0,(cc-.22)/.73)),u=-30+330*z*z*(3-2*z)+13,sx=70-(190+(-70-190)*cc)-70+3.2,H=i?2.9:3.4,vi=Math.min(1,cc/.18)*Math.min(1,Math.max(0,(1-cc)/.28));const n=1/Math.hypot(.32,1),D=[-.32*n,-n],L=[-n,.32*n];g.visible=cc>.25&&cc<.82;g.position.set(10+D[0]*sx+L[0]*u,H*vi*Math.exp(-3.2*3.2/26)+.1,-30+D[1]*sx+L[1]*u);g.rotation.set(0,Math.atan2(L[0],L[1]),.35)});
  for(const {i,n,pessoa} of grupos){
   const d=i.boundingSphere.distanceToPoint(c.position);
   if(pessoa){
    i.visible=d<190;
    i.count=Math.min(n,leve?24:36);
   }else i.visible=d<1650;
  }
  reflete(dt===0);
  r.render(s,c)};
 let ultima=-1;
 const reflete=forcar=>{
  const peso=mm.uniforms.peso;
  peso.value=(1.-T.MathUtils.smoothstep(c.position.y,36,95))*(1.-T.MathUtils.smoothstep(Math.hypot(c.position.x+1480,c.position.z+628),380,680));
  if(peso.value<=0||(!forcar&&U.t.value-ultima<(leve?.12:.065)))return;
  ultima=U.t.value;
  olho.copy(c);olho.fov=Math.min(145,c.fov*1.18);olho.updateProjectionMatrix();
  olho.position.y*=-1;
  const dir=c.getWorldDirection(new T.Vector3());dir.y*=-1;
  olho.up.set(0,-1,0);olho.lookAt(dir.add(olho.position));
  olho.updateMatrixWorld();
  projecao.multiplyMatrices(olho.projectionMatrix,olho.matrixWorldInverse);
  const sombra=r.shadowMap.needsUpdate; r.shadowMap.needsUpdate=false;
  const alpha=r.getClearAlpha();
  r.setClearAlpha(0);r.setRenderTarget(espelho);r.render(reflexo,olho);r.setRenderTarget(null);r.setClearAlpha(alpha);
  r.shadowMap.needsUpdate=sombra;
 };
 // marcar um lugar: alfinete, distancia ate o mar e voo de chegada
 const pino=new T.Group(),cone=new T.Mesh(mergeGeometries([new T.ConeGeometry(1.5,3.6,24).rotateX(Math.PI).translate(0,1.8,0).toNonIndexed(),new T.SphereGeometry(1.9,24,16).translate(0,4.4,0).toNonIndexed()]),new T.MeshBasicMaterial({color:0xf0b429,toneMapped:false})),miolo=new T.Mesh(new T.SphereGeometry(.8,16,12).translate(0,4.4,1.35),new T.MeshBasicMaterial({color:0x0a3a42}));pino.add(cone,miolo);pino.visible=false;s.add(pino);
 const linha=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0xf0b429,toneMapped:false}));linha.visible=false;s.add(linha);let mapa=null,lugar=null,pinoY=0;
 const noMar=()=>{if(mapa)return mapa;const f=mm.uniforms.fundo.value.image,k=document.createElement("canvas");k.width=f.width;k.height=f.height;const x=k.getContext("2d",{willReadFrequently:true});x.drawImage(f,0,0);const d=x.getImageData(0,0,k.width,k.height).data;return mapa={w:k.width,h:k.height,d}};
 const raio=(p,v)=>{const x=new T.Raycaster(p,v);x.camera=c;const L=[];s.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&m!==mar&&m!==ceu&&/^(casas|igreja|terreno|muros|ruas|pontes)/.test(m.name))L.push(m)});return x.intersectObjects(L,false)[0]};
 const marca=(x,z)=>{const h=raio(new T.Vector3(x,400,z),new T.Vector3(0,-1,0));if(!h||h.point.y<.3)return null;const m=noMar(),sx=7680/m.w,sz=5760/m.h;let b=1e9,bx=0,bz=0;for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++)if(m.d[(j*m.w+i)*4]>1){const wx=(i+.5)*sx-5120,wz=(j+.5)*sz-4480,e=(wx-x)**2+(wz-z)**2;if(e<b){b=e;bx=wx;bz=wz}}
  lugar={x,z,planta:h.object.name==="casas_canal",y:h.point.y,mar:Math.sqrt(b),bx,bz};pino.position.set(x,h.point.y+1,z);pinoY=h.point.y;pino.visible=true;linha.visible=false;return lugar};
 const mede=()=>{const n=24,P=[];for(let i=0;i<=n;i++){const x=lugar.x+(lugar.bx-lugar.x)*i/n,z=lugar.z+(lugar.bz-lugar.z)*i/n,h=raio(new T.Vector3(x,400,z),new T.Vector3(0,-1,0));P.push(new T.Vector3(x,Math.max(.6,h?h.point.y:0)+1,z))}linha.geometry.dispose();linha.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(P),60,.35,6);linha.visible=true};
 const toca=(px,py)=>{const q=r.domElement.getBoundingClientRect(),x=new T.Raycaster();x.setFromCamera(new T.Vector2((px-q.left)/q.width*2-1,1-(py-q.top)/q.height*2),c);const h=raio(x.ray.origin,x.ray.direction);return h?marca(h.point.x,h.point.z):null};
 const voa=fim=>{if(!lugar)return;alvo=null;seg=0;const L=new T.Vector3(lugar.x,lugar.y,lugar.z),d=new T.Vector3(lugar.bx-lugar.x,0,lugar.bz-lugar.z);if(d.length()<1)d.set(0,0,1);d.normalize();const e=el.clientWidth<el.clientHeight*.8?1.2:1,g=new T.Vector3(-d.z,0,d.x);const olho=L.clone().setY(lugar.y+3);let p1=null;busca:for(const y of[18,28,42])for(const w of[.35,-.35,.9,-.9,1.6,-1.6,2.5,-2.5]){const p=L.clone().addScaledVector(d,36*e*Math.cos(w)).addScaledVector(g,36*e*Math.sin(w)).setY(lugar.y+y),ch=raio(p.clone().setY(400),new T.Vector3(0,-1,0));if(ch&&p.y<ch.point.y+4)continue;const h=raio(p,olho.clone().sub(p).normalize());if(!h||h.distance>p.distanceTo(olho)-2){p1=p;break busca}}
  p1=p1||L.clone().addScaledVector(d,30).setY(lugar.y+45);const p0=L.clone().addScaledVector(d,lugar.mar+190).addScaledVector(g,150).setY(lugar.y+75);voo={p0,p1,L,t:0,fim}};
 r.domElement.addEventListener("pointerdown",()=>{if(voo){const f=voo.fim;voo=null;f&&f()}});
 [mar,ceu,pino,linha,...surf].forEach(x=>x.userData.semAltura=1);
 return{marca,toca,mede,voa,para(){const f=voo&&voo.fim;alvo=voo=null;seg=0;f&&f()},tira(){pino.visible=linha.visible=false;lugar=null},T,pt:()=>r.info.render,sombra(){sujo=1},risco(v){linha.visible=v&&!!lugar},aponta(x,y,z){pino.position.set(x,y+1,z);pinoY=y},r,s,c,o,U,quadro,vista,evento,dia,pronto,campeonato(v){evento.visible=v}};}
