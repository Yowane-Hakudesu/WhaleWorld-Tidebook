// Deadlines and recovery use wall time. Animations and conversations use
// foreground time. Store one episode per injury, including aid decisions.
const dangerMs=300000,healingMs=180000;
let nextSearch=0,spiritWait=0,solace=null;
function criticalTick(){
 if(S.echo||S.danger&&clock()>=S.danger.until)return;
 if(S.hp<=10){
  S.danger??={at:clock(),until:clock()+dangerMs,asked:{},cause:'unknown'};
 }else S.danger=null
}
function injured(cause,label){
 criticalTick();
 S.accident={at:clock(),cause,label};
 if(S.danger){S.danger.cause=cause;S.danger.label=label}
 const line={throw:'摔得好疼……请轻轻放我下来。',rush:'没刹住！下次我会慢点跑。',dash:'撞疼了……冲刺前先看看路，好吗？'}[cause];
 speak('me',line,5500);
 if(S.hp<=10)keep('me',cause==='throw'?'被甩出去后受了重伤。':(cause==='rush'?'赶路时':'冲刺时')+'撞到'+label+'，受了重伤。')
}
function hurtReply(cause){
 return ({throw:'已经包扎好了。屏幕那边的你，下次请轻轻放下她。',rush:'包好啦。溟月，不用那么急，慢慢来。',dash:'伤口包好了。下次冲刺前，帮她看看前面好吗？'})[cause]||'我已经替她包扎好了，先休息一会儿吧。'
}
function leftTime(until){
 const n=Math.max(0,Math.ceil((until-clock())/1000));
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
function recovering(){return !!S.convalescence&&clock()<S.convalescence.until}
function mendMood(){
 const c=S.convalescence;if(!c||S.echo)return;
 const total=clamp(Math.floor((clock()-c.at)*50/healingMs),0,50);
 if(total>c.given){mood(total-c.given);c.given=total}
 if(clock()>=c.until){
  S.convalescence=null;
  if(!troubled()&&!condition){emote('me',0);speak('me','感觉好多了。再去看看海吧。')}
 }
}
function seer(id){return id==='shio'||id===S.echo?.friend||(S.bond[id]||0)>=8}
function enterSpirit(){
 wispCallUntil=now+4200;glimmerAt=-5000;rebornAt=-5000;
 if(S.echo)return;
 const hunger=S.fullUntil+6*HOUR,injury=S.danger?.until??Infinity;
 const hurt=injury<=hunger;
 const friend=walkers.filter(o=>!(S.cool[o.id]>clock())&&(S.bond[o.id]||0)>0)
  .sort((a,b)=>S.bond[b.id]-S.bond[a.id])[0]?.id||'shio';
 S.echo={at:Math.min(hunger,injury),friend,reason:hurt?'重伤':'饥饿',heard:false};
 S.danger=null;S.calmAt=null;S.convalescence=null;S.accident=null;S.bleedUntil=0;S.cryUntil=0;
 if(!hurt){S.lostAt=S.fullUntil;trustEvent('hunger',-6)}
 keep('me','因为'+S.echo.reason+'变成了小幽灵。想让'+people[friend][0]+'听见我。');
 S.thought='去找'+people[friend][0]+'，也许能听见我。';
}
function spiritGoal(){return S.echo.heard?'scope':S.echo.friend}
function spiritClue(){
 const s=S.echo;if(!s)return '';
 const who=s.friend==='shio'?'灯塔旁的汐':people[s.friend][0]+'或灯塔旁的汐';
 return s.reason+'后化成了小幽灵。'+(s.heard?'已经得到引路的微光，去潮汐灯塔的望远镜点亮归航灯吧。':'先去找'+who+'，再去灯塔点灯。')+' 这条路不花钱。'
}
function spiritButtons(){
 return goBtn(spiritGoal(),S.echo.heard?'去灯塔点灯':'去找'+people[S.echo.friend][0])+
  btn(auto?'auto':'ghostAuto',auto?'自己带路':'让溟月自救','major')+btn('days/archive','故地回忆')
}
function ghostChat(id){
 if(id==='me')return care();
 const local=map===town&&Math.hypot(hero.x-places[id].cx,hero.y-places[id].fy)<3.5;
 if(!local)return go(id);
 if(!seer(id)){
  wispCallUntil=now+4200;speak('me',people[id][0]+'好像听不见我的声音……',4800);
  show('只有汐、引路的朋友和亲近的居民能感知小幽灵。',4500);return
 }
 openPanel(people[id][0]+' · 轻声回应','<div class="dialogue"><canvas data-actor="'+id+'"></canvas><p>溟月，我听见你了。跟着微光往灯塔走吧。</p></div><div class="row">'+btn('echo/'+id,'请她指路','major')+btn('whisper/'+id,'我有点害怕')+'</div>','ghostChat')
}
function ghostMeeting(id){
 const o=places[id];spiritWait=now+6200;
 if(!seer(id)){ghostChat(id);return}
 o.nextWalk=now+8000;
 const first=!S.echo.heard;
 S.echo.heard=true;
 if(first){glimmerAt=now;wispCallUntil=0;S.echo.guide=id;keep(id,o.label+'听见了我的声音，告诉我怎么点亮归航灯。')}
 conversation(id,'你能听见我吗？','听见啦！带着这束微光去灯塔，在望远镜旁点灯。');
 if(!prefs.bubbles)show(o.label+'听见了你。去灯塔点灯吧。',5400);
 S.thought='去潮汐灯塔，把微光放进归航灯。';save()
}
function ghostArrive(o){
 if(o.type==='npc'){ghostMeeting(o.id);return}
 if(o.id==='scope'){
  if(S.echo.heard){
   lit=true;tend('light')
  }else{show('灯芯还是暗的。先找到能听见你的朋友。');spiritWait=now+3000}
  return
 }
 speak('me','手直接穿过去了……');show(spiritClue(),5300);spiritWait=now+3800
}
function ghostTick(){
 if(now<spiritWait||!S.echo)return;
 spiritWait=now+3600;go(spiritGoal(),true)
}
function returnToLife(){
 rebornAt=now;
 const t=clock(),guide=S.echo?.guide;
 const wasAuto=auto;
 cancel();S.echo=null;S.danger=null;S.resumeAfter=false;rescue=null;solace=null;
 S.hp=72;S.energy=65;S.mood=9;S.fullUntil=t+18*HOUR;S.cryUntil=t+16000;
 S.convalescence={at:t,until:t+healingMs,given:0};
 S.upsetUntil=t+healingMs;S.withdraw=true;S.revival++;
 S.thought='终于回来了……想先找个地方安静坐坐。';
 S.wakeGrace=t+healingMs;S.supportAfter=0;S.needsFriend=false;
 if(guide)keep(guide,'借着'+people[guide][0]+'的微光，我在灯塔醒来了。');
 else keep('me','归航灯亮了。我回来了，还需要一点时间。');
 voicesOnMap.clear();
 const i=Math.round(hero.x),j=Math.round(hero.y);
 if(!free(map,i,j)){
  const safe=map.cells.filter(c=>!c.solid).sort((a,b)=>Math.hypot(a.x-i,a.y-j)-Math.hypot(b.x-i,b.y-j))[0];
  hero.x=safe.x;hero.y=safe.y
 }
 if(wasAuto)setAuto(true);
 speak('me',S.thought,6200)
}
function drift(x,y){
 const a=clamp(x,0,map.w-1),b=clamp(y,0,map.h-1);
 path=[[a,b]];walking=true;action='轻轻飘过';follow()
}
