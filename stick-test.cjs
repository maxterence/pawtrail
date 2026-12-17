const a=require('node:assert/strict'),g=require('./engine.js');
a.deepEqual(g.stickVector(3,3),{x:0,y:0,dir:null});
for(const [x,y,d] of [[80,12,'right'],[-80,12,'left'],[5,-80,'up'],[0,90,'down']]){const v=g.stickVector(x,y);a.equal(v.dir,d);a.ok(Math.hypot(v.x,v.y)<=27.001);}
const portrait=g.viewport(390,844),wide=g.viewport(844,390);a.ok(portrait.h>portrait.w);a.ok(wide.w>wide.h);a.ok(portrait.h<=544&&wide.w<=832);console.log('PASS: joystick zones, normalized travel and screen aspect');
a.equal(g.stickVector(9,5).dir,null);
a.equal(g.stickVector(29,-26,'up').dir,'up');
a.equal(g.stickVector(29,9,'up').dir,'right');
a.ok(g.joyStepMs(.2,'up')>g.joyStepMs(1,'up'));
a.ok(g.joyStepMs(1,'up')>g.joyStepMs(1,'right'));
a.ok(g.joyStepMs(1,'right')>=235);
