// The service chooses an index. Only game code can move characters or spend items.
let waitingResult=null,serial=0,thinking=null,meeting=null,visit=null,rushGoal='',aiError='',nextThink=0;
const replyInfo={},ticket={},short=(v,n=80)=>typeof v==='string'?v.replace(/[\x00-\x1f]/g,' ').trim().slice(0,n):'';
function keep(id,line,source='',shared=false){
 const note=short(line,150);if(!note||!source&&S.memories[0]?.id===id&&S.memories[0]?.note===note)return;
 const at=clock(),row=entry('memory',id,note,at);
 if(source)row.uid='quote:'+source;
 storeEntries([row]);S.memories.unshift({id,note,at,...(shared?{withHero:true}:{}),...(source?{source}:{}),...siteNote(id,note)});S.memories.length=Math.min(48,S.memories.length)
}
function recall(id,n=3){
 return pierMods.memories.recall(id,n)
}
function usage(){
 const u=S.usage;
 if(u.day!==today())Object.assign(u,{day:today(),calls:0,tokens:0,manual:0});
 return u
}
function abandonPlan(){
 waitingResult=thinking=meeting=visit=null;rushGoal='';nextThink=now+9000
}
let configured=!!native?.hasAI();
function remote(){return !window.pcBackground&&prefs.remoteAuto&&configured&&!aiError}
function mindStatus(){
 if(auto&&S.danger&&!S.swim&&condition!=='faint')return rescue?'街坊救援中':'呼救中 · 原地等待';
 if(auto&&condition==='ghost')return '小幽灵 · '+(S.echo.heard?'前往灯塔':'寻找引路人');
 if(auto&&solace)return solace.id?'去找朋友倾诉':'独处一会儿';
 const left=60-usage().calls;
 if(!auto)return '由你带路';
 if(!remote()||!left)return '本地陪伴'+(left?'':' · 今日自动额度已用完');
 if(thinking)return thinking.mode==='social'?'等'+people[thinking.id][0]+'回话':'正在考虑下一步';
 return meeting?'和'+people[meeting.id][0]+'聊天 · 等待下一次调用':'在线接管 · 今日还可用 '+left+' 次'
}
function connection(id){
 if(pending[id])return '正在连接';
 return replyInfo[id]?.source||(native?.hasAI()?'已配置':'本地对白')
}
function replyStatus(id){
 if(pending[id])return '正在等回复…';
 return replyInfo[id]?.line||(native?.hasAI()?'已配置，发送后显示本次连接结果。':'可在设置里配置 AI 服务，也可以离线聊天。')
}
function mind(){
 const u=usage(),online=!!native?.hasAI();
 const rows=S.memories.map((m,i)=>'<div class="entry"><div><small>'+people[m.id][0]+' · '+new Date(m.at).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+'</small>'+esc(pierMods.memories.cleanNote(m.id,m))+'</div>'+btn('book/pin/'+i,'珍藏')+btn('forget/'+i,'忘掉')+'</div>').join('');
 const mode=mindStatus();
 openPanel('溟月的手账','<p class="paper">'+sleepInfo()+'</p><div class="trust">压力 '+pressure()+' · 信任 '+S.trust+' · '+trustName()+'　探索 '+Object.keys(S.explored).length+' 处</div><div class="planCard"><b>'+mode+'</b><p>'+esc(S.thought||'想在这里坐一会儿，听听风。')+'</p><small>今日自动请求 '+u.calls+' / 60　·　已报告 '+u.tokens+' tokens<br>手动聊天另计 · 已报告 '+u.manual+' tokens</small></div>'+
 '<div class="settingsline">在线 AI 接管'+btn('enableMind',prefs.remoteAuto?'已开启':'开启','option'+(prefs.remoteAuto?' on':''))+'</div>'+
 '<small>开启后，点「自己逛」才会自动发送附近地点、状态、关系和少量记忆。规划和居民交谈共用每天 60 次，每次至少间隔 2 分钟。失败也计次，后台不调用。夜里入睡时有余额会用当天部分足迹和重点对话写日记和心里话。手动写作单独调用。在线服务可能收费。</small>'+
 (aiError?'<p class="trouble">'+esc(aiError)+'。自动请求已暂停，本地活动继续。</p>'+btn('resumeMind','恢复自动请求'):'')+
 '<div class="row">'+btn('ai',online?'测试或修改服务':'配置 AI 服务')+btn('care','看近况')+btn('people','看关系')+'</div><h3>记在心里</h3>'+btn('archive/memory','历次记忆')+btn('archive/chat','所有聊天')+'<small>保留近期印象 · 忘掉只移除此处的印象。</small>'+(rows||'<p class="paper">等遇到值得记住的事，就写在这里。</p>'),'mind')
}
function ties(id){return S.cool[id]>clock()?'想静一静':(S.bond[id]||0)>=8?'亲近':(S.bond[id]||0)>1?'熟悉':'初识'}
function sensing(){
 const near=map.things.filter(actorPresent).filter(o=>o.id&&o.label).map(o=>[o.id,Math.hypot(o.gx-hero.x,o.gy-hero.y)]).sort((a,b)=>a[1]-b[1]).filter(([,d])=>d<=8).slice(0,6);
 return {成长倾向:temperament(),穿着:dressName(),当前心愿:S.book?.plan?.line,地点:locationName(),时间:new Date().getHours()+'时',天气:weather,附近:near.map(([k,d])=>places[k].label+Math.round(d)+'格'),生命:S.hp,饱食:fullness(),心情:S.mood,感受:feelingName(),复活休养:recovering(),压力:pressure(),正在做:poseName()||action,体力:S.energy,对玩家的信任:trustName()}
}
function playerRequest(id,q){
 const n=++serial;ticket[id]=n;pending[id]=q;emote(id,socialTone(q)<0?3:feeling(q));chat(id);
 const history=pierMods.memories.transcript(id,historyOf(id)).filter(([a,b])=>!a||!profileFact(id,a)||b===profileFact(id,a)).slice(-7).map(([a,b])=>[short(a,90),short(b,90)]);
 const role=id==='me'?{name:'溟月',状态:sensing(),街角来信:letterContext(id),作息:sleepInfo(),关系:ties(id)}:residentContext(id,q);
 const data={serial:n,...role,往事:longContext(id,q),记忆:recall(id),相关经历:lifeContext(id,q),珍藏:bestMemory(id,q).map(m=>short(m,85)),偏好:pierMods.memories.preference(id),有据见闻:pierMods.memories.context(id,q),近期:history,玩家:q};
 try{native.ask(id,JSON.stringify(data))}catch{receiveAI(id,'','请求未发出',0,n)}
 setTimeout(()=>{if(ticket[id]===n)receiveAI(id,'','等待超时',0,n)},55000)
}
function askWorld(mode,data,meta){
 const u=usage(),at=clock();
 if(!auto||!sheet.hidden||paused||document.hidden||!remote()||thinking||healthState()||u.calls>=60||at<(u.after||0))return false;
 const n=++serial;thinking={mode,n,...meta};u.calls++;u.after=at+120000;save();
 try{native.ask(mode,JSON.stringify({...data,serial:n}))}catch{receiveAI(mode,'','请求未发出',0,n)}
 setTimeout(()=>{if(thinking?.n===n)receiveAI(mode,'','服务超时',0,n)},55000);return true
}
function nearbyGoals(){
 const nearby=map.things.filter(actorPresent).filter(o=>o.id&&o.label&&o.type!=='exit'&&Math.hypot(o.gx-hero.x,o.gy-hero.y)<=9&&o.type!=='npc'&&
  ['sea','farm','spring','window','bath','table','bench','store','serve','berry','wishing','spot','pier','millwork','feed','bed','shellbay','music','dig','fountain','orchard','scope','peak'].includes(o.id));
 const friends=walkers.filter(o=>!(S.cool[o.id]>clock())).sort((a,b)=>{
  const score=o=>(map===town?Math.hypot(hero.x-o.x,hero.y-o.y):50)-Math.min(7,S.bond[o.id]||0)+(S.lastSeen[o.id]>clock()-300000?15:0);
  return score(a)-score(b)
 });
 const due=friends.find(o=>S.quests[o.id]&&S.quests[o.id]<=clock());
 const ids=['stay',due?.id,friends[0]?.id,friends[1]?.id,...nearby.slice(0,4).map(o=>o.id),S.mail,S.energy<20?'bed':'sea',fullness()<40?'store':'serve',wetSky()?'bath':'peak','berry','spot','music','wishing'];
 if(map===town)ids.push('gull','find');
 if(cake||S.berry)ids.push('eat');
 return [...new Set(ids.filter(k=>k&&!(S.cool[k]>clock())&&(!S.ready[k]||S.ready[k]<clock())))]
}
function think(){
 if(!remote()||now<nextThink||usage().calls>=60||clock()<(usage().after||0))return false;
 const ids=nearbyGoals().filter(k=>{
  if(daydream.mode==='plans'||k==='stay'||k==='eat')return true;
  if(k==='gull'||k==='find')return daydream.mode==='curious';
  const o=places[k];return o?.map===map.id&&Math.hypot(o.gx-hero.x,o.gy-hero.y)<=(daydream.mode==='quiet'?9:14)
 }),options=ids.map((k,i)=>{
  const o=places[k];if(!o)return i+({gull:'跟海鸥探路',find:'绕去发现新事物',eat:'吃点心',stay:'原地休息'})[k];
  return i+(o.type==='npc'?'找'+o.label+'聊天·'+ties(k)+(S.quests[k]?'有约':''):o.label)
 });
 return askWorld('plan',{...sensing(),记忆:recall('me'),贝壳币:cash,节奏:tempoNames[daydream.mode],想法:daydream.reason,候选:options,提示:'若选朋友，多给hello字段作为溟月问候，限20字。'}, {ids})
}
function startTrip(id,rush=false){
 if(!auto||healthState()||!places[id]||id==='bed'&&S.wakeGrace>clock())return;
 previous=id;
 if(!rush&&prefs.shellWalk&&coastalWalk(id,true))return;
 if(!rush&&pierMods.ripples?.detour?.(id))return;
 const o=places[id],dx=o.gx-hero.x,dy=o.gy-hero.y;
 if(rush&&map.id===o.map&&Math.hypot(dx,dy)>2.5&&S.hp>20){
  rushGoal=id;sprint(o.gx,o.gy,true);return
 }
 go(id,true)
}
function applyPlan(result,task){
 if(!Number.isInteger(result.pick)||!task.ids[result.pick])throw Error();
 const goal=task.ids[result.pick];
 if(S.cool[goal]>clock()||goal==='bed'&&S.wakeGrace>clock())return;
 pierMods.agenda?.suggest?.(goal);
 S.thought=short(result.thought,42)||'想去附近看看。';
 if(goal==='gull'||goal==='find'){if(!startDiscovery(goal==='gull'&&Math.random()<.3?'lost':goal))quietStop();return}
 if(goal==='stay'){quietStop();takeInView();show(S.thought);return}
 if(goal==='eat'){snack();quietStop();return}
 if(people[goal])visit={id:goal,hello:short(result.hello,36)||'今天过得怎么样？'};
 startTrip(goal,result.rush===true);show('溟月　'+S.thought,5100)
}
function snack(){
 if(cake&&preferredSnack()!=='berry'){cake--;nourish(55,'cake')}else if(S.berry){S.berry--;nourish(25,'berry')}else return false;
 log('溟月坐下来吃了点心。');playPose('sit',3800);return true
}
function meetFriend(id){
 const name=people[id][0],last=recall(id,1)[0];
 const hello=visit?.id===id?visit.hello:S.quests[id]?'我记得咱们说好再见的。':last?'上次聊得真开心，今天呢？':'今天有什么好玩的？';
 const lost=visit?.directions&&visit.id===id;
 visit=null;S.lastSeen[id]=clock();delete S.quests[id];
 meeting={id,hello};if(prefs.bubbles)speak('me',hello,5800);
 if(lost){finishMeet({reply:directions(id),invite:false});return}
 if(remote()&&usage().calls<60){
  if(!prefs.bubbles)show('溟月对'+name+'说「'+hello+'」',7500);S.thought='和'+name+'说会儿话。';save()
 }else localMeet()
}
function localMeet(){
 if(!meeting)return;
 const id=meeting.id;
 finishMeet({reply:({momo:'今天退潮，来一起找粉红色的贝壳吧。',shio:'我在听海风，灯塔上听得更清楚。',lulu:'下次一起在喷泉旁吃蛋糕吧。'})[id]||residents.find(r=>r[0]===id)?.[3]||'一起散步吧。',invite:true})
}
function finishMeet(result){
 if(!meeting)return;
 const reply=crossedRole(meeting.id,result.reply)?residentLines[meeting.id][1]:short(result.reply,68);if(!reply)throw Error();
 const {id,hello}=meeting;meeting=null;const name=people[id][0];
 const event='溟月「'+hello+'」'+name+'「'+reply+'」';
 recordDay('和'+name+'聊了一会儿。她说「'+reply+'」','chat');keep(id,event,'',true);bond(id,2);mood(4);emote(id,1);places[id].greetUntil=now+3000;playPose('wave');
 if(result.invite===true)S.quests[id]=clock()+15*60000;
 S.nextInvite=Math.max(S.nextInvite||0,clock()+6*60000);
 S.thought=result.invite===true?'记得下次再找'+name+'。':'记住了'+name+'刚刚说的话。';
 storeEntries([entry('town','street',event)]);logs.unshift(event);logs.length=Math.min(60,logs.length);conversation(id,hello,reply);quietStop();save()
}
function worldTick(){
 if(waitingResult){
  const {task,text,at}=waitingResult;waitingResult=null;
  if(now-at<120000){handleWorld(task,text,'');return true}
  if(meeting){localMeet();return true}
 }
 if(rushGoal){const id=rushGoal;rushGoal='';startTrip(id);return true}
 if(thinking)return true;
 if(meeting){
  if(!remote()||usage().calls>=60){localMeet();return true}
  const id=meeting.id;
  if(clock()>=(S.usage.after||0))askWorld('social',{...residentContext(id),回忆:recall(id,5).filter(s=>!s.startsWith('你说过「')).slice(0,2),溟月说:meeting.hello},{id});
  else if(now>poseEnd&&now>=daydream.nextPose){playPose('wave');daydream.nextPose=now+23000}
  return true
 }
 if(fullness()<25&&snack()){quietStop();return true}
 if(letterAuto()||tryLiving()||actWish())return true;
 if(now<letterRetry&&now<stopAt&&(S.letters.job?.auto||S.letters.free&&S.letters.shopping?.paid))return true;
 return think()
}
function handleWorld(task,text,error){
 if(!auto||paused||resting||bedtime||!prefs.remoteAuto||healthState())return;
 if((!sheet.hidden||camera.pan||guest||fear())&&text){
  waitingResult={task,text,at:now};return
 }
 try{
  if(!text)throw Error();
  const obj=JSON.parse(text.replace(/^```(?:json)?|```$/gi,'').trim());
  if(task.mode==='plan')applyPlan(obj,task);else finishMeet(obj)
 }catch{
  aiError=S.aiError=error||'模型没有返回有效的行动';if(meeting)localMeet();
  show(aiError+'，已切回本地陪伴。',5500)
 }
 save()
}
window.receiveAI=(id,res,error='',tokens=0,n)=>{
 if(id==='neighbors')return finishNeighborTalk(n,res,tokens);
 if(id==='diary')return finishDiary(n,res,tokens);
 if(id==='traveler')return roadReceive(n,res,error,tokens);
 const u=usage();
 if(id==='plan'||id==='social'){
  if(!thinking||thinking.n!==n||thinking.mode!==id)return;
  const task=thinking;thinking=null;u.tokens+=tokens;save();
  handleWorld(task,res,error);return
 }
 if(!pending[id]||ticket[id]!==n)return;
 const q=pending[id];delete pending[id];delete ticket[id];u.manual+=tokens;
 replyInfo[id]={source:res?'在线回复':'本地对白',line:res?'本次在线回复'+(tokens?' · '+tokens+' tokens':''):(error||'连接失败')+'，本次改用本地对白。'};
 if(crossedRole(id,res)){
  res='';replyInfo[id]={source:'本地对白',line:'这次回复与居民身份不符，已换用本地对白。'+(tokens?'本次请求 '+tokens+' tokens':'')}
 }
 const upsetReply=id==='me'&&socialTone(q)<0;
 const answer=res||(upsetReply?'听到这句话，我很难过。让我先静一会儿吧。':localLine(id,q,feeling(q)));
 settle(id,q,answer,socialTone(q)<0?3:feeling(q)||feeling(answer))
};
window.aiChanged=()=>{
 for(const [id,r] of roadPending)storeEntries([chatEntry('wander'+id,r.q,'（服务已切换）')]);
 for(const [id,q] of Object.entries(pending))storeEntries([chatEntry(id,q,'（服务已切换）')]);
 pendingPage=null;neighborRequest=null;roadPending.clear();if(sheet.dataset.open==='roadChat')roadChat(viewTravelId);
 configured=!!native?.hasAI();
 aiError='';S.aiError='';prefs.remoteAuto=false;abandonPlan();
 for(const id of allPeople){delete replyInfo[id];delete pending[id];delete ticket[id]}
 save();systemChanged();if(sheet.dataset.open==='mind')mind();if(sheet.dataset.open==='chat')chat(talkId)
};
function relationTick(){
 if(pierMods.skies?.holding?.())return;
 if(pierMods.agenda?.holding?.()||S.danger||solace||greeting?.until>now||map!==town||!sheet.hidden||walking||dash||condition||resting||stunned()||meeting||thinking||now<(relationTick.at||0))return;
 relationTick.at=now+7500;
 const o=streetResidents().find(o=>S.bond[o.id]>=8&&!(S.cool[o.id]>clock())&&Math.hypot(o.x-hero.x,o.y-hero.y)<3&&!(S.muted[o.id]>clock()));
 if(!o)return;
 S.muted[o.id]=clock()+600000;o.greetUntil=now+3000;emote(o.id,1);
 mood(2);show(o.label+'朝你挥手：「又见面啦，来一起走走？」',5400)
}
