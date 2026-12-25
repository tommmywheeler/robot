'use strict';
{
/* One treatment, six subjects, round three. draw gets (g, x, y, l, k, u, v, t, at): tile on the canvas, brightness, which subject, place inside its panel. */
const SUB=['octopus','gears','eye','jelly','nautilus','bonsai'],CX=[.47,.42,.44,.55,.5,.5],Z_=[1,.88,.92,1,.9,.9];
const S=(id,name,o,draw,pre)=>X(id,'sets',name,{pic:SUB[0],more:SUB.slice(1),across:o.across||77,...o},(g,t,m)=>{g.m0=m;const w=Math.floor((g.c-4)/3),h=Math.floor((g.r-3)/2),gap=o.gap??1;g.bg(o.bg||'#fffdf8');for(let k=0;k<6;k++){const x0=1+(k%3)*(w+1),y0=1+(k/3|0)*(h+1),s=g.r/h/Z_[k],L=g.pics[k].L,at=(u,v)=>{const X_=g.c*CX[k]+(u-w/2+.5)*s,Y_=g.r*.5+(v-h/2+.5)*s;return X_<0||Y_<0||X_>=g.c-1||Y_>=g.r-1?0:g.at(X_,Y_,L)};const st=pre?pre(g,k,w,h,at,t):null;for(let v=0;v<h;v++)for(let u=0;u<w;u++)draw(g,x0+u,y0+v,at(u,v),k,u,v,t,at,w,h,st)}});
const FL=[Z.researchL,Z.sandL,Z.publicL,Z.dataL,Z.brandL,Z.enterpriseL];
S(784,'Split in colour and shape at once',{bg:'#fffdf8'},(g,x,y,l,k,u,v,t,at,w,h)=>{const a=v<h/2;g.T(x,y,FL[k](0));const z=q(l,4);z&&(a?g.T(x,y,FL[k](z)):g.G(x,y,'disc',FL[k](.4+.6*z),.4+.6*z))});
S(785,'Vertical stripes carry the picture',{bg:'#fffdf8'},(g,x,y,l,k)=>{const p=g.px,w_=p*(.08+.9*q(l,5));g.T(x,y,FL[k](0));g.x.fillStyle=FL[k](.55+.45*q(l,2));g.x.fillRect(g.ox+(x+.5)*p-w_/2,g.oy+y*p,w_,p+.5)});
S(786,'Colour bleeds past the panel',{bg:'#fff1de'},(g,x,y,l,k,u,v,t,at,w,h)=>{const e=Math.min(u,v,w-1-u,h-1-v),n=hash(x,y)*4;l>.15?g.T(x,y,FL[k](.1+q(l,3)*.7)):e+n>4?g.T(x,y,['#dccbff','#ffe6a6','#ffc9d2','#c7e0ff','#ffd4be','#cdebc4'][k]):0});
S(787,'Each one breathes in turn',{anim:1,bg:'#101418'},(g,x,y,l,k,u,v,t,at,w,h)=>{const z=1+.16*Math.sin(t*1.6-k*1.05),a=at(Math.round((u-w/2)/z+w/2),Math.round((v-h/2)/z+h/2));g.T(x,y,FL[k](q(a,4)))});
S(788,'Fade in, tile by tile, six ways',{anim:1,bg:'#f4f2ee'},(g,x,y,l,k,u,v,t,at,w,h)=>{const p=pingpong(t,1.8,1.4)*1.15,a=u/w,b=v/h,o=[hash(x,y),a,1-b,Math.hypot(a-.5,b-.5)*1.4,((Math.atan2(b-.5,a-.5)/TAU+1.25)%1),1-l][k];g.T(x,y,o<p?FL[k](q(l,4)):'#e3dfd6')});
S(789,'Numbered by brightness',{bg:'#17181c'},(g,x,y,l,k)=>{g.T(x,y,FL[k](0));l>.1&&g.G(x,y,String(Math.min(9,Math.round(l*9))),FL[k](.45+.55*l),1)});
S(790,'One light passes over all six',{anim:1,bg:'#050308'},(g,x,y,l,k,u,v,t)=>{const X_=g.c*(.5+.55*Math.sin(t*.7)),Y_=g.r*(.5+.35*Math.cos(t*.9)),d=Math.hypot(x-X_,y-Y_),f=clamp(1.25-d/24);g.T(x,y,css(FL[k].rgb(q(l,4)).map(c=>c*(.16+.84*f))))});
S(791,'Red channel, everyone else quiet',{bg:'#efece4'},(g,x,y,l,k)=>g.T(x,y,q(l,3)>.6?'#ff3b2c':l>.17?'#1c1d22':'#efece4'));
}
