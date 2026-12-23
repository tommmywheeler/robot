import * as THREE from 'three';
const DEG=Math.PI/180,qs=new URLSearchParams(location.search);
const PX=1080,D0=2.8,VF=2*Math.atan(1071/2/PX/D0)/DEG,CX=-.097;
const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.autoClear=false;
const scene=new THREE.Scene(),room=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(VF,16/9,.3,12);
const proj=new THREE.PerspectiveCamera(VF,1920/1071,.3,12);proj.position.set(CX,0,D0);proj.updateMatrixWorld();proj.updateProjectionMatrix();
/* ---------- the workshop: real boxes, shelves and wall, wearing the picture they came from ---------- */
async function buildRoom(){
 const tl=new THREE.TextureLoader(),[pf,pw,obj]=await Promise.all([tl.loadAsync('shared/media/plate.jpg'+(window.V||'')),tl.loadAsync('shared/media/wall.jpg'+(window.V||'')),fetch('shared/media/room.json'+(window.V||'')).then(r=>r.json())]);
 for(const t of[pf,pw]){t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}
 const M=new THREE.Matrix4().multiplyMatrices(proj.projectionMatrix,proj.matrixWorldInverse);
 const mk=(t)=>new THREE.ShaderMaterial({uniforms:{T:{value:t},M:{value:M}},vertexShader:'uniform mat4 M;varying vec4 q;varying float s;attribute float side;void main(){q=M*modelMatrix*vec4(position,1.);s=side;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D T;varying vec4 q;varying float s;void main(){vec2 u=q.xy/q.w*.5+.5;gl_FragColor=vec4(texture2D(T,clamp(u,.001,.999)).rgb,1.);}',side:THREE.DoubleSide});
 const at=(px,py,d)=>{const k=d/D0/PX;return[CX+(px-960)*k,(535.5-py)*k,D0-d]};
 const wall=new THREE.PlaneGeometry(9,6);wall.setAttribute('side',new THREE.Float32BufferAttribute([0,0,0,0],1));const w=new THREE.Mesh(wall,mk(pw));w.position.set(CX,0,D0-5.05);room.add(w);
 const fm=mk(pf);
 for(const[n,p,d,t]of obj){const c=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);const P=p.map(q=>{const e=v3(q[0]-c[0],q[1]-c[1],0),L=e.length();return[q[0]>=1918?1990:q[0]<=1?-70:q[0]+e.x/L*4,q[1]>=1070?1130:q[1]<=0?-60:q[1]+e.y/L*4]});
  const pos=[],sd=[],sh=THREE.ShapeUtils.triangulateShape(P.map(q=>new THREE.Vector2(...q)),[]);for(const f of sh)for(const i of f){pos.push(...at(...P[i],d));sd.push(0)}
  for(let i=0;i<P.length;i++){const a=at(...P[i],d),b=at(...P[(i+1)%P.length],d),A=[a[0],a[1],a[2]-t],B=[b[0],b[1],b[2]-t];pos.push(...a,...b,...B,...a,...B,...A);sd.push(0,0,1,0,1,1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('side',new THREE.Float32BufferAttribute(sd,1));const m=new THREE.Mesh(g,fm);m.name=n;room.add(m)}}
/* ---------- light, matched to the footage: one big soft warm source up and to the left, a dim brown room ---------- */
function light(){
 const e=new THREE.Scene(),add=(c,i,w,h,p)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);e.add(m)};
 const s=new THREE.Mesh(new THREE.SphereGeometry(10,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 lo=vec3(.030,.022,.015),mi=vec3(.115,.082,.056),hi=vec3(.42,.33,.245);float y=normalize(d).y;gl_FragColor=vec4(y<0.?mix(mi,lo,min(1.,-y*1.6)):mix(mi,hi,y*y),1.);}'}));e.add(s);
 add('#ffeddb',7.6,4.2,3.2,[-3.6,4.2,4.4]);add('#ffe6cc',4.2,5,1.2,[1.5,6,1]);add('#ffcf9e',.9,1.6,4,[6.5,1.4,-1.5]);add('#ffdcb8',.9,3,3,[2.5,.6,6.5]);add('#ffe0c0',3.4,4,2.4,[-5.2,-.6,3.6]);
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(e,.03).texture;scene.environmentIntensity=.50;
 const k=new THREE.DirectionalLight('#ffe9d2',.92);k.position.set(-1.0,2.6,1.35);k.target.position.set(0,.05,0);k.castShadow=true;k.shadow.mapSize.set(2048,2048);const c=k.shadow.camera;c.left=-.75;c.right=.75;c.top=.75;c.bottom=-.75;c.near=.5;c.far=5;k.shadow.radius=11;k.shadow.bias=-.0012;k.shadow.normalBias=.003;scene.add(k,k.target);
}
/* ---------- robot ---------- */
const N={},root=new THREE.Group();scene.add(root);
function material(o){const m=new THREE.MeshPhysicalMaterial({envMapIntensity:1,shadowSide:THREE.FrontSide,...o});m.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying float vAo;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=ao;vP=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAo;varying vec3 vP;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}')
 .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat gn=n3(vP*42.)*.6+n3(vP*160.)*.4;roughnessFactor=clamp(roughnessFactor+(gn-.5)*.16,.05,1.);diffuseColor.rgb*=.955+.09*gn;')
 .replace('#include <aomap_fragment>','float aoS=mix(1.,clamp(vAo,0.,1.),'+(o.metalness>.5?'.8':'1.')+');vec3 aoC=mix(vec3(aoS),pow(vec3(aoS),vec3(.86,1.,1.16)),1.);reflectedLight.indirectDiffuse*=aoC;reflectedLight.indirectSpecular*=aoS*aoS;reflectedLight.directDiffuse*=mix(1.,smoothstep(0.,.55,aoS),.8);')};return m}
