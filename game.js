const cv=document.querySelector('canvas'), c=cv.getContext('2d'), T=16;
let VW=352,VH=208;
const $=id=>document.getElementById(id);
const saveKey='pawtrail-v1';
let s=fresh(), panel='dex', choice=[null,null], draftResult='', msg='走到发光的道具上可拾取；抓到两只不同猫狗，就能合成。', face=1, frame=0, moveTime=0, currentX=s.x,currentY=s.y, walk=0, hitUntil=0, poseUntil=0, journal=false;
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
 if(t==='coast'||t==='sand'){
 const sand=t==='sand';R(x,y,T,T,sand?'#dec58d':n>.46?'#a9be82':'#9db987');
 R(x+3,y+9,4,1,'#e8d9a5');if(n>.62){R(x+7,y+4,4,3,'#fbc99f');R(x+8,y+3,2,1,'#fff2ca');R(x+6,y+5,1,1,'#d49380')};return;
 }
 if(t==='orchard'){R(x,y,T,T,n>.45?'#8db285':'#94b989');if(n>.68){R(x+3,y+4,10,9,'#518a67');R(x+6,y+2,6,6,'#77ae71');R(x+5,y+6,3,2,'#ee9cb3');R(x+11,y+9,3,2,'#e894aa')}else{R(x+3,y+9,4,2,'#658e66');R(x+6,y+6,1,4,'#d6e4a4')}return}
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
 const p=petData[id], cat=p.kind==='猫'||p.art==='mix';if(p.art&&p.art!=='mix'){strange(id,x,y,z,f,anim);return;}c.save();c.translate(Math.round(x),Math.round(y));c.scale(z*f,z);const b=anim?1:0;
 R(-12,8,23,3,'#182f3448');R(-13,3-b,7,3,p.dark);R(-14,0-b,3,4,p.color);
 if(cat){R(-15,-3-b,3,6,p.dark);R(-15,-3-b,2,3,p.color)}else{R(-14,0-b,4,2,p.light)}
 R(-10,0-b,17,8,p.dark);R(-9,-1-b,15,7,p.color);R(-7,5-b,6,2,p.light);
 R(-8,6-b,4,4,p.dark);R(1,6-b,4,4,p.dark);R(-7,8-b,3,2,p.light);R(2,8-b,3,2,p.light);
 R(-1,-10-b,12,15,p.dark);R(0,-9-b,10,13,p.color);R(3,-2-b,7,6,p.light);
 if(cat){R(-1,-13-b,3,6,p.dark);R(7,-13-b,3,5,p.dark);R(0,-12-b,2,3,'#f2a6ae');R(7,-12-b,2,3,'#f2a6ae');}
 else{R(-2,-13-b,4,6,p.dark);R(-1,-12-b,3,4,p.color);R(8,-12-b,4,6,p.dark);R(8,-11-b,3,4,p.color);}
 R(0,-8-b,2,8,p.color);R(-1,-5-b,2,7,p.color);R(9,-4-b,2,7,p.color);R(0,1-b,3,2,'#e99d99');R(8,1-b,3,2,'#e99d99');
 const eyes=frame%145>138;
 for(const x of [2,7]){R(x,-5-b,2,eyes?1:3,'#302543');if(!eyes)R(x,-5-b,1,1,'#fff7f2');}
 R(5,-2-b,2,1,'#584259');R(4,0-b,4,1,'#a45d77');R(-8,8-b,4,2,p.light);R(1,8-b,4,2,p.light);
 if(id===4)R(0,-8-b,3,3,p.dark);
 if(p.art==='mix'){R(-8,-3-b,4,2,p.light);R(-7,-4-b,2,4,'#fff1ca');}
 
 c.restore();
}
function strange(id,x,y,z,f,anim){
 const d=petData[id],a=anim?1:0;
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(z*f,z);
 const S=(x,y,w,h,color)=>R(x,y-a,w,h,color);
 R(-12,10,24,2,'#234b4d77');
 if(d.art==='octo'){
  S(-10,-8,20,15,d.dark);S(-8,-11,16,18,d.color);S(-6,-12,12,3,d.color);S(-10,-3,20,7,d.color);
  for(let i=0;i<5;i++){const x=-12+i*5;S(x,2,4,7+((i+frame/13|0)%2),d.dark);S(x+1,4,2,4,d.color)}
  S(-6,-5,4,3,d.light);S(3,-5,4,3,d.light);S(-4,-4,2,2,d.dark);S(3,-4,2,2,d.dark);S(-2,0,4,1,'#ffafca');
 }else if(d.art==='king'||d.art==='monkey'){
  S(-9,0,18,9,d.dark);S(-7,-1,14,9,d.color);S(-6,-10,12,12,d.light);S(-4,-6,2,2,d.dark);S(2,-6,2,2,d.dark);S(-1,-2,2,1,'#9e5073');
  S(-8,-11,16,3,'#e8a84f');S(-7,-14,2,4,'#ffe58b');S(-1,-15,2,5,'#ffe58b');S(5,-14,2,4,'#ffe58b');S(-1,-12,2,2,'#d65c86');
  S(-3,4,6,2,'#fff1b0');
  if(d.art==='monkey'){S(10,-12,2,21,'#f7d887');S(9,-12,4,2,'#fff2bb');S(-10,-7,3,4,d.color);S(7,-7,3,4,d.color);}
  else{S(-12,2,6,5,d.color);S(6,2,6,5,d.color);}
 }else{
  S(-7,-11,14,12,d.dark);S(-5,-12,10,12,d.color);S(-5,-7,10,3,d.light);
  S(-11,0,22,7,d.dark);S(-8,0,16,6,d.color);S(-8,6,4,4,d.dark);S(4,6,4,4,d.dark);
  S(-2,2,4,3,d.light);S(-13,1,3,5,d.color);S(10,1,3,5,d.color);
  if(d.art==='bot'){S(-1,-16,2,5,d.dark);S(-2,-17,4,2,d.light);}else{S(-2,-15,4,4,d.light);S(-4,-7,8,1,'#f9c67e');}
 }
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
 for(let y=Math.floor(oy/T);y<Math.min(H,oy/T+VH/T+1);y++)for(let x=Math.floor(ox/T);x<Math.min(W,ox/T+VW/T+1);x++){
  const gx=x*T-ox,gy=y*T-oy,k=x+','+y;
  paintTile(x,y,gx,gy);
  if(loot[k]&&!s.looted[k]){
   const j=Math.round(Math.sin(frame*.09)*2),color={berry:'#f393ad',spark:'#fff0a1',honey:'#ffc778'}[loot[k][0]];
   R(gx+5,gy+12,6,2,'#2b464766');R(gx+5,gy+6+j,6,5,'#49546c');R(gx+6,gy+5+j,4,5,color);R(gx+7,gy+4+j,2,7,color);R(gx+7,gy+6+j,1,1,'#fff');
   if(frame%35<22){R(gx+11,gy+3+j,3,1,'#fff2aa');R(gx+12,gy+2+j,1,3,'#fff2aa')}
  }
 }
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
 const input=joyDir||keys.at(-1);
 if(input&&!s.b&&!journal&&now-moveTime> (joyDir?joyStepMs(joyPower,joyDir):143)){const d=dirs[input];if(d)go(d,now);}
 requestAnimationFrame(draw);
}
function sync(){
 document.querySelector('main').classList.toggle('fighting',!!s.b);if(s.b)resetJoy();
 $('area').textContent=s.b?'野外相遇':zoneName(s.x,s.y);
 $('log').textContent=msg;$('snacks').textContent='零食 ×'+s.treats;$('pokedex').textContent=s.team.length+' / '+petData.length+' 图鉴';$('battlebar').hidden=!s.b;$('pad').classList.toggle('locked',!!s.b);
 $('interact').disabled=!!s.b;$('pokedex').disabled=!!s.b;$('fusebtn').disabled=!!s.b;
 $('catch').disabled=s.treats===0;$('catch').textContent='喂零食'+(s.b?' '+Math.round(netChance(s.b.e)*100)+'%':'');
 const p=s.team[s.lead];$('lead').textContent=petData[p.id].name+' Lv.'+p.lv;$('xp').textContent='经验 '+p.xp+'/'+p.lv*10;$('rest').hidden=!(s.x>=3&&s.x<=8&&s.y>=7&&s.y<=8&&!s.b);
}
function go(d,now=performance.now()){
 if(journal||s.b)return;moveTime=now;if(d[0])face=d[0];const event=move(s,...d);
 if(event==='locked'){msg='桥对面是雾铃林。任一伙伴达到 3 级就能过桥。';sync();}
 if(event==='walk'||event==='battle'||event==='loot'){if(event==='loot'){const [k,n]=loot[s.x+','+s.y];msg='拾到了 '+items[k][0]+' ×'+n+'！';}walk=8;if(event==='battle'){poseUntil=performance.now()+1600;const a=petData[s.b.e.id];msg=a.kind==='猫'?a.name+'弓背炸毛，横着跳了两步！先削弱它，再喂零食。':a.name+'兴奋地原地蹦了几下！先削弱它，再喂零食。';}sync();persist();}
}
function action(k){if(!s.b)return;const name=petData[s.b.e.id].name,res=combat(s,k);if(!res)return;hitUntil=performance.now()+200;
 if(res.end==='caught') msg=res.added?'收服了'+name+'！打开图鉴可以换它上场。':name+'吃完零食回到草丛，出战伙伴获得经验。';
 else if(res.end==='win')msg='训练胜利！出战伙伴获得经验。';
 else if(res.end==='escape')msg='你轻轻退回了小路。';
 else if(res.end==='rest')msg='伙伴们回营地休息，体力和零食已补满。';
 else msg=res.note;
 if(res.end==='caught'||res.end==='win')msg+=' 获得星尘 ×1。';
 if(res.lv)msg+=' 升了 '+res.lv+' 级！'+(highest(s)>=3?' 可以过桥去雾铃林了。':'');
 if(s.team.length===petData.length&&res.added)msg+=' 全岛伙伴集齐！';
 sync();persist();
}
function camp(){if(s.x>=3&&s.x<=8&&s.y>=7&&s.y<=8){rest(s);msg='营地补给好了：体力全满，零食补到 8 份。';persist()}else msg='回风铃镇红屋门前可以补满体力和零食。';sync()}
function openPanel(next){
 if(s.b&&next!=='bag')return;
 panel=next;journal=true;resetJoy();document.querySelector('main').classList.add('book-open');$('book').hidden=false;renderPanel();$('close').focus();
}
function closePanel(){journal=false;document.querySelector('main').classList.remove('book-open');$('book').hidden=true;if(s.b)$('fightbag').focus();else ({dex:$('pokedex'),bag:$('bagbtn'),fusion:$('fusebtn')}[panel]).focus();}
function renderPanel(){
 $('book-title').textContent={dex:'伙伴图鉴',bag:'道具背包',fusion:'奇灵合成炉'}[panel];
 if(panel==='dex'){
  $('entries').innerHTML=petData.map((p,i)=>{const index=s.team.findIndex(t=>t.id===i),q=s.team[index];return '<div class="entry"><i style="background:'+p.color+'"></i><span>'+(q?p.name+'　Lv.'+q.lv+'<small>HP '+q.hp+'/'+hpMax(q)+' · '+p.kind+'</small>':'未收集<small>'+({2:'雾铃林',3:'莓果谷',4:'铃铛海岸',5:'普通合成',6:'稀有合成'}[p.zone]||'青芽原野')+'</small>')+'</span>'+(q?'<button data-lead="'+index+'" '+(index===s.lead||!q.hp?'disabled':'')+'>'+(index===s.lead?'出战中':!q.hp?'需恢复':'出战')+'</button>':'')+'</div>'}).join('');
 }else if(panel==='bag'){
  $('entries').innerHTML=Object.entries(items).map(([k,[name,note]])=>'<div class="entry"><span><b>'+name+' <span class="itemcount">×'+s.bag[k]+'</span></b><small>'+note+'</small></span>'+(k==='berry'?'<button data-item="berry" '+(!s.bag[k]||s.team[s.lead].hp>=hpMax(s.team[s.lead])?'disabled':'')+'>使用</button>':k==='honey'&&s.b?'<button data-item="honey" '+(!s.bag[k]?'disabled':'')+'>投喂 '+Math.round(catchChance(s,.35)*100)+'%</button>':'')+'</div>').join('')+'<p class="entry-set">小路上有发光的拾取物。对战胜利或收服也会获得星尘。</p>';
 }else{
  const native=s.team.filter(p=>p.id<=7);
  if(choice[0]===null)choice[0]=native[0]?.id??null;if(choice[1]===null)choice[1]=native[1]?.id??null;
  const opt=(n)=>'<option value="">请选择</option>'+native.map(p=>'<option value="'+p.id+'" '+(p.id===choice[n]?'selected':'')+'>'+petData[p.id].name+' Lv.'+p.lv+'</option>').join('');
  const q=fusionInfo(s,...choice), hint=q.chance===1?'本次稀有概率 100%':q.chance===.25?'稀有 25% · 普通 75%':q.chance===0?'本次为普通合成':'';
  const pool=q.rare?.map(x=>petData[x].name).join('、');
  $('entries').innerHTML='<p class="entry-set">选两只不同的原生猫狗，花 1 份星尘。两只原伙伴都保留。<br>星尘 <strong class="itemcount">×'+s.bag.spark+'</strong>　保底进度 '+s.pity+'/3</p><div class="pairs"><label>伙伴 A<select data-choice="0">'+opt(0)+'</select></label><label>伙伴 B<select data-choice="1">'+opt(1)+'</select></label></div><div class="fuse-result" aria-live="polite">'+(draftResult?'<div class="rare-text">'+draftResult+'</div>':'')+(hint?'<b>'+hint+'</b><br>':'')+(q.basic!==undefined&&q.chance<1?'普通：'+petData[q.basic].name+'<br>':'')+(pool&&q.chance>0?'稀有：'+pool+'<br>':'')+(q.note||'连续 3 次普通，第 4 次必出尚未收集的奇灵。')+'</div><button id="make" class="gold" '+(q.ok?'':'disabled')+'>合成 · 星尘 ×1</button>';
 }
}
$('entries').onchange=e=>{
 const d=e.target.dataset.choice;if(d!==undefined){choice[Number(d)]=e.target.value===''?null:Number(e.target.value);draftResult='';renderPanel();}
};
$('entries').onclick=e=>{
 const target=e.target.closest('button');if(!target)return;
 const index=Number(target.dataset.lead);
 if(Number.isInteger(index)&&s.team[index]?.hp>0){s.lead=index;msg='换上'+petData[s.team[index].id].name+'。';persist();closePanel();sync();return}
 if(target.dataset.item==='berry'){const f=useItem(s,'berry');msg=f.note;persist();closePanel();sync();return}
 if(target.dataset.item==='honey'){closePanel();action('honey');return}
 if(target.id==='make'){const f=fusion(s,...choice);if(f.ok){draftResult=(f.rare?'稀有降临！':'合成成功！')+petData[f.id].name+' Lv.'+f.lv+' 已加入图鉴。';msg=draftResult;persist();sync();}else draftResult=f.note;renderPanel();}
};
const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}, map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
let keys=[], joyDir=null, joyPower=0, joyId=null, originX=0,originY=0;
const joy=$('pad');
function resetJoy(){joyId=null;joyDir=null;joyPower=0;joy.classList.remove('active');joy.style.setProperty('--jx','0px');joy.style.setProperty('--jy','0px');}
joy.addEventListener('pointerdown',e=>{
 if(joyId!==null||s.b||journal||e.button!==0)return;e.preventDefault();
 const b=joy.getBoundingClientRect();originX=b.left+b.width/2;originY=b.top+b.height/2;
 joy.setPointerCapture(e.pointerId);joyId=e.pointerId;joy.classList.add('active');steer(e)
});
function steer(e){if(e.pointerId!==joyId)return;const d=stickVector(e.clientX-originX,e.clientY-originY,joyDir);joyPower=Math.max(0,(Math.hypot(d.x,d.y)-10)/17);
 joy.style.setProperty('--jx',d.x+'px');joy.style.setProperty('--jy',d.y+'px');const old=joyDir;joyDir=d.dir;
 if(joyDir&&!old&&performance.now()-moveTime>=175)go(dirs[joyDir]);}
