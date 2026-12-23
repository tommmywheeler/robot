'use strict';
{
const $=q=>document.querySelector(q),el=(t,a={},...k)=>{const e=document.createElement(t);for(const n in a)n==='text'?e.textContent=a[n]:n in e?e[n]=a[n]:e.setAttribute(n,a[n]);e.append(...k);return e};
const V=window.V||'',calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const s={shape:'numbers',part:'auto',loud:false,size:'m',marks:true},t={across:24,by:'one',loud:true,shape:'round'};
/* ---------- pictures ---------- */
const views=[],imgs={},load=n=>imgs[n]||(imgs[n]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=`styles/media/${PICS[n].f}.webp${V}`}));
const seen=new IntersectionObserver(l=>{for(const e of l){const v=e.target.view;v.on=e.isIntersecting;if(v.video){if(v.on&&!calm)v.video.play().catch(()=>{});else v.video.pause()}if(v.on)go(v)}},{rootMargin:'200px'});
function add(cv,o){const v={cv,pix:new Pix(cv),dirty:true,raw:false,...o};cv.view=v;cv.setAttribute('role','img');cv.onclick=()=>{v.raw=!v.raw;v.dirty=true;go(v)};views.push(v);seen.observe(cv);return v}
const SIZE={s:1.6,m:1,l:.55,mix:1.7};
function settings(v){const o=v.opt?v.opt():{},mixed=o.mixed??(v.free?s.size==='mix':false),a=o.across??v.across*(v.free?SIZE[s.size]:1);return{shape:s.shape,part:v.free&&s.part!=='auto'?s.part:v.part,loud:v.free?s.loud:false,mixed,crop:v.crop,gamma:v.gamma,...o,across:Math.max(8,Math.min(a,v.video?v.cv.clientWidth/4.5:a)),points:s.marks&&v.points?v.points():null}}
function paint(v,src,w,h,moving){if(v.raw){const c=v.cv,x=v.pix.x,k=Math.min(devicePixelRatio||1,2),W=c.width=Math.round(c.clientWidth*k),H=c.height=Math.round(c.clientHeight*k),[cx,cy,z]=v.crop||[.5,.5,1],vw=Math.min(w,h*W/H)/z,vh=vw*H/W;x.drawImage(src,clamp(cx*w-vw/2,0,w-vw),clamp(cy*h-vh/2,0,h-vh),vw,vh,0,0,W,H);return}v.pix.draw(src,w,h,{...settings(v),moving})}
function go(v){if(!v.on)return;if(v.video){if(v.video.readyState>1)paint(v,v.video,v.video.videoWidth,v.video.videoHeight,true);return}if(!v.dirty)return;v.dirty=false;const ok=i=>paint(v,i,i.naturalWidth||i.width,i.naturalHeight||i.height);v.img?ok(v.img):load(v.pic).then(ok).catch(()=>{v.cv.setAttribute('aria-label','Picture could not load')})}
let queued=0;const all=()=>{if(queued)return;queued=requestAnimationFrame(()=>{queued=0;for(const v of views){v.dirty=true;go(v)}})};
const still=(n,o)=>{const cv=el('canvas');cv.setAttribute('aria-label',PICS[n].alt);add(cv,{pic:n,crop:PICS[n].crop,points:()=>PICS[n].p,...o});return cv};
/* ---------- video ---------- */
const windPoints=f=>{const o=[],i=Math.max(0,Math.min(191,Math.round(f*WIND.fps)));for(const m of WIND.t){for(let k=0;k<3;k++){const a=(m.a[i]+k*120)*Math.PI/180;o.push([m.x+Math.cos(a)*m.l*.97*9/16,m.y+Math.sin(a)*m.l*.97,.25+m.l*1.5,1])}o.push([m.x,m.y,.45+m.l*3.6])}return o};
const VID={wind:{across:150,gamma:2,part:'brand',label:'Wind turbines turning at dusk'},brain:{across:70,part:'research',label:'A brain scan'},dish:{across:70,part:'brand',label:'A radio dish turning in its dome'},space:{across:70,part:'public',label:'The space station above the Earth'}};
for(const cv of document.querySelectorAll('[data-v]')){const n=cv.dataset.v,video=el('video',{muted:true,loop:true,playsInline:true,preload:'auto',src:`styles/media/${n}.mp4${V}`});cv.setAttribute('aria-label',VID[n].label);let at=0;const v=add(cv,{video,free:true,...VID[n],points:n==='wind'?()=>windPoints(at):null});
 const tick=(_,m)=>{at=m?m.mediaTime:video.currentTime;go(v);next()},next=()=>video.requestVideoFrameCallback?video.requestVideoFrameCallback(tick):requestAnimationFrame(tick);next();video.addEventListener('loadeddata',()=>go(v))}
