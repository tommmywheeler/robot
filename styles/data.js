'use strict';
/* Highlights are placed by hand on the thing a model would be looking at: [x, y, size]. */
const PICS={
 eeg:{f:'eeg',alt:'A patient in an electrode cap facing a scanner',p:[[.473,.267,1.1],[.5,.356,1.1],[.544,.31,1.1],[.44,.356,1.1],[.556,.39,1.1]]},
 xray:{f:'xray',alt:'X-ray of a broken collarbone',p:[[.444,.27,1.7],[.418,.385,1.7]],crop:[.5,.42,1.1]},
 solar:{f:'solar',alt:'A robot arm lifting a solar panel',p:[[.235,.633,1.2],[.432,.644,1.2],[.674,.622,1.2],[.55,.337,1.4],[.93,.39,1.4]]},
 nyc:{f:'nyc',alt:'A city street seen through a windscreen',p:[[.744,.604,2.2],[.525,.585,1.2],[.17,.578,1.2]]},
 teleop:{f:'teleop',alt:'A woman steering a robot arm by hand',p:[[.523,.7,1.8],[.79,.563,1.5]]},
 event:{f:'event',alt:'An audience in a dark theatre',p:[[.38,.519,1.2],[.657,.585,1.2],[.19,.49,1.2]]},
 craft:{f:'p-craft',alt:'A spacecraft with its solar array',p:[[.531,.519,1.4],[.92,.378,1.4],[.59,.148,1.2]]},
 brain:{f:'p-brain',alt:'A scan of a brain in profile',p:[[.54,.481,1.8],[.6875,.685,1.8]]},
 dish:{f:'p-dish',alt:'A satellite dish, half in shadow',p:[[.308,.385,2.2],[.467,.23,1.1],[.565,.711,1.1],[.2375,.7,1.1]]},
 engine:{f:'p-engine',alt:'A jet engine seen head-on',p:[[.496,.574,3]]},
 hand:{f:'p-hand',alt:'A robot hand reaching',p:[[.208,.304,1.4],[.354,.248,1.4],[.2875,.54,1.3],[.385,.507,1.3],[.667,.544,1.6],[.54,.748,1.5]]},
 head:{f:'p-head',alt:'A robot head, close up',p:[[.448,.348,1.7],[.25,.367,1.3]]},
 moon:{f:'p-moon',alt:'The moon at half phase',p:[[.325,.607,1.8],[.429,.42,1.2]]},
 pollen:{f:'p-pollen',alt:'A grain of pollen under a microscope',p:[[.4,.72,1.5],[.575,.46,1.5],[.64,.785,1.5],[.42,.5,1.3]]},
 blade:{f:'p-wind',alt:'A wind turbine hub, close up',p:[[.673,.4,2.6]]},
 bones:{f:'p-xray',alt:'X-ray of a hand',p:[[.39,.18,1.3],[.39,.31,1.3],[.42,.515,1.3],[.608,.496,1.8],[.546,.79,1.3]]}};
const STILLS=[['eeg','research'],['xray','research'],['craft','public'],['solar','physical'],['brain','research'],['dish','public'],['hand','physical'],['engine','enterprise'],['blade','enterprise']];
/* real papers from the Scale Labs page */
const PAPERS=[
 ['INTERACT-Med: Clinically Grounded and Controllable Patient Simulation for Medical Agent Evaluation','Agents','bones',[.3,.3,1.75],.8],
 ['Humanity’s Sixth Sense: Benchmarking Intuitive Visual Reasoning in Multimodal Models','Multimodal','head',[.4,.42,1.15],1],
 ['AI4Sci-Bench: End-To-End Science Tasks for AI Agents','Agents','pollen',[.5,.32,1.25],1.1],
 ['FEAL: The First Exam for Agentic Laboratories','Evaluation','dish',[.42,.5,1],1],
 ['BARC-Bench: Benign Asks, Risky Consequences','Safety','xray',[.4,.3,2.3],1.3],
 ['Post-Training Nemotron for Deep Research: Specialize, Rebalance, Refine, and Audit','Post-training','engine',[.36,.55,1.35],.75],
 ['Spine-Branch Coordination for Multi-agent Computer Use','Agents','hand',[.3,.42,1.35],1],
 ['READY or Not: Reliable Enterprise Agent Deployment','Enterprise','blade',[.66,.42,1.3],1]];
const FIELD={Evaluation:'brand',Agents:'research','Post-training':'data',Safety:'public',Multimodal:'physical',Enterprise:'enterprise',Reasoning:'sand'};
const SYSTEM=[['brand','dish','Homepage, events and anything about the whole company',[.42,.5,1]],['research','brain','Papers, leaderboards and Scale Labs',[.5,.45,1]],['data','moon','Data Engine and the products built on it',[.5,.5,1]],['enterprise','blade','Enterprise, insurance and healthcare stories',[.66,.45,1.1]],['public','craft','Government and national security',[.72,.5,1]],['physical','hand','Robotics and self-driving',[.42,.5,1]]];
const LOOK=' One real photograph, documentary or scientific, not a render or an illustration. Subject pale and evenly toned, background almost black and completely empty. One soft light from the upper left, with a clear shadow side. Subject fills about three quarters of the frame and is cropped by at least one edge. Black and white, natural lens softness, fine film grain, real surface wear. No text, no logos, no people, no glow, no blue tint. Landscape, 16:9.';
const PROMPTS=[
 ['Human eye','Multimodal','research','Extreme close-up of a human eye from the side, the clear dome of the cornea in profile, iris fibres visible, lashes out of focus.'],
 ['Climbing carabiner','Safety','public','A single worn aluminium climbing carabiner holding one taut rope, the rope leaving the top and bottom of the frame.'],
 ['Nautilus shell','Reasoning','sand','A nautilus shell cut in half to show the spiral of chambers, photographed straight on like a museum specimen.'],
 ['Octopus arm','Agents','research','One octopus arm curling through dark water, underside turned to the camera so the two rows of suckers read clearly.'],
 ['Bonsai','Post-training','data','A single pale bonsai trunk and its branches, almost no leaves, shaped by years of pruning, seen side-on.'],
 ['Micrometer','Evaluation','brand','A steel micrometer closing on a small ball bearing, seen side-on, engraved lines softly out of focus.'],
 ['Silicon wafer','Data','data','A round silicon wafer tilted towards the light so its grid of chips catches it in one bright band, cropped by the right edge.'],
 ['Ship’s bow','Enterprise','enterprise','The bow of a cargo ship head-on from water level, white hull, perfectly symmetrical, filling the frame against a night sky.'],
 ['Radar dome','Public sector','public','A white faceted radar dome on a bare ridge at night, lit from one side, its triangular panels clearly visible.'],
 ['Robot dog leg','Physical AI','physical','The front leg of a four-legged inspection robot in mid-step, pale casing, dark joints, cropped at the shoulder.']];