joy.addEventListener('pointermove',steer);for(const t of ['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(t,e=>{if(e.pointerId===joyId)resetJoy()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys=[];resetJoy()}});
const root=document.documentElement, full=$('full');
if(document.fullscreenEnabled&&root.requestFullscreen){full.hidden=false;full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{}};}
function down(k){if(!keys.includes(k)){keys.push(k);go(dirs[k]);}}
function up(k){keys=keys.filter(d=>d!==k)}
window.addEventListener('keydown',e=>{const d=map[e.key];if(d){e.preventDefault();down(d)}else if(e.key==='Escape'&&journal){closePanel()}else if(!e.repeat&&e.key.toLowerCase()==='e'){if(!s.b)camp()}else if(!e.repeat&&e.key==='1'){action('attack')}else if(!e.repeat&&e.key==='2'){action('catch')}});
window.addEventListener('keyup',e=>up(map[e.key]));window.addEventListener('blur',()=>{keys=[];resetJoy()});
$('attack').onclick=()=>action('attack');$('catch').onclick=()=>action('catch');$('escape').onclick=()=>action('escape');
$('pokedex').onclick=()=>openPanel('dex');$('bagbtn').onclick=$('fightbag').onclick=()=>openPanel('bag');$('fusebtn').onclick=()=>{draftResult='';openPanel('fusion')};$('close').onclick=closePanel;$('interact').onclick=camp;$('rest').onclick=camp;
sync();requestAnimationFrame(draw);

