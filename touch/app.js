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
/* ---------- getting a fingertip to the cursor ---------- */
const eye=V(-.4,.1,.4),P=V(-.4,.1,.3),hd=V(),t1=V(),t2=V(),t3=V(),t4=V(),qv=new T3.Quaternion(),UP=V(0,1,0);
const HANG={r:V(-.232,-.300,.02),l:V(.230,-.312,-.024)},W={r:0,l:0},off={r:V(0,.17,0),l:V(0,-.17,0)},wrist={r:V(),l:V()},tip={r:V(),l:V()},shW={r:V(),l:V()};
O.pace={r:1.15,l:1.15};O.calm={r:1,l:1};O.dip=0;
let care=0,near=0,startle=0,idleT=0,idleK='hand',idleN=0,act='r',swap=0,depth=.3,lx=0,ly=0,lz=0,cu=.3,cv=.3;
const ease=(a,b,dt,tau)=>a+(b-a)*(1-Math.exp(-dt/tau));
/* how far inside the body a point is, in the robot's own space: below 1 is inside */
const column=p=>{const h=ss(.10,.26,p.y),lo=ss(-.18,-.27,p.y),a=mix(mix(.165,.140,h),.165,lo),b=mix(mix(.150,.190,h),.105,lo);return Math.hypot(p.x/a,p.z/b)};
/* The cursor is a line going into the room. Pick the point along it that is easiest to touch: within arm's length, in front of the body. */
function pickDepth(u,v,s){let best=1e9,bz=.3;const yaw=-33*Math.PI/180+O.turn;for(let i=0;i<=26;i++){const z=-.10+i*.03;onPlane(u,v,z,t1);t2.copy(t1);t2.x-=B.root.position.x;t2.applyAxisAngle(UP,-yaw);const d=t3.copy(t2).sub(B.SHO[s]).length(),q=column(t2);
  const c=Math.pow(Math.max(0,d-.52),2)*30+Math.pow(Math.max(0,.33-d),2)*14+Math.pow(Math.max(0,1.42-q),2)*3+.22*(z-.26)*(z-.26)+.05*(z-depth)*(z-depth);if(c<best){best=c;bz=z}}return bz}
