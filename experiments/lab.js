'use strict';
/* The experiments bench. Every experiment is one entry: X(number, page, name, options, draw).
   draw(g, t, m) gets the grid, the seconds since it started, and the pointer in tiles. Tiles are always one size, on one grid.
   g.L is the picture's light per tile (0 to 1); g.P are the highlight points; g.T paints a tile, g.G puts a glyph on it. */
const css=a=>typeof a==='string'?a:`rgb(${a[0]+.5|0},${a[1]+.5|0},${a[2]+.5|0})`;
const lumOf=a=>(.2126*a[0]+.7152*a[1]+.0722*a[2])/255,mx=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
/* a palette: f(0..1) gives a colour, f.ink(0..1) a mark that sits on it, f.k(i) one stop, f.rgb(0..1) numbers */
function R(...stops){const a=stops.map(h=>typeof h==='string'?hex(h):h),n=a.length-1,N=64,c=[],k=[],v=[];for(let i=0;i<N;i++){const t=i/(N-1)*n,j=Math.min(n-1,t|0),C=mx(a[j],a[j+1],t-j),dark=lumOf(a[0])<lumOf(a[n])?a[0]:a[n],lite=dark===a[0]?a[n]:a[0];v.push(C);c.push(css(C));k.push(css(lumOf(C)>.5?mx(C,mx(dark,[0,0,0],.3),.62):mx(C,lite,.5)))}const id=t=>t<=0?0:t>=1?N-1:t*(N-1)|0,f=t=>c[id(t)];f.ink=t=>k[id(t)];f.rgb=t=>v[id(t)];f.k=i=>css(a[i<0?a.length+i:i%a.length]);f.a=a;return f}
const Z={};for(const k in PARTS){Z[k]=R(...PARTS[k].quiet);Z[k+'L']=R(...PARTS[k].loud)}
Object.assign(Z,{ink:R('#111416','#4a5257','#9aa3a4','#d9d8d0','#fbf7ec'),paper:R('#fbf7ec','#d9d8d0','#9aa3a4','#4a5257','#111416'),
 heat:R('#1a1147','#6a1f7a','#c93a5e','#ff8a3c','#ffe36b','#fffbe0'),ice:R('#06122e','#123f7a','#2f8fc4','#8fdce0','#f2fff8'),acid:R('#101a06','#3c6a10','#8fd41f','#dcff5c','#fbffe0'),
 candy:R('#5a1a7a','#e03a8c','#ff8fb0','#ffd3dc','#fff6ee'),night:R('#0a1420','#1c3a50','#3f7a86','#a8c4b0','#ffe9bf'),rust:R('#1d2a2e','#4d4a45','#a3502f','#e8935a','#ffe2b8'),
 mint:R('#00352c','#0f7a60','#4fc09a','#b8ecd0','#fffbe8'),berry:R('#2a0a24','#7a1a4a','#d8436a','#ff9d8a','#ffe8d0'),sky:R('#143a8a','#3f7fe0','#9cc8ff','#ffd9c4','#fff6e4'),olive:R('#23260f','#5e6425','#a3a548','#dcd08a','#fff6d6'),
 mars:R('#2b0f0c','#7a2a18','#c9582c','#f2a25e','#ffe7c0'),lilac:R('#241a52','#5f4bb0','#a78fe6','#e4c8f2','#fff3ea'),mono:R('#0b0c0d','#f6f2e8')});
