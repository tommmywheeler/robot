'use strict';
/* bot: his colours, dark to light. room: the workshop's, first one is the main field. */
const MIX=['dot','dash','pair','grid','moon','trefoil','bow','xs','target','bolt','five','plus','ring','star'];
/* heavier shapes for when icons stand in for the pixels, so the colour still fills the picture */
const BOLD=['x','diamond','dot','w2','bow','plus','trefoil','square'];
const LOOKS={
 Blueprint:{kind:'duo',on:false,ground:'#050505',ink:'#050505',bot:['#1c46ea','#bccde8'],botRoom:['#0b1f86','#1c46ea'],room:['#ffffff','#e1e9f6','#93aeea'],set:'x',icon:1,gamma:.62},
 Signal:{kind:'duo',on:false,ground:'#e4251b',ink:'#120302',bot:['#160403','#ffe9dc'],room:['#ff5a45','#ff8f7c','#c4170f'],set:'x',icon:1,gamma:.62},
 Acid:{kind:'duo',on:false,ground:'#0a0d06',ink:'#0a0d06',bot:['#3f6b12','#8fd41f','#d5ff5c'],room:['#1f2b12','#2c4016','#48691a'],set:'weight',icon:1,gamma:.8},
 Bubblegum:{kind:'duo',on:true,ground:'#ff9ccb',ink:'#c50f3c',bot:['#ff4a2b','#ff8a55','#ffe3ef'],room:['#ff9ccb','#ff86be','#ffb6d8'],set:'x',icon:.62,gamma:.8},
 Ultra:{kind:'duo',on:true,ground:'#c8b4ff',ink:'#22077e',bot:['#5a26f2','#8658ff','#f4eeff'],room:['#c8b4ff','#b79dff','#d9ccff'],set:'x',icon:.6,gamma:.8},
 Mint:{kind:'duo',on:false,ground:'#00594a',ink:'#00594a',bot:['#00312a','#ffd9f0'],room:['#1fb891','#5fd3b3','#0f8a6d'],set:'x',icon:1,gamma:.62},
 Carnival:{kind:'vib',on:true,ground:'#111',ink:'#0b0b0c',bot:['#4d3510','#a51c49','#3f58d6','#b558ff','#f0559b','#f4722b','#6fa8ff','#ffd02e'],room:['#86ec5f','#5fcf3f','#b0ff7a'],roomIcon:'target',set:'mixed',icon:.8,gamma:.85},
 Sorbet:{kind:'vib',on:true,ground:'#111',ink:'#2a0a3d',bot:['#6d1fb0','#c4229b','#ff3f6e','#ff8a3d','#28b8f0','#ffb3d1','#8ff0d0'],room:['#ffd338','#ffc51f','#ffe06a'],roomIcon:'xs',set:'mixed',icon:.72,gamma:.85},
 Arcade:{kind:'vib',on:false,ground:'#0c0818',ink:'#0c0818',bot:['#5b2bff','#c22bff','#ff2f8f','#ff6a2b','#ffc928','#8dff4a','#4affea'],room:['#2b2150','#3a2b6b','#533c94'],roomIcon:'xs',set:'x',icon:1,gamma:.85},
 Bauhaus:{kind:'vib',on:true,ground:'#111',ink:'#101010',bot:['#1c3fd0','#e0301e','#2f7de0','#f2801f','#f7bf1d','#fff6df'],room:['#ece3cf','#dfd4bb','#f5eddc'],roomIcon:'dot',set:'mixed',icon:.72,gamma:.85},
 Kaleido:{kind:'vib',on:true,ground:'#111',ink:'#0b0b0c',bot:['#0b0b0c','#ffffff'],room:['#3f58d6','#a51c49','#86ec5f','#b558ff','#f4722b','#6fa8ff','#f08bb4','#ffd02e'],set:'mixed',icon:.8,gamma:.62,busy:true,botIcon:'xs'},
 Parade:{kind:'vib',on:false,ground:'#0a0a0a',ink:'#0a0a0a',bot:['#1330ff','#ff2b4e','#ff9a1f','#ffe14a','#ffffff'],room:['#0a7a4b','#0f9a5f','#27c17f'],set:'x',icon:1,gamma:.8}};
const SETS={x:'X',weight:'X by light',plus:'Plus',dot:'Dots',mixed:'Mixed'};
/* turn a look and the panel's choices into what the engine draws */
function recipe(s){const L=LOOKS[s.look],pick=(a,n)=>n>=a.length?a:Array.from({length:n},(_,k)=>a[Math.round(k*(a.length-1)/Math.max(1,n-1))]),bot=pick(s.room==='full'&&L.botRoom||L.bot,s.bands),room=s.room==='flat'&&!L.busy?L.room.slice(0,1):L.room;
 const one=(set,k,n,isRoom)=>{if(set==='mixed'&&!isRoom&&L.botIcon)return s.on?L.botIcon:'x';if(set==='mixed')return isRoom&&!L.busy?(s.on?L.roomIcon||'target':'xs'):(s.on?MIX[k%MIX.length]:BOLD[k%BOLD.length]);if(set==='weight')return isRoom?['w1','w2','w3'][k%3]:['w1','w2','w3','w4'][Math.round(k/Math.max(1,n-1)*3)];if(set==='x')return s.on?'xs':'x';return set};
 /* the room's bands run main field, then quiet variation, lights last */
 const R=room;
 /* an X already reaches its corners, so it doesn't take the extra size the other shapes get */
 const tile=(c,n)=>({rgb:hex(c),ix:IX[n],s:!s.on&&s.set==='mixed'&&(n==='x'||n==='w2')?1/1.45:!s.on&&s.set==='mixed'&&n==='xs'?.5:1});
 return{gamma:L.gamma,on:s.on,ground:hex(L.ground),ink:hex(L.ink),inkA:.88,busy:!!L.busy,icon:s.on?s.icon*1.25:s.set==='x'||s.set==='weight'?s.icon:s.icon*1.45,bot:bot.map((c,k)=>tile(c,one(s.set,k,bot.length,false))),room:R.map((c,k)=>tile(c,one(s.set,k,R.length,true)))}}