const MAT=[{color:'#d8ccba',roughness:.52,metalness:0,specularIntensity:.55},{color:'#0c0a09',roughness:.46,metalness:.2},{color:'#b3a898',roughness:.27,metalness:1},{color:'#1d1814',roughness:.36,metalness:.1},{color:'#050507',roughness:.05,metalness:0,clearcoat:1},{color:'#a51c12',roughness:.4,metalness:0},{color:'#8d8479',roughness:.75,metalness:0},{color:'#131110',roughness:.62,metalness:0},{color:'#35302c',roughness:.34,metalness:.85}].map(material);
async function buildRobot(){const[J,B]=await Promise.all([fetch('shared/media/robot.json'+(window.V||'')).then(r=>r.json()),fetch('shared/media/mesh.json'+(window.V||'')).then(r=>r.json()).then(j=>{const s=atob(j.mesh),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer})]);
 for(const n in J.nodes){const g=N[n]=new THREE.Group();g.name=n;g.position.set(...J.nodes[n][1])}for(const n in J.nodes)(J.nodes[n][0]?N[J.nodes[n][0]]:root).add(N[n]);
 N.head.scale.setScalar(1.03);N.head.position.y-=.010;for(const m of J.meshes){const q=new Uint16Array(B,m.p,m.nv*4),nb=new Int8Array(B,m.n,m.nv*4),p=new Float32Array(m.nv*3),n=new Int8Array(m.nv*4),a=new Float32Array(m.nv);for(let i=0;i<m.nv;i++){for(let k=0;k<3;k++){p[i*3+k]=m.lo[k]+q[i*4+k]/65535*m.sc[k];n[i*4+k]=nb[i*4+k]}a[i]=nb[i*4+3]/127}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,4,true));g.setAttribute('ao',new THREE.BufferAttribute(a,1));g.setIndex(new THREE.BufferAttribute(m.b?new Uint32Array(B,m.i,m.ni):new Uint16Array(B,m.i,m.ni),1));const x=new THREE.Mesh(g,MAT[m.mat]);x.castShadow=x.receiveShadow=true;x.frustumCulled=false;N[m.node].add(x)}}
