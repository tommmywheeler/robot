'use strict';
/* The Icons filter with two more layers: the ground can be cut into bigger pixels than the subject, and a tracked skeleton is drawn on top in its own colour. Each picture keeps its own state, so one graphics canvas can paint a whole wall. */
const RIGMAX=9000;
class Ultra extends Icons{
 /* rig: {p:[[x,y]..] in tiles, l:[[a,b]..], tr:[[x,y,age]..]} */
 layer(px,c,r,o,rig,st,dt=1){const n=c*r,gl=this.gl;
  if(st.c!==c||st.r!==r){Object.assign(st,{c,r,v:new Float32Array(n),who:new Uint8Array(n),band:new Int16Array(n).fill(-999),lv:null})}
  this.room(n);
  const{v,who,band}=st,F=this.GF,B=this.GB,hb=new Uint32Array(64),hr=new Uint32Array(64);let nb=0,nr=0;
  for(let y=0,i=0;y<r;y++){let q=(r-1-y)*c*4;for(let x=0;x<c;x++,i++,q+=4){const w=px[q+3]>(who[i]?95:140)?1:0;if(w!==who[i]){who[i]=w;band[i]=-999}const l=(.2126*px[q]+.7152*px[q+1]+.0722*px[q+2])/255;v[i]=l;if(w){hb[l*63|0]++;nb++}else{hr[l*63|0]++;nr++}}}
  const span=(h,n,a,b)=>{let s=0,lo=0,hi=1,f=0;for(let k=0;k<64;k++){s+=h[k];if(!f&&s>=n*a){lo=k/63;f=1}if(s>=n*b){hi=k/63;break}}return[lo,Math.max(hi,lo+.08)]},t=[...(nb?span(hb,nb,.08,.97):[.1,.8]),...(nr?span(hr,nr,.05,.97):[.05,.5])];
  const L=st.lv=st.lv&&dt<1?st.lv.map((a,k)=>a+(t[k]-a)*dt):t,{bot,room,on}=o,N=bot.length,K=room.length,isz=o.icon,fade=o.fade||0,G=room[0].rgb;let m=0;
  const put=(x,y,s,C,e,a)=>{const q=m*7,h=m*28+12;F[q]=x;F[q+1]=y;F[q+2]=s;B[h]=C[0];B[h+1]=C[1];B[h+2]=C[2];B[h+3]=255;F[q+4]=e.ix;F[q+5]=isz*(e.s||1);F[q+6]=a;m++};
  const cut=(i,w,val)=>{const Z=w?N:K;if(Z<2)return 0;let u=(val-L[w?0:2])/(L[w?1:3]-L[w?0:2]);u=u<0?0:u>.9999?.9999:u;if(w)u=Math.pow(u,o.gamma||1);const f=u*Z;let z=band[i];if(z===-999||Math.abs(f-z-.5)>.62){z=Math.floor(f);band[i]=z}return Math.min(Z-1,Math.max(0,z))};
  const dim=C=>fade?C.map((a,k)=>a+(G[k]-a)*fade):C,done=o.big>1?new Uint8Array(n):null,ia=on?o.inkA:1;
  /* bigger pixels wherever a whole block is ground */
  if(done){const s=o.big;for(let y=0;y+s<=r;y+=s)for(let x=0;x+s<=c;x+=s){let sum=0,ok=true;for(let b=0;b<s&&ok;b++)for(let a=0;a<s;a++){const i=(y+b)*c+x+a;if(who[i]){ok=false;break}sum+=v[i]}if(!ok)continue;for(let b=0;b<s;b++)for(let a=0;a<s;a++)done[(y+b)*c+x+a]=1;const e=room[cut(y*c+x,0,sum/s/s)];put(x,y,s,e.rgb,e,ia)}}
  for(let y=0,i=0;y<r;y++)for(let x=0;x<c;x++,i++){if(done&&done[i])continue;const w=who[i],e=(w?bot:room)[cut(i,w,v[i])];put(x,y,1,w?dim(e.rgb):e.rgb,e,ia)}
  if(rig)m=this.rig(rig,c,r,o,put,()=>m)||m;
  this.flush(m,c,r,o)}
 /* send the tiles to the graphics card */
 flush(m,c,r,o){const gl=this.gl,isz=o.icon,on=o.on;const V=o.vw||this.cv.width,H=o.vh||this.cv.height,cell=o.cell||Math.max(V/c,H/r),U=this.U,g=o.ground,k=o.ink.map(v=>v/255),k2=(o.ink2||o.ink).map(v=>v/255),apx=Math.max(10,Math.min(160,Math.ceil(cell*isz*1.5*(o.big>1?o.big:1))));
  gl.viewport(0,0,V,H);const at=this.icons(apx);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,at);gl.uniform2f(U.V,V,H);gl.uniform1f(U.cell,cell);gl.uniform1f(U.n,NAMES.length);gl.uniform1f(U.tx,0);gl.uniform4f(U.inkD,...k,1);gl.uniform4f(U.inkL,...k2,1);gl.uniform1f(U.rad,0);gl.uniform1f(U.gap,0);gl.uniform1f(U.solid,on?1:0);
  o.clear?gl.clearColor(0,0,0,0):gl.clearColor(g[0]/255,g[1]/255,g[2]/255,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(this.g,0,m*28),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,m)}
 room(n){if(!this.cap||this.cap<n){this.cap=n;this.g=new ArrayBuffer((n+RIGMAX)*28);this.GF=new Float32Array(this.g);this.GB=new Uint8Array(this.g)}}
 /* free drawing on the grid: draw(put, count) lays tiles one at a time, later ones on top. put(x, y, size, colour, icon number, icon strength, icon scale) */
 field(c,r,o,draw){this.room(c*r*2);const F=this.GF,B=this.GB,top=this.cap+RIGMAX-2,A=o.on?o.inkA:1;let m=0;draw((x,y,s,C,ix,a=A,z=1)=>{if(m>=top||x+s<=0||y+s<=0||x>=c||y>=r)return;const q=m*7,h=m*28+12;F[q]=x;F[q+1]=y;F[q+2]=s;B[h]=C[0];B[h+1]=C[1];B[h+2]=C[2];B[h+3]=255;F[q+4]=ix;F[q+5]=o.icon*z;F[q+6]=a;m++},()=>m);this.flush(m,c,r,o)}
 /* the skeleton, on the same grid or one twice as fine or coarse */
 rig(R,c,r,o,put,count){const s=o.fine||1,W=Math.ceil(c/s),H=Math.ceil(r/s),K=o.col||{},C=o.hl,cl=K.lines||C,cj=K.joints||C,cb=K.boxes||C,ct=K.trails||C,seen=new Uint8Array(W*H),top=this.cap+RIGMAX-2,core=(.2126*cj[0]+.7152*cj[1]+.0722*cj[2])>150?[22,8,84]:[255,255,255],e={ix:o.hlIcon,s:1};
  const dot=(x,y,k=C,force)=>{x|=0;y|=0;if(x<0||y<0||x>=W||y>=H||(seen[y*W+x]&&!force)||count()>=top)return;seen[y*W+x]=1;put(x*s,y*s,s,k,e,o.on?.55:1)};
  const P=R.p.map(([x,y])=>[x/s,y/s]),line=(A,Z,part=1)=>{const m=Math.ceil(Math.max(Math.abs(Z[0]-A[0]),Math.abs(Z[1]-A[1])))+1;if(m<4000)for(let k=0;k<=m*part;k++)dot(A[0]+(Z[0]-A[0])*k/m,A[1]+(Z[1]-A[1])*k/m,cl)};
  if(o.boxes){/* a box is left out if it would sit on top of another */const q=Math.max(2,Math.round(r*.042/s)),kept=[];P.forEach(([x,y],i)=>{if(R.small&&R.small[i])return;x|=0;y|=0;if(kept.some(b=>Math.abs(b[0]-x)<q*2+2&&Math.abs(b[1]-y)<q*2+2))return;kept.push([x,y]);for(let k=-q;k<=q;k++){dot(x+k,y-q,cb);dot(x+k,y+q,cb);dot(x-q,y+k,cb);dot(x+q,y+k,cb)}})}
  if(o.joints)P.forEach(([x,y],i)=>{const q=R.small&&R.small[i]?0:Math.max(1,Math.round(r/64/s));x|=0;y|=0;if(!q){dot(x,y,cj,1);return}for(let b=-q;b<=q;b++)for(let a=-q;a<=q;a++)Math.abs(a)+Math.abs(b)<q*2&&dot(x+a,y+b,cj);dot(x,y,core,1)});
  if(o.lines){const g=o.grow??1,n=R.l.length;R.l.forEach(([a,b],i)=>{const u=clamp(g*n*.35+g*n-i*1.35);if(g>=1||u>0)line(P[a],P[b],g>=1?1:u)})}
  if(o.trails&&R.tr)for(const[x,y,a]of R.tr)hash(x/s|0,y/s|0,3)>a*.95&&dot(x/s,y/s,ct);
  return count()}
}
/* ---------- pictures: films, stills and the live robot all arrive as one pixel per tile with the subject in the alpha ---------- */
const FILMS={},small=surf(8,8),sxx=cx2(small),mid=surf(8,8),mxx=mid.getContext('2d');
class Film{
 constructor(k){this.k=k;this.o=CLIPS[k]||{pic:true};this.ok=false;this.used=0;
  if(this.o.v){const v=this.el=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'auto',src:'ultra/media/'+this.o.v+'.mp4'});v.setAttribute('playsinline','');v.addEventListener('loadeddata',()=>{this.w=v.videoWidth;this.h=v.videoHeight;this.ok=true})}
  else{const p=PICS[k.slice(4)];this.pic=p;const m=this.el=new Image();m.onload=()=>{this.w=m.naturalWidth;this.h=m.naturalHeight;this.ok=true;Film.ready&&Film.ready(k)};m.src='styles/media/'+p.f+'.webp'}}
 static get(k){return FILMS[k]||(FILMS[k]=new Film(k))}
 get t(){return this.el.currentTime||0}
 box(ar,z=1,cx=.5,cy=.5){let w=this.w,h=w/ar;if(h>this.h){h=this.h;w=h*ar}w/=z;h/=z;return[clamp(cx*this.w-w/2,0,this.w-w),clamp(cy*this.h-h/2,0,this.h-h),w,h]}
 read(c,r,st,o={}){const b=st.box=this.box(c/r,o.zoom,o.cx,o.cy);mid.width!==c*3&&(mid.width=c*3);mid.height!==r*3&&(mid.height=r*3);mxx.imageSmoothingQuality='high';mxx.drawImage(this.el,...b,0,0,c*3,r*3);if(small.width!==c||small.height!==r){small.width=c;small.height=r}sxx.imageSmoothingQuality='high';sxx.save();sxx.setTransform(1,0,0,-1,0,r);sxx.drawImage(mid,0,0,c,r);sxx.restore();
  const d=sxx.getImageData(0,0,c,r).data,n=c*r,h=new Uint32Array(64);for(let i=0;i<n;i++)h[(.2126*d[i*4]+.7152*d[i*4+1]+.0722*d[i*4+2])/4.0001|0]++;
  /* split the subject from the ground where the light divides most cleanly (Otsu), settling slowly */
  let sum=0;for(let k=0;k<64;k++)sum+=k*h[k];let wb=0,sb=0,best=-1,th=20;for(let k=0;k<63;k++){wb+=h[k];if(!wb||wb===n)continue;sb+=k*h[k];const q=sb/wb-(sum-sb)/(n-wb),e=wb*(n-wb)*q*q;if(e>best){best=e;th=k+1}}
  const sc=this.scene();if(sc!==st.scene){st.scene=sc;st.th=th;st.lv=null}st.th=st.th===undefined?th:st.th+(th-st.th)*.08;const T=st.th*4,inv=(this.o.inv||this.pic&&this.pic.light)?-1:1;
  for(let i=0;i<n;i++){const l=.2126*d[i*4]+.7152*d[i*4+1]+.0722*d[i*4+2];d[i*4+3]=clamp(118+(l-T)*inv*4.5,0,255)}return d}
 scene(){if(!this.o.cuts)return 0;const f=this.frame();let k=0;while(k<this.o.cuts.length-1&&f>=this.o.cuts[k+1])k++;return k}
 frame(){return Math.floor(this.t*this.o.fps+.01)}
 /* tracked points in tile positions */
 rig(c,r,st){const b=st.box,m=([x,y])=>[(x*this.w-b[0])/b[2]*c,(y*this.h-b[1])/b[3]*r];if(this.pic){const q=PICRIGS[this.k.slice(4)];if(q)return{p:q.p.map(m),l:q.l,small:q.small};const p=this.pic.p.map(m);return{p,l:chain(p)}}
  if(this.k==='wind'){const f=this.frame()%192,p=[],l=[],s=[];for(const w of WIND.t){const i=p.length;p.push([w.x,w.y],[w.x+.002,w.y+w.l*1.42]);s.push(0,1);l.push([i,i+1]);for(let k=0;k<3;k++){const a=(w.a[Math.min(f,w.a.length-1)]+k*120)*Math.PI/180;p.push([w.x+Math.cos(a)*w.l*.97*9/16,w.y+Math.sin(a)*w.l*.97]);s.push(w.l<.15?1:0);l.push([i,i+2+k])}}return{p:p.map(m),l,small:s,tips:p.map((_,i)=>i).filter(i=>i%5>1)}}
  const T=TRACKS[this.k];if(!T)return null;const s=this.scene(),S=T[s],f=clamp(this.frame()-(this.o.cuts?this.o.cuts[s]:0),0,S.p.length-1);return{p:S.p[f].map(m),l:S.l,small:S.small,tips:S.tips}}
}
/* join a few loose points up by the shortest path */
const chain=p=>{const l=[],inn=[0];while(inn.length<p.length){let b=[1e9];for(const i of inn)for(let j=0;j<p.length;j++)if(!inn.includes(j)){const d=Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]);if(d<b[0])b=[d,i,j]}l.push([b[1],b[2]]);inn.push(b[2])}return l};
const JOINS=[['head','neck'],['neck','lsh'],['neck','rsh'],['lsh','lelb'],['lelb','lwri'],['lwri','lhand'],['rsh','relb'],['relb','rwri'],['rwri','rhand'],['neck','pelvis'],['pelvis','lhip'],['pelvis','rhip'],['lhip','lknee'],['rhip','rknee']];
const liveRig=(J,c,r)=>{const n=Object.keys(J).filter(k=>k!=='tips'),p=n.map(k=>[J[k][0]*c,J[k][1]*r]),small=n.map(()=>0),l=JOINS.map(([a,b])=>[n.indexOf(a),n.indexOf(b)]),t0=p.length;J.tips.forEach((t,i)=>{p.push([t[0]*c,t[1]*r]);small.push(1);l.push([n.indexOf(i<5?'rhand':'lhand'),t0+i])});return{p,l,small,tips:J.tips.map((_,i)=>t0+i)}};
/* remember where the ends have been */
const remember=(R,st,c,r,now)=>{if(!R)return;const id=c+'|'+r+'|'+st.scene;if(st.tid!==id){st.tid=id;st.tr=[];st.lp=null}const ids=R.tips||R.p.map((_,i)=>i);if(st.lp&&now-st.tt<.5)for(const i of ids){const a=st.lp[i],b=R.p[i];if(!a||!b)continue;const m=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));if(m>40)continue;for(let k=0;k<m;k++)st.tr.push([mix(a[0],b[0],k/m),mix(a[1],b[1],k/m),now])}st.lp=R.p.map(p=>p.slice());st.tt=now;st.tr=st.tr.filter(q=>now-q[2]<1.4);R.tr=st.tr.map(([x,y,t])=>[x,y,(now-t)/1.4])};