function live(dt){const t=now(),quiet=t-M.last,active=M.on&&quiet<(M.down?99:7);care=ease(care,active?1:0,dt,active?.16:1.1);const c=care,yaw=B.root.rotation.y;
 cu=ease(cu,M.u,dt,.045);cv=ease(cv,M.v,dt,.045);
 if(t>idleT){const r=Math.random();idleN++;idleK=idleN%2?'hand':r<.45?'you':r<.75?'bench':'hand';idleT=t+(idleK==='hand'?3.2+Math.random()*3:1.4+Math.random()*1.4)}
 /* which hand: the near one, with a margin so he doesn't dither in the middle */
 onPlane(cu,cv,.12,t1);const side=t1.x-B.root.position.x*.55,want=side>.10?'l':side<-.10?'r':act;swap+=dt;if(want!==act&&swap>.35){act=want;swap=0}
 depth=ease(depth,pickDepth(cu,cv,act),dt,.10);onPlane(cu,cv,depth,P);
 /* gaze */
 B.N.rhand.localToWorld(t3.set(0,-.09,0));t3.x+=.10;t3.z+=.36;if(idleK==='you')t3.set(-.05,.08,2.6);if(idleK==='bench')t3.set(-1.0,-.12,-.1);
 onPlane(cu,cv,Math.max(depth,.30)+.10,t1);eye.lerp(t1.lerp(t3,1-c),1-Math.exp(-dt/.06));O.look.copy(eye);O.aim.copy(P);
 B.N.head.localToWorld(hd.set(0,.05,.05));const p2=hd.clone().project(B.cam),fd=Math.hypot((p2.x*.5+.5-cu)*aspect,.5-p2.y*.5-cv)*(aspect>16/9?16/9/aspect:1);near=ease(near,c*ss(.22,.10,fd),dt,.25);
 M.speed*=Math.exp(-dt*7);startle=ease(startle,ss(3,6,M.speed)*c,dt,startle>M.speed?.5:.07);
 /* turn to face it */
 const wy=Math.atan2(P.x-B.root.position.x*.75,Math.max(.30,P.z+.12)),base=-33*Math.PI/180;
 O.turn=c*clamp(.42*(wy-base),-.18,.66);O.yaw=c*clamp((wy-yaw)*.30,-.30,.30)+(1-c)*(idleK==='bench'?-.10:idleK==='you'?.10:-.02);
 /* Walk first, bend second: he steps until the cursor is a comfortable reach away, then the arm and a small lean do the rest. */
 const sh0=t2.copy(B.SHO[act]).applyAxisAngle(UP,base+O.turn+O.yaw),dx=P.x-sh0.x,dy=P.y-sh0.y,easy=Math.sqrt(Math.max(.030,.50*.50-dy*dy)),walk=Math.sign(dx)*Math.max(0,Math.abs(dx)-easy)*c;
 lx=ease(lx,walk,dt,.07);O.shift=clamp(lx,-.62,.62)+c*clamp(P.x*.03,-.02,.02);
 const v=t3.copy(P).sub(sh0);v.x-=walk;const L=v.length(),ex=Math.max(0,L-.53)*c;v.multiplyScalar(ex/Math.max(L,1e-4));ly=ease(ly,v.y,dt,.09);lz=ease(lz,v.z,dt,.09);const px=ease(live.px||0,v.x,dt,.09);live.px=px;
 O.roll=clamp(-px*1.1-c*(P.x-O.shift*.8+.05)*.09,-.16,.16);O.dip=clamp(ly*.55,-.045,.045);
 O.lean=.02+c*(clamp(-(P.y-.05)*.16,-.04,.09)+.02)+clamp(-ly*.8,-.04,.12)+clamp(lz*.5,0,.10)-startle*.05-near*.05;O.tilt=near*.12+(1-c)*(idleK==='hand'?.05:-.04)-clamp(P.x-O.shift,-.4,.4)*.10*c;
 /* hands */
 B.root.updateWorldMatrix(true,true);
 for(const s of'rl'){const on=s===act?c:0,w=W[s]=ease(W[s],on,dt,on>W[s]?.13:.34),o=s==='r'?'l':'r';
  B.N[s+'hand'].getWorldPosition(wrist[s]);B.N[`${s}f02`].localToWorld(tip[s].set(0,-.027,0));B.N[s+'upper'].getWorldPosition(shW[s]);
  /* where his fingertip really is compared with his wrist, so the aim corrects itself */
  /* while the hand is closed the aim holds still: a click squeezes the hand, it doesn't move the arm */
  if(!M.down&&S.grip[s]<.04&&B.sp[s+'g'].x<.06)off[s].lerp(t4.copy(tip[s]).sub(wrist[s]),1-Math.exp(-dt/.07));
  const q=t4.copy(P).addScaledVector(off[s],-1+.40*S.grip[s]);/* a click draws the hand in slightly */const d=t1.copy(q).sub(shW[s]),D=d.length();if(D>.456)q.copy(shW[s]).addScaledVector(d,.456/D);if(D<.15)q.copy(shW[s]).addScaledVector(d,.15/Math.max(D,.01));
  B.root.worldToLocal(q);B.clear(q);
  const rest=t1.copy(s==='r'?B.HOME.r:B.HOME.l);if(s==='r')rest.lerp(HANG.r,clamp(c*W[o]*1.15,0,1));else rest.lerp(t2.set(.262,-.17,.10),c*.35*W.r);
  S.goal[s].copy(rest).lerp(q,w);O.pace[s]=1.15+.65*w;O.calm[s]=1-.8*w;
  /* going round the body, not through it */
  B.clear(S.goal[s]);
  O.open[s]=ease(O.open[s],w,dt,.12);S.grip[s]=ease(S.grip[s],M.down?w*.72:0,dt,.08)}
}
/* ---------- loop ---------- */
const cy=()=>aspect<1.2?-.07:B.CX;let ox=0,oy=0;
function step(dt){live(dt);O.sway=calm?.25:1;B.pose(dt);const p=calm?0:care;ox=ease(ox,p*(M.u-.5)*.05,dt,.5);oy=ease(oy,p*(.5-M.v)*.02,dt,.5);const t=S.t,y=ox+(calm?0:.010*Math.sin(t*.29)),q=oy,cx=cy();B.cam.position.set(cx+Math.sin(y)*B.D0*Math.cos(q),Math.sin(q)*B.D0,Math.cos(y)*Math.cos(q)*B.D0);B.cam.lookAt(cx,0,0);B.cam.updateMatrixWorld()}
let last=0,slow=0;
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000||.016);last=n;if(document.hidden||BG.paused)return;step(dt);B.render(!filter);
 if(filter&&!busy){busy=true;const c=F.c,r=F.r,J=B.joints(),buf=new Uint8Array(c*r*4);B.down();B.renderer.readRenderTargetPixelsAsync(B.R().dn,0,0,c,r,buf).then(()=>{busy=false;if(filter&&F.c===c&&F.r===r)tiles(buf,J)}).catch(e=>{busy=false;console.error(e)})}
 if(!filter&&n>4000){slow=mix(slow,dt>.024?1:0,.02);if(slow>.6&&quality>.55){quality*=.85;slow=0;layout()}}}
window.BG={step,tip,P,get act(){return act},get depth(){return depth},M,W,O,S,layout,get care(){return care},get near(){return near},get F(){return F},set(u,v){pu=M.u=u;pv=M.v=v;M.on=true;M.last=now()}};
B.ready.then(()=>{stage.append(B.renderer.domElement);B.cam.position.set(cy(),0,B.D0);B.cam.updateMatrixWorld();layout();for(let i=0;i<260;i++)step(1/60);new ResizeObserver(layout).observe(stage);requestAnimationFrame(frame);requestAnimationFrame(()=>stage.classList.add('in'))}).catch(e=>{console.error(e);stage.classList.add('in')});
}
