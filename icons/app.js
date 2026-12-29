'use strict';
{
const $=q=>document.querySelector(q),stage=$('#stage'),B=window.BOT;
const LIM={rows:[18,110],size:[.6,1.4],bands:[2,8],weight:[.03,.32],tone:[0,9],hover:[0,9]};
const from=(look,o={})=>({look,rows:64,on:LOOKS[look].on,set:LOOKS[look].set,size:1,tone:0,hover:0,text:'Sign up',weight:.09,bands:8,room:LOOKS[look].kind.endsWith('2')?'full':'flat',flow:false,btn:false,...o});
const clean=x=>{const o=from(x&&Object.hasOwn(LOOKS,x.look)?x.look:'Kaleido');if(!x)return o;for(const k in LIM)if(Number.isFinite(x[k]))o[k]=clamp(x[k],...LIM[k]);for(const k of['on','flow','btn'])if(typeof x[k]==='boolean')o[k]=x[k];if(typeof x.text==='string')o.text=x.text.slice(0,24);if(Object.hasOwn(SETS,x.set))o.set=x.set;/* the old thick plus */if(x.set==='plus'){o.set='thin';o.weight=.24}if(x.room==='full'||x.room==='flat')o.room=x.room;return o};
const store={get(){try{return JSON.parse(localStorage.getItem('robot-icons'))}catch{return null}},set(v){try{localStorage.setItem('robot-icons',JSON.stringify(v))}catch{}}};
let s=clean(store.get()),R0,phase=0,c=0,r=0,cell=8,busy=false,fails=0;const T=new Icons($('#tiles'));
/* every tile is a whole number of screen pixels, so the icons all come out identical */
const layout=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const a=MOVE.aspect=w/h,k=Math.min(devicePixelRatio||1,2,3840/w),W=Math.round(w*k),H=Math.round(h*k);if(T.cv.width!==W||T.cv.height!==H){T.cv.width=W;T.cv.height=H}
 cell=Math.max(3,Math.round(H/s.rows));c=Math.ceil(W/cell);r=Math.ceil(H/cell);const m=Math.max(3,Math.ceil(540/r)),key=[c,r,m].join();if(key!==layout.key){B.size(c*m,r*m,c,r);layout.key=key}B.lens(c/r)};
const look=()=>LOOKS[s.look],shades=()=>tones(...BUTTON[s.look].map(hex)),hovers=()=>tones(...BUTTON[s.look].map(hex).reverse());
function render(dt){if(busy)return;busy=true;const C=c,R=r,buf=new Uint8Array(C*R*4);B.frame({source:true,mask:true,grain:0});B.renderer.readRenderTargetPixelsAsync(B.R().dn,0,0,C,R,buf).then(()=>{busy=false;if(C===c&&R===r)T.paint(buf,C,R,{...R0,phase,cell},Math.min(1,dt*3))}).catch(e=>{busy=false;if(!fails++)console.error(e)})}
/* ---------- panel ---------- */
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const n in a)n==='text'?e.textContent=a[n]:n in e?e[n]=a[n]:e.setAttribute(n,a[n]);e.append(...k);return e},sync=[];let tm;
function apply(){PLUS.w=s.weight;R0=recipe({...s,icon:look().icon*s.size});if(!s.flow||!look().kind.startsWith('vib'))phase=0;layout();sync.forEach(f=>f());clearTimeout(tm);tm=setTimeout(()=>store.set(s),300)}
/* an icon you choose stays chosen while you try other colours */
const mine={},set=(k,v)=>{s[k]=v;if(k==='on'||k==='set'||k==='room'||k==='weight')mine[k]=v;apply()},use=o=>{s=clean(o);apply()};
const opts=(k,label,list)=>{const g=el('div',{className:'opts',role:'group','aria-label':label},...list.map(([v,n])=>{const b=el('button',{type:'button',text:n});b.onclick=()=>set(k,v);sync.push(()=>b.setAttribute('aria-pressed',s[k]===v));return b}));return el('div',{className:'row'},el('span',{text:label}),g)};
const range=(k,label,step,f,rev,when)=>{const id='i-'+k,[lo,hi]=LIM[k],i=el('input',{type:'range',id,min:rev?-hi:lo,max:rev?-lo:hi,step}),o=el('output',{htmlFor:id}),e=el('div',{className:'row'},el('label',{htmlFor:id,text:label}),o,i);i.oninput=()=>set(k,rev?-i.value:+i.value);sync.push(()=>{const v=rev?-s[k]:s[k];i.value=v;i.style.setProperty('--p',(v-i.min)/(i.max-i.min)*100+'%');o.textContent=f(s[k]);e.hidden=!!when&&!when()});return e};
const toggle=(k,label,when)=>{const b=el('button',{className:'sw',type:'button',role:'switch','aria-label':label}),e=el('div',{className:'row line'},el('span',{text:label}),b);e.onclick=()=>set(k,!s[k]);sync.push(()=>{b.setAttribute('aria-checked',s[k]);e.hidden=!!when&&!when()});return e};
for(const n in LOOKS){const b=el('button',{type:'button'},el('img',{src:'icons/thumbs/'+n.toLowerCase()+'.png'+(window.V||''),alt:''}),n);b.onclick=()=>use(from(n,{rows:s.rows,size:s.size,flow:s.flow,btn:s.btn,text:s.text,...mine}));sync.push(()=>b.setAttribute('aria-pressed',s.look===n));$(`.looks[data-kind=${LOOKS[n].kind}]`).append(b)}
const room=toggle('room','Workshop behind him',()=>!look().busy);room.onclick=()=>set('room',s.room==='full'?'flat':'full');sync.push(()=>room.lastChild.setAttribute('aria-checked',s.room==='full'));
const vib=()=>look().kind.startsWith('vib');
$('#main').append(opts('on','Icons',[[true,'On the pixels'],[false,'Instead of pixels']]),opts('set','Icon',Object.entries(SETS)),range('rows','Pixel size',1,v=>Math.round(v)+' rows',true),range('weight','Plus thickness',.01,v=>Math.round(v*100)+'%',false,()=>s.set==='thin'),range('size','Icon size',.02,v=>Math.round(v*100)+'%'),range('bands','Colours on him',1,()=>String(Math.min(s.bands,look().bot.length)),false,()=>look().bot.length>3),toggle('flow','Colours drift',vib),room,toggle('btn','Sign up button'));
const css=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
const swatches=(k,label,list)=>{const sw=Array.from({length:10},(_,i)=>{const b=el('button',{type:'button'});b.onclick=()=>set(k,i);return b}),code=el('output'),row=el('div',{className:'row'},el('span',{text:label}),code,el('div',{className:'tones',role:'group','aria-label':label},...sw));
 sync.push(()=>{row.hidden=!s.btn;const S=list(),n=Math.round(s[k]);sw.forEach((b,i)=>{b.style.background=css(S[i]);b.setAttribute('aria-label',label+' '+(i+1)+', '+css(S[i]));b.setAttribute('aria-pressed',n===i)});code.textContent=css(S[n])});return row};