const OR='#ff7440',CR='#fff1de',YE='#ffd23f',INK='#111416';
const q=(t,n)=>Math.min(n-1,Math.max(0,t*n|0))/(n-1),pulse=(t,p)=>(Math.sin(t/p*TAU)+1)/2,BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),bay=(x,y)=>BAYER[(y&3)*4+(x&3)];
const noise=(x,y,s=0)=>{const X=Math.floor(x),Y=Math.floor(y),u=sm(0,1,x-X),v=sm(0,1,y-Y);return mix(mix(hash(X,Y,s),hash(X+1,Y,s),u),mix(hash(X,Y+1,s),hash(X+1,Y+1,s),u),v)};
/* fades: seconds in, hold, and a short rest, repeating. Gives 0..1 */
const loopIn=(t,d=1.8,hold=2.2)=>{const u=t%(d+hold);return clamp(u/d)},pingpong=(t,d=1.4,hold=1.5)=>{const T=2*(d+hold),u=t%T;return u<d?u/d:u<d+hold?1:u<2*d+hold?1-(u-d-hold)/d:0};
/* glyphs beyond the icon set. All drawn in a box from -.5 to .5 */
const poly=(x,...p)=>{x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill()},line=(x,w,...p)=>{x.lineWidth=w;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()};
Object.assign(DRAW,{sq(x){x.fillRect(-.5,-.5,1,1)},slash(x){line(x,.16,[-.5,.5],[.5,-.5])},back(x){line(x,.16,[-.5,-.5],[.5,.5])},bar(x){line(x,.2,[-.5,0],[.5,0])},needle(x){line(x,.15,[-.42,0],[.42,0])},disc(x){x.beginPath();x.arc(0,0,.5,0,7);x.fill()},circle(x){x.lineWidth=.1;x.beginPath();x.arc(0,0,.42,0,7);x.stroke()},
 tri(x){poly(x,[-.5,.5],[.5,.5],[-.5,-.5])},up(x){poly(x,[0,-.38],[.38,.3],[-.38,.3])},arrow(x){x.lineCap='round';x.lineJoin='round';line(x,.13,[-.33,0],[.33,0]);line(x,.13,[.08,-.24],[.33,0],[.08,.24])},chev(x){x.lineJoin='miter';line(x,.17,[-.18,-.34],[.16,0],[-.18,.34])},
 corner(x){line(x,.14,[-.43,.05],[-.43,-.43],[.05,-.43])},quarter(x){x.beginPath();x.moveTo(-.5,-.5);x.arc(-.5,-.5,1,0,Math.PI/2);x.fill()},arcs(x){x.lineWidth=.2;x.beginPath();x.arc(-.5,-.5,.5,0,Math.PI/2);x.stroke();x.beginPath();x.arc(.5,.5,.5,Math.PI,Math.PI*1.5);x.stroke()},
 half(x){x.fillRect(-.5,0,1,.5)},box(x){x.lineWidth=.1;x.strokeRect(-.45,-.45,.9,.9)},frame(x){x.lineWidth=.16;x.strokeRect(-.32,-.32,.64,.64)},heart(x){x.beginPath();x.moveTo(0,.34);x.bezierCurveTo(-.62,-.05,-.3,-.5,0,-.16);x.bezierCurveTo(.3,-.5,.62,-.05,0,.34);x.fill()},
 drop(x){x.beginPath();x.moveTo(0,-.42);x.bezierCurveTo(.44,.08,.3,.42,0,.42);x.bezierCurveTo(-.3,.42,-.44,.08,0,-.42);x.fill()},leaf(x){x.beginPath();x.moveTo(-.4,.4);x.quadraticCurveTo(-.4,-.4,.4,-.4);x.quadraticCurveTo(.4,.4,-.4,.4);x.fill()},wave(x){x.lineWidth=.15;x.beginPath();x.moveTo(-.5,0);x.bezierCurveTo(-.25,-.42,-.25,-.42,0,0);x.bezierCurveTo(.25,.42,.25,.42,.5,0);x.stroke()},spark(x){poly(x,[0,-.46],[.1,-.1],[.46,0],[.1,.1],[0,.46],[-.1,.1],[-.46,0],[-.1,-.1])}});
