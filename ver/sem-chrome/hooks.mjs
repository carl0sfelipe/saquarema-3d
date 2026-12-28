import fs from "fs";import {fileURLToPath,pathToFileURL} from "url";
const R=(process.env.SAQUA||new URL("../..",import.meta.url).pathname.replace(/\/$/,"")),base=pathToFileURL(R+"/").href;
export async function resolve(s,c,n){
 if(s==="three")return{url:base+"vendor/three.module.min.js",shortCircuit:true,format:"module"};
 if(s.startsWith("three/addons/"))return{url:base+"vendor/addons/"+s.slice(13),shortCircuit:true,format:"module"};
 if(s.startsWith(base)&&!s.includes("node_modules"))return{url:s,shortCircuit:true,format:"module"};
 if(c.parentURL?.startsWith(base)&&s.startsWith("."))return{url:new URL(s,c.parentURL).href,shortCircuit:true,format:"module"};
 return n(s,c)}
export async function load(u,c,n){
 if(u===base+"__pagina.mjs"){const h=fs.readFileSync(R+"/index.html","utf8"),i=h.indexOf('<script type="module">');return{format:"module",shortCircuit:true,source:h.slice(i+22,h.indexOf("</script>",i))}}
 if(u.startsWith(base))return{format:"module",shortCircuit:true,source:fs.readFileSync(fileURLToPath(u.split("?")[0]),"utf8")};
 return n(u,c)}
