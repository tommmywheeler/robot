'use strict';
/* SCALE 2, the round thirteen filter, unchanged. The house recipe: solid tiles, one small character per tile, cool field with warm highlights, a matte surface and an accent that marks something measured. */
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

/* ---------- sources ---------- */
const CLIP={fingers:[144,192,24,.06,.87],robot1:[136,192,24,.05,.86],robot2:[108,192,24,.06,.87],wind:[108,192,24,.10,.94],space:[108,192,24,.02,.83],mri:[108,44,11,.03,.72,1],hands:[108,44,11,.04,.74,1],dish:[108,44,11,.08,.80,1]};
const SRC={},CACHE=new Map();
const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Could not load '+src));i.src=src});
const pending={};
function need(name){return pending[name]||(pending[name]=(async()=>{
 if(CLIP[name]){const[h,n,fps,lo,hi,pp]=CLIP[name],im=await img('media/clips/'+name+'.jpg'),c=surf(3072,h*Math.ceil(n/16));cx2(c).drawImage(im,0,0);const d=cx2(c).getImageData(0,0,c.width,c.height).data,P=new Uint8Array(n*192*h*3);let o=0;for(let k=0;k<n;k++)for(let y=0;y<h;y++){let i=(((k/16|0)*h+y)*3072+k%16*192)*4;for(let x=0;x<192;x++,i+=4){P[o++]=d[i];P[o++]=d[i+1];P[o++]=d[i+2]}}
  SRC[name]={clip:true,w:192,h,n,fps,lo,hi,pp,P}}
 else{const im=await img('media/'+name+'.webp'),lv=[];let c=surf(im.naturalWidth,im.naturalHeight);cx2(c).drawImage(im,0,0);lv.push(c);while(c.width>40){const d=surf(c.width>>1,c.height>>1),x=cx2(d);x.imageSmoothingQuality='high';x.drawImage(c,0,0,d.width,d.height);lv.push(d);c=d}
  const q=lv[Math.min(4,lv.length-1)],d=cx2(q).getImageData(0,0,q.width,q.height).data,a=[];for(let i=0;i<d.length;i+=4)a.push((.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255);a.sort((x,y)=>x-y);const lo=a[a.length*.02|0];
  SRC[name]={w:im.naturalWidth,h:im.naturalHeight,n:1,fps:1,lo,hi:Math.max(a[a.length*.985|0],lo+.2),lv}}})())}
function box(s,ar,o){let w=s.w,h=s.w/ar;if(h>s.h){h=s.h;w=h*ar}const z=o.z||1;w/=z;h/=z;return[clamp((o.x??.5)*s.w-w/2,0,s.w-w),clamp((o.y??.5)*s.h-h/2,0,s.h-h),w,h]}
/* One frame of any source as tiles: l is tone 0 to 1, R is the native colour. */
function cells(name,cols,rows,o={},f=0){const s=SRC[name];let k=0;if(s.n>1){k=Math.round(f);if(s.pp){const m=2*s.n-2;k=((k%m)+m)%m;if(k>=s.n)k=m-k}else k=((k%s.n)+s.n)%s.n}
 const key=[name,cols,rows,o.z,o.x,o.y,o.ar].join();let C=CACHE.get(key);if(!C){C=[];CACHE.set(key,C);if(CACHE.size>70)CACHE.delete(CACHE.keys().next().value)}if(C[k])return C[k];
 const n=cols*rows,l=new Float32Array(n),R=new Uint8Array(n*3),b=box(s,o.ar||cols/rows,o);
 if(s.clip){const base=k*s.w*s.h;for(let y=0,i=0;y<rows;y++){const y0=b[1]+y*b[3]/rows,y1=y0+b[3]/rows;for(let x=0;x<cols;x++,i++){const x0=b[0]+x*b[2]/cols,x1=x0+b[2]/cols;let r=0,g=0,u=0,m=0;
  for(let v=y0|0;v<Math.min(s.h,Math.ceil(y1));v++){const wy=Math.min(v+1,y1)-Math.max(v,y0);for(let w=x0|0;w<Math.min(s.w,Math.ceil(x1));w++){const a=wy*(Math.min(w+1,x1)-Math.max(w,x0)),j=(base+v*s.w+w)*3;r+=s.P[j]*a;g+=s.P[j+1]*a;u+=s.P[j+2]*a;m+=a}}R[i*3]=r/m;R[i*3+1]=g/m;R[i*3+2]=u/m}}}
 else{let q=0;while(q<s.lv.length-1&&b[2]*s.lv[q+1].width/s.w>=cols)q++;const L=s.lv[q],kx=L.width/s.w,ky=L.height/s.h,c=surf(cols,rows),x=cx2(c);x.imageSmoothingQuality='high';x.drawImage(L,b[0]*kx,b[1]*ky,b[2]*kx,b[3]*ky,0,0,cols,rows);const d=x.getImageData(0,0,cols,rows).data;for(let i=0;i<n;i++){R[i*3]=d[i*4];R[i*3+1]=d[i*4+1];R[i*3+2]=d[i*4+2]}}
 for(let i=0;i<n;i++)l[i]=Math.pow(clamp(((.2126*R[i*3]+.7152*R[i*3+1]+.0722*R[i*3+2])/255-s.lo)/(s.hi-s.lo)),.92);
 return C[k]={l,R,cols,rows,n}}
function pose(name,sec,ar,o){const p=POSE[name];if(!p)return null;const n=p.n.length,N=p.data.length/n/2,ft=clamp(sec*p.fps,0,N-1.001),a=ft|0,u=ft-a,s=SRC[name],b=box(s,ar,o),Q={};p.n.forEach((k,j)=>{const i=(a*n+j)*2,m=i+n*2;Q[k]=[(mix(p.data[i],p.data[m],u)/1e4*s.w-b[0])/b[2],(mix(p.data[i+1],p.data[m+1],u)/1e4*s.h-b[1])/b[3]]});
 if(Q.lhip){Q.pelvis=[(Q.lhip[0]+Q.rhip[0])/2,(Q.lhip[1]+Q.rhip[1])/2]}if(!Q.neck)Q.neck=[(Q.lsh[0]+Q.rsh[0])/2,(Q.lsh[1]+Q.rsh[1])/2];return{Q,b:p.b}}
/* ---------- renderer: tiles, characters and surface in one pass on the graphics card ---------- */
const SETS={base:'./+1028@',digits:'0123456789',marks:'.·:/+=×*',binary:'01',short:'·13579AF',signal:'.·-+/*=%',strokes:'—\\|/',plus:'+',pm:'·+−'};
const TEXES=['stone','vellum','salt','graphite','chalk','paper','weave','film','silk'];
const GLC=document.createElement('canvas');GLC.width=2560;GLC.height=1440;
const gl=GLC.getContext('webgl2',{alpha:false,preserveDrawingBuffer:true,antialias:false,powerPreference:'high-performance'});
const FS=`#version 300 es
precision highp float;uniform sampler2D A,B,G,X;uniform vec2 N,V,O1,O2;uniform float s,S,al,tx,rel;uniform vec4 I1,I2;uniform int lay;out vec4 o;
vec4 cell(ivec2 i){return texelFetch(A,clamp(i,ivec2(0),ivec2(N)-1),0);}
float mark(vec2 f,vec4 b,vec2 off){float z=b.y*2.;if(z<.03)return 0.;vec2 q=((f-.5)*s-off)/z+S*.5;if(q.x<0.||q.y<0.||q.x>=S||q.y>=S)return 0.;return texture(G,vec2((floor(b.x*255.+.5)*S+q.x)/float(textureSize(G,0).x),q.y/S)).r;}
float sl(float b,float v){return v<=.5?b-(1.-2.*v)*b*(1.-b):b+(2.*v-1.)*((b<=.25?((16.*b-12.)*b+4.)*b:sqrt(b))-b);}
void main(){vec2 p=vec2(gl_FragCoord.x,1440.-gl_FragCoord.y);vec2 g=p/s;ivec2 i=ivec2(g);vec2 f=g-vec2(i);vec4 a=cell(i),b=texelFetch(B,i,0);vec3 c=a.rgb;float y=dot(c,vec3(.2126,.7152,.0722));
 if(rel>0.){vec3 w=vec3(.2126,.7152,.0722);float L=dot(cell(i-ivec2(1,0)).rgb,w),T=dot(cell(i-ivec2(0,1)).rgb,w);float e=.24;float h=(y-L)*step(f.x,e)+(y-T)*step(f.y,e);c+=clamp(h*rel,-.35,.45);}
 vec2 off=(b.zw*255.-128.)/4.;float al2=a.a*al;
 if(lay==0){vec3 k=y>.66?vec3(.282,.278,.349):vec3(1.,.945,.871);c=mix(c,k,mark(f,b,off)*al2);}
 else{c=mix(c,I1.rgb,mark(f,b,off+O1)*I1.a*min(1.,al2*1.6));c=mix(c,I2.rgb,mark(f,b,-off+O2)*I2.a*min(1.,al2*1.6));}
 if(tx>0.){float v=texture(X,p/384.).r;c=mix(c,vec3(sl(c.r,v),sl(c.g,v),sl(c.b,v)),tx);}
 o=vec4(c,1.);}`;
let PR,UL,TA,TB;const TG=new Map(),TT={};
function boot(){const sh=(t,x)=>{const q=gl.createShader(t);gl.shaderSource(q,x);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(q));return q};PR=gl.createProgram();gl.attachShader(PR,sh(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}'));gl.attachShader(PR,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(PR);gl.useProgram(PR);UL={};for(const n of['A','B','G','X','N','V','O1','O2','s','S','al','tx','rel','I1','I2','lay'])UL[n]=gl.getUniformLocation(PR,n);['A','B','G','X'].forEach((n,k)=>gl.uniform1i(UL[n],k));TA=tex(gl.NEAREST);TB=tex(gl.NEAREST);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1)}
function tex(f,wrap=gl.CLAMP_TO_EDGE){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,f);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,wrap);return t}
function atlas(chars,s,weight,k){const key=chars+s+weight+k;if(TG.has(key))return TG.get(key);const S=Math.ceil(s*1.5),c=surf(S*chars.length,S),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,S);x.font=weight+' '+Math.max(5,s*k)+'px ui-monospace,Menlo,"DejaVu Sans Mono",monospace';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';[...chars].forEach((h,i)=>x.fillText(h,(i+.5)*S,S*.52));gl.activeTexture(gl.TEXTURE2);const t=tex(gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,c);const a={t,S};TG.set(key,a);return a}
function surfaceTex(k){if(!TT[k]){gl.activeTexture(gl.TEXTURE3);TT[k]=tex(gl.LINEAR,gl.REPEAT);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,textureTile(k))}return TT[k]}
const TIPS=[4,8,12,16,20],HB=[[0,1,1],[1,2,1],[2,3,1],[3,4,1],[0,5,0],[5,6,2],[6,7,2],[7,8,2],[5,9,0],[9,10,3],[10,11,3],[11,12,3],[9,13,0],[13,14,4],[14,15,4],[15,16,4],[13,17,0],[17,18,5],[18,19,5],[19,20,5],[0,17,0]];
const seg=(px,py,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy+1e-6));return Math.hypot(px-a[0]-dx*u,py-a[1]-dy*u)};
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
class Frame{
 constructor(o){Object.assign(this,{tx:.5,tex:'stone',set:'digits',alpha:.72,native:.11,weight:500,scale:.83,crop:{}},o);this.W=this.c*this.s;this.H=this.r*this.s;this.n=this.c*this.r;this.mem={};this.a8=new Uint8Array(this.n*4);this.b8=new Uint8Array(this.n*4);this.rgb=new Float32Array(this.n*3);this.ga=new Float32Array(this.n);this.gi=new Uint8Array(this.n);this.gs=new Float32Array(this.n);this.ox=new Float32Array(this.n);this.oy=new Float32Array(this.n)}
 get N(){return SRC[this.src].n}
 at(f=0,c=this.c,r=this.r){return cells(this.src,c,r,{...this.crop,ar:this.c/this.r},f)}
 begin(t,dt,ptr){this.t=t;this.dt=dt;this.ptr=ptr;const s=SRC[this.src];this.f=s.n>1?t*s.fps*(this.rate||1):0;this.k=Math.floor(this.f%s.n);this.g=this.at(this.f);this.L=SETS[this.set].length;this.grade()}
 grade(pal=this.pal,l=this.g.l,k=this.native){const R=this.g.R,rgb=this.rgb,Q=RAMP[pal],L=this.L;this.gs.fill(1);this.ox.fill(0);this.oy.fill(0);for(let i=0,j=0;i<this.n;i++,j+=3){const v=l[i],q=Q[v<0?0:v>1?255:v*255|0],m=v*255;rgb[j]=q[0]+(m+(R[j]-m)*.68-q[0])*k;rgb[j+1]=q[1]+(m+(R[j+1]-m)*.68-q[1])*k;rgb[j+2]=q[2]+(m+(R[j+2]-m)*.68-q[2])*k;const x=v*L|0;this.gi[i]=x<0?0:x>=L?L-1:x;this.ga[i]=this.alpha*(.56+.88*Math.abs(v-.5))}}
 tint(i,c,a){const j=i*3,r=this.rgb;a=a<0?0:a>1?1:a;r[j]+=(c[0]-r[j])*a;r[j+1]+=(c[1]-r[j+1])*a;r[j+2]+=(c[2]-r[j+2])*a}
 put(x,y,c,a){x|=0;y|=0;if(x>=0&&y>=0&&x<this.c&&y<this.r)this.tint(y*this.c+x,c,a)}
 dot(x,y,r,c,a,fn){for(let Y=Math.max(0,Math.floor(y-r));Y<=Math.min(this.r-1,y+r);Y++)for(let X=Math.max(0,Math.floor(x-r));X<=Math.min(this.c-1,x+r);X++){const d=Math.hypot(X+.5-x,Y+.5-y);if(d<r){const i=Y*this.c+X;this.tint(i,c,a*sm(r,r*.35,d));fn&&fn(i,d)}}}
 line(a,b,fn){const m=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))*1.4)+1;let o=-1;for(let k=0;k<=m;k++){const x=mix(a[0],b[0],k/m)|0,y=mix(a[1],b[1],k/m)|0,i=y*this.c+x;if(i!==o&&x>=0&&y>=0&&x<this.c&&y<this.r)fn(i,k/m);o=i}}
 paint(cv){if(!PR)boot();const{n,rgb,ga,gi,gs,ox,oy,a8,b8}=this;for(let i=0,j=0,p=0;i<n;i++,j+=4,p+=3){const r=rgb[p],g=rgb[p+1],b=rgb[p+2],q=ga[i];a8[j]=r<0?0:r>255?255:r;a8[j+1]=g<0?0:g>255?255:g;a8[j+2]=b<0?0:b>255?255:b;a8[j+3]=q<0?0:q>1?255:q*255;b8[j]=gi[i];const z=gs[i]*127.5;b8[j+1]=z<0?0:z>255?255:z;const u=128+ox[i]*4,v=128+oy[i]*4;b8[j+2]=u<0?0:u>255?255:u;b8[j+3]=v<0?0:v>255?255:v}
  const A=atlas(SETS[this.set],this.s,this.weight,this.scale),X=surfaceTex(this.tex||'stone'),up=(u,t,d)=>{gl.activeTexture(u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,this.c,this.r,0,gl.RGBA,gl.UNSIGNED_BYTE,d)};up(gl.TEXTURE0,TA,a8);up(gl.TEXTURE1,TB,b8);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,A.t);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,X);
  gl.uniform2f(UL.N,this.c,this.r);gl.uniform1f(UL.s,this.s);gl.uniform1f(UL.S,A.S);gl.uniform1f(UL.al,1);gl.uniform1f(UL.tx,this.tex?this.tx:0);gl.uniform1f(UL.rel,this.rel||0);const K=this.inks;gl.uniform1i(UL.lay,K?1:0);if(K){const a=hex(K[0]).map(v=>v/255),b=hex(K[2]).map(v=>v/255);gl.uniform4f(UL.I1,...a,K[1]);gl.uniform4f(UL.I2,...b,K[3]);gl.uniform2f(UL.O1,...K[4]);gl.uniform2f(UL.O2,...K[5])}
  const w=Math.round(this.W),h=Math.round(this.H);gl.viewport(0,0,2560,1440);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,1440-h,w,h);gl.drawArrays(gl.TRIANGLES,0,3);cv.getContext('2d').drawImage(GLC,0,0,w,h,0,0,cv.width,cv.height)}
 /* position in the source picture (0 to 1) to tile units */
 map(u,v){const s=SRC[this.src],b=box(s,this.c/this.r,this.crop);return[(u*s.w-b[0])/b[2]*this.c,(v*s.h-b[1])/b[3]*this.r]}
 unmap(x,y){const s=SRC[this.src],b=box(s,this.c/this.r,this.crop);return[(b[0]+x/this.c*b[2])/s.w,(b[1]+y/this.r*b[3])/s.h]}
 hand(side,k=this.k){const h=HANDS.robot2[side][clamp(k,0,191)];if(!h)return null;const P=[];for(let i=0;i<21;i++){let u=h[i*2]/1e4,v=h[i*2+1]/1e4;if(this.src==='fingers'){u=(u*1280-256)/460;v=(v*720-72)/345}P.push(this.map(u,v))}return P}
 still(){return this.mem.h||(this.mem.h=HANDS[this.src].map(h=>Array.from({length:21},(_,i)=>this.map(h[i*2]/1e4,h[i*2+1]/1e4))))}
 /* distance in tiles to the nearest hand, and which finger that is */
 field(Hs){const d=new Float32Array(this.n).fill(999),w=new Uint8Array(this.n);for(const P of Hs){if(!P)continue;for(const[a,b,q]of HB){const A=P[a],B=P[b];for(let y=0,i=0;y<this.r;y++)for(let x=0;x<this.c;x++,i++){const e=seg(x+.5,y+.5,A,B);if(e<d[i]){d[i]=e;w[i]=q}}}}return{d,w}}
 joints(k=this.k){const p=pose(this.src,k/24,this.c/this.r,this.crop);if(!p)return null;for(const q in p.Q)p.Q[q]=[p.Q[q][0]*this.c,p.Q[q][1]*this.r];return p}
 trail(K=12,step=2,gain=5,th=.05){const v=new Float32Array(this.n),age=new Float32Array(this.n).fill(9),f=Math.floor(this.f),N=this.N,pp=SRC[this.src].pp;let b=this.at(f);for(let k=1;k<=K;k++){const m=f-k*step;if(m<0||(!pp&&((m%N)+N)%N>((f%N)+N)%N))break;const a=this.at(m),w=1-(k-1)/K;for(let i=0;i<this.n;i++){const d=Math.abs(a.l[i]-b.l[i]);if(d>th){const q=Math.min(1,d*gain)*w;if(q>v[i])v[i]=q;if(age[i]>8)age[i]=(k-1)/K}}b=a}return{v,age}}
 /* optical flow in tiles per frame */
 flow(k=this.k){const M=this.mem,S=FLOW[this.src];if(!M.fx){M.fx=new Float32Array(this.n);M.fy=new Float32Array(this.n);M.ix=new Int32Array(this.n);for(let y=0,i=0;y<this.r;y++)for(let x=0;x<this.c;x++,i++){const q=this.unmap(x+.5,y+.5);M.ix[i]=Math.min(S.h-1,q[1]*S.h|0)*96+Math.min(95,q[0]*96|0)}M.sc=this.c/(box(SRC[this.src],this.c/this.r,this.crop)[2]/SRC[this.src].w*96)}const o=clamp(k,0,S.n-1)*96*S.h;for(let i=0;i<this.n;i++){const j=(o+M.ix[i])*2,u=(S.d[j]-128)/S.g,v=(S.d[j+1]-128)/S.g;M.fx[i]=Math.abs(u)<.06?0:u*M.sc;M.fy[i]=Math.abs(v)<.06?0:v*M.sc}return[M.fx,M.fy]}
 /* exact distance, in tiles, to the nearest tile that passes the test */
 edt(on){const C=this.c,R=this.r,g=new Float32Array(this.n),d=new Float32Array(this.n);for(let x=0;x<C;x++){for(let y=0;y<R;y++){const i=y*C+x;g[i]=on(i)?0:y?g[i-C]+1:1e4}for(let y=R-2;y>=0;y--){const i=y*C+x;g[i]=Math.min(g[i],g[i+C]+1)}}for(let y=0;y<R;y++)for(let x=0;x<C;x++){let m=1e9;for(let q=0;q<C;q++){const e=(q-x)*(q-x)+g[y*C+q]*g[y*C+q];if(e<m)m=e}d[y*C+x]=Math.sqrt(m)}return d}
 /* face depth and figure mask, per tile */
 face(){const M=this.mem;if(M.face)return M.face;const D=FACES[this.src],z=b64(D.z),m=b64(D.m[2]),Z=new Float32Array(this.n),K=new Float32Array(this.n),I=new Uint8Array(this.n);for(let y=0,i=0;y<this.r;y++)for(let x=0;x<this.c;x++,i++){const[u,v]=this.unmap(x+.5,y+.5),a=(u-D.b[0])/(D.b[2]-D.b[0]),b=(v-D.b[1])/(D.b[3]-D.b[1]);K[i]=m[Math.min(D.m[1]-1,v*D.m[1]|0)*128+Math.min(127,u*128|0)]/255;if(a>=0&&b>=0&&a<1&&b<1){const q=z[(b*96|0)*96+(a*96|0)];if(q){Z[i]=(q-1)/254;I[i]=1}}}
  const pt=l=>l.map(p=>this.map(p[0]/1e4,p[1]/1e4));const W=this.edt(i=>!I[i]).map(d=>sm(.5,9,d));return M.face={w:W,z:Z,mask:K,in:I,eyes:D.eyes.map(pt),lips:pt(D.lips),brows:D.brows.map(pt),nose:pt(D.nose),oval:pt(D.oval)}}
 fillPoly(P,fn){const k=4,c=surf(this.c*k,this.r*k),x=cx2(c);x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0]*k,p[1]*k):x.moveTo(p[0]*k,p[1]*k));x.fill();const d=x.getImageData(0,0,c.width,c.height).data;for(let Y=0,i=0;Y<this.r;Y++)for(let X=0;X<this.c;X++,i++){let a=0;for(let v=0;v<k;v++)for(let u=0;u<k;u++)a+=d[((Y*k+v)*c.width+X*k+u)*4+3];if(a>300)fn(i,a/255/k/k)}}
}