/* ---------- pose ---------- */
const L1=.245,L2=.215,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),MM=new THREE.Matrix4();
/* second-order spring: weight and a touch of overshoot */
class Sp{constructor(x,f=2.6,z=.8){this.x=x;this.v=0;this.f=f;this.z=z}to(t,dt){const w=this.f*6.2832;const n=Math.max(1,Math.ceil(dt*w/.5));dt/=n;for(let i=0;i<n;i++){this.v+=(w*w*(t-this.x)-2*this.z*w*this.v)*dt;this.x+=this.v*dt}return this.x}}
/* the start pose is the frame at two seconds; hand targets are in robot space (x to its left, z forward) */
const HOME={r:v3(-.264,.104,.288),l:v3(.226,-.312,-.024)};
const S={goal:{r:HOME.r.clone(),l:HOME.l.clone()},vel:{r:v3(0,0,0),l:v3(0,0,0)},grip:{r:0,l:0},point:{r:0,l:0},press:{r:0,l:0},turn:0,active:'r',t:0,idle:0,look:null};
const sp={};for(const s of'rl'){sp[s]=['x','y','z'].map(k=>new Sp(HOME[s][k],1.15,.86));sp[s+'g']=new Sp(0,2.6,.9);sp[s+'o']=new Sp(0,1.5,.9);sp[s+'p']=new Sp(0,3.4,.85);sp[s+'k']=new Sp(0,5.5,.72);sp[s+'tw']=new Sp(0,1.3,.95);sp[s+'lw']=new Sp(0,1.2,.95)}
for(const k of['yaw','lean','roll','hy','hp','hr','turn'])sp[k]=new Sp(0,k[0]==='h'?1.5:1.25,.86);
const REST={r:[[.06,.26,.38],[.30,.62,.60],[.92,1.02,.75],[1.20,1.20,.8]],l:[[.22,.34,.24],[.28,.40,.28],[.34,.44,.30],[.40,.46,.30]]},FIST=[[1.42,1.55,1.05],[1.46,1.58,1.05],[1.5,1.55,1.05],[1.52,1.5,1.05]];
const TH={r:[.95,.62,.55],l:[.15,.18,.22]},THF=[.85,.72,.75];
const tmp=v3(0,0,0),a_=v3(0,0,0),b_=v3(0,0,0),c_=v3(0,0,0);
/* tapping: index out straight, the rest tucked under, thumb folded in */
const POINT=[[-.04,.03,.04],[1.02,1.22,.80],[1.20,1.32,.85],[1.30,1.34,.85]],THP=[.72,.60,.62];
const OPEN=[[-.02,.05,.06],[.16,.26,.20],[.32,.42,.30],[.44,.52,.34]],ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const SHO={r:v3(-.162,.123,0),l:v3(.162,.123,0)};
/* the body as a soft oval column: anything inside slides out to its surface, so hands go round and never through */
function clear(p){const h=ss(.08,.28,p.y),lo=ss(-.18,-.29,p.y),b=mix(mix(.200,.235,h),.120,lo)*1.12,x=Math.min(1,Math.abs(p.x)/.27),f=b*Math.pow(Math.cos(x*Math.PI/2),2)-.03*x,d=p.z-f,k=.035;/* lift smoothly over the front of the body */p.z=f+.5*(d+Math.sqrt(d*d+k*k*(1-x*x)+1e-9));return p}
function reachable(s,p){const side=s==='l'?1:-1;for(let k=0;k<3;k++){p.y=clamp(p.y,-.335,.33);p.z=Math.max(p.z,-.08);if(p.x*side<-.13)p.x=-.13*side;clear(p);const d=tmp.copy(p).sub(SHO[s]),L=d.length();if(L>.445)p.copy(SHO[s]).addScaledVector(d,.445/L);else if(L<.17)p.copy(SHO[s]).addScaledVector(d,.17/L)}return p}
const O=S.m={look:v3(0,0,3),aim:v3(0,0,3),turn:0,lean:0,roll:0,tilt:0,shift:0,open:{r:0,l:0},face:{r:0,l:0},sway:1};
for(const[k,f,z]of[['mhy',1.3,.86],['mhp',1.3,.88],['mhr',.9,.85],['mturn',.75,.95],['myaw',.95,.9],['mlean',.8,.9],['mroll',.7,.9],['mshift',.72,.95],['mdip',.95,.92]])sp[k]=new Sp(0,f,z);
function arm(s,side){
 const up=N[s+'upper'],fo=N[s+'fore'],ha=N[s+'hand'],T=(O.free?q=>q:clear)(v3(sp[s][0].x,sp[s][1].x,sp[s][2].x)),raw=T.clone();
 N.torso.updateWorldMatrix(true,false);root.localToWorld(T);N.torso.worldToLocal(T);T.y-=.194;clear(T);T.y+=.194;
 // the shoulder gives a little toward whatever the arm is doing
 const base=up.userData.p||(up.userData.p=up.position.clone()),gv=tmp.copy(T).sub(base),gl=clamp((gv.length()-.25)/.2,0,1);up.position.copy(base).addScaledVector(gv.normalize(),.012*gl);
 const d=T.clone().sub(up.position);let L=clamp(d.length(),.12,L1+L2-.004);d.normalize();
 const ca=clamp((L1*L1+L*L-L2*L2)/(2*L1*L),-1,1),sa=Math.sqrt(1-ca*ca),dn=clamp(-d.y*1.35-.15,0,1);
 const fold=1-ss(.20,.38,L),pole=v3(side*(.30+.72*dn+.95*fold),-1+.95*dn,-.25-.30*dn).normalize();pole.addScaledVector(d,-pole.dot(d)).normalize();
 const u=d.clone().multiplyScalar(ca).addScaledVector(pole,sa),e=u.clone().multiplyScalar(L1),f=d.clone().multiplyScalar(L).sub(e).normalize();
 const y=u.clone().negate(),z=pole.clone().negate();z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z);up.quaternion.setFromRotationMatrix(MM.makeBasis(x,y,z));fo.rotation.x=-Math.acos(clamp(u.dot(f),-1,1));
 fo.updateWorldMatrix(true,false);
 const lw=sp[s+'lw'].to(clamp((raw.y+.10)/.26,0,1),S.dt),op=clamp(sp[s+'o'].x,0,1),fq=up.quaternion.clone().multiply(fo.quaternion),iq=fq.clone().invert();
 // where the fingers point: up when raised, and a little toward the cursor when reaching for it
 const to=N.torso.worldToLocal(O.aim.clone()).sub(T).normalize(),dir=f.clone().lerp(a_.set(side*-.05,1,-.05),.60*lw*(1-.72*op)).addScaledVector(to,1.15*op).normalize().applyQuaternion(iq);
 const sw=new THREE.Quaternion().setFromUnitVectors(b_.set(0,-1,0),dir),an=2*Math.acos(clamp(sw.w,-1,1));if(an>.85)sw.slerp(Q.identity(),1-.85/an);
 // which way the palm looks: at his own face, at the thigh, or out toward the cursor
 const want=a_.set(-side*mix(.80,.86,lw),.1*lw,mix(-.60,-.30,lw)).lerp(b_.copy(to).setY(to.y*.4-.1),.72*op*lw+.35*op*(1-lw)).normalize().applyQuaternion(iq).applyQuaternion(Q.copy(sw).invert());
 const px=-side;let ang=Math.atan2(-want.z*px,want.x*px);const st=sp[s+'tw'];if(ang-st.x>Math.PI)ang-=6.2832;else if(ang-st.x<-Math.PI)ang+=6.2832;const tw=st.to(clamp(ang,-1.9,1.9),S.dt);
 ha.quaternion.copy(sw).multiply(Q.setFromAxisAngle(c_.set(0,1,0),tw));
 const g=clamp(sp[s+'g'].x,-.05,1.08),pt=clamp(sp[s+'p'].x,0,1.04),pk=clamp(sp[s+'k'].x,-.2,1.2),w=S.t,sp1=.055+.03*op;for(let i=0;i<4;i++)for(let k=0;k<3;k++){const n=(.055*Math.sin(w*(.62+.13*i)+i*1.1+(side>0?2:0))+.035*Math.sin(w*1.6-i*.75))*(1-g)*(1-.85*pt)*O.sway;const A=mix(mix(mix(REST[s][i][k],OPEN[i][k],op),POINT[i][k],pt),FIST[i][k],g)+n+(i?0:pk*[.10,.07,.04][k]*(1-g));N[`${s}f${i}${k}`].rotation.set(k?0:(i-1.4)*sp1*(1-g),0,-side*A)}
 const t=k=>mix(mix(mix(TH[s][k],[.05,.12,.12][k],op),THP[k],pt),THF[k],g);N[s+'t0'].rotation.set(-.85+.5*g-.1*op,side*(-.25-.75*t(0)),-side*(.10+.62*t(0)),'YXZ');N[s+'t1'].rotation.set(0,0,-side*t(1));N[s+'t2'].rotation.set(0,0,-side*t(2))}
