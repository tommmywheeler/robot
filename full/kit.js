'use strict';
/* small tools shared by the looks: every pixel, light steps, nearest point, nearest bone, inks */
const Kit=(()=>{
const nz=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),q=t=>t*t*(3-2*t),u=q(x-a),v=q(y-b);return mix(mix(hash(a,b,5),hash(a+1,b,5),u),mix(hash(a,b+1,5),hash(a+1,b+1,5),u),v)},E=x=>{x=clamp(x);return x*x*(3-2*x)};
const all=(q,f)=>{for(let y=0,i=0;y<q.r;y++)for(let x=0;x<q.c;x++,i++)f(i,x,y)},stp=(s,u)=>s[clamp(u*s.length|0,0,s.length-1)],nxt=(s,u)=>s[Math.min(s.length-1,(u*s.length|0)+1)],frc=(s,u)=>(u*s.length)%1,rnd=(s,k)=>s[((Math.floor(k)%s.length)+s.length)%s.length];
const p0=q=>q.K.P[0],B=(q,i,P=p0(q))=>q.Z.m[i]?stp(P.s,q.Z.u[i]):stp(P.g,q.Z.u[i]),at=(q,x,y)=>clamp(Math.round(y),0,q.r-1)*q.c+clamp(Math.round(x),0,q.c-1),T=(z,t=0)=>Math.round(clamp(z)*63)+(((t%4)+4)%4)*64;
const pts=q=>q.Z.P.map((p,i)=>[p,i]).filter(([,i])=>!q.G.T.small[i]),near=(L,x,y,f=Math.hypot)=>{let b=1e9,k=0;for(let j=0;j<L.length;j++){const d=f(x-L[j][0][0],y-L[j][0][1]);if(d<b){b=d;k=j}}return[k,b]};
const seg=(x,y,A,B)=>{const dx=B[0]-A[0],dy=B[1]-A[1],t=clamp(((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy+.01));return[Math.hypot(x-A[0]-dx*t,y-A[1]-dy*t),t]};
/* nearest bone: how far away, which one, how far along it */
const bones=(q,f)=>{const L=q.G.T.l,V=q.Z.P;all(q,(i,x,y)=>{let b=1e9,k=0,a=0;for(let j=0;j<L.length;j++){const[d,t]=seg(x,y,V[L[j][0]],V[L[j][1]]);if(d<b){b=d;k=j;a=t}}f(i,x,y,b,k,a)})};
const patch=(S,f)=>q=>{const A=Calm.patches(q.Z,S);all(q,(i,x,y)=>f(q,i,x,y,A.seeds[A.id[i]],A.id[i],A))};
const edge=(q,A,i,x,y,dx,dy)=>{const X=x+dx,Y=y+dy;return X>=0&&Y>=0&&X<q.c&&Y<q.r&&A.id[Y*q.c+X]!==A.id[i]};
/* inks: eight colours from three, mixed like ink on paper or like light on black */
const inks=(bg,L,light)=>{const h=s=>[1,3,5].map(k=>parseInt(s.slice(k,k+2),16)),o=[];for(let k=0;k<8;k++){let c=h(bg);L.forEach((l,j)=>{if(k>>j&1){const v=h(l);c=c.map((a,n)=>light?255-(255-a)*(255-v[n])/255:a*v[n]/255)}});o.push('#'+c.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join(''))}return o};
const plates=(off,lim,extra)=>q=>{const X=q.K.extra;all(q,(i,x,y)=>{let k=0;off.forEach(([a,b],j)=>{const n=at(q,x+(typeof a==='function'?a(q):a),y+(typeof b==='function'?b(q):b));if(q.Z.m[n]&&q.Z.u[n]<lim[j])k|=1<<j});q.a[i]=X[k];extra&&extra(q,i,x,y,k,X)})};
const heat=(o={})=>q=>{const P=p0(q),H=o.long?q.Z.long:q.Z.h,R=o.order||P.s,n=R.length;all(q,(i,x,y)=>{const h=H[i];if(h>.09){const k=clamp((h-.09)/.8*n|0,0,n-1);q.a[i]=o.order?P.s[R[k]]:R[k];q.b[i]=k?(o.order?P.s[R[k-1]]:R[k-1]):P.g[0];const f=((h-.09)/.8*n)%1;q.s[i]=o.mark?q.S[o.mark]:0;q.p[i]=o.mark==='dither'?(1-f)*10:o.mark==='tri'?T(1-f*.7):o.mark==='steps'?255-f*200:0;return}
 const m=q.Z.m[i];if(o.show)q.a[i]=B(q,i);else{q.a[i]=m?(q.Z.u[i]<.5?P.g[1]:P.g[2]):P.g[0];q.b[i]=m?P.g[0]:P.g[2];q.s[i]=o.plain?0:q.S.dot}})};
const blockpal=(q,k)=>q.K.P[((k%q.K.P.length)+q.K.P.length)%q.K.P.length];
/* things that build up over time. Each is only worked out while a look that needs it is on screen */
const FX={
 /* when each pixel last moved */
 age:{f:(q,s)=>{for(let i=0;i<q.n;i++)if(q.Z.h[i]>.3)s.a[i]=q.t},cut:-99},
 /* the trail blown along to the right, or carried upwards */
 wind:{step:1,f:(q,s)=>{const{c,n}=q,o=s.a.slice();for(let i=0;i<n;i++)s.a[i]=Math.max(q.Z.h[i],i%c>1?o[i-2]*.95:0)}},
 rise:{step:1,f:(q,s)=>{const{c,n}=q,o=s.a.slice();for(let i=0;i<n;i++){const d=i+c+(hash(i%c,q.Z.tick>>1)*3|0)-1;s.a[i]=Math.max(q.Z.h[i],d<n?o[d]*.94:0)}}},
 /* the trail soaking outwards */
 soak:{step:1,f:(q,s)=>{const{c,r,n}=q;for(let k=0;k<3;k++){const o=s.a.slice();for(let i=0;i<n;i++){const x=i%c,m=(o[x?i-1:i]+o[x<c-1?i+1:i]+o[i>=c?i-c:i]+o[i<n-c?i+c:i])/4;s.a[i]=m*.985}}for(let i=0;i<n;i++)s.a[i]=Math.max(s.a[i],q.Z.h[i])}},
 /* the trail running down, or drifting up and to the right like the icon */
 drip:{step:1,f:(q,s)=>{const{c}=q,o=s.a.slice();for(let i=0;i<q.n;i++){const v=1+(hash(i%c,4)*3|0),j=i-c*v;s.a[i]=Math.max(q.Z.h[i],j>=0?o[j]*(.9+hash(i%c,9)*.06):0)}}},
 climb:{step:1,f:(q,s)=>{const{c,n}=q,o=s.a.slice();for(let i=0;i<n;i++){const j=i+c-1;s.a[i]=Math.max(q.Z.h[i],i%c&&j<n?o[j]*.95:0)}}},
 /* lengths of the links, one reading after another */
 series:{step:1,f:(q,s)=>{s.L.push(q.G.T.l.slice(0,3).map(([a,b])=>Math.hypot(q.Z.P[a][0]-q.Z.P[b][0],q.Z.P[a][1]-q.Z.P[b][1])));if(s.L.length>64)s.L.shift()},reset:(q,s)=>s.L||=[]},
 /* getting lighter counts up, getting darker counts down */
 sign:{f:(q,s,dt)=>{const v=q.G.v;s.p||=v.slice();const k=Math.exp(-dt/.7);for(let i=0;i<q.n;i++){const d=(v[i]-s.p[i])*7;s.a[i]=clamp(s.a[i]*k+(Math.abs(d)>.12?d*.5:0),-1,1);s.p[i]=v[i]}},reset:(q,s)=>s.p=q.G.v.slice()},
 /* where the tracked points have been */
 path:{step:1,f:(q,s)=>{s.L.unshift(q.Z.P.map(p=>p.slice()));s.L.length=Math.min(s.L.length,18)},reset:(q,s)=>s.L=[]}};
const fx=(q,name)=>{const Z=q.Z,F=FX[name];Z.fx||={};let s=Z.fx[name];if(!s)s=Z.fx[name]={a:new Float32Array(q.n).fill(F.cut||0),now:-1,sc:-1,tick:-1};if(s.now===Z.now)return s;const dt=clamp((Z.now-s.now)/1000,0,.1);s.now=Z.now;if(s.sc!==Z.sc){s.sc=Z.sc;s.a.fill(F.cut||0);F.reset&&F.reset(q,s)}if(!F.step||s.tick!==Z.tick){s.tick=Z.tick;F.f(q,s,dt)}return s};
const disc=(q,cx,cy,r,f)=>{for(let y=Math.max(0,Math.ceil(cy-r));y<=Math.min(q.r-1,cy+r);y++)for(let x=Math.max(0,Math.ceil(cx-r));x<=Math.min(q.c-1,cx+r);x++)if((x-cx)**2+(y-cy)**2<=r*r)f(y*q.c+x)};
return{nz,E,all,stp,nxt,frc,rnd,p0,B,at,T,pts,near,seg,bones,patch,edge,inks,plates,heat,blockpal,fx,disc}})();
