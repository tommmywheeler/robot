'use strict';
/* Variations on the looks that were picked: S15, L17, 40 Parade, T02, and the purple, dots and lime screenshot */
const{GROUPS,C50}=(()=>{
const{E,all,stp,at,T,B,p0}=Kit,{soft,far,wire,frame,box}=Simple,{css}=Draw,F=Math.floor,mod=(a,b)=>((a%b)+b)%b,back=x=>{x=clamp(x);return 1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};
/* two-ink palettes. s: triangle on dark, square in the dark parts, square in the light parts, triangle on light, triangle that slips off the edge, pale */
const duo=(g,s,fg)=>({g,s,fg,hl:fg,line:s[0]});
Object.assign(FPAL,{
 'Duo paper':duo(['#fbf7ee','#f1eadb','#fffdf8'],['#4b2fd0','#ff5fa8','#ffa24a','#ff5fa8','#3f9bff','#ffffff'],'#1d1a4f'),
 'Duo violet':duo(['#ece6ff','#ddd3ff','#f7f4ff'],['#2a0fa0','#7a5cff','#c9f53a','#7a5cff','#ff8fc8','#ffffff'],'#1b0a6b'),
 'Duo green':duo(['#0a6b42','#085a37','#0f7d4e'],['#1330ff','#ff2b4e','#ffc21f','#ff7a1f','#8fb0ff','#ffffff'],'#ffffff'),
 'Duo night':duo(['#150f3d','#0e0a2c','#1f1752'],['#5b2bff','#ff2f8f','#ffc21f','#ff6a2b','#29d39b','#ffffff'],'#ffffff'),
 'Duo sun':duo(['#ffd338','#ffc71f','#ffe06a'],['#5a1a9e','#ff5a3a','#ffffff','#ff8fc0','#2447ff','#ffffff'],'#2a0a3d'),
 'Duo sky':duo(['#c3e2ff','#aad5ff','#dff0ff'],['#0b1a80','#2f62ff','#ff9fd0','#ff3f6e','#ffffff','#ffffff'],'#0b1160'),
 'Duo ultra':duo(['#4b22f0','#421ade','#5a35f7'],['#160653','#ff2f8f','#d6ff3a','#ffffff','#9a86ff','#ffffff'],'#ffffff'),
 /* the same flag, flown on different grounds */
 'Parade green':{g:['#0a6b42','#085a37','#0f7d4e'],s:['#1330ff','#6a4aff','#ff2b4e','#ff7a1f','#ffc21f','#ffe98a','#ffffff'],fg:'#ffffff'},
 'Parade blue':{g:['#1a34f0','#1229d6','#2c48ff'],s:['#0a6b42','#12a05f','#ff2b4e','#ff7a1f','#ffc21f','#ffe98a','#ffffff'],fg:'#ffffff'},
 'Parade red':{g:['#e8203f','#d11534','#f5354f'],s:['#1330ff','#0a7a4b','#22b573','#ff8a1f','#ffc21f','#ffe98a','#ffffff'],fg:'#ffffff'},
 'Parade yellow':{g:['#ffc81f','#f7ba00','#ffd54a'],s:['#1330ff','#0a7a4b','#ff2b4e','#ff7a1f','#ffb0c8','#fff3c0','#ffffff'],fg:'#12105a'},
 'Parade pink':{g:['#ffb3d6','#ffa0cb','#ffc8e2'],s:['#1330ff','#0a7a4b','#ff2b4e','#ff7a1f','#ffc21f','#ffe98a','#ffffff'],fg:'#12105a'},
 /* the screenshot */
 'Lilac lime':{g:['#bdb0fb','#aa9af8','#d6cffb'],s:['#4a2ce8','#7c5cf7','#d2cbf6','#f3f0fe','#ffffff'],fg:'#150c66',hl:'#dcff50'},
 'Lilac lime loud':{g:['#bdb0fb','#aa9af8','#d6cffb'],s:['#4a2ce8','#ff3f8f','#ff8a3d','#ffd84a','#ffffff'],fg:'#150c66',hl:'#dcff50'}});
/* ---------- S15: a square in one ink, a triangle in the other, slightly out of place ---------- */
const two=(q,A,i,x,y,P,o)=>{const m=A.m[i],u=A.u[i],dk=u<(o.cut??.58),j=at(q,x-(o.dx??2),y-(o.dy??0)),on=A.m[j]&&A.u[j]<(o.lim??.8),t=o.turn?o.turn(i,x,y):0,z=o.size?o.size(A.u[j],i,x,y):1;
 q.a[i]=m&&!o.bare?(dk?P.s[1]:P.s[2]):P.g[0];q.s[i]=on&&z>0?q.S.tri:0;q.b[i]=m&&!o.bare?(dk?P.s[0]:P.s[3]):o.bare?(dk?P.s[0]:P.s[1]):P.s[4];q.p[i]=T(z,t)};
const duoF=(o={})=>q=>{const A=soft(q,1),P=p0(q);all(q,(i,x,y)=>two(q,A,i,x,y,P,o));o.then&&o.then(q,A,P)};
/* ---------- labels made only of whole pixels ---------- */
const put=(q,x,y,c)=>{if(x>=0&&y>=0&&x<q.c&&y<q.r){const i=y*q.c+x;q.a[i]=c;q.s[i]=0;if(q.dz)q.dz[i]=0}},
 ring=(q,x,y,R,c,core,fill)=>{for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const e=Math.max(Math.abs(a),Math.abs(b));if(e===R)put(q,x+a,y+b,c);else if(!a&&!b&&core!==undefined)put(q,x,y,core);else if(fill!==undefined)put(q,x+a,y+b,fill)}};
const SZ=[[9,8],[8,7],[10,7],[7,7],[8,9]],areas=(q,n=5,k=1)=>{const s=q.r/60*k,L=far(q,16).slice(0,n).map(p=>[p.j,p.x,p.y]);
 /* close-ups have few points, so the middles of the links are labelled too */
 if(L.length<3)for(const[a,b]of q.G.T.l){const A=q.Z.P[a],C=q.Z.P[b];for(const e of[.5,.25,.75]){const x=Math.round(mix(A[0],C[0],e)),y=Math.round(mix(A[1],C[1],e));if(L.length<Math.min(n,4)&&x>4&&y>4&&x<q.c-4&&y<q.r-4&&L.every(l=>Math.hypot(l[1]-x,l[2]-y)>17*s))L.push([L.length,x,y])}}
 return L.map(([j,x,y])=>{const[a,b]=SZ[j%5],w=Math.max(3,Math.round(a*s)),h=Math.max(3,Math.round(b*s));return{j,w,h,x:clamp(x,w+2,q.c-w-3),y:clamp(y,h+2,q.r-h-3)}})},hit=(R,x,y)=>R.find(r=>Math.abs(x-r.x)<=r.w&&Math.abs(y-r.y)<=r.h);
const corners=(q,r,c,l=3,o=1)=>{for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const X=r.x+a*(r.w+o),Y=r.y+b*(r.h+o);for(let k=0;k<l;k++){put(q,X-a*k,Y,c);put(q,X,Y-b*k,c)}}};
const quiet=(q,A,i)=>{const P=p0(q);return A.m[i]?P.g[A.u[i]<.5?1:2]:P.g[0]};
/* ---------- S15 */
const S=[
['Two inks, tidied','Same idea, clearer picture. The triangles now carry on behind the headline instead of turning into a flat patch.','Duo paper',duoF()],
['Violet and lime','Closer to SCALE purple, with lime for the light and pink where the ink slips.','Duo violet',duoF()],
['On green','Parade’s flag colours printed this way.','Duo green',duoF()],
['On night','Dark ground, hot inks.','Duo night',duoF()],
['On yellow','White for the light parts, so it stays fresh.','Duo sun',duoF()],
['On sky','Blue and pink, with the slip in white.','Duo sky',duoF()],
['Less ink','No squares at all. Only the triangles print, so there is far more ground.','Duo paper',duoF({bare:1,lim:1.1,cut:.5})],
['Triangle follows the light','Small in the light, full in the dark. This gives the most form.','Duo violet',duoF({lim:1.1,size:u=>clamp(1.15-u*.95,.25,1)})],
['Bigger pixels','Half as many pixels, so the triangle becomes the hero.','Duo sun',duoF({dx:1}),{rows:26}],
['Finer pixels','More pixels, closer to print.','Duo night',duoF({dx:3}),{rows:66}],
['A bigger slip','The second ink lands well out of place, so each thing gets a bright second edge.','Duo sky',duoF({dx:5,dy:2})],
['Tracked with pixel boxes','The square labels from your screenshot, sitting on the two inks.','Duo violet',duoF({then(q,A,P){far(q,8).forEach(p=>ring(q,p.x,p.y,2,P.s[2],P.s[0],P.s[5]))}}),{rows:52}],
['Labels turn the triangles','Inside a label every triangle flips over and the colours swap.','Duo paper',q=>{const A=soft(q,1),P=p0(q),R=areas(q,4),I={g:P.g,s:[P.s[5],P.s[0],P.s[4],P.s[5],P.s[1]]};all(q,(i,x,y)=>{const r=hit(R,x,y);two(q,A,i,x,y,r?I:P,r?{turn:()=>2}:{});if(r&&!A.m[i]){q.a[i]=P.g[1]}});R.forEach(r=>corners(q,r,P.s[0],3))},{rows:52}],
['Colour only inside the labels','One quiet ink everywhere, both inks inside the brackets. S15 and L17 together.','Duo ultra',q=>{const A=soft(q,1),P=p0(q),R=areas(q,4);all(q,(i,x,y)=>{if(hit(R,x,y))return two(q,A,i,x,y,P,{});const j=at(q,x-1,y);q.a[i]=P.g[0];q.b[i]=A.m[i]?P.g[A.u[i]<.5?1:2]:P.g[0];q.s[i]=A.m[j]?q.S.tri:0;q.p[i]=T(1)});R.forEach(r=>corners(q,r,P.s[2],3))},{rows:52}],
['Robot in two inks','The same print on the robot.','Duo green',duoF(),{src:'robot2'}]];
/* ---------- L17 */
const brk=(o={})=>q=>{const A=soft(q,1),P=p0(q),R=areas(q,o.n||5,o.k||1);if(o.move)R.forEach(o.move(q));all(q,(i,x,y)=>{const r=hit(R,x,y);if(r)(o.inn||((q,A,i)=>q.a[i]=A.m[i]?stp(P.s,A.u[i]):P.g[0]))(q,A,i,x,y,P,r);else{q.a[i]=quiet(q,A,i);o.out&&o.out(q,A,i,x,y,P)}});R.forEach(r=>(o.mark||((q,r,P)=>corners(q,r,P.s[(r.j*2+1)%P.s.length],3)))(q,r,P))};
const L=[
['Brackets in pixels','The corners now sit on the same grid as the picture, so it feels like one system.','Reef',brk()],
['One bracket colour','Every bracket is white. Only the picture has colour.','Ultra party',brk({mark:(q,r,P)=>corners(q,r,P.s[6],4)})],
['Three big ones','Fewer and larger, so there is more colour and less going on.','Night market',brk({n:3,k:1.5,mark:(q,r,P)=>corners(q,r,P.s[6],5)})],
['On a pale ground','The light version. Quiet lilac outside, bright inside.','Lilac',brk({n:4,mark:(q,r,P)=>corners(q,r,P.s[1],4)})],
['Dots outside, solid inside','What hasn’t been labelled is only dots. What has is solid colour.','Duo green',brk({n:4,out(q,A,i,x,y,P){q.a[i]=P.g[0];q.s[i]=q.S.dot;q.b[i]=A.m[i]?P.s[A.u[i]>.6?5:4]:P.g[2]},inn(q,A,i,x,y,P){q.a[i]=A.m[i]?stp([P.s[0],P.s[1],P.s[3],P.s[2],P.s[5]],A.u[i]):P.g[1]},mark:(q,r,P)=>corners(q,r,P.s[5],4)}),{rows:52}],
['Triangles in the corners','The brackets are replaced by your triangle, pointing out at each corner.','Plum',brk({n:4,mark(q,r,P){[[-1,-1,3],[1,-1,0],[1,1,1],[-1,1,2]].forEach(([a,b,t])=>{for(let k=0;k<4;k++)for(let m=0;m<4-k;m++)put(q,r.x+a*(r.w+1-k),r.y+b*(r.h+1-m),P.s[6])})}})],
['A world in each','Every label opens onto its own ground and its own colours.',['Harbour','Jelly','Circus','Riviera','Meadow'],brk({n:5,inn(q,A,i,x,y,_,r){const P=q.K.P[1+r.j%4];q.a[i]=A.m[i]?stp(P.s,A.u[i]):P.g[0]},mark:(q,r,P)=>corners(q,r,P.s[6],3)})],
['Locking on','The brackets start wide and close in on what they’ve found, one after another.','Aurora',brk({n:4,move:q=>r=>{const u=mod(q.t*.45-r.j*.16,1),e=u<.3?1-E(u/.3):0;r.w+=Math.round(e*9);r.h+=Math.round(e*7)},mark:(q,r,P)=>corners(q,r,P.s[3],4)})],
['Solid label, no line','No brackets at all. A flat block of colour sits behind whatever was labelled.','Kelp',brk({n:4,inn(q,A,i,x,y,P,r){q.a[i]=A.m[i]?stp([P.g[1],P.s[0],P.s[6]],A.u[i]):P.s[1+r.j%5]},mark(){}})],
['Robot, in brackets','The robot with colour only where it is labelled.','Reef',brk({n:5,mark:(q,r,P)=>corners(q,r,P.s[6],3)}),{src:'robot2'}]];
/* ---------- 40 Parade */
const bone=(q,c,k)=>{for(const[a,b]of q.G.T.l)wire(q,q.Z.P[a],q.Z.P[b],i=>{q.a[i]=c;q.s[i]=0});if(k!==undefined)far(q,6).forEach(p=>{for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])put(q,p.x+a,p.y+b,a||b?c:k)})};
const par=(o={})=>q=>{const A=soft(q,o.r??1),P=p0(q);all(q,(i,x,y)=>{const m=A.m[i],u=A.u[i];q.a[i]=m?stp(P.s,u):P.g[0];q.s[i]=q.S[o.mark||'dot'];q.b[i]=m?(o.ink?o.ink(P,u):P.g[1]):P.g[1];q.p[i]=o.mark==='tri'?T(m?.9:.45):255;if(o.alt)o.alt(q,P,i,x,y,m,u)});o.then?o.then(q,P,A):bone(q,P.s[P.s.length-1],P.s[0])};
const Pd=[
['Parade, cleaner','Smoother colour edges and dots that match the ground, so the green seems to show through.','Parade green',par()],
['Parade on blue','The same flag, flown on blue.','Parade blue',par()],
['Parade on red','On red, with the greens doing the shadows.','Parade red',par()],
['Parade on yellow','The sunniest one, with a dark headline.','Parade yellow',par()],
['Parade on pink','Softer ground, same strong colours.','Parade pink',par()],
['Parade with triangles','Your triangle in every pixel instead of the dot.','Parade green',par({mark:'tri',ink:(P,u)=>P.s[Math.min(6,F(u*7)+1)]})],
['Parade, dots that grow','Bigger dots in the light. The ground stays almost empty.','Parade blue',q=>{const A=soft(q,1),P=p0(q);all(q,i=>{q.a[i]=P.g[0];if(A.m[i]){q.dc[i]=stp(P.s,A.u[i]);q.dz[i]=(.5+A.u[i]*.5)*255}else{q.dc[i]=P.g[2];q.dz[i]=70}})},{dots:1,rows:52}],
['Parade with pixel boxes','Square labels instead of the white skeleton. Calmer.','Parade green',par({then(q,P){far(q,8).forEach(p=>ring(q,p.x,p.y,2,P.s[6],P.s[0],P.s[4]))}})],
['Parade, labelled','Full flag colours only inside the brackets.','Parade red',q=>{par({then(){}})(q);const A=soft(q,1),P=p0(q),R=areas(q,4);all(q,(i,x,y)=>{if(!hit(R,x,y)){q.a[i]=quiet(q,A,i);q.b[i]=P.g[A.m[i]?0:1]}});R.forEach(r=>corners(q,r,P.s[6],4))}],
['Robot on parade','The robot in flag colours.','Parade yellow',par({then(){}}),{src:'robot2'}]];
/* ---------- T02 with one pixel */
const C=(K,i)=>Colour.HX(K.C[i]),tri=(x,X,Y,s,c)=>{if(s<=0)return;x.fillStyle=c;x.beginPath();x.moveTo(X,Y);x.lineTo(X+s,Y);x.lineTo(X+s,Y+s);x.fill()},icon=(x,X,Y,s,a,b=a)=>{tri(x,X,Y,s,a);tri(x,X,Y+s/2,s/2,b)},loop=(t,a,h,b,g=.4)=>{const u=t%(a+h+b+g);return u<a?u/a:u<a+h?1:u<a+h+b?1-(u-a-h)/b:0},bg=(x,W,H,c)=>{x.fillStyle=c;x.fillRect(0,0,W,H)};
/* one square pixel that loses its corner: k from 0, a square, to 1, a triangle */
const cutSq=(x,X,Y,s,k,c)=>{if(s<=0)return;x.fillStyle=c;x.beginPath();x.moveTo(X,Y);x.lineTo(X+s,Y);x.lineTo(X+s,Y+s);if(k<1){x.lineTo(X+s*k,Y+s);x.lineTo(X,Y+s*(1-k))}x.fill()};
const walk=(q,f)=>{const L=far(q,9);if(!L.length)return;const D=1.15,k=F(q.t/D),u=(q.t%D)/D;f(L[k%L.length],u,k,L)};
const One=[
['One pixel becomes the mark','A single pixel lands, loses a corner, then doubles into the icon.','Duo ultra',null,{d(x,W,H,t,K){const P=K.P[0];bg(x,W,H,C(K,P.g[0]));const u=loop(t,1.7,1.5,.6),s=H*.5,X=W/2-s/2,Y=H/2-s/2,a=back(u/.25),k=E((u-.3)/.22),b=back((u-.58)/.42),w=C(K,P.s[5]);if(u<=0)return;const h=s/2*Math.max(0,a);cutSq(x,X+(s/2-h)/2,Y+s/2+(s/2-h)/2,h,k,w);if(u>.58)tri(x,X,Y+s/2*(1-Math.min(1,b)),s*mix(.5,1,b),w)}}],
['One, two, four','One pixel keeps doubling until it fills the frame, and a new one is already waiting in the corner.','Duo sun',null,{d(x,W,H,t,K){const P=K.P[0],z=t*.9,k0=F(z),f=E((z-k0)*1.5),n=6,c=k=>C(K,[P.s[1],P.s[0],P.s[2],P.s[4],P.s[3],P.g[0]][mod(k,6)]),m=H/32;bg(x,W,H,c(k0-n));for(let k=n-1;k>=-1;k--){const s=m*Math.pow(2,k+f)*(k<0?f*2:1);x.fillStyle=c(k0-k);x.fillRect(0,H-s,s*(k===n-1?2:1),s)}}}],
['One pixel, then the picture','It starts as a few huge triangles and keeps halving until you can see what it is.','Duo paper',q=>{const P=p0(q);q.a.fill(P.g[0])},{bare:1,rows:64,over(q){const A=soft(q,1),P=p0(q),x=q.x,N=[32,16,8,4,2,2,2,4,8,16][F(q.t/.6)%10];for(let y=0;y<q.r;y+=N)for(let X=0;X<q.c;X+=N){let m=0,u=0,n=0;for(let b=0;b<N;b++)for(let a=0;a<N;a++){if(X+a>=q.c||y+b>=q.r)continue;const i=(y+b)*q.c+X+a;n++;if(A.m[i]){m++;u+=A.u[i]}}if(m<n*(N>8?.3:.45))continue;u/=m;const s=N*q.cell;x.fillStyle=css(q,u<.55?P.s[1]:P.s[2]);x.fillRect(X*q.cell,y*q.cell,s,s);tri(x,X*q.cell,y*q.cell,s,css(q,u<.55?P.s[0]:P.s[3]))}}}],
['Every pixel does it','Each pixel arrives small and doubles, as a wave climbs through the picture.','Duo night',duoF({lim:1.1,dx:0,size:(u,i,x,y)=>{const w=mod(q0t()*.5-(x-y)*.018,1);return w<.12?0:w<.24?.5:w<.34?mix(.5,1,back((w-.24)/.1)):1}}),{rows:36}],
['It lands on things','The T02 move, used as the tracking. One small triangle lands on a point, then doubles.','Parade green',q=>{const A=soft(q,1);all(q,i=>q.a[i]=quiet(q,A,i))},{over(q){const P=p0(q),x=q.x;walk(q,(p,u,k)=>{const s=q.H*.26,X=(p.x+.5)*q.cell-s/2,Y=(p.y+.5)*q.cell-s/2,o=1-E((u-.86)/.14),a=back(u/.22)*o,b=back((u-.28)/.24),c=css(q,P.s[[4,2,6,3][k%4]]);tri(x,X+s/4*(1-a),Y+s/2+s/4*(1-a),s/2*a,c);if(u>.28)tri(x,X,Y+s/2*(1-Math.min(1,b)),s*mix(.5,1,b)*o,c)})}}],
['The mark as a window','The film plays inside the two triangles. Everything else is flat.','Duo sky',q=>{const A=soft(q,1),P=p0(q);all(q,(i,x,y)=>two(q,A,i,x,y,P,{}))},{bare:1,rows:44,over(q){const P=p0(q),x=q.x,W=q.W,H=q.H,s=H*.78,X=W/2-s/2,Y=H/2-s/2;x.fillStyle=css(q,P.s[1]);x.beginPath();x.rect(0,0,W,H);for(const[a,b,z]of[[X,Y,s],[X,Y+s/2,s/2]]){x.moveTo(a,b);x.lineTo(a+z,b);x.lineTo(a+z,b+z);x.closePath()}x.fill('evenodd')}}],
['Six pixels tall','The film in enormous pixels, every one of them the full mark.','Duo violet',q=>q.a.fill(p0(q).g[0]),{bare:1,rows:60,over(q){const A=soft(q,2),P=p0(q),N=10,s=N*q.cell,x=q.x;for(let y=0;y<q.r;y+=N)for(let X=0;X<q.c;X+=N){const i=at(q,X+N/2,y+N/2),m=A.m[i],u=A.u[i];if(m){x.fillStyle=css(q,u<.55?P.s[1]:P.s[2]);x.fillRect(X*q.cell,y*q.cell,s+1,s+1)}icon(x,(X+1)*q.cell,(y+1)*q.cell,s-2*q.cell,css(q,m?u<.55?P.s[2]:P.s[0]:P.g[1]),css(q,m?P.s[5]:P.g[1]))}}}],
['One pixel finds the colour','A single bright pixel walks the picture. Wherever it stops, colour spreads out.','Duo ultra',q=>{const A=soft(q,1),P=p0(q);let c=null;walk(q,(p,u,k,L)=>{const n=L[(k+1)%L.length],e=E((u-.72)/.28);c={x:Math.round(mix(p.x,n.x,e)),y:Math.round(mix(p.y,n.y,e)),r:q.r*.42*(u<.72?E(u/.3):1-e)}});all(q,(i,x,y)=>{if(c&&Math.max(Math.abs(x-c.x),Math.abs(y-c.y))<c.r)two(q,A,i,x,y,P,{dx:1});else q.a[i]=quiet(q,A,i)});if(c)ring(q,c.x,c.y,2,P.s[2],P.s[0],P.s[5])},{rows:52}]];
let clock=0;const q0t=()=>clock;One[3][3]=(f=>q=>{clock=q.t;f(q)})(One[3][3]);
/* ---------- the screenshot */
const ll=(o={})=>q=>{const A=soft(q,1),P=p0(q),hl=q.K.extra[0],ink=q.K.extra[1];all(q,(i,x,y)=>{const m=A.m[i],u=A.u[i];q.a[i]=m?stp(P.s,u):stp([P.g[1],P.g[0],P.g[2]],q.Z.u[i]);q.b[i]=ink;q.s[i]=q.S.dot;if(o.px)o.px(q,P,i,x,y,m,u)});if(!o.none)far(q,7).forEach(p=>ring(q,p.x,p.y,2,hl,ink,P.s[P.s.length-1]));o.then&&o.then(q,P,hl,ink,A)};
/* the pixel logo, traced square for square from the screenshot */
const WORD=['.#########......########.........###.......##.........##########', '###########....##########.......#####......##.........##########', '###.....###...####....####......#####......##.........##........', '##.......##...###......###......##.##......##.........##........', '###...........##........##.....###.###.....##.........##........', '####..........##...............##...##.....##.........#########.', '.########.....##...............##...##.....##.........#########.', '...########...##..............###...###....##.........#########.', '........###...##..............###...###....##.........##........', '.........##...###......###....#########....##.........##........', '###.....###...####....####...###########...##.........##........', '####...####....####..####....##.......##...##.........##........', '.#########......########.....##.......##...#########..##########', '..#######........######......##.......##...#########..##########'],word=new Map(),scale=(c,r)=>{const k=c+'x'+r;if(!word.has(k)){const m=new Uint8Array(c*r),X=Math.round((c-64)/2),Y=Math.round((r-14)/2);WORD.forEach((l,y)=>[...l].forEach((v,x)=>{if(v==='#'&&X+x>=0&&X+x<c)m[(Y+y)*c+X+x]=1}));word.set(k,m)}return word.get(k)};
const X0=['#dcff50','#150c66'],Sh=[
['Your screenshot, moving','Lilac, dots and lime boxes on the landing film.','Lilac lime',ll(),{more:X0,rows:58}],
['Triangles instead of dots','Swaps every dot for a small triangle.','Lilac lime',ll({px(q,P,i,x,y,m,u){const s=q.K.extra[1];q.s[i]=q.S.tri;q.b[i]=m?P.s[Math.min(4,F(u*5)+1)]:P.g[u>.5?0:2];q.p[i]=T(m?.95:.7)}}),{more:X0,rows:58}],
['Warm where it matters','The ground stays lilac. The subject gets pink, orange and yellow.','Lilac lime loud',ll(),{more:X0,rows:58}],
['Warm only inside','Everything is purple until it is labelled.',['Lilac lime','Lilac lime loud'],ll({none:1,then(q,P,hl,ink,A){const R=areas(q,4),Q=q.K.P[1];all(q,(i,x,y)=>{if(hit(R,x,y)&&A.m[i])q.a[i]=stp(Q.s,A.u[i])});R.forEach(r=>{for(let x=-r.w-1;x<=r.w+1;x++){put(q,r.x+x,r.y-r.h-1,hl);put(q,r.x+x,r.y+r.h+1,hl)}for(let y=-r.h-1;y<=r.h+1;y++){put(q,r.x-r.w-1,r.y+y,hl);put(q,r.x+r.w+1,r.y+y,hl)}})}}),{more:X0,rows:58}],
['Parade version','The same build in flag colours on green.','Parade green',ll(),{more:['#ffffff','#064529'],rows:58}],
['With the pixel logo','SCALE in whole pixels, in front of everything.','Lilac lime loud',ll({then(q,P,hl,ink){const M=scale(q.c,q.r);all(q,i=>{if(M[i]){q.a[i]=ink;q.s[i]=0}})}}),{more:X0,rows:58,bare:1}],
['Logo on the robot','The same, with the robot behind.','Lilac lime',ll({then(q,P,hl,ink){const M=scale(q.c,q.r);all(q,i=>{if(M[i]){q.a[i]=ink;q.s[i]=0}})}}),{more:X0,rows:58,bare:1,src:'robot2'}]];
const GROUPS=[['s','From S15','Two inks and a triangle. First colour, then balance, then tracking.'],['l','From L17','Quiet everywhere, full colour only inside the corners.'],['p','From 40 Parade','Flag colours, a strong ground and a dot in every pixel.'],['o','From T02, with one pixel','The same land, step and double move, starting from a single pixel.'],['x','From your screenshot','Lilac, dots and lime boxes.']];
const C50=[['s','S15',S,{rows:44,through:1}],['l','L17',L,{}],['p','40',Pd,{}],['o','T02',One,{through:1}],['x','SS',Sh,{}]].flatMap(([k,no,A,d])=>A.map(([n,why,pal,f,o],j)=>{const L={k,no:no+'.'+(j+1),n,why,pal,flip:1,calm:1,...d,...o};if(f)L.f=f;const p=FPAL[[].concat(pal)[0]];L.g=p.g;L.hl??=p.hl||p.fg;return L}));
return{GROUPS,C50}})();