/* Walking. Each foot stays planted until it is its turn; then the knee lifts, the leg swings and it lands. The body is carried between the feet, so it can only travel when he steps. */
const G={r:0,l:0,leg:null,last:'l',t:0,from:0,dur:.3,wait:0,lift:0,x:0},LEG=.80;
function walk(dt,want){const o=k=>k==='r'?'l':'r';G.wait=Math.max(0,G.wait-dt);
 if(!G.leg&&!G.wait){const mid=(G.r+G.l)/2,d=want-mid,open=Math.abs(G.r-G.l);
  if(Math.abs(d)>.055||(open>.03&&Math.abs(d)>.012)||open>.10){const dir=Math.sign(d||1);/* the foot left behind goes next */let k=Math.abs(G.r-G.l)>.015?((G.r-G.l)*dir<0?'r':'l'):dir<0?'r':'l';G.leg=k;G.t=0;G.from=G[k];G.dur=clamp(.27+.10*Math.abs(want-G[k]),.27,.33)}}
 if(G.leg){const k=G.leg,s=G[o(k)];G.t=Math.min(1,G.t+dt/G.dur);const to=clamp(want,s-.27,s+.27),e=G.t*G.t*(3-2*G.t);G[k]=mix(G.from,to,e);G.size=Math.min(1,.45+Math.abs(to-G.from)/.22);if(G.t>=1){G.last=k;G.leg=null;G.wait=.035}}
 const up=G.leg?Math.pow(Math.sin(Math.PI*Math.pow(G.t,.85)),1.15)*G.size:0;G.lift+=(up-G.lift)*(1-Math.exp(-dt/.018));
 const mid=(G.r+G.l)/2,x=mid+clamp(want-mid,-.05,.05);return x}
