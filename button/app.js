'use strict';
/* SCALE's pixel button, on the robot's own grid: one button pixel is one tile of the picture.
   It warms under the cursor, then dissolves to orange outward from where he presses. His hand passes in front of it. */
{
const $=q=>document.querySelector(q),stage=$('#stage'),el=$('#signup'),cv=$('#paint'),x=cv.getContext('2d'),B=window.BOT,M=MOVE.M;
const WHITE=[255,255,255],CREAM=hex('#ffe0b4'),ORANGE=hex('#ee8a68'),INK='#21363f',PAD=5,HOLD=.9,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const css=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`,lerp=(a,b,t)=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*t);
/* on the Icons tab the page hands over its own colours and mark; here it is SCALE's white, cream and orange with ones and zeros */
const skin=()=>BG.skin||null;let K=null;
let cur=[-99,-99],g=null,mask=null,busy=false,over=false,down=false,wait=0,pos=0,on=false,held=0,px=0,py=0;
/* ---------- placing it: whole tiles, as near the centre as the grid allows ---------- */
function place(){const F=BG.F;if(!F)return;const w=stage.clientWidth,h=stage.clientHeight,k=Math.min(devicePixelRatio||1,3),text=K?K.text:'Sign up',z=K&&K.zoom||1,key=[w,h,F.c,F.r,k,text,z].join();if(g&&g.key===key)return;
 const tw=F.tw||w/F.c,th=F.th||h/F.r,wide=(x.font='20px Agrandir,Arial,sans-serif',x.measureText(text).width),room=Math.max(120,w-48),fs=Math.min(20*z,20*(room-48*z)/wide),half=K?wide*fs/40+14*z:44,c=Math.max(4,Math.round((K?Math.min(room,Math.max(172,wide+96)*z):172)/tw)),r=Math.max(2,Math.round(56*z/th)),x0=Math.round((w/tw-c)/2),y0=Math.round((h/th-r)/2),C=c+PAD*2,R=r+PAD*2,n=C*R;
 if(el.textContent!==text)el.textContent=text;g={key,text,fs,half,z,F,tw,th,c,r,x0,y0,C,R,n,k,rnd:Float32Array.from({length:n},Math.random),bit:Uint8Array.from({length:n},()=>Math.random()*2),order:new Float32Array(n),heat:new Float32Array(n)};
 Object.assign(el.style,{left:x0*tw+'px',top:y0*th+'px',width:c*tw+'px',height:r*th+'px'});
 Object.assign(cv.style,{left:(x0-PAD)*tw+'px',top:(y0-PAD)*th+'px',width:C*tw+'px',height:R*th+'px'});cv.width=Math.round(C*tw*k);cv.height=Math.round(R*th*k);aimAt(c/2,r/2)}
/* the order the tiles turn in: spreading out from the press, roughened so it breaks up like the original */
function aimAt(X,Y){px=X;py=Y;const far=Math.max(X,g.c-X)+2;for(let y=0,i=0;y<g.R;y++)for(let q=0;q<g.C;q++,i++)g.order[i]=Math.min(1,Math.hypot(q-PAD+.5-X,(y-PAD+.5-Y)*1.15)/far)*.62+g.rnd[i]*.36}
/* ---------- pressing ---------- */
const start=()=>{down=true;wait=calm?0:.55;held=0};
el.addEventListener('pointerenter',e=>{over=e.pointerType!=='touch'});el.addEventListener('pointermove',e=>{if(!g)return;const b=el.getBoundingClientRect();cur=[(e.clientX-b.left)/g.tw,(e.clientY-b.top)/g.th]});el.addEventListener('pointerleave',()=>{over=false});
el.addEventListener('pointerdown',e=>{if(e.button||e.ctrlKey||!g)return;const b=el.getBoundingClientRect();if(pos<.05)aimAt((e.clientX-b.left)/g.tw,(e.clientY-b.top)/g.th);start()});
for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{down=false});
/* from the keyboard he comes and presses the middle */
el.addEventListener('click',e=>{if(e.detail||!g)return;MOVE.set(.5,.5);if(pos<.05)aimAt(g.c/2,g.r/2);start();down=false});
/* the keyboard outline is only for people moving around with Tab */
addEventListener('keydown',e=>{if(e.key==='Tab')document.documentElement.classList.add('tabbing')});addEventListener('pointerdown',()=>document.documentElement.classList.remove('tabbing'),true);
const fingertip=()=>{const t=B.joints().tips[MOVE.act==='r'?0:5];return[t[0]*g.F.c-g.x0,t[1]*g.F.r-g.y0]};
/* ---------- drawing ---------- */
function paint(dt,tip){const{C,R,c,r,tw,th,k,F}=g,REST=K?K.rest:WHITE,CR=K?K.go:CREAM,GO=K?K.go:ORANGE,DP=K?K.go:hex('#d9704e'),lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2],W=cv.width,H=cv.height;x.clearRect(0,0,W,H);const X=i=>Math.round(i*tw*k),Y=i=>Math.round(i*th*k);
 const hid=(q,y)=>{if(!mask||mask.c!==F.c)return false;const a=g.x0-PAD+q,b=g.y0-PAD+y;if(a<0||b<0||a>=F.c||b>=F.r)return false;const w=F.c*2,t=(F.r-1-b)*2;let s=0;for(let v=0;v<2;v++)for(let u=0;u<2;u++)s+=mask.px[((t+v)*w+a*2+u)*4]>127?1:0;return s>1};
 x.textAlign='center';x.textBaseline='middle';x.font=`500 ${th*k*.74}px ui-monospace,Menlo,Consolas,monospace`;
 const cover=[],under=[0,0,0,0];
 for(let y=0,i=0;y<R;y++)for(let q=0;q<C;q++,i++){const inside=q>=PAD&&y>=PAD&&q<PAD+c&&y<PAD+r,o=g.order[i],t=(pos*1.12-o)/.12;
  if(hid(q,y)){if(inside)cover.push(q,y);g.heat[i]*=.9;continue}
  const lab=Math.abs(q+.5-C/2)*tw<g.half&&Math.abs(y+.5-R/2)*th<12*g.z;let col;
  if(inside){const d=Math.min(Math.hypot(q-PAD+.5-tip[0],y-PAD+.5-tip[1]),K?Math.hypot(q-PAD+.5-cur[0],y-PAD+.5-cur[1]):99),near=over?Math.max(0,1-d/(K?Math.max(3.5,60/tw):5.5),/* the words always turn too, breaking up outwards from them */K?Math.min(1,1.6-.6*Math.pow((Math.abs(q+.5-C/2)*tw/g.half)**3+(Math.abs(y+.5-R/2)*th/(12*g.z))**3,1/3)*.8):0):0;g.heat[i]+=(near-g.heat[i])*(1-Math.exp(-dt/(near>g.heat[i]?.06:.35)));
   /* warmth moves in whole steps per tile, like the original's dither */
   const warm=Math.min(1,Math.floor(g.heat[i]*3+g.rnd[i]*.95)/3);col=lerp(REST,CR,warm);if(t>0)col=t<1?lerp(CR,GO,Math.floor(t*3)/3):lerp(GO,g.rnd[i]>.5?CR:DP,g.rnd[i]>.5?(g.rnd[i]-.5)*.22:(.5-g.rnd[i])*.4)}
  else{/* a few pixels scatter past the edge as it turns, then go */const e=Math.max(PAD-q,q-PAD-c+1,PAD-y,y-PAD-r+1);if(!(t>0&&t<1.9&&pos<1)||g.rnd[i]<e*.3)continue;col=e>2?CR:GO}
  /* a soft shade on the tiles right beside his hand lifts it off the button */
  if(inside&&(hid(q-1,y)||hid(q,y-1)||hid(q-1,y-1)))col=lerp(col,[33,54,63],.24);
  if(lab&&inside){for(let j=0;j<3;j++)under[j]+=col[j];under[3]++}
  x.fillStyle=css(col);x.fillRect(X(q),Y(y),X(q+1)-X(q),Y(y+1)-Y(y));
  if(K){/* flat at rest: the marks only show on tiles that have changed */const turned=inside&&t<=0?Math.min(1,Math.floor(g.heat[i]*3+g.rnd[i]*.95)/3):1;if(!lab&&turned>0&&(pos<1||!inside||g.heat[i]>.2)&&K.mark!=='none'){x.save();x.translate((X(q)+X(q+1))/2,(Y(y)+Y(y+1))/2);x.scale(tw*k*K.size,th*k*K.size);x.fillStyle=x.strokeStyle=lum(col)<140?'rgba(255,255,255,.7)':css(lerp(K.rest,[20,16,40],lum(K.rest)>140?.85:.1));DRAW[K.mark](x);x.restore()}}
  else if(!lab||!inside){x.fillStyle=inside&&t<=0?'rgba(33,54,63,.13)':'rgba(255,250,240,.62)';x.fillText(g.bit[i],(X(q)+X(q+1))/2,(Y(y)+Y(y+1))/2+th*k*.04)}}
 x.save();x.beginPath();x.rect(0,0,W,H);for(let i=0;i<cover.length;i+=2)x.rect(X(cover[i]),Y(cover[i+1]),X(cover[i]+1)-X(cover[i]),Y(cover[i+1]+1)-Y(cover[i+1]));x.clip('evenodd');
 /* the words flip to white, or back, whenever the colour behind them calls for it */x.fillStyle=K?readable(under[3]?under.slice(0,3).map(v=>v/under[3]):K.rest,K.ink||(lum(K.rest)<140?'#ffffff':INK),INK):INK;x.font=`${g.fs*k}px Agrandir,Arial,sans-serif`;x.fillText(g.text,W/2,H/2+1*k);x.restore()}
/* ---------- loop ---------- */
let last=0;function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000||.016);last=n;const off=!BG.F;if(K||BG.skin){el.hidden=cv.hidden=off;if(off&&g){M.aim=false;g=null;pos=0;on=down=over=false;wait=0}}if(document.hidden||BG.paused||off)return;K=skin();tick(dt)}
function tick(dt){place();const tip=fingertip();M.aim=over||down||wait>0;
 /* the colour starts when his finger lands, or after a moment if he has a long way to come */
 if(wait>0){M.beat=Math.max(M.beat,.2);wait-=dt;if(wait<=0||Math.hypot((tip[0]-px)*g.tw,(tip[1]-py)*g.th)<16){wait=0;on=true;held=0;M.beat=.22}}else if(down&&!on)on=true;
 if(on&&!down&&wait<=0){held+=dt;if(pos>=1&&held>HOLD){on=false;/* no cursor resting here: he takes his hand away so the label can be read */if(!over)M.on=false}}else held=0;
 const s=calm?9:on?1/.5:1/.6;pos=clamp(pos+(on?dt:-dt)*s,0,1);
 if(!busy){busy=true;const c=g.F.c,r=g.F.r;B.handMask(MOVE.act,c,r).then(p=>{busy=false;mask={px:p,c,r}}).catch(()=>{busy=false})}
 paint(dt,tip)}
window.BTN={tick,get pos(){return pos},get g(){return g},fingertip,get wait(){return wait}};
document.fonts.load('20px Agrandir');B.ready.then(()=>requestAnimationFrame(frame)).catch(()=>{});
}
