const a=require('node:assert/strict'),g=require('./engine.js');
let s=g.fresh();a.equal(g.zoneName(10,25),'莓果谷');a.equal(g.zoneName(40,10),'铃铛海岸');
a.equal(g.tile(43,8),'coast');a.equal(g.tile(13,27),'orchard');a.equal(g.walkable(s,20,10),false);
s.x=8;s.y=10;const count=s.bag.berry;a.equal(g.move(s,1,0),'loot');a.equal(s.bag.berry,count+2);g.move(s,-1,0);g.move(s,1,0);a.equal(s.bag.berry,count+2);
s.team[0].hp=11;a.equal(g.useItem(s,'berry').ok,true);a.equal(s.team[0].hp,29);
a.equal(g.fusion(s,0,0).ok,false);a.equal(g.fusion(s,0,1).ok,false);
s.team.push({id:1,lv:2,hp:21,xp:0});const f=g.fusion(s,0,1,()=>.99);a.equal(f.id,8);a.equal(s.team.length,3);a.equal(s.team[0].id,0);a.equal(g.fusionInfo(s,1,0).chance,1);
const saved=g.safe(JSON.stringify(s));a.equal(saved.team.length,3);a.equal(saved.team[2].id,8);a.equal(saved.looted['9,10'],true);
s.b={e:{id:3,hp:25,lv:1}};s.bag.honey=1;s.treats=3;a.equal(g.combat(s,'honey',()=>0).end,'caught');a.equal(s.treats,3);a.equal(s.bag.honey,0);
const old=g.safe('{"x":7,"y":9,"team":[{"id":0,"lv":4,"hp":30,"xp":2}],"lead":0,"treats":2}');a.equal(old.team[0].lv,4);a.equal(old.bag.spark,1);
console.log('PASS: map zones, pickups, healing, premium capture, hereditary recipes, original pets, save migration');

const p=g.fresh();p.team.push({id:1,lv:2,hp:21,xp:0});a.equal(g.fusionInfo(p,0,1).chance,.25);p.pity=3;a.equal(g.fusionInfo(p,0,1).chance,1);a.equal(g.fusion(p,0,1,()=>.99).id,15);a.equal(p.pity,0);a.equal(g.safe(JSON.stringify(p)).team[2].id,15);
