'use strict';
/* the Logo tab uses the same gallery as Brand visuals, with one pair of colours and timings across all of them */
window.SHARED='robot-logo-2';
const PAIRS={Ultra:['#4b22f0','#ffffff'],Lilac:['#c8b4ff','#22077e'],White:['#ffffff','#4b22f0'],Ink:['#0d0630','#ffffff'],Sky:['#8fe0ff','#22077e'],Black:['#000000','#ffffff']};
VISUALS.splice(0,Infinity,...LOGO.SET.map((a,i)=>({id:'L'+String(i+1).padStart(2,'0'),name:a.name,note:a.note,w:1920,h:1080,logo:a.id,plain:true,pairs:PAIRS,parts:[],text:'SCALE',one:true,textHint:'Logo',opts:{look:'Ultra',rows:48,bg:'#4b22f0',fg:'#ffffff',speed:1,hold:1.2},
 get secs(){return LOGO.time(a.id,BRAND.LIST[0].o)},draw(v,t){v.fill(v.col('bg'));LOGO.play(v.x,a.id,t,{K:v.cell,C:v.W/v.cell,R:v.H/v.cell,fg:hex(v.col('fg')),bg:hex(v.col('bg')),text:v.o.text,speed:v.o.speed,hold:v.o.hold})}})));
