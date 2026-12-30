// One history per traveler ID. Bed numbers change as neighbors move.
const craftNames=['麦穗面包','海鸟邮戳','竹叶茶签','小鱼网结','海玻璃吊坠','手写价签','风车纸袋','绵羊毛毡','鲸骨拓印','温泉小方巾'];
const oldTrades=[
 ['白帆盐港','船上的茶水帮手','认茶香','船上风大，茶总是凉得太快。我想让那双握缆绳的手捧到热茶。'],
 ['北岸渔村','山坡上的牧童','照看幼羊','村里的羊总能找到最早开的花。我想跟它们一起找找冬天的花。'],
 ['青礁码头','补网的人','打渔结','我记得掌心被绳子勒出的印子。结要打得紧，还得让人一拉就能解开。'],
 ['回声海峡','灯塔记录员','辨认鲸声','讲一段鲸骨的来历时，我想把听到的那一声也学给大家。'],
 ['红薯山谷','山道上的小摊主','看炉火','从前我凭香气猜红薯烤熟了没有。这回想试试带麦香的面团。'],
 ['木帆船坞','船厂学徒','磨木件','我想用做船剩下的木片，刻一只小小的船，挂在谁的钥匙上。']
];
function homeEvent(v,text,kind='life'){
 if(!v||!v.settled||lodger(v.id)!==v||!text)return;
 const line=short(text,96),at=clock(),notes=v.landmarks??=[];
 if(notes[0]?.line===line&&Math.abs(at-notes[0].at)<1000)return;
 notes.unshift({at,line,kind});notes.length=Math.min(8,notes.length);
 storeEntries([entry('memory',visitorId(v),line,at)]);
 journalPage(v,guestReflection(v,kind),at);
 if(kind==='trial'||kind==='work'){
  const place=kind==='trial'&&v.trial?trialRoom(v.trial):openings[v.job]?.[0];
  if(place)reportIsland('movein',line,{place,actors:[visitorId(v)]})
 }
}
function mentorMeeting(a,b,favor){
 if(!favor||!a.settled||!b.settled||!a.partner||a.id===b.id)return;
 const x=dailyRoutes.get(a.id),y=dailyRoutes.get(b.id);
 if(!x||!y||x.room!==y.room||x.room==='inn'&&Math.floor(a.bed/6)!==Math.floor(b.bed/6)||
    Math.hypot(x.x-y.x,x.y-y.y)>4.5||[a,b].some(v=>v.water||lifting(v)||roadUpset(v)))return;
 const line=travelName(a.id)+'和'+travelName(b.id)+'在'+maps[x.room].name+'碰了面，'+['约好一起认路。','一起想办法补好袋口。','约好分一碗热汤。'][a.story%3];
 for(const [v,other] of [[a,b],[b,a]]){
  if(v.shared?.id===other.id&&v.shared.day===localDate(clock()))continue;
  v.shared={id:other.id,day:localDate(clock()),line};homeEvent(v,line,'friend')
 }
}
function craftList(v){
 return Object.keys(v.crafts||{}).filter(j=>craftNames[j]).sort((a,b)=>v.crafts[b]-v.crafts[a])
}
function homeContext(v){
 const [place,work,skill,wish]=oldTrades[v.story];
 return {来处:place,从前:work,擅长:skill,心愿:openings[favoriteJob(v)][1],原因:wish,
  住所:v.settled?guestAddress(v):undefined,近事:v.settled?lanternState(v)||undefined:undefined,试工:v.trial?trialLabel(v):undefined,作品:craftList(v).map(j=>craftNames[j]),近况:v.landmarks?.slice(0,2).map(row=>row.line)}
}
function homeReply(v,q){
 const extra=pierMods.leases?.reply?.(v,q);if(extra)return extra;
 const [place,work,skill,wish]=oldTrades[v.story],job=openings[favoriteJob(v)],pieces=craftList(v);
 if(v.settled&&/日记/.test(q))return rememberPage(v,q);
 if(/鲸尾|鱼尾|尾巴/.test(q))return v.water?'尾巴正在帮我划水。':'我也有一条蓝鲸尾呀。心里一高兴，它就先摇起来了。';
 if(/家乡|故乡|从哪|哪里来|以前做|从前做|擅长|手艺|身世/.test(q))return '我从'+place+'来，以前是'+work+'，最拿手的是'+skill+'。'+origins[v.story];
 if(/心愿|梦想|为什么想|最想做|喜欢.*工作/.test(q))return '我想在'+maps[job[0]].name+job[1]+'。'+wish;
 if(!v.settled)return '';
 const fact=lanternFact(v,q);if(fact)return fact;
 if(/做过什么|作品|纪念品|第一次做/.test(q))return pieces.length?'我在'+maps[openings[pieces[0]][0]].name+'做过'+craftNames[pieces[0]]+'。还留着呢。':'还没有自己的试工作品。想去试试'+job[1]+'。';
 if(/谁帮|朋友|认识了谁/.test(q))return (v.shared?.line||'你帮我在旅舍安了家。')+(v.helped.length?'还有'+v.helped.map(id=>people[id][0]).join('、')+'，她们分过吃的给我。':'');
 if(/试工|工作怎么样|上班吗/.test(q))return !v.trial?tenantStory(v):trialLabel(v)+'。'+(v.trial.done?'我把第一件作品收起来了。':'我会认真试试的。');
 if(/攒了多少|积蓄|存款|工资多少/.test(q))return '我做完了 '+v.shifts+' 班，攒了 '+v.savings+' 枚贝壳币。';
 
 return ''
}
function homeNav(v,page){
 const tabs=[['view','安家手账'],['jobs','试工'],['room','房间'],['chat',v.journey?'旅程':'聊天']];
 return '<nav class="innTabs">'+tabs.map(([dest,title])=>btn((dest==='room'?'room/view/':dest==='chat'?(v.journey?'lantern/voyage/':'travel/chat/'):'homebook/'+dest+'/')+v.id,title,dest===page?'picked':'option')).join('')+'</nav>'
}
function homePortrait(v){
 const [place,work,skill]=oldTrades[v.story],job=openings[v.job];
 return '<header class="innPass">'+travelIcon(v)+'<div><small>'+place+'　·　'+guestAddress(v)+'</small><b>'+travelName(v.id)+'</b><span>'+work+'　·　'+skill+'</span></div><strong>'+(job?(v.shifts>=3?'熟手':'学徒'):v.trial?v.trial.done?'待答复':'试工':'新住客')+'</strong></header>'
}
function trialCard(v){
 const p=v.trial;if(!p)return '';
 const id=v.id,station=openings[p.job];
 return '<article class="innTrial"><small>'+maps[station[0]].name+'　·　'+shiftNames[p.shift]+'　·　'+(p.auto?'自己报名':'帮忙报名')+'</small>'+
 '<b data-trial-label="'+id+'">'+esc(trialLabel(v))+'</b><div class="innTrack"><i data-trial-progress="'+id+'" style="width:'+trialProgress(v)+'%"></i></div>'+
 '<p>'+(p.done?'「'+craftNames[p.job]+'」已收进手账。岗位保留到 '+localDate(p.holdUntil).slice(5)+' '+when(p.holdUntil)+'，留任后开始计薪。':'在工位上完成 12 秒试工，做好一件'+craftNames[p.job]+'。本班结束前未完成会让出岗位。')+'</p>'+
 '<div class="innActions">'+(p.done?btn('homebook/hire/'+id,'留在这里工作','major'):btn('homebook/watch/'+id,p.start>clock()?'去看看她':'去店里看看','major'))+btn('homebook/stop/'+id,p.done?'先不留任':'取消试工')+'</div></article>'
}
function homeBook(v){
 const id=v.id,[place,work,skill,wish]=oldTrades[v.story],pieces=craftList(v),job=openings[v.job],want=openings[favoriteJob(v)];
 const events=(v.landmarks||[]).filter(e=>e.kind!=="arrival").map(e=>'<article class="postMoment"><small>'+localDate(e.at)+'　'+when(e.at)+'</small>'+esc(e.line)+'</article>').join('');
 const list=pieces.map(j=>'<article class="innKeepsake"><canvas data-workpiece="'+j+'" width="16" height="14"></canvas><small>'+maps[openings[j][0]].name+' · '+localDate(v.crafts[j]).slice(5)+'</small><b>'+craftNames[j]+'</b></article>').join('');
 openPanel('安家手账',homeNav(v,'view')+homePortrait(v)+
 '<div class="innSummary"><div><small>在镇上住了</small><b>'+Math.max(1,workDay(clock())-workDay(v.settled)+1)+' 天</b></div><div><small>已完成</small><b>'+v.shifts+' 班</b></div><div><small>个人积蓄</small><b>'+v.savings+' 枚</b></div></div>'+
 lanternStrip(v)+trialCard(v)+'<article class="innLetter"><small>从'+place+'带来的心愿</small><b>想去'+maps[want[0]].name+want[1]+'</b><p>'+wish+'</p></article>'+
 (job?'<p class="paper">'+tenantStory(v)+'</p>':v.trial?'':btn('homebook/jobs/'+id,'去选一家店试工','major'))+
 '<h3>试工作品　'+pieces.length+' / 10</h3>'+(list?'<div class="innCrafts">'+list+'</div>':'<p class="paper">试工结束后，第一件作品就会放在这里。</p>')+
 '<h3>在鲸湾的日子</h3>'+events+
 '<article class="postMoment"><canvas class="keyMoment" data-arrival="'+v.look+'-7" width="200" height="156"></canvas><small>'+localDate(v.settled)+'　入住星灯旅舍</small>'+esc(origins[v.story])+(v.rescued?' 刚来时，我在这里养好了伤。':'')+'</article>'+
 '<div class="innActions">'+btn('isle/tenant/'+id,'近况')+btn('archive/memory/'+visitorId(v),'更多回忆')+'</div>','homebook');
 showHomeIcons(id)
}
function showHomeIcons(id){
 sheet.dataset.lodger=id;travelIcons();paintArrivalArt();
 for(const canvas of sheet.querySelectorAll("[data-workpiece]"))drawTrialCraft(canvas.getContext("2d"),+canvas.dataset.workpiece,8,12)
}
function hiringPage(v){
 if(v.journey||v.outing)return lanternPage(v);
 const id=v.id,favorite=favoriteJob(v),jobs=openings.map((_,j)=>j).sort((a,b)=>Number(b===favorite)-Number(a===favorite));
 const list=jobs.map(j=>{
  const [site,work]=openings[j],slot=trialOpen(v,j);
  const timing=slot?(localDate(slot.start)===localDate(clock())?'今天':'明天')+' · '+shiftNames[slot.shift]:'两个班次都满了';
  return '<div class="innVacancy'+(j===favorite?' dreamJob':'')+'"><canvas data-workpiece="'+j+'" width="16" height="14" aria-hidden="true"></canvas><div><b>'+maps[site].name+(j===favorite?'　♡ 心愿':'')+'</b><span>'+work+'　·　'+craftNames[j]+'</span><small>'+timing+'</small></div>'+
  (slot?btn('homebook/try/'+id+'-'+j,slot.start<=clock()?'去试工':'预约',j===favorite?'major':'option'):'<b>满员</b>')+'</div>'
 }).join('');
 openPanel('试工与留任',homeNav(v,'jobs')+homePortrait(v)+
  (v.job>=0?'<p class="paper">'+tenantStory(v)+'现在有固定工作，想换一份可以重新排班。</p>':v.trial?trialCard(v):
  '<p class="innGuide">每班三席。白天可去店里做一件作品，夜间可以预约。试工不扣钱，也不计工资。完成后由你决定是否留任。</p>'+list)+
  '<div class="innActions">'+btn('isle/job/'+id,v.job<0?'直接安排工作':'换岗排班')+btn('isle/tenant/'+id,'近况')+'</div>','homeJobs');
 showHomeIcons(id)
}
function refreshTrialPanel(v){
 if(sheet.hidden)return;
 const type=sheet.dataset.open;
 if(type==='folk'){
  const top=sheet.scrollTop;housingAction('folk',sheet.dataset.floor);sheet.scrollTop=top;return
 }
 if(type==='neighbor'&&+$('lodging')?.dataset.id===v.id)return newNeighbor(v.id);
 if(+sheet.dataset.lodger!==v.id)return;
 if(type==='homebook')homeBook(v);
 if(type==='homeJobs')hiringPage(v)
}
function innLink(){
 const a=S.isle.locals,n=a.filter(v=>v.trial?.done).length;
 return btn('isle/folk','<i aria-hidden="true">✦</i><span><b>星灯旅舍</b><small>'+(n?n+' 份试工等你答复':a.length?'已入住 '+a.length+' 位 · 试工与房间':'欢迎旅人 · 住下来，找份工作')+'</small></span><strong>›</strong>','innLink')
}
function innHeader(page){
 const a=S.isle.locals,open=S.isle.autoTrial,guest=S.travel.list.find(v=>roadAlive(v)),pending=a.filter(v=>v.trial?.done);
 const action=guest?btn('travel/bio/'+guest.id,'看看'+travelName(guest.id),'major'):!hasInnBed()?'':S.isle.inviteDay>=localDate(clock())?'<small>今天已发过邀请</small>':btn('homebook/invite','邀请入住','major');
 return '<section class="innWelcome"><small>鲸湾 · 免费食宿</small><b>星灯旅舍 · '+(page+1)+' 楼</b><span>'+a.filter(v=>v.job>=0).length+' 人上工　'+a.filter(v=>v.trial&&!v.trial.done).length+' 人试工　'+pending.length+' 人等答复</span></section>'+
  lanternDirectory(page)+(action?'<div class="innSetting"><div><b>'+(guest?'旅人正在镇上':'给下一班船捎个口信')+'</b><small>'+(guest?'看过生平后，可以免费收容。':'每天可免费邀请一人直接入住。')+'</small></div>'+action+'</div>':'')+
  '<div class="innSetting"><div><b>让住客自己报名试工</b><small>每人每天最多一次，留任由你决定。关闭后已约好的试工仍然保留。</small></div>'+btn('homebook/auto/'+page,open?'已开启':'已关闭',open?'major':'option')+'</div>'+
  (pending.length?'<div class="innSetting"><b>等待留任答复</b>'+btn('homebook/jobs/'+pending[0].id,'查看'+travelName(pending[0].id))+'</div>':'')
}
function inviteToInn(){
 const a=S.isle,day=localDate(clock());
 if(a.inviteDay>=day||!hasInnBed()||S.travel.list.some(v=>roadAlive(v)))return housingAction('folk');
 if(healthState()||S.danger||shoreProblem||lift||roadAir||flight||S.swim||paused)return show('等安顿好再邀请吧。');
 newPilgrims(true);const v=S.travel.list.at(-1);
 if(!admit(v))return housingAction('folk');
 a.inviteDay=day;S.isle.wing=Math.floor(v.bed/6);save();newNeighbor(v.id)
}
function homeAction(k,t){
 if(k==='invite')return inviteToInn();
 if(k==='auto'){toggleTrials();return housingAction('folk',Number(t)||0)}
 const [id,j]=String(t).split('-').map(Number),v=lodger(id);
 if(!v)return housingAction('folk');
 if(k==='view')return homeBook(v);
 if(k==='watch'&&v.trial)return v.trial.start>clock()?visitNeighbor(v):visitTrial(v);
 if(k==='try'&&Number.isInteger(j)&&openings[j]&&!v.trial&&v.job<0)beginTrial(v,j);
 if(k==='hire'&&v.trial?.done){if(endTrial(v,true))return newNeighbor(id)}
 if(k==='stop'&&v.trial)endTrial(v,false);
 return hiringPage(v)
}
