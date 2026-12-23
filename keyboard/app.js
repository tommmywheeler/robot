'use strict';
{
const $=s=>document.querySelector(s),stage=$('#stage'),view2=$('#tiles'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const B=window.BOT,A=hex,COR=A('#f6a98a'),HOT=A('#ee8a68'),CREAM=A('#ffe0b4');
/* ---------- the 406 filter, fed by the live scene instead of the clip ---------- */
const LO=.06,HI=.87;SRC.live={w:1920,h:1080,n:1,fps:1,lo:LO,hi:HI};
let F,cell,filter=true,video=false,busy=false,aspect=16/9;
const BONES=[['head','neck'],['neck','lsh'],['neck','rsh'],['lsh','lelb'],['lelb','lwri'],['lwri','lhand'],['rsh','relb'],['relb','rwri'],['rwri','rhand'],['neck','pelvis'],['pelvis','lhip'],['pelvis','rhip'],['lhip','lknee'],['rhip','rknee']];
function tiles(px,J,flip){const n=F.n,c=F.c,r=F.r,{l,R}=cell;for(let y=0,i=0;y<r;y++){let q=(flip?r-1-y:y)*c*4;for(let x=0;x<c;x++,i++,q+=4){const a=R[i*3]=px[q],b=R[i*3+1]=px[q+1],d=R[i*3+2]=px[q+2];l[i]=Math.pow(clamp(((.2126*a+.7152*b+.0722*d)/255-LO)/(HI-LO)),.92)}}
 F.begin(0,1/60,null);if(J){const T=p=>[p[0]*c,p[1]*r];for(const[a,b]of BONES)F.line(T(J[a]),T(J[b]),i=>F.tint(i,COR,.14));for(const k in J)if(k!=='tips')F.dot(...T(J[k]),2.4,HOT,.95,i=>F.ga[i]=.9);for(const p of J.tips)F.dot(...T(p),1.3,CREAM,1)}F.paint(view2)}
/* ---------- layout ---------- */
function layout(){const b=stage.getBoundingClientRect();aspect=clamp(b.width/b.height,.56,16/9);let h=b.height,w=h*aspect;if(w>b.width){w=b.width;h=w/aspect}
 const dpr=Math.min(devicePixelRatio||1,2),r=99,c=Math.round(r*aspect),s=h*dpr>1150?14:11;
 if(!F||F.c!==c||F.s!==s){F=new Frame({src:'live',c,r,s,pal:'tealcoral',set:'binary'});cell={l:new Float32Array(F.n),R:new Uint8Array(F.n*3),cols:c,rows:r,n:F.n};F.at=()=>cell;view2.width=Math.round(F.W);view2.height=Math.round(F.H)}
 const k=filter?1:Math.min(1,1920/(w*dpr))*quality;const W=filter?c*6:Math.round(w*dpr*k),H=filter?r*6:Math.round(h*dpr*k);B.size(W,H,c,r);
 for(const e of[view2,B.renderer.domElement,$('#film')]){e.style.width=w+'px';e.style.height=h+'px'}
 view2.hidden=!filter;B.renderer.domElement.hidden=filter||video;$('#film').hidden=filter||!video;box={w,h}}
let box,quality=1;
/* ---------- input ---------- */
const S=B.S,held=new Set(),KEY={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyW:'reach',KeyS:'pull',KeyA:'tl',KeyD:'tr',Space:'grip'};
let who='r',touched=false;
/* Named as you see them: the arm on the left of the picture is the robot's right. */
function pick(w){who=w;S.both=w==='b';S.active=w==='l'?'l':'r';for(const b of document.querySelectorAll('[data-arm]'))b.setAttribute('aria-pressed',b.dataset.arm===w)}
const setKey=(k,on)=>{if(on){held.add(k);touched=true}else held.delete(k);for(const e of document.querySelectorAll(`[data-key="${k}"]`))e.classList.toggle('on',on)};
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=KEY[e.code],onBtn=e.target.closest&&e.target.closest('button');if(k){if(k==='grip'&&onBtn&&!onBtn.dataset.key)return;e.preventDefault();if(!e.repeat)setKey(k,true);return}if(e.repeat)return;
 if(e.code==='Digit1')pick('r');if(e.code==='Digit2')pick('l');if(e.code==='Digit3')pick('b');if(e.code==='KeyF')$('#filter').click();if(e.code==='KeyR')$('#reset').click();if(e.code==='KeyV')$('#video').click()});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k)setKey(k,false)});addEventListener('blur',()=>[...held].forEach(k=>setKey(k,false)));
