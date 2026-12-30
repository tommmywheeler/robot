'use strict';
/* Simple ways for the logo to arrive and leave, in one colour and made only of its own pixels.
   LOGO.play(x, id, t, o) draws the moment t of a loop: in, hold, out, gap. o: K pixel size, C by R the grid, fg, bg, text, speed, hold */
const LOGO=(()=>{
const E=x=>{x=clamp(x);return x*x*(3-2*x)},O=x=>1-Math.pow(1-clamp(x),3),memo=new Map(),mk=surf(8,8),mx=mk.getContext('2d',{willReadFrequently:true});
/* the pixel font is 14 squares tall at 28px, so at that size one square is one pixel: read it straight off */
const word=text=>{text=text.trim()||'SCALE';if(memo.has(text))return memo.get(text);const L=[],cells=[];let X=0;[...text].forEach((ch,l)=>{mx.font='700 28px NeueBit';const a=Math.max(1,Math.round(mx.measureText(ch).width));mk.width=a+6;mk.height=40;mx.font='700 28px NeueBit';mx.fillStyle='#fff';mx.textBaseline='alphabetic';mx.fillText(ch,3,28);const d=mx.getImageData(0,0,mk.width,40).data,mine=[];for(let y=0;y<40;y++)for(let x=0;x<mk.width;x++)if(d[(y*mk.width+x)*4+3]>127)mine.push({x:X+x-3,y,l});cells.push(...mine);L.push(mine);X+=a+1});
 if(!cells.length)return{cells,L:[],w:1,h:1};const x0=Math.min(...cells.map(c=>c.x)),y0=Math.min(...cells.map(c=>c.y));cells.forEach((c,i)=>{c.x-=x0;c.y-=y0;c.i=i;c.r=hash(c.x,c.y,3)});const W=Math.max(...cells.map(c=>c.x))+1,H=Math.max(...cells.map(c=>c.y))+1;
 /* columns; and the order a pen would visit each letter in */
 const col={};cells.forEach(c=>(col[c.x]||(col[c.x]=[])).push(c));
 const letters=L.filter(q=>q.length).map(q=>{const at=new Map(q.map(c=>[c.x+','+c.y,c])),bx=[Math.min(...q.map(c=>c.x)),Math.min(...q.map(c=>c.y)),Math.max(...q.map(c=>c.x)),Math.max(...q.map(c=>c.y))],up=q.filter(c=>c.y<bx[1]+(bx[3]-bx[1])*.4),tip=/[A]/i.test(text[q[0].l])?q.reduce((a,b)=>b.y-b.x*.5>a.y-a.x*.5?b:a):/[SCGE]/i.test(text[q[0].l])?up.reduce((a,b)=>b.x+b.y*.3>a.x+a.y*.3?b:a):up.reduce((a,b)=>b.x+b.y<a.x+a.y?b:a),todo=[tip];tip.d=0;const seen=new Set([tip]);for(let i=0;i<todo.length;i++){const c=todo[i];for(const[a,b]of[[1,0],[0,1],[-1,0],[0,-1]]){const n=at.get(c.x+a+','+(c.y+b));if(n&&!seen.has(n)){seen.add(n);n.d=c.d+1;todo.push(n)}}}const far=todo[todo.length-1].d||1;q.forEach(c=>c.d=seen.has(c)?c.d/far:1);return{q,bx}});
 const out={cells,col,letters,w:W,h:H,on:new Set(cells.map(c=>c.x+','+c.y))};if(document.fonts.check('700 28px NeueBit'))memo.set(text,out);return out};
/* one idea each, in the logo's own colour, using only its own pixels. u runs 0 to 1 on the way in and 1 to 0 on the way out */
const ALL=[
{id:'pull',name:'Pull',note:'Lines run in from the edge and the letters are pulled out of them.',in:1,out:.7,
 draw(g,u){const a=O(u/.28),z=E((u-.2)/.62),b=E((u-.8)/.2),edge=g.C-g.ox,X=Math.min(g.w-1,Math.floor(z*g.w));for(const c of g.cells)if(c.x<X)g.put(c.x,c.y);let q=X;while(q>0&&!g.col[q])q--;const from=a<1?Math.round(mix(edge,X,a)):X,to=Math.round(mix(edge,g.w,b));for(const c of g.col[q]||[])to>from&&g.box(from,c.y,to-from,1)}},
{id:'stretch',name:'Stretch',note:'The top edge of the word is dragged down, and the letters settle out of the stripes.',in:.9,out:.6,
 draw(g,u){const a=O(u/.32),z=E((u-.26)/.74),Y=Math.min(g.h-1,Math.floor(z*g.h)),H=Math.round(g.h*a);for(const c of g.cells)if(c.y<Y)g.put(c.x,c.y);else if(c.y===Y&&H>Y)g.box(c.x,Y,1,H-Y)}},
{id:'pixel',name:'One pixel',note:'One pixel, then a line, then the word.',in:.95,out:.6,
 draw(g,u){const m=Math.floor(g.h/2),e=E((u-.12)/.38),w=Math.max(2,Math.round(g.w*e));if(u<.5){g.box(Math.round(g.w/2-w/2),m-1,w,2);return}const o=O((u-.5)/.5);for(const c of g.cells)g.put(c.x,m+(c.y-m)*o)}},
{id:'shutter',name:'Shutter',note:'A solid panel crosses the frame. The logo shows through it, then stays.',in:1.1,out:1,
 draw(g,u,out){const p=out?1-u:u,r=Math.round(E(p/.55)*g.C)-g.ox,l=Math.round(E((p-.45)/.55)*g.C)-g.ox;if(r>l)g.box(l,-g.oy,r-l,g.R);for(const c of g.cells)if(c.x>=l&&c.x<r)g.put(c.x,c.y,g.bg);else if(out?c.x>=r:c.x<l)g.put(c.x,c.y)}},
{id:'unpack',name:'Unpack',note:'All the letters start stacked in one spot and slide apart.',in:.95,out:.65,
 draw(g,u){const a=O(u/.2),e=E((u-.22)/.78);for(const{q,bx}of g.letters){const home=Math.round((g.w-(bx[2]-bx[0]+1))/2)-bx[0],dx=Math.round(home*(1-e));for(const c of q)if(Math.abs(c.y+.5-g.h/2)<=a*g.h/2)g.put(c.x+dx,c.y)}}},
{id:'halves',name:'Halves',note:'The top half slides in from the left, the bottom half from the right, and they click together.',in:.8,out:.6,
 draw(g,u){const d=Math.round((1-O(u))*(g.C+g.w)/2);for(const c of g.cells)g.put(c.x+(c.y<g.h/2?-d:d),c.y)}},
{id:'stack',name:'Stack',note:'The word is built one row at a time, from the bottom up.',in:1,out:.7,
 draw(g,u,out){for(const c of g.cells){const i=out?c.y:g.h-1-c.y,k=clamp((u-(out?g.h-1-i:i)/g.h*.62)/.38);if(k>0)g.put(c.x,mix(-g.oy-1,c.y,k*k))}}},
{id:'rise',name:'Rise',note:'The letters come up from behind a straight edge, one after another, and leave over the top.',in:.8,out:.6,
 draw(g,u,out){const n=g.letters.length;g.letters.forEach(({q},l)=>{const p=out?1-u:u,k=O((p-l/n*.4)/.6),d=Math.round((out?-k:1-k)*g.h);for(const c of q){const y=c.y+d;if(y>=0&&y<g.h)g.put(c.x,y)}})}},
{id:'carve',name:'Carve',note:'Each letter lands as a solid block, then the spare pixels are cut away.',in:1,out:.7,
 draw(g,u){const n=g.letters.length;g.letters.forEach(({bx},l)=>{const s=l/n*.3,a=O((u-s)/.25),b=E((u-s-.28)/.42),top=g.h-Math.round(a*g.h),cut=Math.round(b*g.h);for(let y=top;y<g.h;y++)for(let x=bx[0];x<=bx[2];x++)if(y>=cut||g.on.has(x+','+y))g.put(x,y)})}},
{id:'typed',name:'Typed',note:'A block cursor moves along and leaves a letter behind each time.',in:.95,out:.6,
 draw(g,u){const n=g.letters.length,i=Math.min(n,Math.floor(u/.78*(n+1)));g.letters.forEach(({q},l)=>{if(l<i)for(const c of q)g.put(c.x,c.y)});const last=g.letters[Math.min(i,n-1)].bx,x=i<n?last[0]:last[2]+3;if(u<.78||(u-.78)/.22%.67<.34)g.box(x,0,6,g.h)}},
{id:'drawn',name:'Drawn',note:'Every letter is drawn at once, in single strokes.',in:.9,out:.6,
 draw(g,u,out){const h=out?1-u:u;for(const c of g.cells)if(out?c.d>=E(h)*1.01:c.d<=E(h))g.put(c.x,c.y)}},
{id:'dissolve',name:'Dissolve',note:'The pixels switch on in any order until the word is whole.',in:.7,out:.5,
 draw(g,u){for(const c of g.cells)if(c.r<u*1.02)g.put(c.x,c.y)}}];
/* the chosen four. The others stay above: add an id here to bring one back. Numbers follow the full list */
ALL.forEach((a,i)=>a.no='L'+String(i+1).padStart(2,'0'));const SET=['pixel','rise','typed','dissolve'].map(id=>ALL.find(a=>a.id===id));
const css=c=>`rgb(${c.map(Math.round)})`;
function play(x,id,t,o){const w=word(o.text),A=SET.find(a=>a.id===id);if(!w.cells.length)return;let K=o.K,C=o.C,R=o.R;/* long words shrink to fit; short ones keep one logo pixel to one tile */if(w.w>C*.92){const s=C*.92/w.w;K*=s;C=Math.ceil(C/s);R=Math.ceil(R/s)}
 const ox=Math.round((C-w.w)/2),oy=Math.round((R-w.h)/2),sq=(a,b,c,d,col)=>{x.fillStyle=col;const X=Math.round(a*K),Y=Math.round(b*K);x.fillRect(X,Y,Math.round((a+c)*K)-X,Math.round((b+d)*K)-Y)},fg=css(o.fg),g={...w,C,R,ox,oy,fg,bg:css(o.bg||[23,18,58]),put:(a,b,c)=>sq(Math.round(a)+ox,Math.round(b)+oy,1,1,c||fg),box:(a,b,c,d)=>sq(a+ox,b+oy,c,d,fg)};
 const sp=o.speed||1,a=A?A.in/sp:0,h=o.hold,b=A?A.out/sp:0,T=a+h+b+.35;t=((t%T)+T)%T;x.save();if(!A||(t>=a&&t<a+h))for(const c of w.cells)g.put(c.x,c.y,fg);else if(t<a)A.draw(g,t/a,false);else if(t<a+h+b)A.draw(g,1-(t-a-h)/b,true);x.restore()}
return{SET,play,time:(id,o)=>{const A=SET.find(a=>a.id===id);return A?(A.in+A.out)/(o.speed||1)+o.hold+.35:4}}})();
