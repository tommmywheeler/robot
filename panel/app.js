'use strict';
{
const $=s=>document.querySelector(s),stage=$('#stage'),panel=$('#panel'),B=window.BOT,S=B.S;
Object.assign(PAL,{midnight:['#121727','#27335a','#5a70a4','#a9b6cf','#ffe7c4'],plum:['#1b131d','#432b46','#855a78','#cf9f9d','#ffe4bf'],forest:['#101c1b','#24403c','#527a6d','#a5b897','#fbeec6'],carbon:['#15181d','#2c343c','#5d6d74','#a9aea6','#ffe9c8'],paperteal:['#f3e8d2','#d6d5c4','#8fb0ae','#48767f','#21414e'],paperlilac:['#f7e9dc','#dccbd6','#a497c1','#635f94','#2f2d55'],papercoral:['#f8ead6','#f0cdb2','#dd9680','#9c5a5c','#4b2f43'],ink:['#efece2','#cfd0c8','#949d9c','#535f66','#22292f']});
const TITLE={tealcoral:'Teal and coral',violetmint:'Violet and mint',aubergine2:'Aubergine',jadeink:'Jade',goldenlake:'Golden lake',softcobalt:'Soft cobalt',lapislilac:'Lapis and lilac',springsteel:'Spring steel',copperblue:'Copper and blue',ochre:'Ochre',oxide:'Oxide',cobaltice:'Cobalt ice',sepiaindigo:'Sepia and indigo',smoke:'Smoke',mulberry:'Mulberry',coralreef:'Coral reef',midnight:'Midnight',plum:'Plum night',forest:'Forest night',carbon:'Carbon night',paperteal:'Paper and teal',paperlilac:'Paper and lilac',papercoral:'Paper and coral',ink:'Paper and ink'};
/* ---------- settings ---------- */
const DEF={filter:true,strength:1,rows:99,merge:0,mergeEase:.05,tiles:true,radius:0,gap:0,numbers:true,chars:'01',numSize:.83,numStrength:1,numByLight:0,palette:'tealcoral',colours:PAL.tealcoral.slice(),invert:false,original:.11,brightness:0,contrast:1,steps:0,joints:true,tips:true,bones:.14,markSize:1,accent:'#ee8a68',tip:'#ffe0b4',bone:'',texture:'stone',textureStrength:.5,background:true,ground:'#305b6a',follow:true,zoom:1};
const LIM={strength:[0,1],rows:[12,150],merge:[0,3],mergeEase:[.01,.2],radius:[0,1],gap:[0,.6],numSize:[.3,1.3],numStrength:[0,1.4],numByLight:[0,1],original:[0,1],brightness:[-.4,.4],contrast:[.4,2.2],steps:[0,8],bones:[0,1],markSize:[.4,2.5],textureStrength:[0,1],zoom:[1,2.4]};
const clean=x=>{const o={...DEF,colours:DEF.colours.slice()};if(!x||typeof x!=='object')return o;for(const k in DEF){const v=x[k];if(v===undefined)continue;if(k==='colours'){if(Array.isArray(v)&&v.length===5&&v.every(h=>/^#[0-9a-f]{6}$/i.test(h)))o.colours=v.slice()}else if(LIM[k]){if(typeof v==='number'&&isFinite(v))o[k]=clamp(v,...LIM[k])}else if(typeof DEF[k]==='boolean'){if(typeof v==='boolean')o[k]=v}else if(typeof v==='string'){if(k==='accent'||k==='bone'||k==='tip'||k==='ground'){if(/^#[0-9a-f]{6}$/i.test(v))o[k]=v}else if(k==='texture'){if(['stone','paper','linen','film','salt','graphite','chalk','silk','weave'].includes(v))o[k]=v}else if(k==='palette'){if(v==='custom'||PAL[v])o[k]=v}else o[k]=v.slice(0,40)}}return o};
const P=(pal,o={})=>({...DEF,palette:pal,colours:PAL[pal].slice(),ground:PAL[pal][0],...o});
const PRESETS={
 'Original 406':()=>P('tealcoral'),
 'Big numbers':()=>P('coralreef',{rows:27,chars:'0123456789',numSize:.72,accent:'#d9583c'}),
 'Mixed sizes':()=>P('lapislilac',{rows:112,merge:3,mergeEase:.055,chars:'0123456789',numSize:.7,accent:'#ff9f80'}),
 'Night':()=>P('midnight',{rows:84,chars:'0123456789',contrast:1.25,textureStrength:.4,accent:'#f0805c'}),
 'Negative':()=>P('paperteal',{rows:84,chars:'0123456789',contrast:1.15,accent:'#e2694a',tip:'#e2694a'}),
 'Numbers only':()=>P('forest',{rows:72,tiles:false,chars:'0123456789',numByLight:1,numStrength:1.4,contrast:1.5,brightness:.16,numSize:1,textureStrength:.2,accent:'#ff9468'}),
 'Dots':()=>P('aubergine2',{rows:64,radius:1,gap:.14,numbers:false,ground:'#33253e',accent:'#ffb070'}),
 'Coral room':()=>P('softcobalt',{rows:54,background:false,ground:'#e58a6c',chars:'0123456789',numSize:.72,accent:'#e9573a',contrast:1.2}),
 'Four tones':()=>P('carminejade',{rows:46,steps:4,chars:'0123456789',numSize:.74,contrast:1.2,accent:'#ffe0a8'}),
 'Fine print':()=>P('cobaltice',{rows:148,accent:'#f0805c'})};
const store={get(){try{return JSON.parse(localStorage.getItem('robot-panel'))}catch{return null}},set(v){try{localStorage.setItem('robot-panel',JSON.stringify(v))}catch{}}};
const fromLink=()=>{try{const h=location.hash.slice(1);return h?JSON.parse(decodeURIComponent(escape(atob(h.replace(/-/g,'+').replace(/_/g,'/'))))):null}catch{return null}};
let s=clean(fromLink()||store.get());
/* ---------- picture ---------- */
const T=new Tiles($('#tiles'));let c=176,r=99,busy=false,need=true;const derived={};
const layout=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const a=MOVE.aspect=w/h,dpr=Math.min(devicePixelRatio||1,2),k=Math.min(1,2560/(w*dpr),1600/(h*dpr));const W=Math.round(w*dpr*k),H=Math.round(h*dpr*k);if(T.cv.width!==W||T.cv.height!==H){T.cv.width=W;T.cv.height=H}
 r=Math.round(s.rows);c=Math.max(4,Math.ceil(r*a));const raw=!s.filter||s.strength<1,mul=Math.max(4,Math.ceil(540/r)),q=raw?Math.min(1,1920/W):0;
 /* the tiles are square, so the last column may run a little past the edge; the source is stretched to match */
 B.LENS.zoom=s.zoom;const sw=raw?Math.round(W*q):Math.round(r*mul*a),sh=raw?Math.round(H*q):r*mul;const key=[sw,sh,c,r].join();if(key!==layout.key){B.size(sw,sh,c,r);layout.key=key}B.lens(a);derived.fit=c/(r*a);
 T.cv.hidden=!s.filter;T.cv.style.opacity=s.strength;B.renderer.domElement.hidden=!raw};
const derive=()=>{derived.o={...s,plain:!s.background,charList:[...(s.numbers&&s.chars.trim()?s.chars:' ')],numStrength:s.numbers?s.numStrength:0,accentRgb:hex(s.accent),boneRgb:hex(s.bone||s.accent),tipRgb:hex(s.tip),groundRgb:hex(s.ground),steps:Math.round(s.steps),merge:Math.round(s.merge),dpr:Math.min(devicePixelRatio||1,2)}};
let fails=0;
function render(){const raw=!s.filter||s.strength<1,src=s.filter&&!busy;if(!raw&&!src)return;B.frame({raw,source:src,hide:!s.background,ground:hex(s.ground)});
 if(src){busy=true;const C=c,R=r,J=B.joints(),buf=new Uint8Array(C*R*4);B.renderer.readRenderTargetPixelsAsync(B.R().dn,0,0,C,R,buf).then(()=>{busy=false;if(s.filter&&C===c&&R===r)T.draw(buf,C,R,J,derived.o)}).catch(e=>{busy=false;if(!fails++)console.error(e)})}
 if(rec)compose(rec.cv)}
const compose=cv=>{const x=cv.getContext('2d');x.globalAlpha=1;x.clearRect(0,0,cv.width,cv.height);if(!s.filter||s.strength<1)x.drawImage(B.renderer.domElement,0,0,cv.width,cv.height);if(s.filter){x.globalAlpha=s.strength;x.drawImage(T.cv,0,0,cv.width,cv.height);x.globalAlpha=1}};
/* ---------- panel ---------- */
const fmt={pc:v=>Math.round(v*100)+'%',n:v=>String(Math.round(v)),x:v=>v.toFixed(1)+'x',sg:v=>(v>0?'+':'')+Math.round(v*100)};
const SETS=[['01','0 1'],['0123456789','0–9'],['.·:/+=×*','Signs'],['—\\|/','Lines'],['·+−','Plus']];
const UI=[
 ['Pixels',[['range','rows','Size',1,v=>Math.round(v)+' rows',{rev:1}],['range','merge','Mixed sizes',1,v=>['Off','Up to 2x','Up to 4x','Up to 8x'][Math.round(v)]],['range','mergeEase','How readily they merge',.005,v=>Math.round(v*500)+'%',{when:s=>s.merge>0}],['range','radius','Roundness',.02,fmt.pc,{when:s=>s.tiles}],['range','gap','Gap',.01,fmt.pc,{when:s=>s.tiles}],['toggle','tiles','Coloured tiles']]],
 ['Colour',[['palettes'],['colours'],['toggle','invert','Swap light and dark'],['range','original','Original colour',.01,fmt.pc],['range','brightness','Brightness',.01,fmt.sg],['range','contrast','Contrast',.05,fmt.pc],['range','steps','Flat tones',1,v=>v<2?'Off':Math.round(v)]]],
 ['Numbers',[['toggle','numbers','Show'],['chars'],['range','numSize','Size',.01,fmt.pc,{when:s=>s.numbers}],['range','numStrength','Strength',.02,fmt.pc,{when:s=>s.numbers}],['range','numByLight','Grow with the light',.02,fmt.pc,{when:s=>s.numbers}]]],
 ['Tracking',[['toggle','joints','Joints'],['toggle','tips','Fingertips'],['colour','accent','Joint colour'],['colour','tip','Fingertip colour'],['colour','bone','Bone colour'],['range','markSize','Dot size',.05,fmt.pc],['range','bones','Bones',.01,fmt.pc]]],
 ['Surface',[['select','texture','Texture',[['stone','Stone'],['paper','Paper'],['linen','Linen'],['film','Film'],['salt','Salt'],['graphite','Graphite'],['chalk','Chalk'],['silk','Silk'],['weave','Weave']]],['range','textureStrength','Strength',.01,fmt.pc]]],
 ['Scene',[['toggle','background','Workshop'],['colour','ground','Ground colour'],['toggle','follow','Follow the cursor'],['range','zoom','Zoom',.02,fmt.x]]]];
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const n in a)n==='text'?e.textContent=a[n]:n in e&&n!=='list'?e[n]=a[n]:e.setAttribute(n,a[n]);e.append(...k);return e},sync=[];
function set(k,v){s[k]=v;if(k==='colours')s.palette='custom';apply()}
let saveT;function apply(){derive();layout();MOVE.follow=s.follow;for(const f of sync)f();need=true;clearTimeout(saveT);saveT=setTimeout(()=>{store.set(s);if(location.hash)history.replaceState(null,'',location.pathname+location.search)},300)}
const use=o=>{s=clean(o);apply()};
function row(d){const[t,k,label,a,f,x={}]=d;let e;
 if(t==='range'){const id='i-'+k,[lo,hi]=LIM[k],i=el('input',{type:'range',id,min:x.rev?-hi:lo,max:x.rev?-lo:hi,step:a}),o=el('output',{htmlFor:id});e=el('div',{className:'row'},el('label',{htmlFor:id,text:label}),o,i);i.oninput=()=>set(k,x.rev?-i.value:+i.value);i.ondblclick=()=>set(k,DEF[k]);sync.push(()=>{const v=x.rev?-s[k]:s[k];i.value=v;i.style.setProperty('--p',(v-i.min)/(i.max-i.min)*100+'%');o.textContent=f(s[k]);if(x.when)e.hidden=!x.when(s)})}
 if(t==='toggle'){const b=el('button',{className:'sw',type:'button',role:'switch','aria-label':label});e=el('div',{className:'row line'},el('span',{text:label}),b);e.onclick=()=>set(k,!s[k]);sync.push(()=>b.setAttribute('aria-checked',s[k]))}
 if(t==='colour'){const id='i-'+k,i=el('input',{type:'color',id});e=el('div',{className:'row line'},el('label',{htmlFor:id,text:label}),i);i.oninput=()=>set(k,i.value);sync.push(()=>i.value=s[k]||s.accent)}
 if(t==='select'){const id='i-'+k,i=el('select',{id},...a.map(([v,n])=>el('option',{value:v,text:n})));e=el('div',{className:'row line'},el('label',{htmlFor:id,text:label}),i);i.onchange=()=>set(k,i.value);sync.push(()=>i.value=s[k])}
 if(t==='palettes'){e=el('div',{className:'pals',role:'group','aria-label':'Palettes'});for(const p in TITLE){const b=el('button',{type:'button',title:TITLE[p],'aria-label':TITLE[p]},...PAL[p].map(c=>{const i=el('i');i.style.background=c;return i}));b.onclick=()=>{const same=s.ground===s.colours[0];s.palette=p;s.colours=PAL[p].slice();if(same||s.background)s.ground=PAL[p][0];apply()};sync.push(()=>b.setAttribute('aria-pressed',s.palette===p));e.append(b)}}
 if(t==='colours'){e=el('div',{className:'row cols'},el('span',{text:'Dark to light'}));for(let n=0;n<5;n++){const i=el('input',{type:'color','aria-label':'Colour '+(n+1)+' of 5'});i.oninput=()=>{const c=s.colours.slice();c[n]=i.value;set('colours',c)};sync.push(()=>i.value=s.colours[n]);e.append(i)}}
 if(t==='chars'){const i=el('input',{type:'text',id:'i-chars',maxLength:40,spellcheck:false,autocomplete:'off'}),g=el('div',{className:'opts'},...SETS.map(([v,n])=>{const b=el('button',{type:'button',text:n});b.onclick=()=>set('chars',v);sync.push(()=>b.setAttribute('aria-pressed',s.chars===v));return b}));e=el('div',{className:'row'},g,el('label',{htmlFor:'i-chars',text:'Or type your own, dark to light'}),i);i.oninput=()=>set('chars',i.value);sync.push(()=>{if(document.activeElement!==i)i.value=s.chars;e.hidden=!s.numbers})}
 return e}
{const box=$('#presets');for(const n in PRESETS){const b=el('button',{type:'button',text:n});b.onclick=()=>use(PRESETS[n]());box.append(b)}
 const top=$('#main');top.append(row(['toggle','filter','Filter']),row(['range','strength','Filter strength',.01,fmt.pc,{when:s=>s.filter}]));
 for(const[name,rows]of UI){const d=el('details',{open:name==='Pixels'||name==='Colour'},el('summary',{text:name}),...rows.map(row));$('#groups').append(d)}}
/* ---------- actions ---------- */
const pick=a=>a[Math.random()*a.length|0],rnd=(a,b)=>a+Math.random()*(b-a);
$('#shuffle').onclick=()=>{const p=pick(Object.keys(TITLE)),only=Math.random()<.14,o=P(p,{rows:Math.round(pick([rnd(20,40),rnd(45,90),rnd(90,150)])),merge:Math.random()<.35?pick([1,2,3]):0,mergeEase:rnd(.03,.08),radius:Math.random()<.3?pick([.35,1]):0,gap:Math.random()<.35?rnd(.04,.2):0,chars:pick(SETS)[0],numSize:rnd(.6,.95),tiles:!only,numbers:only||Math.random()<.85,numByLight:only?1:Math.random()<.2?1:0,contrast:rnd(.9,1.45),steps:Math.random()<.18?pick([3,4,5]):0,accent:pick(['#ee8a68','#e9573a','#ffb070','#f6a98a','#ffd08e']),texture:pick(['stone','paper','linen','film','salt','graphite','weave']),textureStrength:rnd(.2,.6),background:Math.random()<.8});if(!o.background)o.ground=pick(['#e58a6c','#dcae5c','#7f9fc4','#e9b9ad','#a9bf9d','#4f7f86',PAL[p][0]]);o.follow=s.follow;o.zoom=s.zoom;use(o)};
const say=(b,t)=>{const o=b.dataset.t||(b.dataset.t=b.textContent);b.textContent=t;clearTimeout(b.tm);b.tm=setTimeout(()=>b.textContent=o,1500)};
$('#link').onclick=async e=>{const d={};for(const k in DEF)if(JSON.stringify(s[k])!==JSON.stringify(DEF[k]))d[k]=s[k];const u=location.origin+location.pathname+'#'+btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');try{await navigator.clipboard.writeText(u);say(e.target,'Copied')}catch{location.hash=u.split('#')[1];say(e.target,'In address bar')}};
const save=(b,name)=>{const a=el('a',{href:URL.createObjectURL(b),download:name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
$('#png').onclick=()=>{const cv=surf(T.cv.width,T.cv.height);if(!s.filter||s.strength<1)B.frame({raw:true,source:false,hide:!s.background,ground:hex(s.ground)});compose(cv);cv.toBlob(b=>save(b,'robot.png'))};
let rec=null;const rb=$('#video');if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)rb.hidden=true;
rb.onclick=()=>{if(rec){rec.m.stop();return}const cv=surf(T.cv.width&~1,T.cv.height&~1);compose(cv);const type=['video/mp4;codecs=avc1.640033','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),m=new MediaRecorder(cv.captureStream(60),{mimeType:type,videoBitsPerSecond:32e6}),l=[];m.ondataavailable=e=>e.data.size&&l.push(e.data);m.onstop=()=>{rec=null;rb.textContent='Record';rb.setAttribute('aria-pressed',false);save(new Blob(l,{type}),'robot.'+(type.includes('mp4')?'mp4':'webm'))};rec={m,cv};m.start(500);rb.textContent='Stop';rb.setAttribute('aria-pressed',true)};
const showPanel=v=>{document.body.classList.toggle('bare',!v);$('#open').hidden=v};
$('#hide').onclick=()=>{showPanel(false);$('#open').focus({preventScroll:true})};$('#open').onclick=()=>showPanel(true);
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input[type=text],select'))return;if(e.code==='KeyF')set('filter',!s.filter);if(e.code==='KeyH')showPanel(document.body.classList.contains('bare'));if(e.code==='KeyR')$('#shuffle').click()});
addEventListener('hashchange',()=>{const h=fromLink();if(h)use(h)});
/* he ignores the cursor while you are using the controls, so the picture holds still to judge */
MOVE.ignore=e=>!stage.contains(e.target)||e.target.closest('#open');
/* ---------- loop ---------- */
let last=0;function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000||.016);last=n;if(document.hidden||PANEL.paused)return;MOVE.step(dt);render()}
window.PANEL={get s(){return s},use,set,PRESETS,T,step:MOVE.step,render,get size(){return[c,r]}};
B.ready.then(()=>{stage.prepend(B.renderer.domElement);B.cam.position.set(MOVE.cy(),0,B.D0);B.cam.updateMatrixWorld();apply();for(let i=0;i<260;i++)MOVE.step(1/60);new ResizeObserver(layout).observe(stage);$('#load').remove();requestAnimationFrame(frame)}).catch(e=>{console.error(e);$('#load').textContent='The robot could not load. Reload to try again, in an up-to-date Chrome, Edge or Safari.'});
}
