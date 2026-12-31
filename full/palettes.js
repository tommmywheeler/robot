'use strict';
/* the palettes. g: ground, main field first. s: the rest, dark to light. fg: the headline. hl: labels. line: outlines */
const FPAL={
 Carnival:{g:['#86ec5f','#6fdc4c','#a5f783'],s:['#3b1f6e','#a51c49','#3f58d6','#b558ff','#f0559b','#f4722b','#ffd02e'],fg:'#10240a',hl:'#0b0b0c',line:'#10240a'},
 Gala:{g:['#c8b4ff','#b79dff','#d9ccff'],s:['#22077e','#5a26f2','#ff3f6e','#ff8a3d','#ffcf2e','#ffb7dc','#fffbe0'],fg:'#1b0a6b',line:'#22077e'},
 Fiesta:{g:['#ff9ccb','#ff87bf','#ffb5d8'],s:['#3b1fa8','#e0311f','#0f8f6a','#ff7a1f','#3f9bff','#ffd02e','#fff3c4'],fg:'#3a0a5a',line:'#3b1fa8'},
 Arcade:{g:['#160c33','#100827','#1f1246'],s:['#5b2bff','#c22bff','#ff2f8f','#ff6a2b','#ffc928','#8dff4a','#4affea'],fg:'#ffffff',hl:'#ffffff',line:'#160c33'},
 Tropic:{g:['#6fe0d0','#58d4c3','#8eeade'],s:['#5a1a9a','#d61a7a','#ff5a3a','#ff9a2b','#ffd23a','#c9f56a','#fff0f6'],fg:'#1d0b57',line:'#5a1a9a'},
 Sorbet:{g:['#ffd338','#ffc71f','#ffde62'],s:['#5a1a9e','#c4229b','#ff3f6e','#ff8a3d','#28b8f0','#ffb3d1','#e5fff6'],fg:'#2a0a3d',line:'#5a1a9e'},
 Jelly:{g:['#ff5fa8','#ff4b9a','#ff7db9'],s:['#2a0f7a','#5a2cf5','#00a4ff','#19d3a2','#c8f03a','#ffd93a','#fff7e0'],fg:'#1d0653',line:'#2a0f7a'},
 Circus:{g:['#ffcf1f','#ffc000','#ffdc55'],s:['#8a0f2a','#d3142e','#ff4b2b','#ff8fc0','#2447ff','#6fb8ff','#ffffff'],fg:'#3a0512',line:'#8a0f2a'},
 Riviera:{g:['#2fd6e8','#17c8dd','#5fe2f0'],s:['#1b1b8f','#7a2cf0','#ff3f8f','#ff8a2b','#ffe14a','#f4ffe0'],fg:'#0d0d52',line:'#1b1b8f'},
 Orchard:{g:['#ff8347','#ff7434','#ff9a66'],s:['#5a0f2e','#b3123f','#1f8f4f','#9bd63a','#ffd84a','#ffe9f0'],fg:'#3d0a1c',line:'#5a0f2e'},
 'Night market':{g:['#150f3d','#0e0a2c','#1f1752'],s:['#e0245a','#ff6a2b','#ffc21f','#29d39b','#3fa0ff','#c08bff','#ffffff'],fg:'#ffffff',hl:'#ffffff',line:'#150f3d'},
 Aurora:{g:['#071f33','#051728','#0c2c45'],s:['#0b6b6b','#12b58a','#7ff07a','#e8f36a','#ff8ad0','#b08cff','#f2f0ff'],fg:'#ffffff',hl:'#ffffff',line:'#071f33'},
 Playroom:{g:['#2447ff','#173aee','#3b5bff'],s:['#0b1160','#ff3f6e','#ff9a2b','#ffe14a','#7ff0c8','#ffffff'],fg:'#ffffff',hl:'#ffe14a',line:'#0b1160'},
 'Candy shop':{g:['#ffd3e6','#ffc2dc','#ffe3ef'],s:['#7a1fe0','#ff2f7a','#ff8a2b','#2bb8ff','#5fe0a0','#fffbe0'],fg:'#3b0a5a',line:'#7a1fe0'},
 Meadow:{g:['#bfe86a','#aedc52','#cdf080'],s:['#14532d','#e8371f','#ff8fc8','#3b5bff','#ffd12e','#fffdf0'],fg:'#0f3a1f',line:'#14532d'},
 Retro:{g:['#f4e6c8','#ead8b2','#fbf1dc'],s:['#23395b','#c8352b','#e8892b','#2f9c8f','#f2c14e','#fffaf0'],fg:'#1d2233',line:'#23395b'},
 'Ultra party':{g:['#4b22f0','#421ade','#5a35f7'],s:['#160653','#ff2f8f','#ff8a2b','#ffe14a','#1ff0ff','#d6ff3a','#ffffff'],fg:'#ffffff',hl:'#d6ff3a',line:'#160653'},
 Ruby:{g:['#8f0f3a','#7e0a31','#a31848'],s:['#3a0520','#ff3f5a','#ff8fb8','#ffb03a','#5fd0ff','#fff0e0'],fg:'#ffffff',hl:'#ffb03a',line:'#3a0520'},
 Reef:{g:['#054a52','#043e45','#085a63'],s:['#02262c','#ff5a3c','#ffb03a','#f3f06a','#3fe0c0','#ff9fd6','#ffffff'],fg:'#ffffff',hl:'#f3f06a',line:'#02262c'},
 Neon:{g:['#08080c','#0d0d14','#14141d'],s:['#2b2bff','#9a2bff','#ff2b9a','#ff4b2b','#ffb02b','#c8ff3a','#3affd0'],fg:'#ffffff',hl:'#ffffff',line:'#08080c'},
 Paper:{g:['#fbf7ee','#f3ecdc','#fffdf8'],s:['#1d1a4f','#e0245a','#2447ff','#0f9a6a','#ff8a2b','#ffd12e'],fg:'#1d1a4f',line:'#1d1a4f'}};