const sl0=()=>((G.leg||G.last)==='r'?-1:1)*G.lift;
function legs(){const side={r:-1,l:1},th=root.rotation.y+N.waist.rotation.y+N.hips.rotation.y,k=G.leg||G.last;for(const s of'rl'){const d=G[s]-root.position.x,dx=d*Math.cos(th),dz=d*Math.sin(th),up=s===k?G.lift:0;
  N[s+'leg'].rotation.set(-Math.atan2(dz,LEG)-up*.62-N.hips.rotation.x*.8,side[s]*up*.05,Math.atan2(dx,LEG)-N.hips.rotation.z*.8,'YXZ')}}
function pose(dt){S.dt=dt;S.t+=dt;const w=S.t,q=O.sway,br=Math.sin(w*1.25)*q;
 for(const s of'rl'){['x','y','z'].forEach((c,i)=>((c==='z'&&O.calm&&(S.goal[s].wz=(O.calm[s]-.2)*(s==='r'?1:-1)*sl0()*.05)),sp[s][i].f=O.pace?O.pace[s]:1.15,sp[s][i]).to(S.goal[s][c]+(c==='z'?S.goal[s].wz||0:0)+q*(O.calm?O.calm[s]:1)*[.007*Math.sin(w*.53+i+(s==='r'?0:1.3)),.009*Math.sin(w*.71+(s==='r'?0:2)),.007*Math.sin(w*.47)][i],dt));sp[s+'g'].to(S.grip[s],dt);sp[s+'p'].to(S.point[s],dt);sp[s+'k'].to(S.press[s],dt);sp[s+'o'].to(O.open[s],dt)}
 // hips lead slowly, chest follows, head is quickest
 sp.mturn.to(O.turn,dt);sp.myaw.to(O.yaw||0,dt);sp.mlean.to(O.lean,dt);sp.mroll.to(O.roll,dt);sp.mshift.f=2.6;sp.mshift.to(walk(dt,O.shift+q*.006*Math.sin(w*.33)),dt);const sl=(G.leg||G.last)==='r'?-1:1;S.rock=sl*G.lift*.055;S.swing=sl*G.lift*.10;
 root.rotation.y=-33*DEG+sp.mturn.x;root.position.x=sp.mshift.x;root.position.y=sp.mdip.to(O.dip||0,dt)+.010*G.lift-.016*Math.min(1,Math.abs(G.r-G.l)/.25);N.waist.rotation.set(sp.mlean.x*.55+.005*br,sp.myaw.x*.25,sp.mroll.x*.5-sp.mshift.v*.03-(S.rock||0)*.5);N.torso.rotation.set(sp.mlean.x*.45+.004*br,sp.myaw.x*.75,sp.mroll.x*.5);N.hips.rotation.set(-sp.mlean.x*.75,-sp.myaw.x*.18+(S.swing||0),-sp.mroll.x*.45+(S.rock||0));
 legs();root.updateWorldMatrix(true,true);arm('r',-1);arm('l',1);
 const D=N.torso.worldToLocal(O.look.clone()).sub(a_.set(0,.52,.05)),hy=clamp(Math.atan2(D.x,Math.max(.05,D.z)),-1.12,1.12),hp=clamp(-Math.atan2(D.y,Math.hypot(D.x,D.z)),-.55,.75)-.10;
 sp.mhy.to(hy+q*.018*Math.sin(w*.41),dt);sp.mhp.to(hp+q*.012*Math.sin(w*.63),dt);sp.mhr.to(O.tilt-hy*.09,dt);
 N.neck.rotation.set(sp.mhp.x*.34+.05,sp.mhy.x*.28,sp.mhr.x*.35,'YXZ');N.head.rotation.set(sp.mhp.x*.66,sp.mhy.x*.72,sp.mhr.x*.65,'YXZ');N.head.position.x=.055*Math.sin(sp.mhy.x);root.updateWorldMatrix(true,true)}
