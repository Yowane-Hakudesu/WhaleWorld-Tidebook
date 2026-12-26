// New arrivals get a larger name pool. The old serial range retains its old spelling.
const shoreNames=['乞儿','丐儿','小麦','阿满','穗穗','棉花','阿茶','小船','渔歌','春分','知夏','海盐','拾月','秋灯','木棉','潮生'];
for(const first of '初暮南北晴溪浅晚青星绵云暖听白冬鹿春雾晓竹夏月雨')
 for(const last of '荷笙笛芷棠岚羽枝铃澜葵汐禾屿霜宁梨穗雪帆'){
  const name=first+last;
  if(first!==last&&!travelerNames.includes(name))shoreNames.push(name)
 }
function harborName(id){
 const i=id-S.travel.legacyCount-1;
 return shoreNames[(i*137+S.travel.seed*31)%shoreNames.length]
}
const dailyRoutes=new Map();
let lastHousingTick=0,nextChat=0,neighborRequest=null;
const outings=['fountain','berry','sea','pier','feed','picnic','spot','orchard'];
function dayGoal(v,t){
 const d=new Date(t),h=d.getHours(),minute=h*60+d.getMinutes();
 if(todayWork(v))return openings[v.job][0];
 if(h<7||h>=20||[7,12,18].includes(h)&&d.getMinutes()<18||t-v.settled<60000)return 'inn';
 if(v.job>=0&&minute>=480+v.shift*360-2&&minute<480+v.shift*360)return openings[v.job][0];
 const slot=Math.floor((minute+v.id%11)/20);
 if((slot+v.bed)%4===0)return 'inn';
 return outings[(v.story+slot+v.id)%outings.length]
}
function station(v,goal){
 if(goal==='inn')return [[2,7],[4,8],[6,7],[8,8],[10,7],[10,11]][v.bed%6];
 if(maps[goal])return [[3,7],[6,9],[9,7]][v.seat||0];
 const o=places[goal];
 for(let i=0;i<24;i++){
  const a=(v.id*13+i)%24,x=o.gx+a%5-2,y=o.gy+Math.floor(a/5)-2;
  if(free(town,x,y))return [x,y]
 }
 return [o.gx,o.gy]
}
function startDayRoute(v,t){
 const goal=dayGoal(v,t),room=maps[goal]?goal:'town';
 const [x,y]=station(v,goal);
 const state={room,x,y,goal,steps:[],until:t+15000,at:t,rest:0};
 dailyRoutes.set(v.id,state);return restoreDrop(v,state,t)
}
function destination(v,s,goal){
 const targetRoom=maps[goal]?goal:'town';
 const dest=station(v,goal);
 s.nextRoom='';
 let target=dest;
 if(s.room!==targetRoom){
  if(s.room==='town'){
   target=[places[goal].gx,places[goal].gy];s.nextRoom=goal
  }else{target=[6,13];s.nextRoom='town'}
 }
 s.steps=astar(maps[s.room],Math.round(s.x),Math.round(s.y),...target)||[];
 s.goal=goal;
 if(!s.steps.length&&Math.hypot(s.x-target[0],s.y-target[1])>.8){
  s.nextRoom='';s.retry=clock()+15000
 }
}
function stepResidents(dt){
 for(const v of S.isle.locals){
  const s=dailyRoutes.get(v.id);
  if(lifting(v)||v.water||!s||!s.steps.length||s.rest>now)continue;
  const [x,y]=s.steps[0],dx=x-s.x,dy=y-s.y,dist=Math.hypot(dx,dy);
  const step=(1.7+v.id%5*.13)*dt;
  if(Math.abs(dx)>.01)s.left=dx<0;
  if(dist<=step){s.x=x;s.y=y;s.steps.shift()}
  else{s.x+=dx/dist*step;s.y+=dy/dist*step}
 }
}
function neighborLife(v){
 const s=dailyRoutes.get(v.id),h=new Date(clock()).getHours();
 if(tenantRoom(v)==='inn'&&(h>=22||h<7))return '熟睡';
 if(s?.rest>now)return '和邻居聊天';
 if(s?.steps.length||s?.nextRoom)return maps[s.goal]?'去'+maps[s.goal].name:'散步去'+places[s.goal].label;
 if(tenantRoom(v)==='town')return '在'+places[s.goal].label+'附近散心';
 return todayWork(v)?openings[v.job][1]:[7,12,18].includes(h)?'吃饭':'歇脚'
}
function planNeighbors(){
 const t=clock();
 for(const v of S.isle.locals){
  let s=dailyRoutes.get(v.id);
  if(!s||Math.abs(t-s.at)>180000)s=startDayRoute(v,t);
  s.at=t;
  if(lifting(v))continue;
  if(v.impact)resolveImpact(v);
  if(!v.settled)continue;
  if(v.water){paddleTraveler(v,t);s.x=v.x;s.y=v.y;s.retry=t+4500;continue}
  if(v.drop&&v.drop.retry>t)continue;
  delete v.drop;
  const goal=dayGoal(v,t);
  if(goal!==s.goal||s.retry&&s.retry<=t){s.retry=0;destination(v,s,goal)}
  if(s.steps.length||s.rest>now)continue;
  if(s.nextRoom){
   const door=places[s.room];
   s.room=s.nextRoom;
   [s.x,s.y]=s.room==='town'?[door.gx,door.gy]:[6,13];
   destination(v,s,goal);
   continue
  }
  if(s.until<=t&&s.room==='town'){
   s.until=t+20000+v.id%10*1200;
   const spot=travelSpot(s.x,s.y,[],1,3);
   if(spot)s.steps=astar(town,Math.round(s.x),Math.round(s.y),...spot)||[]
  }
 }
 if(now<nextChat||neighborRequest||!sheet.hidden||paused||document.hidden)return;
 // Rotate partners even if the player is in another room. Separate floors cannot overhear one another.
 const group=S.isle.locals.filter(v=>!lifting(v)&&!v.water&&!roadUpset(v)&&neighborLife(v)!=='熟睡'&&!dailyRoutes.get(v.id).steps.length)
  .sort((a,b)=>Number(inRoom(b))-Number(inRoom(a))||(a.lastTalk||0)-(b.lastTalk||0));
 for(const a of group){
  const p=dailyRoutes.get(a.id);
  const candidates=group.filter(g=>g!==a&&tenantRoom(g)===p.room&&(p.room!=='inn'||Math.floor(a.bed/6)===Math.floor(g.bed/6))&&Math.hypot(p.x-dailyRoutes.get(g.id).x,p.y-dailyRoutes.get(g.id).y)<4.5);
  const b=candidates.find(g=>g.id!==a.partner)||candidates[0];
  if(!b)continue;
  nextChat=now+56000;
  neighborChat(a,b);return
 }
 nextChat=now+4000
}
function neighborChat(a,b){
 const help=a.chats%3===2||!a.chats;
 const favor=help?['请教怎么认路','帮忙缝好袋口','分享一份热汤'][a.story%3]:'';
 const profile=v=>({姓名:travelName(v.id),经历:origins[v.story],近况:tenantStory(v),正在做:neighborLife(v),上次:v.social||''});
 const n=++serial,u=usage();
 neighborRequest={a,b,n,favor};
 for(const v of [a,b])dailyRoutes.get(v.id).rest=now+12500;
 if(!inRoom(a)||!inRoom(b)||!auto||!remote()||thinking||pendingPage||u.calls>=60||clock()<u.after||paused||document.hidden)return finishNeighborTalk(n,'',0);
 u.calls++;u.after=clock()+120000;save();
 try{
  native.ask('neighbors',JSON.stringify({serial:n,甲:profile(a),乙:profile(b),天气:weather,两人一起做的事:favor}));
  setTimeout(()=>finishNeighborTalk(n,'',0),50000)
 }catch{finishNeighborTalk(n,'',0)}
}
function finishNeighborTalk(n,text,tokens){
 if(neighborRequest?.n!==n)return;
 const {a,b,favor}=neighborRequest;neighborRequest=null;usage().tokens+=tokens;
 if(!lodger(a.id)||!lodger(b.id)||a!==lodger(a.id))return;
 const exchanges=[['想学着认路，能陪我走一遍吗？','好呀，我带你认认沿路的招牌。'],['能帮我缝一下袋口吗？','好，我随身带着针线呢。'],['今天的汤还热着，要来一碗吗？','好，我去拿碗，也给你拿一只。'],['下回一起去海边听潮吧。','等放晴我就来找你。']];
 let [hello,reply]=exchanges[favor?a.story%3:((a.chats||0)+a.story)%exchanges.length];
 try{
  const obj=JSON.parse(text.replace(/^```(?:json)?|```$/gi,''));
  if(short(obj.hello)&&short(obj.reply)){hello=short(obj.hello,55);reply=short(obj.reply,55)}
 }catch{}
 const line=travelName(a.id)+'　'+hello+'\n'+travelName(b.id)+'　'+reply;
 a.partner=b.id;b.partner=a.id;
 a.lastTalk=b.lastTalk=clock();
 if(favor){
  const detail=travelName(a.id)+'和'+travelName(b.id)+' · '+favor;
  a.favor=b.favor=detail;
  if(inRoom(a)&&inRoom(b))recordDay(detail,'friend')
 }
 a.social=b.social=line;a.chats=(a.chats||0)+1;b.chats=(b.chats||0)+1;
 storeEntries([entry('town','street',line)]);
 if(inRoom(a)&&inRoom(b)){
  speak(visitorId(a),hello,4600);speak(visitorId(b),reply,5000,3000)
 }
 save()
}
function visitNeighbor(v){
 S.isle.wing=Math.floor(v.bed/6);save();
 const room=tenantRoom(v);
 if(room==='town'){
  const o=tenantActor(v);
  if(map!==town)return go(dailyRoutes.get(v.id).goal);
  closePanel();cancel();route(Math.round(o.cx),Math.round(o.fy),travelName(v.id));return
 }
 if(inRoom(v)){closePanel();return welcomeNeighbor()}
 go(room)
}
function paintNeighbor(o,x,y){
 const v=o.v,s=dailyRoutes.get(v.id);
 if(v.water)return drawTraveler({...o,pose:0},x,y);
 if(roadUpset(v))return momentFrame(ctx,v.look*4+roadFrame(v),x,y,35);
 const sleep=neighborLife(v)==='熟睡',chat=s?.rest>now,walkingNow=s?.steps.length&&!chat;
 oval(x,y,9,2,'#15394d44');
 if(walkingNow){
  pilgrimSprite(ctx,v.look*6+1,x,y-Math.abs(Math.sin(now/104))*2,35,!s.left);return
 }
 const gesture=sleep?3:chat?2:todayWork(v)?(now%6000<850?1:0):2;
 if(!sleep&&!chat&&!todayWork(v)&&now%9000>1350)return pilgrimSprite(ctx,v.look*6,x,y,35,hero.x>o.cx);
 drawFrame(ctx,{key:'dawn',n:8+v.look*4+gesture,h:sleep?30:35,flip:hero.x>o.cx,lift:0},x,y)
}
