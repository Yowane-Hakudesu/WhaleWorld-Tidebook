// Every pair owns its own dispute, keepsake and reconciliation history.
function socialTurn(a,d,r,hello,reply,score){
 const A=people[a][0],D=people[d][0],n=neighborsBook[a],l=S.book.lives;
 let news='';
 if(r.dispute||r.value<0){
  hello='那天没听清你的话，我还以为你不来了。';reply='怪我没说清楚。今天一起走吧！';
  news=A+'和'+D+'说开了误会，约好下次一起散步。';r.dispute=false;score=Math.max(8,4-r.value)
 }else if(score<0||r.count%6===3){
  hello='昨天在码头等了好久，你忘记了吗？';reply='我以为说好在喷泉见……';
  r.dispute=true;score=-9;news=A+'和'+D+'记错了见面的地方，闹了点别扭。'
 }else if(r.count%3===1&&l[a].pay>=2){
  const gift=['月牙贝','干花书签','鲸歌谱','纪念邮票','海莓派','春茶','小鱼画片','星图'][residentKeys.indexOf(a)];
  l[a].pay-=2;l[d].mood=Math.min(100,l[d].mood+4);r.gift=gift;r.giver=a;
  hello='送你一份'+gift+'，昨天特意留的。';reply='原来你还记得，谢谢你！';score=7;news=A+'把'+gift+'送给了'+D+'。'
 }else news=A+'和'+D+(r.count?'又聊起了各自的日常。':'第一次聊了起来。');
 r.news=news;pairNote(a,d,news);reportIsland('street',news);
 return {hello,reply,score}
}
function linksPage(k,t){
 const pairs=[];
 for(const [i,a] of residentKeys.entries())for(const d of residentKeys.slice(i+1))pairs.push({a,d,r:relation(a,d)});
 if(k==='heal'){
  const {a,d,r}=pairs[+t]||{};
  if(r&&(r.dispute||r.value<0)&&!healthState()){
   streetTalk(places[a],places[d],false);bond(a);bond(d);recordDay('帮'+people[a][0]+'和'+people[d][0]+'解开了误会。','friend');save()
  }
 }
 const rows=pairs.map(({a,d,r},i)=>({a,d,r,i})).sort((x,y)=>Number(!!y.r.dispute)-Number(!!x.r.dispute)||(y.r.at||0)-(x.r.at||0)||x.r.value-y.r.value);
 openPanel('街坊往来',btn('circle','街坊小聚')+'<small>居民会结识、互赠小礼物，也会闹别扭。可以帮忙捎话，或等她们自己说开。</small>'+rows.map(({a,d,r,i})=>
 '<div class="tideRow twins"><canvas data-actor="'+a+'"></canvas><canvas data-actor="'+d+'"></canvas><div><b>'+people[a][0]+' × '+people[d][0]+' · '+(r.dispute?'误会':linkName(r))+'</b><small>'+esc(r.news||'还没有新消息')+(r.gift?'　留念 · '+r.gift:'')+'</small>'+btn('letters/pair/'+a+'_'+d,'共同行迹 · '+r.count)+'</div>'+((r.dispute||r.value<0)&&!healthState()?btn('isle/heal/'+i,'捎话'):'')+'</div>').join('')+backIsle(),'links')
}
// Existing job numbers 0–5 are saved as-is. Three workstations per shift.
const openings=[['bakery','烤面包'],['post','分信件'],['tea','沏花茶'],['fishery','理鱼筐'],['studio','穿珠饰'],['shop','理货架'],['mill','磨面粉'],['barn','照料小羊'],['museum','讲解展品'],['spa','叠浴巾']];
const beds=openings.length*6,shiftNames=['早班 08–14','晚班 14–20'];
function lodger(id){return S.isle?.locals.find(v=>v.id===id)}
function todayWork(v){
 const h=new Date(clock()).getHours();
 return !v.journey&&v.job>=0&&h>=8+6*v.shift&&h<14+6*v.shift
}
function tenantRoom(v){return dailyRoutes.get(v?.id)?.room||(v&&todayWork(v)?openings[v.job][0]:guestHome(v))}
function inRoom(v){return !!v&&!v.journey&&tenantRoom(v)===map.id&&(map.id!=='inn'||(guestPackage(v)||v.bed<0||Math.floor(v.bed/6)===S.isle.wing))}
function tenantActor(v){
 const state=dailyRoutes.get(v.id);
 const [x,y]=state?[state.x,state.y]:todayWork(v)?[[3,7],[6,9],[9,7]][v.seat]:station(v,guestHome(v));
 const bed=(v.home||maps[state?.room]?.loft)&&state?.room===guestHome(v)&&!roadUpset(v)&&neighborLife(v)==='熟睡'&&maps[state.room].things.find(o=>o.type==='bed');
 return {v,id:visitorId(v),type:'lodger',cx:bed?bed.cx:x,fy:bed?bed.fy:y,gx:x,gy:y,w:1,label:travelName(v.id),sleeping:!!bed}
}
function welcomeNeighbor(){
 const v=S.isle?.locals.find(inRoom);
 if(!v||neighborLife(v)==='熟睡')return;
 speak(visitorId(v),map.lantern===v.home&&v.home?'欢迎来'+homeTitle(v)+'，坐一会儿吧！':todayWork(v)?'今天轮到我'+openings[v.job][1]+'啦！':v.job<0?'今晚终于有地方睡啦！':'下班了，来坐坐呀！')
}
function tenantStory(v){
 if(v.journey)return '我正在'+passagePlaces[v.journey.place][0]+'旅行。';
 if(v.trial)return '我住在'+homeTitle(v)+'。'+trialLabel(v)+'。';
 const job=openings[v.job];
 return job?'我在'+maps[job[0]].name+job[1]+'，上'+shiftNames[v.shift]+'，下班就回'+homeTitle(v)+'。':'我住在'+homeTitle(v)+(v.home?'。':'，饭菜是免费的。')+'想试试'+openings[favoriteJob(v)][1]+'。'
}
function favoriteJob(v){return [2,7,3,8,0,4][v.story]}
function settleInvite(v){
 if(!roadAlive(v)||v.settled)return '';
 if(!hasInnBed())return '<small>旅舍暂时住满了，重伤旅人仍可免费急救。</small>'+(v.critical?btn('isle/shelter/'+v.id,'免费急救','major'):'');
 return '<div class="row">'+btn('isle/shelter/'+v.id,v.critical?'免费收容并救治':'免费收容','major')+(!v.water&&!v.critical?btn('isle/job/'+v.id,'帮她在小镇安家'):'')+'</div><small>旅舍包食宿，入住后不再有离世纪时，可随时找工作。</small>'
}
function canMoveIn(v){return v&&!v.settled&&roadAlive(v)&&!v.water&&!v.critical&&!v.impact&&!roadAir&&!lift&&!healthState()&&map===town&&Math.hypot(hero.x-v.x,hero.y-v.y)<3.3&&v.fed>0&&!roadUpset(v)}
function admit(v){
 const a=S.isle.locals,i=S.travel.list.indexOf(v);
 if(i<0||!roadAlive(v)||v.settled||v.impact||roadAir?.v===v||lift?.passenger===v||!hasInnBed())return false;
 S.travel.list.splice(i,1);voicesOnMap.delete(visitorId(v));roadPending.delete(v.id);
 Object.assign(v,{settled:clock(),bed:innGuests().length,job:-1,visits:0,path:[],talking:null,line:'钥匙我会好好收着。谢谢你！',rescued:!!v.critical,vitality:100,fright:0,dazed:0,unsettled:0,savings:0,shifts:0});
 for(const k of ['until','water','critical','naturalUntil','cause','beach','former','farewell','drop'])delete v[k];
 a.push(v);const note=travelName(v.id)+(v.rescued?'得到了救治，':'')+'住进星灯旅舍。';
 keep('me',note);recordDay(note,'movein',{place:'inn',actors:[visitorId(v)],text:travelName(v.id)+'住进星灯旅舍。'},'inn-'+ v.id);
 homeEvent(v,note,'arrival');return true
}
// Count completed local shifts without replaying each offline day.
function workDay(t){const d=new Date(t);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
function payday(v,t){
 if(v.job<0)return;
 pierMods.notices?.payGuard?.(v,t);
 const end=workDay(t)-(new Date(t).getHours()<14+6*v.shift?1:0);
 if(v.journey){const last=Math.min(t,v.journey.backAt);v.paidDay=Math.max(v.paidDay,workDay(last)-(new Date(last).getHours()<14+6*v.shift?1:0));return}
 if(end<=v.paidDay)return;
 const n=end-v.paidDay,training=Math.min(n,Math.max(0,3-v.shifts));
 v.savings+=n*(v.job===favoriteJob(v)?12:10)+(n-training)*4;v.shifts+=n;v.paidDay=end;
 if(v.shifts===n)homeEvent(v,'第一笔工钱来自'+maps[openings[v.job][0]].name+'。',v.shifts>=3?'payFirst':'pay');
 if(v.shifts>=3&&v.shifts-n<3)homeEvent(v,'做满三班，下一班起能多领 4 枚贝壳币了。','pay')
}
function loadHousing(){
 dailyRoutes.clear();nextChat=now+18000;neighborRequest=null;
 const a=S.isle;a.wing??=0;
 a.locals.forEach((v,i)=>{
  v.bed??=i;v.shift??=0;v.seat??=0;v.savings??=0;v.shifts??=0;
  v.paidDay??=workDay(clock())-1;
 });
 loadLantern();for(const v of a.locals)payday(v,clock());loadTrials()
}
function freeSeat(job,shift,except){
 return [0,1,2].find(i=>!S.isle.locals.some(v=>v!==except&&(
  v.job===job&&v.shift===shift&&v.seat===i||
  v.trial?.job===job&&v.trial.shift===shift&&v.trial.seat===i
 )))
}
function assignJob(v,j,shift,seat){
 if(v.journey||v.outing)return;
 const id=v.id;
 const t0=clock();payday(v,t0);
  // A new assignment changes the destination, not the current position.
  const state=dailyRoutes.get(v.id);if(state){state.rest=0;state.retry=t0}
  Object.assign(v,{job:j,shift,seat,paidDay:Math.max(v.paidDay??-Infinity,workDay(t0)-(new Date(t0).getHours()<14+shift*6?1:0))});
 const line=travelName(id)+'在'+maps[openings[j][0]].name+'上'+shiftNames[shift]+'。';
 recordDay(line,'movein',{place:openings[j][0],actors:[visitorId(v)]});homeEvent(v,line,'job')

}
function jobBoard(v){
 const id=v.id;
 const rows=openings.map(([m,name],j)=>{
  const best=j===favoriteJob(v);
  return '<div class="tideRow"><div><b>'+maps[m].name+'</b><small>'+name+(best?' · 心愿':'')+' · '+(best?12:10)+' 币</small></div>'+[0,1].map(s=>{
   const label=s?'晚班':'早班';
   return v.job===j&&v.shift===s?'<small>当前'+label+'</small>':freeSeat(j,s,v)==null?'<small>'+label+'满</small>':btn('isle/hire/'+id+'-'+j+'-'+s,label,best?'major':'')
  }).join('')+'</div>'
 });
 const first=favoriteJob(v);rows.unshift(...rows.splice(first,1));
 openPanel('给'+travelName(id)+'介绍工作',(v.trial?'<p class="paper">直接安排工作会结束当前试工并释放预约，已完成的作品仍会保留。</p>':'')+'<p class="paper">早班 8–14 点，晚班 14–20 点。每班招 3 人。下班后工资归她自己，做满 3 班后每班多 4 币。换岗保留资历，从新班次算起。</p>'+rows.join('')+btn('travel/bio/'+id,'返回'),'jobs')
}
function housingAction(k,t){
 const [id,j,shift=0]=String(t).split('-').map(Number),a=S.isle.locals,v=travelById(id);
 if(k==='tenant')return newNeighbor(id);
 if(k==='visit'&&lodger(id))return visitNeighbor(v);
  if(k==='drop'&&lodger(id)){
  if(!healthState()&&inRoom(v)&&v.lastVisit!==localDate(clock())){
   v.lastVisit=localDate(clock());v.visits++;mood(4);earn(6);
   const note='探望了'+travelName(id)+'，收到了她攒的 6 枚贝壳币。';recordDay(note,'friend');keep('me',note);save()
  }return newNeighbor(id)
 }
 if(k==='shelter'){
  if(!hasInnBed()&&v?.critical&&roadAlive(v)){
   Object.assign(v,{vitality:100,critical:false,dazed:0,until:Math.max(v.naturalUntil||0,clock()+305000),wait:clock()+3500});
   delete v.cause;delete v.naturalUntil;save();return travelPanel(id,'伤已经处理好了。旅舍满员，她会继续在镇上歇脚。')
  }
  if(!admit(v))return travelPanel(id,!hasInnBed()?'旅舍暂时住满了。':'暂时无法办理入住。');
  save();return newNeighbor(id)
 }
 if(k==='job'||k==='hire'){
  if(v?.journey||v?.outing)return lanternPage(v);
  if(!lodger(id)&&!canMoveIn(v))return travelPanel(id,'先免费收容就能选工作。也可以走到她身边，送份吃的，等她安心下来。');
  if(k==='job'||!openings[j]||![0,1].includes(shift)||v.job===j&&v.shift===shift)return jobBoard(v);
  const seat=freeSeat(j,shift,v);if(seat==null)return jobBoard(v);
  if(!lodger(id)&&!admit(v))return travelPanel(id,'旅舍暂时住满了。');
  delete v.trial;assignJob(v,j,shift,seat);save();return newNeighbor(id)
 }
 const guests=innGuests(),page=Number.isInteger(id)?clamp(id,0,Math.max(0,Math.ceil(guests.length/6)-1)):0;
 openPanel('星灯旅舍　'+guests.length+' / '+beds,innHeader(page)+'<div class="row">'+btn('travel','去旅人名册','major')+(page?btn('isle/folk/'+(page-1),'上一层'):'')+(guests.length>page*6+6?btn('isle/folk/'+(page+1),'下一层'):'')+'</div>'+
 guests.slice(page*6,page*6+6).map(v=>'<div class="tideRow">'+travelIcon(v)+'<div><b>'+travelName(v.id)+' · '+(v.bed+1)+' 号房</b><small>'+(v.journey?lanternState(v):v.trial?trialLabel(v):maps[tenantRoom(v)].name+' · '+neighborLife(v))+'</small></div>'+btn('isle/tenant/'+v.id,'近况')+'</div>').join('')+backIsle(),'folk');sheet.dataset.floor=page;travelIcons()
}
function newNeighbor(id){
 const v=lodger(id);if(!v)return housingAction('folk');
 payday(v,clock());
 const vLoc=tenantActor(v);
 const m=tenantRoom(v),job=openings[v.job],here=inRoom(v)&&(m!=='town'||Math.hypot(vLoc.cx-hero.x,vLoc.fy-hero.y)<3),wing=Math.max(0,Math.floor(v.bed/6));
 const visit=v.journey?btn('lantern/voyage/'+id,'查看旅程','major'):here?v.lastVisit===localDate(clock())?'<small>今天已经见过啦</small>':btn('isle/drop/'+id,'坐坐 · 收下回礼','major'):btn('isle/visit/'+id,m==='town'?'去找她':'去'+maps[m].name,'major');
 const work=job?maps[job[0]].name+' · '+job[1]+'　'+shiftNames[v.shift]:v.trial?'试工 · '+maps[trialRoom(v.trial)].name:'想去'+maps[openings[favoriteJob(v)][0]].name+openings[favoriteJob(v)][1];
 const past=origins[v.story]+'<br>'+travelTime(v.settled)+(v.rescued?' 受伤后获救安家。':' 安家。')+(v.fed>(v.aidFrom?1:0)?'还记得你分的 '+(v.fed-(v.aidFrom?1:0))+' 份食物。':'')+(v.helped.length?'当年帮过我的还有'+v.helped.map(k=>people[k][0]).join('、')+'。':'')+(v.rough?'摔落的经历也留在了记忆里。':'');
 openPanel(travelName(id)+' · 新邻居',homeNav(v,'')+
  '<section id="lodging" data-id="'+id+'" data-room="'+m+'">'+homePortrait(v)+'</section>'+
  '<article class="innLetter"><small>现在 · '+esc(neighborLife(v))+'　探访 '+v.visits+' 天</small><b>'+work+'</b>'+
  ('<p>'+guestAddress(v)+' · 已做 '+v.shifts+' 班 · 个人积蓄 '+v.savings+' 币</p>')+
  (v.favor?'<p>'+esc(v.favor)+'</p>':'')+(v.social?'<p>'+esc(v.social)+'</p>':'')+'</article>'+
  trialCard(v)+lanternStrip(v)+'<div class="innActions">'+visit+(!v.outing&&!v.journey?btn('isle/job/'+id,job?'换岗排班':'介绍工作'):'')+'</div>'+
  '<p class="paper">'+past+'</p><div class="innActions">'+btn('archive/town','街坊闲聊')+btn('isle/folk/'+wing,'回旅舍名册')+'</div>','neighbor');
 travelIcons()
}
