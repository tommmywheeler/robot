'use strict';
/* From SS.3: quieter labels, then movement. From 246: triangles where it moves. From 181: new colour worlds */
const{GROUPS,C50}=(()=>{
const{E,all,stp,at,T,p0,fx,disc,pts}=Kit,{soft,far,wire,rk}=Simple,{by}=Draw,{put,ring,areas,hit,corners,scale}=Label,F=Math.floor,R={src:'robot2'};
const pal=(g,s,fg)=>({g,s,fg,hl:fg,line:s[0]});
Object.assign(FPAL,{
 'Lilac warm':pal(['#bdb0fb','#aa9af8','#d6cffb'],['#4a2ce8','#ff3f8f','#ff8a3d','#ffd84a','#ffffff'],'#150c66'),
 /* soft, slightly dusty grounds under loud colours */
 Blush:pal(['#f6d3cb','#efc3b9','#fbe3dd'],['#0c4a3a','#12805c','#e8452c','#ff8a5c','#ffc247','#fff6ea'],'#0b3329'),
 Custard:pal(['#f3e2a6','#ead58c','#f9edc4'],['#14206e','#2f4be0','#8a7bff','#ff4f86','#ff9f7a','#fffdf2'],'#121a5a'),
 Sage:pal(['#b7ceb0','#a5bf9d','#cbdcc5'],['#3a1650','#7a3cc8','#ff5a2a','#ffa03c','#ffe08a','#fbfff4'],'#2b0f3d'),
 Ice:pal(['#cbe0ea','#b7d2df','#dfecf2'],['#5a0f2e','#d11f4a','#ff6f4a','#ffb45a','#7f9cff','#ffffff'],'#4a0c26'),
 Stone:pal(['#d9d3c6','#cac3b4','#e6e1d7'],['#1b2f7a','#2f62e8','#0f8a62','#ff6a3a','#ffb3cf','#ffffff'],'#16245c'),
 Rose:pal(['#eba9c0','#e197b1','#f3c0d1'],['#1c2a6b','#2f56d9','#c2322e','#ff7a3a','#ffd08a','#fff6ea'],'#161f54'),
 /* deep grounds */
 Aubergine:pal(['#3a1240','#2f0d35','#4a1b51'],['#0f7a78','#23c4a2','#ff5c7a','#ff9a5a','#ffd9a0','#fff5ea'],'#ffffff'),
 Oxblood:pal(['#5a1020','#4a0b19','#6e182b'],['#2b5fd9','#6ea8ff','#ff5f49','#ffa58a','#ffd0e0','#ffffff'],'#ffffff'),
 Petrol:pal(['#0d3b4a','#092f3c','#144a5b'],['#c2376b','#ff6a5c','#ffa77a','#ffd9b0','#9fe8dc','#fff8f0'],'#ffffff'),
 Olive:pal(['#4f5620','#424819','#5f672a'],['#8a2fb0','#e05fc8','#ff9ccf','#ffb37a','#ffe9a8','#fbffe8'],'#ffffff'),
 /* earthy, but bright */
 Clay:pal(['#dc7a55','#d06b45','#e78f6e'],['#3d0f3a','#7a1f6c','#2456c4','#8ec5ff','#ffd0dc','#fff6ee'],'#2d0a2b'),
 Ochre:pal(['#dba338','#cf9426','#e6b557'],['#3a1457','#7b2fb0','#d92f5f','#ff9ab8','#bfe0ff','#fff8e8'],'#2a0e40')});
/* movement in this shot only: it starts in the shape of the new subject, lasts about a second, and nothing is carried over from the shot before */
const trail=q=>{const Z=q.Z;Z.tr||={a:new Float32Array(q.n),now:-1,sc:-1};const s=Z.tr;if(s.now===Z.now)return s.a;const dt=clamp((Z.now-s.now)/1000,0,.1),k=Math.exp(-dt/1);s.now=Z.now;if(s.sc!==Z.sc){s.sc=Z.sc;s.a.fill(0)}for(let i=0;i<q.n;i++){const h=Z.h[i];s.a[i]=Math.max(s.a[i]*k,h>.1?h:0)}return s.a};
const INK='#150c66',pale=q=>p0(q).s.at(-1);
/* ---------- the SS.3 picture: a ground in close shades, a warm subject, a dot in every pixel ---------- */
const base=(q,f)=>{const A=soft(q,1),P=p0(q),k=q.K.extra[0];all(q,(i,x,y)=>{q.a[i]=A.m[i]?stp(P.s,A.u[i]):stp([P.g[1],P.g[0],P.g[2]],q.Z.u[i]);q.b[i]=k;q.s[i]=q.S.dot;f&&f(i,x,y,A.m[i],A.u[i],P,A)});return A};
/* the same, with the subject cooled down to lilac so that only movement is warm */
const cool=q=>{const c=q.K.extra.slice(1,5);return base(q,(i,x,y,m,u)=>{if(m)q.a[i]=stp(c,u)})};
const around=(q,p,n,f)=>{for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++){const X=p.x+a,Y=p.y+b;if(X>=0&&Y>=0&&X<q.c&&Y<q.r)f(Y*q.c+X,a,b,Math.max(Math.abs(a),Math.abs(b)))}},L7=q=>far(q,8);
const warm=(h,P,lo=.08,hi=.6)=>by(h,[P.s[1],P.s[2],P.s[3],P.s[4]],lo,hi);
const A1=[
['No dots means a label','A label is just a small square where the dots are missing. You notice it second, not first.',q=>{base(q);L7(q).forEach(p=>around(q,p,2,i=>q.s[i]=0))}],
['White dots','The dots turn white around each point. Nothing else is drawn.',q=>{base(q);L7(q).forEach(p=>around(q,p,2,i=>{q.b[i]=pale(q)}))}],
['One white pixel','Each point is a single pixel.',q=>{base(q);L7(q).forEach(p=>put(q,p.x,p.y,pale(q)))}],
['Four small corners','Single pixels at the corners of each box, in pale lilac.',q=>{base(q);L7(q).forEach(p=>around(q,p,2,(i,a,b)=>{if(Math.abs(a)===2&&Math.abs(b)===2){q.a[i]=pale(q);q.s[i]=0}}))}],
['Tone on tone','The box is a deeper shade of lilac, so it sinks into the ground.',q=>{base(q);const c=q.K.extra[2];L7(q).forEach(p=>{around(q,p,2,(i,a,b,e)=>{if(e===2){q.a[i]=c;q.s[i]=0}});put(q,p.x,p.y,pale(q))})}],
['Next colour along','Each box takes the next colour in the picture, so it belongs to what it’s on.',q=>{const A=base(q),P=p0(q);L7(q).forEach(p=>around(q,p,2,(i,a,b,e)=>{if(e===2){q.a[i]=A.m[i]?P.s[Math.min(4,F(A.u[i]*5)+1)]:P.g[2];q.s[i]=0}}))}],
['Fine line','A hairline box instead of a pixel one. The quietest way to keep a real outline.',q=>{base(q)},{over(q){const x=q.x,c=q.cell;x.strokeStyle='#ffffff';x.lineWidth=Math.max(1,q.H*.0022);L7(q).forEach(p=>x.strokeRect((p.x-2)*c,(p.y-2)*c,5*c,5*c))}}],
['Joined by dots','Points are linked by a line of white dots. No boxes.',q=>{base(q);q.G.T.l.forEach(([a,b])=>wire(q,q.Z.P[a],q.Z.P[b],i=>q.b[i]=pale(q)))}],
['Only when it moves','A box shows up when its point moves, then shrinks away.',q=>{base(q);const H=fx(q,'path').L,k=Math.min(4,H.length-1);L7(q).forEach(p=>{const o=H[k]&&H[k][p.i],v=o?Math.hypot(q.Z.P[p.i][0]-o[0],q.Z.P[p.i][1]-o[1]):0,z=v>2.2?2:v>.8?1:0;around(q,p,z,(i,a,b,e)=>{if(e===z){q.a[i]=pale(q);q.s[i]=0}})})}],
['No labels at all','Just the picture, for comparison.',q=>{base(q)}]];
/* ---------- movement ---------- */
const MORE=[INK,'#7c5cf7','#9c86fa','#ddd6fc','#f4f1ff'];
const field=(name,C,lo,hi)=>q=>{const A=cool(q),P=p0(q),H=name==='heat'?q.Z.h:name==='long'?trail(q):fx(q,name).a;all(q,i=>{const h=H[i];if(h>lo)q.a[i]=(C||warm)(h,P,lo,hi)});return A};
const A2=[
['Warm where it moves','The picture is all lilac. Pink, orange and yellow only appear on movement, then cool off.',field('long',0,.07,.6)],
['F19 on lilac','The heat trail you liked, with its broken edge.',q=>{field('heat',0,.07,.75)(q);const P=p0(q);all(q,(i,x,y)=>{const h=trail(q)[i];if(h>.05&&h<.2){const on=rk(x,y)<(h-.05)/.15;q.a[i]=on?P.s[1]:q.a[i]}})}],
['Heat spreading out','The movement soaks into the ground in clean bands.',field('soak',0,.05,.5)],
['Heat climbing','The trail drifts up and to the right, the way your icon points.',field('climb',0,.08,.7)],
['Blown sideways','The trail streams off to the right.',field('wind',0,.08,.7)],
['Dots that swell','Colour stays put. The dots grow where something moves.',q=>{base(q);all(q,i=>{q.s[i]=0;q.dc[i]=q.K.extra[0];q.dz[i]=clamp(.3+trail(q)[i]*1.1)*255})},{dots:1}],
['The last second','Where it was a moment ago stays behind in flat steps of colour.',q=>{const A=base(q),P=p0(q);all(q,i=>{if(A.m[i])return;for(let k=1;k<=4;k++){const h=q.X.hist[Math.min(q.X.hist.length-1,k*5)];if(h&&h.m[i]){q.a[i]=[P.s[1],P.s[2],P.s[3],P.g[2]][k-1];return}}})}],
['Tails on the points','Each tracked point pulls a tail behind it. No boxes.',q=>{cool(q);const P=p0(q),H=fx(q,'path').L;for(let k=H.length-1;k>=0;k--)H[k].forEach((p,j)=>{if(q.G.T.small[j])return;const n=H[Math.min(H.length-1,k+1)][j]||p;wire(q,p,n,i=>{const x=i%q.c,y=F(i/q.c),w=k<5?2:1;for(let b=0;b<w;b++)for(let a=0;a<w;a++)put(q,x+a,y+b,P.s[1+Math.min(3,F(k/4.5))])})});L7(q).forEach(p=>around(q,p,1,i=>{q.a[i]=P.s[4];q.s[i]=0}))}],
['Skeleton leaves a trail','The links from a moment ago stay visible, one colour for each step back.',q=>{cool(q);const P=p0(q),H=[q.Z.P,...fx(q,'path').L.filter((_,k)=>k%3===2)].slice(0,5),C=[P.s[4],P.s[3],P.s[2],P.s[1],P.s[0]];for(let k=H.length-1;k>=0;k--)for(const[a,b]of q.G.T.l)if(H[k][a]&&H[k][b])wire(q,H[k][a],H[k][b],i=>put(q,i%q.c,F(i/q.c),C[k]))}],
['Bands off the skeleton','Colour runs outwards from the tracked lines, only on the subject.',q=>{const A=cool(q),P=p0(q);Night.bones(q,(i,x,y,b)=>{if(A.m[i])q.a[i]=P.s[1+(((F(b*60/q.r/2.6-q.t*.9)%4)+4)%4)]})}],
['Robot, warm where it moves','The same rule on the robot.',field('long',0,.07,.6),R]];
/* ---------- 246 ---------- */
const mv=(o={})=>q=>{const A=soft(q,1),P=p0(q),H=trail(q);all(q,(i,x,y)=>{const m=A.m[i],u=A.u[i],h=H[i],n=Math.min(P.s.length-1,F(u*P.s.length)),c=m?(o.rest?o.rest(q,P,u):P.s[n]):P.g[0];q.a[i]=c;q.s[i]=0;
 if(h>(m?.08:.24)){q.b[i]=o.tip?o.tip(q,P,n,h,m):m?P.s[(n+2)%P.s.length]:by(h,[P.g[2],P.s[1],P.s[2],P.s[3]],.14,.7);q.s[i]=q.S.tri;q.p[i]=T(o.full?1:clamp(.45+h*1.1),o.turn?o.turn(q,i,x,y):0)}else if(o.idle)o.idle(q,P,i,m,u)})};
const qs=(q,P,u)=>P.g[u<.5?1:2];
const A3=[
['246, cleaner','The ground stays flat unless something really moves there.','Ruby',mv()],
['On lilac','The same in the SS.3 colours.','Lilac warm',mv()],
['On blush','Bottle green and red on soft pink.','Blush',mv()],
['On petrol','Peach and coral on deep blue green.','Petrol',mv()],
['Quiet until it moves','At rest the subject is only a shade of the ground. Movement brings the colour in, as triangles.','Aubergine',mv({rest:qs,tip:(q,P,n)=>P.s[Math.max(1,n)]})],
['Nothing at rest','The frame is empty until something moves.','Custard',mv({rest:(q,P)=>P.g[0],tip:(q,P,n,h)=>by(h,P.s.slice(0,5),.08,.7)})],
['Two colours in motion','Moving pixels split in half: their own colour, and white.','Oxblood',mv({full:1,tip:(q,P,n,h,m)=>m?P.s[5]:P.s[2]})],
['Bigger pixels','Half as many, so each triangle reads.','Clay',mv({full:1}),{rows:28}],
['Turning triangles','Triangles point one way when it gets lighter, and the other when it gets darker.','Ice',mv({full:1,turn:(q,i)=>fx(q,'sign').a[i]<0?2:0})],
['The other way round','Triangles at rest, solid colour where it moves.','Ochre',q=>{const A=soft(q,1),P=p0(q);all(q,i=>{const m=A.m[i],n=Math.min(P.s.length-1,F(A.u[i]*P.s.length)),h=trail(q)[i];if(h>.1){q.a[i]=m?P.s[(n+1)%P.s.length]:by(h,[P.g[2],P.s[3],P.s[4]],.1,.7);q.s[i]=0;return}q.a[i]=m?P.s[n]:P.g[0];q.b[i]=m?P.s[Math.max(0,n-1)]:P.g[1];q.s[i]=q.S.tri;q.p[i]=T(m?1:.6)})}],
['Triangles and dots','A dot when it’s still, a triangle when it moves.','Sage',mv({idle(q,P,i,m,u){q.s[i]=q.S.dot;q.b[i]=m?(u>.8?P.s[0]:P.s[5]):P.g[1]}})],
['Robot in motion','The robot, quiet until it moves.','Petrol',mv({rest:qs,tip:(q,P,n)=>P.s[Math.max(1,n)]}),R]];
/* ---------- after 181: the same small pale dot, new colour worlds ---------- */
const dotty=(o={})=>q=>{const A=soft(q,1),P=p0(q);all(q,i=>{const m=A.m[i],u=A.u[i];q.a[i]=m?stp(P.s,u):o.tone?stp([P.g[1],P.g[0],P.g[2]],q.Z.u[i]):P.g[0];q.s[i]=m||o.ground?q.S.dot:0;q.b[i]=m?(u>.8?P.s[0]:P.s.at(-1)):P.g[o.tone?1:2]})};
const A4=[
['Blush','Dusty pink with bottle green, red and orange.','Blush',dotty()],
['Custard','Soft yellow with cobalt, violet and hot pink.','Custard',dotty()],
['Sage','Grey green with purple and tangerine.','Sage',dotty()],
['Ice','Pale blue with cherry, coral and apricot.','Ice',dotty()],
['Stone','Warm grey, so the blue, green and orange do all the shouting.','Stone',dotty()],
['Rose','Dusty rose with royal blue and brick.','Rose',dotty()],
['Clay','Terracotta with plum and sky blue.','Clay',dotty()],
['Ochre','Mustard with purple, raspberry and ice blue.','Ochre',dotty()],
['Aubergine','Very dark purple with teal, coral and peach.','Aubergine',dotty()],
['Oxblood','Deep red with two blues and salmon.','Oxblood',dotty()],
['Petrol','Deep blue green with raspberry, peach and mint.','Petrol',dotty()],
['Olive','Dark olive with orchid and apricot. The strangest one.','Olive',dotty()],
['Blush, ground alive','The ground gets its own shades and dots, like SS.3, so it isn’t a flat colour any more.','Blush',dotty({tone:1,ground:1})],
['Petrol, ground alive','The same on a deep ground.','Petrol',dotty({tone:1,ground:1})]];
/* ---------- together ---------- */
const all3=(q,lab=1)=>{const A=soft(q,1),P=p0(q);all(q,i=>{const m=A.m[i],u=A.u[i],h=trail(q)[i],n=Math.min(P.s.length-1,F(u*P.s.length));q.a[i]=m?P.s[n]:stp([P.g[1],P.g[0],P.g[2]],q.Z.u[i]);q.s[i]=q.S.dot;q.b[i]=m?(u>.8?P.s[0]:P.s.at(-1)):P.g[q.Z.u[i]<.34?2:1];if(h>.1&&m){q.s[i]=q.S.tri;q.b[i]=P.s[(n+1)%P.s.length];q.p[i]=T(clamp(.5+h))}});if(lab)L7(q).forEach(p=>around(q,p,2,i=>q.s[i]=0))};
const logo=q=>{const M=scale(q.c,q.r);all(q,i=>{if(M[i]){q.a[i]=q.K.extra[0];q.s[i]=0}})};
const A5=[
['All together on blush','Dots at rest, triangles in motion, labels as missing dots.','Blush',q=>all3(q)],
['All together on lilac','The same three rules in the SS.3 colours.','Lilac warm',q=>all3(q)],
['All together on petrol','The same on a deep ground.','Petrol',q=>all3(q)],
['With the logo','On stone, with the pixel logo in front.','Stone',q=>{all3(q,0);logo(q)},{bare:1,more:['#16245c']}],
['Robot with the logo','On rose, with the robot behind.','Rose',q=>{all3(q,0);logo(q)},{bare:1,more:['#161f54'],...R}]];
const GROUPS=[['a','SS.3, quieter labels','Same picture every time. Only the label changes.'],['b','SS.3, with motion tracking','Heat, trails and copies from the earlier rounds, in the SS.3 style.'],['c','From 246','Solid colour at rest, triangles where it moves.'],['d','New colour worlds','From 181. Just as loud, but on dusty and deep grounds instead of bright flat ones.'],['e','All together','New colours, triangles for movement and quiet labels at once.']];
const C50=[...A1.map(a=>['a',...a]),...A2.map(a=>['b',...a])].map(([k,n,why,f,o])=>({k,n,why,f,pal:'Lilac warm',rows:58,more:MORE,...o})).concat([['c',A3,{rows:48}],['d',A4,{rows:56}],['e',A5,{rows:54}]].flatMap(([k,A,d])=>A.map(([n,why,p,f,o])=>({k,n,why,f,pal:p,...d,...o}))));
const N={a:'Q',b:'V',c:'Y',d:'Z',e:'X'},c={};C50.forEach(L=>{c[L.k]=(c[L.k]||0)+1;L.no=N[L.k]+c[L.k];L.flip=1;L.calm=1;const p=FPAL[L.pal];L.g=p.g;L.hl=p.fg;if(p.fg==='#ffffff')L.hue=1});
return{GROUPS,C50}})();