/* ---------- picture ---------- */
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qv='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(f,un)=>new THREE.ShaderMaterial({uniforms:un,vertexShader:qv,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false});
const rt=(w,h,o)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.UnsignedByteType,...o});
let R={};
const blurM=pass('uniform sampler2D T;uniform vec2 d;varying vec2 u;void main(){vec4 c=texture2D(T,u)*.2;c+=(texture2D(T,u+d*1.4)+texture2D(T,u-d*1.4))*.24;c+=(texture2D(T,u+d*3.3)+texture2D(T,u-d*3.3))*.12;c+=(texture2D(T,u+d*5.2)+texture2D(T,u-d*5.2))*.04;gl_FragColor=c;}',{T:{value:null},d:{value:new THREE.Vector2()}});
const compM=pass('uniform sampler2D B,R;uniform float t,g,pm,hide;uniform vec3 gr;uniform vec2 px;varying vec2 u;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}vec3 s(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));}void main(){vec3 b=hide>.5?gr:texture2D(B,u).rgb;vec4 r=texture2D(R,u)*.60;r+=(texture2D(R,u+vec2(px.x,0.))+texture2D(R,u-vec2(px.x,0.))+texture2D(R,u+vec2(0.,px.y))+texture2D(R,u-vec2(0.,px.y)))*.10;vec3 k=r.a>.001?s(min(r.rgb/r.a,vec3(4.))):vec3(0.);k=mix(vec3(dot(k,vec3(.3,.59,.11))),k,.94);vec3 c=mix(b,k,clamp(r.a,0.,1.));vec2 q=u-.5;c*=1.-.22*dot(q,q)*1.5*step(.5,r.a);float n=h(gl_FragCoord.xy+fract(t)*vec2(311.,197.))-.5;c+=n*g*(.35+.65*(1.-c.g));gl_FragColor=pm>1.5?vec4(c,r.a):pm>.5?vec4(k*r.a,r.a):vec4(c,1.);}',{pm:{value:0},hide:{value:0},gr:{value:new THREE.Color(0,0,0)},B:{value:null},R:{value:null},t:{value:0},g:{value:.028},px:{value:new THREE.Vector2()}});
const downM=pass('uniform sampler2D T;uniform vec2 n;uniform float lod;varying vec2 u;void main(){vec4 c=vec4(0.);vec2 o=floor(u*n)/n;for(int y=0;y<6;y++)for(int x=0;x<6;x++)c+=textureLod(T,o+(vec2(x,y)+.5)/6./n,lod);gl_FragColor=c/36.;}',{T:{value:null},lod:{value:0},n:{value:new THREE.Vector2()}});
const draw=(m,t)=>{quad.material=m;renderer.setRenderTarget(t);renderer.render(quad,qc)};
/* window shape and zoom, keeping his head in frame */
const LENS={zoom:1};function lens(a){cam.aspect=a;cam.fov=VF;cam.updateProjectionMatrix();const e=cam.projectionMatrix.elements,k=Math.min(1,(16/9)/a),z=LENS.zoom,f=e[5]/k*z;e[5]=f;e[0]=f/a;e[9]=(1-k)*.95/k*z+(z-1)*.42;e[8]=(z-1)*.10/Math.max(1,a*.6);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
function size(w,h,c,r){for(const k in R)R[k].dispose();R={bg:rt(w,h),b2:rt(w,h),ro:rt(w,h,{type:THREE.HalfFloatType,samples:4}),out:rt(w,h,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),dn:rt(c,r,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false})};renderer.setSize(w,h,false);lens(w/h);blurM.uniforms.d.value.set(0,0);compM.uniforms.px.value.set(1/w,1/h);downM.uniforms.n.value.set(c,r)}
function render(toScreen){renderer.setClearColor(0,0);renderer.setRenderTarget(R.bg);renderer.clear();renderer.render(room,cam);
 blurM.uniforms.T.value=R.bg.texture;blurM.uniforms.d.value.set(1.0/R.bg.width*R.bg.height/900,0);draw(blurM,R.b2);blurM.uniforms.T.value=R.b2.texture;blurM.uniforms.d.value.set(0,1.0/900);draw(blurM,R.bg);
 renderer.setRenderTarget(R.ro);renderer.clear();renderer.render(scene,cam);compM.uniforms.B.value=R.bg.texture;compM.uniforms.R.value=R.ro.texture;compM.uniforms.t.value=S.t;draw(compM,toScreen?null:R.out)}
