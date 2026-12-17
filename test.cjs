const a=require('node:assert/strict'),g=require('./engine.js');
let s=g.fresh();a.equal(g.move(s,0,-1),'walk'); a.equal(g.walkable(s,5,5),false);
a.equal(g.walkable(s,20,10),false);s.x=10;s.y=11; const rng=()=>0;
a.equal(g.move(s,0,1,rng),'walk');a.equal(g.move(s,1,0,rng),'battle');a.equal(s.b.e.id,1);
a.ok(g.combat(s,'attack',rng).note);a.ok(g.combat(s,'attack',rng).note);a.equal(g.netChance(s.b.e),1);
let r=g.combat(s,'catch',rng);a.equal(r.end,'caught');a.equal(r.added,true);a.equal(s.treats,7);a.equal(s.team[0].lv,2);a.equal(s.team[1].hp,g.hpMax(s.team[1]));
g.train(s.team[0],18);a.equal(s.team[0].lv,3);a.equal(g.walkable(s,20,10),true);
s.x=21;s.y=10; a.equal(g.walkable(s,21,9),false);g.rest(s);a.equal(s.treats,8);
const f=g.safe(JSON.stringify(s));a.equal(f.team.length,2);a.equal(f.x,21);a.equal(g.safe('garbage').team.length,1);
s.b={e:{id:5,lv:3,hp:25}};s.team[0].hp=1;s.team[1].hp=0; a.equal(g.combat(s,'attack').end,'rest');a.equal(s.x,7);a.equal(s.team[0].hp,g.hpMax(s.team[0]));console.log('PASS: movement, collision, grass encounters, capture, XP, bridge, reload, knockout recovery')
