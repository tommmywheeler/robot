'use strict';
/* The control panel's filter. Every tile is its own small square on the graphics card, so size, shape, spacing and characters can all change live, and sizes can mix in one picture. At its defaults it matches filter 406. */
class Tiles{
 constructor(cv){this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)throw new Error('WebGL 2 is not available');
  const sh=(t,x)=>{const q=gl.createShader(t);gl.shaderSource(q,x);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(q));return q},P=this.P=gl.createProgram();
  gl.attachShader(P,sh(gl.VERTEX_SHADER,`#version 300 es
layout(location=0)in vec3 box;layout(location=1)in vec4 col;layout(location=2)in vec3 gly;uniform vec2 V;uniform float cell;out vec2 f;flat out vec4 c;flat out vec3 g;flat out float s;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 a=floor(box.xy*cell+.5),b=floor((box.xy+box.z)*cell+.5);vec2 p=mix(a,b,q);f=q;c=col;g=gly;s=b.x-a.x;gl_Position=vec4(p/V*2.-1.,0.,1.);gl_Position.y*=-1.;}`));
  gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec2 f;flat in vec4 c;flat in vec3 g;flat in float s;uniform sampler2D G,X;uniform vec2 V;uniform float n,rad,gap,tx,tsc,solid;uniform vec4 inkD,inkL;out vec4 o;
