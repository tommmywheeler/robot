'use strict';
/* Icon filter. The picture is cut into a few flat bands of light; each band has one colour and one icon.
   The robot and the room are banded separately, so he always stands out however loud the colours get. */
const U_=1/1.5;/* an icon's tile inside its atlas cell, which has room to spare round the edge */
const PLUS={w:.09};/* how thick the plus is, set by the slider */
const DRAW={
 x(x,w=.40){x.save();x.beginPath();x.rect(-.5,-.5,1,1);x.clip();x.lineWidth=w;x.lineCap='butt';x.beginPath();x.moveTo(-.8,-.8);x.lineTo(.8,.8);x.moveTo(.8,-.8);x.lineTo(-.8,.8);x.stroke();x.restore()},
 xs(x,w=.17,r=.27){x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(-r,-r);x.lineTo(r,r);x.moveTo(r,-r);x.lineTo(-r,r);x.stroke()},
 plus(x,w=.24,r=.36){x.lineWidth=w;x.lineCap='butt';x.beginPath();x.moveTo(-r,0);x.lineTo(r,0);x.moveTo(0,-r);x.lineTo(0,r);x.stroke()},
 thin(x){DRAW.plus(x,PLUS.w,.34)},
 dot(x,r=.27){x.beginPath();x.arc(0,0,r,0,7);x.fill()},
 ring(x){x.lineWidth=.15;x.beginPath();x.arc(0,0,.26,0,7);x.stroke()},
 target(x){x.lineWidth=.13;for(let k=0;k<4;k++){x.beginPath();x.arc(0,0,.27,k*Math.PI/2+.30,(k+1)*Math.PI/2-.30);x.stroke()}},
 trefoil(x){for(const[a,b]of[[0,-.19],[-.2,.15],[.2,.15]]){x.beginPath();x.arc(a,b,.155,0,7);x.fill()}},
 grid(x){x.lineWidth=.13;x.lineCap='butt';x.beginPath();for(const k of[-.17,.17]){x.moveTo(k,-.36);x.lineTo(k,.36);x.moveTo(-.36,k);x.lineTo(.36,k)}x.stroke()},
 bow(x){for(const s of[-1,1]){x.beginPath();x.moveTo(s*.07,0);x.lineTo(s*.32,-.33);x.lineTo(s*.32,.33);x.fill()}},
 moon(x){x.beginPath();x.arc(.10,0,.32,Math.PI/2,-Math.PI/2);x.fill()},
 dash(x){x.lineWidth=.19;x.lineCap='round';x.beginPath();x.moveTo(-.2,.2);x.lineTo(.2,-.2);x.stroke()},
 bolt(x){x.lineWidth=.14;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(.09,-.33);x.lineTo(-.1,.02);x.lineTo(.1,-.02);x.lineTo(-.09,.33);x.moveTo(-.3,.06);x.lineTo(-.12,-.0);x.moveTo(.3,-.06);x.lineTo(.12,.0);x.stroke()},
 pair(x){x.lineWidth=.15;x.lineCap='round';x.beginPath();x.moveTo(-.27,.09);x.lineTo(-.05,-.27);x.moveTo(.05,.27);x.lineTo(.27,-.09);x.stroke()},
 diamond(x){x.beginPath();x.moveTo(0,-.35);x.lineTo(.35,0);x.lineTo(0,.35);x.lineTo(-.35,0);x.fill()},
 five(x){for(const[a,b]of[[0,0],[-.24,-.24],[.24,-.24],[-.24,.24],[.24,.24]]){x.beginPath();x.arc(a,b,.095,0,7);x.fill()}},
 star(x){x.lineWidth=.13;x.lineCap='round';x.beginPath();for(let k=0;k<3;k++){const a=k*Math.PI/3+Math.PI/6;x.moveTo(-Math.cos(a)*.32,-Math.sin(a)*.32);x.lineTo(Math.cos(a)*.32,Math.sin(a)*.32)}x.stroke()},
 square(x){x.lineWidth=.14;x.strokeRect(-.24,-.24,.48,.48)},
 none(){},d1(x){DRAW.dot(x,.10)},d2(x){DRAW.dot(x,.18)},d3(x){DRAW.dot(x,.27)},d4(x){DRAW.dot(x,.36)},
 w0(x){DRAW.x(x,.07)},w1(x){DRAW.x(x,.15)},w2(x){DRAW.x(x,.25)},w3(x){DRAW.x(x,.37)},w4(x){DRAW.x(x,.52)}};
