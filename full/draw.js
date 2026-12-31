'use strict';
/* the dot layer, the heat recipes and the labelling tool's drawing kit, shared by rounds three and four */
const Draw=(()=>{
const{E,all,stp,rnd,p0,B,at,pts}=Kit;
/* ---- dots. d(q) gives a function that returns [colour, size 0 to 1] for the dot at a pixel; g(q) the pixel below */
const dots=(d,g,set)=>q=>{const P=p0(q),D=d(q,P),U=g&&g(q,P);if(set)Object.assign(q.dots,set(q));all(q,(i,x,y)=>{const m=q.Z.m[i],u=q.Z.u[i];q.a[i]=U?U(i,x,y,m,u):B(q,i);const v=D(i,x,y,m,u);if(v){q.dc[i]=v[0];q.dz[i]=clamp(v[1])*255}})};
const ground=(q,P)=>(i,x,y,m,u)=>stp(P.g,u),last=P=>P.s[P.s.length-1];
const cold=(q,i,P)=>q.Z.m[i]?(q.Z.u[i]<.5?P.g[1]:P.g[2]):P.g[0];
/* the F19 recipe itself: quick, dithered, straight from the film */
const classic=o=>q=>{const P=p0(q),R=o||P.s,n=R.length;all(q,i=>{const h=q.G.heat[i];if(h>.07){q.a[i]=R[clamp(h*n*1.05|0,0,n-1)];q.b[i]=P.g[0];q.s[i]=h<.34?q.S.dither:0;q.p[i]=9;return}q.a[i]=cold(q,i,P);q.b[i]=P.g[q.Z.m[i]?0:2];q.s[i]=q.S.dot})};
const by=(h,R,lo=.08,hi=.85)=>R[clamp((h-lo)/(hi-lo)*R.length|0,0,R.length-1)];
const css=(q,i)=>Colour.HX(q.K.C[i]),lum=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]),px=(q,p)=>[(Math.round(p[0])+.5)*q.cell,(Math.round(p[1])+.5)*q.cell],LW=q=>Math.max(1.5,q.H*.0052);
const start=q=>{const x=q.x;q.used=Colour.lay(x,q.W,q.H).map(l=>[l.X-4,l.y-l.S*.8,x.measureText(l.p).width+8,l.S]);x.lineWidth=LW(q);x.lineJoin='miter';x.textAlign='left';x.textBaseline='middle';return x};
const tag=(q,s,X,Y,ci,o={})=>{const x=q.x,fs=q.H*(o.fs||.034);x.font=`700 ${fs}px NeueBit`;const w=x.measureText(s).width+fs*.7,h=fs*1.25;let bx=o.right?X-w:X,by=o.below?Y:Y-h;bx=clamp(bx,0,q.W-w);if(by<0||by+h>q.H||q.used.some(b=>bx<b[0]+b[2]&&bx+w>b[0]&&by<b[1]+b[3]&&by+h>b[1]))return 0;q.used.push([bx,by,w,h]);x.fillStyle=css(q,ci);x.fillRect(bx,by,w,h);x.fillStyle=lum(q.K.C[ci])>.3?'#140a33':'#ffffff';x.fillText(s,bx+fs*.35,by+h*.54);return[bx,by,w,h]};
const pc=(q,i)=>'0.'+(90+Math.round(8*(.5+.5*Math.sin(q.t*.8+i*2)))),nm=(q,i)=>(q.G.T.names[i]||'POINT '+(i+1)).toUpperCase(),knob=(q,X,Y,c,s=.011)=>{const x=q.x,z=q.H*s;x.fillStyle='#ffffff';x.fillRect(X-z,Y-z,z*2,z*2);x.strokeStyle=css(q,c);x.strokeRect(X-z,Y-z,z*2,z*2)};
const hull=L=>{const P=L.map(p=>p.slice()).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=S=>{const o=[];for(const p of S){while(o.length>1&&cr(o[o.length-2],o[o.length-1],p)<=0)o.pop();o.push(p)}o.pop();return o};return[...h(P),...h(P.reverse())]};
const grow=(H,k)=>{const cx=H.reduce((a,p)=>a+p[0],0)/H.length,cy=H.reduce((a,p)=>a+p[1],0)/H.length;return H.map(([x,y])=>{const d=Math.hypot(x-cx,y-cy)||1;return[x+(x-cx)/d*k,y+(y-cy)/d*k]})},inside=(H,x,y)=>{let o=false;for(let i=0,j=H.length-1;i<H.length;j=i++){const[a,b]=H[i],[c,d]=H[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)o=!o}return o};
const bbox=(q,k=7)=>{const L=pts(q).map(a=>a[0]),X=L.map(p=>p[0]),Y=L.map(p=>p[1]);return[clamp(Math.min(...X)-k,1,q.c-2)|0,clamp(Math.min(...Y)-k,1,q.r-2)|0,clamp(Math.max(...X)+k,1,q.c-2)|0,clamp(Math.max(...Y)+k,1,q.r-2)|0]};
const half=[[9,7],[7,8],[10,6],[6,6],[8,9]],rects=(q,k=1)=>pts(q).map(([p,i],j)=>{const[w,h]=half[j%5];return{i,j,x:Math.round(p[0]-w*k),y:Math.round(p[1]-h*k),w:Math.round(w*2*k),h:Math.round(h*2*k)}}),inR=(R,x,y)=>x>=R.x&&x<R.x+R.w&&y>=R.y&&y<R.y+R.h;
const photo=q=>{const X=q.K.extra;all(q,i=>{q.a[i]=q.Z.m[i]?stp(X.slice(1),q.Z.u[i]):X[0]})};
/* the outline of a set of pixels, drawn along their edges */
const outline=(q,f)=>{const x=q.x,s=q.cell;x.beginPath();for(let y=0,i=0;y<q.r;y++)for(let X=0;X<q.c;X++,i++){const a=f(i);if(X<q.c-1&&f(i+1)!==a){x.moveTo((X+1)*s,y*s);x.lineTo((X+1)*s,(y+1)*s)}if(y<q.r-1&&f(i+q.c)!==a){x.moveTo(X*s,(y+1)*s);x.lineTo((X+1)*s,(y+1)*s)}}x.stroke()};
const VIO=['#4b22f0','#2f11b0','#5a35f7','#8f74ff','#c9bdff'],PNK=['#ff9ccb','#e0508f','#ff7ab4','#ffc3de','#ffe9f3'],INK=['#100a26','#1d1442','#33256b','#5a45a8','#9a86e8'],LIL=['#d9ccff','#8d6cf0','#b79dff','#eadfff','#ffffff'],SUN=['#ffd338','#e09a00','#ffbe1a','#ffe98a','#fff8dc'];
return{dots,ground,last,cold,classic,by,css,lum,px,LW,start,tag,pc,nm,knob,hull,grow,inside,bbox,half,rects,inR,photo,outline,VIO,PNK,INK,LIL,SUN}})();