const pv=v3(0,0,0);const JN={head:'head',neck:'neck',lsh:'lupper',rsh:'rupper',lelb:'lfore',relb:'rfore',lwri:'lhand',rwri:'rhand',pelvis:'hips'};
/* where the real joints are in the picture, 0 to 1 */
function joints(){const o={},P=(g,x,y,z)=>{pv.set(x,y,z);g.localToWorld(pv).project(cam);return[pv.x*.5+.5,.5-pv.y*.5]};for(const k in JN)o[k]=P(N[JN[k]],0,k==='head'?.05:0,0);o.lhand=P(N.lhand,0,-.09,0);o.rhand=P(N.rhand,0,-.09,0);o.lhip=P(N.hips,.08,-.09,0);o.rhip=P(N.hips,-.08,-.09,0);o.lknee=P(N.lleg,0,-.315,0);o.rknee=P(N.rleg,0,-.315,0);
 o.tips=[];for(const s of'rl'){for(let i=0;i<4;i++)o.tips.push(P(N[`${s}f${i}2`],0,-.018,0));o.tips.push(P(N[s+'t2'],0,-.020,0))}return o}
const down=()=>{downM.uniforms.T.value=R.out.texture;draw(downM,R.dn)};
/* what the control panel asks for: the plain picture, the source for the filter, or both */
function frame({raw,source,hide,ground,mask,grain=.028}){const u=compM.uniforms;u.g.value=grain;u.hide.value=hide?1:0;if(ground)u.gr.value.setRGB(ground[0]/255,ground[1]/255,ground[2]/255);
 renderer.setClearColor(0,0);if(!hide){renderer.setRenderTarget(R.bg);renderer.clear();renderer.render(room,cam);blurM.uniforms.T.value=R.bg.texture;blurM.uniforms.d.value.set(1/R.bg.width*R.bg.height/900,0);draw(blurM,R.b2);blurM.uniforms.T.value=R.b2.texture;blurM.uniforms.d.value.set(0,1/900);draw(blurM,R.bg)}
 renderer.setRenderTarget(R.ro);renderer.clear();renderer.render(scene,cam);u.B.value=R.bg.texture;u.R.value=R.ro.texture;u.t.value=S.t;
 if(source){u.pm.value=mask?2:hide?1:0;draw(compM,R.out);u.pm.value=0;downM.uniforms.lod.value=Math.max(0,Math.log2(R.out.height/downM.uniforms.n.value.y/6));down()}if(raw)draw(compM,null)}
