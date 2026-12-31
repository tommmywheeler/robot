'use strict';
/* Full colour for S02. A look here is a rule for where colour goes, not just a palette. Each rule fills four numbers per pixel: colour, partner colour, mark, and how much of the mark. The graphics card draws them all in one go */
const Full=(()=>{
const S={none:0,dot:1,plus:2,steps:3,levels:4,facet:5,line:6,grain:7,dither:8,net:9,ring:10,check:11,half:12,tri:13,icon:14},E=x=>{x=clamp(x);return x*x*(3-2*x)};
const LY=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]),CR=(a,b)=>{a=LY(a);b=LY(b);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
const fitLCH=(L,C,H)=>{let k=C,o;do{o=fromLCH(L,k,H);k*=.95}while(k>.008&&!o.every(v=>v>=-.002&&v<=1.002));return o.map(v=>Math.round(unlin(clamp(v,0,1))))};
const turn=(c,d)=>{if(!d)return c;const[L,C,H]=toLCH(c);return C<.02?c:fitLCH(L,C,H+d)};
/* under the words a colour keeps its hue and only moves darker or lighter, until the type reads */
const quiet=(c,fg)=>{let[L,C,H]=toLCH(c);const up=LY(fg)<.3,y=H>60&&H<118;let o=c;for(let k=0;k<30&&CR(o,fg)<(up?4.2:3.6);k++){L=clamp(L+(up?.025:-.025),.05,.99);o=fitLCH(L,Math.min(C,.2),y&&!up?H-k*2.2:H)}return o};
/* small moves only: a colour that would have to change a lot gives way to the ground instead, so the words never sit in a box */
const behind=(c,fg,g)=>{if(CR(c,fg)>=(LY(fg)<.3?4.2:3.4))return c;const o=quiet(c,fg);return Math.abs(toLCH(o)[0]-toLCH(c)[0])<.16&&toLCH(c)[1]>.05?o:quiet(g,fg)};
const tones=c=>{const[,C,H]=toLCH(c),y=H>65&&H<118,k=Math.max(C,.03);return[[.34,-26],[.54,-14],[.74,0],[.9,4]].map(([L,h])=>fitLCH(L,Math.min(k*1.1,.26),H+(y?h:0)))};
/* ---------- the card ---------- */
const cv=surf(64,64),gl=cv.getContext('webgl',{antialias:false,preserveDrawingBuffer:true,alpha:false});let U,TA,TB;
if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},p=gl.createProgram();
 gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform sampler2D A,B;uniform vec2 n;uniform float H,cell;
