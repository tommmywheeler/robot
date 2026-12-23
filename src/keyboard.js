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
const S={goal:{r:HOME.r.clone(),l:HOME.l.clone()},vel:{r:v3(0,0,0),l:v3(0,0,0)},grip:{r:0,l:0},turn:0,active:'r',t:0,idle:0,look:null};
const sp={};for(const s of'rl'){sp[s]=['x','y','z'].map(k=>new Sp(HOME[s][k],2.3,.78));sp[s+'g']=new Sp(0,3.2,.85);sp[s+'tw']=new Sp(0,2,.9);sp[s+'lw']=new Sp(0,2,.9)}
for(const k of['yaw','lean','roll','hy','hp','hr','turn'])sp[k]=new Sp(0,k[0]==='h'?1.5:1.25,.86);
const REST={r:[[.06,.26,.38],[.30,.62,.60],[.92,1.02,.75],[1.20,1.20,.8]],l:[[.22,.34,.24],[.28,.40,.28],[.34,.44,.30],[.40,.46,.30]]},FIST=[[1.42,1.55,1.05],[1.46,1.58,1.05],[1.5,1.55,1.05],[1.52,1.5,1.05]];
const TH={r:[.95,.62,.55],l:[.15,.18,.22]},THF=[.85,.72,.75];
const tmp=v3(0,0,0),a_=v3(0,0,0),b_=v3(0,0,0),c_=v3(0,0,0);
function arm(s,side){ // side: 1 for its left
 const up=N[s+'upper'],fo=N[s+'fore'],ha=N[s+'hand'],T=v3(sp[s][0].x,sp[s][1].x,sp[s][2].x);
 N.torso.updateWorldMatrix(true,false);root.localToWorld(T);N.torso.worldToLocal(T);const o=up.position,d=T.clone().sub(o);let L=clamp(d.length(),.12,L1+L2-.004);d.normalize();
 const ca=clamp((L1*L1+L*L-L2*L2)/(2*L1*L),-1,1),sa=Math.sqrt(1-ca*ca);
 const dn=clamp(-d.y*1.35-.15,0,1),pole=v3(side*(.22+.8*dn),-1+.95*dn,-.25-.30*dn).normalize();pole.addScaledVector(d,-pole.dot(d)).normalize();
 const u=d.clone().multiplyScalar(ca).addScaledVector(pole,sa),e=u.clone().multiplyScalar(L1),f=d.clone().multiplyScalar(L).sub(e).normalize();
 const y=u.clone().negate(),z=pole.clone().negate();z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z);up.quaternion.setFromRotationMatrix(MM.makeBasis(x,y,z));
 const th=Math.acos(clamp(u.dot(f),-1,1));fo.rotation.x=-th;
 // hand: bend at the wrist so raised fingers point up, then roll the palm toward the head or the thigh
 const lift=clamp((T.y-.02)/.24,0,1),lw=sp[s+'lw'].to(lift,S.dt),fq=up.quaternion.clone().multiply(fo.quaternion),iq=fq.clone().invert();
 const dir=f.clone().lerp(a_.set(side*-.05,1,-.05),.62*lw).normalize().applyQuaternion(iq);const sw=new THREE.Quaternion().setFromUnitVectors(b_.set(0,-1,0),dir),an=2*Math.acos(clamp(sw.w,-1,1));if(an>.95)sw.slerp(Q.identity(),1-.95/an);
 const want=a_.set(-side*mix(.80,.86,lw),.1*lw,mix(-.60,-.30,lw)).applyQuaternion(iq).applyQuaternion(Q.copy(sw).invert());
 const px=-side,ang=Math.atan2(-want.z*px,want.x*px),tw=sp[s+'tw'].to(clamp(ang,-1.9,1.9),S.dt);
 ha.quaternion.copy(sw).multiply(Q.setFromAxisAngle(c_.set(0,1,0),tw));
 const g=clamp(sp[s+'g'].x,-.08,1.08),w=S.t;for(let i=0;i<4;i++)for(let k=0;k<3;k++){const n=.05*Math.sin(w*(.7+.13*i)+i*1.7+(side>0?2:0))*(1-g)+.04*Math.sin(w*1.9+i*.9)*(1-g)*(s===S.active?1:.4);const A=mix(REST[s][i][k],FIST[i][k],g)+n;N[`${s}f${i}${k}`].rotation.set(k?0:(i-1.4)*.055*(1-g),0,-side*A)}
 const t=k=>mix(TH[s][k],THF[k],g);N[s+'t0'].rotation.set(-.85+.5*g,side*(-.25-.75*t(0)),-side*(.10+.62*t(0)),'YXZ');N[s+'t1'].rotation.set(0,0,-side*t(1));N[s+'t2'].rotation.set(0,0,-side*t(2))}
