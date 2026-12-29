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

/* the squares-with-a-small-mark family. ink2 is the mark's colour on the darker tiles; go: what the Sign up button turns when pressed */
Object.assign(LOOKS,{
 Lagoon:{kind:'duo2',ground:'#7fe0dc',ink:'#0a5fb0',ink2:'#9fd0ff',bot:['#0b3fd6','#4a90ff','#f2fbff'],room:['#7fe0dc','#66d3d0','#a2ebe6'],set:'thin'},
 Lemonade:{kind:'duo2',ground:'#ffdf48',ink:'#d9431f',ink2:'#ffd9a0',bot:['#ff4a3a','#ff9fb4','#fffbe6'],room:['#ffdf48','#ffd21f','#ffea85'],set:'thin'},
 Grape:{kind:'duo2',ground:'#8f5cff',ink:'#d1156f',ink2:'#c9aeff',bot:['#ff2f8f','#ffa3cd','#fff0e4'],room:['#8f5cff','#7f49f5','#a47aff'],set:'dot'},
 Matcha:{kind:'duo2',ground:'#c5df7f',ink:'#5a3fc0',ink2:'#d3c4ff',bot:['#6a3fd6','#b59aff','#f8f3ff'],room:['#c5df7f','#b5d267','#d5ea9e'],set:'thin'},
 Skyline:{kind:'duo2',ground:'#9cd0ff',ink:'#2a6fd0',ink2:'#ffd2a8',bot:['#ff5f1a','#ffb066','#fff6e6'],room:['#9cd0ff','#86c3fb','#b7ddff'],set:'dot'},
 Cherry:{kind:'duo2',ground:'#ff5a4f',ink:'#a30f33',ink2:'#ffa99a',bot:['#8a0f3a','#ffa3bd','#fff0ea'],room:['#ff5a4f','#f7483f','#ff7468'],set:'thin'},
 Spearmint:{kind:'duo2',ground:'#8fe3bf',ink:'#0a6b52',ink2:'#7fd6b0',bot:['#0a6b52','#ff9fcf','#ffeef7'],room:['#8fe3bf','#78d8af','#aaeccf'],set:'dot'},
 Peach:{kind:'duo2',ground:'#ffc3a3',ink:'#d9602f',ink2:'#ffd0b5',bot:['#0a7a80','#4cc0b8','#f3fff8'],room:['#ffc3a3','#ffb48f','#ffd3ba'],set:'thin'},
 Cobalt:{kind:'duo2',ground:'#2f55ff',ink:'#2039c9',ink2:'#8fa6ff',bot:['#ff3f8f','#ffb0d4','#ffffff'],room:['#2f55ff','#2347ee','#4a6cff'],set:'dot'},
 Fiesta:{kind:'vib2',ground:'#ff9ccb',ink:'#5a0f3a',ink2:'#ffe3c4',bot:['#3b1fa8','#e0311f','#0f8f6a','#ff7a1f','#3f9bff','#ffd02e','#fff3c4'],room:['#ff9ccb','#ff86be','#ffb6d8'],set:'thin'},
 Gala:{kind:'vib2',ground:'#c8b4ff',ink:'#2a1070',ink2:'#ffe9b0',bot:['#22077e','#ff3f6e','#12a67c','#ff8a3d','#ffcf2e','#ff9ed0','#fffbe0'],room:['#c8b4ff','#b79dff','#d9ccff'],set:'dot'},
 Tropic:{kind:'vib2',ground:'#6fe0d0',ink:'#0f3f5a',ink2:'#ffd9ec',bot:['#5a1a9a','#ff2f7a','#ff7a2b','#ffc928','#b5f04a','#ffe3ef'],room:['#6fe0d0','#55d3c2','#93ebdf'],set:'thin'},
 Fruit:{kind:'vib2',ground:'#ff6a4a',ink:'#7a0f2a',ink2:'#ffd0b8',bot:['#5a1040','#d9177a','#1f9a5f','#ffb51f','#ffe45a','#ffd8e6'],room:['#ff6a4a','#f85836','#ff8367'],set:'dot'},
 Pop:{kind:'vib2',ground:'#5f8cff',ink:'#14106a',ink2:'#c4d5ff',bot:['#14106a','#e0245a','#ff6a2b','#ffb8dc','#ffe14a','#ffffff'],room:['#5f8cff','#4c7bf7','#7da2ff'],set:'thin'},
 Garden:{kind:'vib2',ground:'#a8e27a',ink:'#0f4a34',ink2:'#ffe3f0',bot:['#0f5a44','#7a3fe0','#ff5a9a','#ff9a3d','#ffd8ec','#fffbe0'],room:['#a8e27a','#95d763','#bcec95'],set:'dot'},
 Confetti:{kind:'vib2',ground:'#ffe27a',ink:'#1a1440',ink2:'#8f86d9',bot:['#1a1440','#ffffff'],room:['#a8e6c8','#ffb3d9','#b8c8ff','#ffe27a','#ffc39a','#d9b8ff','#9fe0f0'],set:'thin',gamma:.62,busy:true},
 Quilt:{kind:'vib2',ground:'#ff9ccb',ink:'#7a0f4a',ink2:'#ffc4da',bot:['#3a0a6a','#fff6e6'],room:['#d91f4f','#ff9ccb','#ff6a3d','#ffd0e4','#ff4f93','#ffb27a'],set:'dot',gamma:.62,busy:true},
 Reef:{kind:'vib2',ground:'#7fe0dc',ink:'#0a2f7a',ink2:'#bfe6ff',bot:['#ff3f1f','#fff0d2'],room:['#0f6fb0','#7fe0dc','#2f55ff','#9cc4ff','#12a67c','#c8b4ff'],set:'thin',gamma:.62,busy:true}});
