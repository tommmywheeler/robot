'use strict';
/* the vocabulary shared by looks 001 to 500: colours, the quiet picture, pieces, copies in time, shapes, and how palettes are handed out */
const Night=(()=>{
const{E,all,at,disc,T,fx}=Kit,{rk,soft,far}=Simple;
/* the dish is drawn as a rim and a stand, without the spokes across it */
const bones=(q,f)=>{const t=q.G.T;t.l2||=t.l.length===17?t.l.filter((_,i)=>![12,13,14].includes(i)):t.l;Kit.bones({...q,G:{...q.G,T:{...t,l:t.l2}}},f)};
/* ---------- words used below ---------- */
const co=(s,u)=>s[clamp(u*(s.length>5?s.length-.7:s.length)|0,0,s.length-1)],P=(q,n=0)=>q.K.P[n%q.K.P.length],S=(q,n)=>P(q,n).s,G=(q,n)=>P(q,n).g,sc=(q,n,k=0)=>{const s=S(q,k);n=Math.floor(n);return s[((n%s.length)+s.length)%s.length]},mc=(q,n)=>{const s=S(q);n=Math.floor(n);const L=s.length-2;return s[1+((n%L)+L)%L]},pale=q=>S(q)[S(q).length-1],dark=q=>S(q)[0],ink=q=>q.K.extra[4];
const nx=(q,c,d=1)=>{const s=S(q),i=s.indexOf(c);return i<0?s[2]:s[(i+d)%s.length]};
/* the ground inside a label: pale on light designs, deep on dark ones, so the headline always reads */
const room=q=>q.K.L.lt?pale(q):dark(q);
/* the picture, in palette n */
const pic=(q,A,i,n=0)=>A.m[i]?co(S(q,n),A.u[i]):G(q,n)[0],paint=(q,r=1)=>{const A=soft(q,r);all(q,i=>q.a[i]=pic(q,A,i));return A};
/* the picture kept quiet, in shades of its own ground */
const hush=(q,A,i)=>A.m[i]?q.K.extra[clamp(A.u[i]*4|0,0,3)]:G(q)[0],still=q=>{const A=soft(q);all(q,i=>q.a[i]=hush(q,A,i));return A};
const mark=(q,i,b,s,p=0)=>{q.b[i]=b;q.s[i]=q.S[s];q.p[i]=p},dot=(q,i,c,z)=>{q.dc[i]=c;q.dz[i]=clamp(z)*255};
const pat=(size,f,g)=>q=>{const A=Calm.patches(q.Z,size);all(q,(i,x,y)=>{const s=A.seeds[A.id[i]];q.a[i]=s.w?f(q,s,i,x,y,A):g?g(q,s,i,x,y,A):G(q)[0]})},cyc=(q,s)=>sc(q,s.k),lit=(q,s)=>co(S(q),s.l),floor3=(q,s)=>G(q)[s.k%3];
const edge=(q,A,i,x,y,dx=1,dy=1)=>(x+dx<q.c&&x+dx>=0&&A.id[i+dx]!==A.id[i])||(y+dy<q.r&&y+dy>=0&&A.id[i+dy*q.c]!==A.id[i]);
const by=(h,C,lo=.08,hi=.8)=>C[clamp((h-lo)/(hi-lo)*C.length|0,0,C.length-1)],hot=q=>S(q).slice(1);
const hist=(q,k)=>q.X.hist[Math.min(q.X.hist.length-1,k)],dist=(q,i)=>q.Z.m[i]?-q.X.in[i]:q.X.out[i];
const two=(q,A,i)=>A.u[i]<.5?dark(q):pale(q);
const W2=(d,f)=>q=>{const A=soft(q),L=far(q,d);f(q,A,L)},size5=[[9,7],[7,8],[10,7],[7,6],[8,8]],win=(q,l,z=1)=>{const s=q.r/60*z,[w,h]=size5[l.j%5];return[Math.max(3,Math.round(w*s)),Math.max(3,Math.round(h*s))]};
const SH={ring:(x,y,r)=>{const d=x*x+y*y;return d<=(r-.4)**2+r*.2&&d>=r*r*.36},circle:(x,y,r)=>x*x+y*y<=(r-.4)**2+r*.2,tri:(x,y,r)=>x>=y&&x<=r*.8&&y>=-r*.8,diamond:(x,y,r)=>Math.abs(x)+Math.abs(y)<=r*1.1,cross:(x,y,r)=>Math.min(Math.abs(x),Math.abs(y))<=r*.34,steps:(x,y,r)=>Math.abs(x)<=r-Math.floor(Math.abs(y)/3)*3,half:(x,y,r)=>x*x+y*y<=r*r&&y<=0,blob:(x,y,r)=>x*x+y*y<=r*r*(.72+.24*Math.sin(Math.atan2(y,x)*4))};
/* ================= colours: every set gets used, and neighbours never match */
const ORDER=['Fiesta','Ultra party','Sorbet','Reef','Sweets','Parrot','Gala','Neon','Meadow','Playroom','Jelly','Paper','Festival','Lemonade','Dusk','Carnival','Bauhaus','Riviera','Night market','Orchard','Candy shop','Harbour','Circus','Miami','Plum','Tropic','Retro','Kelp','Mist','Ruby','Lilac','Aurora','Butter'],mixh=(a,b,t)=>'#'+hex(a).map((v,k)=>Math.round(v+(hex(b)[k]-v)*t).toString(16).padStart(2,'0')).join('');
const light=o=>hex(FPAL[o].fg)[0]<130;
const finish=(C50,first=1,jump=n=>n*4+(n/10|0)*3)=>C50.forEach((L,n)=>{const m=ORDER.length,at0=jump(n)%m,name=ORDER[at0];L.no=String(n+first).padStart(3,'0');
 if(L.plate){const id='plate'+L.no;FPAL[id]={g:[L.bg,L.bg,L.bg],s:L.plate.slice(1,7),fg:L.fgp,line:L.fgp};L.pal=id}else {/* sets that share a picture are all light or all dark, so the words read on every one of them */const same=ORDER.map((_,j)=>ORDER[(at0+j*7)%m]).filter(o=>light(o)===light(name));L.pal=L.two?same.slice(0,L.two+1):name}
 const p=FPAL[[].concat(L.pal)[0]],b=p.g[0],lt=hex(b).reduce((a,v,k)=>a+v*[.2126,.7152,.0722][k],0)>135;L.lt=lt;L.g=p.g;L.hl=p.hl||p.fg;L.calm=1;L.flip=1;const v=hex(b),plain=Math.max(...v)-Math.min(...v)<46,t=p.s[plain?1:0];L.more=[...(lt?[mixh(b,t,plain?.5:.45),mixh(b,t,plain?.32:.26),mixh(b,t,plain?.17:.12),mixh(b,'#ffffff',.5)]:[mixh(b,'#000000',.3),mixh(b,t,plain?.28:.3),mixh(b,plain?t:'#ffffff',plain?.52:.2),mixh(b,plain?t:'#ffffff',plain?.8:.36)]),p.fg,...(L.plate||[])]});
return{bones,co,P,S,G,sc,mc,pale,dark,ink,nx,room,pic,paint,hush,still,mark,dot,pat,cyc,lit,floor3,edge,by,hot,hist,dist,two,W2,win,SH,finish}})();
