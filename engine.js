'use strict';
const W=52,H=34, petData=[
 {name:'奶油柯基',kind:'狗',color:'#d88847',light:'#fff1c6',dark:'#743c36',hp:28,atk:7,zone:0},
 {name:'橘团',kind:'猫',color:'#ef9953',light:'#fff0b0',dark:'#a64937',hp:19,atk:5,zone:1},
 {name:'豆包',kind:'狗',color:'#bd824b',light:'#ffe2b0',dark:'#633932',hp:24,atk:5,zone:1},
 {name:'乌云',kind:'猫',color:'#596186',light:'#e4e4f9',dark:'#343653',hp:22,atk:6,zone:1},
 {name:'芝麻',kind:'狗',color:'#ded8ee',light:'#fff1e4',dark:'#4e496e',hp:28,atk:7,zone:2},
 {name:'月尾',kind:'猫',color:'#c491d8',light:'#ffe8ff',dark:'#66477d',hp:25,atk:8,zone:2},
 {name:'莓莓',kind:'猫',color:'#ee8fae',light:'#fff0df',dark:'#8c4b6b',hp:23,atk:6,zone:3},
 {name:'海盐',kind:'狗',color:'#7ebfc7',light:'#effaf2',dark:'#43667f',hp:29,atk:7,zone:4},
 {name:'布丁尾',kind:'猫狗',color:'#efb68e',light:'#fff2d2',dark:'#955155',hp:30,atk:8,zone:5,art:'mix'},
 {name:'棉花云',kind:'猫狗',color:'#ced9f1',light:'#fff5ea',dark:'#5b678c',hp:29,atk:9,zone:5,art:'mix'},
 {name:'糯米卷',kind:'猫狗',color:'#dc9be1',light:'#fff5f0',dark:'#7d4c93',hp:32,atk:8,zone:5,art:'mix'},
 {name:'章鱼古神',kind:'奇灵',color:'#75c6a5',light:'#f0ffca',dark:'#3b5c63',hp:33,atk:11,zone:6,art:'octo'},
 {name:'迷你帝王',kind:'奇灵',color:'#dc7490',light:'#ffe092',dark:'#783657',hp:34,atk:10,zone:6,art:'king'},
 {name:'齐天小猴',kind:'奇灵',color:'#e69759',light:'#ffe3aa',dark:'#9c5544',hp:29,atk:12,zone:6,art:'monkey'},
 {name:'星光巨人',kind:'奇灵',color:'#ae92de',light:'#ecf6ff',dark:'#58517d',hp:30,atk:12,zone:6,art:'giant'},
 {name:'变形机甲',kind:'奇灵',color:'#72bcca',light:'#f9dc87',dark:'#345773',hp:36,atk:10,zone:6,art:'bot'}
];
const loot={
 '9,10':['berry',2],'12,13':['spark',1],'18,17':['honey',1],
 '5,24':['spark',2],'15,29':['berry',3],'27,7':['honey',2],
 '34,17':['spark',2],'38,11':['berry',2],'45,7':['honey',2],'46,26':['spark',3],
};
const items={berry:['莓果','恢复出战伙伴 18 点体力'],honey:['蜂蜜饼','本次收服额外增加 35 个百分点'],spark:['星尘','每次合成消耗 1 份，原伙伴保留']};
function zoneName(x,y){return x>=36?'铃铛海岸':x>=23?'雾铃林':y>=23?'莓果谷':y>=12?'青芽原野':'风铃镇'}
const inside=(x,y,a,b,c,d)=>x>=a&&x<=c&&y>=b&&y<=d;
function tile(x,y){
 if(x<1||x>=W-1||y<1||y>=H-1)return 'tree';
 if(x>=20&&x<=22){return y===10||y===11?'bridge':'water'}
 if(inside(x,y,3,3,7,6)||inside(x,y,10,3,14,6))return 'house';
 if(x>=36){
  if(y===2||y>=31||x>=49&&y<6)return 'water';
  if(y===10||y===11||x===38||x===47&&y>20)return 'sand';
  if((x===44&&y===15)||(x===40&&y===24))return 'tree';
  return 'coast';
 }
 if(y>=23&&x<=19){
  if((x===3||x===18)&&y%3===0)return 'tree';
  if(x===6||y===24||y===29)return 'road';
  return 'orchard';
 }
 if((x===17&&y>=3&&y<=5)||(x===26&&y>=3&&y<=5)||(x===32&&y>=16&&y<=19)||(x===8&&y>=17&&y<=19)||(y===2&&x%4===0))return 'tree';
 if(inside(x,y,3,8,15,11)||inside(x,y,15,10,19,11)||inside(x,y,23,10,26,11))return 'road';
 if(inside(x,y,10,12,18,19)&&!(x===14&&y===15))return 'grass';
 if(inside(x,y,24,4,33,9)||inside(x,y,25,12,32,19))return 'rare';
 return 'meadow';
}
const hpMax=p=>petData[p.id].hp+p.lv*5;
const highest=s=>Math.max(...s.team.map(p=>p.lv));
function fresh(){const p={id:0,lv:1,xp:0,hp:0};p.hp=hpMax(p);return{x:7,y:9,team:[p],lead:0,treats:8,steps:0,b:null,bag:{berry:1,honey:0,spark:1},looted:{},pity:0}}
function safe(raw){try{const a=JSON.parse(raw); if(!a||!Array.isArray(a.team)||!a.team.length) return fresh();
 const t=a.team.filter((p,i,arr)=>p&&Number.isInteger(p.id)&&!!petData[p.id]&&Number.isInteger(p.lv)&&p.lv>=1&&p.lv<=30&&arr.findIndex(q=>q?.id===p.id)===i).map(p=>({id:p.id,lv:p.lv,xp:Number.isInteger(p.xp)&&p.xp>=0&&p.xp<p.lv*10?p.xp:0,hp:Number.isFinite(p.hp)?Math.max(0,Math.min(hpMax(p),Math.floor(p.hp))):hpMax(p)}));
 if(!t.length)return fresh();const s={...fresh(),team:t,lead:Number.isInteger(a.lead)&&t[a.lead]?a.lead:0,treats:Number.isInteger(a.treats)?Math.max(0,Math.min(8,a.treats)):8};
 for(const k in items){const n=a?.bag?.[k];if(Number.isSafeInteger(n)&&n>=0)s.bag[k]=Math.min(n,999)}
 for(const k in loot)if(a?.looted?.[k]===true)s.looted[k]=true;
 if(Number.isInteger(a.pity))s.pity=Math.max(0,Math.min(3,a.pity));
 if(Number.isInteger(a.x)&&Number.isInteger(a.y)&&walkable(s,a.x,a.y)){s.x=a.x;s.y=a.y}return s;
 }catch{return fresh()}}
