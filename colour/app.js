'use strict';
{
const $=q=>document.querySelector(q),wall=$('#wall'),view=$('#view'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const n in a)n==='text'?e.textContent=a[n]:n in e?e[n]=a[n]:e.setAttribute(n,a[n]);e.append(...k);return e};
const KEY=window.KEPT||'robot-colour-kept';let kept=new Set();try{kept=new Set(JSON.parse(localStorage.getItem(KEY))||[])}catch{}
const keep=n=>{kept.has(n)?kept.delete(n):kept.add(n);try{localStorage.setItem(KEY,JSON.stringify([...kept]))}catch{}marks()};
/* ---------- the wall ---------- */
const TILES=[],seen=new Set(),io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?seen.add(e.target.tile):seen.delete(e.target.tile)),{rootMargin:'80px'});
for(const[k,name,why]of GROUPS){const grid=el('div',{className:'grid'}),sec=el('section',{},el('h2',{text:name}),el('p',{text:why}),grid);sec.dataset.k=k;wall.append(sec);
 for(const L of C50.filter(L=>L.k===k)){const cv=el('canvas',{width:16,height:9}),open=el('button',{type:'button',className:'pic','aria-label':'Open '+L.n},cv),kb=el('button',{type:'button',className:'keep'}),fig=el('figure',{},open,el('figcaption',{},el('b',{text:L.no}),el('span',{text:L.n}),kb)),T={L,get K(){return this._k||(this._k=Colour.make(L))},src0:L.src,cv,x:cv.getContext('2d'),fig,kb};cv.style.background=L.g[0];cv.tile=T;open.onclick=()=>show(TILES.indexOf(T));kb.onclick=()=>keep(L.no);grid.append(fig);io.observe(cv);TILES.push(T)}}
