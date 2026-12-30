const native=window.Harbor;
const prefs={motion:true,chatter:true,model:'hd',pace:1,sound:true,night:true,impact:true,notify:false,away:true,marks:true,zoom:1,bubbles:true};
const S={fish:0,pearl:0,berry:0,flour:0,soup:0,mood:87,energy:95,bond:{},counts:{},claimed:{},day:'',mail:'',tools:{},ready:{},visits:{},history:{},facts:{},moods:{},tour:0,earned:0,spent:0};
let dash=null,aiming=false,knock=null,pose='',poseEnd=0,fx=null,paused=false,lag=0,night=false,weather='',fishing=null,nextSave=0;
const clock=()=>Date.now(),today=()=>new Date().toLocaleDateString('sv-SE');
function daily(){
 if(S.day!==today()){S.day=today();S.daily={};S.todayPaid={}}
}
function pack(){
 const routine=rhythm();
 return {S,prefs,nightAt:routine.night,wakeAt:routine.morning,cash,cake,shells,gift,wind,wet,lit,logs,map:map.id,x:S.swim?.x??hero.x,y:S.swim?.y??hero.y,face:hero.face,auto,debug,at:clock(),where:locationName(),doing:stateText[condition]||action||poseName()||'在休息'}
}
function save(){
 if(paused)return;
 if(S.held&&!quantity(S.held))delete S.held;
 let v=JSON.stringify(pack());
 if(native&&v.length>600000)v=guestSnapshot(v);
 if(native&&v.length>600000){nextSave=now+30000;show('存档过大，本次进度未能保存。请保留应用数据。',6500);return}
 try{if(native)native.save(v);else localStorage.setItem('whale.town1',v)}catch(e){show('暂时没能保存，检查设备空间。')}
 nextSave=now+5000
}
function wake(){
 stopPersonal();livingMoment=null;
 if(letterRoute){letterRoute=null;todo=[];path=[];walking=false;action=""}
 paused=false;nextRecall=nextIsland=0;dayScene=dayRoute=null;nextSearch=0;solace=greeting=null;rescue=null;resting=null;$('restBar').hidden=true;guest=startled=lift=flight=bedtime=null;voicesOnMap.clear();let d=null;
 try{d=JSON.parse(native?native.load():localStorage.getItem('whale.town1'))}catch{}
 if(d?.S){
  Object.assign(prefs,d.prefs);delete prefs.stroll;Object.assign(S,d.S);
  for(const v of S.isle?.locals||[])restoreGuestChats(v);
  ({cash,cake,shells,gift,wind,wet,lit,logs,debug}=d);setAuto(!!d.auto);pierMods.leases?.restore?.(d);pierMods.shelves?.restore?.(d);map=maps[d.map]||town;
  if(map===town&&!d.S.swim)clearNewPlot(d);
  if((d.S.swim&&map===town&&swimmable(Math.round(d.x),Math.round(d.y)))||(d.S.echo&&cell(map,Math.round(d.x),Math.round(d.y)))||free(map,Math.round(d.x),Math.round(d.y))){hero.x=d.x;hero.y=d.y;hero.face=d.face}
  initDays();daily();if(S.swim){strokes=[];castRing=null;returning=false;surfAt=now-3000;walking=false;todo=[];path=[];waterClock()}initCare();
  const from=S.swim||S.danger?clock():restoreSleep(d),n=Math.floor((Math.min(clock(),S.fullUntil)-from)/900000);
  if(prefs.away&&n>0&&!condition&&!S.danger&&S.hp>0&&S.mood>0){
   walking=false;dash=null;path=[];todo=[];action='';knock=null;poseEnd=0;
   const note=awayPlan(from,n);
   show('离开期间 · '+note,6500);save()
  }
 }else{daily();initCare();initDays()}
 loadTravel();loadIsland();initLetters();initHomeLife();initOwnWish();initPhotoBook();syncCottages();migrateArchive();pierInit();
 aiError=S.aiError||'';
 checkCare(false);
 if(condition)show(stateText[condition]+'，点上方状态栏查看。',5300);
 if(prefs.model==='hd')loadCast();if(auto)startCompany();follow();prefs.notify=!!(native&&native.notificationsOn());
 refreshHud();refreshLivingPanel();save()
}
function sleepGame(){if(!paused){pierMods.starlit?.hide?.();pierMods.dive?.interrupt?.();pierMods.skies?.suspend?.();pierMods.shoals?.interrupt?.(true);pierMods.projects?.interrupt?.();pierMods.agenda?.suspend?.();pierMods.ripples?.interrupt?.();cancelShutter();stopPersonal();if(sheet.dataset.open==='concert')closePanel();resetFingers();landTraveler();if(flight)land();abandonPlan();save();paused=true;frameT=0}}
window.addEventListener('pagehide',sleepGame);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  pierMods.ripples?.interrupt?.();stopPersonal();
  if(window.whalePC&&prefs.notify){
   resetFingers();landTraveler();if(flight)land();abandonPlan();
   if(sheet.dataset.open==='concert')closePanel();
   frameT=0;save()
  }else sleepGame()
 }else if(paused)wake();
 else if(window.whalePC){frameT=0;resize();refreshLivingPanel();render()}
});
function count(k,n=1){daily();S.counts[k]=(S.counts[k]||0)+n;S.daily[k]=(S.daily[k]||0)+n}
function earn(n){cash+=n;S.earned+=n}
function pay(n){if(cash<n)return false;cash-=n;S.spent+=n;return true}
function bond(id,n=1){if(n>0||S.bond[id]>0)(S.familiar??={})[id]=true;S.bond[id]=clamp((S.bond[id]||0)+n,0,100)}
function mood(n,e=0){S.mood=clamp(S.mood+n,0,100);S.energy=clamp(S.energy+e,0,100)}
function awayPlan(at,n){
 const start=cash,notes=[];let dest='bed';
 const cycles=Math.max(0,Math.floor((n-48)/8));
 if(cycles){earn(cycles*62);S.fish+=cycles;S.berry+=cycles;bond('momo',cycles);count('feed',cycles)}
 for(let j=cycles*8;j<n;j++){
  const time=new Date(at+(j+1)*900000),i=Math.floor(at/900000)+j;
  let line;
  if(time.getHours()<6&&i%4!==1||S.energy<12){line='抱着尾巴打盹';dest='bed';mood(2,25)}
  else switch(i%8){
    case 0:dest='spot';S.fish++;count('fish');line='钓到一条银鳞鱼';break;
    case 1:dest='serve';earn(effort(24));count('serve');line='替茶屋帮工赚了 '+effort(24)+' 枚';break;
    case 2:dest='berry';S.berry+=effort(2);count('berry');line='带回 '+effort(2)+' 颗海莓';break;
    case 3:dest='momo';bond('momo',3);count('chat');line='和沫沫一起捡贝壳';shells++;break;
    case 4:{dest='store';const cost=shopCake(+time);line=cost?'给自己买了蛋糕 −'+cost+' 枚':'去店里逛了逛';break}
    case 5:dest='sell';if(S.fish){let price=S.fish*22;earn(price);line='在鱼市卖鱼赚了 '+price+' 枚';S.fish=0}else{earn(16);line='搬鱼箱赚了 16 枚'}break;
    case 6:dest='feed';earn(effort(18));count('feed');line='帮雪喂羊赚了 '+effort(18)+' 枚';break;
    default:dest='bath';mood(troubled()?0:6,24);line='去山里泡了温泉'
  }
  if(dest!=='bed')mood(dest==='bath'?0:1,-4);
  if(j>=n-6)notes.unshift(time.toTimeString().slice(0,5)+' · '+line)
 }
 const o=places[dest];map=maps[o.map];hero.x=o.gx;hero.y=o.gy;hero.face='front';
 logs=[...notes,...logs].slice(0,60);
 return notes[0]+(cash===start?'':' · 净收入 '+(cash-start))
}
const missions=[
 ['窗边的第一声','window',1,45,'window','捡一枚贝壳，挂在家里窗边'],
 ['海风来信','deliver',1,55,'mail','去邮局取件，再到收件人身边'],
 ['海莓派出炉','bake',1,80,'berry','采果、磨粉、去烘焙坊烤派'],
 ['失落的鲸歌','exhibit',1,145,'reef','在沉船找碎片，采一颗珍珠送到展馆'],
 ['一起野餐','picnic',1,65,'store','带蛋糕参加野餐会'],
 ['潮汐乐手','music',2,75,'music','在海风舞台成功演奏两次'],
 ['六地旅行家','tour',6,150,'jetty5','到访六个不同的海鸥站'],
 ['今日渔获','fish',3,70,'spot','今天钓到三条鱼',1],
 ['茶屋轮班','serve',2,50,'serve','今天在茶屋工作两次',1],
 ['拜访朋友','chat',3,40,'momo','今天和居民交谈三次',1]
];
function progress(q){return Math.min(q[2],(q[6]?S.daily:S.counts)[q[1]]||0)}
function paid(q){return (q[6]?S.todayPaid:S.claimed)[q[1]]}
function claim(i){
 const q=missions[i];if(!q||progress(q)<q[2]||paid(q))return;
 (q[6]?S.todayPaid:S.claimed)[q[1]]=true;earn(q[3]);log('完成「'+q[0]+'」 ＋'+q[3]+' 枚');ring();tasks()
}
function nextTask(k){
 if(k==='window'&&!shells)return 'sea';
 if(k==='deliver'&&S.mail)return S.mail;
 if(k==='bake')return !S.berry?'berry':!S.flour?'millwork':'bake';
 if(k==='picnic'&&cake)return 'picnic';
 if(k==='exhibit')return !S.fragment?'reef':!S.pearl?'dig':'exhibit';
 if(k==='tour')return Array.from({length:6},(_,i)=>'jetty'+i).find(id=>!S.visits[id])||'jetty5';
 return missions.find(q=>q[1]===k)?.[4]
}
function cool(k,seconds){
 let left=Math.ceil(((S.ready[k]||0)-clock())/1000);
 if(left>0){show('还需要 '+left+' 秒。先去别处逛逛吧。');return true}
 S.ready[k]=clock()+seconds*1000;return false
}
function emote(id,v){S.moods[id]=v;reactionUntil[id]=now+2600}
function playPose(key,ms=1450){pose=key;poseEnd=now+ms}
function poseName(){if(fear())return startled.freeze?'装死中':'吓得发抖';if(resting)return restName();const life=livingIndex[livingPose()];if(life)return life.label;return now<poseEnd?({water:'浇菜',brood:'想静一静',gather:'弯腰拾取',rest:'休息中',jump:'好开心',wave:'打招呼',work:'忙着呢',fish:'在钓鱼',seaView:'坐着看海',listen:'听喷泉的声音',write:'在写小本子',sit:'坐着听风',down:'晕乎乎的'})[pose]:''}
function activity(id){
 if(id==='plazastall')return pierMods.shops?.action?.('stall');
 if(pierMods.leases?.activity?.(id))return;
 if(map.lantern&&id==='album'+map.lantern)return residenceSign(map.lantern);
 if(id.startsWith('deco'))return enjoyDecor(+id.slice(4));
 const propId=id;
 const festival=eventNow();const harvest=(S.tools.basket?4:2)+(activeGood('glove')?1:0)-(troubled()?1:0);
 const work=(k,v,line,cd=30)=>{if(cool(k,cd))return;const pay=effort(festival===1?v+12:v);earn(pay);count(k);if(k==='serve')wishProgress('paid-serve');mood(1,-5);playPose('work');log(line+(troubled()?'，分心慢了一些':'')+' ＋'+pay+' 枚')};
 if(map.host&&id==='host'+map.host){if(isHost(map.host))chat(map.host);else show('她出门了。');return}
 if(map.host&&id==='desk'+map.host){const n=neighborsBook[map.host];if(isHost(map.host))speak(map.host,n[6]);show(n[6],4600);return}
 if(id.startsWith('jetty')){
  if(!S.visits[id]){S.visits[id]=1;count('tour');earn(12);log('新站打卡 ＋12 枚')}
  if(!auto)stations(id);return
 }
 if(id.startsWith('rest'))id='bench';
 if(['spot','pier','music'].includes(id)){
  if(auto){if(!cool(id,22))catchPrize(id,true)}else minigame(id);return
 }
 switch(id){
 case 'sea':if(cool('sea',10))break;shells++;playPose('gather');log('找到一枚缺口的贝壳。回家挂风铃，或送给沫沫？');break;
 case 'window':if(wind||shells){ring();playPose('wave',1800)}if(!wind&&shells){shells--;wind=true;count(id);playPose('work');log('风铃挂好啦！委托栏可以领钱了。')}else show(wind?'当啷，像一滴水落进海里。':'还差一枚贝壳，去月牙海滩看看。');break;
 case 'fruit':case 'seed':if(map===shop&&!auto)fair();break;
 case 'store':{
  if(!auto){fair();break}
  const cost=shopCake();if(cost){playPose('jump');log('买下海莓蛋糕 −'+cost+' 枚')}
  else show(remains('cake')?'贝壳币不够，下次再来吧。':'蛋糕卖完了，等下一场吧。');break
 }
 case 'board':if(!auto)tasks();break;
 case 'stall':if(!auto)market();break;
 case 'farm':if(!wet){wet=true;S.ready.homefruit=clock()+30000;playPose('water',2400);log('浇好水了，半分钟后回来摘海莓。')}else if(!cool('homefruit',0)){S.berry+=harvest;wet=false;playPose('gather');log('收下 '+harvest+' 颗海莓。')}break;
 case 'berry':case 'orchard':if(!cool(id,20)){S.berry+=harvest;count('berry');playPose('gather');log('采到海莓 ×'+harvest+'，磨坊可以免费磨粉。')}break;
 case 'millwork':if(!cool(id,15)){S.flour+=2;playPose('work');log('磨好两袋面粉。带上海莓去烘焙坊吧。')}break;
 case 'bake':if(!S.berry||!S.flour){show('需要一颗海莓和一袋面粉。');break}
 S.berry--;S.flour--;cake++;playPose('work');earn(45);count('bake');log('一炉两份，卖出一份 ＋45 枚，另一份留给你。');break;
 case 'mail':if(!S.mail){S.mail=['momo','shio','yuki','nana','sora'][((S.counts.deliver||0)+1)%5];log('取到包裹。请当面交给'+people[S.mail][0]+'。')}else show('包裹要交给'+people[S.mail][0]+'，在委托页可以带路。');break;
 case 'feed':work(id,18,'照顾了牧舍的小羊');break;
 case 'serve':work(id,24,'收拾了茶屋的桌子');break;
 case 'dig':case 'shellbay':if(!cool(id,38)){S.pearl++;playPose('gather');log('捡到一枚海水珍珠！')}break;
 case 'reef':if(!S.fragment){S.fragment=true;playPose('gather');log('在船肋间找到了鲸歌碎片。再找一枚珍珠。')}else show('把碎片带去鲸歌展馆吧。');break;
 case 'exhibit':if(!S.fragment||!S.pearl){show('需要一枚珍珠和旧船残骸里的鲸歌碎片。');break}
 if(!cool('exhibit',60)){S.fragment=false;S.pearl--;playPose('work');count(id);earn(62);log('展品修好了，听见海的回声了吗？ ＋62 枚')}break;
 case 'craft':if(S.pearl<2){show('两枚珍珠可以做一条项链。');break}S.pearl-=2;playPose('work');earn(95);log('串好项链卖给游客 ＋95 枚');break;
 case 'sell':{const value=S.fish*30+S.pearl*38;if(value){S.fish=S.pearl=0;earn(value);log('在鱼市卖掉鱼和珍珠 ＋'+value+' 枚')}else show('带鱼和珍珠来卖吧，鱼市收价比集市高。');break}
 case 'stew':if(S.fish){S.fish--;playPose('work');mood(6,16);earn(42);log('卖出鲜鱼汤，给自己留一碗。＋42 枚')}else show('还缺一条鱼，去海钓台试试。');break;
 case 'picnic2':case 'picnic':if(!cake){show('带一块蛋糕到野餐桌来。');break}
 cake--;count('picnic');bond('lulu',4);nourish(36,'cake');mood(6,6);playPose('sit',3200);log('分了海莓蛋糕，露露给你留了最甜的一块。');break;
 case 'bath':case 'bed':beginRest(id);break;
 case 'spring':playPose('gather',2300);mood(0,8);log('舀了一捧清凉的山泉水。');break;
 case 'table':playPose('write',4400);if(!auto){show('写下几句话，点这里看小本子。',4350);$('hint').disabled=false;$('hint').dataset.journal='yes'}else log('在日记里画了两条鱼。');break;
 case 'shelf':if(!auto)wardrobe();break;
 case 'peak':case 'scope':playPose('listen',3600);lit=!lit;log(night?'星星像撒了一把盐。':'能看到栈桥外的鲸尾！');break;
 case 'wishing':if(!cool('wish',90)){ring();mood(7);playPose('wave');log('在树上系了一条愿望丝带。')}break;
 case 'bench':beginRest(propId);break;
 case 'dock':if(!auto)minigame('spot');break;
 default:playPose(id==='fountain'?'gather':id==='book'?'write':'wave',2200);log(({fountain:'用手接住一捧凉水。',fruit:'架子上有一罐海莓酱。',seed:'雪说这种种子适合种在小屋后面。',book:'潮汐簿上画了一枚小贝壳。'})[id]||'在这里歇了一会。')
 }
}
function arrive(){
 walking=false;action='';stopAt=0;
 const o=todo.shift();if(!o){if(findOnArrival())return;if(auto&&condition!=='ghost'&&!solace){quietStop();discover()}save();return}
 const id=o.id;hero.face='back';
 if(pierMods.shelves?.arrival?.(o))return;
 if(o.type==='swimEntry')return beginSwimming(o);
 if(maps[id]){transit(maps[id],6,12,'back');if(id==='shop'&&!auto&&!todo.length&&condition!=='ghost')fair()}
 else if(o.type==='exit'){const z=places[map.id];transit(town,z.gx,z.gy,'front')}
 else if(condition==='ghost'){ghostArrive(o);save();return}
 else if(o.type==='shopVisit')return pierMods.shops?.arrive?.(o);
 else if(personalArrival(o)||receiveLetter(o))return;
 else if(o.type==='circleStop')return pierMods.circle?.arrive?.(o);
 else if(o.type==='pierStop'&&pierMods[o.page]?.arrive)return pierMods[o.page].arrive(o);
 else if(dayArrival(o))return;
 else if(o.type==='npc'&&S.danger&&auto){launchRescue(0,true);save();return}
 else if(o.type==='npc'&&solace?.id===id){confide(o);save();return}
 else if(o.type==='npc'){
  hero.face=o.x<hero.x?'left':'right';playPose('wave');o.greetUntil=now+2000;bond(id);count('chat');
  if(S.mail===id){S.mail='';earn(55);count('deliver');bond(id,4);log('包裹已交给'+o.label+'，报酬 ＋55 枚');remember(id,'包裹送到啦。','包裹收到啦，谢谢你专程来一趟。',1)}
  if(auto)meetFriend(id);else chat(id)
 }else activity(id);
 if(!todo.length)wishProgress(id);
 if(todo.length)next();else if(huntTarget)findOnArrival();else if(auto)quietStop();save()
}
function eventNow(){return Math.floor(clock()/1800000)%3}
const events=['丰收潮 · 钓鱼多得一条','集市日 · 帮工加 12 枚','海风节 · 演奏双倍报酬'];
function stunned(){return knock&&now<knock.end}
function paintDash(){$('dash').classList.toggle('on',aiming);$('dash').lastElementChild.textContent=aiming?'取消':'冲刺'}
function sprint(tx,ty,own=false){
 if(healthState())return care();
 const dx=tx-hero.x,dy=ty-hero.y,len=Math.hypot(dx,dy);
 if(!own)cancel();follow();if(len<.2)return;rescue=null;
 dash={own,x:dx/len,y:dy/len,left:Math.min(len,dashLimit),run:0,speed:4};action='冲刺';poseEnd=0;
 hero.face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'front':'back'
}
function tickDash(dt){
 const v=dash.speed,accelTime=Math.min(dt,(topSpeed-v)/thrust);
 let dist=Math.min(dash.left,v*accelTime+.5*thrust*accelTime**2+topSpeed*(dt-accelTime));
 while(dist>.00001){
  const d=Math.min(dist,.08),x=hero.x+d*dash.x,y=hero.y+d*dash.y;
  const hit=dashContact(x,y,dash);
  if(hit){
   const o=map.things.filter(actorPresent).find(k=>k.walk?.x===hit.i&&k.walk.y===hit.j||k.solid&&between(hit.i,k.x,k.x+k.w-1)&&between(hit.j,k.y,k.y+k.h-1));
   const source=dash.own?'rush':'dash';
   const damage=impactDamage(dash.speed,hit.angle,o?.type==='npc' ? .68 : 1);
   const hard=damage>=S.hp||prefs.impact&&damage>=9;
   knock={start:now,end:now+(hard?2300:620),sign:dash.x<0?-1:1,hard};
   fx={x:hero.x,y:hero.y,t:now};dash=null;action='';emote('me',hard?3:2);playPose('down',hard?2300:600);
   if(o?.type==='npc'){
    emote(o.id,2);o.surprised=now+2200;
    const ux=o.x-hero.x,uy=o.y-hero.y,dist=Math.max(.01,Math.hypot(ux,uy));
    for(let a=1;a<=6;a++){
     const nx=hero.x-ux/dist*.105,ny=hero.y-uy/dist*.105;
     if(!free(map,Math.round(nx),Math.round(ny)))break;
     hero.x=nx;hero.y=ny
    }
   }
   const lost=Math.min(damage,S.hp);if(damage>=9)S.bleedUntil=clock()+Math.min(45000,6000+damage*650);
   S.hp=Math.max(0,S.hp-damage);mood(damage>=9?-4:-1);
   if(o?.type==='npc'){bond(o.id,-2);S.cool[o.id]=clock()+5*60000}
   const label=o?.label||({lamp:'路灯',tree:'树干',rock:'岩石',pot:'花盆'})[o?.type]||'边沿';
   injured(source,label);
   if(auto){S.thought='哎呀，跑太快了……下次慢点。';keep('me','冲刺时撞到'+label+'，以后要小心。')}
   checkCare();launchRescue(damage,hard);log((hard?'咚！撞上':'哎呀，碰到了')+label+(hard?'，眼前全是星星……':'，慢一点。')+' 生命 −'+lost);return
  }
  hero.x=x;hero.y=y;dash.left-=d;dist-=d;dash.run+=d;dash.speed=Math.min(topSpeed,Math.sqrt(16+2*thrust*dash.run));hero.step+=d*(.52+3.6/dash.speed)
 }
 if(dash.left<.001){dash=null;action='';save()}
}
let previous='';
function choose(){
 if(S.energy<16&&!(S.wakeGrace>clock())&&!(S.ready.sleepBonus>clock()))return 'bed';
 if(S.mail)return S.mail;
 const due=walkers.find(o=>S.quests[o.id]&&S.quests[o.id]<=clock()&&!(S.cool[o.id]>clock()));
 if(due)return due.id;
 if(!wind)return shells?'window':'sea';
 const options=['berry','serve','feed','spot','music','peak','dig','farm','momo','lulu','sora','nana','mail','bath','wishing','scope','bench','table','picnic','store','millwork','shio','yuki','rin','bubble'];
 if(S.berry&&S.flour)options.push('bake','bake','bake');
 if(S.fish)options.push('stew','sell');if(cake)options.push('picnic');
 if(S.pearl)options.push('reef',S.fragment?'exhibit':'craft');
 let eligible=options.filter(k=>!(S.cool[k]>clock())&&k!==previous&&(!S.ready[k]||S.ready[k]<clock())&&(k!=='picnic'||cake));
 previous=eligible[Math.floor(Math.random()*eligible.length)];return previous
}
function refreshHud(){
 daily();updatePortrait();const date=new Date(clock()),h=date.getHours();
 night=h<6||h>=19;weather=skyNow();sheet.classList.toggle('redTide',weather==='赤雾蜃潮');
 $('time').textContent=date.toTimeString().slice(0,5);$('details').textContent=(night?'夜':'昼')+' · '+weather;
 $('wallet').textContent=cash+'  ›';
 $('tasks').classList.toggle('hot',missions.some(q=>!paid(q)&&progress(q)>=q[2]))
}
let continueStride=null;
function update(dt){
 if(paused)return;
 if(S.swim)waterClock();
 if(now>=nextCare||S.danger&&clock()>=S.danger.until)checkCare();
 if(Number.isInteger(map.shelfIndex))pierMods.shelves?.beforeMovement?.();
 carryTick(dt);pierTick(dt);tickResidents(dt);
 if(S.swim)waterUpdate(dt);
 else {
 callForAid();rescueTick();restTick();guestTick(dt);
 if(!lift&&!flight&&!guest&&!fear()&&condition!=='ghost'&&!rescue){villageTick();relationTick()}
 for(const o of walkers)if(o.surprised&&now>=o.surprised){o.surprised=0;emote(o.id,0)}
 if(knock&&now>=knock.end){knock=null;emote('me',0);stopAt=now+1400;save()}
 if(lift?.passenger||roadAir){/* Keep the camera on the carried traveler. */}
 else if(personalTrip&&personalTick(dt)){/* Pause or settle only the matching visit. */}
 else if(dash)tickDash(dt);
 else if(walking&&!(stunned()&&knock.shake)){
  let d=dt*(map===town&&weather==='大雾'?.82:1)*((activeGood('soda')?1.24:1)*(activeGood('plum')?.77:1))*(condition==='ghost'?1.4:recovering()?.62:troubled()?.8:1)*(auto?3.1:(prefs.pace>1?6.3:3.75));
  while(path.length&&d>0){
   const [x,y]=path[0],dx=x-hero.x,dy=y-hero.y,len=Math.hypot(dx,dy);
   if(len>0)hero.face=travelFace(path,hero.x,hero.y,hero.face);
   hero.step+=Math.min(len,d)*(prefs.model==='hd'?2.08:1.85);
   if(len<=d){hero.x=x;hero.y=y;path.shift();d-=len}
   else{hero.x+=dx*d/len;hero.y+=dy*d/len;d=0}
  }
  if(!path.length)continueStride?.();
  if(!path.length)arrive()
 }else if(!lift&&!flight&&!rescue&&(auto||condition==='sad'||solace)&&sheet.hidden&&!stunned()&&(!camera.pan||condition==='sad'||solace)&&!resting&&!guest&&!fear()){
  if(condition==='ghost')ghostTick();
  else if(!supportTick()&&auto&&!condition)companyTick()
 }
 }
 if(!camera.pan){camera.x=hero.x;camera.y=hero.y}
 if(hintEnd<now)$('hint').hidden=true;
 updatePortrait();
 const hud=locationName()+'<small>'+(condition==='sad'?(walking?(solace?.id?'去找'+people[solace.id][0]:'去安静的角落'):'想静一静'):auto&&S.danger&&!S.swim&&condition!=='faint'?(rescue?'街坊救援中':cryForAidUntil>now?'正在呼救':'等待救援'):condition?stateText[condition].split(' · ')[0]:(auto?(remote()&&usage().calls<60?'AI · ':'陪伴 · '):'溟月 · ')+(action||(meeting?'和'+people[meeting.id][0]+'聊天':'')||poseName()||(auto?tempoNames[daydream.mode]:'歇一会儿')))+'</small>';
 if($('where').innerHTML!==hud)$('where').innerHTML=hud;
 if(now-stamp>500||stamp===0){stamp=now;refreshHud();tideClock();letterPin()}
 travelTick(dt);islandTick();everydayTick();togetherTick(dt);isleTick(dt);if(now>=nextSave)save();
 if(fishing&&$('needle'))$('needle').style.left=(50+47*Math.sin((now-fishing.at)/430))+'%'
}
