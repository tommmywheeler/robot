'use strict';
/* the Logo tab uses the same gallery as Brand visuals, with one set of colours and timings across all ten */
window.SHARED='robot-logo';
VISUALS.splice(0,Infinity,...LOGO.SET.map((a,i)=>({id:'L'+String(i+1).padStart(2,'0'),name:a.name,note:a.note,w:1920,h:1080,logo:a.id,plain:true,ramp:'logo',parts:[],text:'SCALE',one:true,textHint:'Logo',opts:{look:'Ultra',rows:48,bg:'#4b22f0',fg:'#ffffff',h1:'#22077e',h2:'#8658ff',h3:'#c8b4ff',h4:'#8fe0ff',h5:'#1ff0ff',speed:1,hold:1.4},
 get secs(){return LOGO.time(a.id,BRAND.LIST[0].o)},draw(v,t){v.fill(v.col('bg'));LOGO.play(v.x,a.id,t,{K:v.cell,C:v.W/v.cell,R:v.H/v.cell,fg:hex(v.col('fg')),ramp:v.ramp,text:v.o.text,speed:v.o.speed,hold:v.o.hold})}})));