/* ---------- filters ---------- */
let filter='all';const chips=[['all','All '+C50.length],...GROUPS.map(g=>[g[0],g[1]]),['kept','Kept']].map(([k,n])=>{const b=el('button',{type:'button',text:n});b.onclick=()=>{filter=k;marks();scrollTo(0,0);wall.scrollTop=0};$('#filters').append(b);return[k,b]});
/* the same looks on another subject */
if(window.SUBJECTS){const S=window.SUBJECTS.map(([src,n],j)=>{const b=el('button',{type:'button',text:n,className:'subject'});b.setAttribute('aria-pressed',!j);b.onclick=()=>{TILES.forEach(T=>T.L.src=src===null?T.src0:src);S.forEach(o=>o.setAttribute('aria-pressed',o===b))};$('#filters').append(b);return b})}
const shown=T=>filter==='all'||(filter==='kept'?kept.has(T.L.no):T.L.k===filter);
function marks(){for(const[k,b]of chips){b.setAttribute('aria-pressed',k===filter);if(k==='kept')b.textContent='Kept'+(kept.size?' '+kept.size:'')}for(const T of TILES){const on=kept.has(T.L.no);T.kb.textContent=on?'Kept':'Keep';T.kb.setAttribute('aria-pressed',on);T.fig.hidden=!shown(T)}wall.querySelectorAll('section').forEach(s=>s.hidden=![...s.querySelectorAll('figure')].some(f=>!f.hidden));$('#none').hidden=TILES.some(shown);if(at>=0){const on=kept.has(TILES[at].L.no);$('#vkeep').textContent=on?'Kept':'Keep';$('#vkeep').setAttribute('aria-pressed',on)}}
/* ---------- one, large ---------- */
let at=-1,big=null,opt={};const vx=$('#big').getContext('2d');
const LABELS=[null,'#d6ff3a','#1ff0ff','#ff3520','#ff7a1a','#ffe14a','#ff2f9e','#5ff5b8','#4b22f0','#ffffff','#0d0628'];
const lab=LABELS.map(c=>{const b=el('button',{type:'button','aria-label':c?'Labels '+c:'Original label colour',title:c?'':'Original'});c?b.style.background=c:b.className='orig';b.onclick=()=>{opt.hl=c;paintView()};$('#labels').append(b);return[c,b]});
function paintView(){const L=TILES[at].L;big=Colour.make(L,opt);$('#vname').textContent=L.no+' '+L.n;$('#vwhy').textContent=L.why;const cols=[...new Set([...big.p[0].g,...big.p[0].s,big.fg,big.hl].map(Colour.HX))];$('#pal').replaceChildren(...cols.map(c=>{const b=el('button',{type:'button',title:'Copy '+c,'aria-label':'Copy '+c});b.style.background=c;b.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(c).then(()=>{$('#copied').textContent='Copied '+c;clearTimeout(paintView.t);paintView.t=setTimeout(()=>$('#copied').textContent='',1600)}).catch(()=>{$('#copied').textContent=c})};return b}));lab.forEach(([c,b])=>{if(!c)b.style.background=L.hl;b.setAttribute('aria-pressed',(opt.hl||null)===c)});$('#hue').value=opt.hue||0;$('#hue').style.setProperty('--p',((+$('#hue').value+180)/360*100)+'%');marks()}
function show(i){if(at<0)back=document.activeElement;at=(i+TILES.length)%TILES.length;opt={};view.hidden=false;document.body.classList.add('open');paintView()}let back=null;
const step=d=>{let i=at;do i=(i+d+TILES.length)%TILES.length;while(!shown(TILES[i])&&i!==at);show(i)},shut=()=>{view.hidden=true;at=-1;document.body.classList.remove('open');back&&back.focus()};
$('#hue').oninput=e=>{opt.hue=+e.target.value;paintView()};$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);$('#shut').onclick=shut;$('#vkeep').onclick=()=>keep(TILES[at].L.no);
addEventListener('keydown',e=>{if(at<0)return;if(e.key==='Escape')shut();else if(e.target.type!=='range'&&e.key==='ArrowRight')step(1);else if(e.target.type!=='range'&&e.key==='ArrowLeft')step(-1)});
$('#png').onclick=()=>{const c=surf(1920,1080);Colour.draw(c.getContext('2d'),1920,1080,big,t,performance.now());c.toBlob(b=>{const a=el('a',{href:URL.createObjectURL(b),download:'s02-'+TILES[at].L.no.toLowerCase()+'-'+TILES[at].L.n.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.png'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)})};
/* ---------- loop: every picture shows the same moment, so they compare fairly ---------- */
let t=calm?4.2:1.2,last=0,turn=0;const fit=(cv,max)=>{const w=cv.clientWidth,k=Math.min(2,devicePixelRatio||1),W=Math.min(max,Math.round(Math.max(w*k,window.CRISP||0))),H=Math.round(W*9/16);if(w&&(cv.width!==W||cv.height!==H)){cv.width=W;cv.height=H}return w>0};
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000||0);last=n;if(document.hidden)return;if(!calm)t+=dt;Colour.steer(t,calm||COLOUR.hold);
 if(at>=0){fit($('#big'),1920)&&Colour.draw(vx,$('#big').width,$('#big').height,big,t,n);return}
 const L=TILES.filter(T=>seen.has(T)&&!T.fig.hidden),t0=performance.now();for(let i=0;i<L.length&&(i<1||performance.now()-t0<14);i++){const T=L[turn++%L.length];if(fit(T.cv,960))T.ok=Colour.draw(T.x,T.cv.width,T.cv.height,T.K,t,n)}}
if(window.NOLABEL)$('#labels').parentElement.hidden=true;if(window.Full===undefined&&typeof Full!=='undefined')Full.still=calm;
window.COLOUR={TILES,show,shut,hold:false,get t(){return t},set t(v){t=v}};
Promise.all([document.fonts.load('20px Agrandir'),document.fonts.load('700 20px NeueBit')]).finally(()=>{marks();requestAnimationFrame(frame)});
}