for(const n in LOOKS){const L=LOOKS[n];if(L.kind.endsWith('2')){L.on=true;L.icon=.72;L.gamma??=.8}}
/* the Sign up button in each look: its flat colour, then the colour its pixels turn on hover and press */
const BUTTON={Blueprint:['#1c46ea','#8fd8ff'],Signal:['#160403','#ffc9b5'],Acid:['#ffffff','#d5ff5c'],Bubblegum:['#ffe14a','#c50f3c'],Ultra:['#74dbff','#4b22f0'],Mint:['#ff4f9a','#ffe1f2'],
 Carnival:['#0b0b0c','#ffd02e'],Sorbet:['#6d1fb0','#8ff0d0'],Arcade:['#ffffff','#ff5fa8'],Bauhaus:['#e0301e','#f7bf1d'],Kaleido:['#ff3f2f','#ffd02e'],Parade:['#1330ff','#ffe14a'],
 Lagoon:['#ff5a3c','#ffe27a'],Lemonade:['#2f55ff','#bfe0ff'],Grape:['#2a0a8a','#ff9fcd'],Matcha:['#ff5a24','#ffd99a'],Skyline:['#1238c4','#9cf0ff'],Cherry:['#4a0826','#ffd24a'],Spearmint:['#ff3f8f','#ffe1f0'],Peach:['#ff4a2b','#ffe3a8'],Cobalt:['#ffc814','#fff3b8'],
 Fiesta:['#3b1fa8','#ffd02e'],Gala:['#ff3f6e','#ffe27a'],Tropic:['#5a1a9a','#b5f04a'],Fruit:['#5a1040','#ffe45a'],Pop:['#e0245a','#ffe14a'],Garden:['#7a3fe0','#ffd8ec'],Confetti:['#ff4a2b','#ffe27a'],Quilt:['#3a0a6a','#ffb27a'],Reef:['#ffc21a','#fff3b8']};
