'use strict';
/* S02 in any colourway. The film is read once per frame and shared, so a whole wall of them can play together */
const Colour=(()=>{
const GPU=new Ultra(surf(64,64)),HXC=c=>'#'+c.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join(''),E=x=>{x=clamp(x);return x*x*(3-2*x)};
const LY=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]),CR=(a,b)=>{a=LY(a);b=LY(b);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
const TEXT=['The data powering','the world’s most advanced AI.'],LOOP=7.6,NOISE=1.3,CUTS=[0,48,96];
/* ---------- colours ---------- */
const turn=(h,deg)=>{if(!deg)return hex(h);const[L,C,H]=toLCH(hex(h));if(C<.02)return hex(h);let k=C,out;do{out=fromLCH(L,k,H+deg);k*=.94}while(k>.01&&!out.every(v=>v>=-.002&&v<=1.002));return out.map(v=>Math.round(unlin(clamp(v,0,1))))};
/* under the words, any step that would swallow them gives way to the nearest one that doesn't */
const calm=(a,fg,q)=>a.map((c,i)=>{if(CR(c,fg)>=3.4)return c;if(q)return q;let best=null;a.forEach((d,j)=>{if(CR(d,fg)>=3.4&&(!best||Math.abs(j-i)<best[0]))best=[Math.abs(j-i),d]});if(best)return best[1];const to=LY(fg)>.4?[0,0,0]:[255,255,255];let d=c;for(let k=0;k<20&&CR(d,fg)<3.4;k++)d=d.map((v,n)=>v+(to[n]-v)*.12);return d});
const make=(L,o={})=>{const h=o.hue||0,fg=turn(L.fg,h),q=L.quiet&&turn(L.quiet,h),p=[L,...L.more||[]].map(P=>{const g=P.g.map(c=>turn(c,h)),s=P.s.map(c=>turn(c,h));return{g,s,gq:calm(g,fg,q),sq:calm(s,fg,q)}});return{L,p,fg,hl:o.hl?hex(o.hl):L.k==='label'?hex(L.hl):turn(L.hl,h),hls:o.hl?null:L.hls&&L.hls.map(hex),ink:turn(L.ink,h),ink2:turn(L.ink2,h),mark:IX[o.mark||L.mark||'dot'],rig:o.rig||L.rig}};
/* ---------- the film, once per frame for each grid size ---------- */
const grids=new Map(),film=()=>Film.get('landing');
function read(c,r,n,src='landing'){const id=c+'x'+r+src;let G=grids.get(id);if(!G){if(grids.size>12)grids.delete(grids.keys().next().value);grids.set(id,G={st:{},v:new Float32Array(c*r),u:new Float32Array(c*r),all:new Float32Array(c*r),who:new Uint8Array(c*r),heat:new Float32Array(c*r),n:-1})}if(G.n===n)return G;
 const f=Film.get(src),px=f.read(c,r,G.st),sc=f.scene(),now0=G.sc!==sc&&(G.cutAt=n),/* the picture can lag a moment behind the clock, so a new shot gets a short while to settle before anything counts as movement */cut=n-G.cutAt<190||G.sc!==sc,{v,u,who,heat,all}=G,hs=new Uint32Array(64),hg=new Uint32Array(64),dt=Math.min(.2,(n-G.n)/1000);let ns=0,ng=0;
 for(let y=0,i=0;y<r;y++){let q=(r-1-y)*c*4;for(let x=0;x<c;x++,i++,q+=4){const l=(.2126*px[q]+.7152*px[q+1]+.0722*px[q+2])/255,w=px[q+3]>(who[i]&&!cut?95:140)?1:0,m=cut?l:v[i]+(l-v[i])*.55;heat[i]=cut?0:Math.max(heat[i]*Math.exp(-dt/.35),Math.min(1,Math.max(0,Math.abs(l-v[i])-.025)*9));v[i]=m;who[i]=w;if(w){hs[m*63|0]++;ns++}else{hg[m*63|0]++;ng++}}}
 const span=(h,n,a,b)=>{let s=0,lo=0,hi=1,k=0,f=0;for(;k<64;k++){s+=h[k];if(!f&&s>=n*a){lo=k/63;f=1}if(s>=n*b){hi=k/63;break}}return[lo,Math.max(hi,lo+.08)]},t=[...(ns?span(hs,ns,.08,.96):[.1,.8]),...(ng?span(hg,ng,.05,.97):[.05,.5])];G.lv=cut||!G.lv?t:G.lv.map((a,i)=>a+(t[i]-a)*.15);const L=G.lv;
 for(let i=0;i<v.length;i++){u[i]=who[i]?Math.pow(clamp((v[i]-L[0])/(L[1]-L[0])),.8)*.9999:clamp((v[i]-L[2])/(L[3]-L[2]))*.9999;all[i]=Math.pow(clamp((v[i]-L[2]*.6)/(L[1]-L[2]*.6)),.85)*.9999}
 /* a new shot arrives hot, in the shape of its subject, and cools from there */
 if(!cut&&G.wait)for(let i=0;i<v.length;i++)heat[i]=who[i]?.45+u[i]*.55:heat[i];G.wait=cut;
 G.n=n;G.sc=sc;const T=(TRACKS[src]||[])[sc]||{p:[[]],l:[],small:[]};T.small||=T.p[0].map(()=>0);T.names||=T.p[0].map(()=>'');const fr=clamp(f.frame()-(src==='landing'?CUTS[sc]:0),0,T.p.length-1),b=G.st.box;G.T=T;G.P=T.p[fr].map(([x,y])=>[(x*f.w-b[0])/b[2]*c,(y*f.h-b[1])/b[3]*r]);return G}
/* ---------- the headline ---------- */
const lay=(x,W,H)=>{const u=H/1080,S=118*u,lh=S*1.06;x.font=`400 ${S}px Agrandir`;x.textAlign='left';x.textBaseline='alphabetic';return TEXT.map((p,j)=>({p,X:W/2-x.measureText(p).width/2,y:H/2+(j-1)*lh+S*.8,S}))};
const masks=new Map(),mask=(c,r,cell,W,H)=>{const id=[c,r,cell].join();if(masks.has(id))return masks.get(id);const k=surf(c,r),x=k.getContext('2d',{willReadFrequently:true});x.scale(1/cell,1/cell);for(const l of lay(x,W,H)){x.lineWidth=cell*1.7;x.lineJoin='round';x.strokeText(l.p,l.X,l.y);x.fillText(l.p,l.X,l.y)}const d=x.getImageData(0,0,c,r).data,m=Uint8Array.from({length:c*r},(_,i)=>d[i*4+3]>70?1:0);if(document.fonts.check('20px Agrandir'))masks.set(id,m);return m};
function headline(x,W,H,fg,e,end){if(e>.5){const out=E(clamp((end-.3)/.45));let k=0;const each=Array.isArray(fg[0])||fg.length>3||fg[0]===undefined;if(!each)x.fillStyle=HXC(fg);for(const l of lay(x,W,H)){let X=l.X;for(const w of l.p.split(/(?<= )/)){const a=E((e-.7-k++*.07)/.6);if(each)x.fillStyle=HXC(fg[k]||[255,255,255]);x.globalAlpha=a*out;x.fillText(w,X,l.y+(1-a)*l.S*.45);X+=x.measureText(w).width}}x.globalAlpha=1}}
/* which word each pixel sits behind */
const wmap=new Map(),words=(c,r,cell,W,H)=>{const id=[c,r,cell].join();if(wmap.has(id))return wmap.get(id);const M=mask(c,r,cell,W,H),m=new Uint8Array(c*r),x=surf(8,8).getContext('2d');let k=0;for(const l of lay(x,W,H)){let X=l.X;for(const w of l.p.split(/(?<= )/)){k++;const b=X+x.measureText(w).width,x0=Math.floor(X/cell)-1,x1=Math.ceil(b/cell),y0=Math.floor((l.y-l.S*.95)/cell),y1=Math.ceil((l.y+l.S*.28)/cell);for(let y=Math.max(0,y0);y<Math.min(r,y1);y++)for(let q=Math.max(0,x0);q<Math.min(c,x1);q++)if(M[y*c+q]&&!m[y*c+q])m[y*c+q]=k;X=b}}if(document.fonts.check('20px Agrandir'))wmap.set(id,m);return m};
/* ---------- one frame ---------- */
function draw(x,W,H,K,t,n,o={}){const f=film();if(!f.ok)return false;const L=K.L,cell=Math.max(2,Math.round(H/(o.rows||60))),c=Math.ceil(W/cell),r=Math.ceil(H/cell),G=read(c,r,n),u=t%LOOP,e=u-NOISE,end=LOOP-u,show=Math.min(E(e/1.1),E(end/.7)),words=Math.min(E((e-.5)/.6),E((end-.2)/.4)),M=mask(c,r,cell,W,H),sc=G.sc,mark=K.mark,P=K.p,np=P.length,seq=e<0?0:Math.floor(e/2);
 if(GPU.cv.width<W)GPU.cv.width=W;if(GPU.cv.height<H)GPU.cv.height=H;PLUS.w=.12;
 const q=7,near=L.where==='focus'?G.P.filter((_,i)=>!G.T.small[i]):null;
 const opt={vw:W,vh:H,cell,icon:.9*(o.icon||1),on:true,inkA:.88,ground:P[0].g[0],ink:K.ink,ink2:K.ink2};
 GPU.field(c,r,opt,put=>{for(let y=0,i=0;y<r;y++)for(let X=0;X<c;X++,i++){
   if(hash(X,y,9)>=show){const Q=P[np>1&&L.where!=='focus'?hash(X>>4,y>>4,1)*np|0:0],z=hash(X,y,Math.floor(t*(3+hash(X,y)*6))),A=z<.5?Q.g:Q.s,k=(z<.5?z*2:z*2-1)*A.length|0;put(X,y,1,A[k],mark);continue}
   let k=0;if(np>1)switch(L.where){case'scene':k=sc===0?0:sc===1?1:2;break;case'sweep':k=Math.min(np-1,(X/c+(hash(X,y,4)-.5)*.05)*np|0);if(k<0)k=0;break;case'focus':for(const a of near)if(Math.abs(X-(a[0]|0))<=q&&Math.abs(y-(a[1]|0))<=q){k=1;break}break;case'move':{const h=G.heat[i];k=h>.72?3:h>.42?2:h>.16?1:0;break}case'relay':{const w=t*.42-(X/c*.55+y/r*.25)+hash(X,y,4)*.05+4;k=Math.floor(w)%np}}
   const Q=P[k],quiet=M[i]&&hash(X,y,6)<words,w=L.flat||G.who[i],A=w?(quiet?Q.sq:Q.s):(quiet?Q.gq:Q.g),z=L.flat?G.all[i]:G.u[i];put(X,y,1,A[Math.min(A.length-1,z*A.length|0)],mark)}
  rig(put,G,K,c,r,E((e-.9)/1),show,M)});
 x.drawImage(GPU.cv,0,GPU.cv.height-H,W,H,0,0,W,H);
 if(K.rig==='box'||K.rig==='focus')tags(x,G,K,cell,r,E((e-1.5)/.4)*show,t);
 headline(x,W,H,K.fg,e,end);
 return true}
/* ---------- the tracking ---------- */
const size=r=>Math.max(3,Math.round(r*.062));
function rig(put,G,K,c,r,grow,show,M){if(show<.95||K.rig==='off')return;const{P,T}=G,col=i=>K.hls?K.hls[i%K.hls.length]:K.hl,n=T.l.length,core=LY(K.hl)>.35?[16,8,48]:[255,255,255],/* behind the words a label close to the type's own colour steps back */faint=C=>CR(C,K.fg)<2.4,back=C=>C.map((v,j)=>v+(K.p[0].gq[0][j]-v)*.68),solid=(x,y,C)=>{x|=0;y|=0;if(M[y*c+x]&&x>=0&&x<c&&faint(C))C=back(C);put(x,y,1,C,0,0)};
 T.l.forEach(([a,b],i)=>{const g=clamp(grow*n*.35+grow*n-i*1.35);if(g<=0)return;const A=P[a],B=P[b],m=Math.ceil(Math.max(Math.abs(B[0]-A[0]),Math.abs(B[1]-A[1])))+1;for(let k=0;k<=m*g;k++)solid(A[0]+(B[0]-A[0])*k/m,A[1]+(B[1]-A[1])*k/m,K.hls?col(k<m/2?a:b):K.hl)});
 const box=K.rig==='box',foc=K.rig==='focus',q=foc?7:size(r);P.forEach(([x,y],i)=>{if(grow<(i+1)/P.length*.6)return;x|=0;y|=0;const C=col(i);if(T.small[i])return solid(x,y,C);if(!box)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])solid(x+a,y+b,C);solid(x,y,box?C:core);if((box||foc)&&T.names[i])for(let k=-q;k<=q;k++){if(foc&&Math.abs(k)<q-2)continue;solid(x+k,y-q,C);solid(x+k,y+q,C);solid(x-q,y+k,C);solid(x+q,y+k,C)}})}
