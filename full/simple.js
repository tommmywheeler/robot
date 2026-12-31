'use strict';
/* points, webs, labels and dots: the building blocks of the simple looks */
const Simple=(()=>{
const{E,all,at,fx,disc,T}=Kit;
/* an even scatter: every pixel has a rank, and any cut-off gives well spaced points instead of clumps */
const N0=32,rank=(()=>{const n=N0*N0,e=new Float32Array(n),o=new Float32Array(n).fill(-1);for(let i=0;i<n;i++)e[i]=hash(i,5)*.02;const K=[];for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++)K.push([x,y,Math.exp(-(x*x+y*y)/4.6)]);for(let k=0;k<n;k++){let b=-1,v=1e9;for(let i=0;i<n;i++)if(o[i]<0&&e[i]<v){v=e[i];b=i}o[b]=k/n;const X=b%N0,Y=b/N0|0;for(const[x,y,w]of K)e[((Y+y+N0)%N0)*N0+(X+x+N0)%N0]+=w}return o})();
const rk=(x,y)=>rank[((y%N0+N0)%N0)*N0+((x%N0)+N0)%N0];
/* the picture made simpler: small bits smoothed away, light softened */
const soft=(q,R=1)=>{const Z=q.Z,id='soft'+R;let A=Z[id];if(!A)A=Z[id]={m:new Uint8Array(q.n),u:new Float32Array(q.n),now:-1};if(A.now===Z.now)return A;A.now=Z.now;const{c,r,n}=q,a=new Float32Array(n),b=new Float32Array(n),pass=(I,O)=>{const t=new Float32Array(n);for(let y=0;y<r;y++)for(let x=0;x<c;x++){let s=0;for(let d=-R;d<=R;d++)s+=I(y*c+clamp(x+d,0,c-1));t[y*c+x]=s}for(let y=0;y<r;y++)for(let x=0;x<c;x++){let s=0;for(let d=-R;d<=R;d++)s+=t[clamp(y+d,0,r-1)*c+x];O[y*c+x]=s}};pass(i=>Z.m[i],a);pass(i=>Z.m[i]*Z.v[i],b);const k=(2*R+1)**2;for(let i=0;i<n;i++){A.m[i]=a[i]/k>(A.m[i]?.42:.56)?1:0;const v=a[i]?b[i]/a[i]:0;if(Z.cut||Math.abs(v-A.u[i])>.045)A.u[i]=v}return A};
const far=(q,d=14)=>{const Z=q.Z,id='far'+d;if(!Z[id]||Z[id].sc!==Z.sc){const Fr=q.G.T.p,m=Fr[0].map((_,i)=>[0,1].map(k=>Fr.reduce((a,f)=>a+f[i][k],0)/Fr.length)),o=[];m.forEach((p,i)=>{if(q.G.T.small[i]||p[0]<.02||p[0]>.98||p[1]<.02||p[1]>.98)return;if(o.every(j=>Math.hypot((m[j][0]-p[0])*q.c,(m[j][1]-p[1])*q.r)>d*q.r/60))o.push(i)});Z[id]={sc:Z.sc,o:o.slice(0,7)}}return Z[id].o.map((i,j)=>({i,j,x:Math.round(q.Z.P[i][0]),y:Math.round(q.Z.P[i][1])}))};
const wire=(q,a,b,f)=>{const n=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])))||1;for(let k=0;k<=n;k++){const x=Math.round(mix(a[0],b[0],k/n)),y=Math.round(mix(a[1],b[1],k/n));if(x>=0&&y>=0&&x<q.c&&y<q.r)f(y*q.c+x,k,n)}};
const box=(q,x,y,w,h,f)=>{x=Math.round(x);y=Math.round(y);for(let b=Math.max(0,y);b<Math.min(q.r,y+h);b++)for(let a=Math.max(0,x);a<Math.min(q.c,x+w);a++)f(b*q.c+a,a-x,b-y)},frame=(q,x,y,w,h,c,t=1)=>box(q,x,y,w,h,(i,a,b)=>{if(a<t||b<t||a>=w-t||b>=h-t)q.a[i]=c});
/* colours: k(q) gives [ground, colour 1, colour 2 …] */
const k=q=>[q.K.P[0].g[0],...q.K.P[0].s],step=(C,u)=>C[clamp(u*C.length|0,0,C.length-1)];
const fill=q=>{const g=k(q)[0];q.a.fill(g)};
/* points: how(q,i,x,y,u,m) gives a chance from 0 to 1 and a colour */
const points=how=>q=>{const S=soft(q),C=k(q),H=how(q,C,S);fill(q);all(q,(i,x,y)=>{const v=H(i,x,y,S.u[i],S.m[i]);if(v&&rk(x,y)<v[0])q.a[i]=v[1]})};
/* a flat picture in n steps */
const flat=(q,C,R=1)=>{const S=soft(q,R);all(q,i=>q.a[i]=S.m[i]?step(C.slice(1),S.u[i]):C[0])};
/* nodes sit still on a loose grid and switch on when the subject is behind them */
const nodes=(q,N,R=1)=>{const Z=q.Z,id='node'+N,S=soft(q,R),W=Math.ceil(q.c/N)+1,H=Math.ceil(q.r/N)+1;let A=Z[id];if(!A)A=Z[id]={W,H,p:Array.from({length:W*H},(_,o)=>{const i=o%W,j=o/W|0;return[Math.round((i+.5+(hash(i,j,3)-.5)*.62)*N-N*.4),Math.round((j+.5+(hash(i,j,4)-.5)*.62)*N-N*.4)]})};A.on=A.p.map(p=>S.m[at(q,p[0],p[1])]);A.u=A.p.map(p=>S.u[at(q,p[0],p[1])]);return A};
const near4=[[1,0],[0,1],[1,1],[-1,1]],links=(A,f,L=near4)=>{for(let j=0;j<A.H;j++)for(let i=0;i<A.W;i++){const o=j*A.W+i;if(!A.on[o])continue;for(const[a,b]of L){const I=i+a,J=j+b,e=J*A.W+I;if(I>=0&&I<A.W&&J<A.H&&A.on[e])f(A.p[o],A.p[e],o,e)}}};
/* a flat facet: the triangles between nine by nine blocks, coloured by the light at their middle */
function tri(q,N,f){const S=soft(q,2),W=Math.ceil(q.c/N)+2,p=(i,j)=>[(i+(hash(i,j,3)-.5)*.66)*N,(j+(hash(i,j,4)-.5)*.66)*N],side=(a,b,x,y)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);for(let j=-1;j<=Math.ceil(q.r/N);j++)for(let i=-1;i<W;i++){const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);for(const V of[[a,b,c],[a,c,d]]){const X=(V[0][0]+V[1][0]+V[2][0])/3,Y=(V[0][1]+V[1][1]+V[2][1])/3,m=at(q,X,Y);if(!S.m[m])continue;const x0=Math.max(0,Math.floor(Math.min(...V.map(v=>v[0])))),x1=Math.min(q.c-1,Math.ceil(Math.max(...V.map(v=>v[0])))),y0=Math.max(0,Math.floor(Math.min(...V.map(v=>v[1])))),y1=Math.min(q.r-1,Math.ceil(Math.max(...V.map(v=>v[1]))));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const s=[0,1,2].map(k=>{const A=V[k],B=V[(k+1)%3];return side(A,B,x+.01,y+.01)/Math.hypot(B[0]-A[0],B[1]-A[1])}),g=s.every(v=>v>=0)||s.every(v=>v<=0);if(g)f(y*q.c+x,S.u[m],Math.min(...s.map(Math.abs))<.62)}}}}
/* one label per tracked point, sized with the pixel grid */
function lab(q,z,f){const s=q.r/60*z,S=[[9,7],[7,8],[10,7],[7,6],[8,8]];far(q).forEach(l=>{const[w,h]=S[l.j%5];f(l,Math.max(3,Math.round(w*s)),Math.max(3,Math.round(h*s)))})}
function dotty(how){return q=>{const S=soft(q),C=k(q),H=how(q,C);fill(q);all(q,(i,x,y)=>{const v=H(i,S.u[i],S.m[i],x,y);if(v){q.dc[i]=v[0];q.dz[i]=clamp(v[1])*255}})}}
return{rk,soft,far,wire,box,frame,k,step,fill,points,flat,nodes,near4,links,tri,lab,dotty}})();
