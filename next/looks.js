'use strict';
/* Fifty techniques that had not been tried yet, five experiments in each */
const{GROUPS,C50}=(()=>{
const{E,all,at,nz,disc,T,fx}=Kit,{rk,soft,far,wire,box,fill}=Simple,{bones,co,P,S,G,sc,mc,pale,dark,ink,nx,room,pic,paint,hush,still,mark,dot,hist,dist,two,win,SH,finish}=Night;
const GROUPS=[],C50=[],R={src:'robot2'},add=(name,why,list)=>{const k='k'+GROUPS.length;GROUPS.push([k,name,why]);list.forEach(([n,w,f,o={}])=>C50.push({k,n,why:w,f,...o}))};
/* ---------- tools ---------- */
const memo=new Map(),once=(q,id,f)=>{const k=id+'/'+q.c+'x'+q.r;if(!memo.has(k))memo.set(k,f(q.c,q.r));return memo.get(k)};
/* something that carries on from frame to frame, moved along about twelve times a second */
const keep=(q,id,init,step)=>{const Z=q.Z;Z.kp||={};let s=Z.kp[id];if(!s||s.sc!==Z.sc&&!s.stay){const old=s;s=Z.kp[id]=init(old);s.sc=Z.sc;s.tick=-1}s.sc=Z.sc;if(s.tick!==Z.tick){s.tick=Z.tick;step(s)}return s};
const each=(f,r=1)=>q=>{const A=soft(q,r);all(q,(i,x,y)=>q.a[i]=f(q,A,i,x,y))},lv=(A,i,n)=>A.m[i]?1+Math.min(n-1,A.u[i]*n|0):0,mod=(a,b)=>((a%b)+b)%b,F=Math.floor,ctr=q=>[q.G.X.cx*q.c,q.G.X.cy*q.r],TAU=Math.PI*2;
const val=(A,i)=>A.m[i]?.3+A.u[i]*.7:0,shade=(q,c,n=1)=>{const i=S(q).indexOf(c);return i<0?G(q)[1]:q.K.fam[i][n]};
/* one reading per tile. key gives [tile number, middle x, middle y] */
const col=(q,A,j)=>A.m[j]?co(S(q),A.u[j]):-1;
/* ================= 1 */
const grain=(k,f)=>each((q,A,i,x,y)=>{const n=hash(x,y,3)-.5;return A.m[i]?f(q,clamp(A.u[i]+n*k,0,.999),A.u[i],x,y,i):G(q)[0]},2);
add('Grainy shading','Smooth areas of colour, with loose grain where one meets the next.',[
['Between every step','All the colours, with grain at the joins.',grain(.26,(q,v)=>co(S(q),v))],
['Three colours','Very few colours and a lot of grain.',grain(.55,(q,v)=>[dark(q),mc(q,1),pale(q)][v*3|0])],
['Lit from the left','The shading comes from the side, not from the film.',each((q,A,i,x,y)=>{if(!A.m[i])return G(q)[0];let d=0;while(d<14&&x-d>0&&A.m[i-d])d++;return co(S(q),clamp(.95-d*.06+(hash(x,y,3)-.5)*.3,0,.999))},2)],
['Dusty shadow','Clean subject, grainy shadow falling on the ground.',each((q,A,i,x,y)=>{if(A.m[i])return co(S(q),A.u[i]);const d=q.X.out[at(q,x-6,y-5)];return hash(x,y,3)>.18+d*.09?dark(q):G(q)[0]},2)],
['Robot, grainy','Soft shading on the robot.',grain(.3,(q,v)=>co(S(q),v)),R]]);
/* ================= 2 */
const paper=(n,f,o)=>q=>{const A=soft(q,2),L=(x,y)=>{const i=at(q,x,y);return lv(A,i,n)};all(q,(i,x,y)=>{const a=lv(A,i,n),b=Math.max(L(x-o,y-o),L(x-o+1,y-o+1));q.a[i]=f(q,a,b>a,b,i)})};
add('Layered paper','Sheets of coloured paper cut out and stacked, each with a shadow.',[
['Light on top','Five sheets, palest at the front.',paper(5,(q,a,s)=>{const c=a?S(q)[Math.min(S(q).length-1,a)]:G(q)[0];return s?(a?shade(q,c,0):q.K.extra[0]):c},2)],
['Three thick sheets','Fewer sheets and a longer shadow.',paper(3,(q,a,s)=>{const c=a?mc(q,a):G(q)[0];return s?(a?dark(q):q.K.extra[0]):c},4)],
['One sheet, one hole','A single flat sheet with the subject cut out of it.',paper(2,(q,a,s,b)=>a?mc(q,a+1):G(q)[0],2)],
['Pale edges','Instead of a shadow, each sheet shows a pale cut edge.',paper(4,(q,a,s)=>s?pale(q):a?mc(q,a):G(q)[0],1)],
['Close shades','Sheets in shades of the ground, with one bright one on top.',paper(4,(q,a,s)=>a===4?mc(q,2):s?q.K.extra[0]:a?q.K.extra[a]:G(q)[0],2)]]);
/* ================= 3 */
const torn=(x,y,s=0,k=5)=>[x+(nz(x*.22+s,y*.22)-.5)*k+(hash(x,y,7)-.5)*1.3,y+(nz(x*.22+40+s,y*.22+9)-.5)*k+(hash(x,y,8)-.5)*1.3];
add('Torn paper','The same sheets, ripped by hand instead of cut.',[
['Ripped edges','Four colours with rough edges and a pale rip.',q=>{const A=soft(q,2);all(q,(i,x,y)=>{const[X,Y]=torn(x,y),a=lv(A,at(q,X,Y),4),b=lv(A,at(q,X+1.8,Y+1.4),4);q.a[i]=a!==b?pale(q):a?mc(q,a):G(q)[0]})}],
['Collage','Patches of colour, all torn.',q=>{const A=Calm.patches(q.Z,16);all(q,(i,x,y)=>{const[X,Y]=torn(x,y),j=at(q,X,Y),k=at(q,X+1.6,Y+1.2),s=A.seeds[A.id[j]],e=A.seeds[A.id[k]];q.a[i]=s.w!==e.w||s!==e&&s.w?pale(q):s.w?sc(q,s.k):G(q)[0]})}],
['Torn in half','Two palettes, ripped down the middle.',q=>{const A=soft(q);all(q,(i,x,y)=>{const d=x+y*.35-q.c*.58+(nz(y*.2,3)-.5)*12+(hash(x,y,7)-.5)*2;q.a[i]=Math.abs(d)<1.3?pale(q):pic(q,A,i,d>0?1:0)})},{two:1}],
['Torn strips','Bands of three palettes with ripped edges.',q=>{const A=soft(q);all(q,(i,x,y)=>{const v=(y+(nz(x*.12,y*.05)-.5)*9+(hash(x,y,7)-.5)*1.5)/12,k=mod(F(v),3);q.a[i]=v-F(v)<.1?pale(q):pic(q,A,i,k)})},{two:2}],
['Robot, ripped','The robot in torn paper.',q=>{const A=soft(q,1);all(q,(i,x,y)=>{const[X,Y]=torn(x,y,0,3),a=lv(A,at(q,X,Y),4),b=lv(A,at(q,X+1.5,Y+1.2),4);q.a[i]=a!==b?pale(q):a?mc(q,a):G(q)[0]})},R]]);
/* ================= 4 */
const stick=(w,f,sh=3)=>q=>{const A=soft(q);all(q,(i,x,y)=>{const d=dist(q,i),e=dist(q,at(q,x-sh,y-sh));q.a[i]=A.m[i]?f(q,A,i,x,y):d<=w?f.edge?f.edge(q,d):pale(q):e<=w?q.K.extra[0]:G(q)[0]})};
const ed=(f,e)=>{f.edge=e;return f},full=(q,A,i)=>co(S(q),A.u[i]);
add('Stickers','The subject cut out with a border, like a real sticker.',[
['White border','Full colour, a pale border and a small shadow.',stick(2.2,ed((q,A,i)=>full(q,A,i),q=>pale(q)))],
['Thick border','A much wider border, and the subject in two tones.',stick(4.6,ed((q,A,i)=>two(q,A,i),q=>mc(q,2)),4)],
['Three borders','Border inside border inside border.',stick(6.5,ed((q,A,i)=>full(q,A,i),(q,d)=>d<=2?pale(q):d<=4.2?mc(q,1):mc(q,3)),4)],
['A stack of them','Four copies peeled off and stuck on top of each other.',q=>{const A=soft(q);all(q,(i,x,y)=>{q.a[i]=G(q)[0];for(let k=0;k<4;k++){const j=at(q,x-k*5,y+k*4);if(x-k*5<0||y+k*4>=q.r)continue;const d=dist(q,j);if(A.m[j]){q.a[i]=k?mc(q,k):co(S(q),A.u[j]);return}if(d<=1.6){q.a[i]=pale(q);return}}})}],
['Robot sticker','The robot, cut out.',stick(1.8,ed((q,A,i)=>full(q,A,i),q=>pale(q)),2),R]]);
/* ================= 5 */
const comic=(f,o={})=>q=>{const A=soft(q);all(q,(i,x,y)=>{const a=lv(A,i,3),e=x<q.c-1&&A.m[i]!==A.m[i+1]||y<q.r-1&&A.m[i]!==A.m[i+q.c]||x&&A.m[i]!==A.m[i-1]&&A.m[i];q.a[i]=e?ink(q):f(q,a,x,y,i,A)})};
add('Comic','Flat colour, a heavy outline, and shading made from a pattern.',[
['Outline and dots','Three flats, with a dotted middle tone.',comic((q,a,x,y)=>a===0?G(q)[0]:a===1?mc(q,1):a===2?((x%2)+(y%2)===0?mc(q,1):mc(q,3)):mc(q,3))],
['Outline and lines','The middle tone is striped.',comic((q,a,x,y)=>a===0?G(q)[0]:a===1?mc(q,0):a===2?(y%2?mc(q,0):mc(q,2)):pale(q))],
['Burst behind','A starburst behind the subject.',comic((q,a,x,y)=>{if(a)return mc(q,a);const[X,Y]=ctr(q),n=F(Math.atan2(y-Y,x-X)/TAU*22+40)%2,d=Math.hypot(x-X,y-Y);return d<24+n*7?pale(q):G(q)[0]})],
['Heavy shadows','Shadows in one solid tone, everything else very bright.',comic((q,a)=>a===0?G(q)[0]:a===1?ink(q):a===2?mc(q,2):pale(q))],
['Robot comic','The robot with dots and outlines.',comic((q,a,x,y)=>a===0?G(q)[0]:a===1?mc(q,1):a===2?((x%2)+(y%2)===0?mc(q,1):mc(q,3)):mc(q,3)),R]]);
/* ================= 6 */
add('Cross hatching','Shading built from crossing lines, more of them where it is darker.',[
['Ink over colour','Flat patches, hatched in one dark colour.',q=>{const A=soft(q);all(q,(i,x,y)=>{const u=A.u[i],h=A.m[i]&&(u<.7&&mod(x+y,4)===0||u<.42&&mod(x-y,4)===0||u<.2&&mod(y,2)===0);q.a[i]=h?ink(q):A.m[i]?mc(q,1+(u*3|0)):G(q)[0]})}],
['A colour per direction','Each direction of line has its own colour.',each((q,A,i,x,y)=>{if(!A.m[i])return G(q)[0];const u=A.u[i];return mod(x+y,4)===0?mc(q,1):u<.75&&mod(x-y,4)===0?mc(q,3):u<.45&&mod(y,4)===0?mc(q,2):u<.25&&mod(x,4)===0?dark(q):G(q)[0]})],
['Closer means darker','One direction only. The lines get closer together.',each((q,A,i,x,y)=>{if(!A.m[i])return G(q)[0];const n=[2,3,4,6][Math.min(3,A.u[i]*4|0)];return mod(x+y,n)===0?co(S(q),A.u[i]):G(q)[0]})],
['Woodcut','Thick lines that follow the shape, solid in the light.',each((q,A,i,x,y)=>{if(!A.m[i])return G(q)[0];const d=q.X.in[i];return A.u[i]>.66?pale(q):mod(F(d),3)<(A.u[i]>.33?1:2)?mc(q,2):dark(q)})],
['Robot, hatched','The robot in crossing lines.',q=>{const A=soft(q);all(q,(i,x,y)=>{const u=A.u[i],h=A.m[i]&&(u<.7&&mod(x+y,4)===0||u<.42&&mod(x-y,4)===0);q.a[i]=h?ink(q):A.m[i]?mc(q,1+(u*3|0)):G(q)[0]})},R]]);
/* ================= 7 */
const eng=(p,axis,f)=>each((q,A,i,x,y)=>{const v=axis(x,y,q),k=mod(v,p),j=at(q,x,y),w=A.m[j]?1+A.u[j]*(p-1.3):.55;return Math.abs(k-p/2+.5)<w/2?(f?f(q,A,i,F(v/p)):A.m[i]?co(S(q),A.u[i]):G(q)[2]):G(q)[0]});
add('Engraving','Evenly spaced lines that swell where it is light, like a banknote.',[
['Across','Horizontal lines in full colour.',eng(4,(x,y)=>y),{rows:72}],
['Down','Vertical lines.',eng(4,x=>x),{rows:72}],
['Slanted','Lines at forty five degrees.',eng(5,(x,y)=>x+y),{rows:76}],
['Rolling','The lines themselves are waves.',eng(5,(x,y,q)=>y+Math.sin(x*.09+q.t*.5)*5),{rows:76}],
['Colour by line','Each line keeps one colour all the way across.',eng(5,(x,y)=>y,(q,A,i,n)=>A.m[i]?mc(q,n):G(q)[2]),{rows:76}]]);
/* ================= 8 */
const spir=(p,arms,f,rate=0,met)=>each((q,A,i,x,y)=>{const X=x-q.c/2,Y=y-q.r/2,r=met?met(X,Y):Math.hypot(X,Y),a=Math.atan2(Y,X)/TAU+.5,v=r/p-a*arms+q.t*rate,k=v-F(v),w=A.m[i]?.3+A.u[i]*.55:.14;return Math.abs(k-.5)<w/2?f(q,A,i,F(v)):G(q)[0]});
add('One long spiral','A single line, wound round and round, thicker where there is light.',[
['Spiral','One line from the middle to the edges.',spir(4.2,1,(q,A,i)=>A.m[i]?co(S(q),A.u[i]):G(q)[2]),{rows:80}],
['Wide spiral','Fewer turns, much bolder.',spir(7,1,(q,A,i)=>A.m[i]?co(S(q),A.u[i]):G(q)[2]),{rows:80}],
['Four arms','Four lines wound together.',spir(5,4,(q,A,i)=>A.m[i]?co(S(q),A.u[i]):G(q)[1],.15),{rows:80}],
['Colour by turn','Each turn has a colour of its own.',spir(5,1,(q,A,i,n)=>A.m[i]?mc(q,n):G(q)[2]),{rows:80}],
['Square spiral','The same with corners.',spir(4.4,1,(q,A,i)=>A.m[i]?co(S(q),A.u[i]):G(q)[2],0,(x,y)=>Math.max(Math.abs(x),Math.abs(y))),{rows:80}]]);
/* ================= 9 */
const groove=(p,met,f)=>each((q,A,i,x,y)=>{const v=met(x,y,q)/p,k=v-F(v),w=A.m[i]?.3+A.u[i]*.58:.13;return Math.abs(k-.5)<w/2?(f?f(q,A,i,F(v)):A.m[i]?co(S(q),A.u[i]):G(q)[2]):G(q)[0]});
add('Grooves','Rings that swell with the light, like the surface of a record.',[
['From the middle','Even rings from the centre.',groove(4,(x,y,q)=>Math.hypot(x-q.c/2,y-q.r/2)),{rows:78}],
['From the corner','Rings from the bottom left.',groove(4.5,(x,y,q)=>Math.hypot(x,y-q.r)),{rows:78}],
['Rounded triangles','Rings in the shape of your icon.',groove(4.5,(x,y,q)=>{const X=x-q.c*.5,Y=y-q.r*.5;return Math.max(X*.95,-Y*.95,(Y-X)*.7)+60}),{rows:78}],
['Two centres','Two sets of rings meet in the middle.',groove(4.4,(x,y,q)=>Math.min(Math.hypot(x-q.c*.24,y-q.r*.5),Math.hypot(x-q.c*.76,y-q.r*.5))),{rows:78}],
['Colour by ring','Every ring is one colour.',groove(5,(x,y,q)=>Math.hypot(x-q.c/2,y-q.r/2),(q,A,i,n)=>A.m[i]?mc(q,n):G(q)[1]),{rows:78}]]);
/* ================= 10 */
const DIR=[[1,0],[1,1],[0,1],[-1,1]],strokes=(o)=>q=>{const A=soft(q),n=o.step;fill(q);const L=once(q,'st'+n,(c,r)=>{const l=[];for(let y=0;y<r+n;y+=n)for(let x=0;x<c+n;x+=n)l.push([x+(hash(x,y,1)-.5)*n|0,y+(hash(x,y,2)-.5)*n|0,hash(x,y,3)]);return l.sort((a,b)=>a[2]-b[2])});for(const[x,y,h]of L){const j=at(q,x,y),m=A.m[j];if(!m&&!o.ground)continue;const c=m?co(S(q),clamp(A.u[j]+(h-.5)*.16,0,.999)):G(q)[h*3|0],d=o.dir!==undefined?DIR[o.dir]:DIR[(q.X.dir[j]+2)%4],l=o.len;for(let k=-l;k<=l;k++)for(let w=0;w<o.w;w++){const X=x+d[0]*k+(d[0]?0:w),Y=y+d[1]*k+(d[0]?w:0);if(X>=0&&Y>=0&&X<q.c&&Y<q.r)q.a[Y*q.c+X]=c}}};
add('Brush strokes','The picture painted in short strokes.',[
['Following the form','Each stroke turns with the light.',strokes({step:3,len:3,w:2,ground:1})],
['All one way','Every stroke slants the same way.',strokes({step:3,len:4,w:2,dir:3,ground:1})],
['Long and flat','Long horizontal strokes.',strokes({step:4,len:7,w:2,dir:0,ground:1})],
['Dabs on flat colour','Small dabs, and a clean ground.',strokes({step:3,len:1,w:2,dir:0})],
['Robot, painted','The robot in strokes.',strokes({step:3,len:3,w:2,ground:1}),R]]);
/* ================= 11 */
add('Mixed by your eye','Two or three colours side by side that blend from a distance.',[
['Every step blended','Evenly spread pixels carry one colour into the next.',each((q,A,i,x,y)=>A.m[i]?S(q)[Math.min(S(q).length-1,F(A.u[i]*(S(q).length-1.2)+rk(x,y)))]:G(q)[0])],
['Unlikely pairs','Each tone is made from two colours that should not go together.',each((q,A,i,x,y)=>{if(!A.m[i])return G(q)[0];const k=A.u[i]*4|0;return rk(x,y)<.5?sc(q,k):sc(q,k+3)})],
['Only three inks','Three colours make everything.',each((q,A,i,x,y)=>{if(!A.m[i])return G(q)[0];const v=A.u[i]*2+rk(x,y);return v<1?dark(q):v<2?mc(q,2):pale(q)})],
['Into the ground','The subject melts into the ground at its edges.',each((q,A,i,x,y)=>{const d=dist(q,i);return rk(x,y)<.5-d*.09?(A.m[i]?co(S(q),A.u[i]):mc(q,x*.05)):G(q)[0]})],
['In clusters','The mix is made of small two pixel blocks.',each((q,A,i,x,y)=>{const j=at(q,(x>>1)*2,(y>>1)*2);return A.m[j]?S(q)[Math.min(S(q).length-1,F(A.u[j]*(S(q).length-1.2)+rk(x>>1,y>>1)))]:G(q)[0]}),{rows:76}]]);
/* ================= 12 */
const lines=(n,f,o={})=>q=>{const A=soft(q,o.r??2),B=o.boil?F(q.t*4):0;all(q,(i,x,y)=>{const X=x+(o.boil?(nz(x*.3+B*7,y*.3)-.5)*3:0),Y=y+(o.boil?(nz(x*.3,y*.3+B*7)-.5)*3:0),a=lv(A,at(q,X,Y),n),b=lv(A,at(q,X+1,Y),n),c=lv(A,at(q,X,Y+1),n);q.a[i]=f(q,a,a!==b||a!==c,Math.max(a,b,c),i,x,y)})};
add('Drawn','Only lines. No shading at all.',[
['One line colour each','Every level of light has its own line.',lines(4,(q,a,e,m)=>e?mc(q,m):G(q)[0]),{rows:76}],
['Restless line','The line is redrawn four times a second, like hand animation.',lines(3,(q,a,e,m)=>e?mc(q,m):G(q)[0],{boil:1}),{rows:76}],
['Line and one fill','A single flat colour under the drawing.',lines(3,(q,a,e)=>e?ink(q):a>1?mc(q,2):a?mc(q,1):G(q)[0]),{rows:76}],
['Outline only','Just the outside edge, three pixels thick.',each((q,A,i)=>{const d=dist(q,i);return d<=0&&d>-3||d>0&&d<1.2?mc(q,2):A.m[i]?G(q)[1]:G(q)[0]}),{rows:76}],
['Robot, drawn','The robot as a line drawing.',lines(3,(q,a,e,m)=>e?mc(q,m):G(q)[0],{r:1}),{rows:76,...R}]]);
/* ================= 13 */
const glow=(w,f)=>each((q,A,i,x,y)=>{const d=Math.abs(dist(q,i));return f(q,d,A,i,rk(x,y),dist(q,i))});
add('Glow','Light leaking out from the edges, made only of whole pixels.',[
['Neon edge','A bright edge with a glow on both sides.',glow(0,(q,d,A,i,h)=>d<1.5?pale(q):h<.95-d*.11?mc(q,2):A.m[i]?G(q)[1]:G(q)[0])],
['Two coloured glow','One colour outside, another inside.',glow(0,(q,d,A,i,h,s)=>d<1.5?pale(q):h<1-d*.1?(s>0?mc(q,1):mc(q,3)):G(q)[0])],
['Glow in rings','The glow falls off in flat steps.',glow(0,(q,d,A,i,h,s)=>s<=0?co(S(q),A.u[i]):d<3?pale(q):d<6?mc(q,3):d<10?mc(q,2):d<15?mc(q,1):G(q)[0])],
['Lit from behind','A plain dark subject with the light behind it.',glow(0,(q,d,A,i,h,s)=>s<=0?dark(q):h<1.15-d*.055?mc(q,3-(d/7|0)):G(q)[0])],
['Robot glow','A neon edge on the robot.',glow(0,(q,d,A,i,h)=>d<1.2?pale(q):h<.95-d*.16?mc(q,2):A.m[i]?G(q)[1]:G(q)[0]),R]]);
/* ================= 14 */
const marb=(x,y,t,k=1)=>{const a=nz(x*.045*k+t,y*.06*k)*5,b=nz(x*.05*k+9,y*.05*k+a*.6-t);return nz(x*.03*k+a*.7,y*.05*k+b*2.2)};
add('Marbling','Colours pulled through each other like ink on water.',[
['Marbled ground','The subject is plain and the ground is marbled.',each((q,A,i,x,y)=>A.m[i]?two(q,A,i):mc(q,marb(x,y,q.t*.03)*9))],
['Marbled subject','A flat ground, and all the movement inside.',each((q,A,i,x,y)=>A.m[i]?sc(q,marb(x,y,q.t*.04,1.6)*12+A.u[i]*2):G(q)[0])],
['The picture, stirred','The picture itself is dragged through the ink.',each((q,A,i,x,y)=>{const a=nz(x*.05+q.t*.05,y*.05)*TAU*1.4;return pic(q,A,at(q,x+Math.cos(a)*7,y+Math.sin(a)*7))})],
['Close shades','A quiet marbled ground behind full colour.',each((q,A,i,x,y)=>A.m[i]?co(S(q),A.u[i]):G(q)[mod(F(marb(x,y,q.t*.03)*10),3)])],
['Robot, marbled','The robot full of ink.',each((q,A,i,x,y)=>A.m[i]?sc(q,marb(x,y,q.t*.04,1.8)*12+A.u[i]*2):G(q)[0]),R]]);
/* ================= 15 */
/* two chemicals that chase each other: stripes, spots and coral. The pattern is grown over the whole frame first, so it is there from the start, then keeps growing with the light */
const react=(s,c,r,feed,kill,bl)=>{const u=s.u.slice(),v=s.v.slice();for(let y=0,i=0;y<r;y++)for(let x=0;x<c;x++,i++){const a=x?i-1:i,b=x<c-1?i+1:i,d=y?i-c:i,e=y<r-1?i+c:i,uv=u[i]*v[i]*v[i],f=bl?feed+(bl[i]-.3)*.012:feed;s.u[i]=clamp(u[i]+.19*(u[a]+u[b]+u[d]+u[e]-4*u[i])-uv+f*(1-u[i]));s.v[i]=clamp(v[i]+.085*(v[a]+v[b]+v[d]+v[e]-4*v[i])+uv-(f+kill)*v[i])}};
const grow=(id,feed,kill)=>q=>keep(q,'rd'+id,()=>{const g=once(q,'rd'+id,(c,r)=>{const n=c*r,s={u:new Float32Array(n).fill(1),v:new Float32Array(n)};for(let i=0;i<n;i++)if(hash(i%c>>2,(i/c|0)>>2,5)>.72){s.v[i]=.35;s.u[i]=.5}for(let k=0;k<1400;k++)react(s,c,r,feed,kill);return s});return{u:g.u.slice(),v:g.v.slice(),stay:1}},s=>{for(let g=0;g<5;g++)react(s,q.c,q.r,feed,kill,q.X.bl)});
const rd=(g,f)=>q=>{const s=g(q),A=soft(q);all(q,(i,x,y)=>q.a[i]=f(q,A,i,s.v[i]>.2,s.v[i],x,y))};
add('Grown patterns','Stripes and spots that grow live inside the subject, the way they do on animals.',[
['Zebra','Stripes in two colours that change with the light.',rd(grow('a',.037,.06),(q,A,i,on)=>A.m[i]?on?dark(q):co(S(q).slice(1),A.u[i]):G(q)[0])],
['Spots','Spots instead of stripes.',rd(grow('b',.03,.062),(q,A,i,on)=>A.m[i]?on?pale(q):co(S(q),A.u[i]*.8):G(q)[0])],
['Coral on the ground','The pattern grows round the subject.',rd(grow('c',.045,.061),(q,A,i,on)=>A.m[i]?co(S(q),A.u[i]):on?mc(q,1):G(q)[0])],
['Three colours deep','The pattern has a soft middle step.',rd(grow('a',.037,.06),(q,A,i,on,v)=>A.m[i]?v>.27?mc(q,3):v>.14?mc(q,1):mc(q,0):G(q)[0])],
['Robot, zebra','Stripes growing on the robot.',rd(grow('a',.037,.06),(q,A,i,on)=>A.m[i]?on?dark(q):co(S(q).slice(1),A.u[i]):G(q)[0]),R]]);
/* ================= 16 */
add('Simple rules','Every pixel only looks at its neighbours, and patterns appear.',[
['Triangles from below','A one line rule draws triangles under the subject.',q=>{const A=soft(q),c=q.c;let p=new Uint8Array(c);for(let y=0;y<q.r;y++){const n=new Uint8Array(c);for(let x=0;x<c;x++){const i=y*c+x,l=x?p[x-1]:0,r=x<c-1?p[x+1]:0;n[x]=A.m[i]?(hash(x,3)>.86?1:0):l^r;q.a[i]=A.m[i]?co(S(q),A.u[i]):n[x]?mc(q,y*.12):G(q)[0]}p=n}}],
['Growing crystals','Colour creeps outwards from the subject one neighbour at a time.',q=>{const A=soft(q),s=keep(q,'cr',()=>({a:new Uint8Array(q.n)}),s=>{const o=s.a.slice();for(let i=0;i<q.n;i++){const x=i%q.c;if(A.m[i]){s.a[i]=1;continue}let b=0;for(const j of[x?i-1:-1,x<q.c-1?i+1:-1,i-q.c,i+q.c])if(j>=0&&j<q.n&&o[j]&&(b===0||o[j]<b))b=o[j];s.a[i]=o[i]?(hash(i,q.Z.tick)>.97?0:o[i]):b&&b<11&&hash(i,q.Z.tick,2)>.55?b+1:0}});all(q,i=>q.a[i]=A.m[i]?co(S(q),A.u[i]):s.a[i]?mc(q,s.a[i]/3):G(q)[0])}],
['Chasing colours','Each colour eats the one before it, forever.',q=>{const A=soft(q),n=7,s=keep(q,'cy',()=>({stay:1,a:Uint8Array.from({length:q.n},(_,i)=>hash(i%q.c>>1,(i/q.c|0)>>1,4)*n)}),s=>{for(let g=0;g<2;g++){const o=s.a.slice();for(let i=0;i<q.n;i++){const x=i%q.c,w=(o[i]+1)%n;if(x&&o[i-1]===w||x<q.c-1&&o[i+1]===w||i>=q.c&&o[i-q.c]===w||i<q.n-q.c&&o[i+q.c]===w)s.a[i]=w}}});all(q,i=>q.a[i]=A.m[i]?sc(q,s.a[i]):G(q)[0])}],
['Life','Movement sets off the Game of Life around the subject.',q=>{const A=soft(q),s=keep(q,'li',()=>({stay:1,a:new Uint8Array(q.n),g:new Uint8Array(q.n)}),s=>{const o=s.a.slice();for(let y=0,i=0;y<q.r;y++)for(let x=0;x<q.c;x++,i++){let n=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if((a||b)&&x+a>=0&&x+a<q.c&&y+b>=0&&y+b<q.r)n+=o[i+a+b*q.c];const edge=q.X.out[i]===1&&hash(i,q.Z.tick)>.7;s.a[i]=A.m[i]?0:edge||(o[i]?n===2||n===3:n===3)?1:0;s.g[i]=s.a[i]?Math.min(250,s.g[i]+1):0}});all(q,i=>q.a[i]=A.m[i]?co(S(q),A.u[i]):s.a[i]?mc(q,s.g[i]/3):G(q)[0])}],
['Robot, chasing colours','The same rule inside the robot.',q=>{const A=soft(q),n=7,s=keep(q,'cy',()=>({stay:1,a:Uint8Array.from({length:q.n},(_,i)=>hash(i%q.c>>1,(i/q.c|0)>>1,4)*n)}),s=>{const o=s.a.slice();for(let i=0;i<q.n;i++){const x=i%q.c,w=(o[i]+1)%n;if(x&&o[i-1]===w||x<q.c-1&&o[i+1]===w||i>=q.c&&o[i-q.c]===w||i<q.n-q.c&&o[i+q.c]===w)s.a[i]=w}});all(q,i=>q.a[i]=A.m[i]?sc(q,s.a[i]):G(q)[0])},R]]);
/* ================= 17 */
const sand=(id,spawn,start)=>q=>{const A=soft(q);return[A,keep(q,'sa'+id,o=>({stay:!start,a:start&&o?.pic?o.pic:new Uint8Array(q.n),pic:null}),s=>{const{c,r,n}=q,a=s.a;for(let g=0;g<3;g++){for(let x=0;x<c;x++)if(a[n-c+x]&&hash(x,q.Z.tick,g)>(start?.95:.985))a[n-c+x]=0;for(let y=r-2;y>=0;y--)for(let k=0;k<c;k++){const x=(y+g)%2?k:c-1-k,i=y*c+x;if(!a[i])continue;if(A.m[i]&&!start){a[i]=0;continue}const f=j=>!a[j]&&(start||!A.m[j]);const l=hash(i,q.Z.tick)>.5?1:-1;let j=i+c;if(!f(j)){j=x+l>=0&&x+l<c&&f(i+c+l)?i+c+l:x-l>=0&&x-l<c&&f(i+c-l)?i+c-l:-1}if(j>=0){a[j]=a[i];a[i]=0}}spawn&&spawn(q,a,A,g)}if(start&&!q.Z.cut){s.pic||=new Uint8Array(n);for(let i=0;i<n;i++)s.pic[i]=A.m[i]?1+F(clamp(A.u[i],0,.999)*S(q).length):0}})]};
add('Falling sand','Loose grains that fall, pile up and slide off things.',[
['Coloured sand','Sand pours over the subject and slides off.',q=>{const[A,s]=sand('a',(q,a,A,g)=>{for(let x=0;x<q.c;x++)if(hash(x,q.Z.tick,g)>.8)a[x]=1+F(mod(x/q.c*S(q).length*2+q.t*.3,S(q).length))})(q);all(q,i=>q.a[i]=A.m[i]?two(q,A,i):s.a[i]?sc(q,s.a[i]-1):G(q)[0])}],
['The last shot collapses','At every cut the old picture falls down as sand.',q=>{const[A,s]=sand('b',0,1)(q);all(q,i=>q.a[i]=s.a[i]?sc(q,s.a[i]-1):A.m[i]?co(S(q),A.u[i]):G(q)[0])}],
['Snow','One pale colour settles on everything.',q=>{const[A,s]=sand('c',(q,a)=>{for(let x=0;x<q.c;x++)if(hash(x,q.Z.tick,9)>.9)a[x]=1})(q);all(q,i=>q.a[i]=A.m[i]?co(S(q),A.u[i]*.86):s.a[i]?pale(q):G(q)[0])}],
['Crumbling','Whatever moves drops grains.',q=>{const[A,s]=sand('d',(q,a,A)=>{for(let i=0;i<q.n;i++)if(!A.m[i]&&!a[i]&&q.X.out[i]<=1.1&&q.Z.long[i]>.12&&hash(i,q.Z.tick)>.82)a[i]=1+(i%q.c/9|0)%S(q).length})(q);all(q,i=>q.a[i]=A.m[i]?co(S(q),A.u[i]):s.a[i]?sc(q,s.a[i]-1):G(q)[0])}],
['Robot in the sand','Coloured sand pouring over the robot.',q=>{const[A,s]=sand('a',(q,a,A,g)=>{for(let x=0;x<q.c;x++)if(hash(x,q.Z.tick,g)>.8)a[x]=1+F(mod(x/q.c*S(q).length*2+q.t*.3,S(q).length))})(q);all(q,i=>q.a[i]=A.m[i]?two(q,A,i):s.a[i]?sc(q,s.a[i]-1):G(q)[0])},R]]);
/* ================= 18 */
const tide=(q,x,k=0)=>q.r*(.5+.34*Math.sin(q.t*.55+k))+Math.sin(x*.16+q.t*1.6+k)*1.8+Math.sin(x*.07-q.t+k)*1.6;
add('Filling up','A level rises and falls through the picture like water in a tank.',[
['Colour below the line','Quiet above, full colour below.',each((q,A,i,x,y)=>{const d=y-tide(q,x);return Math.abs(d)<.8?pale(q):d>0?pic(q,A,i):hush(q,A,i)})],
['Two worlds','A different palette under water.',each((q,A,i,x,y)=>pic(q,A,i,y>tide(q,x)?1:0)),{two:1}],
['Inside the subject','Only the subject fills, in three layers.',each((q,A,i,x,y)=>{if(!A.m[i])return G(q)[0];const d=y-tide(q,x);return d<0?G(q)[2]:d<7?mc(q,3):d<17?mc(q,1):mc(q,2)})],
['The ground fills','The level rises behind the subject.',each((q,A,i,x,y)=>{if(A.m[i])return co(S(q),A.u[i]);const d=y-tide(q,x);return d<0?G(q)[0]:d<1.4?pale(q):mc(q,1+(d/9|0))})],
['Robot, filling up','The robot fills in three layers.',each((q,A,i,x,y)=>{if(!A.m[i])return G(q)[0];const d=y-tide(q,x);return d<0?G(q)[2]:d<7?mc(q,3):d<17?mc(q,1):mc(q,2)}),R]]);
/* ================= 19 */
const flow=(field,f)=>q=>{const A=soft(q),b=q.X.bl;all(q,(i,x,y)=>{let s=0,n=0;for(const g of[1,-1]){let X=x,Y=y;for(let k=0;k<7;k++){const[a,c]=field(q,b,X,Y);X+=a*g;Y+=c*g;if(X<0||Y<0||X>=q.c||Y>=q.r)break;s+=rk(X|0,(Y|0)+3);n++}}q.a[i]=f(q,A,i,n?clamp((s/n-.5)*2.4+.5,0,.999):.5,x,y)})};
const contour=(q,b,x,y)=>{const i=at(q,x,y),gx=b[at(q,x+1,y)]-b[at(q,x-1,y)],gy=b[at(q,x,y+1)]-b[at(q,x,y-1)],l=Math.hypot(gx,gy);return l<.002?[1,0]:[-gy/l,gx/l]};
add('Flow lines','Streaks that run along the shape of things, like combed hair or a weather chart.',[
['Combed','Streaks follow the edges, two colours in each.',flow(contour,(q,A,i,v)=>{const c=pic(q,A,i);return v>.5?c:A.m[i]?nx(q,c):G(q)[1]})],
['Threads of colour','Every streak has its own colour.',flow(contour,(q,A,i,v)=>A.m[i]?co(S(q),v):G(q)[v>.5?0:1])],
['In a breeze','Streaks follow a slow wind instead.',flow((q,b,x,y)=>{const a=nz(x*.035+q.t*.05,y*.045)*TAU*1.5;return[Math.cos(a),Math.sin(a)]},(q,A,i,v)=>{const c=pic(q,A,i);return v>.5?c:A.m[i]?nx(q,c):G(q)[2]})],
['Round and round','Streaks circle the middle of the subject.',flow((q,b,x,y)=>{const[X,Y]=ctr(q),a=Math.atan2(y-Y,x-X);return[-Math.sin(a),Math.cos(a)]},(q,A,i,v)=>A.m[i]?co(S(q),A.u[i]*.6+v*.4):v>.55?mc(q,1):G(q)[0])],
['Robot, combed','Streaks along the robot.',flow(contour,(q,A,i,v)=>{const c=pic(q,A,i);return v>.5?c:A.m[i]?nx(q,c):G(q)[1]}),R]]);
/* ================= 20 */
const tru=(N,w,f,flip)=>each((q,A,i,x,y)=>{const X=F(x/N),Y=F(y/N),a=mod(x,N)+.5,b=mod(y,N)+.5,j=at(q,X*N+N/2,Y*N+N/2),h=flip?flip(q,X,Y,A,j):hash(X,Y,2)>.5,p=h?a:N-a,d=Math.min(Math.abs(Math.hypot(p,b)-N/2),Math.abs(Math.hypot(N-p,N-b)-N/2));return f(q,A,j,d<w,Math.hypot(p,b)<N/2||Math.hypot(N-p,N-b)<N/2,(X+Y+(h?1:0))%2,i)});
add('Curved tiles','One tile with two curves on it, turned at random, makes endless loops.',[
['Loops','Coloured loops on the subject, quiet ones behind.',tru(8,1.1,(q,A,j,on)=>A.m[j]?on?co(S(q),A.u[j]):G(q)[1]:on?G(q)[2]:G(q)[0]),{rows:72}],
['Fat loops','Thicker lines.',tru(10,2.1,(q,A,j,on)=>A.m[j]?on?co(S(q),A.u[j]):dark(q):on?G(q)[1]:G(q)[0]),{rows:72}],
['Two sided','The space either side of each loop is filled in.',tru(8,0,(q,A,j,on,inn,s)=>{const k=inn^s;return A.m[j]?k?co(S(q),A.u[j]):nx(q,co(S(q),A.u[j]),2):k?G(q)[1]:G(q)[0]}),{rows:72}],
['Turning tiles','Tiles keep turning, so loops open and close.',tru(8,1.2,(q,A,j,on)=>A.m[j]?on?pale(q):co(S(q),A.u[j]):on?G(q)[2]:G(q)[0],(q,X,Y)=>hash(X,Y,F(q.t*.5+hash(X,Y)*3))>.5),{rows:72}],
['Robot loops','Loops on the robot.',tru(6,1,(q,A,j,on)=>A.m[j]?on?co(S(q),A.u[j]):G(q)[1]:on?G(q)[2]:G(q)[0]),{rows:72,...R}]]);
/* ================= 21 */
const maze=(q,u)=>once(q,'mz'+u,(c,r)=>{const W=Math.ceil(c/u/2)+1,H=Math.ceil(r/u/2)+1,open=new Set(),seen=new Uint8Array(W*H),st=[(H>>1)*W+(W>>1)];seen[st[0]]=1;let n=0;while(st.length){const o=st[st.length-1],x=o%W,y=o/W|0,N=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>x+a>=0&&x+a<W&&y+b>=0&&y+b<H&&!seen[(y+b)*W+x+a]);if(!N.length){st.pop();continue}const[a,b]=N[hash(o,n++,3)*N.length|0],e=(y+b)*W+x+a;seen[e]=1;open.add((y*2+b)*999+x*2+a);st.push(e)}const w=new Uint8Array(c*r),X=i=>(i%c)/u|0,Y=i=>(i/c|0)/u|0;for(let i=0;i<c*r;i++){const x=X(i),y=Y(i);w[i]=x%2===0&&y%2===0||open.has(y*999+x)?0:1}const d=new Int16Array(c*r).fill(-1),s=(r>>1)*c+(c>>1);let Q=[];for(let k=0;k<c*r;k++){const i=(s+k)%(c*r);if(!w[i]){Q=[i];d[i]=0;break}}for(let k=0;k<Q.length;k++){const i=Q[k],x=i%c;for(const j of[x?i-1:-1,x<c-1?i+1:-1,i-c,i+c])if(j>=0&&j<c*r&&!w[j]&&d[j]<0){d[j]=d[i]+1;Q.push(j)}}return{w,d}});
add('Mazes','A real maze over the whole frame. Every path connects.',[
['Picture in the paths','The paths carry the colour, the walls are ground.',q=>{const M=maze(q,2),A=soft(q);all(q,i=>q.a[i]=M.w[i]?(A.m[i]?dark(q):G(q)[0]):A.m[i]?co(S(q),A.u[i]):G(q)[2])},{rows:76}],
['Coloured by distance','Colour shows how far each spot is from the middle.',q=>{const M=maze(q,2),A=soft(q);all(q,i=>q.a[i]=M.w[i]?G(q)[0]:A.m[i]?sc(q,M.d[i]/22-q.t*.6+400):G(q)[1])},{rows:76}],
['Fine maze','One pixel wide paths.',q=>{const M=maze(q,1),A=soft(q);all(q,i=>q.a[i]=M.w[i]?G(q)[0]:A.m[i]?co(S(q),A.u[i]):G(q)[1])},{rows:64}],
['Large maze','Wide paths, solid colour.',q=>{const M=maze(q,4),A=soft(q);all(q,i=>q.a[i]=M.w[i]?G(q)[0]:A.m[i]?co(S(q),A.u[i]):G(q)[2])},{rows:84}],
['Robot maze','The robot found in a maze.',q=>{const M=maze(q,1),A=soft(q);all(q,i=>q.a[i]=A.m[i]?M.w[i]?dark(q):co(S(q),A.u[i]):M.w[i]?G(q)[0]:G(q)[1])},R]]);
/* ================= 22 */
const hil=q=>once(q,'hil',(c,r)=>{const o=new Uint16Array(c*r);for(let y=0;y<r;y++)for(let x=0;x<c;x++){let X=x,Y=y,d=0;for(let s=64;s>0;s>>=1){const a=X&s?1:0,b=Y&s?1:0;d+=s*s*((3*a)^b);if(!b){if(a){X=127-X;Y=127-Y}[X,Y]=[Y,X]}}o[y*c+x]=d}return o});
const runs=(q,L)=>{const H=hil(q),A=soft(q),n=Math.ceil(16384/L),m=new Float32Array(n),u=m.slice(),k=m.slice();for(let i=0;i<q.n;i++){const j=H[i]/L|0;k[j]++;if(A.m[i]){m[j]++;u[j]+=A.u[i]}}return[H,j=>m[j]/k[j]>.5,j=>u[j]/(m[j]||1)]};
add('One line that visits every pixel','A folded path crosses the whole frame without ever crossing itself.',[
['In lengths of sixty four','The picture averaged along the path. Shapes nobody would draw.',q=>{const[H,m,u]=runs(q,64);all(q,i=>{const j=H[i]/64|0;q.a[i]=m(j)?co(S(q),u(j)):G(q)[j%2?0:1]})}],
['In lengths of sixteen','Shorter lengths, so more detail.',q=>{const[H,m,u]=runs(q,16);all(q,i=>{const j=H[i]/16|0;q.a[i]=m(j)?co(S(q),u(j)):G(q)[0]})}],
['Odd lengths','Lengths of forty one, so nothing lines up.',q=>{const[H,m,u]=runs(q,41);all(q,i=>{const j=H[i]/41|0;q.a[i]=m(j)?sc(q,j*3+(u(j)*2|0)):G(q)[j%3]})}],
['Colour running along it','Colours travel along the path through the subject.',q=>{const H=hil(q),A=soft(q);all(q,i=>q.a[i]=A.m[i]?sc(q,H[i]/90-q.t*1.2+300):G(q)[0])}],
['Robot along the path','Lengths of sixteen on the robot.',q=>{const[H,m,u]=runs(q,16);all(q,i=>{const j=H[i]/16|0;q.a[i]=m(j)?co(S(q),u(j)):G(q)[0]})},R]]);
/* ================= 23 */
const tet=(q,u)=>once(q,'te'+u,(c,r)=>{const W=Math.ceil(c/u),H=Math.ceil(r/u),g=new Int16Array(W*H).fill(-1);let id=0;const order=Array.from({length:W*H},(_,i)=>i);for(const o of order){if(g[o]>=0)continue;const cells=[o];g[o]=id;for(let k=0;k<3;k++){const N=[];for(const p of cells){const x=p%W;for(const j of[x?p-1:-1,x<W-1?p+1:-1,p-W,p+W])if(j>=0&&j<W*H&&g[j]<0)N.push(j)}if(!N.length)break;const p=N[hash(id,k,6)*N.length|0];g[p]=id;cells.push(p)}id++}const m=new Int16Array(c*r),e=new Uint8Array(c*r);for(let i=0;i<c*r;i++)m[i]=g[((i/c|0)/u|0)*W+((i%c)/u|0)];for(let i=0;i<c*r;i++){const x=i%c;e[i]=x<c-1&&m[i+1]!==m[i]||i+c<c*r&&m[i+c]!==m[i]?1:0}return{m,e,n:id}});
const pieces=(u,f)=>q=>{const M=tet(q,u),A=soft(q),n=M.n,m=new Float32Array(n),v=m.slice(),k=m.slice();for(let i=0;i<q.n;i++){const j=M.m[i];k[j]++;if(A.m[i]){m[j]++;v[j]+=A.u[i]}}all(q,i=>{const j=M.m[i];q.a[i]=f(q,m[j]/k[j]>.45,v[j]/(m[j]||1),j,M.e[i])})};
add('Falling blocks','The frame tiled with pieces made from four squares.',[
['With gaps','Every piece one colour, a thin gap between.',pieces(4,(q,m,u,j,e)=>e?G(q)[0]:m?co(S(q),u):G(q)[1]),{rows:80}],
['Every piece different','Colours by piece, not by light.',pieces(4,(q,m,u,j)=>m?sc(q,j*5):G(q)[0]),{rows:80}],
['Tiny pieces','Half the size.',pieces(2,(q,m,u,j)=>m?co(S(q),u*.8+hash(j,2)*.2):G(q)[hash(j,3)>.5?0:1]),{rows:72}],
['Large pieces','Twice the size with a dark line.',pieces(7,(q,m,u,j,e)=>e?ink(q):m?co(S(q),u):G(q)[j%3]),{rows:84}],
['Robot in blocks','The robot in small pieces.',pieces(3,(q,m,u,j,e)=>e?G(q)[0]:m?co(S(q),u):G(q)[0]),{rows:80,...R}]]);
/* ================= 24 */
const kd=(q,min,lim)=>{const A=soft(q),Z=q.Z,id='kd'+min;Z[id]||=new Map();const on=Z[id],R0=[],go=(x,y,w,h,k)=>{let s=0,t=0,n=0,m=0,u=0;for(let b=y;b<Math.min(q.r,y+h);b+=1)for(let a=x;a<Math.min(q.c,x+w);a+=1){const i=b*q.c+a,v=val(A,i);s+=v;t+=v*v;n++;if(A.m[i]){m++;u+=A.u[i]}}const sd=Math.sqrt(Math.max(0,t/n-(s/n)**2)),was=on.get(k),big=w>h,L=big?w:h,cut=L>=min*2&&sd>(was?lim*.75:lim);on.set(k,cut);if(!cut){R0.push([x,y,w,h,m/n>.5,u/(m||1),k]);return}const p=Math.round(L*(.36+hash(k,5)*.28));if(big){go(x,y,p,h,k*2);go(x+p,y,w-p,h,k*2+1)}else{go(x,y,w,p,k*2);go(x,y+p,w,h-p,k*2+1)}};go(0,0,q.c,q.r,1);return R0};
const mond=(min,lim,f)=>q=>{for(const[x,y,w,h,m,u,k]of kd(q,min,lim))box(q,x,y,w,h,(i,a,b)=>q.a[i]=f(q,m,u,k,a===w-1&&x+w<q.c||b===h-1&&y+h<q.r))};
add('Divided rectangles','The frame is cut into rectangles, again and again, wherever there is something to see.',[
['With lines','Flat colour with one strong line between.',mond(4,.1,(q,m,u,k,e)=>e?ink(q):m?co(S(q),u):G(q)[k%7===0?2:0]),{rows:72}],
['Few and large','Stops dividing early.',mond(9,.15,(q,m,u,k,e)=>e?pale(q):m?co(S(q),u):G(q)[k%3]),{rows:72}],
['No lines','Only blocks of colour.',mond(3,.09,(q,m,u,k)=>m?co(S(q),u):G(q)[k%3]),{rows:66}],
['A different colour each','Colours go by rectangle, not by light.',mond(5,.11,(q,m,u,k,e)=>e?G(q)[0]:m?sc(q,k*3+(k>>3)):G(q)[1]),{rows:72}],
['Robot, divided','The robot in rectangles.',mond(3,.1,(q,m,u,k,e)=>e?ink(q):m?co(S(q),u):G(q)[0]),{rows:76,...R}]]);
/* ================= 25 */
const pack=(q,big,small)=>once(q,'pk'+big+small,(c,r)=>{const C=[];let n=0;for(let R=big;R>=small;R-=.5)for(let k=0;k<260;k++){const x=hash(n,1)*c,y=hash(n,2)*r;n++;if(C.every(o=>Math.hypot(o[0]-x,o[1]-y)>o[2]+R+.4))C.push([x,y,R])}const id=new Int16Array(c*r).fill(-1),d=new Float32Array(c*r);C.forEach(([X,Y,R],k)=>{for(let y=Math.max(0,F(Y-R));y<=Math.min(r-1,Y+R);y++)for(let x=Math.max(0,F(X-R));x<=Math.min(c-1,X+R);x++){const e=Math.hypot(x+.5-X,y+.5-Y);if(e<=R){id[y*c+x]=k;d[y*c+x]=e/R}}});return{C,id,d}});
const bub=(a,b,f)=>q=>{const K=pack(q,a,b),A=soft(q);all(q,i=>{const k=K.id[i];if(k<0){q.a[i]=G(q)[0];return}const o=K.C[k],j=at(q,o[0],o[1]);q.a[i]=f(q,A.m[j],A.u[j],K.d[i],k,A,i)})};
add('Packed circles','Circles of every size squeezed together without touching.',[
['Flat circles','One colour each.',bub(8,1.5,(q,m,u)=>m?co(S(q),u):G(q)[1]),{rows:80}],
['Circles in circles','Each one has two more inside.',bub(9,2,(q,m,u,d)=>{const c=m?co(S(q),u):0;return m?d>.66?c:d>.33?nx(q,c,2):nx(q,c,4):G(q)[d>.6?1:2]}),{rows:80}],
['Breathing','They grow and shrink a little, out of step.',bub(8,2,(q,m,u,d,k)=>d<.72+.28*Math.sin(q.t*1.2+k)?(m?co(S(q),u):G(q)[2]):G(q)[0]),{rows:80}],
['The picture inside','Each circle is a small window onto the film.',bub(9,1.5,(q,m,u,d,k,A,i)=>A.m[i]?co(S(q),A.u[i]):G(q)[2]),{rows:80}],
['Robot in circles','The robot, packed.',bub(6,1.5,(q,m,u)=>m?co(S(q),u):G(q)[1]),{rows:80,...R}]]);
/* ================= 26 */
const hexa=(s,x,y)=>{const qx=(x*Math.sqrt(3)/3-y/3)/s,rz=y*2/3/s;let a=Math.round(qx),b=Math.round(rz),c=Math.round(-qx-rz);const da=Math.abs(a-qx),db=Math.abs(b-rz),dc=Math.abs(c+qx+rz);if(da>db&&da>dc)a=-b-c;else if(db>dc)b=-a-c;const X=s*Math.sqrt(3)*(a+b/2),Y=s*1.5*b,dx=x-X,dy=y-Y;return[X,Y,Math.max(Math.abs(dx)*2/Math.sqrt(3),Math.abs(dx)/Math.sqrt(3)+Math.abs(dy))/s,a,b,dx,dy]};
const hx=(s,f)=>each((q,A,i,x,y)=>{const h=hexa(s,x+.5,y+.5),j=at(q,h[0],h[1]);return f(q,A.m[j],A.u[j],h)});
add('Hexagons','Six sided cells instead of square ones.',[
['Flat cells','One colour in each.',hx(4.5,(q,m,u,h)=>m?co(S(q),u):G(q)[mod(h[3]-h[4],3)]),{rows:76}],
['With gaps','Separate cells on a flat ground.',hx(5,(q,m,u,h)=>h[2]>.84?G(q)[0]:m?co(S(q),u):G(q)[1]),{rows:80}],
['Rings','A second colour in the middle.',hx(6,(q,m,u,h)=>{const c=m?co(S(q),u):0;return m?h[2]>.55?c:nx(q,c,2):h[2]>.9?G(q)[1]:G(q)[0]}),{rows:80}],
['Large cells','Very few, nearly abstract.',hx(9,(q,m,u,h)=>h[2]>.93?ink(q):m?co(S(q),u):G(q)[0]),{rows:80}],
['Robot cells','The robot in hexagons.',hx(3.6,(q,m,u,h)=>m?co(S(q),u):G(q)[0]),{rows:80,...R}]]);
/* ================= 27 */
const cube=(s,f)=>hx(s,(q,m,u,h)=>{const a=Math.atan2(h[6],h[5]),k=a>-Math.PI/6&&a<=Math.PI/2?2:a>Math.PI/2||a<=-Math.PI*5/6?1:0;return f(q,m,u,k,h)}),fc=(q,c,k)=>{const i=S(q).indexOf(c);return i<0?c:q.K.fam[i][[3,2,1][k]]};
add('Cubes','The same cells split in three, so every one becomes a small cube.',[
['Solid subject','Cubes on the subject, flat ground.',cube(6,(q,m,u,k)=>m?fc(q,co(S(q),u),k):G(q)[0]),{rows:80}],
['Cubes everywhere','The ground is cubes too, in close shades.',cube(6,(q,m,u,k)=>m?fc(q,co(S(q),u),k):G(q)[k]),{rows:80}],
['Three flat colours','Each side of the cube is a different colour from the set.',cube(7,(q,m,u,k)=>m?[pale(q),co(S(q),u),dark(q)][k]:G(q)[0]),{rows:80}],
['Large cubes','Big enough to feel like blocks.',cube(11,(q,m,u,k)=>m?fc(q,co(S(q),u),k):G(q)[k]),{rows:84}],
['Robot cubes','The robot in small cubes.',cube(4.5,(q,m,u,k)=>m?fc(q,co(S(q),u),k):G(q)[0]),{rows:84,...R}]]);
/* ================= 28 */
const tile=(t,f)=>each((q,A,i,x,y)=>{const[X,Y,e,k]=t(x,y),j=at(q,X,Y);return f(q,A.m[j],A.u[j],e,k,A,j)});
add('Old tilings','Patterns from roofs, floors and bathrooms.',[
['Fish scales','Overlapping round scales.',tile((x,y)=>{for(let r=F(y/4)+1;r>=F(y/4)-1;r--){const o=mod(r,2)*4,X=F((x+o)/8)*8-o+4,Y=r*4,d=Math.hypot(x-X+.5,y-Y);if(d<4.6&&y>=Y)return[X,Y+2,d>3.6,r]}return[x,y,0,0]},(q,m,u,e,k)=>e?m?dark(q):G(q)[1]:m?co(S(q),u):G(q)[0]),{rows:76}],
['Parquet','Blocks laid in a zigzag.',tile((x,y)=>{const s=4,X=F(x/s),Y=F(y/s),k=mod(X-Y,4),v=k<2;return v?[(X-k+1)*s,Y*s+2,mod(y,s)===3||k===1&&mod(x,s)===3,0]:[X*s+2,(Y-(3-k)+1)*s,mod(x,s)===3||k===2&&mod(y,s)===3,1]},(q,m,u,e,k)=>e?G(q)[0]:m?k?co(S(q),u):nx(q,co(S(q),u)):G(q)[k?1:2]),{rows:76}],
['Argyle','Tall diamonds.',tile((x,y)=>{const a=F(x/12+y/18),b=F(x/12-y/18);return[(a+b+1)*6,(a-b)*9,0,mod(a+b,2)]},(q,m,u,e,k)=>m?k?co(S(q),u):nx(q,co(S(q),u),2):G(q)[k?0:1]),{rows:76}],
['Arches','Rows of small rainbows.',tile((x,y)=>{const N=12,X=F(x/N),Y=F(y/6),d=Math.hypot(mod(x,N)-5.5,6-mod(y,6));return[X*N+6,Y*6+3,d>6,F(d/2)]},(q,m,u,e,k)=>e?G(q)[0]:m?sc(q,k*2+(u*4|0)):G(q)[k%2?1:2]),{rows:76}],
['Robot, fish scales','Scales on the robot.',tile((x,y)=>{for(let r=F(y/3)+1;r>=F(y/3)-1;r--){const o=mod(r,2)*3,X=F((x+o)/6)*6-o+3,Y=r*3,d=Math.hypot(x-X+.5,y-Y);if(d<3.5&&y>=Y)return[X,Y+1,d>2.7,r]}return[x,y,0,0]},(q,m,u,e)=>e?m?dark(q):G(q)[1]:m?co(S(q),u):G(q)[0]),{rows:76,...R}]]);
/* ================= 29 */
const quilt=(N,f)=>each((q,A,i,x,y)=>{const X=F(x/N),Y=F(y/N),j=at(q,X*N+N/2,Y*N+N/2),m=A.m[j],b=m?F(clamp(A.u[j],0,.99)*S(q).length):0,C=n=>m?sc(q,b+n):G(q)[mod(n,3)];return f(C,mod(x,N),mod(y,N),X,Y,N)});
add('Quilt blocks','Traditional quilt squares, coloured by the film.',[
['Log cabin','Strips wound round a middle square.',quilt(11,(C,a,b)=>{const d=Math.min(a,b,10-a,10-b);return C(d>=4?3:(a<b?0:1)+(F(d/1.7)%2)*2)}),{rows:66}],
['Flying geese','Rows of triangles pointing up.',quilt(12,(C,a,b)=>{const y=mod(b,6);return C(Math.abs(a-5.5)<=y+.5?1:0)}),{rows:72}],
['Star','An eight pointed star in every block.',quilt(12,(C,a,b)=>{const X=F(a/3),Y=F(b/3),x=a%3,y=b%3,c=X>0&&X<3&&Y>0&&Y<3;return C(c?2:(X===0||X===3)&&(Y===0||Y===3)?0:(X+Y)%2?(x>y?1:0):(x+y>2?1:0))}),{rows:72}],
['Rail fence','Three stripes, across then down.',quilt(9,(C,a,b,X,Y)=>C(F(((X+Y)%2?a:b)/3))),{rows:66}],
['Robot quilt','The robot in quilt squares.',quilt(9,(C,a,b)=>{const d=Math.min(a,b,8-a,8-b);return C(d>=3?3:(a<b?0:1)+(d%2)*2)}),{rows:72,...R}]]);
/* ================= 30 */
add('Circles in squares','A grid of simple targets, each coloured by what is behind it.',[
['Targets','Three circles inside each square.',quilt(12,(C,a,b)=>C(F(Math.min(3,Math.hypot(a-5.5,b-5.5)/1.9)))),{rows:72}],
['One big circle','A single circle on a second colour.',quilt(10,(C,a,b)=>C(Math.hypot(a-4.5,b-4.5)<4.4?0:2)),{rows:70}],
['Off centre','The rings all lean the same way.',quilt(13,(C,a,b)=>{const d=Math.hypot(a-6,b-6);return C(d>6.4?0:Math.hypot(a-7.2,b-4.8)<3.6?Math.hypot(a-8,b-4)<1.8?3:2:1)}),{rows:78}],
['Half and half','Each circle is cut in two.',quilt(11,(C,a,b,X,Y)=>Math.hypot(a-5,b-5)<4.9?C((X+Y)%2?(a<5?1:3):(b<5?1:3)):C(0)),{rows:77}],
['Robot targets','Targets on the robot.',quilt(8,(C,a,b)=>C(F(Math.min(3,Math.hypot(a-3.5,b-3.5)/1.35)))),{rows:80,...R}]]);
/* ================= 31 */
add('Squares in squares','Nested squares, where colours change by sitting next to each other.',[
['Three deep','Each square holds two more, sitting low.',quilt(12,(C,a,b)=>C(a>=4&&a<8&&b>=6&&b<10?2:a>=2&&a<10&&b>=3&&b<11?1:0)),{rows:72}],
['Many rings','Thin rings, two colours in turn.',quilt(14,(C,a,b)=>C(Math.min(a,b,13-a,13-b)%2)),{rows:70}],
['Corner squares','They all share the bottom left corner, like your icon.',quilt(12,(C,a,b)=>{const d=Math.max(a,11-b);return C(d<3?3:d<6?2:d<9?1:0)}),{rows:72}],
['Breathing','The inner square grows and shrinks slowly.',each((q,A,i,x,y)=>{const N=12,X=F(x/N),Y=F(y/N),j=at(q,X*N+6,Y*N+6),d=Math.max(Math.abs(mod(x,N)-5.5),Math.abs(mod(y,N)-5.5)),z=3.2+2*Math.sin(q.t*1.1+hash(X,Y)*6);return A.m[j]?d<z?nx(q,co(S(q),A.u[j]),2):co(S(q),A.u[j]):d<z?G(q)[1]:G(q)[0]}),{rows:72}],
['Robot squares','Three deep on the robot.',quilt(8,(C,a,b)=>C(a>=3&&a<6&&b>=4&&b<7?2:a>=1&&a<7&&b>=2&&b<8?1:0)),{rows:80,...R}]]);
/* ================= 32 */
const GT=[(a,b,n)=>Math.hypot(a,b)<n,(a,b,n)=>Math.hypot(n-a,b)<n,(a,b,n)=>Math.hypot(n-a,n-b)<n,(a,b,n)=>Math.hypot(a,n-b)<n,(a,b,n)=>a>b,(a,b,n)=>a+b<n,(a,b,n)=>Math.hypot(a-n/2,b-n/2)<n*.46,(a,b,n)=>b<n/2,(a,b,n)=>Math.abs(a-n/2)+Math.abs(b-n/2)<n/2];
const geo=(N,pick,o={})=>each((q,A,i,x,y)=>{const X=F(x/N),Y=F(y/N),j=at(q,X*N+N/2,Y*N+N/2),on=GT[pick(q,X,Y)](mod(x,N)+.5,mod(y,N)+.5,N),m=A.m[j],c=m?co(S(q),A.u[j]):0;return m?on?c:o.flat?G(q)[0]:nx(q,c,2):o.plain?G(q)[0]:G(q)[on?1:0]});
add('Shape tiles','Quarter circles, triangles, half circles. One shape in every square.',[
['A mix of everything','Nine different tiles.',geo(9,(q,X,Y)=>hash(X,Y,4)*9|0),{rows:72}],
['Quarter circles','One shape, turned four ways.',geo(8,(q,X,Y)=>hash(X,Y,4)*4|0),{rows:72}],
['On flat colour','Quarter circles sitting on one ground.',geo(8,(q,X,Y)=>(X%2)+(Y%2)*2===0?2:(X%2)+(Y%2)*2===1?3:(X%2)+(Y%2)*2===2?1:0,{flat:1,plain:1}),{rows:72}],
['Changing','Tiles swap shape now and then.',geo(10,(q,X,Y)=>hash(X,Y,F(q.t*.4+hash(X,Y)*4))*9|0),{rows:80}],
['Robot tiles','Shape tiles on the robot.',geo(6,(q,X,Y)=>hash(X,Y,4)*9|0,{plain:1}),{rows:78,...R}]]);
/* ================= 33 */
const daz=(size,f)=>q=>{const A=Calm.patches(q.Z,size);all(q,(i,x,y)=>{const s=A.seeds[A.id[i]],a=s.k*1.13,v=F((x*Math.cos(a)+y*Math.sin(a))/3.2+200);q.a[i]=f(q,s,v,x,y,i)})};
add('Dazzle','The bold stripes once painted on ships, a different angle on every part.',[
['Dark and pale','The classic, on a flat colour.',daz(18,(q,s,v)=>s.w?v%2?dark(q):pale(q):G(q)[0])],
['Two colours each','Every part has its own pair.',daz(18,(q,s,v)=>s.w?v%2?sc(q,s.k):sc(q,s.k+3):G(q)[0])],
['All over','The ground is dazzled too.',daz(22,(q,s,v)=>s.w?v%2?mc(q,s.k):pale(q):G(q)[v%2?0:1])],
['Bent','Curves instead of straight stripes.',daz(20,(q,s,v,x,y)=>{const d=F(Math.hypot(x-s.x+14*Math.cos(s.k),y-s.y+14*Math.sin(s.k))/3);return s.w?d%2?sc(q,s.k):sc(q,s.k+2):G(q)[0]})],
['Robot, dazzled','Stripes on the robot.',daz(15,(q,s,v)=>s.w?v%2?dark(q):mc(q,s.k):G(q)[0]),R]]);
/* ================= 34 */
add('Op art','The subject is only visible because the pattern changes.',[
['Stripes that step','The same stripes everywhere, shifted by one inside the subject.',each((q,A,i,x,y)=>F(y/3+(A.m[i]?1:0))%2?mc(q,A.m[i]?2+(A.u[i]*2|0):1):G(q)[0])],
['Across and down','Ground stripes run across, subject stripes run down.',each((q,A,i,x,y)=>A.m[i]?F(x/2)%2?co(S(q),A.u[i]):G(q)[0]:F(y/2)%2?G(q)[2]:G(q)[0])],
['Checks turned inside out','A board that swaps inside the subject.',each((q,A,i,x,y)=>(F(x/4)+F(y/4)+(A.m[i]?1:0))%2?A.m[i]?co(S(q),A.u[i]):mc(q,1):G(q)[0])],
['Slanted both ways','Stripes lean left behind and right in front.',each((q,A,i,x,y)=>A.m[i]?F((x+y)/3)%2?co(S(q),A.u[i]):dark(q):F((x-y+400)/3)%2?G(q)[1]:G(q)[0])],
['Robot, stepped stripes','The robot hidden in stripes.',each((q,A,i,x,y)=>F(y/3+(A.m[i]?1:0))%2?mc(q,A.m[i]?2+(A.u[i]*2|0):1):G(q)[0]),R]]);
/* ================= 35 */
const warp=(f,g)=>each((q,A,i,x,y)=>{const[X,Y]=f(q,x,y,i);return g(q,A,i,mod(F(X/6)+F(Y/6),2),X,Y)}),board=(q,A,i,k)=>A.m[i]?co(S(q),A.u[i]):k?G(q)[0]:mc(q,1);
add('Bent grids','A flat board pushed and pulled by what is in front of it.',[
['Bulge','The board swells round the subject.',warp((q,x,y)=>{const[X,Y]=ctr(q),d=Math.hypot(x-X,y-Y),s=1-.6*Math.exp(-d*d/500);return[X+(x-X)*s,Y+(y-Y)*s]},board)],
['Pushed by light','Light moves the board out of place.',warp((q,x,y,i)=>[x+q.X.bl[i]*22,y+q.X.bl[i]*16],(q,A,i,k)=>k?A.m[i]?co(S(q),A.u[i]):mc(q,1):A.m[i]?dark(q):G(q)[0])],
['Waves','The board ripples like a flag.',warp((q,x,y)=>[x+Math.sin(y*.13+q.t)*4,y+Math.sin(x*.1+q.t*.8)*4],board)],
['Twist','The board turns more the closer it gets to the middle.',warp((q,x,y)=>{const[X,Y]=ctr(q),d=Math.hypot(x-X,y-Y),a=1.6*Math.exp(-d/22);return[(x-X)*Math.cos(a)-(y-Y)*Math.sin(a)+300,(x-X)*Math.sin(a)+(y-Y)*Math.cos(a)+300]},board)],
['Robot, pushed board','A board pushed by the robot.',warp((q,x,y,i)=>[x+q.X.bl[i]*18,y+q.X.bl[i]*14],(q,A,i,k)=>k?A.m[i]?co(S(q),A.u[i]):mc(q,1):A.m[i]?dark(q):G(q)[0]),R]]);
/* ================= 36 */
const moi=(f,g)=>each((q,A,i,x,y)=>g(q,A,i,f(q,x,y)));
const two0=(q,x,y)=>{const a=Math.hypot(x-q.c*(.35+.08*Math.sin(q.t*.4)),y-q.r*.5),b=Math.hypot(x-q.c*(.65-.08*Math.sin(q.t*.5)),y-q.r*.5);return(F(a/2.6)%2)^(F(b/2.6)%2)};
add('Two patterns crossing','Two simple patterns slide over each other and make a third.',[
['Rings behind','Two sets of rings behind a full colour subject.',moi(two0,(q,A,i,k)=>A.m[i]?co(S(q),A.u[i]):k?G(q)[0]:mc(q,1))],
['Rings inside','The same, only on the subject.',moi(two0,(q,A,i,k)=>A.m[i]?k?co(S(q),A.u[i]):nx(q,co(S(q),A.u[i]),3):G(q)[0])],
['Turning lines','Two sets of lines, one slowly turning.',moi((q,x,y)=>{const a=.12+.1*Math.sin(q.t*.3);return(F(x/3)%2)^(F((x*Math.cos(a)+y*Math.sin(a)+200)/3)%2)},(q,A,i,k)=>A.m[i]?k?pale(q):co(S(q),A.u[i]):k?G(q)[2]:G(q)[0])],
['Rings and lines','Rings from one side, lines from the other.',moi((q,x,y)=>(F(Math.hypot(x+10,y-q.r*.5)/3)%2)^(F((x+q.t*3)/4)%2),(q,A,i,k)=>A.m[i]?two(q,A,i):k?mc(q,2):mc(q,0))],
['Robot with rings','Crossing rings on the robot.',moi(two0,(q,A,i,k)=>A.m[i]?k?co(S(q),A.u[i]):nx(q,co(S(q),A.u[i]),3):G(q)[0]),R]]);
/* ================= 37 */
add('Pixel arithmetic','Each pixel’s colour comes from a sum on its own position. Patterns only a computer would make.',[
['Exclusive or','Across combined with down.',each((q,A,i,x,y)=>A.m[i]?sc(q,F((x^y)/5)+F(q.t*.8)):G(q)[0])],
['Folded triangles','Only where across and down share nothing.',each((q,A,i,x,y)=>{const k=(x&y&31)===0;return A.m[i]?k?pale(q):co(S(q),A.u[i]*.85):k?G(q)[1]:G(q)[0]})],
['Times table','Across times down, wrapped round.',each((q,A,i,x,y)=>A.m[i]?sc(q,(x*y>>3)+F(q.t*.6)):G(q)[0])],
['Behind the subject','The pattern stays quiet, in the ground.',each((q,A,i,x,y)=>A.m[i]?co(S(q),A.u[i]):G(q)[F((x^y)/4)%3])],
['Squares and sums','Distances added up without the square root.',each((q,A,i,x,y)=>{const X=x-(q.c>>1),Y=y-(q.r>>1);return A.m[i]?sc(q,(X*X+Y*Y>>6)-F(q.t)+400):G(q)[(X*X+Y*Y>>7)%2]})]]);
/* ================= 38 */
const dct=(q,A,n)=>{const N=8,W=Math.ceil(q.c/N),H=Math.ceil(q.r/N),o=[];for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const c=[];for(let v=0;v<n;v++)for(let u=0;u<n-v;u++){let s=0;for(let b=0;b<N;b+=1)for(let a=0;a<N;a+=1)s+=val(A,at(q,X*N+a,Y*N+b))*COS[u][a]*COS[v][b];c.push([u,v,s*(u?1.414:1)*(v?1.414:1)/64])}o.push(c)}return[o,W]},COS=Array.from({length:8},(_,u)=>Array.from({length:8},(_,x)=>Math.cos((2*x+1)*u*Math.PI/16)));
const jpg=(f)=>q=>{const A=soft(q),n=typeof f==='function'?f(q):f,[o,W]=dct(q,A,4);all(q,(i,x,y)=>{const c=o[(y>>3)*W+(x>>3)],k=typeof n==='function'?n(x,y):n;let v=0;for(const[u,w,s]of c)if(u+w<k)v+=s*COS[u][x&7]*COS[w][y&7];q.a[i]=v>.16?co(S(q),clamp((v-.25)/.72,0,.999)):G(q)[v>.08?1:0]})};
add('Squeezed files','What a picture looks like when a computer throws most of it away.',[
['Very squeezed','Only the largest shapes in each block survive.',jpg(2),{rows:64}],
['A little squeezed','More of it gets through.',jpg(3),{rows:64}],
['Getting worse','Good on the left, thrown away on the right.',jpg(q=>x=>4-Math.min(3,F(x/q.c*4))),{rows:64}],
['In and out','Quality comes and goes.',jpg(q=>1+F(2+1.9*Math.sin(q.t*1.2))),{rows:64}],
['Main pattern only','Each block shows the one stripe it uses most.',q=>{const A=soft(q),[o,W]=dct(q,A,4);all(q,(i,x,y)=>{const c=o[(y>>3)*W+(x>>3)];let b=c[0],m=0;for(const e of c)if((e[0]||e[1])&&Math.abs(e[2])>m){m=Math.abs(e[2]);b=e}const d=c[0][2],k=co(S(q),clamp((d-.1)/.85,0,.999));q.a[i]=d<.12?G(q)[0]:m<.03?k:b[2]*COS[b[0]][x&7]*COS[b[1]][y&7]>0?k:nx(q,k,2)})},{rows:64}]]);
/* ================= 39 */
const WP={scallop:(x,y)=>{const o=mod(F(y/6),2)*6;return Math.hypot(mod(x+o,12)-5.5,mod(y,6)-6)<5.4?Math.hypot(mod(x+o,12)-5.5,mod(y,6)-6)<2.6?2:1:0},zig:(x,y)=>F((y+Math.abs(mod(x,16)-8))/4)%3,dots:(x,y)=>{const o=mod(F(y/10),2)*5;return Math.hypot(mod(x+o,10)-4.5,mod(y,10)-4.5)<3.2?1:0},wave:(x,y)=>F((y+Math.sin(x*.22)*3)/4+99)%3,plus:(x,y)=>{const a=mod(x+F(y/9)%2*4,9),b=mod(y,9);return a>2&&a<6&&b>0&&b<8||b>2&&b<6&&a>0&&a<8?1:0},diamond:(x,y)=>F((mod(x,14)<7?mod(x,14):14-mod(x,14))/2.4+(mod(y,14)<7?mod(y,14):14-mod(y,14))/2.4)%3,grid:(x,y)=>mod(x,8)<2||mod(y,8)<2?1:0,chev:(x,y)=>F((x+Math.abs(mod(y,18)-9))/5)%4,petal:(x,y)=>{const a=mod(x,12)-5.5,b=mod(y,12)-5.5;return Math.hypot(a,b)<5.6*Math.abs(Math.cos(2*Math.atan2(b,a)))+.8?Math.hypot(a,b)<1.6?2:1:0},blob:(x,y)=>nz(x*.13,y*.13)>.56?1:0};
const wall=(p,f)=>each((q,A,i,x,y)=>A.m[i]?co(S(q),A.u[i]):f(q,WP[p](x,y)));
add('Wallpaper','A bold repeating pattern behind a full colour subject.',[
['Scallops','Rows of half circles.',wall('scallop',(q,k)=>[G(q)[0],mc(q,1),mc(q,3)][k])],
['Zigzags','Three colours, up and down.',wall('zig',(q,k)=>[G(q)[0],mc(q,2),G(q)[2]][k])],
['Big dots','Dots in a second colour.',wall('dots',(q,k)=>k?mc(q,2):G(q)[0])],
['Petals','A simple four petal flower.',wall('petal',(q,k)=>[G(q)[0],mc(q,0),pale(q)][k])],
['Robot on wallpaper','Diamonds behind the robot.',wall('diamond',(q,k)=>[G(q)[0],G(q)[1],mc(q,1)][k]),R]]);
/* ================= 40 */
const cloth=(p,f)=>each((q,A,i,x,y)=>A.m[i]?f(q,WP[p](x,y),A.u[i],x,y):G(q)[0]);
add('Patterned subject','The other way round: a flat ground and a subject cut from patterned cloth.',[
['Chevrons','Four colours in arrows.',cloth('chev',(q,k)=>mc(q,k))],
['Waves','Wavy stripes that drift.',each((q,A,i,x,y)=>A.m[i]?mc(q,F((y+Math.sin(x*.18+q.t)*3)/4+90)):G(q)[0])],
['Grid','A window pane check over the picture’s own colours.',cloth('grid',(q,k,u)=>k?pale(q):co(S(q),u*.86))],
['Large spots','Loose round spots.',cloth('blob',(q,k,u)=>k?dark(q):co(S(q).slice(1),u))],
['Robot in chevrons','The robot in arrows.',cloth('chev',(q,k)=>mc(q,k)),R]]);
/* ================= 41 */
const post=(f)=>each((q,A,i,x,y)=>A.m[i]?co(S(q),A.u[i]):f(q,(x-q.c/2)/q.r,(y-q.r/2)/q.r,x,y));
add('One big shape behind','A single huge shape gives the picture a stage, like a poster.',[
['Sun','A large circle.',post((q,x,y)=>Math.hypot(x,y+.02)<.42?mc(q,2):G(q)[0])],
['Arch','A doorway.',post((q,x,y)=>Math.abs(x)<.38&&(y>-.05||Math.hypot(x,y+.05)<.38)?mc(q,1):G(q)[0])],
['Your triangle','The icon’s big triangle, filling the frame.',post((q,x,y)=>x+.5>y+.5&&x<.5&&y>-.46&&x>-.5?mc(q,3):G(q)[0])],
['Steps','Three wide steps, a colour each.',post((q,x,y)=>{const k=F((x+.9)/.6);return y>.32-k*.27?mc(q,k):G(q)[0]})],
['Robot and the sun','The robot in front of rings.',post((q,x,y)=>{const d=Math.hypot(x,y);return d<.24?pale(q):d<.36?mc(q,3):d<.48?mc(q,2):G(q)[0]}),R]]);
/* ================= 42 */
const crop=(f)=>each((q,A,i,x,y)=>{const k=f((x-q.c/2)/q.r,(y-q.r/2)/q.r,q);return k===false?mc(q,2):A.m[i]?co(S(q),A.u[i]):G(q)[k===true?0:k%2]});
add('Cropped into a shape','The film only exists inside one simple shape. The rest is flat colour.',[
['Circle','One big circle.',crop((x,y)=>Math.hypot(x,y)<.46)],
['The icon','Both triangles of your icon, as windows.',crop((x,y)=>{const a=x+.44,b=y+.44;return a>b&&a<.88&&b>0||a<.44&&b>.44&&a>b-.44&&a>0?true:false})],
['Three bars','Three rounded bars.',crop((x,y)=>{const k=F((x+.78)/.54);if(k<0||k>2)return false;const a=mod(x+.78,.54)-.27;return Math.abs(a)<.22&&Math.abs(y)<.24||Math.hypot(a,Math.abs(y)-.24)<.22?k:false})],
['Eight dots','Two rows of four.',crop((x,y)=>{const a=mod(x+.88,.44)-.22,b=mod(y+.44,.44)-.22;return Math.abs(x)<.88&&Math.abs(y)<.44&&Math.hypot(a,b)<.2?F((x+.88)/.44):false})],
['Robot in a circle','The robot, cropped.',crop((x,y)=>Math.hypot(x,y)<.46),R]]);
/* ================= 43 */
const scat=(N,shapes,o={})=>q=>{const A=o.quiet?still(q):paint(q),s=q.r/60,W=Math.ceil(q.c/N)+1,H=Math.ceil(q.r/N)+1;for(let j=-1;j<H;j++)for(let k=-1;k<W;k++){const dx=o.drift?mod(q.t*o.drift,N):0,I=o.drift?k-F(q.t*o.drift/N):k,X=Math.round((k+.5+(hash(I,j,1)-.5)*.6)*N+dx),Y=Math.round((j+.5+(hash(I,j,2)-.5)*.6)*N),z=Math.max(1,Math.round((1.6+hash(I,j,3)*(o.z||2))*s)),d=q.X.out[at(q,X,Y)],inn=A.m[at(q,X,Y)];if(o.inside?!inn:d<z+2||inn)continue;const t=shapes[hash(I,j,4)*shapes.length|0],c=mc(q,hash(I,j,5)*9);box(q,X-z,Y-z,z*2+1,z*2+1,(i,a,b)=>{if(SH[t](a-z,b-z,z))q.a[i]=c})}};SH.sq=(x,y,r)=>Math.max(Math.abs(x),Math.abs(y))<=r*.8;
add('Scattered shapes','Small flat shapes thrown around, always leaving room for the subject.',[
['A bit of everything','Circles, triangles, crosses and rings.',scat(10,['circle','tri','cross','ring','diamond'],{z:2.4})],
['Only triangles','Your triangle in every colour.',scat(9,['tri'],{z:2.6})],
['Drifting past','The shapes float slowly to the right.',scat(11,['circle','sq','diamond'],{z:2.6,drift:4})],
['On the subject','The shapes stick to the subject and the ground is empty.',scat(6,['circle','tri','sq'],{z:1.4,inside:1,quiet:1})],
['Robot and shapes','Shapes around the robot.',scat(10,['circle','tri','cross','ring'],{z:2.2}),R]]);
/* ================= 44 */
const multi=(nx0,ny0,f,o={})=>q=>{const A=soft(q);all(q,(i,x,y)=>{const w=q.c/nx0,h=q.r/ny0,Y=F(y/h),s=o.stagger&&Y%2?w/2:0,X=F((x+s)/w),a=mod(x+s,w)/w,b=mod(y,h)/h,j=at(q,(o.flip&&(X+Y)%2?1-a:a)*q.c,b*q.r);q.a[i]=f(q,A,j,X,Y,(i))})},sh=(q,A,j,n)=>{const s=S(q);return A.m[j]?s[mod(F(A.u[j]*(s.length-.7))+n,s.length)]:n%2?G(q)[1]:G(q)[0]};
add('Many small ones','The same picture repeated like stamps on a sheet.',[
['Nine','Three by three. The colours move along by one each time.',multi(3,3,(q,A,j,X,Y)=>sh(q,A,j,X+Y)),{rows:84}],
['Twenty five','Five by five.',multi(5,5,(q,A,j,X,Y)=>sh(q,A,j,X+Y*2)),{rows:90}],
['A ground each','Every stamp sits on a different flat colour, subject in two tones.',multi(4,3,(q,A,j,X,Y)=>A.m[j]?A.u[j]<.5?dark(q):pale(q):mc(q,X+Y*2)),{rows:84}],
['Four moments','A strip of four, each a little later than the last.',q=>{const A=soft(q);all(q,(i,x,y)=>{const w=q.c/4,X=F(x/w),j=at(q,mod(x,w)/w*q.c*.62+q.c*.19,y),h=hist(q,(3-X)*7);q.a[i]=h&&h.m[j]?co(S(q),h.u[j]):X%2?G(q)[1]:G(q)[0]})},{rows:72}],
['Robot stamps','Twelve robots.',multi(4,3,(q,A,j,X,Y)=>A.m[j]?A.u[j]<.45?dark(q):pale(q):mc(q,X+Y*2)),{rows:84,...R}]]);
/* ================= 45 */
const kal=n=>q=>{const A=soft(q),s=TAU/n;all(q,(i,x,y)=>{const X=x-q.c/2,Y=y-q.r/2,d=Math.hypot(X,Y);let a=mod(Math.atan2(Y,X)+q.t*.05,s);if(a>s/2)a=s-a;const[U,V]=ctr(q),j=at(q,U-10+Math.cos(a+.6+q.t*.12)*d*.75,V-6+Math.sin(a+.6+q.t*.12)*d*.75);q.a[i]=pic(q,A,j)})};
add('Kaleidoscope','The film folded into perfect symmetry.',[
['Mirror','Left and right match.',each((q,A,i,x,y)=>pic(q,A,at(q,q.c/2+Math.abs(x-q.c/2)*.8-q.c*.12,y)))],
['Four corners','Mirrored both ways.',each((q,A,i,x,y)=>pic(q,A,at(q,q.c*.28+Math.abs(x-q.c/2)*.75,q.r*.2+Math.abs(y-q.r/2)*1.1)))],
['Six sided','Six wedges, like a snowflake.',kal(6)],
['Twelve sided','Twelve wedges, closer to a flower.',kal(12)],
['Mirrored tiles','Small squares, each a mirror of its neighbours.',each((q,A,i,x,y)=>{const N=20,a=mod(x,N*2),b=mod(y,N*2);return pic(q,A,at(q,q.c*.42+(a<N?a:N*2-1-a),q.r*.25+(b<N?b:N*2-1-b)))})]]);
/* ================= 46 */
const feed=(id,mv,sc0)=>q=>{const A=soft(q),s=keep(q,'fb'+id,()=>({a:new Uint8Array(q.n)}),s=>{const o=s.a.slice();all(q,(i,x,y)=>{const[X,Y]=mv(q,x,y),ok=X>=0&&Y>=0&&X<q.c&&Y<q.r,v=ok?o[F(Y)*q.c+F(X)]:0;s.a[i]=A.m[i]?1:v&&v<sc0?v+1:0})});all(q,i=>q.a[i]=A.m[i]?co(S(q),A.u[i]):s.a[i]?mc(q,(s.a[i]-1)/2):G(q)[0])};
add('Camera pointed at its own screen','The picture keeps filming itself, so it echoes away into the distance.',[
['Growing outwards','Each echo is a little larger.',feed('a',(q,x,y)=>{const[X,Y]=ctr(q);return[X+(x-X)*.94,Y+(y-Y)*.94]},26)],
['Shrinking away','Each echo is a little smaller.',feed('b',(q,x,y)=>{const[X,Y]=ctr(q);return[X+(x-X)*1.07,Y+(y-Y)*1.07]},22)],
['Turning','Larger and turning at the same time.',feed('c',(q,x,y)=>{const[X,Y]=ctr(q),a=.07,X1=(x-X)*.95,Y1=(y-Y)*.95;return[X+X1*Math.cos(a)-Y1*Math.sin(a),Y+X1*Math.sin(a)+Y1*Math.cos(a)]},26)],
['Drifting up','Echoes float upwards to the right.',feed('d',(q,x,y)=>[x-1.4,y+1.1],24)],
['Robot echoes','The robot filming itself.',feed('a',(q,x,y)=>{const[X,Y]=ctr(q);return[X+(x-X)*.94,Y+(y-Y)*.94]},14),R]]);
/* ================= 47 */
const late=(f)=>q=>{const A=soft(q);all(q,(i,x,y)=>{const k=clamp(F(f(q,x,y,i,A)),0,24),h=k?hist(q,k):null;q.a[i]=h?h.m[i]?co(S(q),h.u[i]):G(q)[0]:pic(q,A,i)})};
add('Different times at once','Parts of the frame run behind the others, so movement bends.',[
['Left to right','The right side is a second and a half behind.',late((q,x)=>x/q.c*22)],
['Top to bottom','The bottom runs behind.',late((q,x,y)=>y/q.r*22)],
['From the middle','The edges run behind the middle.',late((q,x,y)=>Math.hypot(x-q.c/2,y-q.r/2)/q.r*20)],
['In blocks','Every block has its own delay.',late((q,x,y)=>hash(F(x/12),F(y/12),3)*18)],
['Robot, left to right','The robot bent by time.',late((q,x)=>x/q.c*22),R]]);
/* ================= 48 */
add('Colours on the move','The picture stands still while the palette travels through it.',[
['Rolling palette','Every colour moves along one place, over and over.',each((q,A,i)=>{const s=S(q);return A.m[i]?s[mod(F(A.u[i]*s.length+q.t*1.1),s.length)]:G(q)[0]})],
['A wave from the middle','The change spreads outwards.',each((q,A,i,x,y)=>{const s=S(q),[X,Y]=ctr(q);return A.m[i]?s[mod(F(A.u[i]*s.length+q.t*1.2-Math.hypot(x-X,y-Y)*.09+90),s.length)]:G(q)[0]})],
['Sweep of light','One band of brightness lights up at a time.',each((q,A,i)=>{if(!A.m[i])return G(q)[0];const d=Math.abs(A.u[i]-(.5+.55*Math.sin(q.t*.9)));return d<.1?pale(q):d<.2?mc(q,2):d<.34?mc(q,1):mc(q,0)})],
['Ground on the move','The subject holds still and bands of colour pass behind.',each((q,A,i,x,y)=>A.m[i]?two(q,A,i):mc(q,F((x-y*.6)/16-q.t*.5+90)))],
['Robot, rolling','The robot with a rolling palette.',each((q,A,i)=>{const s=S(q);return A.m[i]?s[mod(F(A.u[i]*s.length+q.t*1.1),s.length)]:G(q)[0]}),R]]);
/* ================= 49 */
const big=(n,s0,ds,f,o={})=>q=>{const A=soft(q),[X,Y]=ctr(q);all(q,(i,x,y)=>{if(A.m[i]&&!o.over){q.a[i]=f.top?f.top(q,A,i):co(S(q),A.u[i]);return}for(let k=o.over?n:1;o.over?k>=1:k<=n;o.over?k--:k++){const z=s0+ds*(k-1),a=(o.turn||0)*k,dx=(x-X-(o.dx||0)*k)/z,dy=(y-Y-(o.dy||0)*k)/z,XX=X+dx*Math.cos(a)+dy*Math.sin(a),YY=Y-dx*Math.sin(a)+dy*Math.cos(a);if(XX<0||YY<0||XX>=q.c||YY>=q.r)continue;if(A.m[F(YY)*q.c+F(XX)]){q.a[i]=f.back(q,k);return}}q.a[i]=o.over&&A.m[i]?co(S(q),A.u[i]):G(q)[0]})};
add('Bigger and bigger','Scale, taken literally: the same silhouette repeated at growing sizes.',[
['Four sizes behind','Each one larger and a different colour.',big(4,1.25,.35,{back:(q,k)=>mc(q,k)})],
['One huge shadow','A single giant copy in a shade of the ground.',big(1,1.9,0,{back:q=>G(q)[1]})],
['Getting smaller, in front','Smaller copies stacked on top.',big(3,.78,-.24,{back:(q,k)=>mc(q,k)},{over:1})],
['Growing to the corner','Copies grow and move up to the right.',big(5,1.12,.2,{back:(q,k)=>mc(q,k),top:(q,A,i)=>two(q,A,i)},{dx:3,dy:-3})],
['Robot, bigger','The robot at four sizes.',big(4,1.2,.28,{back:(q,k)=>mc(q,k)}),R]]);
/* ================= 50 */
const slip=(f,g)=>each((q,A,i,x,y)=>{const[X,Y,k]=f(q,x,y);return g?g(q,A,at(q,X,Y),k):pic(q,A,at(q,X,Y))});
add('Sliced and moved','The picture is cut up and the pieces are nudged out of place.',[
['Upright strips','Strips slide up and down.',slip((q,x,y)=>{const k=F(x/8);return[x,y+(k%2?1:-1)*(5+3*Math.sin(q.t*.6+k)),k]})],
['Slices','Horizontal slices pushed left and right, like a sliced sculpture.',slip((q,x,y)=>{const k=F(y/6);return[x+Math.sin(k*.9+q.t*.5)*9,y,k]})],
['Folded','Folded like a fan, light side then dark side.',slip((q,x,y)=>{const N=10,k=F(x/N),a=mod(x,N);return[k*N+(k%2?N-1-a:a),y+(k%2?a:N-a)*.35,k]},(q,A,j,k)=>A.m[j]?k%2?shade(q,co(S(q),A.u[j]),1):co(S(q),A.u[j]):G(q)[k%2?1:0])],
['Loose tiles','Square tiles, each a few pixels out.',slip((q,x,y)=>{const N=10,X=F(x/N),Y=F(y/N);return[x+(hash(X,Y,1)-.5)*13,y+(hash(X,Y,2)-.5)*13,X+Y]})],
['Robot, sliced','The robot in slices.',slip((q,x,y)=>{const k=F(y/6);return[x+Math.sin(k*.9+q.t*.5)*7,y,k]}),R]]);
finish(C50,251,n=>n*5+F(n/5)*2+7);
return{GROUPS,C50}})();