for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);setKey(k,true)};b.onpointerup=b.onpointercancel=()=>setKey(k,false);b.oncontextmenu=e=>e.preventDefault()}
for(const b of document.querySelectorAll('[data-arm]'))b.onclick=()=>pick(b.dataset.arm);
$('#filter').onclick=()=>{filter=!filter;$('#filter').setAttribute('aria-pressed',filter);layout()};
$('#reset').onclick=()=>{for(const s of'rl'){S.goal[s].copy(B.HOME[s]);S.vel[s].set(0,0,0);S.grip[s]=0}S.turn=0;orb.ty=orb.tp=0;S.hold={}};
$('#video').onclick=()=>{video=!video;$('#video').setAttribute('aria-pressed',video);const v=$('#film');if(video)v.play().catch(()=>{});else v.pause();layout()};
/* ---------- reach limits: arm length, and staying out of the body ---------- */
const SHO={r:new B.THREE.Vector3(-.162,.123,0),l:new B.THREE.Vector3(.162,.123,0)},d=new B.THREE.Vector3();
function limit(s,p){const side=s==='l'?1:-1;for(let k=0;k<3;k++){p.y=clamp(p.y,-.335,.335);p.z=Math.max(p.z,-.10);
  /* anywhere past its own side of the chest, a hand has to travel in front of the body, never through it */
  const chest=p.y<.17,need=chest?.195:.245,wide=chest?.165:.150,out=p.x*side;if(out<wide&&p.z<need){if(out>wide-.035&&p.z<.06)p.x=side*wide;else p.z=need}
  d.copy(p).sub(SHO[s]);const L=d.length();if(L>.447)p.copy(SHO[s]).addScaledVector(d,.447/L);if(L<.15)p.copy(SHO[s]).addScaledVector(d,.15/L);
  if(p.x*side<-.17)p.x=-.17*side}}
const wv=new B.THREE.Vector3(),UP=new B.THREE.Vector3(0,1,0);
function drive(dt){const h=k=>held.has(k)?1:0,mx=h('right')-h('left'),my=h('up')-h('down'),mz=h('reach')-h('pull');
 S.turn=clamp(S.turn+(h('tr')-h('tl'))*dt*1.15,-.55,.95);const yaw=B.root.rotation.y;
 for(const s of'rl'){const on=S.both||s===S.active;wv.set(mx,my,0);if(on&&wv.lengthSq()>1)wv.normalize();if(!on)wv.set(0,0,0);wv.multiplyScalar(.62).applyAxisAngle(UP,-yaw);if(on)wv.z+=mz*.5;
  const v=S.vel[s];v.lerp(wv,1-Math.exp(-dt*(wv.lengthSq()?9:13)));if(!(drag&&drag.s===s)){S.goal[s].addScaledVector(v,dt);if(v.lengthSq()>1e-7)limit(s,S.goal[s])}S.grip[s]=on&&h('grip')?1:0}}