function pose(dt){S.dt=dt;S.t+=dt;const w=S.t,br=Math.sin(w*1.25),A=S.active;
 for(const s of'rl'){const G=S.goal[s],k=1-clamp(S.vel[s].length()*4,0,1);['x','y','z'].forEach((c,i)=>sp[s][i].to(G[c]+k*[.006*Math.sin(w*.73+i),.008*Math.sin(w*.91+(s==='r'?0:2)),.006*Math.sin(w*.57)][i],dt));sp[s+'g'].to(S.grip[s],dt)}
 const h=a_.set(sp[A][0].x,sp[A][1].x,sp[A][2].x).clone(),rx=clamp(h.x/.4,-1,1),hi=clamp((h.y+.1)/.45,-1,1);
 const other=A==='r'?'l':'r',both=S.both;
 sp.turn.to(S.turn,dt);sp.yaw.to((h.x-HOME[A].x)*.42+S.turn*.35,dt);sp.lean.to(clamp((h.z-.17)*.34,-.08,.14)-hi*.02+.02,dt);sp.roll.to(-(h.x-HOME[A].x)*.10+(h.y-HOME[A].y)*(A==='r'?.05:-.05),dt);
 root.rotation.y=-33*DEG+sp.turn.x;N.waist.rotation.set(sp.lean.x*.5+.004*br,0,sp.roll.x*.5);N.torso.rotation.set(sp.lean.x*.5,sp.yaw.x,sp.roll.x*.5);N.hips.rotation.set(-sp.lean.x*.6,-sp.yaw.x*.12,-sp.roll.x*.6);
 root.updateWorldMatrix(true,true);
 arm('r',-1);arm('l',1);root.updateWorldMatrix(true,true);
 // eyes follow the hand
 const T=both?N.rhand.getWorldPosition(v3(0,0,0)).add(N.lhand.getWorldPosition(v3(0,0,0))).multiplyScalar(.5):N[A+'hand'].localToWorld(v3(0,-.09,0));N.torso.worldToLocal(T);const e=v3(0,.50,.05),D=T.sub(e);const hy=clamp(Math.atan2(D.x,Math.max(.12,D.z+.05)),-1.0,1.0)*.50-.06*0,hp=clamp(-Math.atan2(D.y,Math.hypot(D.x,D.z)),-.45,.85)*.62-.03;
 sp.hy.to(hy+.02*Math.sin(w*.41),dt);sp.hp.to(hp+.012*Math.sin(w*.63),dt);sp.hr.to(-hy*.10,dt);
 N.neck.rotation.set(sp.hp.x*.34+.05,sp.hy.x*.25,sp.hr.x*.3,'YXZ');N.head.rotation.set(sp.hp.x*.66,sp.hy.x*.75,sp.hr.x*.7,'YXZ');N.head.position.x=.075*Math.sin(sp.hy.x);root.updateWorldMatrix(true,true)}
