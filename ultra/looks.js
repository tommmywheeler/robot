'use strict';
/* The Ultra family: purples and light blues only, on solid squares. room: the ground, bot: the subject from dark to light, btn: the button and what it turns into, hl: the highlight each one opens with */
const ULTRA={
 Ultra:{ink:'#22077e',ink2:'#1b0a6b',room:['#c8b4ff','#b79dff','#d9ccff'],bot:['#5a26f2','#8658ff','#f4eeff'],btn:['#1ff0ff','#4b22f0'],hl:'#ff3d2e'},
 'Ultra sky':{ink:'#2b3fc4',ink2:'#1b0a6b',room:['#b5e3ff','#9bd6ff','#cdedff'],bot:['#4b22f0','#8a67ff','#f6f2ff'],btn:['#4b22f0','#1ff0ff'],hl:'#ff3d2e'},
 Electric:{ink:'#0a56c8',ink2:'#b9a8ff',room:['#4fe3ff','#2fd6fb','#83edff'],bot:['#4b22f0','#7f5cff','#f3f0ff'],btn:['#2a0fae','#ffffff'],hl:'#ff2f9e'},
 Lilac:{ink:'#4a35b8',ink2:'#bdefff',room:['#d3c4ff','#c4b1ff','#e2d8ff'],bot:['#0a6cf5','#3fcbff','#f0fcff'],btn:['#0a6cf5','#1ff0ff'],hl:'#ff3d2e'},
 'Blue hour':{ink:'#1c2fd0',ink2:'#8ea2ff',room:['#4a63ff','#3a50f2','#6379ff'],bot:['#170a66','#79dcff','#f3fbff'],btn:['#1ff0ff','#170a66'],hl:'#ffe14a'},
 Midnight:{ink:'#3a1fc0',ink2:'#5a43e0',room:['#1c0f6b','#170b5a','#26177f'],bot:['#5a2cf5','#74dbff','#f2fcff'],btn:['#1ff0ff','#ffffff'],hl:'#d6ff3a'},
 Violet:{ink:'#4520d8',ink2:'#a78dff',room:['#6a3dfa','#5a2cf0','#7c54ff'],bot:['#1b0a6b','#6fd6ff','#f4fdff'],btn:['#1ff0ff','#1b0a6b'],hl:'#d6ff3a'},
 Periwinkle:{ink:'#3a2bd0',ink2:'#c5ccff',room:['#a3b3ff','#8fa1fb','#b9c6ff'],bot:['#3310c9','#5f8bff','#eef9ff'],btn:['#3310c9','#7ff5ff'],hl:'#ff3d2e'},
 Ice:{ink:'#6b8bf0',ink2:'#c5b8ff',room:['#e4f5ff','#d3edff','#f2fbff'],bot:['#3a1ee0','#7f7bff','#a9e0ff'],btn:['#3a1ee0','#1ff0ff'],hl:'#ff2f9e'},
 Aqua:{ink:'#1f77c9',ink2:'#a9b9ff',room:['#a6f2f2','#8be8ec','#c0f8f6'],bot:['#1a2fe0','#8a6bff','#f7f4ff'],btn:['#5a26f2','#ffffff'],hl:'#ff3d2e'},
 Haze:{ink:'#5a6bd8',ink2:'#dfe4ff',room:['#c3d4ff','#cfc3ff','#b5e6ff','#dcd0ff'],bot:['#4b22f0','#8f7bff','#ffffff'],btn:['#4b22f0','#1ff0ff'],hl:'#ff2f9e',busy:true},
 Deep:{ink:'#0a0530',ink2:'#6a55ff',room:['#0b0530','#110942','#1a0f5c'],bot:['#2b16b0','#6a3dfa','#c8b4ff'],btn:['#1ff0ff','#ffffff'],hl:'#1ff0ff'}};
for(const n in ULTRA){const L=ULTRA[n];Object.assign(L,{kind:'ultra',on:true,ground:L.room[0],icon:.72,gamma:.8,set:'dot'});LOOKS[n]=L;BUTTON[n]=L.btn}
const HIGHLIGHTS=['#ff3d2e','#ff7a1a','#ffe14a','#d6ff3a','#1fe08a','#1ff0ff','#ff2f9e','#d13bff','#ffffff','#0d0630'];
/* where each picture comes from. inv: the subject is darker than what is behind it */
const CLIPS={robot:{name:'Robot, live',live:true},landing:{name:'Landing page film',v:'landing',fps:24000/1001,cuts:[0,48,96]},brain:{name:'Brain scan',v:'brain',fps:24000/1001},hands:{name:'Hands at work',v:'hands',fps:24000/1001},dish:{name:'Radio dish',v:'dish',fps:24000/1001},wind:{name:'Wind turbines',v:'../../styles/media/wind',fps:24,inv:true},bag:{name:'Robot tying a bag',v:'bag',fps:25},space:{name:'Space station',v:'space',fps:15}};
/* every combination on the wall: film, palette, rows of pixels, icon, then anything else */
const w=(src,look,rows,set,o={})=>({src,look,rows,set,...o});
const WALL=[
 w('robot','Ultra',44,'dot'),w('landing','Ultra',54,'dot'),w('robot','Midnight',72,'thin'),w('brain','Violet',60,'dot'),
 w('wind','Ultra sky',48,'thin'),w('robot','Electric',28,'dot'),w('dish','Blue hour',60,'dots'),w('hands','Lilac',72,'dot',{big:3}),
 w('robot','Lilac',60,'dot',{big:4}),w('space','Midnight',54,'thin'),w('brain','Ultra sky',26,'dots'),w('bag','Ultra',60,'dot',{fine:.5}),
 w('robot','Deep',72,'dot',{fade:.55}),w('landing','Midnight',72,'dot',{big:3}),w('wind','Violet',72,'dot',{big:4}),w('robot','Haze',54,'thin'),
 w('dish','Aqua',30,'dot'),w('robot','Ice',36,'dots'),w('brain','Deep',84,'thin',{fade:.4}),w('hands','Periwinkle',40,'dot'),
 w('bag','Blue hour',34,'thin'),w('robot','Violet',54,'dot',{big:2,fine:.5}),w('space','Lilac',72,'dots',{big:3}),w('landing','Electric',30,'dot')];
const THUMBS=['nautilus','octopus','eye','jelly','gears','bonsai','dna','wafer','moon','carabiner','dome','hand','craft','station','pollen','xray'];
