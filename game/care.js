// The hunger deadline is absolute. Reading the save twice never charges time twice.
const HOUR=3600000;
const healthIcons=[
 '<path fill="#d36365" d="M10 18C5 14 1 11 1 6a5 5 0 0 1 9-2 5 5 0 0 1 9 2c0 5-4 8-9 12"/>',
 '<path fill="#ffe6a2" stroke="#a7632c" d="M3 9Q6 0 12 4Q17 4 17 10ZM12 6l5-5"/><path fill="#cf882f" d="M1 9h18q-1 8-9 8T1 9"/><path stroke="#8b562c" stroke-width="2" d="M6 18h8"/>',
 '<circle cx="10" cy="10" r="9" fill="#358f94"/><path stroke="white" stroke-linecap="round" stroke-width="1.8" fill="none" d="M6.5 7v1m7-1v1m-7 4q3.5 5 7 0"/>'
].map(path=>'<svg viewBox="0 0 20 20" width="15" height="15">'+path+'</svg>');
let condition='',nextCare=0;
const stateText={ghost:'小幽灵 · 去复活',faint:'饿晕了 · 喂食',hurt:'受伤了 · 治疗',sad:'想静一静'};
function initCare(){
 loadVillage();
 S.hp??=100;S.fullUntil??=clock()+24*HOUR;S.recover??=0;S.revival??=0;
 S.cool??={};S.memories??=[];S.quests??={};S.lastSeen??={};S.usage??={};S.muted??={};
 prefs.remoteAuto??=false;
 condition='';checkCare(false)
}
function fullness(){return clamp(Math.ceil((S.fullUntil-clock())/(.24*HOUR)),0,100)}
function healthState(){
 if(S.echo||S.danger&&clock()>=S.danger.until)return 'ghost';
 if(clock()>=S.fullUntil+6*HOUR)return 'ghost';
 if(clock()>=S.fullUntil)return 'faint';
 if(S.hp<=0)return 'hurt';
 if(S.mood<=0)return 'sad';
 return ''
}
function checkCare(report=true){
 if(S.swim)waterClock();
 nextCare=now+500;
 criticalTick();mendMood();easeDistress();
 const next=healthState(),changed=condition!==next;
 condition=next;
 if(!S.danger||changed){
  if(cryForAidUntil>now)voicesOnMap.delete('me');
  cryForAidUntil=0
 }
 if(changed&&next){
  const resume=auto||!!S.resumeAfter;
  cancel();knock=null;fishing=null;solace=null;emote('me',3);
  if(next==='ghost'){
   enterSpirit();S.swim=null;waterHud();clearWitness();rescue=null;guest=null;spiritWait=now+4800;
   S.resumeAfter=false;if(resume)setAuto(true);
   speak('me',S.thought,4500)
  }else if(next==='sad'){S.withdraw=true;S.supportAfter=0;S.calmAt??=clock()+45000;if(resume)setAuto(true);S.resumeAfter=false}
  else if(next==='hurt'){S.resumeAfter=false;if(resume)setAuto(true)}
  else S.resumeAfter=resume;
  if(report){log(stateText[next]);if(!sheet.hidden&&next!=='sad')care()}
 }
 if(!next&&changed){
  emote('me',0);if(S.resumeAfter&&!auto)setAuto(true);S.resumeAfter=false
 }
 const el=$('care'),food=fullness();
 el.style.left=Math.max(78,$('wallet').offsetLeft+$('wallet').offsetWidth+7)+'px';
 el.classList.toggle('danger',!!next||food<=18||S.hp<=20||S.mood<=15);
 const countdown=S.danger?leftTime(S.danger.until):'';
 const code=[next,S.hp,food,S.mood,feelingName(),countdown,S.echo?.heard].join('-');
 if(el.dataset.reading!==code){
  el.dataset.reading=code;
  el.innerHTML=next==='ghost'?'小幽灵 · '+(S.echo.heard?'去点灯':'寻求帮助'):next?stateText[next]+(countdown?' · '+countdown:next==='sad'?' · '+feelingName():''):[S.hp,food,S.mood].map((n,i)=>'<i>'+(i===2?moodIcon()+feelingName():healthIcons[i])+n+'</i>').join('')+(countdown?'<b>'+countdown+'</b>':'');
 }
 if(sheet.dataset.open==='care'&&$('until'))$('until').textContent=careTime();
 return next
}
function careTime(){
 const m=Math.ceil((S.fullUntil+(condition==='faint'?6*HOUR:0)-clock())/60000);
 if(condition==='ghost')return '可以点地面飘动。自己逛会自动寻找复活办法。';
 if(S.danger)return '救援剩余 '+leftTime(S.danger.until)+' · 生命恢复到 11 点即可脱离危险';
 if(recovering())return '正在缓过来 · 剩余 '+leftTime(S.convalescence.until);
 return (condition==='faint'?'距离变成小幽灵':'距离饿晕')+'约 '+Math.floor(m/60)+' 小时 '+m%60+' 分钟'
}
function care(){
 if(healthState()!==condition)checkCare(false);
 const v=healthState(),ghost=v==='ghost';
 let desc=({ghost:spiritClue(),faint:'溟月饿晕了。喂她吃点东西才能起身。',hurt:'附近的熟人会来包扎，你也可以先治疗。',sad:'她会自己找个安静角落，再找朋友聊聊或吃点心。回到地图后，可以轻轻摸摸她，也可以给她一点时间。'})[v]||'她正在'+locationName()+'。'+(fullness()<25?'有点饿了。':'');
 const meters=[['生命',S.hp,'#dc806e'],['饱食',fullness(),'#d7a043'],['心情',S.mood,'#328e9b'],['体力',S.energy,'#7896bf']].map(([k,n,c])=>'<div class="meter"><b>'+k+'</b><span><i style="width:'+n+'%;background:'+c+'"></i></span>'+n+'</div>').join('');
 const feed=(S.aid?btn('care/parcel','朋友的便当','major'):'')+(cake?btn('care/cake','海莓蛋糕 ×'+cake):'')+(S.berry?btn('care/berry','海莓 ×'+S.berry):'')+btn('care/meal','热汤 · 5 枚')+(!cake&&!S.berry&&cash<5?btn('care/porridge','领取救急粥','major'):'');
 const helper=bestFriend();
 const acts=ghost?spiritButtons()+btn('care/coin','归航灯 · 60 枚','major')+btn('care/pearl','用 1 颗珍珠')+(cash<60&&S.pearl<1?btn('care/friend','请'+people[helper][0]+'帮忙','major'):''):
 (v==='hurt'&&!S.swim?btn('auto',auto?'停止呼救':'让溟月呼救','major'):'')+(v==='sad'?btn('close','让她自己缓缓','major'):'')+(v==='faint'?'':(S.hp<100?btn('care/bandage','包扎伤口'):'')+btn('care/comfort',v==='sad'?'认真道歉':'陪她坐坐'))+feed;
 openPanel('溟月的近况','<div class="careCard"><canvas data-actor="me"></canvas><div>'+meters+'</div></div><p class="paper">'+desc+(ghost?'':' '+moodNote()+' 压力 '+pressure()+' / 100。'+sleepInfo())+'</p><button class="trust scoreLink" data-ui="trust" id="trustLink">'+trustLabel()+'</button><b id="until">'+careTime()+'</b><div class="row">'+acts+'</div><small>生命连续 5 分钟不超过 10 会变成幽灵。饱食从满到空约 24 小时，饿晕 6 小时后会变成小幽灵。离线也计时。复活保留物品、关系和记忆。</small><div class="row">'+btn('mind','记忆与接管')+btn('people','小镇居民')+btn('bag','背包 · '+cash+' 枚')+'</div>','care')
}
function bestFriend(){return walkers.slice().sort((a,b)=>(S.bond[b.id]||0)-(S.bond[a.id]||0))[0].id}
function nourish(points,foodId){
 S.fullUntil=Math.min(clock()+24*HOUR,Math.max(clock(),S.fullUntil)+points*.24*HOUR);
 S.hp=Math.min(100,S.hp+6);criticalTick();mood(4,12);if(foodId)rememberTaste(foodId)
}
function tend(kind){
 if(S.swim)return show("先长按溟月，把她捞回岸边。");
 if(healthState()!==condition){checkCare(false);return care()}
 const v=healthState();let line='';
 if(v==='ghost'){
  if(kind==='light'&&S.echo.heard&&map===tower&&Math.hypot(hero.x-places.scope.gx,hero.y-places.scope.gy)<1)line='灯塔里的归航灯亮了。';
  else if(kind==='coin'&&pay(60))line='点亮了归航灯。';
  else if(kind==='pearl'&&S.pearl>0){S.pearl--;line='珍珠映出了鲸尾的光。'}
  else if(kind==='friend'&&cash<60&&S.pearl<1){let id=bestFriend();bond(id,3);line=people[id][0]+'陪你点亮了灯。';keep(id,line)}
  else return $('until').textContent='需要 60 枚贝壳币或 1 颗珍珠。都不够时可以请朋友帮忙。';
  returnToLife();line+='溟月回来了！'
 }else if(kind==='comfort'&&v!=='faint'){
  S.cryUntil=0;upset(18);mood(28,3);line='谢谢你愿意陪我。';keep('me','你陪我坐了很久。')
 }else if(kind==='bandage'&&v!=='faint'){
  dressingUntil=now+2300;stopAt=Math.max(stopAt,dressingUntil);S.hp=Math.min(100,S.hp+32);line='包扎好了。'
 }else{
  if(kind==='parcel'&&S.aid){S.aid=0;nourish(48,kind);line='吃掉了朋友带来的便当。'}
  else if(kind==='cake'&&cake){cake--;nourish(55,kind);line='海莓蛋糕好甜。'}
  else if(kind==='berry'&&S.berry){S.berry--;nourish(25,kind);line='吃下了一颗海莓。'}
  else if(kind==='meal'&&pay(5)){nourish(50,kind);line='热汤暖到心里了。'}
  else if(kind==='porridge'&&!cake&&!S.berry&&cash<5){nourish(30,kind);line='喝下了邻居送的粥。'}
  else return $('until').textContent='食物或贝壳币不足，试试其他办法。'
 }
 if(kind==='bandage'||S.hp>=100||v==='ghost')S.bleedUntil=0;
 clearWitness();if(v!=='ghost')trustEvent(kind==='comfort'?'care':kind==='bandage'?'bandage':'meal',kind==='comfort'?2:3);
 checkCare(false);if(v==='ghost'){emote('me',3);playPose('brood',8000);ring()}else if(!condition){emote('me',1);playPose('wave');ring()}
 if(kind==='bandage')speak('me','包好了……谢谢你，我先坐一小会儿。',3000);
 log(line);if(condition)care();else closePanel()
}
function socialTone(q){
 q=q.replace(/[\s，,。！!？?]/g,'');
 if(/我(好|很|有点)?(难过|伤心|害怕|讨厌自己)|不要骂|不许骂|没有骂|别人骂|有人骂|不讨厌你|他说|她说|没想打你|不打你|不会打你|不是废物|不是没用|不是蠢货|不想打你|没有讨厌你|别打自己|有人说我|骂我|不许打|别打她|不想揍你|不会揍你|不想杀|没有打|不是你|有人打我|我被打|别骂|你不笨|我才是|别伤害|不会伤害|不伤害|没伤害|没有伤害|不能伤害|不要打|没有打|谁敢打|我不是在骂|没有说你|你不是垃圾/.test(q))return 0;
 if(/^(?:去你的|s\s*b|傻[比逼])$/i.test(q))return -22;
 if(/你.{0,4}(废物|蠢货|滚开|去死|闭嘴|没用|讨厌鬼|傻逼)|^(滚|闭嘴|去死|废物|蠢货)[！!。]*$|讨厌你|揍你|打死你|我要打你|想打你|扇你|揍死你|杀了你|去死吧|你真笨|你太笨|你个垃圾|我要揍|我要打死|我要杀|我要扇|打你一|伤害你/.test(q))return -22;
 if(/对不起|抱歉|我错了|别哭|不是你的错/.test(q))return 18;
 return /谢谢|喜欢你|真棒|好可爱|抱抱|爱你/.test(q)?5:0
}
function noticeWords(id,q){
 const n=socialTone(q);
 if(id==='me'&&n){
  trustEvent(n===18?'apology':'words',n<0?-8:1);
  mood(n);upset(n);if(n<0){emote(id,3);S.cryUntil=clock()+15000}
  else S.cryUntil=0;
  checkCare();if(n<0)watchOver('words')
 }
 if(id!=='me'&&n){
  if(n<0){S.cool[id]=clock()+12*60000;bond(id,-5)}
  else{S.cool[id]=0;bond(id,2)}
 }
 return n
}