class Lab{
 static spr=new Map();
 static pics={};static samples=new Map();
 static load(n){return Lab.pics[n]||(Lab.pics[n]=new Promise((ok,no)=>{if(n.startsWith('v:')){const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'auto',src:`styles/media/${n.slice(2)}.mp4${window.V||''}`});v.addEventListener('loadeddata',()=>ok(v),{once:true});v.onerror=no;v.load();return}const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=`styles/media/${PICS[n].f}.webp${window.V||''}`}))}
 constructor(cv,e,big){this.cv=cv;this.e=e;this.o=e.o;this.big=big;this.x=cv.getContext('2d');this.m={x:-99,y:-99,tx:0,ty:0,in:0,down:0,v:0,over:false,held:false,clicks:[],hist:[],b:0};this.reset()}
 reset(){this.t=0;this.s={};this.m.clicks=[];this.m.hist=[];this.m.b=0;this.m.on=false;this.dirty=true}
 size(){const{cv,o}=this,k=Math.min(devicePixelRatio||1,2),W=Math.round(cv.clientWidth*k),H=Math.round(cv.clientHeight*k);if(!W||!H)return false;if(cv.width!==W||cv.height!==H||!this.c){cv.width=W;cv.height=H;const a=(o.across||56)*(this.big?1.7:1);this.px=o.tile?Math.max(3,Math.round(o.tile*k)):Math.max(3,Math.round(W/a));this.k=k;this.c=Math.ceil(W/this.px);this.r=Math.ceil(H/this.px);this.n=this.c*this.r;this.ox=Math.floor((W-this.c*this.px)/2);this.oy=Math.floor((H-this.r*this.px)/2);this.s={};this.ready=null}return true}
 /* light per tile for one picture, stretched to full range with a little local contrast */
 sample(src,n,crop,live){const{c,r}=this,key=[n,crop,c,r,this.o.gamma,this.o.edge].join();if(!live&&Lab.samples.has(key))return Lab.samples.get(key);const sw=src.videoWidth||src.width,sh=src.videoHeight||src.height,Q=4,s=this.sf||(this.sf=surf(1,1)),sx=this.sfx||(this.sfx=cx2(s));if(s.width!==c*Q||s.height!==r*Q){s.width=c*Q;s.height=r*Q}
  const[cx,cy,z]=crop||PICS[n]?.crop||[.5,.5,1],A=c/r,vw=Math.min(sw,sh*A)/z,vh=vw/A,X0=clamp(cx*sw-vw/2,0,sw-vw),Y0=clamp(cy*sh-vh/2,0,sh-vh);sx.imageSmoothingQuality='high';sx.drawImage(src,X0,Y0,vw,vh,0,0,c*Q,r*Q);const d=sx.getImageData(0,0,c*Q,r*Q).data,N=c*r,l=new Float32Array(N),C=new Uint8ClampedArray(N*3),f=new Float32Array(N*3);
  for(let y=0,i=0;y<r*Q;y++)for(let x=0;x<c*Q;x++,i+=4){const j=(y/Q|0)*c+(x/Q|0);f[j*3]+=d[i];f[j*3+1]+=d[i+1];f[j*3+2]+=d[i+2]}for(let i=0;i<N;i++){for(let k=0;k<3;k++)C[i*3+k]=f[i*3+k]/16;l[i]=(.2126*C[i*3]+.7152*C[i*3+1]+.0722*C[i*3+2])/255}
  const h=[...l].sort((a,b)=>a-b);let lo=h[N*.02|0],hi=h[N*.985|0];if(live){if(this.lo!==undefined){lo=this.lo+=(lo-this.lo)*.06;hi=this.hi+=(hi-this.hi)*.06}this.lo=lo;this.hi=hi}const g=this.o.gamma||1,b=l.map(v=>Math.pow(clamp((v-lo)/Math.max(.1,hi-lo)),g)),L=new Float32Array(N),ed=this.o.edge??.6;
  for(let y=0,i=0;y<r;y++)for(let x=0;x<c;x++,i++){let a=0,m=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const X=x+u,Y=y+v;if(X<0||Y<0||X>=c||Y>=r)continue;a+=b[Y*c+X];m++}L[i]=clamp(b[i]+(b[i]-a/m)*ed)}
  const map=([a,b,s,small])=>({x:(a*sw-X0)/vw*c-.5,y:(b*sh-Y0)/vh*r-.5,s:Math.max(.8,s*c/100*z),small}),out={L,C,map,P:(PICS[n]?.p||[]).map(map)};if(!live){if(Lab.samples.size>260)Lab.samples.delete(Lab.samples.keys().next().value);Lab.samples.set(key,out)}return out}
 async prep(){const o=this.o,names=[o.pic,...(o.more||[])].filter(Boolean),I=await Promise.all(names.map(Lab.load));this.src=I;this.names=names;this.live=names.some(n=>n.startsWith('v:'));this.take()}
 take(){const o=this.o;this.pics=this.names.map((n,i)=>this.sample(this.src[i],n,i?o.crops?.[i-1]:o.crop,n.startsWith('v:')));const a=this.pics[0];if(a){this.L=a.L;this.C=a.C;this.P=a.P;if(this.names[0]==='v:wind'){const i=Math.max(0,Math.min(191,Math.round(this.src[0].currentTime*WIND.fps)%192));this.P=[];this.blades=[];for(const w of WIND.t){const h=a.map([w.x,w.y,.45+w.l*3.6]);this.P.push(h);const A=[];for(let k=0;k<3;k++){const an=(w.a[i]+k*120)*Math.PI/180,p=a.map([w.x+Math.cos(an)*w.l*.97*9/16,w.y+Math.sin(an)*w.l*.97,.5,1]);A.push(p)}this.blades.push({hub:h,tips:A,ang:w.a[i]})}}}else{this.L=new Float32Array(this.n);this.P=[]}
  const b=this.pics[1];if(b){this.L2=b.L;this.C2=b.C;this.P2=b.P}if(this.live){this._g=this._d=null}}
 /* ---- reading the picture ---- */
 at(x,y,L=this.L){x=x<0?0:x>=this.c?this.c-1:x|0;y=y<0?0:y>=this.r?this.r-1:y|0;return L[y*this.c+x]}
 in(x,y){return x>=0&&y>=0&&x<this.c&&y<this.r}
 get grad(){if(this._g)return this._g;const{c,r,n}=this,a=new Float32Array(n),m=new Float32Array(n);for(let y=0,i=0;y<r;y++)for(let x=0;x<c;x++,i++){const gx=this.at(x+1,y)-this.at(x-1,y)+.5*(this.at(x+1,y+1)+this.at(x+1,y-1)-this.at(x-1,y+1)-this.at(x-1,y-1)),gy=this.at(x,y+1)-this.at(x,y-1)+.5*(this.at(x+1,y+1)+this.at(x-1,y+1)-this.at(x+1,y-1)-this.at(x-1,y-1));a[i]=Math.atan2(gy,gx);m[i]=Math.min(1,Math.hypot(gx,gy)/1.6)}return this._g={a,m}}
 blur(L=this.L,k=2){let a=L;for(let p=0;p<k;p++){const b=new Float32Array(this.n);for(let y=0,i=0;y<this.r;y++)for(let x=0;x<this.c;x++,i++){let s=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)s+=this.at(x+u,y+v,a);b[i]=s/9}a=b}return a}
 /* tiles from the subject's edge: positive inside, negative outside */
 dist(th=.4){const K='d'+th;if(!this.live&&this.s[K])return this.s[K];const{c,r,n}=this,B=this.blur(this.L,1),f=inv=>{const d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=(B[i]>th)!==inv?999:0;const go=(x,y,u,v,w)=>{const X=x+u,Y=y+v;if(X<0||Y<0||X>=c||Y>=r)return;const e=d[Y*c+X]+w;if(e<d[y*c+x])d[y*c+x]=e};for(let y=0;y<r;y++)for(let x=0;x<c;x++){go(x,y,-1,0,1);go(x,y,0,-1,1);go(x,y,-1,-1,1.41);go(x,y,1,-1,1.41)}for(let y=r-1;y>=0;y--)for(let x=c-1;x>=0;x--){go(x,y,1,0,1);go(x,y,0,1,1);go(x,y,1,1,1.41);go(x,y,-1,1,1.41)}return d},a=f(false),b=f(true),o=a.map((v,i)=>v-b[i]);return this.s[K]=o}
 near(x,y){let d=1e9,b=null;for(const p of this.P){const e=Math.hypot(p.x-x,p.y-y);if(e<d){d=e;b=p}}return{d,p:b}}
 mark(x,y,grow=0){for(const p of this.P)if(Math.hypot(p.x-x,p.y-y)<p.s+grow)return p;return null}
 /* ---- painting ---- */
 bg(C){this.x.fillStyle=css(C);this.x.fillRect(0,0,this.cv.width,this.cv.height)}
 T(x,y,C,s=1){const p=this.px;this.x.fillStyle=C;if(s===1)this.x.fillRect(this.ox+x*p,this.oy+y*p,p,p);else{const w=Math.max(1,Math.round(p*s)),e=(p-w)/2;this.x.fillRect(this.ox+x*p+e,this.oy+y*p+e,w,w)}}
 G(x,y,g,C,s=1,rot=0){if(s<=.04)return;const p=this.px,sz=Math.max(2,Math.round(p*s)),A=rot?Math.round(((rot%TAU)+TAU)%TAU/TAU*32)%32:0,key=g+'|'+C+'|'+sz+'|'+A,M=Lab.spr;let c=M.get(key);if(!c){if(M.size>6000)M.clear();const pad=sz+2;c=surf(pad,pad);const d=c.getContext('2d');d.translate(pad/2,pad/2);if(A)d.rotate(A/32*TAU);d.fillStyle=d.strokeStyle=C;if(DRAW[g]&&g.length>1||g==='x'){d.scale(sz,sz);DRAW[g](d)}else{d.font=`600 ${sz*.86}px ui-monospace,"SF Mono",Menlo,"DejaVu Sans Mono",monospace`;d.textAlign='center';d.textBaseline='middle';d.fillText(g,0,sz*.05)}M.set(key,c)}const w=c.width;this.x.drawImage(c,Math.round(this.ox+x*p+(p-w)/2),Math.round(this.oy+y*p+(p-w)/2))}
 each(f){const{c,r}=this;for(let y=0,i=0;y<r;y++)for(let x=0;x<c;x++,i++)f(x,y,this.L[i],i)}
 alpha(a){this.x.globalAlpha=a}
 /* the house look, for experiments that only change one thing on top of it */
 base(P=Z.brand,n=6,g='01'){this.each((x,y,l)=>this.tone(x,y,l,P,n,g))}
 tone(x,y,l,P=Z.brand,n=6,g='01',s=.8){const t=n?q(l,n):l;this.T(x,y,P(t));if(g)this.G(x,y,g==='01'?(t>.5?'1':'0'):g,P.ink(t),s)}
 pop(C=OR,ink=CR,g){for(const p of this.P){const s=p.s;for(let y=Math.floor(p.y-s);y<=p.y+s+1;y++)for(let x=Math.floor(p.x-s);x<=p.x+s+1;x++)if(this.in(x,y)&&Math.hypot(x-p.x,y-p.y)<=s){this.T(x,y,C);if(g!==0)this.G(x,y,g||'1',ink,.8)}}}
 /* a line of whole tiles */
 line(x0,y0,x1,y1,f,upto=1){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)));for(let i=0;i<=n*upto;i++){const x=Math.round(mix(x0,x1,n?i/n:0)),y=Math.round(mix(y0,y1,n?i/n:0));if(this.in(x,y))f(x,y,n?i/n:0,i)}}
 rect(x0,y0,x1,y1,f){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);for(let x=x0;x<=x1;x++){this.in(x,y0)&&f(x,y0);y1!==y0&&this.in(x,y1)&&f(x,y1)}for(let y=y0+1;y<y1;y++){this.in(x0,y)&&f(x0,y);x1!==x0&&this.in(x1,y)&&f(x1,y)}}
 /* ---- running ---- */
 pointer(dt){const m=this.m,o=this.o,auto=o.auto&&!m.used;if(auto){const a=this.t*.55;m.tx=this.c*(.5+.32*Math.sin(a*1.3+.6));m.ty=this.r*(.5+.30*Math.sin(a*1.9));m.over=true;if(o.taps&&(this.t%2.4)<dt)m.clicks.push({x:m.tx,y:m.ty,t:this.t})}if(m.x<-50&&m.over){m.x=m.tx;m.y=m.ty}const k=1-Math.exp(-dt*(o.lag||14)),px=m.x,py=m.y;m.x+=(m.tx-m.x)*k;m.y+=(m.ty-m.y)*k;m.v=mix(m.v,Math.hypot(m.x-px,m.y-py)/Math.max(dt,.001),.2);m.dx=m.x-px;m.dy=m.y-py;m.in+=((m.over?1:0)-m.in)*(1-Math.exp(-dt*7));m.down+=((m.held?1:0)-m.down)*(1-Math.exp(-dt*12));m.b=clamp(m.b+(m.on?dt:-dt)/(o.dur||.6));m.hist.unshift({x:m.x,y:m.y});if(m.hist.length>60)m.hist.length=60;if(m.clicks.length>8)m.clicks.shift()}
 async frame(dt){if(!this.size())return;if(!this.ready){this.ready='wait';const c=this.c;try{await this.prep();if(c!==this.c)return;this.ready='yes'}catch(err){console.error('X-'+this.e.id,err);this.ready='bad'}this.dirty=true;return}if(this.ready!=='yes')return;if(this.live)this.take();this.t+=dt;this.dt=dt;this.pointer(dt);this.x.globalAlpha=1;this.x.globalCompositeOperation='source-over';this.e.draw(this,this.t,this.m);this.dirty=false}
 async force(t){this.reset();while(this.ready!=='yes'&&this.ready!=='bad'){await this.frame(0);await new Promise(r=>setTimeout(r,4))}this.reset();const st=this.o.step||.05;for(let u=0;u<t;u+=st)await this.frame(st);await this.frame(0)}
}
const LIST=[],IDS=new Set();
function X(id,page,name,o,draw){if(IDS.has(id))console.error('Number used twice: X-'+id);IDS.add(id);LIST.push({id,page,name,o,draw})}
