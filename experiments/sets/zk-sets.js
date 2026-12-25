'use strict';
{
/* One treatment, six subjects. draw gets (g, x, y, l, k, u, v, t, at): tile on the canvas, brightness, which subject, place inside its panel. */
const SUB=['octopus','gears','eye','jelly','nautilus','bonsai'],CX=[.47,.42,.44,.55,.5,.5],Z_=[1,.88,.92,1,.9,.9];
const S=(id,name,o,draw,pre)=>X(id,'sets',name,{pic:SUB[0],more:SUB.slice(1),across:o.across||77,...o},(g,t)=>{const w=Math.floor((g.c-4)/3),h=Math.floor((g.r-3)/2),gap=o.gap??1;g.bg(o.bg||'#fffdf8');for(let k=0;k<6;k++){const x0=1+(k%3)*(w+1),y0=1+(k/3|0)*(h+1),s=g.r/h/Z_[k],L=g.pics[k].L,at=(u,v)=>{const X_=g.c*CX[k]+(u-w/2+.5)*s,Y_=g.r*.5+(v-h/2+.5)*s;return X_<0||Y_<0||X_>=g.c-1||Y_>=g.r-1?0:g.at(X_,Y_,L)};const st=pre?pre(g,k,w,h,at,t):null;for(let v=0;v<h;v++)for(let u=0;u<w;u++)draw(g,x0+u,y0+v,at(u,v),k,u,v,t,at,w,h,st)}});
const FL=[Z.researchL,Z.sandL,Z.publicL,Z.dataL,Z.brandL,Z.enterpriseL];
S(680,'A field colour each, two inks',{},(g,x,y,l,k)=>g.T(x,y,FL[k](q(l,3))));
S(681,'All one violet',{},(g,x,y,l)=>g.T(x,y,Z.researchL(q(l,4))));
S(682,'Black, white and one orange tile in ten',{bg:'#17181c'},(g,x,y,l)=>g.T(x,y,l>.16&&hash(x,y)<.1?OR:Z.mono(q(l,4))));
S(683,'Dots on paper',{bg:'#d8d0c0'},(g,x,y,l,k)=>{g.T(x,y,'#fff6e8');l>.08&&g.G(x,y,'disc',['#4a1fe0','#b86e00','#c0255a','#0b35c9','#d9481c','#0a6a44'][k],.35+.75*q(l,5))});
S(684,'Heat, the same scale for all',{bg:'#050308'},(g,x,y,l)=>g.T(x,y,Z.heat(q(l,8))));
S(685,'Silhouette on a loud ground',{},(g,x,y,l,k)=>g.T(x,y,l>.17?'#17181c':['#ff7440','#ffc94a','#f7b2dc','#8fdce0','#c4ec62','#9a7bff'][k]));
S(686,'Outline only',{bg:'#0b1f3b'},(g,x,y,l,k,u,v,t,at)=>{const a=l>.17,e=a&&!(at(u+1,v)>.17&&at(u-1,v)>.17&&at(u,v+1)>.17&&at(u,v-1)>.17);g.T(x,y,e?'#fff1de':a?'#1b3a66':'#12294c')});
S(687,'Checker of paper and ink',{},(g,x,y,l,k)=>g.T(x,y,(u=>u)((x+y)%2)?FL[k](q(l,3)):l>.17?'#fffdf8':FL[k](.0)));
S(688,'Every subject lit from the left',{bg:'#0a0c12'},(g,x,y,l,k,u,v,t,at,w)=>g.T(x,y,FL[k](q(clamp(l*(1.5-1.35*u/w)),4))));
S(689,'Zero and one, no colour change',{bg:'#24363f'},(g,x,y,l)=>{g.T(x,y,'#fff1de');l>.12?g.G(x,y,'1',l>.5?'#ee5a28':'#24363f',.95):g.G(x,y,'0','#d9c6ac',.8)});
S(690,'Horizontal bars, thicker where bright',{},(g,x,y,l,k)=>{g.T(x,y,FL[k](0));const p=g.px,h=p*q(l,5);g.x.fillStyle=FL[k](1);g.x.fillRect(g.ox+x*p,g.oy+(y+.5)*p-h/2,p+.5,h)});
S(691,'Two-colour split down the middle',{},(g,x,y,l,k,u,v,t,at,w)=>g.T(x,y,FL[u<w/2?k:(k+2)%6](q(l,3))));
S(692,'Border says which field',{bg:'#f4f2ee'},(g,x,y,l,k,u,v,t,at,w,h)=>{const e=Math.min(u,v,w-1-u,h-1-v)<2;g.T(x,y,e?FL[k](.4):Z.mono(q(l,4)))});
S(693,'Corner tag says which field',{bg:'#f4f2ee'},(g,x,y,l,k,u,v)=>g.T(x,y,u<4&&v<4?['#4a1fe0','#ffb51f','#f2496b','#3f92ff','#ff7440','#37b86e'][k]:Z.sand(q(l,5))));
S(694,'Same glyph set, one per field',{bg:'#101418'},(g,x,y,l,k)=>{g.T(x,y,'#1b2026');l>.1&&g.G(x,y,['disc','sq','plus','diamond','tri','ring'][k]||'disc',FL[k](.35+.65*q(l,4)),1)});
S(695,'Morning to night, left to right',{bg:'#fff1de'},(g,x,y,l,k)=>g.T(x,y,[Z.sky,Z.sand,Z.heat,Z.berry,Z.mint,Z.night][k](q(l,6))));
S(696,'A scan line runs through all six',{anim:1,bg:'#05070f'},(g,x,y,l,k,u,v,t)=>{const d=((t*22-x)%(g.c+14)+(g.c+14))%(g.c+14);g.T(x,y,d<1?'#fffef0':d<12?css(mx(Z.night.rgb(q(l,6)),Z.heat.rgb(q(l*.9+.1,6)),1-d/12)):Z.night(q(l,6)))});
S(697,'One wakes up at a time',{anim:1,bg:'#f4f2ee'},(g,x,y,l,k,u,v,t,at,w,h)=>{const n=(t*.7)%6,f=clamp(1.2-Math.min(Math.abs(n-k-.5),6-Math.abs(n-k-.5))*1.6)*1.4;g.T(x,y,hash(x,y)<f?FL[k](q(l,4)):Z.mono(.12+.7*q(l,4)))});
S(698,'Highlights in the same place on each',{bg:'#24363f',anim:1},(g,x,y,l,k,u,v,t,at,w,h)=>{const cx=Math.round(w*[.62,.4,.46,.55,.42,.5][k]),cy=Math.round(h*[.5,.6,.5,.25,.48,.35][k]),d=Math.max(Math.abs(u-cx),Math.abs(v-cy)),on=d<3+Math.round(Math.sin(t*2+k));g.T(x,y,on?Z.heat(.45+.5*q(l,3)):Z.brand(q(l*.85,5)))});
S(699,'Pastel ground, deep subject',{bg:'#fffdf8'},(g,x,y,l,k)=>{const A=['#e7dcff','#ffeec2','#ffdbe3','#d6e8ff','#ffe0d0','#dcf3d6'][k],B=['#3a14b8','#8a5200','#8d1138','#0b2f9c','#a33410','#0a5a38'][k];g.T(x,y,css(mx(hex(A),hex(B),q(l,4))))});
S(700,'Seven hundred: fade through every field',{anim:1,bg:'#fffdf8'},(g,x,y,l,k,u,v,t,at,w,h)=>{const n=t*.5+(u+v)/(w+h)*.35,i=Math.floor(n),f=n-i,j=f>.7+hash(x,y)*.3?i+1:i;g.T(x,y,FL[(k+j)%6](q(l,4)))});
}
