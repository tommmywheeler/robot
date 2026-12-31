'use strict';
/* Twenty five directions, ten experiments in each. All of them: full colour, a flat ground, no words apart from the headline */
const{GROUPS,C50}=(()=>{
const{E,all,at,seg,disc,T,fx,inks,near,pts}=Kit,{rk,soft,far,wire,box,frame,fill,nodes,links,tri,lab}=Simple;
const GROUPS=[],C50=[],R={src:'robot2'},add=(k,name,why,list)=>{GROUPS.push([k,name,why]);list.forEach(([n,w,f,o={}])=>C50.push({k,n,why:w,f,...o}))};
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
/* ================= 1 */
add('p1','Patchwork, flat','The picture as flat pieces of colour that hold still.',[
['Medium pieces','One colour each, plain ground.',pat(12,cyc)],
['Large pieces','Twice the size, half the detail.',pat(20,cyc)],
['Small pieces','Closer to a mosaic.',pat(7,cyc)],
['Ground in pieces too','The ground is cut up in three close shades.',pat(13,cyc,floor3)],
['Everything in colour','No plain ground at all.',pat(16,cyc,(q,s)=>sc(q,s.k+3))],
['Dark to light','Each piece takes its colour from the light, so the form comes back.',pat(9,lit)],
['Two sets of colour','One palette for the subject and another for the ground.',pat(13,cyc,(q,s)=>G(q,1)[s.k%3]),{two:1}],
['One loud piece in four','Mostly quiet shades, with a bright one here and there.',pat(10,(q,s)=>s.k%4===1?mc(q,s.k/4+s.k):q.K.extra[clamp(s.l*4|0,0,3)])],
['Colours take turns','Now and then one piece changes colour from its middle outwards.',pat(13,(q,s,i,x,y,A)=>{const b=q.t*.25+hash(A.id[i],1),n=Math.floor(b);return sc(q,(s.k+n-(Math.hypot(x-s.x,y-s.y)>E((b-n)*4)*18?1:0))*2)})],
['Robot in pieces','The robot, medium pieces.',pat(11,cyc),R]]);
/* ================= 2 */
const st=(size,m,f)=>q=>{const A=Calm.patches(q.Z,size);all(q,(i,x,y)=>{const s=A.seeds[A.id[i]];if(!s.w){q.a[i]=G(q)[0];return}q.a[i]=sc(q,s.k);mark(q,i,sc(q,s.k+3),...m(s.k,i,x,y,s,q))})};
add('p2','Patchwork with texture','The same pieces, each with a simple pattern inside.',[
['Stripes','Thin stripes, turning from piece to piece.',st(13,k=>['grain',k%4])],
['Checks','A tiny check in every piece.',st(13,()=>['check'])],
['Dots','A square dot in every pixel, in a second colour.',st(12,()=>['dot'])],
['Half plain, half striped','Every other piece stays flat, which calms it down.',st(14,k=>k%2?['grain',k%4]:['none'])],
['Triangles','Your triangle in each pixel. Each piece faces its own way.',st(13,k=>['tri',T(1,k)]),{rows:46}],
['Small triangles','The same, with the triangle sitting inside the pixel.',st(13,k=>['mid',T(.6,k)]),{rows:44}],
['Fading','Each piece mixes from one colour into another, top to bottom.',st(16,(k,i,x,y,s)=>['dither',clamp(8+(y-s.y)*.9,0,16)])],
['Rings','A small open square in every pixel.',st(12,()=>['ring']),{rows:46}],
['A stitch each','Five different patterns, one per piece.',st(13,k=>[['none'],['grain',0],['dot'],['grain',2],['check']][k%5])],
['Robot, striped','The robot in striped pieces.',st(12,k=>['grain',k%4]),R]]);
/* ================= 3 */
add('p3','Patchwork with lines','What happens between the pieces.',[
['Thin dark line','Like leaded glass.',q=>{const A=Calm.patches(q.Z,13),M=soft(q);all(q,i=>{const s=A.seeds[A.id[i]];q.a[i]=s.w?sc(q,s.k):G(q)[0];mark(q,i,ink(q),'line')})}],
['Thick pale line','A pale line one whole pixel wide.',q=>{const A=Calm.patches(q.Z,14);all(q,(i,x,y)=>{const s=A.seeds[A.id[i]];q.a[i]=s.w?(edge(q,A,i,x,y)?pale(q):mc(q,s.k)):G(q)[0]})}],
['Gaps','The ground shows between the pieces.',q=>{const A=Calm.patches(q.Z,12);all(q,(i,x,y)=>{const s=A.seeds[A.id[i]];q.a[i]=s.w&&!edge(q,A,i,x,y)?sc(q,s.k):G(q)[0]})}],
['Small shadow','Every piece drops a dark edge to the right, like cut paper.',q=>{const A=Calm.patches(q.Z,14);all(q,(i,x,y)=>{const s=A.seeds[A.id[i]],j=at(q,x-1,y-1),t=A.seeds[A.id[j]];q.a[i]=s.w?(A.id[j]!==A.id[i]&&t.w?dark(q):mc(q,s.k)):t.w?dark(q):G(q)[0]})}],
['Only the lines','No fills. Each outline has its own colour.',q=>{const A=Calm.patches(q.Z,13);all(q,(i,x,y)=>{const s=A.seeds[A.id[i]];q.a[i]=s.w&&(edge(q,A,i,x,y)||edge(q,A,i,x,y,-1,-1))?mc(q,s.k):G(q)[0]})}],
['Fill slips off the line','The colour is printed a little to one side of its outline.',q=>{const A=Calm.patches(q.Z,14);all(q,(i,x,y)=>{const j=at(q,x-3,y-2),t=A.seeds[A.id[j]];q.a[i]=t.w?sc(q,t.k):G(q)[0];if(A.seeds[A.id[i]].w&&edge(q,A,i,x,y))q.a[i]=ink(q)})}],
['Inner line','Each piece has a second colour running round just inside its edge.',q=>{const A=Calm.patches(q.Z,16);all(q,(i,x,y)=>{const s=A.seeds[A.id[i]],e=[[2,0],[-2,0],[0,2],[0,-2]].some(([a,b])=>A.id[at(q,x+a,y+b)]!==A.id[i]);q.a[i]=s.w?sc(q,e?s.k:s.k+2):G(q)[0]})}],
['Lines everywhere','The ground is mapped out in lines too.',q=>{const A=Calm.patches(q.Z,15);all(q,(i,x,y)=>{const s=A.seeds[A.id[i]];q.a[i]=s.w?sc(q,s.k):G(q)[0];mark(q,i,s.w?ink(q):G(q)[1],'line');if(!s.w&&edge(q,A,i,x,y))q.a[i]=G(q)[1]})}],
['Dark ground, bright gaps','Pieces in shades of one colour, with a bright line between.',q=>{const A=Calm.patches(q.Z,13);all(q,(i,x,y)=>{const s=A.seeds[A.id[i]];q.a[i]=s.w?(edge(q,A,i,x,y)?mc(q,3):q.K.extra[s.k%4]):G(q)[0]})}],
['Robot, leaded','The robot with thin dark lines.',q=>{const A=Calm.patches(q.Z,11);all(q,i=>{const s=A.seeds[A.id[i]];q.a[i]=s.w?sc(q,s.k):G(q)[0];mark(q,i,ink(q),'line')})},R]]);
/* ================= 4 */
const heat=(o={})=>q=>{const C=o.c?o.c(q):hot(q),H=o.f?fx(q,o.f).a:o.quick?q.G.heat:q.Z.long,A=soft(q),n=C.length;all(q,i=>{const h=H[i],lo=.08;q.a[i]=o.under?o.under(q,A,i):A.m[i]?G(q)[A.u[i]<.5?1:2]:G(q)[0];if(h<lo)return;const v=clamp((h-lo)/.8,0,.999)*n,k=v|0;if(o.m){q.b[i]=C[k];q.s[i]=q.S[o.m];q.a[i]=k?C[k-1]:q.a[i];const f=v%1;q.p[i]=o.m==='dither'?2+f*14:o.m==='tri'?T(.3+f*.7):40+f*215}else q.a[i]=C[k]})};
add('h1','Heat trails','From F19. Only what moves gets colour, and it cools through the palette.',[
['The F19 recipe','Quick and grainy.',heat({quick:1,m:'dither'})],
['Slower','The trail lasts longer, in flat steps.',heat()],
['Longest','It keeps cooling for a couple of seconds and spreads a little.',heat({f:'soak'})],
['Shrinking squares','Each colour gives way to a smaller square of the next.',heat({m:'steps'}),{rows:50}],
['Shrinking triangles','And the same in triangles.',heat({m:'tri'}),{rows:46}],
['Draining','Colour drains out of each pixel from the top.',heat({m:'levels'}),{rows:50}],
['White hot','Palette in reverse: palest where it moves least.',heat({c:q=>hot(q).reverse()})],
['Over the picture','The quiet picture stays visible underneath.',heat({under:hush})],
['Two colours','One warm, one pale, nothing else.',heat({c:q=>[mc(q,1),mc(q,1),pale(q)],m:'dither'})],
['Robot heat','The robot at work.',heat({m:'dither'}),R]]);
/* ================= 5 */
const soakb=(f)=>q=>{const H=fx(q,'soak').a,A=soft(q);all(q,(i,x,y)=>{const h=H[i];q.a[i]=h>.045?f(q,h,i,x,y,A):hush(q,A,i)})},lev=h=>Math.log(h/.045)*2.1;
add('h2','Heat that spreads','Movement soaks outwards like ink in wet paper.',[
['Clean bands','Flat bands from cool to warm.',soakb((q,h)=>by(h,hot(q),.045,.6))],
['Travelling bands','The bands keep moving out from the middle.',soakb((q,h)=>sc(q,lev(h)-q.t*.9+60))],
['Two colours, taking turns','Only two colours, one after the other.',soakb((q,h)=>(Math.floor(lev(h)*1.3-q.t*.8+60)%2?mc(q,1):mc(q,3)))],
['Bands with lines','A thin dark line round every level.',q=>{soakb((q,h)=>by(h,hot(q),.045,.6))(q);for(let i=0;i<q.n;i++)mark(q,i,ink(q),'line')}],
['Subject in front','Bands behind, and a plain two tone subject on top.',q=>{const H=fx(q,'soak').a,A=soft(q);all(q,i=>q.a[i]=A.m[i]?two(q,A,i):H[i]>.045?sc(q,1+lev(H[i])-q.t*.5+70):G(q)[0])}],
['Grainy bands','One band melts into the next.',q=>{const H=fx(q,'soak').a,A=soft(q),C=hot(q);all(q,i=>{const h=H[i];if(h<=.045){q.a[i]=hush(q,A,i);return}const v=clamp((h-.045)/.55,0,.999)*C.length,k=v|0;q.a[i]=k?C[k-1]:G(q)[0];mark(q,i,C[k],'dither',(v%1)*16)})}],
['Only the edges','Just the line round each level.',q=>{const H=fx(q,'soak').a,A=soft(q),l=i=>H[i]>.045?1+Math.floor(lev(H[i])):0;all(q,(i,x,y)=>{const a=l(i),e=(x<q.c-1&&l(i+1)!==a)||(y<q.r-1&&l(i+q.c)!==a);q.a[i]=e?mc(q,a):hush(q,A,i)})}],
['Dripping','The trail runs down the picture.',q=>{const H=fx(q,'drip').a,A=soft(q);all(q,i=>q.a[i]=H[i]>.1?by(H[i],hot(q),.1,.8):hush(q,A,i))}],
['Blown sideways','The trail is carried off to the right.',q=>{const H=fx(q,'wind').a,A=soft(q);all(q,i=>q.a[i]=H[i]>.1?by(H[i],hot(q),.1,.8):hush(q,A,i))}],
['Robot, spreading','The robot’s movement spreading through the room.',soakb((q,h)=>by(h,hot(q),.045,.6)),R]]);
/* ================= 6 */
const rev=(on,o={})=>q=>{const A=soft(q);all(q,(i,x,y)=>{const v=on(q,i,x,y,A);q.a[i]=v?pic(q,A,i,v===2?1:0):o.base?o.base(q,A,i):hush(q,A,i)})};
add('h3','Colour where it moves','The picture is quiet until something happens.',[
['Colour on movement','Full colour appears where it moves, and fades back.',rev((q,i,x,y)=>q.Z.long[i]>.1+rk(x,y)*.18)],
['Second palette','The whole picture changes palette where it moves.',rev((q,i,x,y)=>q.Z.long[i]>.1+rk(x,y)*.15?2:1),{two:1}],
['In blocks','Switches on in blocks of five.',rev((q,i,x,y)=>q.Z.long[at(q,(x/5|0)*5+2,(y/5|0)*5+2)]>.13)],
['In pieces','Whole patches light up together.',q=>{const A=Calm.patches(q.Z,11),M=soft(q),H=new Float32Array(A.seeds.length),N=H.slice();for(let i=0;i<q.n;i++){H[A.id[i]]+=q.Z.long[i];N[A.id[i]]++}all(q,i=>q.a[i]=H[A.id[i]]/(N[A.id[i]]||1)>.1?pic(q,M,i):hush(q,M,i))}],
['In rows','Every other row lights up first.',rev((q,i,x,y)=>q.Z.long[i]>(y%2?.08:.3))],
['The other way round','Full colour where it is still, quiet where it moves.',rev((q,i,x,y)=>q.Z.long[i]<.12+rk(x,y)*.15)],
['Spreading out','The colour soaks out from the movement before it fades.',rev((q,i,x,y)=>fx(q,'soak').a[i]>.06+rk(x,y)*.05)],
['Edge of white','A pale line marks where the change is happening.',q=>{const H=fx(q,'soak').a,A=soft(q);all(q,i=>q.a[i]=H[i]>.1?pic(q,A,i):H[i]>.06?pale(q):hush(q,A,i))}],
['Two palettes, no quiet','Both are loud. Movement decides which one you see.',rev((q,i)=>fx(q,'soak').a[i]>.09?2:1),{two:1}],
['Robot, on movement','Colour only where the robot is working.',rev((q,i,x,y)=>q.Z.long[i]>.1+rk(x,y)*.18),R]]);
/* ================= 7 */
const gh=(n,step,f,dx=0,dy=0)=>q=>{const A=soft(q),F=f(q);all(q,(i,x,y)=>{if(A.m[i]){q.a[i]=F.top(i,x,y,A);return}q.a[i]=G(q)[0];for(let k=1;k<=n;k++){const h=hist(q,k*step),X=x-k*dx,Y=y-k*dy;if(h&&X>=0&&Y>=0&&X<q.c&&Y<q.r&&h.m[Y*q.c+X]){q.a[i]=F.back(k,i,x,y);return}}})};
const full=q=>(i,x,y,A)=>co(S(q),A.u[i]);
add('g1','Copies in time','The last second stays on screen in different colours.',[
['Five behind','Five copies, a colour each.',gh(5,4,q=>({top:full(q),back:k=>mc(q,k)}))],
['Plain in front','The live picture is two tones, the copies are the colour.',gh(5,4,q=>({top:(i,x,y,A)=>two(q,A,i),back:k=>mc(q,k)}))],
['Stepping away','Each copy also moves up and to the right.',gh(5,3,q=>({top:full(q),back:k=>mc(q,k)}),3,-2)],
['Stepping left','The same, sliding to the left.',gh(6,2,q=>({top:full(q),back:k=>sc(q,k)}),-3,0)],
['Two copies only','One second and two seconds ago, very simple.',gh(2,10,q=>({top:(i,x,y,A)=>two(q,A,i),back:k=>mc(q,k*2)}),4,-3)],
['Striped copies','The copies are drawn in lines, so they sit back.',q=>{const A=soft(q);all(q,(i,x,y)=>{if(A.m[i]){q.a[i]=co(S(q),A.u[i]);return}q.a[i]=G(q)[0];for(let k=1;k<=4;k++){const h=hist(q,k*5);if(h&&h.m[i]){mark(q,i,mc(q,k),'grain',2);return}}})}],
['Fading to ground','Copies break up as they get older.',q=>{const A=soft(q);all(q,(i,x,y)=>{if(A.m[i]){q.a[i]=co(S(q),A.u[i]);return}q.a[i]=G(q)[0];for(let k=1;k<=6;k++){const h=hist(q,k*3);if(h&&h.m[i]&&rk(x,y)<1.05-k*.14){q.a[i]=mc(q,k);return}}})}],
['Outlines of the past','Only the edge of each copy is kept.',q=>{const A=soft(q);all(q,(i,x,y)=>{q.a[i]=A.m[i]?co(S(q),A.u[i]):G(q)[0];if(A.m[i])return;for(let k=1;k<=5;k++){const h=hist(q,k*4),X=x-k*2,Y=y+k;if(!h||X<1||Y>=q.r-1)continue;const j=Y*q.c+X;if(h.m[j]&&(!h.m[j-1]||!h.m[j+1]||!h.m[j-q.c]||!h.m[j+q.c])){q.a[i]=mc(q,k);return}}})}],
['Every colour at once','Seven copies close together.',gh(7,2,q=>({top:(i,x,y,A)=>pale(q),back:k=>sc(q,k-1)}),2,1)],
['Robot, copies','The robot and its last second.',gh(5,4,q=>({top:full(q),back:k=>mc(q,k)})),R]]);
/* ================= 8 */
const nv=(f,o={})=>q=>{const A=soft(q);bones(q,(i,x,y,b,k,a)=>{const s=60/q.r;q.a[i]=f(q,b*s,k,i,x,y,A,a)??(o.quiet?hush(q,A,i):pic(q,A,i))})};
add('n1','Nerves','From F30. Bands of colour run out from the skeleton.',[
['Clean bands','Five bands, then the picture.',nv((q,b)=>b<15?mc(q,b/3):undefined)],
['Wide bands','Two wide bands. Much calmer.',nv((q,b)=>b<14?mc(q,b/7):undefined)],
['Slowly flowing','The bands drift outwards.',nv((q,b)=>b<16?mc(q,b/2.7-q.t*.6+90):undefined)],
['A colour per link','Each link has its own colour, lighter near the middle.',nv((q,b,k)=>b<13?q.K.fam[1+k%(q.K.fam.length-2)][clamp(3-(b/3.4|0),0,3)]:undefined)],
['Quiet behind','The picture goes quiet so the bands stand out.',nv((q,b)=>b<14?mc(q,b/2.8):undefined,{quiet:1})],
['Under the skin','Bands only show on the subject.',nv((q,b,k,i,x,y,A)=>A.m[i]?sc(q,b/2.6-q.t*.4+90):G(q)[0])],
['All the way out','The bands fill the whole frame.',nv((q,b,k,i,x,y,A)=>A.m[i]?two(q,A,i):sc(q,b/5-q.t*.3+90))],
['Just a thick line','One solid line, no bands.',nv((q,b)=>b<1.2?pale(q):b<3.6?mc(q,1):undefined)],
['Broken bands','Every second band is left out.',nv((q,b)=>b<17&&(b/2.4|0)%2===0?mc(q,b/4.8):undefined,{quiet:1})],
['Robot nerves','The robot’s skeleton in bands.',nv((q,b)=>b<9?mc(q,b/2.2):undefined,{quiet:1}),R]]);
/* ================= 9 */
const ec=(f,top)=>q=>{const A=soft(q);all(q,(i,x,y)=>{const d=dist(q,i)*60/q.r;q.a[i]=A.m[i]?(top?top(q,A,i,d):co(S(q),A.u[i])):f(q,d,i,x,y)??G(q)[0]})};
add('e1','Echoes','The outline of the subject repeats outwards.',[
['Four rings','Four rings, then plain ground.',ec((q,d)=>d<13?mc(q,d/3.2):undefined)],
['Fills the frame','Rings all the way to the edges.',ec((q,d)=>sc(q,d/4-q.t*.5+90),two)],
['Close shades','Rings in three shades of the ground, so the subject stands out.',ec((q,d)=>G(q)[Math.floor(d/4-q.t*.5+90)%3])],
['One ring','A single thick band round everything.',ec((q,d)=>d<4.5?mc(q,1):undefined)],
['Two colours','Two colours taking turns.',ec((q,d)=>Math.floor(d/3.4-q.t*.6+90)%2?mc(q,2):G(q)[0],two)],
['Rings with gaps','Thin rings with ground between.',ec((q,d)=>{const z=Math.floor(d/2.2-q.t*.7+120);return d<24&&z%2===0?mc(q,z/2):undefined})],
['Inwards','The rings go into the subject instead.',ec(()=>undefined,(q,A,i,d)=>sc(q,-d/1.8+q.t*.4+60))],
['Both ways','Inwards in warm, outwards in shades.',ec((q,d)=>d<16?q.K.extra[Math.min(3,d/4|0)]:undefined,(q,A,i,d)=>mc(q,-d/2+60))],
['Dissolving','Rings that break up as they leave.',ec((q,d,i,x,y)=>rk(x,y)<1.1-d*.07?mc(q,d/3):undefined)],
['Robot echo','Rings round the robot.',ec((q,d)=>d<10?mc(q,d/2.6):undefined),R]]);
/* ================= 10 */
const wins=(f,z=1,base,d=9)=>q=>{const A=soft(q);all(q,i=>q.a[i]=base?base(q,A,i):pic(q,A,i));far(q,d).forEach(l=>f(q,l,...win(q,l,z),A))},sq=(q,l,w,h,f)=>box(q,l.x-w,l.y-h,w*2,h*2,f);
add('w1','Windows','From F29. Each tracked thing opens onto another set of colours.',[
['One other world','All the windows share a second palette.',wins((q,l,w,h,A)=>sq(q,l,w,h,i=>q.a[i]=pic(q,A,i,1))),{two:1}],
['A world each','Every window has a different palette.',wins((q,l,w,h,A)=>sq(q,l,w,h,i=>q.a[i]=pic(q,A,i,1+l.j%4))),{two:4}],
['Large','Fewer and much bigger.',wins((q,l,w,h,A)=>sq(q,l,w,h,i=>q.a[i]=pic(q,A,i,1+l.j%3)),1.7,0,18),{two:3}],
['With a pale frame','A thick pale frame round each.',wins((q,l,w,h,A)=>{sq(q,l,w,h,i=>q.a[i]=pic(q,A,i,1+l.j%3));frame(q,l.x-w,l.y-h,w*2,h*2,pale(q),1)},1.1),{two:3}],
['Quiet outside','Outside is shades of one colour, inside is everything.',wins((q,l,w,h,A)=>sq(q,l,w,h,i=>q.a[i]=pic(q,A,i,1)),1.1,hush),{two:1}],
['Closer inside','Each window shows its point twice as large.',wins((q,l,w,h,A)=>sq(q,l,w,h,(i,a,b)=>q.a[i]=pic(q,A,at(q,l.x+(a-w)/2,l.y+(b-h)/2),1+l.j%3)),1.15),{two:3}],
['Window in a window','A smaller one sits inside each.',wins((q,l,w,h,A)=>{sq(q,l,w,h,i=>q.a[i]=pic(q,A,i,1));sq(q,l,w>>1,h>>1,i=>q.a[i]=pic(q,A,i,2))},1.25),{two:2}],
['Tall strips','Each window runs from top to bottom.',wins((q,l,w,h,A)=>box(q,l.x-(w>>1),0,w,q.r,i=>q.a[i]=pic(q,A,i,1+l.j%4))),{two:4}],
['Wide strips','And from side to side.',wins((q,l,w,h,A)=>box(q,0,l.y-(h>>1),q.c,h,i=>q.a[i]=pic(q,A,i,1+l.j%4))),{two:4}],
['Robot windows','A different palette at each joint.',wins((q,l,w,h,A)=>sq(q,l,w,h,i=>q.a[i]=pic(q,A,i,1+l.j%4)),.95),{two:4,...R}]]);
/* ================= 11 */
const shp=(t,f,z=1,base)=>wins((q,l,w,h,A)=>{const r=Math.round((w+h)*.62);box(q,l.x-r,l.y-r,r*2+1,r*2+1,(i,a,b)=>{if(t(a-r,b-r,r,l))f(q,i,l,A,a-r,b-r,r)})},z,base),swap=(q,i,l,A)=>q.a[i]=pic(q,A,i,1+l.j%3);
const SH={ring:(x,y,r)=>{const d=x*x+y*y;return d<=(r-.4)**2+r*.2&&d>=r*r*.36},circle:(x,y,r)=>x*x+y*y<=(r-.4)**2+r*.2,tri:(x,y,r)=>x>=y&&x<=r*.8&&y>=-r*.8,diamond:(x,y,r)=>Math.abs(x)+Math.abs(y)<=r*1.1,cross:(x,y,r)=>Math.min(Math.abs(x),Math.abs(y))<=r*.34,steps:(x,y,r)=>Math.abs(x)<=r-Math.floor(Math.abs(y)/3)*3,half:(x,y,r)=>x*x+y*y<=r*r&&y<=0,blob:(x,y,r)=>x*x+y*y<=r*r*(.72+.24*Math.sin(Math.atan2(y,x)*4))};
add('w2','Windows as shapes','The same idea with a shape library.',[
['Circles','Round windows.',shp(SH.circle,swap),{two:3}],
['Your triangle','Triangles pointing up and to the right.',shp(SH.tri,swap,1.25),{two:3}],
['Diamonds','Squares on their corners.',shp(SH.diamond,swap,1.15),{two:3}],
['Crosses','Thick plus signs.',shp(SH.cross,swap,1.15),{two:3}],
['Rings','Round windows with a hole.',shp(SH.ring,swap,1.25),{two:3}],
['Steps','Diamonds with stepped edges, very pixel.',shp(SH.steps,swap,1.15),{two:3}],
['Half circles','Domes.',shp(SH.half,swap,1.4),{two:3}],
['Flowers','A soft four leaf shape.',shp(SH.blob,swap,1.3),{two:3}],
['One of each','Every point gets a different shape.',shp((x,y,r,l)=>[SH.circle,SH.tri,SH.diamond,SH.cross,SH.ring][l.j%5](x,y,r),swap,1.2),{two:3}],
['Robot shapes','The shape library on the robot.',shp((x,y,r,l)=>[SH.circle,SH.tri,SH.diamond,SH.cross,SH.steps][l.j%5](x,y,r),swap,.9),{two:3,...R}]]);
/* ================= 12 */
const chk=f=>q=>{const A=soft(q);all(q,(i,x,y)=>q.a[i]=f(q,A,i,x,y))};
add('c1','Checks','From F24. One picture, two or three sets of colour on a board.',[
['Large checks','Twenty pixels a side.',chk((q,A,i,x,y)=>pic(q,A,i,((x/20|0)+(y/20|0))%2)),{two:1}],
['Medium checks','Twelve pixels a side.',chk((q,A,i,x,y)=>pic(q,A,i,((x/12|0)+(y/12|0))%2)),{two:1}],
['Small checks','Five pixels, so the colours start to mix.',chk((q,A,i,x,y)=>pic(q,A,i,((x/5|0)+(y/5|0))%2)),{two:1}],
['Three palettes','Three sets of colour instead of two.',chk((q,A,i,x,y)=>pic(q,A,i,((x/15|0)+(y/15|0)*2)%3)),{two:2}],
['Only the ground','The board stays behind the subject.',chk((q,A,i,x,y)=>A.m[i]?co(S(q),A.u[i]):((x/12|0)+(y/12|0))%2?G(q)[0]:G(q,1)[0]),{two:1}],
['Only the subject','A plain ground, and a checked subject.',chk((q,A,i,x,y)=>A.m[i]?co(S(q,((x/8|0)+(y/8|0))%2),A.u[i]):G(q)[0]),{two:1}],
['Diagonal','The board turned on its corner.',chk((q,A,i,x,y)=>pic(q,A,i,(((x+y)/16|0)+Math.floor((x-y+400)/16))%2)),{two:1}],
['Bricks','Wide blocks, every row half a step along.',chk((q,A,i,x,y)=>{const Y=y/10|0;return pic(q,A,i,Math.floor((x+Y%2*11)/22)%2)}),{two:1}],
['Quiet and loud','Every other square drops to shades of one colour.',chk((q,A,i,x,y)=>((x/12|0)+(y/12|0))%2?pic(q,A,i):hush(q,A,i))],
['Robot checks','The robot on a board.',chk((q,A,i,x,y)=>pic(q,A,i,((x/12|0)+(y/12|0))%2)),{two:1,...R}]]);
/* ================= 13 */
add('c2','Stripes and shuffles','From F26. Blocks and bands that change the colours as they cross the picture.',[
['Four columns','Four wide columns, four palettes.',chk((q,A,i,x)=>pic(q,A,i,Math.min(3,x/q.c*4|0))),{two:3}],
['Three rows','Three bands from top to bottom.',chk((q,A,i,x,y)=>pic(q,A,i,Math.min(2,y/q.r*3|0))),{two:2}],
['Diagonal bands','Wide bands leaning to the right.',chk((q,A,i,x,y)=>pic(q,A,i,Math.floor((x+y)/24)%3)),{two:2}],
['Thin stripes','Two palettes in stripes three pixels wide.',chk((q,A,i,x)=>pic(q,A,i,(x/3|0)%2)),{two:1}],
['Sliding across','Bands drift slowly from right to left.',chk((q,A,i,x)=>pic(q,A,i,Math.floor((x+q.t*7)/26)%4)),{two:3}],
['Squares in squares','Frames inside frames, each a different palette.',chk((q,A,i,x,y)=>pic(q,A,i,Math.floor(Math.max(Math.abs(x-q.c/2)*.6,Math.abs(y-q.r/2))/7.6)%4)),{two:3}],
['Half and half','Split down the middle. As simple as it gets.',chk((q,A,i,x)=>pic(q,A,i,x<q.c/2?0:1)),{two:1}],
['Slow shuffle','Large blocks change palette one at a time.',chk((q,A,i,x,y)=>{const X=x/18|0,Y=y/20|0,b=q.t*.3+hash(X,Y,1),n=Math.floor(b),k=y%20<E((b-n)*4)*20?n:n-1;return pic(q,A,i,hash(X,Y,k)*4|0)}),{two:3}],
['Wide and narrow','An uneven grid, like a painted window.',chk((q,A,i,x,y)=>{const a=[14,46,60,88,999].findIndex(v=>x*107/q.c<v),b=[14,38,50,999].findIndex(v=>y*60/q.r<v);return pic(q,A,i,(a+b*3+(a*b>>1))%4)}),{two:3}],
['Robot in columns','Four palettes across the robot.',chk((q,A,i,x)=>pic(q,A,i,Math.min(3,x/q.c*4|0))),{two:3,...R}]]);
/* ================= 14 */
const ang=(q,x,y,cx=q.G.X.cx*q.c,cy=q.G.X.cy*q.r)=>Math.atan2(y-cy,x-cx)/Math.PI/2+1;
add('s1','Pinwheels and rays','From F31 and F33. Slices of colour turning slowly.',[
['Rays behind','Sixteen slices behind, full colour in front.',chk((q,A,i,x,y)=>A.m[i]?co(S(q),A.u[i]):Math.floor(ang(q,x,y)*16+q.t*.25)%2?G(q)[0]:G(q)[1])],
['Loud rays','Rays in every colour, and a plain subject.',chk((q,A,i,x,y)=>A.m[i]?two(q,A,i):mc(q,ang(q,x,y)*10+q.t*.2))],
['Rays on the subject','The ground is plain and the subject is sliced.',chk((q,A,i,x,y)=>A.m[i]?sc(q,Math.floor(ang(q,x,y)*14+q.t*.3)+(A.u[i]*3|0)):G(q)[0])],
['Three slices','Three big slices, three palettes.',chk((q,A,i,x,y)=>pic(q,A,i,Math.floor(ang(q,x,y)*3+q.t*.06)%3)),{two:2}],
['Eight slices','Eight slices, two palettes taking turns.',chk((q,A,i,x,y)=>pic(q,A,i,Math.floor(ang(q,x,y)*8+q.t*.12)%2)),{two:1}],
['From the corner','Rays start at the bottom left, the way your icon does.',chk((q,A,i,x,y)=>A.m[i]?co(S(q),A.u[i]):Math.floor(ang(q,x,y,0,q.r)*36+q.t*.2)%2?G(q)[0]:G(q)[2])],
['Swirl','The slices bend as they go out.',chk((q,A,i,x,y)=>{const d=Math.hypot(x-q.G.X.cx*q.c,y-q.G.X.cy*q.r);return A.m[i]?co(S(q),A.u[i]):G(q)[Math.floor(ang(q,x,y)*9+d*.06-q.t*.3+90)%3]})],
['A wheel at each point','Slices meet edge to edge between the points.',q=>{const A=soft(q),L=far(q,9);all(q,(i,x,y)=>{let b=1e9,l=null;for(const o of L){const d=Math.hypot(o.x-x,o.y-y);if(d<b){b=d;l=o}}const a=l?Math.floor(ang(q,x,y,l.x,l.y)*8+q.t*(l.j%2?.2:-.2)+20):0;q.a[i]=A.m[i]?sc(q,a+(A.u[i]*3|0)):G(q)[a%2]})}],
['Pinwheel tiles','A wall of small pinwheels coloured by the light.',q=>{const A=soft(q),N=12;all(q,(i,x,y)=>{const X=(x/N|0)*N+N/2,Y=(y/N|0)*N+N/2,a=Math.floor((Math.atan2(y+.5-Y,x+.5-X)/Math.PI+1)*4)+Math.floor(q.t*.4+hash(X,Y)*4);q.a[i]=A.m[i]?co(S(q),A.u[i]*.8+(a%2)*.18):G(q)[a%2?0:1]})}],
['Robot with rays','Loud rays behind a plain robot.',chk((q,A,i,x,y)=>A.m[i]?two(q,A,i):mc(q,ang(q,x,y)*10+q.t*.2)),R]]);
/* ================= 15 */
const pl=(bg,I,off,lim,light)=>[q=>{const C=q.K.extra,A=soft(q);all(q,(i,x,y)=>{let k=0;off.forEach(([a,b],j)=>{const n=at(q,x+(typeof a==='function'?a(q):a),y+(typeof b==='function'?b(q):b));if(A.m[n]&&(light?A.u[n]>lim[j]:A.u[n]<lim[j]))k|=1<<j});q.a[i]=C[5+k]})},{plate:inks(bg,I,light),bg,fgp:light?'#ffffff':'#1a1440'}];
const pr=(n,w,a,o)=>[n,w,a[0],{...a[1],...o}];
add('i1','Printing plates','From F37. A few inks, slightly out of place, mixing where they overlap.',[
pr('Pink, yellow, blue','The classic three.',pl('#fbf7ee',['#ff4f8f','#ffd92e','#3f9bff'],[[2,0],[-1,2],[-1,-1]],[.8,1.1,.5])),
pr('Orange and violet','Two inks only.',pl('#fff4e4',['#ff7a2e','#7a4dff','#ffffff'],[[2,0],[-2,1]],[1.1,.55])),
pr('On pink paper','Coloured paper changes every ink.',pl('#ffc4dc',['#ff4a3a','#ffe14a','#3f7bff'],[[3,0],[-2,1],[0,-2]],[.7,1.1,.45])),
pr('On yellow paper','Red and blue on yellow.',pl('#ffe14a',['#ff5f8f','#3fb4ff','#ffffff'],[[2,1],[-2,0]],[1.1,.5])),
pr('Big slip','The plates are badly out, on purpose.',pl('#f4f7f2',['#ff5a5a','#36c98f','#4a6bff'],[[6,0],[-6,1],[0,-4]],[.8,.95,.5])),
pr('Lining up','They slide apart and find each other again.',pl('#fbf7ee',['#ff4f8f','#ffd92e','#3f9bff'],[[q=>Math.sin(q.t*.7)*6,0],[0,q=>Math.sin(q.t*.7)*4],[q=>-Math.sin(q.t*.7)*6,0]],[.8,1.1,.5])),
pr('On mint','Coral, violet and lemon on mint.',pl('#c8f5e2',['#ff7a5a','#a07bff','#fff07a'],[[2,0],[-2,1],[1,-3]],[.65,.4,1.1])),
pr('Light on black','Red, green and blue light adding up.',pl('#0a0a14',['#ff2b5a','#2bff8a','#3a5bff'],[[3,0],[0,1],[-3,0]],[.3,.45,.38],1)),
pr('Light on violet','Pink and yellow light on purple.',pl('#2a0f8a',['#ff2f7a','#5a8a1a','#1f6ad0'],[[3,0],[-3,1],[0,-2]],[.3,.5,.4],1)),
pr('Robot, three inks','The robot as a print.',pl('#fbf7ee',['#ff4f8f','#ffd92e','#3f9bff'],[[2,0],[-1,2],[-1,-1]],[.8,1.1,.5]),R)]);
/* ================= 16 */
add('v1','Woven','From F41. The picture as cloth.',[
['Plain weave','Threads three pixels wide, over and under.',q=>{const A=soft(q);all(q,(i,x,y)=>{const X=x/3|0,Y=y/3|0,j=at(q,X*3+1,Y*3+1),v=(X+Y)%2,e=v?x%3===2:y%3===2,c=A.m[j]?co(S(q),A.u[j]):G(q)[v?0:2];q.a[i]=A.m[j]?(e?G(q)[0]:v?c:nx(q,c)):e?G(q)[1]:c})}],
['Tartan','Wide and narrow threads crossing.',q=>{const A=soft(q),B=[0,0,0,1,1,2,0,0,2,1,1,3];all(q,(i,x,y)=>{const k=B[((x+y)%2?x>>1:y>>1)%12];q.a[i]=A.m[i]?(A.u[i]>.6?mc(q,k+2):sc(q,k)):[G(q)[0],G(q)[1],pale(q),G(q)[2]][k]})}],
['Gingham','A soft check made of three tones.',q=>{const A=soft(q);all(q,(i,x,y)=>{const k=((x/4|0)%2)+((y/4|0)%2);q.a[i]=A.m[i]?co(S(q),clamp(A.u[i]*.7+k*.14,0,.99)):G(q)[k]})}],
['Knitted','Small V shapes, like a jumper.',q=>{const A=soft(q);all(q,(i,x,y)=>{const X=x>>2,l=x%4,o=l===0||l===3?0:1,Y=Math.floor((y+2-o)/3),j=at(q,X*4+2,Y*3),e=((y+2-o)%3+3)%3===2;q.a[i]=A.m[j]?(e?dark(q):co(hot(q),A.u[j])):e?G(q)[1]:G(q)[0]})}],
['Basket','Blocks of thread, across then down.',q=>{const A=soft(q),N=6;all(q,(i,x,y)=>{const X=x/N|0,Y=y/N|0,v=(X+Y)%2,j=v?at(q,x,Y*N+3):at(q,X*N+3,y),l=(v?x:y)%2,c=A.m[j]?co(S(q),A.u[j]):0;q.a[i]=A.m[j]?(l?c:nx(q,c)):G(q)[l?0:v?1:2]})}],
['Twill','Slanting threads.',q=>{const A=soft(q);all(q,(i,x,y)=>{const v=(x+y)%6<3,c=A.m[i]?co(S(q),A.u[i]):0;q.a[i]=A.m[i]?(v?c:nx(q,c)):G(q)[v?0:1]})}],
['Herringbone','The slant changes direction every few threads.',q=>{const A=soft(q);all(q,(i,x,y)=>{const d=(x/8|0)%2?y+x:y-x+800,v=d%6<3,c=A.m[i]?co(S(q),A.u[i]):0;q.a[i]=A.m[i]?(v?c:nx(q,c)):G(q)[v?0:1]})}],
['Feathered','Threads slip up and down, so every edge is soft.',q=>{const A=soft(q);all(q,(i,x,y)=>{q.a[i]=pic(q,A,at(q,x,y+(hash(x,7)-.5)*8))})}],
['Ribbons','Wide ribbons, light ones across and dark ones down.',q=>{const A=soft(q);all(q,(i,x,y)=>{q.a[i]=A.m[i]?(A.u[i]>.5?mc(q,3+(y/5|0)%3):sc(q,(x/5|0)%3)):G(q)[(x/5|0)%2?0:2]})}],
['Robot, plain weave','The robot in cloth.',q=>{const A=soft(q);all(q,(i,x,y)=>{const X=x/3|0,Y=y/3|0,j=at(q,X*3+1,Y*3+1),v=(X+Y)%2,c=A.m[j]?co(S(q),A.u[j]):G(q)[v?0:2];q.a[i]=A.m[j]&&!v?nx(q,c):c})},R]]);
/* ================= 17 */
const tp=(f,g)=>q=>{const A=soft(q);all(q,(i,x,y)=>{const m=A.m[i],c=m?co(S(q),A.u[i]):G(q)[0];q.a[i]=c;const v=f(q,m,A.u[i],i,x,y,c);if(v)mark(q,i,...v)})},turn=(q,i)=>q.X.mag[i]>.03?((9-q.X.dir[i])>>1)%4:0;
add('t1','A triangle in every pixel','Your icon’s shape, sitting inside the squares.',[
['Next colour','Each triangle is the next colour in the set.',tp((q,m,u,i,x,y,c)=>m&&[nx(q,c),'mid',T(.6)])],
['Half and half','It fills half the square, corner to corner.',tp((q,m,u,i,x,y,c)=>m&&[nx(q,c),'tri',T(1)])],
['Pale triangles','The same pale triangle on every colour.',tp((q,m,u)=>m&&[u>.8?dark(q):pale(q),'mid',T(.5)])],
['Turned by the light','Each one turns to face the light.',tp((q,m,u,i,x,y,c)=>m&&[nx(q,c),'tri',T(1,turn(q,i))])],
['Growing with light','Bigger triangles where it is lighter.',tp((q,m,u,i,x,y,c)=>m&&[ink(q),'tri',T(1.05-u*.85)])],
['Large pixels','Fewer, larger pixels, so the shape is clear.',tp((q,m,u,i,x,y,c)=>[m?nx(q,c,2):G(q)[2],m?'tri':'mid',T(m?1:.5)]),{rows:26}],
['Little pinwheels','Four pixels make one pinwheel.',tp((q,m,u,i,x,y,c)=>[m?nx(q,c):G(q)[1],'tri',T(1,[[0,1],[3,2]][y%2][x%2])])],
['Only on the ground','The subject is solid and the ground has the triangles.',tp((q,m,u,i,x,y)=>!m&&[mc(q,q.X.out[i]/5),'tri',T(1-q.X.out[i]*.04)])],
['The full icon','Big and small triangle together.',tp((q,m,u,i,x,y,c)=>m&&[u>.7?dark(q):pale(q),'logo',T(.68)]),{rows:36}],
['Robot, half and half','Two colours per pixel, turned by the light.',tp((q,m,u,i,x,y,c)=>m&&[nx(q,c),'tri',T(1,turn(q,i))]),R]]);
C50.filter(L=>L.k==='t1').forEach(L=>L.rows??=44);
/* ================= 18 */
const cut=(N,f)=>q=>{const A=Calm.tris(q.Z,N);all(q,(i,x,y)=>q.a[i]=f(q,A,i,x,y))};
add('t2','Triangles as building blocks','Larger triangles, made from the pixels themselves.',[
['Cut squares','Blocks of six cut corner to corner.',cut(6,(q,A,i)=>A.m[i]?co(S(q),A.u[i]):G(q)[A.up[i]?0:2])],
['Small cuts','Blocks of four.',cut(4,(q,A,i)=>A.m[i]?co(S(q),A.u[i]):G(q)[0])],
['Large cuts','Blocks of twelve, nearly abstract.',cut(12,(q,A,i)=>A.m[i]?co(S(q),A.u[i]):G(q)[A.up[i]?0:1])],
['Loose facets','Triangles of every angle.',q=>{fill(q);tri(q,9,(i,u)=>q.a[i]=co(S(q),u))}],
['Facets with gaps','The ground shows between them.',q=>{fill(q);tri(q,9,(i,u,e)=>{if(!e)q.a[i]=co(S(q),u)})}],
['Small facets','More of them, so it is easier to read.',q=>{fill(q);tri(q,6,(i,u)=>q.a[i]=co(S(q),u))}],
['Doubling','Large where it is quiet, smaller where there is more to see.',q=>{const D=Calm.doubling(q.Z,16,4),B={16:Calm.tris(q.Z,16),8:Calm.tris(q.Z,8),4:Calm.tris(q.Z,4)};all(q,i=>{const A=B[D.N[i]];q.a[i]=A.m[i]?co(S(q),A.u[i]):G(q)[A.up[i]?2:0]})}],
['Triangle checks','A board cut on the diagonal, two palettes.',q=>{const A=soft(q),N=20;all(q,(i,x,y)=>q.a[i]=pic(q,A,i,x%N>=y%N?0:1))},{two:1}],
['Triangle flags','Rows of triangles, each one flat colour.',q=>{const A=soft(q),N=10;all(q,(i,x,y)=>{const X=x/N|0,Y=y/N|0,up=x%N>=y%N,j=at(q,X*N+(up?7:3),Y*N+(up?3:7));q.a[i]=A.m[j]?(up?co(S(q),A.u[j]):G(q)[1]):up?G(q)[2]:G(q)[0]})}],
['Robot, cut squares','The robot in blocks of four.',cut(4,(q,A,i)=>A.m[i]?co(S(q),A.u[i]):G(q)[0]),{rows:72,...R}]]);
/* ================= 19 */
const dt=f=>q=>{const A=soft(q);all(q,(i,x,y)=>{const m=A.m[i],c=m?co(S(q),A.u[i]):G(q)[0];q.a[i]=c;const v=f(q,m,A.u[i],i,x,y,c);if(v)dot(q,i,...v)})},D1={dots:1,rows:46};
add('d1','A dot on every pixel','Square colour below, round dots on top.',[
['Pale dots','The same small pale dot everywhere.',dt((q,m,u)=>m&&[u>.8?dark(q):pale(q),.36]),D1],
['Dots that grow with light','Large where it is light.',dt((q,m,u)=>m&&[u>.85?dark(q):pale(q),.15+u*.65]),D1],
['Dark dots','Large where it is dark.',dt((q,m,u)=>m&&[ink(q),.82-u*.74]),D1],
['Next colour','Each dot is the next colour along.',dt((q,m,u,i,x,y,c)=>m&&[nx(q,c),.6]),D1],
['Second palette','The dots come from a completely different set.',dt((q,m,u)=>[m?co(S(q,1),u):G(q,1)[0],.58]),{two:1,...D1}],
['Dots on the ground too','A quiet dot on the ground, a loud one on the subject.',dt((q,m,u,i,x,y,c)=>[m?nx(q,c,2):G(q)[2],m?.6:.4]),D1],
['Ground only','The subject is clean, the ground is dotted.',dt((q,m,u,i)=>!m&&[mc(q,q.X.out[i]/6),.8-q.X.out[i]*.03]),D1],
['Rings','Open circles.',q=>{q.dots[3]=.15;dt((q,m,u,i,x,y,c)=>m&&[nx(q,c),.86])(q)},{dots:1,rows:40}],
['Heat dots','A dot only where something moves.',dt((q,m,u,i)=>q.Z.long[i]>.07&&[m?pale(q):mc(q,2),.25+q.Z.long[i]]),D1],
['Robot, pale dots','The robot with a pale dot on every pixel.',dt((q,m,u)=>m&&[u>.8?dark(q):pale(q),.36]),{...D1,...R}]]);
/* ================= 20 */
const dg=(d,f)=>q=>{const o=typeof d==='function'?d(q):d;o.forEach((v,k)=>q.dots[k]=v);dt(f)(q)};
add('d2','Dots on their own grid','The dots are a separate layer, larger or shifted from the pixels.',[
['Twice the size','One dot covers four pixels.',dg([2,0,0,0],(q,m,u,i,x,y,c)=>[m?nx(q,c):G(q)[2],m?.72:.4]),{dots:1,rows:56}],
['Three times','One dot covers nine.',dg([3,0,0,0],(q,m,u,i,x,y,c)=>[m?nx(q,c,2):G(q)[2],m?.8:.4]),{dots:1,rows:60}],
['On the corners','Dots where four pixels meet.',dg([1,.5,.5,0],(q,m,u)=>m&&[u>.5?ink(q):pale(q),.46]),{dots:1,rows:42}],
['Only dots','No squares under them.',q=>{const A=soft(q);fill(q);all(q,i=>A.m[i]&&dot(q,i,co(S(q),A.u[i]),.9))},{dots:1,rows:46,clear:1}],
['Only large dots','The same with far fewer.',q=>{const A=soft(q);fill(q);all(q,i=>A.m[i]&&dot(q,i,co(S(q),A.u[i]),.93))},{dots:1,rows:28,clear:1}],
['Quiet picture, loud dots','Shades below, colour on top.',q=>{const A=still(q);q.dots[0]=2;all(q,i=>A.m[i]&&dot(q,i,co(S(q),A.u[i]),.76))},{dots:1,rows:58}],
['Sliding','The dot layer drifts slowly across.',dg(q=>[2,(q.t*.3)%1,1-(q.t*.18)%1,0],(q,m,u,i,x,y,c)=>[m?nx(q,c):G(q)[1],m?.68:.36]),{dots:1,rows:56}],
['Two seconds','The dots show a moment ago.',q=>{const h=hist(q,8);dt((q,m,u,i)=>h&&h.m[i]&&[m?pale(q):mc(q,2),.35+h.u[i]*.4])(q)},{dots:1,rows:46}],
['Squares and dots','Dark parts stay square, light parts turn into dots.',q=>{const A=soft(q);fill(q);all(q,i=>{if(!A.m[i])return;const c=co(S(q),A.u[i]);if(A.u[i]<.45)q.a[i]=c;else dot(q,i,c,.86)})},{dots:1,rows:46}],
['Robot in dots','Only dots, on the robot.',q=>{const A=soft(q);fill(q);all(q,i=>A.m[i]&&dot(q,i,co(S(q),A.u[i]),.9))},{dots:1,rows:50,...R}]]);
/* ================= 21 */
const ex=(n,dx,dy,side,top)=>q=>{const A=soft(q);all(q,(i,x,y)=>{if(A.m[i]){q.a[i]=top?top(q,A,i):co(S(q),A.u[i]);return}q.a[i]=G(q)[0];for(let k=1;k<=n;k++){const X=x-k*dx,Y=y-k*dy;if(X<0||Y<0||X>=q.c||Y>=q.r)break;const j=Math.round(Y)*q.c+Math.round(X);if(A.m[j]){q.a[i]=side(q,k,A.u[j]);return}}})};
add('x1','Depth','From B02. The picture pushed back into space.',[
['Rainbow sides','Up and to the right, a colour every two pixels.',ex(12,1,-1,(q,k)=>mc(q,(k-1)/2.4))],
['Plain front','Two tones in front, all the colour in the depth.',ex(12,1,-1,(q,k)=>mc(q,(k-1)/2.4),two)],
['One solid side','A single dark side, like block letters.',ex(7,1,-1,q=>dark(q),(q,A,i)=>co(hot(q),A.u[i]))],
['Long shadow','A long shadow in a shade of the ground.',ex(40,1,1,q=>G(q)[1])],
['Straight down','The picture stands on a thick edge.',ex(8,0,1,(q,k)=>mc(q,(k-1)/2.7))],
['Sideways','Pulled out to the left.',ex(16,-1,0,(q,k)=>mc(q,(k-1)/3.2))],
['Colour carries through','Each side keeps the colour of its edge.',ex(10,1,-1,(q,k,u)=>co(S(q),clamp(u-.25,0,1)),(q,A,i)=>co(S(q),clamp(A.u[i]+.12,0,.99)))],
['Raised pieces','Each patch is lifted off the page.',q=>{const A=Calm.patches(q.Z,13);all(q,(i,x,y)=>{const s=A.seeds[A.id[i]];if(s.w){q.a[i]=mc(q,s.k);return}q.a[i]=G(q)[0];for(let k=1;k<=6;k++){const X=x-k,Y=y+k;if(X<0||Y>=q.r)break;const t=A.seeds[A.id[Y*q.c+X]];if(t.w){q.a[i]=k>5?dark(q):nx(q,mc(q,t.k),3);break}}})}],
['Both ways','Out to the left and to the right.',q=>{const A=soft(q);all(q,(i,x,y)=>{if(A.m[i]){q.a[i]=two(q,A,i);return}q.a[i]=G(q)[0];for(let k=1;k<=9;k++){if(x-k>=0&&A.m[i-k]){q.a[i]=mc(q,(k-1)/3);return}if(x+k<q.c&&A.m[i+k]){q.a[i]=mc(q,3+(k-1)/3);return}}})}],
['Robot in space','The robot with rainbow sides.',ex(9,1,-1,(q,k)=>mc(q,(k-1)/2)),R]]);
/* ================= 22 */
const lb=(f,z=1.1,base=hush,d=14)=>wins(f,z,base,d),on=(q,A)=>i=>q.a[i]=A.m[i]?co(S(q),A.u[i]):room(q);
add('l1','Labels switch the colour on','From L02. A quiet picture, in full colour only where it is labelled. No words.',[
['Plain boxes','Colour inside, quiet outside.',lb((q,l,w,h,A)=>sq(q,l,w,h,on(q,A)))],
['Box with a tab','A blank tab where a name would go.',lb((q,l,w,h,A)=>{sq(q,l,w,h,on(q,A));box(q,l.x-w,l.y-h-4,w,4,i=>q.a[i]=mc(q,l.j))})],
['Framed','A coloured frame round each.',lb((q,l,w,h,A)=>{sq(q,l,w,h,on(q,A));frame(q,l.x-w-2,l.y-h-2,w*2+4,h*2+4,mc(q,l.j),2)})],
['Corners','Only the four corners are marked.',lb((q,l,w,h,A)=>{sq(q,l,w,h,on(q,A));for(const[a,b,c,d]of[[-w-2,-h-2,1,1],[w+1,-h-2,-1,1],[-w-2,h+1,1,-1],[w+1,h+1,-1,-1]]){for(let n=0;n<5;n++){for(const[X,Y]of[[a+n*c,b],[a,b+n*d]]){const x=l.x+X,y=l.y+Y;if(x>=0&&y>=0&&x<q.c&&y<q.r)q.a[y*q.c+x]=ink(q)}}}})],
['Circles','Round labels.',lb((q,l,w,h,A)=>disc(q,l.x,l.y,w*1.15,on(q,A)))],
['Triangles','Your triangle as the label.',lb((q,l,w,h,A)=>{const s=w*2.3|0;box(q,l.x-s*.6,l.y-s*.42,s,s,(i,a,b)=>{if(a>=b)on(q,A)(i)})})],
['One at a time','A single box moves from one thing to the next.',q=>{const A=still(q),L=far(q,8);if(!L.length)return;const D=1.1,n=Math.floor(q.t/D),e=E((q.t%D)/D*3),a=L[n%L.length],b=L[(n+L.length-1)%L.length],s=q.r/60;sq(q,{x:Math.round(mix(b.x,a.x,e)),y:Math.round(mix(b.y,a.y,e))},Math.round(mix(18,11,e)*s),Math.round(mix(14,9,e)*s),on(q,A))}],
['With a bar','A small bar under each box, filling and emptying.',lb((q,l,w,h,A)=>{sq(q,l,w,h,on(q,A));const v=.4+.55*(.5+.5*Math.sin(q.t*.9+l.j*2));box(q,l.x-w,l.y+h+1,w*2,3,(i,a)=>q.a[i]=a<w*2*v?mc(q,l.j):ink(q))})],
['A colour each','Each box is flat colour behind the subject, a different one every time.',lb((q,l,w,h,A)=>sq(q,l,w,h,i=>q.a[i]=A.m[i]?two(q,A,i):mc(q,l.j)))],
['Robot, labelled','The robot in full colour only where it is labelled.',lb((q,l,w,h,A)=>sq(q,l,w,h,on(q,A)),.95),R]]);
/* ================= 23 */
const sk=(t,z=.75)=>shp(t,(q,i,l)=>q.a[i]=mc(q,l.j),z,hush);
add('l2','Shapes as stickers','From L04. Flat shapes stuck on the things that matter.',[
['Squares','One flat colour each.',sk((x,y,r)=>Math.max(Math.abs(x),Math.abs(y))<=r*.8)],
['Circles','Round ones.',sk(SH.circle)],
['Triangles','Your shape.',sk(SH.tri,.95)],
['Rings','With a hole, so you can still see what is there.',sk(SH.ring,1)],
['Crosses','Thick plus signs.',sk(SH.cross,.9)],
['Mixed','A different shape for each thing.',sk((x,y,r,l)=>[SH.tri,SH.circle,SH.diamond,SH.ring,SH.steps][l.j%5](x,y,r),.9)],
['Mixed, over full colour','The same shapes on the loud picture.',shp((x,y,r,l)=>[SH.tri,SH.circle,SH.diamond,SH.cross,SH.steps][l.j%5](x,y,r),(q,i,l)=>q.a[i]=l.j%2?ink(q):pale(q),.8)],
['Stacked','Three sizes of the same shape on top of each other.',wins((q,l,w,h)=>{[1.1,.75,.4].forEach((z,n)=>disc(q,l.x,l.y,w*z,i=>q.a[i]=mc(q,l.j+n)))},1,hush,14)],
['Joined up','Squares with a thick line running through them.',q=>{still(q);const L=far(q,9);L.forEach((l,n)=>{if(n)wire(q,[L[n-1].x,L[n-1].y],[l.x,l.y],i=>{for(const j of[i,i+1,i+q.c])if(j<q.n)q.a[j]=ink(q)})});L.forEach(l=>box(q,l.x-4,l.y-4,9,9,i=>q.a[i]=mc(q,l.j)))}],
['Robot stickers','Mixed shapes on the robot.',sk((x,y,r,l)=>[SH.tri,SH.circle,SH.diamond,SH.ring,SH.steps][l.j%5](x,y,r),.72),R]]);
/* ================= 24 */
const br=(w,col,base=hush)=>q=>{const A=soft(q);bones(q,(i,x,y,b,k,a)=>{q.a[i]=b*60/q.r<w?col(q,k,a,b*60/q.r,A,i,x,y):base(q,A,i)})};
add('b1','Painted on','From L12. Thick strokes follow the skeleton like someone is marking up the footage.',[
['A colour per stroke','Fat strokes over a quiet picture.',br(3.2,(q,k)=>mc(q,k))],
['Thin','The same strokes, one third of the width.',br(1.2,(q,k)=>mc(q,k))],
['Very fat','Almost covers the subject.',br(5.5,(q,k)=>mc(q,k))],
['One colour','Every stroke the same.',br(3,q=>mc(q,2))],
['Changing along the stroke','Each stroke runs through three colours.',br(3.2,(q,k,a)=>mc(q,k+(a*3|0)))],
['Outlined','A dark edge round every stroke.',br(4,(q,k,a,b)=>b>2.8?ink(q):mc(q,k))],
['The picture inside','The strokes are windows onto full colour.',br(4.4,(q,k,a,b,A,i)=>A.m[i]?co(S(q),A.u[i]):room(q))],
['Dry brush','The strokes break up at the edges.',br(5,(q,k,a,b,A,i,x,y)=>rk(x,y)<1.25-b*.24?mc(q,k):hush(q,A,i))],
['Paint that stays','Strokes leave a trail as things move.',q=>{const A=still(q),L=[...fx(q,'path').L].slice(0,14).reverse();L.forEach((Q,n)=>Q.forEach((p,j)=>{if(!q.G.T.small[j])disc(q,p[0],p[1],(1.2+n*.16)*q.r/60,i=>q.a[i]=mc(q,j+(n>10?0:1)))}))}],
['Robot, painted','Strokes over the robot.',br(2,(q,k)=>mc(q,k)),R]]);
/* ================= 25 */
add('m1','Two ideas at once','The ones I would push next, combined in pairs.',[
['Patchwork, colour on movement','Pieces are quiet until they move.',q=>{const A=Calm.patches(q.Z,11),H=new Float32Array(A.seeds.length),N=H.slice();for(let i=0;i<q.n;i++){H[A.id[i]]+=q.Z.long[i];N[A.id[i]]++}all(q,i=>{const n=A.id[i],s=A.seeds[n],h=H[n]/(N[n]||1);q.a[i]=h>.09?sc(q,s.k):s.w?q.K.extra[clamp(s.l*4|0,0,3)]:G(q)[0]})}],
['Patchwork with windows','Flat pieces, and the real picture inside the labels.',q=>{pat(13,cyc)(q);const A=soft(q);far(q,14).forEach(l=>{const[w,h]=win(q,l,1.1);sq(q,l,w,h,i=>q.a[i]=pic(q,A,i,1))})},{two:1}],
['Checks and dots','Two palettes on a board, and dots in only one of them.',q=>{const A=soft(q);all(q,(i,x,y)=>{const k=((x/10|0)+(y/10|0))%2;q.a[i]=pic(q,A,i,k);if(k&&A.m[i])dot(q,i,pale(q),.4)})},{two:1,dots:1,rows:48}],
['Depth and patchwork','Flat pieces in front, rainbow sides behind.',q=>{const A=Calm.patches(q.Z,13);all(q,(i,x,y)=>{const s=A.seeds[A.id[i]];if(s.w){q.a[i]=sc(q,s.k);return}q.a[i]=G(q)[0];for(let k=1;k<=9;k++){if(x-k<0||y+k>=q.r)break;if(A.seeds[A.id[(y+k)*q.c+x-k]].w){q.a[i]=q.K.extra[Math.min(3,k/2.5|0)];break}}})}],
['Nerves in windows','Bands of colour, only inside the labels.',q=>{const A=paint(q),L=far(q,14).map(l=>[l,...win(q,l,1.2)]);bones(q,(i,x,y,b)=>{if(L.some(([l,w,h])=>Math.abs(x-l.x)<w&&Math.abs(y-l.y)<h))q.a[i]=sc(q,b*60/q.r/2.4-q.t*.4+60)})}],
['Triangles where it moves','Solid pixels at rest, triangles in motion.',q=>{const A=soft(q);all(q,i=>{const c=pic(q,A,i),h=q.Z.long[i];q.a[i]=c;if(h>.08)mark(q,i,A.m[i]?nx(q,c,2):mc(q,h*6),'tri',T(.35+h))})},{rows:46}],
['Echoes and stickers','Rings round the subject, flat shapes on top.',q=>{ec((q,d)=>d<12?q.K.extra[Math.min(3,d/3|0)]:undefined,hush)(q);far(q,14).forEach(l=>{const[w]=win(q,l,.85);disc(q,l.x,l.y,w,i=>q.a[i]=mc(q,l.j))})}],
['Plates and boxes','Printed picture, and one clean colour inside each box.',q=>{const A=soft(q);all(q,(i,x,y)=>{const a=at(q,x+2,y),b=at(q,x-2,y+1),p=A.m[a],r=A.m[b]&&A.u[b]<.55;q.a[i]=p&&r?dark(q):p?mc(q,1):r?mc(q,3):G(q)[0]});far(q,14).forEach(l=>{const[w,h]=win(q,l);sq(q,l,w,h,i=>q.a[i]=A.m[i]?co(S(q),A.u[i]):room(q))})}],
['Copies and dots','Solid now, dots for a moment ago.',q=>{const A=soft(q);all(q,i=>{q.a[i]=A.m[i]?co(S(q),A.u[i]):G(q)[0];if(A.m[i])return;for(let k=1;k<=5;k++){const h=hist(q,k*4);if(h&&h.m[i]){dot(q,i,mc(q,k),.95-k*.12);return}}})},{dots:1,rows:50}],
['Robot, pieces and labels','Quiet pieces, with colour in the labels.',q=>{const A=Calm.patches(q.Z,11);all(q,i=>{const s=A.seeds[A.id[i]];q.a[i]=s.w?q.K.extra[s.k%4]:G(q)[0]});far(q,14).forEach(l=>{const[w,h]=win(q,l,.95);sq(q,l,w,h,i=>{const s=A.seeds[A.id[i]];q.a[i]=s.w?sc(q,s.k):room(q)})})},R]]);
/* ================= colours: every set gets used, and neighbours never match */
const ORDER=['Fiesta','Ultra party','Sorbet','Reef','Sweets','Parrot','Gala','Neon','Meadow','Playroom','Jelly','Paper','Festival','Lemonade','Dusk','Carnival','Bauhaus','Riviera','Night market','Orchard','Candy shop','Harbour','Circus','Miami','Plum','Tropic','Retro','Kelp','Mist','Ruby','Lilac','Aurora','Butter'],mixh=(a,b,t)=>'#'+hex(a).map((v,k)=>Math.round(v+(hex(b)[k]-v)*t).toString(16).padStart(2,'0')).join('');
const light=o=>hex(FPAL[o].fg)[0]<130;
C50.forEach((L,n)=>{const m=ORDER.length,at0=(n*4+(n/10|0)*3)%m,name=ORDER[at0];L.no=String(n+1).padStart(3,'0');
 if(L.plate){const id='plate'+L.no;FPAL[id]={g:[L.bg,L.bg,L.bg],s:L.plate.slice(1,7),fg:L.fgp,line:L.fgp};L.pal=id}else {/* sets that share a picture are all light or all dark, so the words read on every one of them */const same=ORDER.map((_,j)=>ORDER[(at0+j*7)%m]).filter(o=>light(o)===light(name));L.pal=L.two?same.slice(0,L.two+1):name}
 const p=FPAL[[].concat(L.pal)[0]],b=p.g[0],lt=hex(b).reduce((a,v,k)=>a+v*[.2126,.7152,.0722][k],0)>135;L.lt=lt;L.g=p.g;L.hl=p.hl||p.fg;L.calm=1;L.flip=1;const v=hex(b),plain=Math.max(...v)-Math.min(...v)<46,t=p.s[plain?1:0];L.more=[...(lt?[mixh(b,t,plain?.5:.45),mixh(b,t,plain?.32:.26),mixh(b,t,plain?.17:.12),mixh(b,'#ffffff',.5)]:[mixh(b,'#000000',.3),mixh(b,t,plain?.28:.3),mixh(b,plain?t:'#ffffff',plain?.52:.2),mixh(b,plain?t:'#ffffff',plain?.8:.36)]),p.fg,...(L.plate||[])]});
return{GROUPS,C50}})();