const walkable=(s,x,y)=>!['water','tree','house'].includes(tile(x,y))&&(x<20||highest(s)>=3);
function move(s,dx,dy,r=Math.random){
 if(s.b||Math.abs(dx)+Math.abs(dy)!==1||![dx,dy].every(Number.isInteger))return '';
 const x=s.x+dx,y=s.y+dy;
 if(!walkable(s,x,y))return tile(x,y)==='bridge'?'locked':'';
 s.x=x;s.y=y; const node=x+','+y; if(loot[node]&&!s.looted[node]){const [k,count]=loot[node];s.bag[k]=Math.min(999,s.bag[k]+count);s.looted[node]=true;return 'loot'}
 const t=tile(x,y);
 if(!['grass','rare','coast','orchard'].includes(t)){s.steps=0;return 'walk'}
 s.steps++;if(s.steps>=2&&(r()<.29||s.steps>=5)){
 const pool={rare:[4,5],coast:[5,7],orchard:[2,6],grass:[1,2,3]}[t];const id=pool[Math.min(pool.length-1,Math.floor(r()*pool.length))], lv=t==='coast'?4:t==='rare'?3:t==='orchard'?2:1;const e={id,lv,hp:0};e.hp=hpMax(e);s.b={e};s.steps=0;return 'battle'}
 return 'walk';
}
function rest(s){s.team.forEach(p=>p.hp=hpMax(p));s.treats=8}
function train(p,x){if(p.lv>=30)return 0;p.xp+=x;let n=0;while(p.lv<30&&p.xp>=p.lv*10){p.xp-=p.lv*10;p.lv++;n++;p.hp=Math.min(hpMax(p),p.hp+7)}return n}
function netChance(e){const q=e.hp/hpMax(e);return q<=.28?1:q<=.52?.82:q<=.76?.48:.22}
function useItem(s,k){
 if(k!=='berry')return{ok:false,note:'这件道具在捕捉或合成时使用。'};
 const p=s.team[s.lead];if(!s.bag.berry)return{ok:false,note:'没有莓果了。'};
 if(p.hp>=hpMax(p))return{ok:false,note:'伙伴的体力已经满了。'};
 s.bag.berry--;p.hp=Math.min(hpMax(p),p.hp+18);
 return{ok:true,note:petData[p.id].name+'吃了莓果，回复体力。'}
}
function catchChance(s,bonus=0){return s.b?Math.min(1,netChance(s.b.e)+bonus):0}
function fusionInfo(s,i,j){
 if(!Number.isInteger(i)||!Number.isInteger(j)||i===j||i<0||j<0||i>7||j>7||!s.team.some(p=>p.id===i)||!s.team.some(p=>p.id===j))return{ok:false,note:'请选择两只不同的原生猫狗。'};
 const kinds=[petData[i].kind,petData[j].kind], basic=kinds[0]!==kinds[1]?8:kinds[0]==='猫'?9:10;
 const owned=new Set(s.team.map(p=>p.id)), rare=[11,12,13,14,15].filter(k=>!owned.has(k)), fresh=!owned.has(basic);
 if(!fresh&&!rare.length)return{ok:false,note:'这组能合出的伙伴都已收集。'};
 const chance=rare.length?(!fresh||s.pity>=3?1:.25):0;
 return {ok:!!s.bag.spark&&!s.b,basic,rare,chance,note:s.b?'对战中不能合成。':s.bag.spark?'':'需要 1 份星尘。'};
}
function fusion(s,i,j,r=Math.random){
 const f=fusionInfo(s,i,j);if(!f.ok)return f;
 const rare=f.chance>0&&r()<f.chance,id=rare?f.rare[Math.min(f.rare.length-1,Math.floor(r()*f.rare.length))]:f.basic;
 if(!Number.isInteger(id)||s.team.some(p=>p.id===id))return{ok:false,note:'这个结果已收集。'};
 s.bag.spark--;const parents=[s.team.find(p=>p.id===i),s.team.find(p=>p.id===j)];
 const p={id,lv:Math.max(1,Math.round((parents[0].lv+parents[1].lv)/2)),xp:0,hp:0};p.hp=hpMax(p);s.team.push(p);s.pity=rare?0:Math.min(3,s.pity+1);
 return {ok:true,id,rare,lv:p.lv};
}
function combat(s,action,r=Math.random){
 if(!s.b)return null;
 const p=s.team[s.lead], e=s.b.e;
 if(action==='escape'){s.b=null;return{end:'escape'}}
 if(action==='catch'||action==='honey'){
 const honey=action==='honey';if(honey&&!s.bag.honey)return{note:'没有蜂蜜饼了。'};
 if(!honey&&!s.treats)return{note:'零食用光了。回营地可以补满。'};
 if(honey)s.bag.honey--;else s.treats--;
 if(r()<catchChance(s,honey?.35:0)){
 const added=!s.team.some(q=>q.id===e.id);if(added)s.team.push({...e,hp:hpMax(e),xp:0});
 s.bag.spark=Math.min(999,s.bag.spark+1);const lv=train(p,14+e.lv*3);s.b=null;return{end:'caught',lv,added}}
 }else if(action==='attack'){e.hp=Math.max(0,e.hp-petData[p.id].atk-p.lv*2);if(!e.hp){s.bag.spark=Math.min(999,s.bag.spark+1);const lv=train(p,12+e.lv*3);s.b=null;return{end:'win',lv}}}
 else return null;
 const hit=Math.max(2,petData[e.id].atk+e.lv-Math.floor(p.lv/2));p.hp=Math.max(0,p.hp-hit);
 if(!p.hp){const n=s.team.findIndex(q=>q.hp>0);if(n>=0){s.lead=n;return{note:'伙伴累了，'+petData[s.team[n].id].name+'接力！'}}
 else{s.b=null;s.x=7;s.y=9;rest(s);return{end:'rest'}}}
 return {note:(action==='catch'||action==='honey')?'它没收下零食。再削弱一点会更容易。':'命中！野生伙伴回击，造成 '+hit+' 点伤害。'};
}
function stickVector(x,y,last=null){
 const n=Math.hypot(x,y), active=last!==null;
 if(n<(active?9:12))return{x:0,y:0,dir:null};
 const scale=Math.min(1,27/n), ax=Math.abs(x),ay=Math.abs(y);
 let horizontal=ax>=ay*1.08;
 if(last==='left'||last==='right')horizontal=ay<ax*1.30;
 if(last==='up'||last==='down')horizontal=ax>ay*1.30;
 const dir=horizontal?(x<0?'left':'right'):(y<0?'up':'down');
 return{x:x*scale,y:y*scale,dir};
}
function joyStepMs(strength,dir){
 const q=Math.min(1,Math.max(0,strength));
 return Math.round(245+(1-q)*195+((dir==='up'||dir==='down')?35:0));
}
function viewport(w,h){
 w=Math.max(1,w);h=Math.max(1,h);
 const scale=Math.max(w/(W*16),h/(H*16),Math.min(w/197,h/148));
 return{w:Math.min(W*16,Math.max(1,Math.round(w/scale))),h:Math.min(H*16,Math.max(1,Math.round(h/scale)))}
}
if(typeof module!=='undefined')module.exports={petData,tile,hpMax,highest,fresh,safe,walkable,move,rest,train,netChance,combat,stickVector,joyStepMs,viewport,loot,items,zoneName,useItem,catchChance,fusionInfo,fusion};

