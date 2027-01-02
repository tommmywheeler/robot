'use strict';
/* labels and the logo, drawn only in whole pixels */
const Label=(()=>{
const{at}=Kit,{far}=Simple;
/* ---------- labels made only of whole pixels ---------- */
const put=(q,x,y,c)=>{if(x>=0&&y>=0&&x<q.c&&y<q.r){const i=y*q.c+x;q.a[i]=c;q.s[i]=0;if(q.dz)q.dz[i]=0}},
 ring=(q,x,y,R,c,core,fill)=>{for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const e=Math.max(Math.abs(a),Math.abs(b));if(e===R)put(q,x+a,y+b,c);else if(!a&&!b&&core!==undefined)put(q,x,y,core);else if(fill!==undefined)put(q,x+a,y+b,fill)}};
const SZ=[[9,8],[8,7],[10,7],[7,7],[8,9]],areas=(q,n=5,k=1)=>{const s=q.r/60*k,L=far(q,16).slice(0,n).map(p=>[p.j,p.x,p.y]);
 /* close-ups have few points, so the middles of the links are labelled too */
 if(L.length<3)for(const[a,b]of q.G.T.l){const A=q.Z.P[a],C=q.Z.P[b];for(const e of[.5,.25,.75]){const x=Math.round(mix(A[0],C[0],e)),y=Math.round(mix(A[1],C[1],e));if(L.length<Math.min(n,4)&&x>4&&y>4&&x<q.c-4&&y<q.r-4&&L.every(l=>Math.hypot(l[1]-x,l[2]-y)>17*s))L.push([L.length,x,y])}}
 return L.map(([j,x,y])=>{const[a,b]=SZ[j%5],w=Math.max(3,Math.round(a*s)),h=Math.max(3,Math.round(b*s));return{j,w,h,x:clamp(x,w+2,q.c-w-3),y:clamp(y,h+2,q.r-h-3)}})},hit=(R,x,y)=>R.find(r=>Math.abs(x-r.x)<=r.w&&Math.abs(y-r.y)<=r.h);
const corners=(q,r,c,l=3,o=1)=>{for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const X=r.x+a*(r.w+o),Y=r.y+b*(r.h+o);for(let k=0;k<l;k++){put(q,X-a*k,Y,c);put(q,X,Y-b*k,c)}}};
/* the pixel logo, traced square for square from the screenshot */
const WORD=['.#########......########.........###.......##.........##########', '###########....##########.......#####......##.........##########', '###.....###...####....####......#####......##.........##........', '##.......##...###......###......##.##......##.........##........', '###...........##........##.....###.###.....##.........##........', '####..........##...............##...##.....##.........#########.', '.########.....##...............##...##.....##.........#########.', '...########...##..............###...###....##.........#########.', '........###...##..............###...###....##.........##........', '.........##...###......###....#########....##.........##........', '###.....###...####....####...###########...##.........##........', '####...####....####..####....##.......##...##.........##........', '.#########......########.....##.......##...#########..##########', '..#######........######......##.......##...#########..##########'],word=new Map(),scale=(c,r)=>{const k=c+'x'+r;if(!word.has(k)){const m=new Uint8Array(c*r),X=Math.round((c-64)/2),Y=Math.round((r-14)/2);WORD.forEach((l,y)=>[...l].forEach((v,x)=>{if(v==='#'&&X+x>=0&&X+x<c)m[(Y+y)*c+X+x]=1}));word.set(k,m)}return word.get(k)};
return{put,ring,areas,hit,corners,scale}})();