/* where one hand and forearm are in the picture, on a c by r grid, so page elements can sit behind his hand */
let hm=null;const HM=new THREE.MeshBasicMaterial({color:0xffffff}),tagged={};
function handMask(s,c,r){if(!tagged[s]){tagged[s]=1;for(const n of['fore','hand'])N[s+n].traverse(o=>o.isMesh&&o.layers.enable(s==='r'?2:3))}
 if(!hm||hm.width!==c*2||hm.height!==r*2){hm&&hm.dispose();hm=rt(c*2,r*2,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter})}
 const au=renderer.shadowMap.autoUpdate,ls=cam.layers.mask;renderer.shadowMap.autoUpdate=false;cam.layers.set(s==='r'?2:3);scene.overrideMaterial=HM;renderer.setClearColor(0,0);renderer.setRenderTarget(hm);renderer.clear();renderer.render(scene,cam);scene.overrideMaterial=null;cam.layers.mask=ls;renderer.shadowMap.autoUpdate=au;
 const px=new Uint8Array(c*r*16);return renderer.readRenderTargetPixelsAsync(hm,0,0,c*2,r*2,px).then(()=>px)}
const API=window.BOT={handMask,G,frame,lens,LENS,reachable,clear,mixv:mix,ss,SHO,joints,down,THREE,renderer,scene,room,cam,N,S,sp,pose,render,size,R:()=>R,draw,downM,HOME,CX,D0,root,MAT,buildRoom,buildRobot,light,clamp,mix};
API.ready=(async()=>{light();await Promise.all([buildRoom(),buildRobot()]);cam.position.set(CX,0,D0)})();