float sl(float b,float v){return v<=.5?b-(1.-2.*v)*b*(1.-b):b+(2.*v-1.)*((b<=.25?((16.*b-12.)*b+4.)*b:sqrt(b))-b);}
void main(){vec3 k=c.rgb;float a=c.a*solid;vec2 p=(f-.5)*s;
 if(rad>0.||gap>0.){float h=s*.5*(1.-gap),r=h*rad;vec2 q=abs(p)-(h-r);float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;a*=clamp(.5-d,0.,1.);}
 if(g.z>0.&&g.y>0.){vec2 q=(f-.5)/g.y/1.5+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float m=texture(G,vec2((g.x+q.x)/n,q.y)).r*g.z;float y=dot(k,vec3(.2126,.7152,.0722));
   if(solid>.5)k=mix(k,y>.66?inkD.rgb:inkL.rgb,m);else a=m;}}
 if(tx>0.){float v=texture(X,vec2(gl_FragCoord.x,V.y-gl_FragCoord.y)*tsc).r;k=mix(k,vec3(sl(k.r,v),sl(k.g,v),sl(k.b,v)),tx);}
 o=vec4(k*a,a);}`));
  gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(P));gl.useProgram(P);this.U={};for(const n of['V','cell','G','X','n','rad','gap','tx','tsc','solid','inkD','inkL'])this.U[n]=gl.getUniformLocation(P,n);gl.uniform1i(this.U.G,0);gl.uniform1i(this.U.X,1);
  this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);this.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);const st=28;gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,st,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,st,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,st,16);for(const i of[0,1,2])gl.vertexAttribDivisor(i,1);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);this.at=new Map();this.tt={};this.ks='';this.LUT=null}
 tex(c,wrap,mip){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return t}
 glyphs(chars,px){const k=chars+'|'+px;if(this.at.has(k))return this.at.get(k);if(this.at.size>10){const[f,t]=this.at.entries().next().value;this.gl.deleteTexture(t);this.at.delete(f)}const c=surf(px*chars.length,px),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,px);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='500 '+px/1.5+'px ui-monospace,"SF Mono",Menlo,"DejaVu Sans Mono",monospace';chars.forEach((h,i)=>{x.save();x.beginPath();x.rect(i*px,0,px,px);x.clip();x.fillText(h,(i+.5)*px,px*.52);x.restore()});this.gl.activeTexture(this.gl.TEXTURE0);const t=this.tex(c,this.gl.CLAMP_TO_EDGE,true);this.at.set(k,t);return t}
 /* px: the picture at one pixel per tile, bottom row first, alpha is how much of the tile is robot */
 draw(px,c,r,J,o){const n=c*r,gl=this.gl;if(this.n!==n||this.c!==c){this.n=n;this.c=c;this.l=new Float32Array(n);this.rgb=new Float32Array(n*3);this.ac=new Uint8Array(n);this.em=new Uint8Array(n);this.used=new Uint8Array(n);this.S1=new Float64Array((c+1)*(r+1));this.S2=new Float64Array((c+1)*(r+1));this.f=new ArrayBuffer((n+1)*28);this.F=new Float32Array(this.f);this.B=new Uint8Array(this.f)}
  const{l,rgb,ac,em,used,S1,S2,F,B}=this,ks=o.colours.join();if(ks!==this.ks){const s=o.colours.map(hex),m=s.length-1;this.LUT=Array.from({length:256},(_,i)=>{const v=i/255*m,j=Math.min(m-1,v|0);return s[j].map((a,k)=>mix(a,s[j+1][k],v-j))});this.ks=ks}
  const L=this.LUT,nat=o.original,steps=o.steps,ct=o.contrast,br=o.brightness;ac.fill(0);used.fill(0);
  for(let y=0,i=0;y<r;y++){let q=(r-1-y)*c*4;for(let x=0;x<c;x++,i++,q+=4){let R=px[q],G=px[q+1],b=px[q+2];const A=px[q+3];em[i]=0;if(o.plain){if(A<110){em[i]=1;l[i]=0;const g=o.groundRgb;rgb[i*3]=g[0];rgb[i*3+1]=g[1];rgb[i*3+2]=g[2];continue}const k=255/A;R=Math.min(255,R*k);G=Math.min(255,G*k);b=Math.min(255,b*k)}
   let v=Math.pow(clamp(((.2126*R+.7152*G+.0722*b)/255-.06)/.81),.92);v=clamp((v-.42)*ct+.42+br);if(o.invert)v=1-v;if(steps>1)v=Math.min(steps-1,v*steps|0)/(steps-1);l[i]=v;const q3=L[v*255|0],m=v*255,j=i*3;rgb[j]=q3[0]+(m+(R-m)*mix(.68,1.25,nat)-q3[0])*nat;rgb[j+1]=q3[1]+(m+(G-m)*mix(.68,1.25,nat)-q3[1])*nat;rgb[j+2]=q3[2]+(m+(b-m)*mix(.68,1.25,nat)-q3[2])*nat}}
  /* the real joints, sized to the picture so they keep their weight at any pixel size */
  const tint=(x,y,C,a,mark)=>{x|=0;y|=0;if(x<0||y<0||x>=c||y>=r)return;const j=(y*c+x)*3;for(let k=0;k<3;k++)rgb[j+k]+=(C[k]-rgb[j+k])*a;if(mark){ac[y*c+x]=1;em[y*c+x]=0}},T=p=>[p[0]*c,p[1]*r],u=r/99;
  const dot=(p,R,C)=>{const[X,Y]=T(p);R=Math.max(.72,R*u*o.markSize);for(let y=Math.floor(Y-R);y<=Y+R;y++)for(let x=Math.floor(X-R);x<=X+R;x++){const d=Math.hypot(x+.5-X,y+.5-Y);if(d<R)tint(x,y,C,.95*(R<1?1:sm(R,R*.35,d)),d<R*.8)}};
  if(o.bones>0){const C=o.boneRgb||o.accentRgb;for(const[a,b]of BONES){const A=T(J[a]),Z=T(J[b]),m=Math.ceil(Math.max(Math.abs(Z[0]-A[0]),Math.abs(Z[1]-A[1]))*1.4)+1;let w=-1;for(let k=0;k<=m;k++){const x=mix(A[0],Z[0],k/m)|0,y=mix(A[1],Z[1],k/m)|0,i=y*c+x;if(i!==w)tint(x,y,C,o.bones,o.bones>.4);w=i}}}
  if(o.joints)for(const k in J)if(k!=='tips')dot(J[k],2.4,o.accentRgb);if(o.tips)for(const p of J.tips)dot(p,1.3,o.tipRgb);
  const chars=o.charList,N=chars.length,al=.72*o.numStrength;let m=0;
  const put=(x,y,s,v,R,G,b,e,mark)=>{const q=m*7,h=m*28+12;F[q]=x;F[q+1]=y;F[q+2]=s;B[h]=R<0?0:R>255?255:R;B[h+1]=G<0?0:G>255?255:G;B[h+2]=b<0?0:b>255?255:b;B[h+3]=e?0:255;F[q+4]=Math.min(N-1,v*N|0);F[q+5]=o.numSize*mix(1,.42+.95*Math.pow(v,.75),o.numByLight);F[q+6]=e?0:Math.min(1,o.tiles?(mark?Math.min(1,al*1.25):al*(.56+.88*Math.abs(v-.5))):Math.min(1,o.numStrength*1.1));m++};
  if(o.merge>0){const W=c+1;for(let y=0;y<r;y++){let a=0,b=0;for(let x=0;x<c;x++){const i=y*c+x,v=ac[i]?l[i]+9*(1+((x+y)&1)):em[i]?-1:l[i];a+=v;b+=v*v;const j=(y+1)*W+x+1;S1[j]=S1[j-W]+a;S2[j]=S2[j-W]+b}}
   for(let k=o.merge;k>0;k--){const s=1<<k,th=o.mergeEase*(1-.12*(k-1));for(let y=0;y+s<=r;y+=s)for(let x=0;x+s<=c;x+=s){const i=y*c+x;if(used[i])continue;const a=y*W+x,b=a+s,d=a+s*W,e=d+s,A=s*s,g=(S1[e]-S1[d]-S1[b]+S1[a])/A,sd=Math.sqrt(Math.max(0,(S2[e]-S2[d]-S2[b]+S2[a])/A-g*g));if(sd>th)continue;let R=0,G=0,Z=0;for(let v=0;v<s;v++)for(let w=0;w<s;w++){const q=i+v*c+w;used[q]=1;R+=rgb[q*3];G+=rgb[q*3+1];Z+=rgb[q*3+2]}put(x,y,s,clamp(g),R/A,G/A,Z/A,em[i],0)}}}
  for(let y=0,i=0;y<r;y++)for(let x=0;x<c;x++,i++)if(!used[i])put(x,y,1,l[i],rgb[i*3],rgb[i*3+1],rgb[i*3+2],em[i],ac[i]);
  const V=this.cv.width,H=this.cv.height,cell=Math.max(V/c,H/r),U=this.U,g=o.groundRgb.map(v=>v/255),big=cell*(1<<o.merge)*o.numSize*1.5*(o.numByLight>0?1.3:1),apx=Math.max(8,Math.min(200,Math.ceil(big)));
  this.count=m;gl.viewport(0,0,V,H);gl.activeTexture(gl.TEXTURE0);const at=this.glyphs(chars,apx);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,at);gl.activeTexture(gl.TEXTURE1);const tk=o.texture;if(!this.tt[tk])this.tt[tk]=this.tex(textureTile(tk),gl.REPEAT,true);gl.bindTexture(gl.TEXTURE_2D,this.tt[tk]);
  gl.uniform2f(U.V,V,H);gl.uniform1f(U.cell,cell);gl.uniform1f(U.n,N);gl.uniform1f(U.tx,o.textureStrength);gl.uniform1f(U.tsc,1/(384*o.dpr*.85));gl.uniform4f(U.inkD,.282,.278,.349,1);gl.uniform4f(U.inkL,1,.945,.871,1);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);
  /* one sheet of ground colour, then the tiles */
  const z=m*7,h=m*28+12;F[z]=0;F[z+1]=0;F[z+2]=Math.max(c,r)+2;B[h]=g[0]*255;B[h+1]=g[1]*255;B[h+2]=g[2]*255;B[h+3]=255;F[z+4]=0;F[z+5]=1;F[z+6]=0;gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(this.f,0,(m+1)*28),gl.DYNAMIC_DRAW);
  const ptr=b=>{gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,b);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,28,b+12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,28,b+16)};
  ptr(m*28);gl.uniform1f(U.rad,0);gl.uniform1f(U.gap,0);gl.uniform1f(U.solid,1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,1);ptr(0);gl.uniform1f(U.rad,o.radius);gl.uniform1f(U.gap,o.gap);gl.uniform1f(U.solid,o.tiles?1:0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,m)}
}
const BONES=[['head','neck'],['neck','lsh'],['neck','rsh'],['lsh','lelb'],['lelb','lwri'],['lwri','lhand'],['rsh','relb'],['relb','rwri'],['rwri','rhand'],['neck','pelvis'],['pelvis','lhip'],['pelvis','rhip'],['lhip','lknee'],['rhip','rknee']];

/* text colour for a background: keep the wanted one while it reads, otherwise white or dark, whichever is clearer */
const readable=(bg,want,dark='#17123a')=>{const l=c=>{const[r,g,b]=c.map(v=>(v/=255)<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*r+.7152*g+.0722*b},k=c=>{const a=l(bg),b=l(hex(c));return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};return k(want)>=4.2?want:k('#ffffff')>=Math.min(3,k(dark))?'#ffffff':dark};
