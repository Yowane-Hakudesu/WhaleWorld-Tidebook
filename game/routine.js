// Schedule windows use the phone's local calendar. Only an occupied bed
// starts the sleep timer. Manual naps keep the short animation.
let bedtime=null,checkRoutineAt=0,guest=null,startled=null;
function atMinute(day,m){
 const d=new Date(day);d.setHours(0,m,0,0);return +d
}
function rhythm(t=clock()){
 const d=new Date(t),day=atMinute(t,0);
 const eve=d.getHours()<12?atMinute(day,-1440):day;
 const k=Math.floor(eve/86400000),n=Math.floor(day/86400000);
 return {night:atMinute(eve,1335+Math.floor(seed(k,7)*62)-(S.energy<30?45:0)),
  morning:atMinute(eve,1440+400+Math.floor(seed(k,3)*70)-(pierMods.agenda?.early?.(eve)||0)),
  noon:atMinute(day,750+Math.floor(seed(n,9)*80)),nap:seed(n,12)<.55}
}
function sleepDue(t=clock(),planning=auto){
 if(!planning||S.wakeGrace>t||S.ready.sleepBonus>t)return;
 const r=rhythm(t);
 if(t>=r.night&&t<r.morning-15000&&S.sleptNight!==r.morning)return {kind:'夜眠',until:r.morning};
 if(t>=r.noon&&t<r.noon+35*60000&&(r.nap||S.energy<45)&&S.sleptNoon!==r.noon)return {kind:'午睡',until:t+18*60000,noon:r.noon};
 if(S.energy<16)return {kind:'补觉',until:t+5*60000}
}
function timeLabel(t){return new Date(t).toTimeString().slice(0,5)}
function sleepInfo(){
 const r=rhythm(),s=S.slumber;
 return s?s.kind+'中，预计 '+timeLabel(s.until)+' 醒来。':bedtime?'正在回小屋睡觉。':'我一般 '+timeLabel(r.night)+' 左右回家睡，早上 '+timeLabel(r.morning)+' 左右醒来。累了会早些睡，午后偶尔也会打个盹。'
}
function planSleep(){
 if(bedtime&&walking)return true;
 if((now<checkRoutineAt&&!(S.energy<16&&now>=stopAt))||meeting||outing?.ask||guest||stunned()||condition||!sheet.hidden)return false;
 checkRoutineAt=now+1500;
 const plan=sleepDue();if(!plan)return false;
 bedtime=plan;abandonPlan();outing=bird=null;startTrip('bed');
 if(!walking){bedtime=null;checkRoutineAt=now+18000;return false}
 S.thought=plan.kind==='夜眠'?'天晚啦，我要回小屋睡了。':'有点困，回去眯一会儿。';
 speak('me',S.thought);action='回家睡觉';return true
}
function startSleep(plan){
 const t=clock();
 S.slumber={...plan,at:t,until:Math.max(t+15000,plan.until)};
 if(plan.kind==='夜眠')S.sleptNight=plan.until;
 if(plan.noon)S.sleptNoon=plan.noon;
 bedtime=null
}
function finishSleep(natural){
 const s=S.slumber;if(!s)return;
 if(natural&&resting?.scheduled)pierMods.agenda?.woke?.(s);
 delete S.slumber;
 S.wakeGrace=clock()+(natural?5:30)*60000;
 if(natural){
  S.energy=Math.max(S.energy,s.kind==='夜眠'?100:70);
  S.thought=s.kind==='夜眠'?'睡饱啦，开窗听听今天的海风。':'这一觉真舒服。';
  if(!condition)speak('me',S.thought)
 }
}
function restoreSleep(d){
 bedtime=null;checkRoutineAt=now+10000;
 if(!d||!auto||condition){delete S.slumber;return d?.at}
 const t=clock();
 if(!S.slumber&&prefs.away&&t-d.at>900000){
  const r=rhythm(t);
  if(t>=r.night&&r.morning>d.at&&S.sleptNight!==r.morning&&!(S.wakeGrace>Math.max(r.night,d.at))){
   startSleep({kind:'夜眠',until:r.morning});S.slumber.at=r.night;S.slumber.until=r.morning
  }
 }
 if(!S.slumber)return d.at;
 const s=S.slumber;
 walking=false;dash=null;todo=[];path=[];action='';
 map=home;hero.x=places.bed.gx;hero.y=places.bed.gy;follow();
 if(t>=s.until){finishSleep(true);return s.until}
 beginRest('bed');resting.at=now-Math.min(t-s.at,6000);resting.earned=!!s.earned;
 return t
}
function pressure(t=clock()){
 return Math.max(0,(S.strain||0)-Math.floor(Math.max(0,t-(S.strainAt||t))/180000))
}
function strain(delta){
 const t=clock();
 if(delta<0&&S.reliefAt>t)return;
 if(delta<0)S.reliefAt=t+90000;
 S.strain=clamp(pressure(t)+delta,0,100);S.strainAt=t;
 if(delta<0){startled=null;return}
 if(S.strain>=40){
  const freeze=S.strain>=70;
  startled={at:now,end:now+(freeze?8500:5600),freeze,pending:!sheet.hidden};
  S.thought=freeze?'我先闭上眼，假装自己是一条小咸鱼……':'有点害怕，我想缓一缓。';
  if(!resting&&!walking&&!dash)speak('me',S.thought);
  if(!S.visitAfter||S.visitAfter<t)S.needsFriend=true
 }
}
function fear(){
 return startled&&now<startled.end&&!walking&&!dash&&!stunned()&&!resting&&!lift&&!flight&&(!condition||condition==='sad')
}
function guestTick(dt){
 if(map===home&&guest&&condition==='hurt')return;
 if(map!==home||condition&&condition!=='sad'){guest=null;return}
 if(!guest){
  if(solace||(auto||condition==='sad')&&S.withdraw||!S.needsFriend||walking||resting||dash||lift||flight||!sheet.hidden||S.visitAfter>clock())return;
  if(pressure()<25){S.needsFriend=false;return}
  const id=bestFriend(),o=places[id];
  const x=Math.round(hero.x),y=Math.round(hero.y);
  const spot=[[2,0],[-2,0],[2,1],[-2,1],[2,-1],[-2,-1],[0,2],[0,-2]]
   .map(([dx,dy])=>[x+dx,y+dy]).find(([a,b])=>b<13&&free(home,a,b));
  if(!spot)return;
  const standing=cell(home,x,y);
  const was=standing?.solid;
  if(standing&&y<13)standing.solid=true;
  let path;
  try{path=astar(home,6,13,spot[0],spot[1])}
  finally{if(standing)standing.solid=was}
  if(!path)return;
  guest={id,cx:6,fy:13,path,face:'back',at:now};
  S.needsFriend=false;S.visitAfter=clock()+20*60000;
  speak(id,'溟月，我进来陪你坐一会儿。');
  keep(id,o.label+'来鲸鱼小屋看我了。');save()
 }
 const a=guest;
 if(walking||resting||dash||lift||flight)sendHome(a);
 if(a.path.length){
  const [x,y]=a.path[0],dx=x-a.cx,dy=y-a.fy,len=Math.hypot(dx,dy),step=dt*3;
  a.face=travelFace(a.path,a.cx,a.fy,a.face);
  if(len<=step){a.cx=x;a.fy=y;a.path.shift()}else{a.cx+=dx/len*step;a.fy+=dy/len*step}
  a.step=(a.step||0)+step*2;return
 }
 if(a.leaving){guest=null;return}
 if(a.ripples)return pierMods.ripples?.visitSeat?.(a,dt);
 if(!a.sat){
  a.sat=now;a.face=hero.x<a.cx?'left':'right';
  speak(a.id,'不用勉强自己说话，我在这儿。',5300);
  if(!condition)playPose('sit',17000);
  stopAt=now+20000
 }
 if(!a.replied&&now-a.sat>4700){
  a.replied=true;speak('me','谢谢你。我们就这样坐一会儿吧。',5800);
  strain(-12);bond(a.id,2);if(!condition)mood(3);save()
 }
 if(now-a.sat>16800)sendHome(a)
}
function sendHome(a){
 if(a.leaving)return;
 a.leaving=true;a.path=astar(home,Math.round(a.cx),Math.round(a.fy),6,13)||[];
 if(a.sat)speak(a.id,'下次再来找你。')
}
function drawGuest(a,x,y){
 if(map.host===a.id&&townCostumes.actorIn(ctx,a.id,x,y,a.face,true))return;
 const seated=!!a.sat&&!a.leaving;
 const [key,n,h]=costumes[a.id],side=['left','right'].includes(a.face);
 const i=n+(side?4:a.face==='back'?8:0)+(seated?3:Math.floor(a.step||0)%4);
 ctx.save();oval(x,y,10,2,'#20426045');
 const teaIndex=['momo','lulu','shio','rin','yuki','nana','bubble','sora'].indexOf(a.id);
 if(seated){oval(x,y-1,14,4,brown);oval(x,y-2,13,4,'#eba672');oval(x,y-3,12,3,cream)}
 const f=seated?{key:'tea',n:teaIndex,h:34,flip:a.face==='right',lift:2}:{key,n:i,h,flip:a.face==='right',lift:0};
 if(prefs.model==='pixel'||!drawFrame(ctx,f,x,y))
  person(x,y,a.id,a.face);
 ctx.restore()
}
