'use strict';
/* Multicolour, kept simple: a flat ground, a picture in soft steps of six or seven colours, and one data element on top */
const{GROUPS,C50}=(()=>{
const{E,all,at,disc,T}=Kit,{rk,soft,far,wire,box,frame,k,fill,nodes,near4,links,tri,lab}=Simple;
const GROUPS=[
 ['label','Colour with one label','A clean multicolour picture and a single kind of label. No words in any of them.'],
 ['point','Colour in loose points','From W05, in full colour.'],
 ['web','Colour, joined up','From W01, in full colour.'],
 ['dot','Colour with dots','Round dots on the coloured pixels, or instead of them.'],
 ['size','Colour at every pixel size','The same colours from huge blocks to fine grain.']];
const co=(s,u)=>s[clamp(u*(s.length>5?s.length-.7:s.length)|0,0,s.length-1)],S=(q,P=q.K.P[0])=>P.s,G=q=>q.K.P[0].g,ink=q=>q.K.extra[0],pale=q=>S(q)[S(q).length-1];
/* the picture: flat ground, soft steps of colour */
const paint=(q,R=1,P=q.K.P[0])=>{const A=soft(q,R);all(q,i=>q.a[i]=A.m[i]?co(P.s,A.u[i]):P.g[0]);return A};
const other=(q,A,i)=>{const P=q.K.P[1];q.a[i]=A.m[i]?co(P.s,A.u[i]):P.g[0]};
/* a bright colour for the nth label, never the darkest or the lightest */
const lc=(q,n)=>{const s=S(q);return s[1+n%(s.length-2)]};
const pick=f=>q=>{const A=paint(q);f(q,A)},labels=(f,z=1)=>pick((q,A)=>lab(q,z,(l,w,h)=>f(q,l,w,h,A)));
const pt=how=>q=>{const A=soft(q);fill(q);const H=how(q,A);all(q,(i,x,y)=>{const v=H(i,x,y,A.u[i],A.m[i]);if(v&&rk(x,y)<v[0])q.a[i]=v[1]})};
const dt=how=>q=>{const A=soft(q);fill(q);const H=how(q,A);all(q,(i,x,y)=>{const v=H(i,x,y,A.u[i],A.m[i]);if(!v)return;if(v[2]!==undefined)q.a[i]=v[2];q.dc[i]=v[0];q.dz[i]=clamp(v[1])*255})};
const LOOKS={
label:[
{n:'Blank tags',pal:'Fiesta',why:'A frame and a solid tab where the name would go.',f:labels((q,l,w,h)=>{const c=ink(q);frame(q,l.x-w,l.y-h,w*2,h*2,c);box(q,l.x-w,l.y-h-3,w,3,i=>q.a[i]=c)})},
{n:'Another world inside',pal:['Ultra party','Sorbet'],why:'No outline at all. The label is simply a square of different colours.',f:labels((q,l,w,h,A)=>box(q,l.x-w,l.y-h,w*2,h*2,i=>other(q,A,i)))},
{n:'Another world, round',pal:['Carnival','Festival'],why:'The same idea as circles.',f:labels((q,l,w,h,A)=>disc(q,l.x,l.y,w*1.1,i=>other(q,A,i)))},
{n:'Another world, triangle',pal:['Sweets','Circus'],why:'And as your triangle.',f:labels((q,l,w,h,A)=>{const s=w*2.2|0;box(q,l.x-s*.6,l.y-s*.4,s,s,(i,a,b)=>{if(a>=b)other(q,A,i)})})},
{n:'Swatch tags',pal:'Bauhaus',why:'Three small squares sit above each frame, in the colours found inside it.',f:labels((q,l,w,h)=>{const c=ink(q);frame(q,l.x-w,l.y-h,w*2,h*2,c);for(let n=0;n<3;n++)box(q,l.x-w+n*4,l.y-h-4,3,3,i=>q.a[i]=lc(q,l.j+n))})},
{n:'Thick frames',pal:'Jelly',why:'Heavy pale frames, two pixels wide.',f:labels((q,l,w,h)=>frame(q,l.x-w,l.y-w,w*2,w*2,pale(q),2))},
{n:'A colour each',pal:'Playroom',why:'Every label has a colour of its own, with a tab to match.',f:labels((q,l,w,h)=>{const c=lc(q,l.j);frame(q,l.x-w,l.y-h,w*2,h*2,c,2);box(q,l.x-w,l.y-h-4,w,4,i=>q.a[i]=c)})},
{n:'Solid blocks',pal:'Candy shop',why:'Flat blocks of colour cover the points completely.',f:labels((q,l,w,h)=>box(q,l.x-h,l.y-h,h*2,h*2,i=>q.a[i]=lc(q,l.j)),.7)},
{n:'Four corners',pal:'Tropic',why:'Four small squares mark each box and nothing joins them.',f:labels((q,l,w,h)=>{for(const[a,b]of[[-w,-h],[w-3,-h],[-w,h-3],[w-3,h-3]])box(q,l.x+a,l.y+b,3,3,i=>q.a[i]=ink(q))})},
{n:'Sure bars',pal:'Night market',why:'A short bar on each thing, filled as far as the machine is sure.',f:labels((q,l,w,h)=>{const v=.45+.5*(.5+.5*Math.sin(q.t*.9+l.j*1.9)),W=w*2+2;box(q,l.x-w-2,l.y-3,W+2,5,i=>q.a[i]=G(q)[0]);box(q,l.x-w-1,l.y-2,W,3,(i,a)=>q.a[i]=a<W*v?pale(q):S(q)[0])})},
{n:'Counting squares',pal:'Orchard',why:'One square for the first thing, two for the second, and so on. A number without a digit.',f:labels((q,l)=>{for(let n=0;n<=l.j;n++)box(q,l.x+n%3*5-6,l.y+(n/3|0)*5-2,4,4,i=>q.a[i]=ink(q))})},
{n:'Joined blocks',pal:'Riviera',why:'One line runs through every point, with a block at each stop.',f:pick(q=>{const L=far(q),c=ink(q);L.forEach((l,n)=>{if(n)wire(q,[L[n-1].x,L[n-1].y],[l.x,l.y],i=>{q.a[i]=c;if(i+1<q.n)q.a[i+1]=c})});L.forEach(l=>{box(q,l.x-4,l.y-4,9,9,i=>q.a[i]=c);box(q,l.x-2,l.y-2,5,5,i=>q.a[i]=lc(q,l.j))})})},
{n:'Colour only where labelled',pal:'Lemonade',why:'Everything is two quiet tones until it gets a label. Then it is in full colour.',f(q){const A=soft(q),g=G(q);all(q,i=>q.a[i]=A.m[i]?g[A.u[i]<.5?1:2]:g[0]);lab(q,1.15,(l,w,h)=>box(q,l.x-w,l.y-h,w*2,h*2,i=>q.a[i]=A.m[i]?co(S(q),A.u[i]):pale(q)))}},
{n:'Patches as labels',pal:'Parrot',why:'The labels are the shapes themselves. Each part of the subject is one flat colour.',f(q){const A=Calm.patches(q.Z,17),M=soft(q),s=S(q);fill(q);all(q,i=>{if(M.m[i])q.a[i]=s[((A.seeds[A.id[i]].k%s.length)+s.length)%s.length]})}}],
point:[
{n:'Lit by colour',pal:'Harbour',why:'W05 cleaned up. Points are evenly spread, and their colour follows the light.',f:pt(q=>(i,x,y,u,m)=>m&&[.22+u*.66,co(S(q),u)])},
{n:'On hot pink',pal:'Jelly',why:'The same thing on a bright ground.',f:pt(q=>(i,x,y,u,m)=>m&&[.3+Math.abs(u-.4)*.95,co(S(q),u)])},
{n:'Solid middle, loose edge',pal:'Festival',why:'Full colour in the middle that breaks into points at the edges. Certain, then less certain.',f:pt((q,A)=>(i,x,y,u,m)=>{const d=m?q.X.in[i]:-q.X.out[i];return d>-5&&[clamp(.42+d*.14),co(S(q),m?u:.35+rk(y,x)*.6)]})},
{n:'Coloured crowds',pal:'Bauhaus',why:'Each part of the subject is a crowd of points in its own colour.',f:pt(q=>{const A=Calm.patches(q.Z,15),s=S(q);return(i,x,y,u,m)=>m&&[.88-u*.38,s[((A.seeds[A.id[i]].k%(s.length-1))+s.length-1)%(s.length-1)]]})},
{n:'Big points',pal:'Carnival',rows:36,why:'Fewer, larger points.',f:pt(q=>(i,x,y,u,m)=>m&&[.74,co(S(q),u)])},
{n:'Fine points',pal:'Dusk',rows:84,why:'Smaller and denser, closer to grain.',f:pt(q=>(i,x,y,u,m)=>m&&[.25+u*.65,co(S(q),u)])},
{n:'Confetti',pal:'Lemonade',why:'The light decides how many points there are, and every point is a random colour.',f:pt(q=>(i,x,y,u,m)=>m&&[.88-u*.62,S(q)[hash(x,y,4)*(S(q).length-1)|0]])},
{n:'Strokes',pal:'Miami',why:'Points stretched into short upright strokes.',f(q){const A=soft(q);fill(q);all(q,(i,x,y)=>{const o=((y+x*2)%5+5)%5,j=at(q,x,y-o+2);if(A.m[j]&&o<4&&rk(x,(y-o)/5|0)<.82)q.a[i]=co(S(q),A.u[j])})}},
{n:'Dashes',pal:'Plum',why:'The same strokes lying down.',f(q){const A=soft(q);fill(q);all(q,(i,x,y)=>{const o=((x+y*2)%5+5)%5,j=at(q,x-o+2,y);if(A.m[j]&&o<4&&rk((x-o)/5|0,y)<.78)q.a[i]=co(S(q),A.u[j])})}},
{n:'Points, solid where labelled',pal:'Ultra party',why:'Loose colour everywhere. Inside a label the points close up into a solid picture.',f(q){pt(q=>(i,x,y,u,m)=>m&&[.2+u*.35,co(S(q),u)])(q);const A=soft(q);lab(q,1.15,(l,w,h)=>box(q,l.x-w,l.y-h,w*2,h*2,i=>q.a[i]=A.m[i]?co(S(q),A.u[i]):G(q)[1]))}},
{n:'Points over colour',pal:'Sweets',why:'A flat multicolour picture with a light scatter of one dark colour in the shadows.',f(q){const A=paint(q);all(q,(i,x,y)=>{if(A.m[i]&&rk(x,y)<.4-A.u[i]*.5)q.a[i]=ink(q)})}},
{n:'Drifting',pal:'Kelp',why:'The points slide slowly through the picture and pick up whatever colour is there.',f(q){const o=Math.floor(q.t*5),A=soft(q);fill(q);all(q,(i,x,y)=>{if(A.m[i]&&rk(x-o,y+(o>>1))<.24+A.u[i]*.6)q.a[i]=co(S(q),A.u[i])})}}],
web:[
{n:'Coloured nodes',pal:'Harbour',why:'W01 tidied up: quiet lines, and square nodes in full colour.',f:web(6,(q,A)=>q.K.P[0].s[0],3)},
{n:'Coloured nodes on yellow',pal:'Lemonade',why:'The same on a bright ground with dark lines.',f:web(6,q=>ink(q),4)},
{n:'Coloured lines',pal:'Dusk',why:'The lines take the colour and there are no nodes at all.',f(q){const A=nodes(q,6);fill(q);links(A,(a,b,o)=>wire(q,a,b,i=>q.a[i]=co(S(q),A.u[o])))}},
{n:'Facets',pal:'Bauhaus',why:'The web filled in with flat colour. It ties in with your triangle.',f(q){fill(q);tri(q,9,(i,u)=>q.a[i]=co(S(q),u))}},
{n:'Small facets',pal:'Jelly',why:'The same with smaller triangles, so the picture is easier to read.',f(q){fill(q);tri(q,6,(i,u)=>q.a[i]=co(S(q),u))}},
{n:'Facets with gaps',pal:'Parrot',why:'A thin line of the ground colour between every triangle.',f(q){fill(q);tri(q,9,(i,u,e)=>{if(!e)q.a[i]=co(S(q),u)})}},
{n:'Web over colour',pal:'Riviera',why:'The full multicolour picture with one dark web laid on it.',f(q){paint(q);const A=nodes(q,8),c=ink(q);links(A,(a,b)=>wire(q,a,b,i=>q.a[i]=c),[[1,0],[0,1]]);A.p.forEach((p,o)=>A.on[o]&&box(q,p[0]-1,p[1]-1,3,3,i=>q.a[i]=c))}},
{n:'Right angles',pal:'Festival',why:'Links only go across and down, and take their colour from the light.',f(q){const A=nodes(q,6);fill(q);links(A,(a,b,o)=>{const c=[b[0],a[1]],v=co(S(q),A.u[o]);wire(q,a,c,i=>q.a[i]=v);wire(q,c,b,i=>q.a[i]=v)},[[1,0],[0,1]]);A.p.forEach((p,o)=>A.on[o]&&box(q,p[0]-1,p[1]-1,3,3,i=>q.a[i]=co(S(q),A.u[o])))}},
{n:'Nodes that touch',pal:'Candy shop',why:'No lines. The nodes grow until they nearly meet.',f(q){const A=nodes(q,5);fill(q);A.p.forEach((p,o)=>A.on[o]&&box(q,p[0]-2,p[1]-2,4,4,i=>q.a[i]=co(S(q),A.u[o])))}},
{n:'Points, some joined',pal:'Night market',why:'Loose coloured points, with a pale web linking a few of them.',f(q){pt(q=>(i,x,y,u,m)=>m&&[.2+u*.42,co(S(q),u)])(q);const A=nodes(q,12),c=pale(q);links(A,(a,b)=>wire(q,a,b,i=>q.a[i]=c),[[1,0],[0,1]]);A.p.forEach((p,o)=>A.on[o]&&box(q,p[0]-1,p[1]-1,3,3,i=>q.a[i]=c))}}],
dot:[
{n:'Pale dot on every pixel',pal:'Circus',why:'Flat colour, with the same small pale dot in every pixel.',f:dt(q=>(i,x,y,u,m)=>m&&[u>.8?S(q)[0]:pale(q),.36,co(S(q),u)])},
{n:'Next colour along',pal:'Gala',why:'The dot is always the next colour in the palette, so every pixel is a pair.',f:dt(q=>(i,x,y,u,m)=>m&&[S(q)[(S(q).indexOf(co(S(q),u))+1)%S(q).length],.58,co(S(q),u)])},
{n:'Dots that grow',pal:'Tropic',why:'Dark dots over colour, larger in the shadows.',f:dt(q=>(i,x,y,u,m)=>m&&[ink(q),.8-u*.72,co(S(q),u)])},
{n:'Only dots',pal:'Playroom',why:'No squares left. The whole picture is coloured dots on one flat ground.',f:dt(q=>(i,x,y,u,m)=>m&&[co(S(q),u),.9])},
{n:'Big dots',pal:'Sorbet',rows:28,why:'The same with very large dots.',f:dt(q=>(i,x,y,u,m)=>m&&[co(S(q),u),.92])},
{n:'Loose dots',pal:'Plum',why:'W05 with round points.',f:dt(q=>(i,x,y,u,m)=>m&&rk(x,y)<.3+u*.6&&[co(S(q),u),.88])},
{n:'Squares and dots',pal:'Meadow',why:'Dark areas are solid squares and light areas are dots, all in colour.',f:dt(q=>(i,x,y,u,m)=>m&&(u<.45?[0,0,co(S(q),u)]:[co(S(q),u),.86]))},
{n:'Dots, squares where labelled',pal:'Miami',why:'Everything is dots until it is labelled, then it becomes solid pixels.',f(q){const L=far(q);dt((q)=>(i,x,y,u,m)=>m&&(L.some(l=>Math.abs(x-l.x)<8&&Math.abs(y-l.y)<7)?[0,0,co(S(q),u)]:[co(S(q),u),.74]))(q)}},
{n:'Rings of colour',pal:'Arcade',rows:38,why:'Open circles in every colour.',f(q){q.dots[3]=.17;dt(q=>(i,x,y,u,m)=>m&&[co(S(q),u),.95])(q)}},
{n:'Pinned at the corners',pal:'Parrot',why:'Full colour squares, with dots where four pixels meet.',f(q){q.dots[1]=q.dots[2]=.5;dt(q=>(i,x,y,u,m)=>m&&[ink(q),.42,co(S(q),u)])(q)}}],
size:[
{n:'Huge',pal:'Festival',rows:15,why:'Fifteen pixels tall. Nearly abstract.',f:q=>paint(q,0)},
{n:'Very large',pal:'Bauhaus',rows:22,why:'Twenty two pixels tall, and it starts to look like a poster.',f:q=>paint(q,0)},
{n:'Large',pal:'Sweets',rows:32,why:'Clear blocks, easy to recognise.',f:q=>paint(q,0)},
{n:'Medium',pal:'Riviera',rows:48,why:'The middle of the range.',f:q=>paint(q,1)},
{n:'Fine',pal:'Orchard',rows:92,why:'Small pixels and smooth areas of colour, close to a screen print.',f:q=>paint(q,3)},
{n:'Spaced out',pal:'Ultra party',rows:78,why:'A gap round every block, so the ground always shows.',f(q){const A=soft(q);all(q,(i,x,y)=>{const j=at(q,(x/3|0)*3+1,(y/3|0)*3+1);q.a[i]=x%3<2&&y%3<2&&A.m[j]?co(S(q),A.u[j]):G(q)[0]})}},
{n:'Growing blocks',pal:'Miami',rows:80,why:'Each block grows with the light and changes colour as it does.',f(q){const A=soft(q);all(q,(i,x,y)=>{const N=5,j=at(q,(x/N|0)*N+2,(y/N|0)*N+2),z=2+Math.round(A.u[j]*2.6);q.a[i]=A.m[j]&&x%N<z&&y%N<z?co(S(q),A.u[j]):G(q)[0]})}},
{n:'Sharper where labelled',pal:'Carnival',rows:72,why:'Huge pixels everywhere, and small ones wherever there is a label. Attention becomes resolution.',f(q){const A=soft(q,1),N=6,L=far(q);all(q,(i,x,y)=>{const f=L.some(l=>Math.abs(x-l.x)<13&&Math.abs(y-l.y)<11),j=f?i:at(q,(x/N|0)*N+3,(y/N|0)*N+3);q.a[i]=A.m[j]?co(S(q),A.u[j]):f?G(q)[2]:G(q)[0]})}},
{n:'Coming into focus',pal:'Parrot',rows:72,why:'The whole picture steps from huge pixels to small ones and back.',f(q){const A=soft(q,1),n=[12,8,6,4,3,2,1,1,1,1,2,3,4,6,8,12][Math.floor(q.t*2.6)%16];all(q,(i,x,y)=>{const j=n===1?i:at(q,(x/n|0)*n+(n>>1),(y/n|0)*n+(n>>1));q.a[i]=A.m[j]?co(S(q),A.u[j]):G(q)[0]})}},
{n:'Wide pixels',pal:'Playroom',why:'Four across, one down. Like a woven strip.',f(q){const A=soft(q);all(q,(i,x,y)=>{const j=at(q,(x>>2)*4+2,y);q.a[i]=A.m[j]?co(S(q),A.u[j]):G(q)[0]})}},
{n:'Tall pixels',pal:'Lemonade',why:'One across, five down.',f(q){const A=soft(q);all(q,(i,x,y)=>{const j=at(q,x,(y/5|0)*5+2);q.a[i]=A.m[j]?co(S(q),A.u[j]):G(q)[0]})}},
{n:'Columns of different sizes',pal:'Sorbet',rows:72,why:'Fine on the left, huge on the right.',f(q){const A=soft(q);all(q,(i,x,y)=>{const n=[1,2,3,6,9,12][Math.min(5,x/q.c*6|0)],j=n===1?i:at(q,(x/n|0)*n+(n>>1),(y/n|0)*n+(n>>1));q.a[i]=A.m[j]?co(S(q),A.u[j]):G(q)[0]})}}]};
function web(N,line,z){return q=>{const A=nodes(q,N),c=line(q,A),h=z>>1;fill(q);links(A,(a,b)=>wire(q,a,b,i=>q.a[i]=c),[[1,0],[0,1],[1,1]]);A.p.forEach((p,o)=>A.on[o]&&box(q,p[0]-h,p[1]-h,z,z,i=>q.a[i]=co(S(q).slice(1),A.u[o])))}}
const C50=[],N={point:'P',web:'W',label:'L',size:'Z',dot:'D'};
for(const g in LOOKS)LOOKS[g].forEach((L,i)=>{L.k=g;L.no='M'+N[g]+String(i+1).padStart(2,'0');const p=FPAL[[].concat(L.pal)[0]];L.g=p.g;L.hl=p.hl||p.fg;L.more=[p.fg];L.calm=1;if(g==='dot'){L.dots=1;L.rows??=46}if(g==='point'&&!/over colour/.test(L.n)||g==='web'&&!/acets|over colour/.test(L.n)||/Only dots|Big dots|Loose dots|Rings/.test(L.n))L.clear=1;else L.flip=1;C50.push(L)});
return{GROUPS,C50}})();
