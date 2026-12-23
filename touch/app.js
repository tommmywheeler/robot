'use strict';
{
const $=s=>document.querySelector(s),stage=$('#stage'),out=$('#tiles'),{step,M}=MOVE,O=null;
const B=window.BOT,S=B.S,A=hex,COR=A('#f6a98a'),HOT=A('#ee8a68'),CREAM=A('#ffe0b4');
/* ---------- filter 406 on the live scene ---------- */
const LO=.06,HI=.87;SRC.live={w:1920,h:1080,n:1,fps:1,lo:LO,hi:HI};
const BONES=[['head','neck'],['neck','lsh'],['neck','rsh'],['lsh','lelb'],['lelb','lwri'],['lwri','lhand'],['rsh','relb'],['relb','rwri'],['rwri','rhand'],['neck','pelvis'],['pelvis','lhip'],['pelvis','rhip'],['lhip','lknee'],['rhip','rknee']];
let F,cell,filter=!new URLSearchParams(location.search).has('raw'),busy=false,aspect=16/9,quality=1;
function tiles(px,J){const c=F.c,r=F.r,{l,R}=cell;for(let y=0,i=0;y<r;y++){let q=(r-1-y)*c*4;for(let x=0;x<c;x++,i++,q+=4){const a=R[i*3]=px[q],b=R[i*3+1]=px[q+1],d=R[i*3+2]=px[q+2];l[i]=Math.pow(clamp(((.2126*a+.7152*b+.0722*d)/255-LO)/(HI-LO)),.92)}}
 F.begin(0,1/60,null);const T=p=>[p[0]*c,p[1]*r];for(const[a,b]of BONES)F.line(T(J[a]),T(J[b]),i=>F.tint(i,COR,.14));for(const k in J)if(k!=='tips')F.dot(...T(J[k]),2.4,HOT,.95,i=>F.ga[i]=.9);for(const p of J.tips)F.dot(...T(p),1.3,CREAM,1);F.paint(out)}
/* fill the window, whatever its shape */
function layout(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;aspect=MOVE.aspect=w/h;const dpr=Math.min(devicePixelRatio||1,2),wide=aspect>16/9,c=wide?176:Math.max(24,Math.round(99*aspect)),r=wide?Math.max(24,Math.round(176/aspect)):99,s=Math.max(w,h)*dpr>1900?14:11;
 if(!F||F.c!==c||F.r!==r||F.s!==s){F=new Frame({src:'live',c,r,s,pal:'tealcoral',set:'binary'});cell={l:new Float32Array(F.n),R:new Uint8Array(F.n*3),cols:c,rows:r,n:F.n};F.at=()=>cell;out.width=Math.round(F.W);out.height=Math.round(F.H)}
 const k=Math.min(1,1920/(w*dpr))*quality;B.size(filter?c*6:Math.round(w*dpr*k),filter?r*6:Math.round(h*dpr*k),c,r);out.hidden=!filter;B.renderer.domElement.hidden=filter}
addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){filter=!filter;layout()}});
/* ---------- loop ---------- */
let last=0,slow=0;
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000||.016);last=n;if(document.hidden||BG.paused)return;step(dt);B.render(!filter);
 if(filter&&!busy){busy=true;const c=F.c,r=F.r,J=B.joints(),buf=new Uint8Array(c*r*4);B.down();B.renderer.readRenderTargetPixelsAsync(B.R().dn,0,0,c,r,buf).then(()=>{busy=false;if(filter&&F.c===c&&F.r===r)tiles(buf,J)}).catch(e=>{busy=false;console.error(e)})}
 if(!filter&&n>4000){slow=mix(slow,dt>.024?1:0,.02);if(slow>.6&&quality>.55){quality*=.85;slow=0;layout()}}}
window.BG={step,M,S,layout,tip:MOVE.tip,set:MOVE.set,get act(){return MOVE.act},get F(){return F}};
B.ready.then(()=>{stage.append(B.renderer.domElement);B.cam.position.set(MOVE.cy(),0,B.D0);B.cam.updateMatrixWorld();layout();for(let i=0;i<260;i++)step(1/60);new ResizeObserver(layout).observe(stage);requestAnimationFrame(frame);requestAnimationFrame(()=>stage.classList.add('in'))}).catch(e=>{console.error(e);stage.classList.add('in')});
}