bool bit(float v,float b){return mod(floor(v/b+.001),2.)>.5;}
float bay(vec2 g){vec2 a=mod(g,2.),b=floor(g*.5);float x=a.x+a.y-2.*a.x*a.y,y=b.x+b.y-2.*b.x*b.y;return 8.*x+4.*a.y+2.*y+b.y;}
void main(){vec2 P=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/cell,t=floor(P),q=P-t,g=floor(q*9.);vec2 uv=(t+.5)/n;vec4 a=texture2D(A,uv),b=texture2D(B,uv);float s=floor(a.a*255.+.5),v=floor(b.a*255.+.5),f=v/255.;bool on=false;vec2 d=abs(g-4.);float cov=-1.;
 if(s==1.)on=max(d.x,d.y)<1.5;else if(s==2.)on=min(d.x,d.y)<.5&&max(d.x,d.y)<2.5;else if(s==3.)on=q.x<f&&1.-q.y<f;else if(s==4.)on=1.-q.y<f;
 else if(s==5.)on=v<.5?q.x+q.y<1.:v<1.5?q.x>q.y:v<2.5?q.x+q.y>=1.:q.x<=q.y;
 else if(s==6.)on=(bit(v,1.)&&g.y<1.5)||(bit(v,2.)&&g.x>6.5)||(bit(v,4.)&&g.y>6.5)||(bit(v,8.)&&g.x<1.5);
 else if(s==7.){float m=v<.5?g.x:v<1.5?g.x+g.y:v<2.5?g.y:g.x-g.y+9.;on=mod(m,3.)==1.;}
 else if(s==8.)on=bay(floor(q*4.))<v;
 else if(s==9.)on=max(d.x,d.y)<1.5||(bit(v,1.)&&d.x<.5&&g.y<4.)||(bit(v,2.)&&d.y<.5&&g.x>4.)||(bit(v,4.)&&d.x<.5&&g.y>4.)||(bit(v,8.)&&d.y<.5&&g.x<4.);
 else if(s==10.)on=max(d.x,d.y)>1.5&&max(d.x,d.y)<2.5;else if(s==11.)on=(q.x<.5)!=(q.y<.5);else if(s==12.)on=v<.5?q.x<.5:q.y<.5;
 if(s>12.5){float ro=floor(v/64.),z=mod(v,64.)/63.;vec2 e=q-.5;e=ro<.5?e:ro<1.5?vec2(e.y,-e.x):ro<2.5?-e:vec2(-e.y,e.x);e+=.5;float k=cell/1.414,h=clamp((z-(1.-e.x)-e.y)*k+.5,0.,1.)*step(.004,z);if(s>13.5){h=clamp((1.-(1.-e.x)-e.y)*k+.5,0.,1.);vec2 m=vec2(.5-e.x,e.y-.5);if(m.x>=0.&&m.y>=0.)h=max(h,clamp((.5-m.x-m.y)*k+.5,0.,1.));}cov=h;}
 gl_FragColor=vec4(cov>=0.?mix(a.rgb,b.rgb,cov):on?b.rgb:a.rgb,1.);}`));gl.linkProgram(p);gl.useProgram(p);const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 U=Object.fromEntries(['A','B','n','H','cell'].map(k=>[k,gl.getUniformLocation(p,k)]));const tx=i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};TA=tx(0);TB=tx(1);gl.uniform1i(U.A,0);gl.uniform1i(U.B,1)}
function blit(A,B,c,r,W,H,cell){if(cv.width<W||cv.height<H){cv.width=Math.max(cv.width,W);cv.height=Math.max(cv.height,H)}gl.viewport(0,0,W,H);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);for(const[i,d]of[[0,A],[1,B]]){gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,c,r,0,gl.RGBA,gl.UNSIGNED_BYTE,d)}gl.uniform2f(U.n,c,r);gl.uniform1f(U.H,H);gl.uniform1f(U.cell,cell);gl.drawArrays(gl.TRIANGLES,0,3)}
/* ---------- everything a rule might want to know about the frame, worked out once ---------- */
function study(G,c,r,now){if(G.xn===G.n)return;G.xn=G.n;const n=c*r,{who,u,v}=G;if(!G.X)G.X={m:new Uint8Array(n),out:new Float32Array(n),in:new Float32Array(n),dir:new Uint8Array(n),mag:new Float32Array(n),bl:new Float32Array(n),rc:new Uint8Array(n),rs:new Uint16Array(n),hist:[],ht:-1,cx:.5,cy:.5};const X=G.X;
 const stack=new Int32Array(n),fill=(key,done)=>{const id=new Int32Array(n).fill(-1);let k=0;for(let i=0;i<n;i++){if(id[i]>=0)continue;let a=0,b=0;const q=key(i);stack[b++]=i;id[i]=k;while(a<b){const j=stack[a++],x=j%c;if(x>0&&id[j-1]<0&&key(j-1)===q)id[stack[b++]=j-1]=k;if(x<c-1&&id[j+1]<0&&key(j+1)===q)id[stack[b++]=j+1]=k;if(j>=c&&id[j-c]<0&&key(j-c)===q)id[stack[b++]=j-c]=k;if(j<n-c&&id[j+c]<0&&key(j+c)===q)id[stack[b++]=j+c]=k}done(stack,b,q);k++}};
 /* the subject without its crumbs */
 fill(i=>who[i],(s,b,q)=>{const w=b<14?1-q:q;for(let k=0;k<b;k++)X.m[s[k]]=w});
 /* regions: patches of one light. Each keeps the number most of it had before, so its colour doesn't jump */
 const old=X.rc.slice(),used=new Uint8Array(256);if(X.sc!==G.sc){X.sc=G.sc;old.fill(0);X.hist.length=Math.min(X.hist.length,1);X.hist.length&&(X.hist[0]={m:X.m.slice(),u:u.slice()})}fill(i=>X.m[i]*8+(X.m[i]?u[i]*5|0:u[i]*3|0),(s,b,q)=>{const h=new Uint16Array(256);let best=0,bn=0,sx=0,sy=0;for(let k=0;k<b;k++){const o=old[s[k]];if(o&&++h[o]>bn){bn=h[o];best=o}sx+=s[k]%c;sy+=s[k]/c|0}let id=bn>b*.25&&!(used[best]&&b>16)?best:1+(hash(sx/b/7|0,sy/b/7|0,q)*250|0);if(b>16){for(let k=0;k<9&&used[id];k++)id=1+(id*7+31)%250;used[id]=1}for(let k=0;k<b;k++){X.rc[s[k]]=id;X.rs[s[k]]=Math.min(65535,b)}});for(let i=1;i<n;i++)if(X.rs[i]<5&&i%c){X.rc[i]=X.rc[i-1];X.rs[i]=X.rs[i-1]}
 for(const[D,w]of[[X.out,1],[X.in,0]]){for(let i=0;i<n;i++)D[i]=X.m[i]===w?0:999;for(let y=0,i=0;y<r;y++)for(let x=0;x<c;x++,i++){if(x)D[i]=Math.min(D[i],D[i-1]+1);if(y){D[i]=Math.min(D[i],D[i-c]+1);if(x)D[i]=Math.min(D[i],D[i-c-1]+1.4);if(x<c-1)D[i]=Math.min(D[i],D[i-c+1]+1.4)}}for(let y=r-1,i=n-1;y>=0;y--)for(let x=c-1;x>=0;x--,i--){if(x<c-1)D[i]=Math.min(D[i],D[i+1]+1);if(y<r-1){D[i]=Math.min(D[i],D[i+c]+1);if(x)D[i]=Math.min(D[i],D[i+c-1]+1.4);if(x<c-1)D[i]=Math.min(D[i],D[i+c+1]+1.4)}}}
 let sx=0,sy=0,sn=0;const at=(x,y)=>v[clamp(y,0,r-1)*c+clamp(x,0,c-1)];for(let y=0,i=0;y<r;y++)for(let x=0;x<c;x++,i++){if(X.m[i]){sx+=x;sy+=y;sn++}const gx=at(x+1,y)-at(x-1,y),gy=at(x,y-1)-at(x,y+1);X.mag[i]=Math.hypot(gx,gy);X.dir[i]=(Math.round(Math.atan2(gy,gx)/Math.PI*4)+8)%8}
 if(sn){X.cx+=(sx/sn/c-X.cx)*.1;X.cy+=(sy/sn/r-X.cy)*.1}
 const tmp=new Float32Array(n),R=5;X.bl.set(G.all);for(let k=0;k<2;k++){for(let y=0;y<r;y++){let s=0;for(let x=-R;x<=R;x++)s+=X.bl[y*c+clamp(x,0,c-1)];for(let x=0;x<c;x++){tmp[y*c+x]=s/(2*R+1);s+=X.bl[y*c+Math.min(c-1,x+R+1)]-X.bl[y*c+Math.max(0,x-R)]}}for(let x=0;x<c;x++){let s=0;for(let y=-R;y<=R;y++)s+=tmp[clamp(y,0,r-1)*c+x];for(let y=0;y<r;y++){X.bl[y*c+x]=s/(2*R+1);s+=tmp[Math.min(r-1,y+R+1)*c+x]-tmp[Math.max(0,y-R)*c+x]}}}
 if(now-X.ht>70||now<X.ht){X.ht=now;X.hist.unshift({m:X.m.slice(),u:u.slice()});if(X.hist.length>26)X.hist.pop()}}
/* ---------- a look, ready to draw ---------- */
function make(L,o={}){const names=[].concat(L.pal),C=[],add=h=>{C.push(turn(typeof h==='string'?hex(h):h,o.hue));return C.length-1},P=names.map(n=>{const p=FPAL[n];return{g:p.g.map(add),s:p.s.map(add)}}),p0=FPAL[names[0]],fg=turn(hex(L.fg||p0.fg),o.hue),fam=p0.s.map(h=>tones(hex(h)).map(add)),line=add(L.line||p0.line||p0.s[0]);
 const extra=(L.more||[]).map(add);return{L,full:1,C,P,fam,line,extra,Q:C.map(c=>behind(c,fg,C[P[0].g[0]])),flip:L.flip?[[255,255,255],turn(hex(L.dark||'#1b0a4a'),o.hue)].map(F=>({F,Q:C.map(c=>behind(c,F,c))})):null,say:[],fg,hl:o.hl?hex(o.hl):turn(hex(L.hl||p0.hl||p0.fg),o.hue),hls:null,rig:L.rig||'off',p:[{g:p0.g.map(h=>turn(hex(h),o.hue)),s:p0.s.map(h=>turn(hex(h),o.hue)),gq:p0.g.map(h=>quiet(turn(hex(h),o.hue),fg))}]}}
const bufs=new Map();
function draw(x,W,H,K,t,now){const Z=K.L;if(Z.d){Z.d(x,W,H,t,K,now);return true}const src=Z.src||'landing',own=src!=='landing',pure=Z.pure,f=Film.get(src);if(!gl||!pure&&!f.ok)return false;if(own&&!pure&&f.el.paused&&!Full.still)f.el.play().catch(()=>{});const cell=Math.max(2,Math.round(H/(Z.rows||60))),c=Math.ceil(W/cell),r=Math.ceil(H/cell),n=c*r,G=pure?null:Colour.read(c,r,now,src),u=own||pure?4:t%Colour.LOOP,e=u-1.3,end=Colour.LOOP-u,show=Math.min(E(e/1.1),E(end/.7)),words=Math.min(E((e-.5)/.6),E((end-.2)/.4)),bare=own||pure||Z.bare,M=bare?new Uint8Array(n):Colour.mask(c,r,cell,W,H);if(!pure)study(G,c,r,now);
 let O=bufs.get(n);if(!O){O={a:new Uint8Array(n),b:new Uint8Array(n),s:new Uint8Array(n),p:new Uint8Array(n),A:new Uint8Array(n*4),B:new Uint8Array(n*4)};bufs.set(n,O)}const{a,b,s,p,A,B}=O;a.fill(0);b.fill(0);s.fill(0);p.fill(0);
 const Q=Z.calm?Calm.read(G,c,r,now):null;
 K.L.f({G,Z:Q,X:G&&G.X,K,t,c,r,n,a,b,s,p,S,W,H,x,cell});
 /* on the busiest ones each word picks white or dark for itself, by what is behind it */
 const wd=K.flip&&Colour.words(c,r,cell,W,H);if(wd){const s=new Float64Array(16),m=new Float64Array(16);for(let i=0;i<n;i++)if(wd[i]){s[wd[i]]+=LY(K.C[a[i]]);m[wd[i]]++}for(let k=1;k<16;k++)if(m[k]){const v=s[k]/m[k],w=K.say[k];K.say[k]=w===undefined?(v<.3?0:1):w===0?(v>.36?1:0):(v<.25?0:1)}}
 for(let y=0,i=0;y<r;y++)for(let X=0;X<c;X++,i++){let ai=a[i],bi=b[i],si=s[i],pi=p[i],q=0;if(hash(X,y,9)>=show){ai=hash(X,y,Math.floor(t*(3+hash(X,y)*6)))*(K.P[0].g.length+K.P[0].s.length)|0;si=0}else{if(si===6||si===9){const w=si===6;pi=0;if(y&&(a[i-c]!==ai)===w)pi|=1;if(X<c-1&&(a[i+1]!==ai)===w)pi|=2;if(y<r-1&&(a[i+c]!==ai)===w)pi|=4;if(X&&(a[i-1]!==ai)===w)pi|=8}q=M[i]&&hash(X,y,6)<words;if(q)si=0}const ca=q?(wd&&wd[i]?K.flip[K.say[wd[i]]].Q:K.Q)[ai]:K.C[ai],cb=K.C[bi],j=i*4;A[j]=ca[0];A[j+1]=ca[1];A[j+2]=ca[2];A[j+3]=si;B[j]=cb[0];B[j+1]=cb[1];B[j+2]=cb[2];B[j+3]=pi}
 if(K.rig!=='off'&&!pure)Colour.rig((X,Y,_,C)=>{if(X<0||Y<0||X>=c||Y>=r)return;const j=(Y*c+X)*4;A[j]=C[0];A[j+1]=C[1];A[j+2]=C[2];A[j+3]=0},G,K,c,r,E(e-.9),show,M);
 blit(A,B,c,r,W,H,cell);x.drawImage(cv,0,cv.height-H,W,H,0,0,W,H);if(K.rig==='box'&&!pure)Colour.tags(x,G,K,cell,r,E((e-1.5)/.4)*show,t);if(!bare)Colour.headline(x,W,H,wd?K.say.map(k=>K.flip[k].F):K.fg,e,end);return true}
/* the same page runs both sets */
const m0=Colour.make,d0=Colour.draw;Colour.make=(L,o)=>L.f||L.d?make(L,o):m0(L,o);Colour.draw=(x,W,H,K,t,n,o)=>K.full?draw(x,W,H,K,t,n):d0(x,W,H,K,t,n,o);
return{S,still:false}})();
