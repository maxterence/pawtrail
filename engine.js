'use strict';
const W=36,H=23, petData=[
 {name:'奶油柯基',kind:'狗',color:'#d88847',light:'#fff1c6',dark:'#743c36',hp:28,atk:7,zone:0},
 {name:'橘团',kind:'猫',color:'#ef9953',light:'#fff0b0',dark:'#a64937',hp:19,atk:5,zone:1},
 {name:'豆包',kind:'狗',color:'#bd824b',light:'#ffe2b0',dark:'#633932',hp:24,atk:5,zone:1},
 {name:'乌云',kind:'猫',color:'#596186',light:'#e4e4f9',dark:'#343653',hp:22,atk:6,zone:1},
 {name:'芝麻',kind:'狗',color:'#ded8ee',light:'#fff1e4',dark:'#4e496e',hp:28,atk:7,zone:2},
 {name:'月尾',kind:'猫',color:'#c491d8',light:'#ffe8ff',dark:'#66477d',hp:25,atk:8,zone:2}
];
const inside=(x,y,a,b,c,d)=>x>=a&&x<=c&&y>=b&&y<=d;
function tile(x,y){
 if(x<1||x>=W-1||y<1||y>=H-1)return 'tree';
 if(x>=20&&x<=22){return y===10||y===11?'bridge':'water'}
 if(inside(x,y,3,3,7,6)||inside(x,y,10,3,14,6))return 'house';
 if((x===17&&y>=3&&y<=5)||(x===26&&y>=3&&y<=5)||(x===32&&y>=16&&y<=19)||(x===8&&y>=17&&y<=19)||(y===2&&x%4===0))return 'tree';
 if(inside(x,y,3,8,15,11)||inside(x,y,15,10,19,11)||inside(x,y,23,10,26,11))return 'road';
 if(inside(x,y,10,12,18,19)&&!(x===14&&y===15))return 'grass';
 if(inside(x,y,24,4,33,9)||inside(x,y,25,12,32,19))return 'rare';
 return 'meadow';
}
const hpMax=p=>petData[p.id].hp+p.lv*5;
const highest=s=>Math.max(...s.team.map(p=>p.lv));
function fresh(){const p={id:0,lv:1,xp:0,hp:0};p.hp=hpMax(p);return{x:7,y:9,team:[p],lead:0,treats:8,steps:0,b:null}}
function safe(raw){try{const a=JSON.parse(raw); if(!a||!Array.isArray(a.team)||!a.team.length) return fresh();
 const t=a.team.filter((p,i,arr)=>p&&Number.isInteger(p.id)&&!!petData[p.id]&&Number.isInteger(p.lv)&&p.lv>=1&&p.lv<=30&&arr.findIndex(q=>q?.id===p.id)===i).map(p=>({id:p.id,lv:p.lv,xp:Number.isInteger(p.xp)&&p.xp>=0&&p.xp<p.lv*10?p.xp:0,hp:Number.isFinite(p.hp)?Math.max(0,Math.min(hpMax(p),Math.floor(p.hp))):hpMax(p)}));
 if(!t.length)return fresh();const s={...fresh(),team:t,lead:Number.isInteger(a.lead)&&t[a.lead]?a.lead:0,treats:Number.isInteger(a.treats)?Math.max(0,Math.min(8,a.treats)):8};
 if(Number.isInteger(a.x)&&Number.isInteger(a.y)&&walkable(s,a.x,a.y)){s.x=a.x;s.y=a.y}return s;
 }catch{return fresh()}}
const walkable=(s,x,y)=>!['water','tree','house'].includes(tile(x,y))&&(x<20||highest(s)>=3);
function move(s,dx,dy,r=Math.random){
 if(s.b||Math.abs(dx)+Math.abs(dy)!==1||![dx,dy].every(Number.isInteger))return '';
 const x=s.x+dx,y=s.y+dy;
 if(!walkable(s,x,y))return tile(x,y)==='bridge'?'locked':'';
 s.x=x;s.y=y;
 const t=tile(x,y);
 if(t!=='grass'&&t!=='rare'){s.steps=0;return 'walk'}
 s.steps++;if(s.steps>=2&&(r()<.29||s.steps>=5)){
 const pool=t==='rare'?[4,5]:[1,2,3];const id=pool[Math.min(pool.length-1,Math.floor(r()*pool.length))], lv=t==='rare'?3:1;const e={id,lv,hp:0};e.hp=hpMax(e);s.b={e};s.steps=0;return 'battle'}
 return 'walk';
}
function rest(s){s.team.forEach(p=>p.hp=hpMax(p));s.treats=8}
function train(p,x){if(p.lv>=30)return 0;p.xp+=x;let n=0;while(p.lv<30&&p.xp>=p.lv*10){p.xp-=p.lv*10;p.lv++;n++;p.hp=Math.min(hpMax(p),p.hp+7)}return n}
function netChance(e){const q=e.hp/hpMax(e);return q<=.28?1:q<=.52?.82:q<=.76?.48:.22}
function combat(s,action,r=Math.random){
 if(!s.b)return null;
 const p=s.team[s.lead], e=s.b.e;
 if(action==='escape'){s.b=null;return{end:'escape'}}
 if(action==='catch'){if(s.treats===0)return{note:'零食用光了。回营地可以补满。'};
 s.treats--;if(r()<netChance(e)){
 const added=!s.team.some(q=>q.id===e.id);if(added)s.team.push({...e,hp:hpMax(e),xp:0});
 const lv=train(p,14+e.lv*3);s.b=null;return{end:'caught',lv,added}}
 }else if(action==='attack'){e.hp=Math.max(0,e.hp-petData[p.id].atk-p.lv*2);if(!e.hp){const lv=train(p,12+e.lv*3);s.b=null;return{end:'win',lv}}}
 else return null;
 const hit=Math.max(2,petData[e.id].atk+e.lv-Math.floor(p.lv/2));p.hp=Math.max(0,p.hp-hit);
 if(!p.hp){const n=s.team.findIndex(q=>q.hp>0);if(n>=0){s.lead=n;return{note:'伙伴累了，'+petData[s.team[n].id].name+'接力！'}}
 else{s.b=null;s.x=7;s.y=9;rest(s);return{end:'rest'}}}
 return {note:action==='catch'?'它没收下零食。再削弱一点会更容易。':'命中！野生伙伴回击，造成 '+hit+' 点伤害。'};
}
function stickVector(x,y){
 const n=Math.hypot(x,y);
 if(n<9)return{x:0,y:0,dir:null};
 const scale=Math.min(1,27/n), dir=Math.abs(x)>=Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down');
 return{x:x*scale,y:y*scale,dir};
}
function viewport(w,h){
 w=Math.max(1,w);h=Math.max(1,h);
 const scale=Math.max(w/(W*16),h/(H*16),Math.min(w/197,h/148));
 return{w:Math.min(W*16,Math.max(1,Math.round(w/scale))),h:Math.min(H*16,Math.max(1,Math.round(h/scale)))}
}
if(typeof module!=='undefined')module.exports={petData,tile,hpMax,highest,fresh,safe,walkable,move,rest,train,netChance,combat,stickVector,viewport};