/* ten tones of a colour, worked out in OKLCH so they step evenly by eye. The first is the colour itself; most of the rest are as vivid as a screen allows */
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,unlin=v=>255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055);
const toLCH=c=>{const[r,g,b]=c.map(lin),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b),A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;return[.2104542553*l+.793617785*m-.0040720468*s,Math.hypot(A,B),Math.atan2(B,A)*180/Math.PI]};
const fromLCH=(L,C,H)=>{const a=C*Math.cos(H*Math.PI/180),b=C*Math.sin(H*Math.PI/180),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]};
const vivid=(L,H,k=1)=>{let lo=0,hi=.4;for(let i=0;i<22;i++){const c=(lo+hi)/2;fromLCH(L,c,H).every(v=>v>=-.0005&&v<=1.0005)?lo=c:hi=c}return fromLCH(L,lo*k,H).map(v=>Math.round(unlin(clamp(v,0,1))))};
/* picked by eye rather than worked out */
const PICKED={'#74dbff':['#74dbff','#4fe3ff','#1ff0ff','#00d5ff','#00b4ff','#2e9dff','#1c7dff','#8dfbff','#a9ecff','#d6f6ff']};
const tones=(c,other)=>{const p=PICKED['#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')];if(p)return p.map(hex);
 let[L,C,H]=toLCH(c);if(C<.05){/* black and white have no tone of their own, so theirs come from the second colour */[,,H]=toLCH(other);L=.72}L=clamp(L,.5,.86);
 /* yellow goes olive when it darkens, so its deeper tones lean to orange instead */
 const y=H>65&&H<125,d=y?[[-.03,-12],[-.07,-22],[-.12,-32],[-.18,-42]]:[[-.05,8],[-.06,22],[-.12,4],[-.2,10]];
 return[c,vivid(Math.min(.92,L+.035),y?H+7:H-8),vivid(Math.min(.93,L+.06),y?H+16:H-20),vivid(Math.min(.94,L+.1),y?H+28:H-34),vivid(.94,H,.85),...d.map(([a,h])=>vivid(L+a,H+h)),y?vivid(.88,H+45):vivid(Math.min(.9,L+.04),H+40)]};
const SETS={thin:'Plus',dot:'Dots',dots:'Dots by light',x:'X',weight:'X by light',mixed:'Mixed'};
/* turn a look and the panel's choices into what the engine draws */
function recipe(s){const L=LOOKS[s.look],pick=(a,n)=>n>=a.length?a:Array.from({length:n},(_,k)=>a[Math.round(k*(a.length-1)/Math.max(1,n-1))]),bot=pick(s.room==='full'&&L.botRoom||L.bot,s.bands),room=s.room==='flat'&&!L.busy?L.room.slice(0,1):L.room;
 const one=(set,k,n,isRoom)=>{if(set==='mixed'&&!isRoom&&L.botIcon)return s.on?L.botIcon:'x';if(set==='mixed')return isRoom&&!L.busy?(s.on?L.roomIcon||'target':'xs'):(s.on?MIX[k%MIX.length]:BOLD[k%BOLD.length]);if(set==='weight')return isRoom?['w1','w2','w3'][k%3]:['w1','w2','w3','w4'][Math.round(k/Math.max(1,n-1)*3)];if(set==='dots')return isRoom?['d2','d1','d3'][k%3]:['d4','d3','d2','d1'][Math.round(k/Math.max(1,n-1)*3)];if(set==='x')return s.on?'xs':'x';return set};
 /* the room's bands run main field, then quiet variation, lights last */
 const R=room;
 /* an X already reaches its corners, so it doesn't take the extra size the other shapes get */
 const tile=(c,n)=>({rgb:hex(c),ix:IX[n],s:!s.on&&s.set==='mixed'&&(n==='x'||n==='w2')?1/1.45:!s.on&&s.set==='mixed'&&n==='xs'?.5:1});
 return{gamma:L.gamma,on:s.on,ground:hex(L.ground),ink:hex(L.ink),ink2:hex(L.ink2||L.ink),inkA:.88,busy:!!L.busy,icon:s.on?s.icon*1.25:s.set==='x'||s.set==='weight'?s.icon:s.icon*1.45,bot:bot.map((c,k)=>tile(c,one(s.set,k,bot.length,false))),room:R.map((c,k)=>tile(c,one(s.set,k,R.length,true)))}}
