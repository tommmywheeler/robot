'use strict';
/* Shared helpers, colour palettes and surface textures. The house recipe: solid tiles, one small character per tile, cool field with warm highlights, a matte surface and an accent that marks something measured. */
const TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},fract=x=>x-Math.floor(x);
const hash=(x,y=0,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const eo=x=>1-Math.pow(1-clamp(x),3),eio=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},back=x=>{x=clamp(x);return 1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),str=(a,o=1)=>`rgba(${a[0]|0},${a[1]|0},${a[2]|0},${o})`;
const surf=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},cx2=c=>c.getContext('2d',{willReadFrequently:true});
const PAL={"tealcoral":["#305b6a","#63949a","#b4c7bf","#e4a99b","#ffe6bf"],"violetmint":["#514f79","#888bb3","#bfc5cb","#c2d6bb","#f4e9cd"],"aubergine2":["#4c3859","#8e6389","#c79aaa","#e9b7a5","#f9e2bf"],"jadeink":["#25484b","#537a72","#96b199","#cbc5a3","#f3e5c5"],"goldenlake":["#344d66","#718ba1","#b3b7bb","#d3b27c","#ffe9af"],"softcobalt":["#3b4c83","#7086b8","#aabacf","#d9bfce","#ffdfb2"],"lapislilac":["#434064","#7d78a9","#b6acd0","#e0b6c3","#f9dfbd"],"springsteel":["#3f5368","#7d91a6","#b2c4ca","#d6d3bd","#fff0cd"],"copperblue":["#395a6d","#658b9a","#b5bcaf","#dbac8d","#fce2b5"],"basaltjade":["#2b4b4b","#567a72","#98b09b","#c5c8a7","#f4e5bf"],"carminejade":["#435d65","#779693","#c7b9a4","#d89283","#fce4c4"],"wine":["#4c435d","#806e8b","#c49ba7","#e4b6a2","#ffe7bb"],"porcelain2":["#58536d","#9290b0","#c6c4d3","#e4c9c0","#fff1db"],"ochre":["#4d526d","#828291","#beaa8a","#deaf59","#f4e4b9"],"oxide":["#3f686e","#729397","#bdab95","#cd8068","#f5d2a2"],"cobaltice":["#344c85","#687eb4","#a2b8d4","#cfcbdb","#fff1c8"],"sepiaindigo":["#4a5266","#878c9c","#b5aea6","#dfbc8c","#ffebc5"],"ultramarine":["#464b83","#6a77b0","#a3abc9","#d8b3c3","#ffe2a9"],"smoke":["#41464a","#777d80","#afaaa1","#d4c6ad","#f4ecdd"],"mulberry":["#483b5d","#79638b","#b195aa","#dda9a2","#f8d5b4"],"coralreef":["#546d86","#83a4ac","#c5b8a9","#e18e79","#ffdfaa"],"pearlgray":["#485363","#8492a1","#b7bec7","#d7d0c5","#fff0db"],"ultraplume":["#3c3965","#7770a8","#bba8d3","#e8b8bd","#ffe3ac"],"olivechalk":["#414e43","#79896d","#b2bd95","#d8d5b1","#fff0ce"]};
const RAMP={};for(const k in PAL){const s=PAL[k].map(hex);RAMP[k]=Array.from({length:256},(_,i)=>{const v=i/255*4,j=Math.min(3,v|0);return s[j].map((a,n)=>mix(a,s[j+1][n],v-j))})}
const ramp=(p,x)=>RAMP[p][clamp(x)*255|0],deep=(p,k=.76)=>hex(PAL[p][0]).map(v=>v*k);
/* ---------- textures, from scale2.html ---------- */
const ctx=cx2,surface=surf,textureCache={},rnd=(x,y,seed=0)=>fract(Math.sin(x*127.1+y*311.7+seed*71.9)*43758.5453);
function textureTile(kind){
 if(textureCache[kind])return textureCache[kind];
 const S=384,cv=surface(S,S),c=ctx(cv),im=c.createImageData(S,S),d=im.data;
 for(let y=0,i=0;y<S;y++)for(let x=0;x<S;x++,i++){
  const a=rnd(x,y,87),b=rnd(x>>1,y>>1,41),f=rnd(x>>3,y>>3,18);
  let v=128+(a-.5)*86+(b-.5)*34+(f-.5)*18;
  if(kind==='stone')v=128+(a-.5)*112+(b-.5)*58+(f-.5)*54;
  if(kind==='vellum')v=128+(a-.5)*45+(b-.5)*47+(f-.5)*24+Math.sin(x*.056+y*.029)*10;
  if(kind==='linen'){const threadX=x%7,threadY=y%5;v=128+(threadX===0?-39:threadX===1?27:0)+(threadY===0?-45:threadY===1?36:0)+(a-.5)*38+(b-.5)*20;}
  if(kind==='film')v=128+(a-.5)*100+(b-.5)*31+(f-.5)*19;
  if(kind==='salt')v=128+(a-.5)*79+(b-.5)*45+(f-.5)*38+(a>.965?64:a<.035?-56:0);
  if(kind==='graphite')v=128+(a-.5)*89+(b-.5)*44+Math.sin(x*.13+y*.95)*12+(f-.5)*23;
  if(kind==='chalk')v=128+(a-.5)*67+(b-.5)*76+(f-.5)*75;
  if(kind==='silk')v=128+(a-.5)*28+(b-.5)*16+Math.sin(x*Math.PI/2)*17+Math.sin(y*Math.PI/3)*10+Math.sin(x*.025+y*.011)*9;
  if(kind==='weave'){
   const lineX=(x%4===0?-36:x%4===1?28:0),lineY=(y%4===0?-34:y%4===1?29:0);
   v=128+lineX+lineY+(a-.5)*32+(b-.5)*32;
  }
  d[i*4]=d[i*4+1]=d[i*4+2]=clamp(v,0,255);d[i*4+3]=255;
 }
 c.putImageData(im,0,0);
 if(kind==='paper'||kind==='stone'){
  // Tiny irregular fibers and mineral specks create tactile rather than digital noise.
  for(let i=0;i<680;i++){
   const x=rnd(i,31,2)*S,y=rnd(i,13,5)*S,a=rnd(i,47,1),length=kind==='stone'?1.1+2.4*a:1.8+4.5*a;
   c.strokeStyle=a>.50?'rgba(230,230,230,.30)':'rgba(40,40,40,.20)';c.lineWidth=.64;
   c.beginPath();c.moveTo(x,y);c.lineTo(x+length,y+length*(rnd(i,71,8)-.5));c.stroke();
  }
 }
 return textureCache[kind]=cv;
}

