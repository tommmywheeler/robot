'use strict';
/* A steadier reading of the film, for looks that would otherwise flicker. Light only changes when it really changes, edges hold their place,
   and patches are followed from frame to frame so each one keeps its shape and its colour */
const Calm=(()=>{
const N4=(i,x,y,c,r)=>[x?i-1:i,x<c-1?i+1:i,y?i-c:i,y<r-1?i+c:i];
function read(G,c,r,now){const n=c*r;let Z=G.Z;if(!Z)Z=G.Z={c,r,v:new Float32Array(n),u:new Float32Array(n),w:new Float32Array(n),m:new Uint8Array(n),h:new Float32Array(n),long:new Float32Array(n),P:[],seg:new Map(),blk:new Map(),split:new Map(),tick:0,at:-1e9,now:-1};
 if(Z.now===now)return Z;const dt=clamp((now-Z.now)/1000,0,.1),sc=G.sc+(now-G.cutAt<190?'*':''),cut=Z.sc!==sc||Z.now<0||now-G.cutAt<190,k=cut?1:1-Math.exp(-dt/.13),X=G.X;Z.now=now;Z.sc=sc;Z.cut=cut;
 /* when the whole camera moves, only what moves more than the rest counts as heat */
 let hm=0;for(let i=0;i<n;i++)hm+=G.heat[i];hm=hm/n*.5;
 for(let y=0,i=0;y<r;y++)for(let x=0;x<c;x++,i++){Z.w[i]+=(X.m[i]-Z.w[i])*k;const m=Z.w[i]>(Z.m[i]&&!cut?.34:.6)?1:0,q=m!==Z.m[i]||cut;Z.m[i]=m;Z.v[i]=q?G.u[i]:Z.v[i]+(G.u[i]-Z.v[i])*k;if(q||Math.abs(Z.v[i]-Z.u[i])>.055)Z.u[i]=Z.v[i];
  let h=G.heat[i]*2;for(const j of N4(i,x,y,c,r))h+=G.heat[j];h=cut?0:clamp((h/6-.1-hm*.8)*1.5);const a=Z.h[i]*Math.exp(-dt/.6),b=Z.long[i]*Math.exp(-dt/1.5);Z.h[i]=cut?0:h>a?a+(h-a)*.4:a;Z.long[i]=h>b?b+(h-b)*.4:b}
 const p=1-Math.exp(-dt/.09);Z.P=G.P.map((a,i)=>cut||!Z.P[i]?a.slice():[Z.P[i][0]+(a[0]-Z.P[i][0])*p,Z.P[i][1]+(a[1]-Z.P[i][1])*p]);
 if(cut||now-Z.at>80){Z.at=now;Z.tick++}return Z}
/* patches: a fixed set of seeds, each holding on to the pixels most like it. S is roughly how wide a patch is */
function patches(Z,S){const{c,r}=Z,n=c*r;let A=Z.seg.get(S);if(!A)Z.seg.set(S,A={id:new Uint16Array(n),sc:-1,tick:-1,seeds:[]});if(A.tick===Z.tick)return A;A.tick=Z.tick;
 const fresh=A.sc!==Z.sc;A.sc=Z.sc;const nx=Math.ceil(c/S),ny=Math.ceil(r/S);
 if(fresh){A.seeds=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)for(let w=0;w<2;w++){const x=(i+.5+(hash(i,j,w)-.5)*.6)*S,y=(j+.5+(hash(i,j,w+5)-.5)*.6)*S,q=clamp(y|0,0,r-1)*c+clamp(x|0,0,c-1);A.seeds.push({x,y,hx:x,hy:y,l:Z.u[q],w,k:i*2+j*3+w*(i%2+1),n:0})}}
 /* the outline, tidied: no single pixels sticking out */
 let M=Z.m;for(let p=0;p<2;p++){const o=M.slice();for(let y=1;y<r-1;y++)for(let x=1;x<c-1;x++){const i=y*c+x;let k=0;for(let b=-c;b<=c;b+=c)k+=M[i+b-1]+M[i+b]+M[i+b+1];o[i]=k>4?1:0}M=o}
 const D=new Float32Array(n),R=Math.ceil(S*1.7),step=()=>{D.fill(1e9);const nw=new Uint16Array(n).fill(65535);A.seeds.forEach((s,k)=>{const x0=Math.max(0,s.x-R|0),x1=Math.min(c-1,s.x+R|0),y0=Math.max(0,s.y-R|0),y1=Math.min(r-1,s.y+R|0);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*c+x;if(M[i]!==s.w)continue;let d=((x-s.x)**2+(y-s.y)**2)/(S*S)+((Z.v[i]-s.l)*3.2)**2;if(!fresh&&A.id[i]===k)d=d*.6-.12;if(d<D[i]){D[i]=d;nw[i]=k}}});
  for(let i=0;i<n;i++)if(nw[i]===65535){const x=i%c,y=i/c|0;let b=1e9;A.seeds.forEach((s,k)=>{if(s.w!==M[i])return;const d=(x-s.x)**2+(y-s.y)**2;if(d<b){b=d;nw[i]=k}})}
  /* no crumbs: a pixel on its own joins its neighbours */
  for(let pass=0;pass<2;pass++)for(let y=1;y<r-1;y++)for(let x=1;x<c-1;x++){const i=y*c+x,a=nw[i],L=nw[i-1],Q=nw[i+1],U=nw[i-c],V=nw[i+c];if((L===a)+(Q===a)+(U===a)+(V===a)<2){const t=L===Q?L:U===V?U:L===U?L:Q===V?Q:a;if(A.seeds[t].w===M[i])nw[i]=t}}
  A.id=nw;const e=fresh?.8:.22;for(const s of A.seeds)s.sx=s.sy=s.sl=s.n=0;for(let i=0;i<n;i++){const s=A.seeds[nw[i]];s.sx+=i%c;s.sy+=i/c|0;s.sl+=Z.v[i];s.n++}for(const s of A.seeds){if(s.n){s.x+=(s.sx/s.n-s.x)*e;s.y+=(s.sy/s.n-s.y)*e;s.l+=(s.sl/s.n-s.l)*e}else{s.x+=(s.hx-s.x)*.2;s.y+=(s.hy-s.y)*.2}}};
 for(let k=0;k<(fresh?4:1);k++)step();return A}
