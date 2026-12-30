// Board postings use the actual task owner. Publishing a notice never
// awards a wage, spends a coin, or touches a conversation transcript.
(() => {
'use strict';
const types={
 hire:['求职',7],shift:['招工',9],lost:['失物',14],invite:['邀约',5],
 thanks:['道谢',4],letter:['递信',4],project:['建设',11]
};
const lost=[
 ['lulu','fountain','四叶草书签','喷泉边响起水声的时候，好像有片绿叶飘走了。','石沿缝里','水纹下面','背风的草地',0],
 ['momo','sea','听潮小贝扣','那枚小贝扣的背面有一圈蓝线。我在沙滩上弯腰时把它弄丢了。','潮池底','脚印旁','树荫里',1],
 ['shio','tower','黄铜望远镜盖','我下塔时口袋突然一轻。要是看见金光，帮我看看好吗？','门框顶','木桶里','门前石阶',2],
 ['yuki','orchard','海莓花布巾','那块包果子的方巾有四个蓝角，今天早上还在田里。','浇水桶下','树梢上','小径尽头',0]
];
const plans=[
 ['momo','fountain','喷泉边听潮','想和你坐在喷泉旁，猜猜贝壳里装的是哪一片海。','水声这么近，听起来像是小鲸鱼在吹泡泡。'],
 ['lulu','bench','画一张花笺','能来广场东边的长椅吗？我带几瓣干花替你压一张信纸。','这朵最像小帆船，送给你。'],
 ['shio','sea','一起认潮线','去月牙海滩等一等退潮，看看海鸟留下几串脚印。','两串跳着走的脚印，拐到一处去了。'],
 ['bubble','pier','栈桥看鱼','想找人一起分辨小鱼背上的斑点。','看，那几只在比谁先游到桥影里。']
];
const brief=['我来看看。','先替你留心。','路上小心呀。','谢谢你来帮忙。','等天晴再碰面。','我把纸条系好了。'];
const categories=['hire','shift','lost','invite','thanks','letter','project'];
const slots=()=>pierMods.shifts?.jobList||[];
const builds=()=>pierMods.projects?.plans||[];
const box=()=>S.notices;
const item=id=>id&&Array.isArray(box()?.items)?box().items.find(x=>x?.id===Number(id)):null;
const current=()=>item(box()?.active);
const need=()=>{const p=current();return p?.kind==='hire'&&!p.closed?p:null};
const tm=t=>localDate(t).slice(5)+' '+when(t);
const daytime=()=>!guestBedtime();
const count=(n,max=1e12)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const positive=n=>count(n,8640000000000000)&&n>0;
const idle=()=>!paused&&!document.hidden&&!window.pcBackground;
const ready=()=>idle()&&pierReady()&&!auto&&!resting;


const resident=i=>people[i]?.[0]||'街坊';
const name=p=>travelName(p.i);

const hostOf=p=>p.kind==='lost'?lost[p.i][0]:p.kind==='invite'?plans[p.i][0]:p.kind==='letter'?errands[p.i][0]:'';
const doorName=k=>maps[k]?.name||places[k]?.label||'鲸鱼广场';
const base=p=>p.kind==='hire'?'inn':p.kind==='lost'?lost[p.i][1]:p.kind==='invite'?plans[p.i][1]:
 p.kind==='shift'?slots()[p.i]?.[3]:p.kind==='project'?builds()[p.i]?.[1]:p.kind==='letter'?errands[p.i][2]:'board';
const open=()=>!sheet.hidden&&sheet.dataset.open==='notices';
const serial=p=>'n-'+box().born+'-'+p.id;
const title=p=>{
 switch(p.kind){
  case 'hire':return name(p)+'想试一份工作';
  case 'shift':return slots()[p.i][0]+'招帮手';
  case 'lost':return '谁见过'+lost[p.i][2]+'？';
  case 'invite':return plans[p.i][2];
  case 'thanks':return '送一枚贝壳印章';
  case 'letter':return errands[p.i][4];
  case 'project':return builds()[p.i][2]
 }
};
const by=p=>p.mine?'溟月':p.kind==='hire'?name(p):hostOf(p)?resident(hostOf(p)):p.kind==='shift'?slots()[p.i][0]:'广场值日生';
const wording=p=>{
 switch(p.kind){
  case 'hire':return '去星灯旅舍见见'+name(p)+'，挑一个空出来的工位，陪她去试一班。她想去'+(maps[openings[lodger(p.i)?favoriteJob(lodger(p.i)):p.job]?.[0]]?.name||'镇上')+'。';
  case 'shift':return slots()[p.i][2]+'要在现场办完交班，领过的工钱不会重复发。';
  case 'lost':return resident(hostOf(p))+'的寻物笺　'+lost[p.i][3];
  case 'invite':return resident(hostOf(p))+'写道　'+plans[p.i][3];
  case 'thanks':return '在广场留言板留一张盖好贝壳章的感谢笺。把这件真事和谢意一起钉在木板上。';
  case 'letter':return errands[p.i][5]+'沿用街角来信里的同一份委托。';
  case 'project':return builds()[p.i][3]+'完工后自动收好留言。'
 }
};
let screen='',shown=0,note='',rendered='',next=0,intent=0,walkUntil=0,recall=null;
const attendance=new Map();
function valid(p){
 if(!p||!positive(p.id)||!categories.includes(p.kind)||!count(p.i)||!positive(p.at))return false;
 switch(p.kind){
  case 'hire':return p.i>0&&p.i<=S.travel.serial&&!!(p.closed||lodger(p.i));
  case 'lost':return !!lost[p.i];
  case 'invite':return !!plans[p.i];
  case 'letter':return !!errands[p.i];
  case 'project':return !!builds()[p.i];
  case 'shift':return !!slots()[p.i];
  case 'thanks':return typeof p.origin==='string'&&p.origin.length>0&&p.origin.length<=210
 }
}
function init(){
 const old=box()||{},s=S.notices={born:positive(old.born)?old.born:clock(),seq:count(old.seq)?old.seq:0,
  day:typeof old.day==='string'?old.day:'',items:[],active:0,used:[],resolved:[],bread:null};
 if(Array.isArray(old.resolved))s.resolved=[...new Set(old.resolved.filter(x=>typeof x==='string'&&/^(invite|lost)[0-3]$/.test(x)))].slice(0,8);
 if(positive(old.bread?.at)&&typeof old.bread?.uid==='string')s.bread={at:old.bread.at,uid:old.bread.uid.slice(0,210)};
 if(Array.isArray(old.used))s.used=old.used.filter(u=>typeof u==='string'&&u.length<=210).slice(0,20);
 for(const p of Array.isArray(old.items)?old.items.slice(0,20):[]){
  if(!valid(p)||item(p.id))continue;
  const row={id:p.id,at:p.at,i:p.i,kind:p.kind,mine:!!p.mine,tags:[],phase:count(p.phase,5)?p.phase:0};
  for(const key of ['picked','accepted','closed','met','started','hired','punch','returned','baseCount','seat','job','shift','release']){
   if(count(p[key],8640000000000000))row[key]=p[key]
  }
  for(const key of ['uid','origin','receipt','source','offered','shared']){
   if(typeof p[key]==='string')row[key]=p[key].slice(0,210)
  }
  if(Array.isArray(p.tags))row.tags=p.tags.filter(a=>Number.isInteger(a)&&brief[a]).slice(-4);
  if(p.id===old.active&&row.accepted&&!row.closed){
   if(row.kind==='hire'&&(!row.phase||row.phase>4||row.phase>=3&&(!openings[row.job]||![0,1].includes(row.shift)||![0,1,2].includes(row.seat)))){
    row.closed=row.release=clock()
   }else s.active=p.id
  }else if(!row.closed){delete row.accepted;row.phase=0}
  s.seq=Math.max(s.seq,p.id);s.items.push(row)
 }
 intent=0;next=0;screen='';shown=0;note='';rendered='';walkUntil=0;recall=null;attendance.clear();
 refill()
}
function canApply(v){
 return !!v?.settled&&!v.journey&&!v.outing&&!v.trial&&!v.drop&&!v.water&&!v.critical&&v.job<0&&v.vitality!==0
}
function countReplies(i){return S.letters.replies[i]?.count||0}
function incomplete(p){
 if(p.closed)return false;
 if(p.id===box().active)return true;
 if(p.kind==='project')return !pierMods.projects.finished(p.i);
 if(p.kind==='letter')return S.letters.job?.i===p.i||S.letters.posted.includes(p.i)&&!S.letters.done.includes(p.i);
 if(p.kind==='hire')return canApply(lodger(p.i));
 return true
}
function issue(kind,i=0,mine=false,origin=''){
 const s=box(),p={kind,i,at:clock(),id:s.seq+1,mine,origin,phase:0,tags:[]};
 if(!valid(p)||!incomplete(p)||s.resolved.includes(kind+i)||s.items.filter(x=>!x.closed).length>=12)return;
 const prior=s.items.find(x=>!x.closed&&x.kind===kind&&x.i===i&&(kind!=='thanks'||x.origin===origin));
 if(prior)return;
 s.seq=p.id;s.items.unshift(p);return p
}
function refill(){
 const s=box(),d=localDate(clock()),day=workDay(clock()),b=refreshBoard(),today=s.day!==d;
 if(today)s.resolved=[];
 s.day=d;
 const keep=s.items.filter(p=>p.id===s.active||!p.closed&&incomplete(p)&&(p.mine||!today));
 const closed=s.items.filter(p=>p.closed).sort((a,b)=>b.closed-a.closed||b.id-a.id).slice(0,6);
 s.items=keep.concat(closed);
 const missing=kind=>!s.items.some(p=>p.kind===kind&&(!p.closed||localDate(p.closed)===d));
 const v=S.isle.locals.find(canApply);
 if(v&&missing('hire'))issue('hire',v.id);
 if(missing('lost'))issue('lost',day%lost.length);
 if(missing('shift')&&slots().length)issue('shift',S.shifts?.ticket?.i??day%slots().length);
 if(missing('invite'))issue('invite',day%plans.length);
 const j=builds().findIndex((_,i)=>!pierMods.projects.finished(i));
 if(j>=0&&missing('project'))issue('project',j);
 const k=b.job?.i??b.posted.find(i=>!b.done.includes(i));
 if(k!=null&&missing('letter'))issue('letter',k)
}
function fact(uid){
 if(!uid)return;
 const e=bayFacts({uid,scope:'public',limit:1})[0];
 return e?.uid===uid?e:undefined
}
function proof(p,title,body,place,actors,source='',publish=false){
 return bayEvent({kind:'notice',title,body,place,actors,scope:publish?'public':'private',
  source,key:serial(p)+'-'+(publish?'closed':p.phase)})
}
function finish(p,line,where,actors,source=''){
 if(!p||current()!==p||p.closed)return false;
 p.phase=5;p.closed=clock();
 p.source=source||p.origin||p.uid||'';
 p.receipt=proof(p,'留言办妥 · '+title(p),line,where,actors,p.source,true);
 if(['hire','lost','invite','thanks'].includes(p.kind))pierMods.souvenirs?.remember?.(p.receipt);
 const s=box();s.active=0;intent=0;recall=null;
 if(s.day!==localDate(p.closed))refill();
 if(['lost','invite'].includes(p.kind)&&!s.resolved.includes(p.kind+p.i))s.resolved.push(p.kind+p.i);
 if(p.receipt&&p.kind!=='thanks'&&!s.items.some(x=>!x.closed&&x.kind==='thanks'))issue('thanks',0,false,p.receipt);
 refill();return true
}
// Completion links are accepted only from matching public facts in the
// current shift. A receipt is not a second trigger for the original reward.
function credit(kind,place,uid){
 if(!box()||!['shift','project'].includes(kind)||!uid||box().used.includes(uid))return false;
 const e=fact(uid),p=current(),t=clock();
 if(!e||e.kind!==(kind==='shift'?'shift':'construction')||e.place!==place||!e.actors.includes('hero')||t<e.stamp||t-e.stamp>5000)return false;
 const i=kind==='shift'?slots().findIndex(a=>a[3]===place):builds().findIndex(a=>a[1]===place);
 if(i<0)return false;
 if(kind==='shift'){
  const slip=S.shifts?.slips?.[0];
  if(!slip||slip.i!==i||Math.abs(slip.at-e.stamp)>2000)return false;
  if(place==='bakery'&&!box().bread)box().bread={uid,at:t}
 }else if(!pierMods.projects.finished(i))return false;
 box().used.unshift(uid);box().used.length=Math.min(20,box().used.length);
 if(!p||p.kind!==kind||p.i!==i||p.accepted>e.stamp)return false;
 const ok=finish(p,'广场的「'+title(p)+'」有了回音，'+(kind==='shift'?'溟月到场帮完了这一班。':'大家已经把工程做完了。'),place,['hero'],uid);
 if(ok)save();
 return ok
}

// Board interviews use the guest's own room and route state. No remote
// admission, teleportation or timer-based trial completion.
function reserved(v){return !!v&&need()?.i===v.id}
function belongs(v,p){return !!p&&v?.trial?.board===serial(p)}
function goal(v,t){
 const p=need();if(!p||p.i!==v.id||v.outing||v.journey||v.job>=0)return;
 const h=new Date(t).getHours();if(h<7||h>=22)return;
 if(p.phase<=2&&!v.trial)return 'inn';
 if(belongs(v,p)&&v.trial.done&&t<v.trial.holdUntil&&
    (t<v.trial.done+180000||recall?.id===p.id&&recall.until>t))return trialRoom(v.trial)
}
function together(v){
 if(!v||v.outing||v.journey||!inRoom(v)||!trialSafe(v)||!ready()||walking||dash)return false;
 const s=dailyRoutes.get(v.id);
 return !!s&&!s.nextRoom&&!s.steps.length&&s.rest<=now&&Math.hypot(s.x-hero.x,s.y-hero.y)<2.7
}
function byInn(v){
 if(!daytime()||map!==maps.inn||!together(v))return false;
 const s=dailyRoutes.get(v.id),[x,y]=station(v,'inn');
 return s.room==='inn'&&Math.hypot(s.x-x,s.y-y)<.12
}
function byDesk(v,q){
 return !!q&&together(v)&&trialAtStation(v,q,dailyRoutes.get(v.id))
}
function holdTrial(v,q){
 const p=need();
 if(!p||p.i!==v.id||!belongs(v,p))return false;
 return p.phase!==3||!byDesk(v,q)
}
function matches(v,c){
 return !!c&&!!openings[c.job]&&[0,1].includes(c.shift)&&[0,1,2].includes(c.seat)&&v?.job>=0&&c.job===v.job&&c.shift===v.shift&&c.seat===v.seat
}
// Old jobs retain their existing rules. For board hires, limit the existing
// payday calculation to one recorded arrival, even after a long absence.
function payGuard(v,t){
 const c=v.noticeClock;if(!c)return;
 if(!matches(v,c)){delete v.noticeClock;attendance.delete(v.id);return}
 const end=workDay(t)-(new Date(t).getHours()<14+6*v.shift?1:0);
 if(end<=v.paidDay)return;
 const h=new Date(c.at).getHours(),from=8+6*v.shift;
 const actual=positive(c.at)&&c.at>=c.hired&&h>=from&&h<from+6&&workDay(c.at)>v.paidDay&&workDay(c.at)<=end;
 v.paidDay=actual?end-1:end
}
function noteAttendance(t){
 const d=workDay(t);
 for(const v of S.isle.locals){
  const c=v.noticeClock;
  if(!c)continue;
  if(!matches(v,c)){delete v.noticeClock;attendance.delete(v.id);continue}
  if(c.at&&workDay(c.at)>=d||!idle()||!pierMods.shops?.onShift?.(v,openings[c.job][0])){
   attendance.delete(v.id);continue
  }
  let a=attendance.get(v.id);
  if(!a||t<a.last||t-a.last>1400||a.day!==d)a={day:d,from:now};
  a.last=t;attendance.set(v.id,a);
  if(now-a.from<3000)continue;
  c.at=t;attendance.delete(v.id);
  const p=need();
  if(p&&p.i===v.id&&c.hired===p.hired){
   p.punch=t;const line=name(p)+'已经到'+maps[openings[c.job][0]].name+'上工，等下班再领自己的工钱。';
   bayEvent({kind:'notice',key:serial(p)+'-at-'+d,title:'到岗打卡',body:line,place:openings[c.job][0],actors:[visitorId(v)]});
   if(inRoom(v))speak(visitorId(v),'工牌挂好啦。我先熟悉一下这里。',3100)
  }
  save()
 }
}
function meet(p){
 const v=lodger(p.i);
 if(p.phase!==1||!canApply(v)||!byInn(v))return feedback('要先和她在旅舍碰面。');
 p.phase=2;p.met=clock();
 const a=favoriteJob(v),m=maps[openings[a][0]];
 speak(visitorId(v),'我想去'+m.name+'试试。可以陪我走一趟吗？',4700);
 proof(p,'旅舍面谈','溟月在星灯旅舍见到'+name(p)+'，两人一起看了招工单。','inn',['hero',visitorId(v)]);
 playPose('wave',1800);commit('她愿意试一试。挑一个还有空位的地方吧。')
}
function book(p,j){
 const v=lodger(p.i);
 if(p.phase!==2||!p.met||!byInn(v)||!canApply(v)||!openings[j])return feedback('等她回来再面谈。');
 const slot=trialOpen(v,j);
 if(!slot||!trialVacant(v,slot)||!beginTrial(v,j))return feedback('已经没有空位，换一家或稍晚再来看。');
 v.trial.board=serial(p);
 Object.assign(p,{job:j,shift:v.trial.shift,seat:v.trial.seat,phase:3,started:clock()});
 save();
 if(clock()>=v.trial.start)guide(p);
 else detail(p,'工位留好了。约好开班后再一起试工。')
}
function hire(p){
 const v=lodger(p.i),q=v?.trial;
 if(!belongs(v,p)||p.phase!==3||!q.done||!byDesk(v,q)||!trialVacant(v,q)||trialExpired(q,clock()))return feedback('先一起完成试工，确认空位和留用时间。');
 if(!endTrial(v,true)||v.job!==q.job||v.seat!==q.seat||v.shift!==q.shift)return feedback('这个工位暂时无法留用。');
 p.phase=4;p.hired=clock();delete p.punch;
 v.noticeClock={job:v.job,shift:v.shift,seat:v.seat,hired:p.hired,at:0};
 attendance.delete(v.id);
 commit('已确认留用。她在班次内到岗满三秒才打卡，工资归她，下班时发。')
}
function signedIn(p,c){
 return !!c&&c.hired===p.hired&&positive(c.at)&&c.at===p.punch&&workDay(c.at)===workDay(clock())
}
function handoff(p,share){
 const v=lodger(p.i),c=v?.noticeClock;
 if(p.phase!==4||!signedIn(p,c)||!matches(v,c)||!byDesk(v,c)||!pierMods.shops.onShift(v,openings[c.job][0]))return feedback('等到上班时间，在真实工位旁交班。');
 if(share&&!box().bread)return feedback('手里还没有可分的面包。');
 const where=openings[c.job][0],place=maps[where].name;
 if(share){
  p.shared=box().bread.uid;box().bread=null;
  nourish(12);speak(visitorId(v),'面包还是暖的。你一半，我一半。',4000);
  guestMilestone(v,'和溟月分了一份海莓面包。','第一回挂上工牌时，她还给我留了半块面包。')
 }else speak(visitorId(v),'今天的交接我记住了。下回见！',4000);
 const line=name(p)+'和溟月在星灯旅舍商量过，去'+place+'完成了试工，确认留用后已到岗。'+(share?'两人交班时分了一份海莓面包。':'');
 if(finish(p,line,where,['hero',visitorId(v)])){
  playPose(share?'work':'wave',1900);
  const thought=share?'把面包掰开时，她把果酱多的那半边塞给了我。':'听见她把工牌挂上去的声音，我也跟着松了一口气。';
  S.thought=thought;recordDay(line+thought,'help');save();detail(p,'交班完成。'+thought)
 }
}
function bake(p){
 const s=box();
 if(s.bread||!pierHere('bake',1.25)||!positive(S.berry)||!positive(S.flour))return feedback('在烘焙台前用一颗自己的海莓和一袋面粉。');
 changeStock('berry',-1);S.flour--;
 s.bread={at:clock(),uid:bayEvent({kind:'notice',place:'bakery',title:'留下一块海莓面包',body:'溟月亲手把一颗海莓和一袋面粉烤成了面包。',actors:['hero']})};
 playPose('work',2400);commit('烤好了一份海莓面包，放进交班袋。')
}
function guideGuest(v,p){
 if(!v||v.journey||v.outing)return feedback('等她忙完手里的事再来。');
 if(p.phase<3){
  if(!daytime())return feedback('她在休息。早上七点以后再来面谈。');
  if(v.bed>=0)S.isle.wing=Math.floor(v.bed/6);
  const s=dailyRoutes.get(v.id)||startDayRoute(v,clock());
  if(s.goal!=='inn')destination(v,s,'inn');
  return travel(p,nearby('inn',...station(v,'inn')),'去星灯旅舍见'+name(p))
 }
 const q=v.trial||v.noticeClock;
 if(!q||!openings[q.job])return feedback('工位已经有变化，回到留言板确认。');
 const room=openings[q.job][0];
 if(q.done){
  if(!daytime())return feedback('她在休息，明早七点后再来。');
  recall={id:p.id,until:Math.min(q.holdUntil,clock()+180000)};
  const s=dailyRoutes.get(v.id)||startDayRoute(v,clock());
  if(s.goal!==room)destination(v,s,room)
 }
 travel(p,nearby(room,...trialSpot(q)),'陪'+name(p)+'去'+maps[room].name)
}
function release(p){
 const v=p.kind==='hire'?lodger(p.i):null;
 if(v&&belongs(v,p)&&v.job<0)endTrial(v);
 p.closed=p.release=clock();intent=0;
 if(box().active===p.id)box().active=0;
 if(v&&p.phase>=4&&matches(v,v.noticeClock)&&v.noticeClock.hired===p.hired){
  payday(v,clock());
  const d=workDay(clock());
  if(todayWork(v)&&(!v.noticeClock.at||workDay(v.noticeClock.at)!==d))v.paidDay=Math.max(v.paidDay,d);
  delete v.noticeClock;attendance.delete(v.id)
 }
 save();board('纸条已收好。没有额外发钱或改变职业。')
}
function investigate(p){
 if(p.kind==='hire'){
  const v=lodger(p.i);
  if(!v||p.phase<4&&v.job>=0||p.phase<3&&v.trial||p.phase===4&&(!matches(v,v.noticeClock)||p.hired!==v.noticeClock?.hired)){
   p.closed=p.release=clock();box().active=0;intent=0;
   save();return '这份安排在别处有了变化，旧约单已作废。'
  }
  if(p.phase===3&&(!belongs(v,p)||!trialVacant(v,v.trial)||trialExpired(v.trial,clock()))){
   if(belongs(v,p))endTrial(v);
   p.phase=1;recall=null;delete p.started;delete p.met;save();return '原来的预约结束了，需要再见一次面。'
  }
 }else if(p.kind==='letter'){
  const row=S.letters.replies[p.i];
  if(row?.last>=p.accepted&&row.count>p.baseCount){
   const [a,b]=errands[p.i];
   const where=typeof row.where==='string'&&maps[row.where]?.host===b?row.where:'town';
   finish(p,'溟月已经当面完成「'+title(p)+'」，回信收进了街角来信。',where,['hero',a,b]);
   save();return '回信已到，沿用原来的跑腿报酬。'
  }
 }
 return ''
}

// Use a free approach tile and re-check both actors at the handover.
function nearby(room,x,y){
 const m=maps[room];
 for(const [a,b] of [[-2,0],[2,0],[0,2],[-1,1],[1,1],[1,0],[-1,0],[0,1],[0,-1],[0,0]]){
  if(free(m,x+a,y+b))return {map:room,gx:x+a,gy:y+b}
 }
}
function travel(p,target,label,mode='visit'){
 if(!target||!idle()||!pierReady())return feedback('等这边安顿好，再去找她。');
 intent=p.id;walkUntil=now+180000;save();
 pierGuide('notices',target,{id:p.id,mode},label)
}
function arrive(o){
 const p=current();
 if(!p||p.id!==o.data?.id||!pierHere(o)||!ready())return;
 if(o.data.mode==='locker')return retire(p);
 if(o.data.mode==='oven')return detail(p,'到了烤台。确认原料后再动手。');
 detail(p,'到地方了。先看看身边，再办交接。')
}
function targetPerson(id){
 const o=places[id];
 if(o.indoors)return places['host'+id];
 return actorPresent(o)?o:null
}
function closeTo(id){
 const o=targetPerson(id);
 if(!o||map.id!==o.map||o.walk||!actorPresent(o)||!ready()||walking||dash||S.cool[id]>clock())return false;
 return Math.hypot(hero.x-o.cx,hero.y-o.fy)<3.65
}
function invitationReason(p){
 const id=hostOf(p),o=places[id];
 if(wetSky(seaWeather())||stormSky(seaWeather()))return '下雨了，等天放晴。';
 if(pierMods.circle?.sick?.(id)||goingHome(o)||!actorPresent(o))return '等她吃好饭、休息好再出门。';
 if(pierMods.shops?.duty?.(id))return '她还在当班。趁下午五点散步时约她吧。';
 if(pierBusy(id,'notices')||o.seek||o.topple||rescue?.o===o||S.cool[id]>clock())return '她手上还有事，等一等就好。';
 if(!pierReady())return '先照顾好溟月。';
 return ''
}
function pairHere(p){
 const d=places[base(p)],o=places[hostOf(p)];
 return pierHere(d,1.3)&&!invitationReason(p)&&closeTo(o.id)&&Math.hypot(o.x-d.gx,o.y-d.gy)<=3.3
}
function busy(id){
 const p=current();
 return !!p&&p.id===intent&&now<walkUntil&&id===hostOf(p)&&(p.kind==='invite'||p.kind==='lost'&&p.picked>0)
}
function step(o){
 if(!busy(o.id)||!idle()||goingHome(o)||!actorPresent(o)||pierBusy(o.id,'notices')||rescue?.o===o)return false;
 const p=current();if(p.kind==='lost')return true;
 if(invitationReason(p))return false;
 const g=places[base(p)];
 const status=pierStepTo(o,g.gx-2,g.gy,1.1);
 if(status==='here'){o.face='right';o.watchSeaUntil=now+800}
 return true
}
function guide(p){
 if(p.kind==='hire')return guideGuest(lodger(p.i),p);
 if(p.kind==='invite'&&invitationReason(p))return feedback(invitationReason(p));
 if(p.kind==='letter'){
  if(S.letters.job?.i!==p.i)return feedback('原来的送件单已经更改，请先查看街角来信。');
  return sendLetter('job')
 }
 if(p.kind==='lost'&&p.picked)return travel(p,targetPerson(hostOf(p)),'归还给'+resident(hostOf(p)));
 travel(p,base(p),doorName(base(p)))
}
function findObject(p,k){
 if(p.kind!=='lost'||p.picked||!pierHere(base(p),1.25))return feedback('得走到线索旁边才能找。');
 const a=lost[p.i];
 if(k!==a[7])return feedback(['这里只有一片落叶。','波纹下面只有小石子。','这里没有，看一看别处。'][k]||'换一处找找。');
 p.phase=2;p.picked=clock();intent=0;
 proof(p,'拾到'+a[2],'在'+doorName(base(p))+'的'+a[k+4]+'找到了'+a[2]+'。',base(p),['hero']);
 playPose('gather',2100);commit('找到了'+a[2]+'，已放入失物袋。现在去找'+resident(a[0])+'。')
}
function deliver(p){
 const id=hostOf(p);
 if(p.kind!=='lost'||!p.picked||!closeTo(id))return feedback('等她停稳，在她身边亲手归还。');
 const object=lost[p.i][2];
 const line='溟月在'+doorName(base(p))+'找回'+object+'，已经亲手还给'+resident(id)+'。';
 if(!finish(p,line,map.id,['hero',id]))return;
 p.returned=clock();bond(id,2);mood(2);
 recordDay(line,'help');speak(id,'就是它！我找了好久，谢谢你。',4600);playPose('wave');
 save();detail(p,'她收到了失物，失物袋已经空了。')
}
function join(p){
 if(p.kind!=='invite'||!pairHere(p))return feedback('等到两个人都在约好的地方再开始。');
 const [id,where,label,,answer]=plans[p.i];
 const line=resident(id)+'和溟月一起在'+doorName(where)+'碰面，赴了「'+label+'」的约。';
 if(!finish(p,line,where,['hero',id]))return;
 bond(id,2);mood(3);const l=S.book.lives[id];l.mood=Math.min(100,l.mood+3);
 recordDay(line,'friend');speak(id,answer,5000);playPose('listen',3600);
 save();detail(p,answer)
}
function seal(p){
 const e=fact(p.origin);
 if(p.kind!=='thanks'||!e||!pierHere('board',1.25))return feedback('请到留言板前，先确认那条公开记录。');
 const line='溟月在广场钉好了一张感谢笺，给「'+e.title+'」的参与者留下一枚贝壳章。';
 if(!finish(p,line,'board',['hero'],e.uid))return;
 playPose('write',2400);recordDay(line,'friend');save();detail(p,'贝壳章已经盖好，原文留在下方。')
}
function tick(){
 if(!box()||now<next||!idle())return;
 next=now+450;noteAttendance(clock());
 const p=current(),line=p?investigate(p):'';
 if(intent&&(!p||now>=walkUntil||auto||!pierReady()||
  (!todo.some(o=>o.page==='notices'&&o.data?.id===intent)&&!open()&&
   (p.kind==='invite'?!pierHere(base(p),1.3):p.kind==='lost'?!closeTo(hostOf(p)):true))))intent=0;
 if(p?.kind==='invite'&&intent===p.id&&invitationReason(p))intent=0;
 if(!open())return;
 if(screen==='detail'&&p?.id===shown)detail(p,line||note,true);
 else if(screen==='home'&&line)board(line)
}
function after(o,x,y){
 if(map!==town||!box()?.active)return;
 const p=current();
 if(!p||p.kind!=='lost'||p.picked||base(p)!==o.id)return;
 const a=x+(p.i%2?17:-18),b=y-6;
 ctx.save();ctx.fillStyle='#714921';ctx.fillRect(a-4,b-4,9,8);
 ctx.fillStyle='#f7d284';ctx.fillRect(a-3,b-3,7,6);
 ctx.fillStyle='#b85537';ctx.fillRect(a,b-3,1,6);
 ctx.fillStyle='#fff8cb';ctx.fillRect(a-2,b-2,2,1);ctx.restore();
 patch(a+4,b-8-(prefs.motion?Math.floor(Math.sin(now/320)*1.5):0),'#fffbd2')
}
function accept(p){
 const s=box();if(p.closed||current()||!incomplete(p))return detail(p,'已经有一张在办的贴，先办完或退回。');
 if(p.kind==='letter'){
  const b=refreshBoard();
  if(b.job?.i!==p.i&&(b.job||!takeLetter(p.i)))return detail(p,'有另一封信在手里，先看看街角来信。');
  p.baseCount=countReplies(p.i)
 }
 if(p.kind==='hire'&&!canApply(lodger(p.i)))return board('这位旅人已有其他安排。');
 if(p.kind==='thanks'&&!fact(p.origin))return detail(p,'这条公开记录已经不可用。');
 p.phase=1;p.accepted=clock();s.active=p.id;
 proof(p,'接下纸条','溟月在留言板接下「'+title(p)+'」。','board',['hero']);
 commit('已经夹进手账。需要停下来时可以随时合上。')
}
function inviteInn(id){
 const n=S.isle.locals.length;
 if(id){
  const w=streetGuest(+id);if(!w||!roadAlive(w))return board('她已经离开原处。');
  housingAction('shelter',String(w.id))
 }else inviteToInn();
 if(S.isle.locals.length!==n+1)return;
 const v=S.isle.locals[n];refill();
 const p=box().items.find(x=>x.kind==='hire'&&x.i===v.id&&!x.closed)||issue('hire',v.id);
 save();
 if(p)detail(p,'新住客拿到钥匙了。接单后再去旅舍面谈。')
}
function post(kind,id){
 if(!categories.includes(kind))return;
 let i=+id,origin='';
 if(kind==='thanks'){
  const e=options[+id];
  if(!e||e.scope!=='public'||!fact(e.uid))return compose('thanks','公开来源已变化，请重新选择。');
  i=0;origin=e.uid
 }
 const p=issue(kind,i,true,origin);
 if(!p)return compose(kind,'这张纸条已有安排，或木板贴满了。');
 p.uid=bayEvent({kind:'bulletin',key:serial(p),title:'贴出 · '+title(p),
  body:'溟月在广场张贴了一张'+types[kind][0]+'纸条，等人来回应。',place:'board',actors:['hero'],scope:'public',source:origin});
 save();detail(p,'已贴在本机小镇的留言板上。')
}

// All text players can pin is selected from these local templates.
let options=[];
const button=(path,label,main=false)=>btn('notices/'+path,label,main?'major':'option');
const row=(...items)=>'<div class="nbActions">'+items.filter(Boolean).join('')+'</div>';
const small=s=>'<small>'+esc(s)+'</small>';
const copy=s=>'<p>'+esc(s)+'</p>';
function lead(icon,title,line){
 return '<div class="nbBand">'+pierIcon(icon)+'<div><b>'+esc(title)+'</b>'+small(line)+'</div></div>'
}
function pane(mode,id,title,content,message='',soft=false){
 const views=[['home','木板'],['write','贴条'],['mine','在办'],['past','归档']];
 const nav=['choose','preview'].includes(mode)?'write':mode==='detail'?item(id)?.closed?'past':item(id)?.accepted?'mine':'home':mode;
 const html='<section class="noticeBook"><nav>'+views.map(([to,name])=>button(to,name,nav===to)).join('')+'</nav>'+
  (message?'<p class="nbMsg" role="status">'+esc(message)+'</p>':'')+content+row(btn('pier','小镇手账'))+'</section>';
 if(soft&&html===rendered)return;
 const scroll=soft&&open()&&mode===screen&&id===shown?sheet.scrollTop:0;
 const focus=soft?document.activeElement?.dataset?.ui:'';
 const expanded=soft&&sheet.querySelector('.nbBake[open]');
 screen=mode;shown=id;note=message;rendered=html;
 openPanel(title,html,'notices');
 if(expanded)sheet.querySelector('.nbBake')?.setAttribute('open','');
 sheet.scrollTop=scroll;
 if(focus)Array.from(sheet.querySelectorAll('button')).find(el=>el.dataset.ui===focus)?.focus({preventScroll:true})
}
function label(p){
 if(p.closed)return p.release?'已收回':'已办妥';
 if(!p.accepted)return '待接';
 if(p.kind==='hire'){
  const v=lodger(p.i);
  return p.phase===1?'去见面':p.phase===2?'挑空位':p.phase===3?v?.trial?.done?'等答复':'试工中':p.punch?'去交班':'等到岗'
 }
 if(p.kind==='lost')return p.picked?'去归还':'去寻找';
 if(p.kind==='letter')return S.letters.job?.picked?'去送信':'去取件';
 return '在办'
}
function card(p){
 return '<button class="nbPin nb'+p.kind+'" data-ui="notices/read/'+p.id+'">'+
  '<span class="nbHead">'+pierIcon(types[p.kind][1])+'<i>'+types[p.kind][0]+' · '+label(p)+'</i></span>'+
  '<b>'+esc(title(p))+'</b>'+small(by(p)+'　'+(p.closed?tm(p.closed):when(p.at)))+'</button>'
}
function callInn(compact=false){
 const v=S.travel.list.find(roadAlive);
 const available=hasInnBed(),daily=available&&(!S.isle.inviteDay||S.isle.inviteDay<localDate(clock()));
 if(compact){
  const help=v&&(available||v.critical),t=help?'checkin/'+v.id:!v&&daily?'checkin':'choose/hire';
  const label=help?(available?'免费安顿':'免费救治')+travelName(v.id):!v&&daily?'邀请旅人入住':'旅舍与救助';
  const line=help?'先照顾，再面谈':!v&&daily?'每天免费邀请一位':'看看眼下的空位';
  return '<button class="nbPin nbhire" data-ui="notices/'+t+'"><span class="nbHead">'+pierIcon(7)+
   '<i>星灯旅舍</i></span><b>'+esc(label)+'</b>'+small(line)+'</button>'
 }
 if(v)return lead(7,'旅人还在路上',v.critical?'她需要先得到救助。':'安顿之后，再听听她想做什么。')+
   row(btn('travel/bio/'+v.id,'看看'+esc(travelName(v.id))),hasInnBed()||v.critical?button('checkin/'+v.id,hasInnBed()?'免费收容':'先救治',true):'');
 if(daily){
  return lead(7,'下一班船','每天可免费邀请一位旅人入住。对方同意后，再陪她去试工。')+row(button('checkin','邀请入住',true))
 }
 return row(btn('isle/folk','看看星灯旅舍'),btn('travel','海岸旅人'))
}
function board(message=''){
 refill();const s=box(),p=current(),rows=s.items.filter(q=>!q.closed&&q!==p);
 const headline=p?'手里这张 · '+label(p):'鲸鱼广场 · '+rows.length+' 张待接';
 const link=p?'<div class="nbNow">'+card(p)+'</div>':'';
 const hire=!rows.some(q=>q.kind==='hire')&&p?.kind!=='hire';
 rows.sort((a,b)=>Number(b.kind==='hire')-Number(a.kind==='hire'));
 pane('home',0,'公共留言板',lead(13,headline,'一次办一张，中途离开也能接着做。')+link+
  (pierMods.shoals?.bulletin?.()||'')+
  '<div class="nbPins">'+(hire?callInn(true):'')+rows.map(card).join('')+'</div>'+
  row(btn('letters','街角来信'),btn('isle/folk','星灯旅舍'),btn('gazette','鲸湾日报'))+
  small('只在本机小镇流转。贴条和回话使用预写的短句，不会引用你的私人聊天。'),message);
 save()
}
function archived(){
 const rows=box().items.filter(p=>p.closed);
 pane('past',0,'收好的纸条',lead(14,'本机收存','这里留最近六张。更早的公开成果可以从鲸湾日报找。')+
  (rows.length?'<div class="nbPins">'+rows.map(card).join('')+'</div>':copy('还没有收好的纸条。'))+
  row(btn('gazette','翻翻日报')))
}
function write(){
 const explain={hire:'陪旅人找空位',shift:'请人搭把手',lost:'转贴寻物线索',invite:'约街坊碰面',thanks:'给真事留一枚章',letter:'转贴街角来信',project:'请街坊来建设'};
 pane('write',0,'贴一张纸条',lead(13,'写给镇上的人','选一张便笺，再确认张贴。只在本机显示。')+
  '<div class="pierPages">'+categories.map(k=>'<button class="pierPage" data-ui="notices/choose/'+k+'">'+pierIcon(types[k][1])+
   '<b>'+types[k][0]+small(explain[k])+'</b></button>').join('')+'</div>'+
  copy('感谢笺只能引用已公开的记录。工钱、购物账本和聊天记录不会自动写进报纸。'))
}
function compose(kind,msg=''){
 if(!categories.includes(kind))return;
 const b=refreshBoard();
 options=kind==='thanks'?bayFacts({scope:'public',limit:35}).filter(a=>['shift','construction','notice','shop','lodging','circle'].includes(a.kind)&&!a.title.includes('贝壳印章')).slice(0,8):[];
 const values=kind==='thanks'?options.map((x,i)=>i):kind==='hire'?S.isle.locals.filter(canApply).map(v=>v.id):
  kind==='shift'?slots().map((_,i)=>i):kind==='lost'?lost.map((_,i)=>i):kind==='invite'?plans.map((_,i)=>i):
  kind==='project'?builds().map((_,i)=>i).filter(i=>!pierMods.projects.finished(i)):
  [...new Set([b.job?.i,...b.posted].filter(i=>errands[i]&&(!b.done.includes(i)||i===b.job?.i)))];
 const cards=values.filter(i=>!box().resolved.includes(kind+i)).map(i=>{
  const e=kind==='thanks'?options[i]:null,p={kind,i:e?0:i,origin:e?.uid||''};
  const existing=box().items.find(r=>!r.closed&&r.kind===kind&&r.i===p.i&&(!e||r.origin===e.uid));
  const action=existing?'read/'+existing.id:'preview/'+kind+'/'+i;
  const txt=e?e.title:title(p),line=e?tm(e.stamp):kind==='hire'?maps[openings[favoriteJob(lodger(i))][0]].name:
   kind==='letter'||kind==='lost'||kind==='invite'?resident(hostOf(p))+' · '+doorName(base(p)):doorName(base(p));
  return '<button class="nbChoice" data-ui="notices/'+action+'">'+pierIcon(types[kind][1])+
   '<span><b>'+esc(txt)+'</b>'+small(line)+'</span><i>'+(existing?'已贴':'预览')+'</i></button>'
 }).join('');
 const empty=kind==='hire'?callInn():copy(kind==='thanks'?'先去帮一班工、完成工程或办好一张纸条吧。':'暂时没有待办的项目。');
 pane('choose',0,types[kind][0]+'便笺',cards||empty,msg)
}
function sourceCard(uid){
 const e=fact(uid);
 if(!e)return uid?small('这条公开记录暂时无法读取。'):'';
 return '<div class="nbEvidence"><b>'+esc(e.title)+'</b>'+small(tm(e.stamp)+' · '+doorName(e.place))+copy(e.body)+'</div>'
}
function preview(kind,i){
 const origin=kind==='thanks'?options[i]?.uid||'':'';
 const p={id:1,at:clock(),kind,i:kind==='thanks'?0:i,origin};
 if(!valid(p)||kind==='thanks'&&!fact(origin))return compose(kind,'来源已变，重新挑一张。');
 pane('preview',0,'确认张贴',lead(types[kind][1],title(p),'署名 · 溟月　仅在本机小镇公开')+
  copy(wording(p))+sourceCard(origin)+row(button('publish/'+kind+'/'+i,'确认贴出',true),button('choose/'+kind,'重新选择')))
}
function postButtons(p){
 const k=p.kind,i=p.i,a=p.id;
 if(k==='shift'){
  const t=S.shifts.ticket;
  return copy(t&&t.i!==i?'先办完手里的工牌，再接这一班。':'按原来的打工规则结算。收起面板后可以续做，交班时自动收帖。')+
   row(btn(t?'shifts/resume':'shifts/view/'+i,t?'回到手里的工牌':'到场帮工','major'))
 }
 if(k==='project')return copy('按工程簿的实际进度办，完工自动收帖。捐钱需要另行确认。')+
  row(btn('projects/view/'+i,'去工程簿','major'));
 if(k==='letter'){
  const j=S.letters.job;
  return row(j?.i===i?button('go/'+a,j.picked?'当面交给'+resident(errands[i][1]):'出发取件',true):'',btn('letters','街角来信'))
 }
 if(k==='thanks')return row(pierHere('board',1.25)?button('seal/'+a,'盖贝壳章，留在木板上',true):button('go/'+a,'到广场留言板',true));
 if(k==='lost'){
  const q=lost[i];
  if(p.picked)return copy('失物袋里有一件'+q[2]+'。换个地方也会带着。')+
    row(closeTo(q[0])?button('give/'+a,'亲手还给'+resident(q[0]),true):button('go/'+a,'去找'+resident(q[0]),true));
  return pierHere(q[1],1.25)?'<h3>在哪里找？</h3>'+row(...q.slice(4,7).map((s,j)=>button('find/'+a+'/'+j,s))):
   row(button('go/'+a,'去'+doorName(q[1])+'找找',true))
 }
 if(k==='invite'){
  const ok=pairHere(p),because=invitationReason(p);
  return copy(ok?'两个人都到了。':because||(intent===a?'已经约好，等她走过来。':'两人都到场才算赴约。'))+
   row(ok?button('join/'+a,'陪她一会儿',true):!because?button('go/'+a,'约她一起去',true):'',goBtn(hostOf(p),'去看看她'))
 }
 return position(p)
}
function oven(p){
 const s=box();
 if(s.bread)return small('交班袋里有一份海莓面包 · '+tm(s.bread.at)+' 收好。');
 return '<details class="nbBake"><summary>怎么留一份面包？</summary>'+
  copy('在烘焙坊交完一班工，会获赠一份。也可以亲手在烤台烤。交班袋只放一份，分享前不会自动消耗。')+
  row(btn('shifts/view/1','去烘焙坊帮工'),pierHere('bake',1.25)?button('bake/'+p.id,'用自己的海莓和面粉各一份烤制'):button('oven/'+p.id,'前往烤台'))+
  small('随身海莓 '+S.berry+' 颗 · 面粉 '+S.flour+' 袋')+'</details>'
}
function position(p){
 const v=lodger(p.i),id=p.id;
 if(!v)return copy('她已经离开原来的住处。');
 const guide=(text)=>button('go/'+id,text,true);
 const steps=['旅舍见面','选工位','试工','到岗交班'];
 let body='<div class="nbPath">'+steps.map((s,i)=>'<span class="'+(p.phase>i+1?'nbDone':p.phase===i+1?'nbHere':'')+'">'+s+'</span>').join('')+'</div>';
 if(v.outing||v.journey)return body+copy('她有自己的行程。等忙完再约，纸条会留在这里。')+row(btn('isle/tenant/'+v.id,'她的近况'));
 if(p.phase<=2){
  if(!daytime())return body+copy('她睡了。早上七点后再到旅舍面谈。');
  if(!byInn(v))return body+copy('两个人都到星灯旅舍后再面谈。她可能还在路上。')+row(guide(map===maps.inn?'去约好的房间':'去星灯旅舍'));
  if(p.phase===1)return body+row(button('meet/'+id,'当面聊聊工作',true));
  const preferred=favoriteJob(v);
  body+=small('试工十二秒，需两人到场。每班三个工位，试工期间没有工资。')+
   [preferred,...openings.map((_,j)=>j).filter(j=>j!==preferred)].map(j=>{
    const slot=trialOpen(v,j),[m,label]=openings[j];
    const timing=slot?(localDate(clock())===localDate(slot.start)?'今天':'明天')+' · '+shiftNames[slot.shift]:'两班都满了';
    return '<div class="nbJob"><div><b>'+maps[m].name+(preferred===j?' · 心愿':'')+'</b>'+small(label+' · '+timing)+'</div>'+
     (slot?button('book/'+id+'/'+j,slot.start<=clock()?'一起去':'预约',preferred===j):'')+'</div>'
   }).join('');
  return body
 }
 if(p.phase===3){
  const q=v.trial;
  if(!belongs(v,p))return body+copy('原工位已变，稍后重新见面。');
  const here=byDesk(v,q);
  const line=q.done?'作品已完成。留用期限到 '+tm(q.holdUntil)+'。':clock()<q.start?'预约 '+tm(q.start)+' 开始。':
   here?'在工位上一起试试。':'请陪她到工位。离开现场，进度会暂停。';
  return body+lead(9,maps[trialRoom(q)].name+' · '+openings[q.job][1],line)+
   '<progress max="100" value="'+trialProgress(v)+'"></progress>'+small(q.done?'完成 · 未录用':here?trialLabel(v):'目前完成 '+trialProgress(v)+'%')+
   row(!here&&clock()>=q.start?guide(q.done?'约她回工位':'带路去工位'):q.done&&here?button('hire/'+id,'确认留用',true):'',btn('isle/tenant/'+v.id,'她的近况'))+
   small('确认留用后，每个班次实际到岗满三秒才打卡。下班时工钱归她，未到岗不补发。')
 }
 const c=v.noticeClock,signed=signedIn(p,c),here=matches(v,c)&&byDesk(v,c)&&pierMods.shops.onShift(v,openings[v.job][0]);
 const text=!todayWork(v)?'等下个班次再到岗。':here?signed?'交班时想一起分面包吗？':'等她在工位上挂好工牌。':'去她当班的工位等她。';
 return body+lead(7,maps[openings[p.job][0]].name+' · '+shiftNames[p.shift],text)+
  small(signed?'签到 · '+tm(p.punch)+'。签到和发薪分开，已签的班次在下班时结算。':'还没打卡，不能算交班。')+
  row(!here&&todayWork(v)?guide('去工位'):here&&signed?button('handoff/'+id,'交班，不分面包'):'',
   here&&signed&&box().bread?button('share/'+id,'分一份面包并交班',true):'')+
  oven(p)
}

function feedback(msg){
 const p=current()||item(shown);
 if(p)detail(p,msg);else board(msg)
}
function commit(msg){save();feedback(msg)}
function detail(p,msg='',soft=false){
 if(!p)return board(msg);
 const a=p.id,held=p===current(),other=current();
 let body=lead(types[p.kind][1],title(p),by(p)+' · '+tm(p.at)+' · '+label(p));
 if(!p.closed)body+=copy(wording(p));
 if(p.origin)body+=sourceCard(p.origin);
 if(p.closed){
  body+=p.release?copy(p.returned?'失物已放入广场保管箱。这张纸条已收回。':'这张纸条已收回，没有办理结案。'):
   '<h3>办结记录 · '+tm(p.closed)+'</h3>'+sourceCard(p.receipt)+
    (p.source&&p.source!==p.origin&&p.source!==p.uid?'<h3>原始记录</h3>'+sourceCard(p.source):'')+row(btn('gazette','翻翻鲸湾日报'))
 }else if(held)body+=postButtons(p);
 else if(other)body+=copy('手里另有一张纸条。办妥或退回后再接。')+row(button('read/'+other.id,'查看在办',true));
 else body+=row(button('accept/'+a,'接下这张纸条',true));
 if(p.closed&&!p.release&&p.kind==='hire'&&openings[p.job]&&shiftNames[p.shift]){
  const name=maps[openings[p.job][0]].name+' · '+shiftNames[p.shift];
  const stages=[['旅舍面谈',p.met],['预约工位',p.started],['确认留用',p.hired],['实际到岗',p.punch],[p.shared?'分面包交班':'交班',p.closed]];
  body+='<h3>'+esc(name)+'</h3><div class="nbTrail">'+stages.filter(r=>positive(r[1])).map(([k,t])=>'<div><b>'+k+'</b><span>'+tm(t)+'</span></div>').join('')+'</div>';
  if(lodger(p.i))body+=row(btn('isle/tenant/'+p.i,'看她现在的班次和近况'))
 }
 if(p.uid)body+='<h3>张贴时的记录</h3>'+sourceCard(p.uid);
 body+='<h3>板上回话</h3>';
 if(p.tags.length)body+=p.tags.map(i=>'<p class="nbReply">溟月　'+brief[i]+'</p>').join('');
 if(!p.closed){
  const words=brief.map((s,i)=>p.tags.includes(i)?'':button('tag/'+a+'/'+i,s));
  if(p.tags.length<4)body+=row(...words);
  body+=small('点选即留言，最多四句。只在本机的这张纸条上显示。');
  if(held||p.mine)body+=row(button('retire/'+a,held?'退回纸条':'撤下纸条'))
 }else if(!p.tags.length)body+=small('这张纸条没有回话。');
 pane('detail',a,types[p.kind][0]+'纸条',body,msg,soft)
}
function retire(p){
 if(!p||p.closed||p!==current()&&!p.mine)return;
 const object=p.kind==='lost'&&p.picked;
 const atBox=object&&pierHere('board',1.25);
 const explain=object?atBox?'确认后把失物放进广场保管箱，留给失主自取。不会增加亲密度。':'请带着失物到广场保管箱，再确认寄存。':
  p.kind==='hire'?(p.phase===4?'她保留工作，之后按旅舍原来的班次规则处理。今天没打卡的当班不会产生工资。':
   p.phase===3?'这次预约会取消，工位将交还给店家。完成的作品会保留。':'这次约见将取消。'):
  p.kind==='letter'?'街角来信仍可继续处理，撤单不会支付报酬。':
  p.kind==='shift'?'原来的工牌将会保留，可在打工体验中继续。':'这张纸条会收进归档，没有额外报酬。';
 pane('retire',p.id,'收回纸条',lead(types[p.kind][1],title(p),explain)+
  row(object&&!atBox?button('locker/'+p.id,'去广场保管箱'):button('drop/'+p.id,atBox?'确认寄存并收回':'确认收回'),button('read/'+p.id,'先留着',true)))
}
function action(k,t,u){
 if(!k||k==='home')return board();
 if(k==='write'){refill();return write()}
 if(k==='past')return archived();
 if(k==='mine')return current()?detail(current()):board('还没有接下纸条。');
 if(k==='read')return detail(item(t));
 if(k==='choose'){refill();return compose(t)}
 if(!open())return;
 const key=['notices',k,t,u].filter(a=>a!==undefined).join('/');
 if(!Array.from(sheet.querySelectorAll('[data-ui]')).some(el=>el.dataset.ui===key))return;
 if(k==='preview')return preview(t,+u);
 if(k==='publish')return post(t,u);
 if(k==='checkin')return inviteInn(t);
 const p=item(t);
 if(!p||p.closed||shown!==p.id)return;
 if(k==='accept')return accept(p);
 if(k==='tag'&&brief[+u]&&!p.tags.includes(+u)&&p.tags.length<4){
  p.tags.push(+u);save();return detail(p,'回话已经夹好。')
 }
 if(k==='retire')return retire(p);
 if(k==='drop'&&(p===current()||p.mine)){
  if(p.kind==='lost'&&p.picked){
   if(!ready()||!pierHere('board',1.25))return retire(p);
   p.returned=clock()
  }
  return release(p)
 }
 if(p!==current())return;
 if(k==='go')return guide(p);
 if(k==='oven')return travel(p,'bake','去烤台','oven');
 if(k==='locker')return travel(p,'board','去广场保管箱','locker');
 if(!ready()||walking||dash)return feedback('先等溟月停稳再办。');
 switch(k){
  case 'find':return findObject(p,+u);
  case 'give':return deliver(p);
  case 'join':return join(p);
  case 'seal':return seal(p);
  case 'meet':return meet(p);
  case 'book':return book(p,+u);
  case 'hire':return hire(p);
  case 'handoff':return handoff(p,false);
  case 'share':return handoff(p,true);
  case 'bake':return bake(p)
 }
}
registerPier('notices',{init,action,arrive,credit,tick,busy,step,after,reserved,holdTrial,payGuard,destination:goal})
})();