/* ---------- dragging: a hand, or the view ---------- */
let drag=null;const orb={y:0,p:0,ty:0,tp:0},ray=new B.THREE.Raycaster(),pl=new B.THREE.Plane(),q=new B.THREE.Vector3(),q2=new B.THREE.Vector3(),n2=new B.THREE.Vector2();
const at=e=>{const r=(filter?view2:video?$('#film'):B.renderer.domElement).getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
stage.onpointerdown=e=>{if(!ready)return;touched=true;const[u,v]=at(e),J=B.joints();let best=.10,s=null;for(const k of'rl'){const t=J[k+'hand'],D=Math.hypot((t[0]-u)*aspect,t[1]-v);if(D<best){best=D;s=k}}stage.setPointerCapture(e.pointerId);
 if(s){pick(s);B.N[s+'hand'].getWorldPosition(q);B.cam.getWorldDirection(q2);pl.setFromNormalAndCoplanarPoint(q2,q);hit(u,v,q2);drag={s,o:q.clone().sub(q2)}}else drag={x:e.clientX,y:e.clientY,ty:orb.ty,tp:orb.tp};stage.classList.add('drag')};
function hit(u,v,o){n2.set(u*2-1,1-v*2);ray.setFromCamera(n2,B.cam);ray.ray.intersectPlane(pl,o)}
stage.onpointermove=e=>{if(!drag){if(ready&&e.pointerType==='mouse'){const[u,v]=at(e),J=B.joints();stage.classList.toggle('near','rl'.split('').some(k=>Math.hypot((J[k+'hand'][0]-u)*aspect,J[k+'hand'][1]-v)<.10))}return}
 if(drag.s){hit(...at(e),q2);q2.add(drag.o);B.root.worldToLocal(q2);S.goal[drag.s].copy(q2);limit(drag.s,S.goal[drag.s])}else{orb.ty=clamp(drag.ty-(e.clientX-drag.x)/box.w*.7,-.24,.24);orb.tp=clamp(drag.tp+(e.clientY-drag.y)/box.h*.35,-.09,.12)}};
stage.onpointerup=stage.onpointercancel=()=>{drag=null;stage.classList.remove('drag')};
/* ---------- loop ---------- */
let last=0,ready=false,slow=0;const film=document.createElement('canvas'),fx=film.getContext('2d',{willReadFrequently:true});
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(document.hidden||GAME.paused)return;
 if(video){if(filter&&$('#film').readyState>1){film.width=F.c;film.height=F.r;const vw=720*aspect;fx.imageSmoothingQuality='high';fx.drawImage($('#film'),(1280-vw)/2,0,vw,720,0,0,F.c,F.r);tiles(fx.getImageData(0,0,F.c,F.r).data,null,false)}return}
 step(dt);B.render(!filter);
 if(filter&&!busy){busy=true;const c=F.c,r=F.r,J=B.joints(),buf=new Uint8Array(c*r*4);B.down();B.renderer.readRenderTargetPixelsAsync(B.R().dn,0,0,c,r,buf).then(()=>{busy=false;if(filter&&!video&&F.c===c)tiles(buf,J,true)}).catch(e=>{busy=false;console.error(e)})}
 /* a slower machine gets a slightly smaller picture rather than a jerky one */
 if(!filter&&now>4000){slow=mix(slow,dt>.024?1:0,.02);if(slow>.6&&quality>.55){quality*=.85;slow=0;layout()}}}
function step(dt){drive(dt);B.pose(dt);orb.y+=(orb.ty-orb.y)*(1-Math.exp(-dt*6));orb.p+=(orb.tp-orb.p)*(1-Math.exp(-dt*6));const t=S.t,w=calm?0:1,y=orb.y+w*(.012*Math.sin(t*.31)),p=orb.p+w*.004*Math.sin(t*.43);
 const cx=aspect<1.2?-.07:B.CX;B.cam.position.set(cx*1+Math.sin(y)*B.D0*Math.cos(p),Math.sin(p)*B.D0,Math.cos(y)*Math.cos(p)*B.D0);B.cam.lookAt(cx,0,0)}
window.GAME={step,layout,S,tiles,get F(){return F},limit,pick,held,setKey};
B.ready.then(()=>{stage.append(B.renderer.domElement);pick('r');for(let i=0;i<200;i++)B.pose(1/60);layout();new ResizeObserver(()=>layout()).observe(stage);ready=true;$('#load').remove();requestAnimationFrame(frame)}).catch(e=>{console.error(e);$('#load').textContent='The scene could not load. Reload to try again, in an up-to-date Chrome, Edge or Safari.'});
}
