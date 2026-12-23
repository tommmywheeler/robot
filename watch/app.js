'use strict';
{
const $=s=>document.querySelector(s),stage=$('#stage'),out=$('#tiles'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const B=window.BOT,T3=B.THREE,S=B.S,O=S.m,ss=B.ss,A=hex,COR=A('#f6a98a'),HOT=A('#ee8a68'),CREAM=A('#ffe0b4'),V=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z);
/* ---------- filter 406 on the live scene ---------- */
const LO=.06,HI=.87;SRC.live={w:1920,h:1080,n:1,fps:1,lo:LO,hi:HI};
const BONES=[['head','neck'],['neck','lsh'],['neck','rsh'],['lsh','lelb'],['lelb','lwri'],['lwri','lhand'],['rsh','relb'],['relb','rwri'],['rwri','rhand'],['neck','pelvis'],['pelvis','lhip'],['pelvis','rhip'],['lhip','lknee'],['rhip','rknee']];
let F,cell,filter=!new URLSearchParams(location.search).has('raw'),busy=false,aspect=16/9,quality=1;
function tiles(px,J){const c=F.c,r=F.r,{l,R}=cell;for(let y=0,i=0;y<r;y++){let q=(r-1-y)*c*4;for(let x=0;x<c;x++,i++,q+=4){const a=R[i*3]=px[q],b=R[i*3+1]=px[q+1],d=R[i*3+2]=px[q+2];l[i]=Math.pow(clamp(((.2126*a+.7152*b+.0722*d)/255-LO)/(HI-LO)),.92)}}
 F.begin(0,1/60,null);const T=p=>[p[0]*c,p[1]*r];for(const[a,b]of BONES)F.line(T(J[a]),T(J[b]),i=>F.tint(i,COR,.14));for(const k in J)if(k!=='tips')F.dot(...T(J[k]),2.4,HOT,.95,i=>F.ga[i]=.9);for(const p of J.tips)F.dot(...T(p),1.3,CREAM,1);F.paint(out)}
/* fill the window, whatever its shape */
function layout(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;aspect=w/h;const dpr=Math.min(devicePixelRatio||1,2),wide=aspect>16/9,c=wide?176:Math.max(24,Math.round(99*aspect)),r=wide?Math.max(24,Math.round(176/aspect)):99,s=Math.max(w,h)*dpr>1900?14:11;
 if(!F||F.c!==c||F.r!==r||F.s!==s){F=new Frame({src:'live',c,r,s,pal:'tealcoral',set:'binary'});cell={l:new Float32Array(F.n),R:new Uint8Array(F.n*3),cols:c,rows:r,n:F.n};F.at=()=>cell;out.width=Math.round(F.W);out.height=Math.round(F.H)}
 const k=Math.min(1,1920/(w*dpr))*quality;B.size(filter?c*6:Math.round(w*dpr*k),filter?r*6:Math.round(h*dpr*k),c,r);out.hidden=!filter;B.renderer.domElement.hidden=filter}
/* ---------- what he notices ---------- */
const M={u:.3,v:.3,on:false,last:-99,speed:0,down:false},now=()=>performance.now()/1000;let pu=0,pv=0,pt=0;
const note=e=>{const r=stage.getBoundingClientRect(),t=now(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;if(M.on){const d=Math.max(.008,t-pt);M.speed=Math.max(M.speed,Math.min(6,Math.hypot((u-pu)*aspect,v-pv)/d))}pu=u;pv=v;pt=t;M.u=u;M.v=v;M.on=true;M.last=t};
/* listened for on the window, so page content can sit on top and he still sees the cursor */
addEventListener('pointermove',note,{passive:true});addEventListener('pointerdown',e=>{note(e);M.down=true},{passive:true});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{M.down=false;M.last=now()},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{M.on=false});addEventListener('blur',()=>{M.down=false});
addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/INPUT|TEXTAREA/.test(e.target.tagName)){filter=!filter;layout()}});
const ray=new T3.Raycaster(),n2=new T3.Vector2(),onPlane=(u,v,z,o)=>{n2.set(u*2-1,1-v*2);ray.setFromCamera(n2,B.cam);const d=ray.ray;return o.copy(d.origin).addScaledVector(d.direction,(z-d.origin.z)/d.direction.z)};
/* three copies of the cursor, each a bit later than the last: eyes, chest, hands */
const eye=V(-.4,.1,.5),chest=V(-.4,.1,.5),hand=V(-.4,.1,.4),t1=V(),t2=V(),t3=V(),hd=V();
const HANG={r:V(-.228,-.300,.02),l:V(.226,-.312,-.024)},goal={r:B.HOME.r.clone(),l:B.HOME.l.clone()},W={r:0,l:0};
let care=0,near=0,near2=0,startle=0,idleT=0,idleK='hand',idleN=0;
const ease=(a,b,dt,tau)=>a+(b-a)*(1-Math.exp(-dt/tau));
function live(dt){const t=now(),quiet=t-M.last,active=M.on&&quiet<(M.down?99:5.5);care=ease(care,active?1:0,dt,active?.28:1.1);
 const yaw=B.root.rotation.y;
 onPlane(M.u,M.v,.52,t1);onPlane(M.u,M.v,.40,t2);
 /* left alone, his attention wanders: his own hand, the bench, whoever is watching */
 if(t>idleT){const r=Math.random();idleN++;idleK=idleN%2?'hand':r<.45?'you':r<.75?'bench':'hand';idleT=t+(idleK==='hand'?3.2+Math.random()*3:1.4+Math.random()*1.4)}
 B.N.rhand.localToWorld(t3.set(0,-.09,0));t3.x+=.10;t3.z+=.36;if(idleK==='you')t3.set(-.05,.08,2.6);if(idleK==='bench')t3.set(-1.0,-.12,-.1);
 const c=care;t1.lerp(t3,1-c);
 const k=(o,p,tau)=>o.lerp(p,1-Math.exp(-dt/tau));k(eye,t1,.05);k(chest,t1,.24);k(hand,t2,.16);
 /* when the cursor is right at his face he stops reaching and looks straight back, head tilted */
 B.N.head.localToWorld(hd.set(0,.05,.05));const p2=hd.clone().project(B.cam),fd=Math.hypot((p2.x*.5+.5-M.u)*aspect,.5-p2.y*.5-M.v)*(aspect>16/9?16/9/aspect:1);near=ease(near,c*ss(.20,.09,fd),dt,.22);
 O.look.copy(eye).lerp(t3.set(-.06,.12,2.6),near*.9);O.aim.copy(hand).setZ(.62);
 M.speed*=Math.exp(-dt*7);startle=ease(startle,ss(2.2,5,M.speed)*c,dt,startle>M.speed?.5:.07);
 /* body: hips, then ribs, turn toward it; he leans in, and back if something moves fast */
 const wy=Math.atan2(chest.x-B.root.position.x,Math.max(.15,chest.z)),base=-33*Math.PI/180,tw=c*clamp(.44*(wy-base),-.22,.72)-near*.0;
 O.turn=tw;O.yaw=c*clamp((wy-yaw)*.34,-.34,.34)+(1-c)*(idleK==='bench'?-.10:idleK==='you'?.10:-.02);
 O.lean=.02+c*(clamp(-(chest.y-.05)*.17,-.05,.11)+.03)-startle*.085-near*.05;O.roll=c*clamp(-(chest.x+.05)*.075,-.06,.06);O.shift=c*clamp(chest.x*.035,-.028,.028);O.tilt=near*.20+(1-c)*(idleK==='hand'?.05:-.04);
 /* arms: the nearer hand goes to meet it and stops short; the other settles */
 const h=t3.copy(hand);B.root.worldToLocal(h);const up=ss(-.46,-.24,h.y);
 const want={r:c*(1-near)*ss(.17,.03,h.x)*(.25+.75*up),l:c*(1-near)*ss(.07,.20,h.x)*(.25+.75*up)};
 for(const s of'rl'){const side=s==='l'?1:-1,w=W[s]=ease(W[s],want[s],dt,want[s]>W[s]?.20:.42),q=t1.copy(h);q.y-=.085;q.x+=side*.025;const sh=B.SHO[s],d=t2.copy(q).sub(sh),L=d.length(),r=clamp(L*.86,.24,.425);q.copy(sh).addScaledVector(d,r/L);B.reachable(s,q);
  /* resting place: the video's pose when nobody is there, arms down when the other hand is busy, half raised when curious */
  const other=W[s==='r'?'l':'r'],rest=t2.copy(s==='r'?B.HOME.r:B.HOME.l);if(s==='r')rest.lerp(HANG.r,clamp(c*Math.max(other*1.1,near*.75),0,1));else rest.lerp(t3.set(.262,-.13,.13),c*.45*W.r*ss(.05,.4,near+W.r));
  if(s==='r'&&idleK==='bench')rest.x-=.02*(1-c);
  const g=S.goal[s];g.copy(rest).lerp(q,w);B.root.worldToLocal(h.copy(hand));B.reachable(s,g);
  const gap=h.distanceTo(g),close=ss(.34,.10,gap);O.open[s]=ease(O.open[s],w*(.45+.55*close)*(1-startle*.6),dt,.16);S.grip[s]=ease(S.grip[s],M.down?w*.95:startle*.35*w,dt,.07)}
 const gr=S.goal.r,gl=S.goal.l,dx=gl.x-gr.x,D=Math.hypot(dx,gl.y-gr.y,gl.z-gr.z);if(D<.17){const p=(.17-D)/2;gr.x-=p;gl.x+=p}
}
/* ---------- loop ---------- */
const cy=()=>aspect<1.2?-.07:B.CX;let ox=0,oy=0;
function step(dt){live(dt);O.sway=calm?.25:1;B.pose(dt);const p=calm?0:care;ox=ease(ox,p*(M.u-.5)*.085,dt,.5);oy=ease(oy,p*(.5-M.v)*.035,dt,.5);const t=S.t,y=ox+(calm?0:.010*Math.sin(t*.29)),q=oy,cx=cy();B.cam.position.set(cx+Math.sin(y)*B.D0*Math.cos(q),Math.sin(q)*B.D0,Math.cos(y)*Math.cos(q)*B.D0);B.cam.lookAt(cx,0,0);B.cam.updateMatrixWorld()}
let last=0,slow=0;
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000||.016);last=n;if(document.hidden||BG.paused)return;step(dt);B.render(!filter);
 if(filter&&!busy){busy=true;const c=F.c,r=F.r,J=B.joints(),buf=new Uint8Array(c*r*4);B.down();B.renderer.readRenderTargetPixelsAsync(B.R().dn,0,0,c,r,buf).then(()=>{busy=false;if(filter&&F.c===c&&F.r===r)tiles(buf,J)}).catch(e=>{busy=false;console.error(e)})}
 if(!filter&&n>4000){slow=mix(slow,dt>.024?1:0,.02);if(slow>.6&&quality>.55){quality*=.85;slow=0;layout()}}}
window.BG={step,M,W,O,S,layout,get care(){return care},get near(){return near},get F(){return F},set(u,v){pu=M.u=u;pv=M.v=v;M.on=true;M.last=now()}};
B.ready.then(()=>{stage.append(B.renderer.domElement);B.cam.position.set(cy(),0,B.D0);B.cam.updateMatrixWorld();layout();for(let i=0;i<260;i++)step(1/60);new ResizeObserver(layout).observe(stage);requestAnimationFrame(frame);requestAnimationFrame(()=>stage.classList.add('in'))}).catch(e=>{console.error(e);stage.classList.add('in')});
}