/* ---------- picture ---------- */
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qv='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(f,un)=>new THREE.ShaderMaterial({uniforms:un,vertexShader:qv,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false});
const rt=(w,h,o)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.UnsignedByteType,...o});
let R={};
const blurM=pass('uniform sampler2D T;uniform vec2 d;varying vec2 u;void main(){vec4 c=texture2D(T,u)*.2;c+=(texture2D(T,u+d*1.4)+texture2D(T,u-d*1.4))*.24;c+=(texture2D(T,u+d*3.3)+texture2D(T,u-d*3.3))*.12;c+=(texture2D(T,u+d*5.2)+texture2D(T,u-d*5.2))*.04;gl_FragColor=c;}',{T:{value:null},d:{value:new THREE.Vector2()}});
const compM=pass('uniform sampler2D B,R;uniform float t,g;uniform vec2 px;varying vec2 u;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}vec3 s(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));}void main(){vec3 b=texture2D(B,u).rgb;vec4 r=texture2D(R,u)*.60;r+=(texture2D(R,u+vec2(px.x,0.))+texture2D(R,u-vec2(px.x,0.))+texture2D(R,u+vec2(0.,px.y))+texture2D(R,u-vec2(0.,px.y)))*.10;vec3 k=r.a>.001?s(min(r.rgb/r.a,vec3(4.))):vec3(0.);k=mix(vec3(dot(k,vec3(.3,.59,.11))),k,.94);vec3 c=mix(b,k,clamp(r.a,0.,1.));vec2 q=u-.5;c*=1.-.22*dot(q,q)*1.5*step(.5,r.a);float n=h(gl_FragCoord.xy+fract(t)*vec2(311.,197.))-.5;c+=n*g*(.35+.65*(1.-c.g));gl_FragColor=vec4(c,1.);}',{B:{value:null},R:{value:null},t:{value:0},g:{value:.028},px:{value:new THREE.Vector2()}});
const downM=pass('uniform sampler2D T;uniform vec2 n;varying vec2 u;void main(){vec3 c=vec3(0.);vec2 o=floor(u*n)/n;for(int y=0;y<6;y++)for(int x=0;x<6;x++)c+=texture2D(T,o+(vec2(x,y)+.5)/6./n).rgb;gl_FragColor=vec4(c/36.,1.);}',{T:{value:null},n:{value:new THREE.Vector2()}});
const draw=(m,t)=>{quad.material=m;renderer.setRenderTarget(t);renderer.render(quad,qc)};
function size(w,h,c,r){for(const k in R)R[k].dispose();R={bg:rt(w,h),b2:rt(w,h),ro:rt(w,h,{type:THREE.HalfFloatType,samples:4}),out:rt(w,h),dn:rt(c,r,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false})};renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();blurM.uniforms.d.value.set(0,0);compM.uniforms.px.value.set(1/w,1/h);downM.uniforms.n.value.set(c,r)}
function render(toScreen){renderer.setClearColor(0,0);renderer.setRenderTarget(R.bg);renderer.clear();renderer.render(room,cam);
 blurM.uniforms.T.value=R.bg.texture;blurM.uniforms.d.value.set(1.0/R.bg.width*R.bg.height/900,0);draw(blurM,R.b2);blurM.uniforms.T.value=R.b2.texture;blurM.uniforms.d.value.set(0,1.0/900);draw(blurM,R.bg);
 renderer.setRenderTarget(R.ro);renderer.clear();renderer.render(scene,cam);compM.uniforms.B.value=R.bg.texture;compM.uniforms.R.value=R.ro.texture;compM.uniforms.t.value=S.t;draw(compM,toScreen?null:R.out)}
const pv=v3(0,0,0);const JN={head:'head',neck:'neck',lsh:'lupper',rsh:'rupper',lelb:'lfore',relb:'rfore',lwri:'lhand',rwri:'rhand',pelvis:'hips'};
/* where the real joints are in the picture, 0 to 1 */
function joints(){const o={},P=(g,x,y,z)=>{pv.set(x,y,z);g.localToWorld(pv).project(cam);return[pv.x*.5+.5,.5-pv.y*.5]};for(const k in JN)o[k]=P(N[JN[k]],0,k==='head'?.05:0,0);o.lhand=P(N.lhand,0,-.09,0);o.rhand=P(N.rhand,0,-.09,0);o.lhip=P(N.hips,.08,-.09,0);o.rhip=P(N.hips,-.08,-.09,0);o.lknee=P(N.hips,.08,-.40,0);o.rknee=P(N.hips,-.08,-.40,0);
 o.tips=[];for(const s of'rl'){for(let i=0;i<4;i++)o.tips.push(P(N[`${s}f${i}2`],0,-.018,0));o.tips.push(P(N[s+'t2'],0,-.020,0))}return o}
const down=()=>{downM.uniforms.T.value=R.out.texture;draw(downM,R.dn)};
const API=window.BOT={joints,down,THREE,renderer,scene,room,cam,N,S,sp,pose,render,size,R:()=>R,draw,downM,HOME,CX,D0,root,MAT,buildRoom,buildRobot,light,clamp,mix};
API.ready=(async()=>{light();await Promise.all([buildRoom(),buildRobot()]);cam.position.set(CX,0,D0)})();