/* triangles built from ordinary pixels: blocks of N by N, cut corner to corner. up: the half that points up and to the right, like the icon */
function tris(Z,N){const{c,r}=Z,n=c*r;let A=Z.blk.get(N);if(!A)Z.blk.set(N,A={u:new Float32Array(n),m:new Uint8Array(n),up:new Uint8Array(n),all:new Float32Array(n),am:new Uint8Array(n),nw:-1});if(A.nw===Z.now)return A;A.nw=Z.now;
 for(let Y=0;Y<r;Y+=N)for(let X=0;X<c;X+=N){const s=[0,0,0,0],k=[0,0,0,0],x1=Math.min(c,X+N),y1=Math.min(r,Y+N);for(let y=Y;y<y1;y++)for(let x=X;x<x1;x++){const i=y*c+x,q=(x-X>=y-Y?2:0)+Z.m[i];s[q]+=Z.v[i];k[q]++}const was=A.m[Y*c+X],mm=[0,2].map(h=>k[h+1]>k[h]?1:0),uu=[0,2].map((h,j)=>k[h+mm[j]]?s[h+mm[j]]/k[h+mm[j]]:0),am=k[1]+k[3]>k[0]+k[2]?1:0,au=(s[am]+s[am+2])/Math.max(1,k[am]+k[am+2]);
  for(let y=Y;y<y1;y++)for(let x=X;x<x1;x++){const i=y*c+x,h=x-X>=y-Y?1:0;A.up[i]=h;A.m[i]=mm[h];if(Z.cut||Math.abs(uu[h]-A.u[i])>.05)A.u[i]=uu[h];A.am[i]=am;if(Z.cut||Math.abs(au-A.all[i])>.05)A.all[i]=au}}return A}
/* the doubling version: quiet areas get big triangles, busy ones split in half, and half again */
function doubling(Z,big=16,small=4){const{c,r}=Z,id=big+'/'+small;let A=Z.split.get(id);if(!A)Z.split.set(id,A={N:new Uint8Array(c*r),on:new Map(),nw:-1});if(A.nw===Z.now)return A;A.nw=Z.now;const go=(X,Y,N)=>{const x1=Math.min(c,X+N),y1=Math.min(r,Y+N);if(X>=c||Y>=r)return;let a=0,s=0,q=0,k=0;for(let y=Y;y<y1;y++)for(let x=X;x<x1;x++){const i=y*c+x,l=Z.m[i]?.35+Z.v[i]*.65:Z.v[i]*.25;s+=l;q+=l*l;k++}a=Math.sqrt(Math.max(0,q/k-(s/k)**2));const id=X+','+Y+','+N,was=A.on.get(id)&&!Z.cut,sp=N>small&&a>(was?.07:.11);A.on.set(id,sp);if(sp){const h=N/2;for(const[u,v]of[[0,0],[h,0],[0,h],[h,h]])go(X+u,Y+v,h)}else for(let y=Y;y<y1;y++)for(let x=X;x<x1;x++)A.N[y*c+x]=N};for(let Y=0;Y<r;Y+=big)for(let X=0;X<c;X+=big)go(X,Y,big);return A}
return{read,patches,tris,doubling}})();