const NAMES=Object.keys(DRAW),IX=Object.fromEntries(NAMES.map((n,i)=>[n,i]));
class Icons extends Tiles{
 icons(px){const k='icons|'+px+'|'+PLUS.w;if(this.at.has(k))return this.at.get(k);if(this.at.size>8){const[f,t]=this.at.entries().next().value;this.gl.deleteTexture(t);this.at.delete(f)}
  const c=surf(px*NAMES.length,px),x=c.getContext('2d'),u=px*U_;x.fillStyle='#000';x.fillRect(0,0,c.width,px);x.fillStyle=x.strokeStyle='#fff';NAMES.forEach((n,i)=>{x.save();x.beginPath();x.rect(i*px,0,px,px);x.clip();x.translate((i+.5)*px,px/2);x.scale(u,u);DRAW[n](x);x.restore()});this.gl.activeTexture(this.gl.TEXTURE0);const t=this.tex(c,this.gl.CLAMP_TO_EDGE,true);this.at.set(k,t);return t}
 /* px: composite picture, one pixel per tile, bottom row first; alpha says how much of the tile is robot */
 paint(px,c,r,o,dt=1){const n=c*r,gl=this.gl;if(this.n!==n||this.c!==c){this.n=n;this.c=c;this.v=new Float32Array(n);this.who=new Uint8Array(n);this.band=new Int16Array(n).fill(-999);this.f=new ArrayBuffer((n+1)*28);this.F=new Float32Array(this.f);this.B=new Uint8Array(this.f);this.lv=null}
  const{v,who,band,F,B}=this,hb=new Uint32Array(64),hr=new Uint32Array(64);let nb=0,nr=0;
  for(let y=0,i=0;y<r;y++){let q=(r-1-y)*c*4;for(let x=0;x<c;x++,i++,q+=4){const A=px[q+3],w=A>(who[i]?95:140)?1:0;if(w!==who[i]){who[i]=w;band[i]=-999}const l=(.2126*px[q]+.7152*px[q+1]+.0722*px[q+2])/255;v[i]=l;if(w){hb[l*63|0]++;nb++}else{hr[l*63|0]++;nr++}}}
  /* stretch each part to its own darkest and lightest, slowly, so moving doesn't make the colours jump */
  const span=(h,n,a,b)=>{let s=0,lo=0,hi=1,f=0;for(let k=0;k<64;k++){s+=h[k];if(!f&&s>=n*a){lo=k/63;f=1}if(s>=n*b){hi=k/63;break}}return[lo,Math.max(hi,lo+.12)]},t=[...(nb?span(hb,nb,.10,.97):[.1,.8]),...(nr?span(hr,nr,.05,.97):[.05,.5])];this.lv=this.lv&&dt<1?this.lv.map((a,k)=>a+(t[k]-a)*dt):t;const L=this.lv;
  const bot=o.bot,room=o.room,N=bot.length,K=room.length,on=o.on,isz=o.icon,ph=o.phase||0;let m=0;
  for(let y=0,i=0;y<r;y++)for(let x=0;x<c;x++,i++){const w=who[i],S=w?bot:room,Z=w?N:K;let z=0;
   if(Z>1){let u=(v[i]-L[w?0:2])/(L[w?1:3]-L[w?0:2]);u=u<0?0:u>.9999?.9999:u;if(w)u=Math.pow(u,o.gamma||1);const f=u*Z+(w?ph:o.busy?ph:0);z=band[i];/* hold on to a band until it is clearly left, which stops edges fizzing */if(z===-999||Math.abs(f-z-.5)>.62){z=Math.floor(f);band[i]=z}z=((z%Z)+Z)%Z}
   const e=S[z],C=e.rgb,q=m*7,h=m*28+12;F[q]=x;F[q+1]=y;F[q+2]=1;B[h]=C[0];B[h+1]=C[1];B[h+2]=C[2];B[h+3]=255;F[q+4]=e.ix;F[q+5]=isz*(e.s||1);F[q+6]=on?o.inkA:1;m++}
  const V=this.cv.width,H=this.cv.height,cell=o.cell||Math.max(V/c,H/r),U=this.U,g=o.ground,k=o.ink.map(v=>v/255),k2=(o.ink2||o.ink).map(v=>v/255),apx=Math.max(10,Math.min(160,Math.ceil(cell*isz*1.5)));
  gl.viewport(0,0,V,H);const at=this.icons(apx);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,at);gl.uniform2f(U.V,V,H);gl.uniform1f(U.cell,cell);gl.uniform1f(U.n,NAMES.length);gl.uniform1f(U.tx,0);gl.uniform4f(U.inkD,...k,1);gl.uniform4f(U.inkL,...k2,1);gl.uniform1f(U.rad,0);gl.uniform1f(U.gap,0);gl.uniform1f(U.solid,on?1:0);
  gl.clearColor(g[0]/255,g[1]/255,g[2]/255,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(this.f,0,m*28),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,m)}
}
