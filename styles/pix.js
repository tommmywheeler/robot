'use strict';
/* Draws any photo or video in the pixel style. Every tone gets one tile design, drawn once and then stamped, so many pictures can run on one page. */
const SHAPES={numbers:'Numbers',dots:'Dots on pixels',round:'Round dots',x:'X on pixels',marks:'A mark per tone',plain:'Plain pixels'};
/* Six parts of the brand. Quiet: five stops blended, for photography. Loud: four flat colours, for thumbnails, social and campaigns. */
const PARTS={
 brand:{name:'Scale',quiet:['#305b6a','#63949a','#b4c7bf','#e4a99b','#ffe6bf'],loud:['#0b4a57','#ff7440','#ffc09c','#fff1de'],pop:['#ee8a68','#ffe04a']},
 research:{name:'Research',quiet:['#39336a','#7069a8','#b4abd4','#e8b7bf','#fbe6c8'],loud:['#4a1fe0','#9a7bff','#f7b2dc','#fff2df'],pop:['#ff8156','#ff7440']},
 data:{name:'Data',quiet:['#24458a','#5c82bf','#a9c2da','#e4cfb8','#fff1d2'],loud:['#0b35c9','#3f92ff','#aee0ff','#fffbea'],pop:['#f58a5c','#ff7440']},
 enterprise:{name:'Enterprise',quiet:['#1f4a3d','#50866b','#a5bf9b','#e0c78f','#fbeec8'],loud:['#0a5c3b','#37b86e','#cbf07f','#fffde4'],pop:['#f0875a','#ff7440']},
 public:{name:'Public sector',quiet:['#542b3e','#95596a','#cda09f','#eac7a0','#fbebcf'],loud:['#8d1138','#f2496b','#ffb7aa','#fff1de'],pop:['#ff8350','#ffd23f']},
 physical:{name:'Physical AI',quiet:['#2d3237','#687076','#aeb4b1','#dfcab7','#faeeda'],loud:['#17181c','#ff6a2b','#ffc94a','#fff7df'],pop:['#f4824f','#7fc4ff']},
 sand:{name:'Sand',quiet:['#5a4a34','#947b54','#c6ab7a','#e3cf9f','#fcf1d2'],loud:['#b06a00','#ffb51f','#ffe07a','#fffbe6'],pop:['#d9603a','#4a1fe0']}};
