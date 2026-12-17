const cv=document.querySelector('canvas'), c=cv.getContext('2d'), T=16;
let VW=352,VH=208;
const $=id=>document.getElementById(id);
const saveKey='pawtrail-v1';
let s=fresh(), msg='朝南走进草丛，寻找第一只野生伙伴。', face=1, frame=0, moveTime=0, currentX=s.x,currentY=s.y, walk=0, hitUntil=0, poseUntil=0, journal=false;
try{s=safe(localStorage.getItem(saveKey));currentX=s.x;currentY=s.y;}catch{}
function persist(){try{localStorage.setItem(saveKey,JSON.stringify({...s,b:null}));}catch{}}
const R=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
const txt=(str,x,y,size=9,color='#fff4cf')=>{c.font='bold '+size+'px system-ui,sans-serif';c.fillStyle=color;c.fillText(str,x,y)};
const clamp=(i,a,b)=>Math.max(a,Math.min(b,i));
const noise=(x,y)=>((Math.imul(x+53,1664525)^Math.imul(y+67,2246822519))>>>0)/4294967295;
function tree(x,y,v){R(x+3,y+12,12,4,'#427858');R(x+7,y+8,3,7,'#754c42');R(x+4,y,8,12,'#265647');R(x+1,y+4,14,7,'#265647');R(x+4,y+1,8,8,v?'#387e61':'#42876a');R(x+3,y+4,10,5,v?'#387e61':'#42876a');R(x+5,y+2,5,3,'#75ad71');R(x+10,y+6,2,2,'#abd68a')}
function paintTile(tx,ty,x,y){
 const t=tile(tx,ty), n=noise(tx,ty), east=tx>22;
 R(x,y,T,T,east?(n>.58?'#73908c':'#6b8986'):(n>.72?'#8cbb79':'#85b574'));
 if(t==='tree'){tree(x,y,n>.5);return}
 if(t==='water'){R(x,y,T,T,'#387c9c');R(x+2,y+2+(n*10|0),6,1,'#69aac0');R(x+9,y+11,4,1,'#54a0bd');if(tx===20||tx===22)R(x+(tx===20?0:14),y,2,16,'#a7d1bd');return}
 if(t==='bridge'){R(x,y,T,T,'#b9885d');for(let i=0;i<16;i+=4)R(x,y+i,16,1,'#765547');if(ty===10||ty===11){const a=y+(ty===10?1:13);R(x,a,16,3,'#f4d083');R(x,a+2,16,1,'#95674d')}if(tx===20&&highest(s)<3){R(x+1,y,4,16,'#674638');R(x,y+5,9,2,'#ffc97a')}return}
 if(t==='road'){R(x,y,T,T,'#cdb581');if(n>.26){R(x+9,y+4,3,2,'#bba16d');R(x+1,y+10,2,1,'#e0cb99')}return}
 if(t==='house'){
 const xx=tx<9?3:10, px=tx-xx,py=ty-3, roof=tx<9?'#a14f57':'#467891';
 R(x,y,T,T,py<=1?roof:'#fff0c9');
 if(py===0)R(x,y,16,3,tx<9?'#e28678':'#77a9ba');
 if(py<=1){R(x,y+7,16,2,tx<9?'#773a48':'#345469');R(x+(py?7:3),y,1,8,'#ffd3a761');}
 if(py===2){R(x,y,16,3,'#655253');if(px===1||px===3){R(x+4,y+6,9,8,'#644e59');R(x+5,y+7,7,5,'#9fd0d6')}}
 if(py===3){R(x,y+13,16,3,'#c1a076');if(px===2){R(x+2,y,12,16,'#674a47');R(x+10,y+9,2,2,'#fbc772')} }
 if(px===0)R(x,y,2,16,'#77545277'); if(px===4)R(x+14,y,2,16,'#77545277'); return;
 }
 if(t==='grass'||t==='rare'){
 R(x,y,T,T,t==='rare'?'#658c86':'#6b9e62');const dark=t==='rare'?'#3e6d69':'#41764e',light=t==='rare'?'#a3cda8':'#a0ca76';
 for(let i=0;i<3;i++){const gx=x+1+((n*9|0)+i*5)%13,gy=y+2+((n*7|0)+i*5)%11;R(gx,gy,2,4,dark);R(gx+2,gy+2,2,2,dark);R(gx-1,gy,1,2,light)}
 }else if(n>.74){R(x+3,y+9,2,3,'#5b915e');R(x+2,y+7,4,2,east?'#bdd7d9':'#f9e695');R(x+9,y+4,2,2,east?'#b7a9db':'#f4bd84')}
 if(tx===5&&ty===7){R(x+6,y+3,3,12,'#62423e');R(x+1,y+2,13,8,'#e6ae76');R(x+6,y+3,3,6,'#a54e5c');R(x+5,y+5,5,2,'#a54e5c')}
}
function critter(id,x,y,z=1,f=1,anim=0){
 const p=petData[id], cat=p.kind==='猫';c.save();c.translate(Math.round(x),Math.round(y));c.scale(z*f,z);const b=anim?1:0;
 R(-12,8,23,3,'#182f3448');R(-13,3-b,7,3,p.dark);R(-14,0-b,3,4,p.color);
 if(cat){R(-15,-3-b,3,6,p.dark);R(-15,-3-b,2,3,p.color)}else{R(-14,0-b,4,2,p.light)}
 R(-10,0-b,17,8,p.dark);R(-9,-1-b,15,7,p.color);R(-7,5-b,6,2,p.light);
 R(-8,6-b,4,4,p.dark);R(1,6-b,4,4,p.dark);R(-7,8-b,3,2,p.light);R(2,8-b,3,2,p.light);
 R(-1,-10-b,12,15,p.dark);R(0,-9-b,10,13,p.color);R(3,-2-b,7,6,p.light);
 if(cat){R(-1,-13-b,3,6,p.dark);R(7,-13-b,3,5,p.dark);R(0,-12-b,2,3,'#f2a6ae');R(7,-12-b,2,3,'#f2a6ae');}
 else{R(-2,-13-b,4,6,p.dark);R(-1,-12-b,3,4,p.color);R(8,-12-b,4,6,p.dark);R(8,-11-b,3,4,p.color);}
 R(3,-6-b,2,2,'#242840');R(8,-6-b,2,2,'#242840');R(6,-2-b,2,1,'#584259');R(5,0-b,4,1,'#ba7185'); if(id===4)R(0,-8-b,3,3,p.dark);
 c.restore();
}
function archCat(id,x,y){
 const a=petData[id];c.save();c.translate(Math.round(x),Math.round(y));c.scale(-3.4,3.4);
 R(-16,9,30,2,'#244f4560');
 for(const [x,y,w,h] of [[-15,0,4,9],[-11,-6,7,11],[-7,-11,10,13],[1,-9,6,13],[5,-5,8,10],[9,-8,3,5],[5,-8,3,4],[-1,-14,3,6],[-6,-13,3,7],[-18,-7,5,12],[-10,4,4,6],[7,3,4,7]])R(x,y,w,h,a.dark);
 for(const [x,y,w,h] of [[-10,-3,6,7],[-7,-9,10,9],[-4,-11,7,8],[1,-7,5,9],[5,-4,7,8],[-17,-6,3,9]])R(x,y,w,h,a.color);
 R(9,0,3,2,a.light);R(8,-3,2,2,'#fff3a1');R(8,-2,1,1,'#29253a');R(12,2,2,2,'#dfaaa6');
 c.restore();txt('老吴！',240,40,12,'#fff5d7');
}
function hero(x,y,n){
 R(x-6,y+4,12,3,'#25493670');R(x-5,y-4,10,10,'#2e3950');R(x-4,y-5,8,9,'#e2a975');R(x-5,y-9,10,5,'#3b4869');R(x-6,y-6,12,2,'#546589');R(x-4,y,8,5,'#bf6570');R(x-4,y+4,3,3+(n?1:0),'#324354');R(x+1,y+4,3,3+(n?0:1),'#324354');R(x+(face>0?2:-3),y-4,1,1,'#372c3a');R(x-5,y+1,2,4,'#ffd17e');
}
function scene(){
 const ox=clamp(currentX*T-VW/2+8,0,W*T-VW),oy=clamp(currentY*T-VH/2+8,0,H*T-VH);
 for(let y=Math.floor(oy/T);y<Math.min(H,oy/T+VH/T+1);y++)for(let x=Math.floor(ox/T);x<Math.min(W,ox/T+VW/T+1);x++)paintTile(x,y,x*T-ox,y*T-oy);
 const x=currentX*T-ox+8,y=currentY*T-oy+8;
 if(walk>0||frame%56<47){const q=s.team[s.lead];critter(q.id,x-11*face,y+4,.49,face,frame%15<6&&walk>0)}
 hero(x,y,walk>0&&frame%10<5);
 if(s.x>=3&&s.x<=8&&s.y<=8&&s.y>=7){R(x-29,y-26,58,13,'#203944');txt('＋ 营地补给',x-23,y-16)}
}
function meter(p,x,y,w){
 R(x,y,w,5,'#101e38');R(x+1,y+1,Math.max(0,Math.floor((w-2)*p.hp/hpMax(p))),3,p.hp/hpMax(p)<.35?'#f39682':'#a8ddb0');
}
function battle(){
 for(let y=0;y<208;y++)R(0,y,352,1,y<81?(y<23?'#9dc4bd':y<53?'#abd2bb':'#bedac1'):y<145?'#83a875':'#5e8d69');
 for(let i=0;i<21;i++){const x=i*18,h=35+noise(i,2)*25;R(x,80-h,17,h,'#79a795');R(x+4,79-h-8,10,h,'#79a795');}
 for(let i=0;i<38;i++){const x=noise(i,4)*VW,y=96+noise(i,7)*100;R(x,y,4,1,'#b3c98b')}
 R(179,109,146,8,'#5b8d67');R(188,101,127,15,'#6b9d6e');R(31,168,150,9,'#4a7e63');R(43,160,127,13,'#5c906b');
 const e=s.b.e,p=s.team[s.lead],shift=performance.now()<hitUntil?(frame%4>1?4:-4):0;
 const showing=performance.now()<poseUntil;
 if(showing&&petData[e.id].kind==='猫'){const side=Math.floor((poseUntil-performance.now())/155)%2;archCat(e.id,255+side*15,84-side*5);}
 else{let hop=showing?Math.abs(Math.sin(frame*.29))*14:0;critter(e.id,256+shift,85-hop,3.4,-1,frame%50>45);if(showing)txt('汪！',243,42,12);}
 critter(p.id,100-shift/2,146,3.5,1,frame%53>48);
 R(14,19,124,37,'#203447');R(15,20,122,35,'#2d4855');txt(petData[e.id].name+'  Lv.'+e.lv,21,34,11);meter(e,21,41,108);
 R(190,150,146,41,'#203447');R(191,151,144,39,'#2d4855');txt(petData[p.id].name+'  Lv.'+p.lv,198,165,11);meter(p,198,173,87);txt(p.hp+'/'+hpMax(p),290,179,9);
}
function draw(now){frame++;
 const dims=viewport(cv.clientWidth,cv.clientHeight);if(cv.width!==dims.w||cv.height!==dims.h){cv.width=dims.w;cv.height=dims.h;VW=dims.w;VH=dims.h;c.imageSmoothingEnabled=false;}
 if(walk>0){currentX+=(s.x-currentX)*.32;currentY+=(s.y-currentY)*.32;walk--;}else{currentX=s.x;currentY=s.y}
 if(s.b){
  R(0,0,VW,VH,'#5e8d69');
  const fit=Math.min(VW/352,VH/208),px=(VW-352*fit)/2,py=Math.max(0,(VH-208*fit)*.31);
  R(0,0,VW,Math.ceil(py+fit*45),'#9dc4bd');
  c.save();c.translate(px,py);c.scale(fit,fit);c.beginPath();c.rect(0,0,352,208);c.clip();battle();c.restore();
 }else scene();
 if((joyDir||keys.length)&&!s.b&&!journal&&now-moveTime>143){const d=dirs[joyDir||keys.at(-1)];if(d)go(d,now);}
 requestAnimationFrame(draw);
}
function sync(){
 document.querySelector('main').classList.toggle('fighting',!!s.b);if(s.b)resetJoy();
 $('area').textContent=s.b?'野外相遇':s.x>=23?'雾铃林':s.y>=12?'青芽原野':'风铃镇';
 $('log').textContent=msg;$('snacks').textContent='零食 ×'+s.treats;$('pokedex').textContent=s.team.length+' / '+petData.length+' 图鉴';$('battlebar').hidden=!s.b;$('pad').classList.toggle('locked',!!s.b);
 $('interact').disabled=!!s.b;$('pokedex').disabled=!!s.b;
 $('catch').disabled=s.treats===0;$('catch').textContent='喂零食'+(s.b?' '+Math.round(netChance(s.b.e)*100)+'%':'');
 const p=s.team[s.lead];$('lead').textContent=petData[p.id].name+' Lv.'+p.lv;$('xp').textContent='经验 '+p.xp+'/'+p.lv*10;$('rest').hidden=!(s.x>=3&&s.x<=8&&s.y>=7&&s.y<=8&&!s.b);
}
function go(d,now=performance.now()){
 if(journal||s.b)return;moveTime=now;if(d[0])face=d[0];const event=move(s,...d);
 if(event==='locked'){msg='桥对面是雾铃林。任一伙伴达到 3 级就能过桥。';sync();}
 if(event==='walk'||event==='battle'){walk=8;if(event==='battle'){poseUntil=performance.now()+1600;const a=petData[s.b.e.id];msg=a.kind==='猫'?a.name+'弓背炸毛，横着跳了两步！先削弱它，再喂零食。':a.name+'兴奋地原地蹦了几下！先削弱它，再喂零食。';}sync();persist();}
}
function action(k){if(!s.b)return;const name=petData[s.b.e.id].name,res=combat(s,k);if(!res)return;hitUntil=performance.now()+200;
 if(res.end==='caught') msg=res.added?'收服了'+name+'！打开图鉴可以换它上场。':name+'吃完零食回到草丛，出战伙伴获得经验。';
 else if(res.end==='win')msg='训练胜利！出战伙伴获得经验。';
 else if(res.end==='escape')msg='你轻轻退回了小路。';
 else if(res.end==='rest')msg='伙伴们回营地休息，体力和零食已补满。';
 else msg=res.note;
 if(res.lv)msg+=' 升了 '+res.lv+' 级！'+(highest(s)>=3?' 可以过桥去雾铃林了。':'');
 if(s.team.length===petData.length&&res.added)msg+=' 全岛伙伴集齐！';
 sync();persist();
}
function camp(){if(s.x>=3&&s.x<=8&&s.y>=7&&s.y<=8){rest(s);msg='营地补给好了：体力全满，零食补到 8 份。';persist()}else msg='回风铃镇红屋门前可以补满体力和零食。';sync()}
function toggle(){
 if(s.b)return;journal=!journal;resetJoy();document.querySelector('main').classList.toggle('book-open',journal);$('book').hidden=!journal;
 if(journal){$('entries').innerHTML=petData.map((p,i)=>{const index=s.team.findIndex(t=>t.id===i),q=s.team[index];return '<div class="entry"><i style="background:'+p.color+'"></i><span>'+(q?p.name+'　Lv.'+q.lv+'<small>HP '+q.hp+'/'+hpMax(q)+' · '+p.kind+'</small>':'未遇见的伙伴<small>'+(p.zone===2?'雾铃林':'青芽原野')+'</small>')+'</span>'+(q?'<button data-lead="'+index+'" '+(index===s.lead||!q.hp?'disabled':'')+'>'+(index===s.lead?'出战中':!q.hp?'需恢复':'设为出战')+'</button>':'')+'</div>'}).join('');$('close').focus()}else $('pokedex').focus();
}
$('entries').onclick=e=>{const index=Number(e.target.closest('[data-lead]')?.dataset.lead);if(Number.isInteger(index)&&s.team[index]?.hp>0){s.lead=index;msg='换上'+petData[s.team[index].id].name+'。';persist();toggle();sync()}};
const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}, map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
let keys=[], joyDir=null, joyId=null, originX=0,originY=0;
const joy=$('pad');
function resetJoy(){joyId=null;joyDir=null;joy.classList.remove('active');joy.style.setProperty('--jx','0px');joy.style.setProperty('--jy','0px');}
joy.addEventListener('pointerdown',e=>{
 if(joyId!==null||s.b||journal||e.button!==0)return;e.preventDefault();
 const b=joy.getBoundingClientRect();originX=b.left+b.width/2;originY=b.top+b.height/2;
 joy.setPointerCapture(e.pointerId);joyId=e.pointerId;joy.classList.add('active');steer(e)
});
function steer(e){if(e.pointerId!==joyId)return;const d=stickVector(e.clientX-originX,e.clientY-originY);
 joy.style.setProperty('--jx',d.x+'px');joy.style.setProperty('--jy',d.y+'px');const old=joyDir;joyDir=d.dir;
 if(joyDir&&joyDir!==old)go(dirs[joyDir]);}
joy.addEventListener('pointermove',steer);for(const t of ['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(t,e=>{if(e.pointerId===joyId)resetJoy()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys=[];resetJoy()}});
const root=document.documentElement, full=$('full');
if(document.fullscreenEnabled&&root.requestFullscreen){full.hidden=false;full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{}};}
function down(k){if(!keys.includes(k)){keys.push(k);go(dirs[k]);}}
function up(k){keys=keys.filter(d=>d!==k)}
window.addEventListener('keydown',e=>{const d=map[e.key];if(d){e.preventDefault();down(d)}else if(e.key==='Escape'&&journal){toggle()}else if(!e.repeat&&e.key.toLowerCase()==='e'){if(!s.b)camp()}else if(!e.repeat&&e.key==='1'){action('attack')}else if(!e.repeat&&e.key==='2'){action('catch')}});
window.addEventListener('keyup',e=>up(map[e.key]));window.addEventListener('blur',()=>{keys=[];resetJoy()});
$('attack').onclick=()=>action('attack');$('catch').onclick=()=>action('catch');$('escape').onclick=()=>action('escape');
$('pokedex').onclick=$('close').onclick=toggle;$('interact').onclick=camp;$('rest').onclick=camp;
sync();requestAnimationFrame(draw);

