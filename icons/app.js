'use strict';
{
const $=q=>document.querySelector(q),stage=$('#stage'),B=window.BOT;
const LIM={rows:[18,110],size:[.6,1.4],bands:[2,8]};
const from=(look,o={})=>({look,rows:64,on:LOOKS[look].on,set:LOOKS[look].set,size:1,bands:8,room:'flat',flow:false,...o});
const clean=x=>{const o=from(x&&Object.hasOwn(LOOKS,x.look)?x.look:'Kaleido');if(!x)return o;for(const k in LIM)if(Number.isFinite(x[k]))o[k]=clamp(x[k],...LIM[k]);for(const k of['on','flow'])if(typeof x[k]==='boolean')o[k]=x[k];if(Object.hasOwn(SETS,x.set))o.set=x.set;if(x.room==='full')o.room='full';return o};
const store={get(){try{return JSON.parse(localStorage.getItem('robot-icons'))}catch{return null}},set(v){try{localStorage.setItem('robot-icons',JSON.stringify(v))}catch{}}};
let s=clean(store.get()),R0,phase=0,c=0,r=0,cell=8,busy=false,fails=0;const T=new Icons($('#tiles'));
/* every tile is a whole number of screen pixels, so the icons all come out identical */
const layout=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const a=MOVE.aspect=w/h,k=Math.min(devicePixelRatio||1,2,3840/w),W=Math.round(w*k),H=Math.round(h*k);if(T.cv.width!==W||T.cv.height!==H){T.cv.width=W;T.cv.height=H}
 cell=Math.max(3,Math.round(H/s.rows));c=Math.ceil(W/cell);r=Math.ceil(H/cell);const m=Math.max(3,Math.ceil(540/r)),key=[c,r,m].join();if(key!==layout.key){B.size(c*m,r*m,c,r);layout.key=key}B.lens(c/r)};
const look=()=>LOOKS[s.look];
function render(dt){if(busy)return;busy=true;const C=c,R=r,buf=new Uint8Array(C*R*4);B.frame({source:true,mask:true,grain:0});B.renderer.readRenderTargetPixelsAsync(B.R().dn,0,0,C,R,buf).then(()=>{busy=false;if(C===c&&R===r)T.paint(buf,C,R,{...R0,phase,cell},Math.min(1,dt*3))}).catch(e=>{busy=false;if(!fails++)console.error(e)})}
/* ---------- panel ---------- */
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const n in a)n==='text'?e.textContent=a[n]:n in e?e[n]=a[n]:e.setAttribute(n,a[n]);e.append(...k);return e},sync=[];let tm;
function apply(){R0=recipe({...s,icon:look().icon*s.size});if(!s.flow||look().kind!=='vib')phase=0;layout();sync.forEach(f=>f());clearTimeout(tm);tm=setTimeout(()=>store.set(s),300)}
const set=(k,v)=>{s[k]=v;apply()},use=o=>{s=clean(o);apply()};
const opts=(k,label,list)=>{const g=el('div',{className:'opts',role:'group','aria-label':label},...list.map(([v,n])=>{const b=el('button',{type:'button',text:n});b.onclick=()=>set(k,v);sync.push(()=>b.setAttribute('aria-pressed',s[k]===v));return b}));return el('div',{className:'row'},el('span',{text:label}),g)};
const range=(k,label,step,f,rev,when)=>{const id='i-'+k,[lo,hi]=LIM[k],i=el('input',{type:'range',id,min:rev?-hi:lo,max:rev?-lo:hi,step}),o=el('output',{htmlFor:id}),e=el('div',{className:'row'},el('label',{htmlFor:id,text:label}),o,i);i.oninput=()=>set(k,rev?-i.value:+i.value);sync.push(()=>{const v=rev?-s[k]:s[k];i.value=v;i.style.setProperty('--p',(v-i.min)/(i.max-i.min)*100+'%');o.textContent=f(s[k]);e.hidden=!!when&&!when()});return e};
const toggle=(k,label,when)=>{const b=el('button',{className:'sw',type:'button',role:'switch','aria-label':label}),e=el('div',{className:'row line'},el('span',{text:label}),b);e.onclick=()=>set(k,!s[k]);sync.push(()=>{b.setAttribute('aria-checked',s[k]);e.hidden=!!when&&!when()});return e};
for(const n in LOOKS){const b=el('button',{type:'button'},el('img',{src:'icons/thumbs/'+n.toLowerCase()+'.png'+(window.V||''),alt:''}),n);b.onclick=()=>use(from(n,{rows:s.rows,flow:s.flow}));sync.push(()=>b.setAttribute('aria-pressed',s.look===n));$(`.looks[data-kind=${LOOKS[n].kind}]`).append(b)}
const room=toggle('room','Workshop behind him',()=>!look().busy);room.onclick=()=>set('room',s.room==='full'?'flat':'full');sync.push(()=>room.lastChild.setAttribute('aria-checked',s.room==='full'));
const vib=()=>look().kind==='vib';
$('#main').append(opts('on','Icons',[[true,'On the pixels'],[false,'Instead of pixels']]),opts('set','Icon',Object.entries(SETS)),range('rows','Pixel size',1,v=>Math.round(v)+' rows',true),range('size','Icon size',.02,v=>Math.round(v*100)+'%'),range('bands','Colours on him',1,()=>String(Math.min(s.bands,look().bot.length)),false,()=>look().bot.length>3),toggle('flow','Colours drift',vib),room);
/* ---------- actions ---------- */
const pick=a=>a[Math.random()*a.length|0];
$('#shuffle').onclick=()=>{let n;do n=pick(Object.keys(LOOKS));while(n===s.look);const L=LOOKS[n],on=Math.random()<.6?L.on:!L.on;use(from(n,{on,set:L.kind==='vib'?pick(on?['mixed','mixed','x']:['x','x','mixed','weight']):pick(['x','x','weight','plus','dot']),rows:pick([30,42,54,64,64,80,96]),room:Math.random()<.25?'full':'flat',flow:s.flow}))};
$('#png').onclick=()=>T.cv.toBlob(b=>{const a=el('a',{href:URL.createObjectURL(b),download:'robot-'+s.look.toLowerCase()+'.png'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)});
const show=v=>{document.body.classList.toggle('bare',!v);$('#open').hidden=v};$('#hide').onclick=()=>{show(false);$('#open').focus({preventScroll:true})};$('#open').onclick=()=>show(true);
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(e.code==='KeyH')show(document.body.classList.contains('bare'));if(e.code==='KeyR')$('#shuffle').click()});
MOVE.ignore=e=>!stage.contains(e.target)||e.target.closest('#open');
/* ---------- loop ---------- */
let last=0;function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000||.016);last=n;if(document.hidden||ICONS.paused)return;if(s.flow&&vib())phase+=dt*.7;MOVE.step(dt);render(dt)}
window.ICONS={get s(){return s},use,set,T,get size(){return[c,r,cell]}};
apply();
B.ready.then(()=>{B.cam.position.set(MOVE.cy(),0,B.D0);B.cam.updateMatrixWorld();apply();for(let i=0;i<260;i++)MOVE.step(1/60);new ResizeObserver(layout).observe(stage);$('#load').remove();requestAnimationFrame(frame)}).catch(e=>{console.error(e);$('#load').textContent='The robot could not load. Reload to try again, in an up-to-date Chrome, Edge or Safari.'});
}