const words=el('input',{type:'text',id:'i-text',maxLength:24,autocomplete:'off',spellcheck:false,placeholder:'Sign up'}),wordsRow=el('div',{className:'row words'},el('label',{htmlFor:'i-text',text:'Button text'}),words);words.oninput=()=>set('text',words.value);sync.push(()=>{wordsRow.hidden=!s.btn;if(document.activeElement!==words)words.value=s.text});
$('#main').append(wordsRow,swatches('tone','Button colour',shades),swatches('hover','Hover colour',hovers));
/* ---------- actions ---------- */
const pick=a=>a[Math.random()*a.length|0];
$('#shuffle').onclick=()=>{let n;do n=pick(Object.keys(LOOKS));while(n===s.look);const L=LOOKS[n],two=L.kind.endsWith('2'),on=two||Math.random()<.6?L.on:!L.on;use(from(n,{btn:s.btn,text:s.text,weight:s.weight,on,set:two?pick(['thin','thin','dot','dots']):L.kind==='vib'?pick(on?['mixed','mixed','x']:['x','x','mixed','weight']):pick(['x','x','weight','thin','dot']),rows:pick([30,42,54,64,64,80,96]),room:Math.random()<(two?.7:.25)?'full':'flat',flow:s.flow}))};
$('#png').onclick=()=>{const o=document.createElement('canvas'),x=o.getContext('2d'),p=$('#paint');o.width=T.cv.width;o.height=T.cv.height;x.drawImage(T.cv,0,0);if(s.btn&&!p.hidden){const a=stage.getBoundingClientRect(),b=p.getBoundingClientRect(),k=o.width/a.width;x.drawImage(p,(b.left-a.left)*k,(b.top-a.top)*k,b.width*k,b.height*k)}o.toBlob(b=>{const a=el('a',{href:URL.createObjectURL(b),download:'robot-'+s.look.toLowerCase()+'.png'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)})};
const show=v=>{document.body.classList.toggle('bare',!v);$('#open').hidden=v};$('#hide').onclick=()=>{show(false);$('#open').focus({preventScroll:true})};$('#open').onclick=()=>show(true);
addEventListener('keydown',e=>{if(e.target.matches?.('input[type=text]')||e.metaKey||e.ctrlKey||e.altKey)return;if(e.code==='KeyH')show(document.body.classList.contains('bare'));if(e.code==='KeyR')$('#shuffle').click()});
MOVE.ignore=e=>!stage.contains(e.target)||e.target.closest('#open');
/* ---------- loop ---------- */
let last=0;function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000||.016);last=n;if(document.hidden||ICONS.paused)return;if(s.flow&&vib())phase+=dt*.7;MOVE.step(dt);render(dt)}
/* what the Sign up button needs from this page: the grid, the look's colours and its mark. No grid means no button */
window.BG={get paused(){return document.hidden||ICONS.paused},get F(){return s.btn&&c?{c,r,tw:cell*stage.clientWidth/T.cv.width,th:cell*stage.clientHeight/T.cv.height}:null},get skin(){return{rest:shades()[Math.round(s.tone)],go:hovers()[Math.round(s.hover)],text:s.text.trim()||'Sign up',mark:s.on?s.set==='weight'?'w1':s.set==='x'||s.set==='mixed'?'xs':s.set==='dots'?'d2':s.set:'none',size:Math.min(1,look().icon*s.size*1.25)}}};
window.ICONS={get s(){return s},use,set,T,get size(){return[c,r,cell]}};
apply();
B.ready.then(()=>{B.cam.position.set(MOVE.cy(),0,B.D0);B.cam.updateMatrixWorld();apply();for(let i=0;i<260;i++)MOVE.step(1/60);new ResizeObserver(layout).observe(stage);$('#load').remove();requestAnimationFrame(frame)}).catch(e=>{console.error(e);$('#load').textContent='The robot could not load. Reload to try again, in an up-to-date Chrome, Edge or Safari.'});
}