function tags(x,G,K,cell,r,a,t){if(a<.5)return;const{P,T}=G,q=K.rig==='focus'?7:size(r),fs=Math.max(8,cell*2.5),used=lay(x,x.canvas.width,x.canvas.height).map(l=>[l.X,l.y-l.S*.8,x.measureText(l.p).width,l.S]);x.font=`700 ${fs}px NeueBit`;x.textAlign='left';x.textBaseline='middle';P.forEach(([X,Y],i)=>{const nm=T.names[i];if(!nm)return;const C=K.hls?K.hls[i%K.hls.length]:K.hl,s=nm.toUpperCase()+'  '+(.93+.05*Math.sin(t*1.7+i*2)).toFixed(2),w=Math.ceil((x.measureText(s).width+cell*1.2)/cell)*cell,h=cell*3,bx=((X|0)-q)*cell,by=((Y|0)-q)*cell-h;if(by<0||used.some(b=>bx<b[0]+b[2]&&bx+w>b[0]&&by<b[1]+b[3]&&by+h>b[1]))return;used.push([bx,by,w,h]);x.fillStyle=HXC(C);x.fillRect(bx,by,w,h);x.fillStyle=CR(C,[16,8,48])>CR(C,[255,255,255])?'#100830':'#ffffff';x.fillText(s,bx+cell*.6,by+h*.53)})}
/* the film follows the loop: noise first, then hands, dish and brain */
function steer(t,still){const f=film();if(!f.ok)return;const el=f.el,u=t%LOOP,e=u-NOISE,want=(2.04+Math.max(0,e))%6;if(still){el.pause();if(Math.abs(el.currentTime-want)>.03&&!el.seeking)el.currentTime=want;return}if(e<0){if(!el.paused)el.pause();if(Math.abs(el.currentTime-want)>.05&&!el.seeking)el.currentTime=want}else{if(el.paused)el.play().catch(()=>{});if(Math.abs(el.currentTime-want)>.3&&Math.abs(el.currentTime-want)<5.6&&!el.seeking)el.currentTime=want}}
return{make,draw,steer,HX:HXC,LOOP,film,read,mask,rig,tags,headline,words,lay}})();