class Pix{
 static sprites=new Map();
 static tones(part,loud,shape){const P=PARTS[part],s=(loud?P.loud:P.quiet).map(hex);if(loud)return s;const n=shape==='numbers'?11:6;return Array.from({length:n},(_,i)=>{const v=i/(n-1)*4,j=Math.min(3,v|0);return s[j].map((a,k)=>mix(a,s[j+1][k],v-j))})}
 /* one row of tiles: every tone, then the highlight and its small companion. Two rows, for the 0 and the 1. */
 static sheet(part,loud,shape,px){const key=[part,loud,shape,px].join(),M=Pix.sprites;if(M.has(key))return M.get(key);if(M.size>160)M.delete(M.keys().next().value);
  const T=Pix.tones(part,loud,shape),K=T.length,pop=hex(PARTS[part].pop[loud?1:0]),all=[...T,pop,mixc(pop,T[K-1],.72)],cv=surf(px*all.length,px*2),x=cv.getContext('2d');
  for(let b=0;b<2;b++)all.forEach((C,k)=>{const t=k<K?k/(K-1):k===K?.55:.95,lum=(.2126*C[0]+.7152*C[1]+.0722*C[2])/255,ink=lum>.56?mixc(C,mixc(T[0],[0,0,0],.25),loud?.85:.6):mixc(C,T[K-1],loud?.75:.5);
   x.save();x.beginPath();x.rect(k*px,b*px,px,px);x.clip();x.translate((k+.5)*px,(b+.5)*px);const round=shape==='round';x.fillStyle=str(round&&k<K?T[0]:round?T[0]:C);x.fillRect(-px,-px,px*2,px*2);x.fillStyle=x.strokeStyle=str(ink);x.scale(px,px);
   if(round){if(k){x.fillStyle=str(C);x.beginPath();x.arc(0,0,k>=K?.47:.13+.35*Math.pow(t,.8),0,7);x.fill()}else{x.fillStyle=str(mixc(C,T[1],.55));x.beginPath();x.arc(0,0,.085,0,7);x.fill()}}
   else if(shape==='dots'){x.beginPath();x.arc(0,0,.15+.13*(k<K?Math.abs(t-.35):.5),0,7);x.fill()}
   else if(shape==='x'){x.scale(.92,.92);DRAW.xs(x,.15,.24)}
   else if(shape==='marks'){const L=['dot','dash','plus','xs','ring','trefoil'],L4=['dot','xs','ring','trefoil'];x.scale(.86,.86);DRAW[k>=K?'target':(K===4?L4:L)[k]](x)}
   else if(shape==='numbers'){x.scale(1/px,1/px);x.globalAlpha=loud?.8:.85;x.font=`500 ${px*.72}px ui-monospace,"SF Mono",Menlo,"DejaVu Sans Mono",monospace`;x.textAlign='center';x.textBaseline='middle';x.fillText(b,0,px*.04)}
   x.restore()});const o={cv,K,px};M.set(key,o);return o}
 constructor(cv){this.cv=cv;this.x=cv.getContext('2d');this.s=surf(1,1);this.sx=cx2(this.s)}
 /* o: part, loud, shape, across, mixed, crop [cx,cy,zoom], points [[x,y,size,companion]], moving */
 draw(src,sw,sh,o){const{cv}=this,k=Math.min(devicePixelRatio||1,2),W=Math.round(cv.clientWidth*k),H=Math.round(cv.clientHeight*k);if(!W||!H||!sw)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const cell=Math.max(4,Math.round(W/o.across)),c=Math.ceil(W/cell),r=Math.ceil(H/cell),n=c*r,Q=4,A=c/r,[cx,cy,z]=o.crop||[.5,.5,1];
  let vw=Math.min(sw,sh*A)/z,vh=vw/A;const X0=clamp(cx*sw-vw/2,0,sw-vw),Y0=clamp(cy*sh-vh/2,0,sh-vh);
  const s=this.s,sx=this.sx;if(s.width!==c*Q||s.height!==r*Q){s.width=c*Q;s.height=r*Q;this.band=null}sx.imageSmoothingQuality='high';sx.drawImage(src,X0,Y0,vw,vh,0,0,c*Q,r*Q);
  const d=sx.getImageData(0,0,c*Q,r*Q).data,l=new Float32Array(n);for(let y=0;y<r*Q;y++)for(let x=0,i=y*c*Q*4,q=(y/Q|0)*c;x<c*Q;x++,i+=4)l[q+(x/Q|0)]+=(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]);
  /* full range for every picture, then a little local contrast so edges survive at this size */
  const h=new Uint32Array(256);for(let i=0;i<n;i++){l[i]/=Q*Q*255;h[l[i]*255|0]++}let a=0,lo=0,hi=1,f=0;for(let i=0;i<256;i++){a+=h[i];if(!f&&a>=n*.02){lo=i/255;f=1}if(a>=n*.985){hi=i/255;break}}
  if(o.moving&&this.lo!==undefined){lo=this.lo+=(lo-this.lo)*.06;hi=this.hi+=(hi-this.hi)*.06}this.lo=lo;this.hi=hi;const g=o.gamma||1,v=new Float32Array(n);for(let i=0;i<n;i++)l[i]=Math.pow(clamp((l[i]-lo)/Math.max(.1,hi-lo)),g);
  for(let y=0,i=0;y<r;y++)for(let x=0;x<c;x++,i++){let q=0,m=0;for(let b=-1;b<2;b++)for(let e=-1;e<2;e++){const X=x+e,Y=y+b;if(X<0||Y<0||X>=c||Y>=r)continue;q+=l[Y*c+X];m++}v[i]=clamp(l[i]+(l[i]-q/m)*(o.edge??.75))}
  const S=Pix.sheet(o.part,o.loud,o.shape,cell),K=S.K,mk=new Uint8Array(n);
  if(o.points)for(const[px,py,R,small]of o.points){const x=(px*sw-X0)/vw*c,y=(py*sh-Y0)/vh*r,q=Math.max(.72,R*c/100*z);for(let b=Math.floor(y-q);b<=y+q;b++)for(let e=Math.floor(x-q);e<=x+q;e++)if(b>=0&&e>=0&&b<r&&e<c&&Math.hypot(e+.5-x,b+.5-y)<q&&!(small&&mk[b*c+e]))mk[b*c+e]=small?2:1}
  const B=this.band&&this.band.K===K&&o.moving?this.band:Object.assign(new Int8Array(n).fill(-1),{K}),x=this.x;this.band=B;
  const put=(e,b,size,t,mark)=>{let q;if(mark)q=K+mark-1;else{const u=t*K,i=b*c+e;q=B[i];if(q<0||size>1||Math.abs(u-q-.5)>.62)q=Math.min(K-1,u|0);B[i]=q}const P=size>1?Pix.sheet(o.part,o.loud,o.shape,cell*size):S,p=P.px,one=o.shape==='numbers'?(mark?(e*7+b*13)%3&1:t>.5?1:0):0;x.drawImage(P.cv,q*p,one*p,p,p,e*cell,b*cell,p,p)};
  const used=new Uint8Array(n);if(o.mixed)for(const z of[4,2])for(let y=0;y+z<=r;y+=z)for(let e=0;e+z<=c;e+=z){let q=0,q2=0,bad=0;for(let b=0;b<z&&!bad;b++)for(let w=0;w<z;w++){const i=(y+b)*c+e+w;if(mk[i]||used[i]){bad=1;break}q+=v[i];q2+=v[i]*v[i]}if(bad)continue;const N=z*z,m=q/N;if(Math.sqrt(Math.max(0,q2/N-m*m))>(z===4?.055:.085))continue;for(let b=0;b<z;b++)for(let w=0;w<z;w++)used[(y+b)*c+e+w]=1;put(e,y,z,m,0)}
  for(let y=0,i=0;y<r;y++)for(let e=0;e<c;e++,i++)if(!used[i])put(e,y,1,v[i],mk[i])}
}
function mixc(a,b,t){return[0,1,2].map(i=>a[i]+(b[i]-a[i])*t)}
