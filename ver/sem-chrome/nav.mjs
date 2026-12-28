// "Navegador" de teste sem Chrome: jsdom + headless-gl (WebGL 2 por software). Desenha so o 3D, nao o CSS.
import {register} from "node:module";import fs from "fs";import path from "path";import {JSDOM} from "jsdom";import createGL from "gl";import sharp from "sharp";
const R=(process.env.SAQUA||new URL("../..",import.meta.url).pathname.replace(/\/$/,""));register("./hooks.mjs",import.meta.url);
export async function abre({hash="",busca="?leve",w=390,h=844,toque=true,storage={},arquivos={}}={}){
 const dom=new JSDOM(fs.readFileSync(R+"/index.html","utf8").replace(/<script type="module">[\s\S]*?<\/script>/,""),{url:"https://saqua.surf/"+busca+hash,pretendToBeVisual:false}),W=dom.window,D=W.document;
 for(const[k,v]of Object.entries(storage))W.localStorage.setItem(k,v);
 const erros=[];const ce=console.error;console.error=(...a)=>{erros.push(a.map(String).join(" ").slice(0,600));ce(...a)};
 const def=(o,k,v)=>Object.defineProperty(o,k,{value:v,configurable:true,writable:true});
 def(W.HTMLElement.prototype,"clientWidth",0);Object.defineProperty(W.HTMLElement.prototype,"clientWidth",{get(){return this.classList?.contains("dp")?148:w},configurable:true});Object.defineProperty(W.HTMLElement.prototype,"clientHeight",{get(){return h},configurable:true});
 const caixa=el=>{if(el.classList?.contains("dp")){const e=el.classList.contains("e");return{left:e?20:w-168,top:h-174,width:148,height:148}}if(el.classList?.contains("dg"))return{left:w-60,top:h*.5-105,width:48,height:150};return{left:0,top:0,width:w,height:h}};
 W.Element.prototype.getBoundingClientRect=function(){const b=caixa(this);return{...b,right:b.left+b.width,bottom:b.top+b.height,x:b.left,y:b.top}};
 W.Element.prototype.setPointerCapture=function(){};
 let gl;W.HTMLCanvasElement.prototype.getContext=function(t,a){
  if(t==="webgl2"){if(!gl){gl=createGL(w,h,{antialias:false,preserveDrawingBuffer:true,...(a||{}),antialias:false},{contextType:"webgl2"});gl.canvas=this;const ext=gl.getExtension("STACKGL_resize_drawingbuffer");this.__gl=gl;this.__resize=(W,H)=>ext.resize(W,H);let ww=w,hh=h;Object.defineProperty(this,"width",{get:()=>ww,set:v=>{ww=v;ext.resize(ww,hh)}});Object.defineProperty(this,"height",{get:()=>hh,set:v=>{hh=v;ext.resize(ww,hh)}})}return gl}
  if(t==="2d"){const c=this;return{drawImage(i){c.__i=i},getImageData(x,y,W,H){return{data:c.__i.data,width:W,height:H}}}}return null};
 class RO{constructor(f){this.f=f}observe(){this.f([])}disconnect(){}};class IO extends RO{observe(){this.f([{isIntersecting:true}])}};
 let quadros=[];const g=globalThis;
 const imgs=async u=>{const f=R+"/"+u.split("?")[0].replace(/^https:\/\/saqua\.surf\//,"");const{data,info}=await sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});return{data:new Uint8ClampedArray(data),width:info.width,height:info.height}};
 const G={window:W,document:D,self:g,location:W.location,history:W.history,localStorage:W.localStorage,ResizeObserver:RO,IntersectionObserver:IO,addEventListener:W.addEventListener.bind(W),removeEventListener:W.removeEventListener.bind(W),devicePixelRatio:1,scrollTo(){},scrollY:0,HTMLCanvasElement:W.HTMLCanvasElement,matchMedia:q=>({matches:toque&&q.includes("coarse"),addEventListener(){}}),requestAnimationFrame:f=>(quadros.push(f),quadros.length),cancelAnimationFrame(){},WebGL2RenderingContext:gl?.constructor??class{}};
 for(const[k,v]of Object.entries(G))def(g,k,v);def(g,"navigator",{userAgent:toque?"Android":"X11",clipboard:{async writeText(t){g.copiado=t}},getGamepads:()=>[],userActivation:{isActive:false}});
 g.window.requestAnimationFrame=g.requestAnimationFrame;W.requestAnimationFrame=g.requestAnimationFrame;W.cancelAnimationFrame=()=>{};
 const f0=g.__fetch0??=g.fetch;def(g,"fetch",async(u,o)=>{u=String(u);if(/^(blob|data):/.test(u))return f0(u,o);const n=u.split("?")[0];if(n in arquivos)return new Response(JSON.stringify(arquivos[n]));const f=path.join(R,n);return new Response(fs.readFileSync(f))});
 // texturas por sharp
 const T=await import("three");T.TextureLoader.prototype.loadAsync=async function(u){const i=await imgs(u);const t=new T.DataTexture(new Uint8Array(i.data.buffer),i.width,i.height,T.RGBAFormat);t.image=i;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;return t};
 await import("file://"+R+"/__pagina.mjs"+(g.__n?`?${g.__n}`:""));g.__n=(g.__n||0)+1;
 let t=performance.now();const anda=async(s,dt=1/30)=>{for(let i=0;i<Math.round(s/dt);i++){const q=quadros;quadros=[];t+=dt*1000;for(const f of q)f(t);await new Promise(r=>setImmediate(r))}};
 const M=W.M;const foto=async(f)=>{M.quadro(0);const L=M.r.domElement.width,A=M.r.domElement.height,b=new Uint8Array(L*A*4);gl.readPixels(0,0,L,A,gl.RGBA,gl.UNSIGNED_BYTE,b);await sharp(b,{raw:{width:L,height:A,channels:4}}).flip().removeAlpha().jpeg({quality:88}).toFile(f)};
 return{W,D,M,gl,anda,foto,erros,T,get drone(){return W.D}}}