/* ---------- sections ---------- */
for(const[n,p]of STILLS)$('#s-stills').append(el('figure',{},still(n,{part:p,free:true,across:64}),el('figcaption',{text:PICS[n].alt})));
const tp=(f='Agents')=>t.by==='one'?'research':FIELD[f];
const topt=f=>()=>({shape:t.shape,edge:.4,part:tp(f),loud:t.loud,across:t.across===0?44:t.across,mixed:t.across===0});
for(const[a,n]of[[12,'12 across'],[18,'18 across'],[24,'24 across'],[0,'Mixed sizes']])$('#s-steps').append(el('figure',{},still('head',{crop:[.4,.42,1.15],opt:()=>({shape:t.shape,edge:.4,part:tp('Multimodal'),loud:t.loud,across:a||44,mixed:!a})}),el('figcaption',{text:n})));
for(const[n,f,p,c,g]of PAPERS)$('#s-papers').append(el('figure',{className:'paper'},still(p,{crop:c,gamma:g,opt:topt(f)}),el('figcaption',{},el('b',{text:n}),f)));
for(const[n,f,p,c,g]of PAPERS.slice(0,5)){$('#s-list').append(el('li',{},still(p,{crop:c,gamma:g,opt:()=>({...topt(f)(),across:t.across===0?24:t.across})}),el('span',{text:n}),el('small',{text:f})))}
for(const[p,n,use,crop]of SYSTEM){const P=PARTS[p],sw=a=>el('div',{},...a.map(c=>{const i=el('i');i.style.background=c;return i}));$('#s-system').append(el('div',{className:'part'},el('div',{className:'pair'},still(n,{part:p,crop,opt:()=>({across:34})}),still(n,{part:p,crop,opt:()=>({across:34,loud:true})})),el('div',{className:'sw'},sw([...P.quiet,P.pop[0]]),sw([...P.loud,P.pop[1]])),el('h3',{text:P.name}),el('p',{text:use})))}
for(const[id,l]of[['#s-good',['engine','bones','head']],['#s-bad',['nyc','teleop','event']]])for(const n of l)$(id).append(el('figure',{},still(n,{part:'brand',free:true,opt:()=>({across:34,mixed:false})}),el('figcaption',{text:PICS[n].alt})));
/* ---------- your own photo ---------- */
const box=$('#s-try');let mine=null;const TRY=[['Hero',90,false],['Card',44,false],['Research thumbnail',24,true]].map(([n,a,l])=>{const cv=el('canvas');cv.setAttribute('aria-label','Your photo as a '+n.toLowerCase());box.append(el('figure',{},cv,el('figcaption',{text:n})));return add(cv,{part:'research',free:true,img:null,opt:()=>({across:a,mixed:false,...(l?{loud:true,shape:t.shape,edge:.4}:{})})})});
function take(f){if(!f||!f.type.startsWith('image/'))return;const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{if(mine)URL.revokeObjectURL(mine);mine=u;box.hidden=false;for(const v of TRY){v.img=i;v.raw=false;v.dirty=true;v.on=true;go(v)}$('#drop span').textContent='Choose or drop another photo'};i.onerror=()=>{URL.revokeObjectURL(u);$('#drop span').textContent='That file couldn’t be opened. Try a PNG or JPG.'};i.src=u}
const drop=$('#drop');drop.querySelector('input').onchange=e=>{take(e.target.files[0]);e.target.value=''};for(const n of['dragenter','dragover'])drop.addEventListener(n,e=>{e.preventDefault();drop.classList.add('on')});for(const n of['dragleave','drop'])drop.addEventListener(n,e=>{e.preventDefault();drop.classList.remove('on')});drop.addEventListener('drop',e=>take(e.dataTransfer.files[0]));
/* ---------- prompts ---------- */
for(const[n,f,,p]of PROMPTS){const b=el('button',{type:'button',text:'Copy prompt'});b.onclick=async()=>{const full=p+LOOK;try{await navigator.clipboard.writeText(full);b.textContent='Copied'}catch{b.parentNode.querySelector('p').textContent=full;b.textContent='Select and copy'}setTimeout(()=>{b.textContent='Copy prompt'},1800)};$('#s-prompts').append(el('li',{},el('div',{},el('b',{text:n}),el('small',{text:f})),el('p',{text:p}),b))}
/* ---------- controls ---------- */
const sync=[],up=()=>{sync.forEach(f=>f());all()};
const pick=(k,label,list,o=s)=>{const e=el('select',{'aria-label':label},...list.map(([v,n])=>el('option',{value:v,text:n})));e.onchange=()=>{o[k]=e.value;up()};sync.push(()=>{e.value=o[k]});return el('label',{},el('span',{text:label}),e)};
const seg=(o,k,list,label)=>{const g=el('div',{role:'group','aria-label':label});for(const[v,n]of list){const b=el('button',{type:'button',text:n});b.onclick=()=>{o[k]=v;up()};sync.push(()=>b.setAttribute('aria-pressed',o[k]===v));g.append(b,' ')}return g};
const mk=el('button',{type:'button',text:'Highlights'});mk.onclick=()=>{s.marks=!s.marks;up()};sync.push(()=>mk.setAttribute('aria-pressed',s.marks));
$('#bar').append(pick('shape','Shape',Object.entries(SHAPES)),pick('part','Colour',[['auto','By brand part'],...Object.entries(PARTS).filter(p=>p[0]!=='sand').map(([k,p])=>[k,p.name])]),pick('size','Dots',[['s','Small'],['m','Medium'],['l','Large'],['mix','Mixed sizes']]),seg(s,'loud',[[false,'Quiet'],[true,'Loud']],'Volume'),mk);
$('#t-opts').append(pick('shape','Shape',Object.entries(SHAPES),t),seg(t,'across',[[12,'12 across'],[18,'18'],[24,'24'],[0,'Mixed']],'Dots across'),seg(t,'by',[['one','One research colour'],['field','A colour per field']],'Colour'),seg(t,'loud',[[true,'Loud'],[false,'Quiet']],'Volume'));
new ResizeObserver(all).observe(document.body);up();window.STY={s,t,up,views};
}
