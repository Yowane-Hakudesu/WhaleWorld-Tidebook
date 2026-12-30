// One mood lift shared by both chores. Days use the local date, never an offline timer.
let choreCheckAt=0;
const homeDishes={
 cake:['海莓蛋糕','奶油沾到嘴角了。海莓酸酸的，刚好。'],
 berry:['海莓','咬开有一点酸，过一会儿才甜起来。'],
 soupCup:['海盐热汤','捧着汤杯，手心和胃一起暖起来了。'],
 tea:['焙香红茶','喝完以后，杯底还有淡淡的烤香。'],
 soda:['浪花汽水','气泡在舌尖噼里啪啦，像浪花一样。'],
 plum:['酸梅冰沙','好冰！等冰沙慢慢化开，就尝到梅子的甜了。'],
 meal:['热汤','吹一吹再喝，这一碗真暖和。'],
 parcel:['朋友的便当','便当盒打开的时候，想起了送它来的人。'],
 porridge:['邻居的粥','饿得发慌的时候，有一碗热粥真好。'],
 snack:['一起分的点心','两个人分着吃，最后那一口也特别香。']
};
function recentTastes(){
 const a=S.homeLife?.recent,day=workDay(clock());
 return Array.isArray(a)?a.slice(-8).filter(v=>typeof v?.id==='string'&&Object.hasOwn(homeDishes,v.id)&&
  Number.isInteger(v.day)&&v.day<=day&&day-v.day<7).map(({id,day})=>({id,day})):[]
}
function initHomeLife(){
 const h=S.homeLife,day=workDay(clock());
 const last=n=>Number.isInteger(n)&&n>=0&&n<=day+1?n:-1;
 S.homeLife={bed:last(h?.bed),window:last(h?.window),recent:recentTastes()};
 choreCheckAt=now+12000
}
// Called by the successful consumption branch, in the same save as the food debit.
function rememberTaste(id){
 if(typeof id!=='string'||!Object.hasOwn(homeDishes,id))return;
 const a=recentTastes();a.push({id,day:workDay(clock())});S.homeLife.recent=a.slice(-8);
 showLivingPose(mealPose(id),2100)
}
function homeTaste(){
 const meals=recentTastes().reverse(),counts=new Map();
 for(const {id} of meals)counts.set(id,(counts.get(id)||0)+1);
 // Insertion order breaks ties in favour of the most recently eaten dish.
 const [first,n]=[...counts].sort((a,b)=>b[1]-a[1])[0]||['',0];
 const favorite=n>=2?first:'',latest=meals[0]?.id||'';
 const tired=meals.length>=3&&meals.slice(0,3).every(v=>v.id===latest);
 const wish=tired?(latest==='cake'?'berry':'cake'):favorite;
 return {latest,n,favorite,tired,wish,total:meals.length}
}
function tasteWish(){
 return fullness()<=35||S.danger||healthState()?'':homeTaste().wish
}
function preferredSnack(){
 const id=tasteWish();
 return (id==='cake'||id==='berry')&&stock(id)>0?id:''
}
function homeChoreTime(){
 const h=new Date(clock()).getHours();
 return h<6||h>=19?'夜里':h<11?'早晨':h<17?'白天':'傍晚'
}
function choreNote(id,done){
 const sky=seaWeather(),time=homeChoreTime(),rain=wetSky(sky),dark=time==='夜里'||sky==='鲸歌极夜';
 if(id==='bed'){
  if(done)return dark?'被角叠好了，一会儿钻进去就能睡。':rain?'被子叠好了。听着雨声，还有点舍不得起床。':'把被子叠在床尾，连枕头都显得蓬松了。';
  return dark?'睡前把被角理一理。':rain?'听着雨声，轻轻叠被子。':time==='早晨'?'揉揉眼睛，叠被子啦。':'被角对齐，再轻轻拍两下。'
 }
 if(done)return rain?'玻璃擦亮了，窗外的雨点一颗一颗往下滑。':dark?'擦亮了玻璃，连远处的灯火也看清了。':mistSky(sky)?'擦掉水汽，窗外的雾像一团薄纱。':'窗子擦亮了，海面上的光都跑进来了。';
 return rain?'外面下雨，我擦里边。':dark?'擦亮窗子，数数港口的灯。':mistSky(sky)?'擦开一点雾气，看看海。':'窗上沾了海盐，慢慢擦。'
}
function homeLifeAuto(){
 if(!auto||map!==home||now<choreCheckAt||now<stopAt||personalTrip||!sheet.hidden||walking||paused||document.hidden||window.pcBackground)return false;
 const day=workDay(clock()),h=S.homeLife;
 if(h.bed>=day||h.window>=day||homeChoreTime()!=='早晨'||new Date(clock()).getHours()<7)return false;
 if(!lifeCanMove('chore',true))return false;
 choreCheckAt=now+180000;
 const sky=seaWeather(),target=wetSky(sky)||mistSky(sky)?'window':'bed';
 return startPersonal('chore',target,true,{day})
}
function choreAtHome(trip){
 const {target:id,data,automatic}=trip;
 return trip.kind==='chore'&&(id==='bed'||id==='window')&&map===home&&personalHere(trip)&&
  sheet.hidden&&lifeCanMove('chore',automatic)&&data?.day===workDay(clock())&&S.homeLife[id]<data.day
}
function choreArrival(trip){
 if(!choreAtHome(trip))return null;
 const bed=trip.target==='bed',wake=bed&&homeChoreTime()==='早晨';
 trip.data.arrived=true;
 return {seconds:bed?4.2:3.8,pose:bed?'fold':'wipe',frames:wake?['rub','fold','fold']:bed?['fold']:['wipe'],line:choreNote(trip.target,false)}
}
function finishChore(trip){
 if(!trip.data?.arrived||trip.stage!=='act'||!(trip.progress>=trip.style?.seconds)||!choreAtHome(trip))return false;
 const h=S.homeLife,id=trip.target,day=trip.data.day,first=Math.max(h.bed,h.window)<day;
 h[id]=day;
 if(first)mood(3);
 S.thought=choreNote(id,true);showLivingPose(first?'smile':'relax',2000);
 log(S.thought);return true
}
function homeLifeSummary(){
 const h=S.homeLife,day=workDay(clock()),t=homeTaste(),bed=h.bed===day,glass=h.window===day;
 const house=bed&&glass?'小屋收拾好了':bed?'叠好了被子':glass?'擦亮了窗子':'叠被子、擦窗子';
 return house+' · '+(fullness()<=35?'先吃饱吧':t.tired?'想换个口味':t.favorite?'最近偏爱'+homeDishes[t.favorite][0]:'尝尝新味道')
}
function homeTasteCard(){
 const {latest,n,total,tired,wish,favorite}=homeTaste(),dish=homeDishes[latest],name=homeDishes[favorite]?.[0];
 const hungry=fullness()<=35||healthState()==='faint';
 const title=tired?'想换个口味':favorite?'最近偏爱'+name:'最近的口味';
 const tally=!latest?'只记真正吃下的东西。':tired?'挑点心时会换个口味，饿了就先吃饱。':favorite?'最近 '+total+' 次里有 '+n+' 次是'+name+'。':'再尝几次，看哪种最合口味。';
 const line=hungry?'肚子饿了，先找点能吃饱的吧。':tired?'连着三次都是'+dish[0]+'，下回想尝尝'+homeDishes[wish][0]+'。':
  dish?'上次尝了'+dish[0]+'。'+dish[1]:'还没想好想吃什么，先看看包里有什么吧。';
 const id=hungry||healthState()?'':wish||latest;
 const inspect=id&&wares[id]&&stock(id)>0;
 return '<article class="postCard"><header>'+livingFigure(latest?mealPose(latest):'taste')+
  '<div><small>饱食 '+fullness()+'</small><b>'+title+'</b></div>'+(id&&wares[id]?itemImage(id):'')+'</header>'+
  '<p>'+line+'</p><small>'+tally+'近七天最多记八次，次数相同看最近一次。</small>'+
  '<div class="postButtons">'+btn('care','喂食与照顾',hungry?'major':'option')+
  (inspect?btn('pocket/view/'+id,'看看'+homeDishes[id][0]):btn('bag','打开背包'))+'</div></article>'
}
function homeLifePanel(){
 const h=S.homeLife,day=workDay(clock()),active=personalTrip?.kind==='chore',all=h.bed>=day&&h.window>=day;
 const labels={bed:'叠被子',window:'擦窗子'},hungry=fullness()<=35,food=homeTasteCard();
 const cards=Object.keys(labels).map(id=>{
  const complete=h[id]>=day,doing=active&&personalTrip.target===id;
  const state=doing?(personalTrip.stage==='walk'?'正在路上':'正在收拾'):complete?'今天整理好了':personalTrip?'等手头的事忙完':id==='bed'?'小床边':'窗台边';
  const control=doing?btn('houselife/stop','先停一停'):complete||personalTrip?'':btn('houselife/do/'+id,(map===home?'去':'回家')+labels[id],'major');
  return '<article class="postCard'+(doing?' ongoing':'')+'"><header>'+livingFigure(id==='bed'?'fold':'wipe')+
   '<div><small>'+state+'</small><b>'+labels[id]+'</b></div></header><p>'+choreNote(id,complete)+'</p>'+control+'</article>'
 }).join('');
 openPanel('小屋和口味','<div class="postCaption">鲸鱼小屋 · '+homeChoreTime()+' · '+seaWeather()+btn('living','回到她的生活')+'</div>'+
  (hungry?food:'')+cards+btn('porch','窗边与衣架 · '+pierMods.porch.brief(),'major')+'<small>'+(all?'明天再慢慢收拾吧。':'每天第一件家务让心情增加 3 点。')+
  '自己逛时，早上 7 到 11 点在家闲下来，她会挑一件做。</small>'+(hungry?'':food),'houselife')
}
function homeLifeAction(k,t){
 if(k==='stop'&&personalTrip?.kind==='chore'){
  stopPersonal();choreCheckAt=now+180000;return homeLifePanel()
 }
 if(k!=='do'||(t!=='bed'&&t!=='window')||personalTrip)return;
 const day=workDay(clock());
 if(S.homeLife[t]>=day)return homeLifePanel();
 return startPersonal('chore',t,false,{day})
}
// Only the last frame of an occupied bed calls this. A cancelled walk,
// offline catch-up and a forced wake for care have no after-sleep gesture.
function livingWake(cause){
 const bed=places.bed;
 if(map!==home||hero.x!==bed.gx||hero.y!==bed.gy||!sheet.hidden||S.slumber||
    !lifeCanMove('chore',false)||personalTrip||walking||path.length||todo.length||action||aiming||
    poseEnd>now||stillPose?.end>now||livingMoment?.until>now||greeting?.until>now||offering)return false;
 const sky=seaWeather(),time=homeChoreTime(),grumpy=morningFace?.grumpy&&now<morningFace.end;
 let name='rub';
 if(cause==='late')name='alarm';
 else if(cause==='called'&&stormSky(sky))name='startle';
 else if(cause==='morning')name='bedhair';
 else if(cause==='nap')name='pillow';
 else if(cause==='rest'||cause==='rise'){
  if(time==='夜里')name='drink';
  else if(grumpy||wetSky(sky))name='pillow';
  else if(time==='早晨'&&cause==='rest')name='bedhair'
 }else if(grumpy)name='pillow';
 // endRest already leaves a six-second pause. This never extends that pause.
 if(!showLivingPose(name,2400))return false;
 livingMoment.waking=true;
 const voice=voicesOnMap.get('me');
 if(cause==='rest'&&prefs.chatter&&prefs.bubbles&&!(voice?.scene===map.id&&voice.end>now)){
  const lines={drink:'唔，先喝一口水。',pillow:'再抱一下小枕头。',bedhair:'这撮头发又翘起来啦。',rub:'眼睛还没睡醒呢。'};
  speak('me',lines[name],3200)
 }
 return true
}
// Draw over this room's props only. Leave the sleeper, sill and shell chime untouched.
function paintHomeLife(o,x,y){
 if(map!==home||!S.homeLife||o!==places.bed&&o!==places.window)return;
 if(S.homeLife[o.id]!==workDay(clock()))return;
 if(o===places.bed){
  if(resting?.o===o)return;
  p(x-21,y-34,43,30,brown);p(x-20,y-34,41,30,'#ffedcd');
  for(const u of [-18,17])p(x+u,y-34,2,29,'#f3cfab');
  for(let u=-15;u<18;u+=10)patch(x+u,y-29,'#e5b58f');
  // Two creased layers and a pale stitched hem at the foot of the bed.
  frame(x-19,y-15,39,10,'#5081ad','#375076');
  p(x-16,y-8,32,1,'#89bbd6');p(x-17,y-11,34,1,'#39577b');
  frame(x-19,y-23,39,13,'#6ba7cf','#375076');
  p(x-17,y-22,35,3,'#c3f2ea');p(x-17,y-19,35,1,'#407199');
  for(const u of [-14,-7,0,7,14])patch(x+u,y-15,'#ddf6ed');
  return
 }
 const dark=skyDark(),wet=wetSky(),glow=dark?'#ffe3a7':white;
 for(const pane of [-12,11]){
  for(const u of [-5,1]){
   const a=x+pane+u;
   p(a,y-20,5,5,dark?'#476697':wet?'#6bacc6':'#79cde2');
   p(a+2,y-19,2,1,glow);p(a+1,y-18,2,1,glow);
   if(wind&&pane===11)continue;
   p(a,y-14,5,6,dark?'#5777a8':wet?'#95c4d6':'#9de2ea');
   p(a+1,y-12,2,1,'#e0faff');p(a,y-11,1,1,'#e0faff');
   if(wet)p(a+3,y-11,1,2,'#e0faff')
  }
 }
 const shine=!prefs.motion||reducedSky.matches||Math.floor(now/1250)%2===0;
 patch(x-(shine?20:4),y-(shine?22:11),glow)
}

