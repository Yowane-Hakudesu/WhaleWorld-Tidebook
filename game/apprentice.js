// A trial reserves a workstation. The paid shift begins only after acceptance.
const trialSeconds=12;
let nextApplication=0,nextTrialHud=0,lastTrialFrame=0;
const trialRoom=q=>openings[q.job][0];
const trialSpot=q=>[[3,7],[6,9],[9,7]][q.seat||0];
const trialExpired=(q,t)=>t>=(q.done?q.holdUntil:q.end);
const trialPresent=(q,t)=>q&&t>=q.start&&t<q.end&&(!q.done||t<q.done+45000);
const trialProgress=v=>v?.trial?Math.min(100,Math.floor(100*v.trial.progress/trialSeconds)):0;
function trialVacant(v,q){
 return !S.isle.locals.some(a=>a!==v&&[a,a.trial].some(b=>b&&b.job===q.job&&b.shift===q.shift&&b.seat===q.seat))
}
function loadTrials(){
 const t=clock(),a=S.isle;
 a.autoTrial??=false;nextApplication=now+6000;nextTrialHud=0;lastTrialFrame=t;
 // Older residents can inherit the same default seat when an old save
 // omitted seat numbers. Keep all valid assignments before filling gaps.
 const seats=new Set(),missing=[];
 for(const v of a.locals)if(v.job>=0){
  const key=[v.job,v.shift,v.seat].join('/');
  if(![0,1,2].includes(v.seat)||seats.has(key))missing.push(v);
  else seats.add(key)
 }
 for(const v of missing){
  const prefix=v.job+'/'+v.shift+'/';
  const seat=[0,1,2].find(i=>!seats.has(prefix+i));
  if(seat!=null){v.seat=seat;seats.add(prefix+seat)}
 }
 for(const v of a.locals){
  v.crafts??={};
  const q=v.trial;if(!q)continue;
  const key=[q.job,q.shift,q.seat].join('/');
  if(v.job>=0||!openings[q.job]||![0,1].includes(q.shift)||![0,1,2].includes(q.seat)||
     !(q.start<q.end&&q.end<q.holdUntil)||trialExpired(q,t)||seats.has(key)){
   delete v.trial;continue
  }
  q.progress=q.done?trialSeconds:clamp(+q.progress||0,0,trialSeconds);
  seats.add(key)
 }
}
function trialOpen(v,job,t=clock()){
 if(v?.journey||v?.outing||!v?.settled||lodger(v.id)!==v||v.job>=0||v.trial||!Number.isInteger(job)||!openings[job])return null;
 // Local midnights keep the schedule correct on a daylight-saving transition.
 for(const day of [0,1])for(const shift of [0,1]){
  const minute=day*1440+480+shift*360,end=atMinute(t,minute+360);
  if(t>end-120000)continue;
  const seat=freeSeat(job,shift,v);
  if(seat!=null)return {job,shift,seat,start:atMinute(t,minute),end,holdUntil:atMinute(t,minute+1440)}
 }
 return null
}
function trialSafe(v){
 return !paused&&!document.hidden&&!window.pcBackground&&!S.danger&&!healthState()&&!rescue&&
  !lifting(v)&&!v.water&&!v.critical&&!v.impact&&!roadUpset(v)&&!v.drop&&v.vitality!==0
}
function trialAtStation(v,q,s){
 if(!s||s.room!==trialRoom(q)||s.steps.length||s.nextRoom||s.rest>now)return false;
 const [x,y]=trialSpot(q);
 return Math.hypot(s.x-x,s.y-y)<.05
}
function trialLabel(v){
 const q=v?.trial,t=clock();
 if(!q)return '';
 if(q.done)return '试工完成 · 等待答复';
 if(t<q.start)return (localDate(q.start)===localDate(t)?'今天 ':'明天 ')+when(q.start)+' 出发';
 if(!trialSafe(v))return '暂时休息 · '+trialProgress(v)+'%';
 if(!trialAtStation(v,q,dailyRoutes.get(v.id)))return '前往'+maps[trialRoom(q)].name;
 return openings[q.job][1]+' · '+Math.floor(q.progress)+' / '+trialSeconds+' 秒'
}
function beginTrial(v,job,automatic=false){
 const t=clock(),slot=trialOpen(v,job,t);
 if(!slot||!trialSafe(v)){
  if(!automatic)show(slot?'等安顿好再试工吧。':'这个班次暂时不能预约了。');
  return false
 }
 const s=dailyRoutes.get(v.id)||startDayRoute(v,t);
 v.trial={...slot,progress:0,done:0,auto:automatic,room:s.room,x:s.x,y:s.y};
 v.trialDay=workDay(t);
 if(t>=slot.start){s.retry=0;destination(v,s,trialRoom(slot))}
 const where=maps[trialRoom(slot)].name;
 homeEvent(v,travelName(v.id)+(automatic?'自己申请了':'预约了')+where+'的试工。');
 if(automatic)show(travelName(v.id)+'想去'+where+'试试'+openings[job][1]+'。');
 save();refreshTrialPanel(v);return true
}
function endTrial(v,accept=false){
 const q=v?.trial;
 if(!q||lodger(v.id)!==v)return false;
 if(accept){
  if(!q.done||trialExpired(q,clock())||v.job>=0||!trialVacant(v,q)){
   show('还没完成试工，或原来的位置已不能留用。');return false
  }
  if(!trialSafe(v)){show('等安顿好了再上工吧。');return false}
 }
 delete v.trial;v.trialDay=workDay(clock());
 if(accept)assignJob(v,q.job,q.shift,q.seat);
 else homeEvent(v,travelName(v.id)+(q.done?'收起了试工作品，想再看看别的工作。':'把试工的位置留给了其他人。'));
 save();refreshTrialPanel(v);return true
}
function visitTrial(v){
 const q=v?.trial;
 if(!q||lodger(v.id)!==v)return;
 const room=trialRoom(q);
 if(map.id===room){closePanel();follow();show(travelName(v.id)+' · '+trialLabel(v));return}
 go(room)
}
function toggleTrials(){
 S.isle.autoTrial=!S.isle.autoTrial;nextApplication=now+6000;save();
 return S.isle.autoTrial
}
function chooseTrial(t){
 if(!sheet.hidden||!S.isle.autoTrial||now<nextApplication)return;
 nextApplication=now+35000;
 for(const v of S.isle.locals){
  if(pierMods.notices?.reserved?.(v)||v.journey||v.outing||v.job>=0||v.trial||v.trialDay>=workDay(t)||!trialSafe(v))continue;
  const best=favoriteJob(v),jobs=pierMods.leases?.jobOrder?.(v)||[best,...openings.map((_,i)=>(i+v.id)%openings.length).filter(i=>i!==best)];
  const j=jobs.find(i=>!v.crafts?.[i]&&trialOpen(v,i,t));
  if(j!=null&&beginTrial(v,j,true))return
 }
}
function trialTick(dt){
 const t=clock(),elapsed=t-lastTrialFrame;
 lastTrialFrame=t;
 if(paused||document.hidden||window.pcBackground)return;
 const step=elapsed>=0&&elapsed<=1500&&dt>0&&dt<=.25?dt:0;
 for(const v of S.isle.locals){
  const q=v.trial;
  if(!q)continue;
  if(trialExpired(q,t)||v.job>=0){
   delete v.trial;
   homeEvent(v,travelName(v.id)+(q.done?'的留用期限到了，作品仍在。':'这次没赶上试工，可以重新预约。'));
   save();refreshTrialPanel(v);continue
  }
  if(q.done)continue;
  const s=dailyRoutes.get(v.id);
  if(!s||!trialSafe(v))continue;
  q.room=s.room;q.x=s.x;q.y=s.y;
  if(!step||t<q.start||!trialAtStation(v,q,s)||pierMods.notices?.holdTrial?.(v,q,s))continue;
  q.progress+=step;
  if(q.progress+1e-7<trialSeconds)continue;
  if(!trialVacant(v,q)){endTrial(v);continue}
  q.done=t;q.progress=trialSeconds;
  (v.crafts??={})[q.job]??=t;
  const line=travelName(v.id)+'在'+maps[trialRoom(q)].name+'完成了试工，做出了'+craftNames[q.job]+'。';
  homeEvent(v,line,'trial');save();refreshTrialPanel(v);
  if(inRoom(v))speak(visitorId(v),'我的'+craftNames[q.job]+'做好了！',4500);
  if(sheet.hidden)show(line+' 去「星灯旅舍」看看吧。',5000)
 }
 chooseTrial(t);
 if(!sheet.hidden&&now>=nextTrialHud){
  nextTrialHud=now+220;
  for(const el of sheet.querySelectorAll('[data-trial-label]'))el.textContent=trialLabel(lodger(+el.dataset.trialLabel));
  for(const el of sheet.querySelectorAll('[data-trial-progress]'))el.style.width=trialProgress(lodger(+el.dataset.trialProgress))+'%'
 }
}
// Carry the last observed position across restarts, not the path or a clock deadline.
function restoreTrialRoute(v,s,t){
 const q=v.trial;
 if(!q||q.done)return s;
 if(maps[q.room]&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&free(maps[q.room],Math.round(q.x),Math.round(q.y))){
  s.room=q.room;s.x=q.x;s.y=q.y
 }else{
  s.room=guestHome(v);[s.x,s.y]=station(v,s.room)
 }
 destination(v,s,dayGoal(v,t));
 return s
}

// The workbench and the guest's display shelf share one set of 11 x 10 pixel keepsakes.
const craftInks={k:'#293954',b:'#834343',s:'#c96d39',o:'#f3a646',y:'#ffe080',w:'#fff7d7',c:'#b0e7ee',a:'#4698bc',g:'#379581',m:'#85d686',r:'#eb6856',p:'#ffa89c',v:'#967ac4'};
const craftPixels=[
 ['...........','.......bbb.','.....bbyyyb','...bbywsoob','..bywysooob','.byosyoosb.','bywsoosbb..','byooobb....','bsobb......','.bb........'],
 ['...kkkkk...','..kcrrrck..','..kcrrrck..','.kkbbbbkkk.','.kwwwwwwwk.','.kwakkkawk.','.kwwakawwk.','.kwwwwwwwk.','.krrrrrrrk.','..kkkkkkk..'],
 ['.......kkk.','.kk...kmgk.','.kmkkkggk..','..kgmgkk...','...kkgk....','..kkkykkk..','..kwymgwk..','..kwmgwwk..','..kwwwyyk..','..kkkkkkk..'],
 ['...kk.kk...','..kykkoyk..','..kokkyok..','...kookk...','.kkkyykkkk.','kcaaywooyyk','akccyyooyyk','kakaaaoooyk','.kkakkkkkk.','...k.......'],
 ['.b.......b.','..b.....b..','...b...b...','....byb....','....kyk....','...kccgk...','..kcwcggk..','..kcccagk..','...kggak...','....kkk....'],
 ['.kkkk......','kwwwwk.....','kwkkwwk....','kwkkwwwk...','kwwwwrwwk..','.kwwrrwwwk.','..kwwwwrwwk','...kwwrrwyk','....kwwwyk.','.....kkkk..'],
 ['..b..b..b..','..byybyyb..','.bbbbbbbbb.','.byyrkryyb.','.byykrryyb.','.byrryrryb.','.byyrkryyb.','.byyybyyyb.','.booooooob.','.bbbbbbbbb.'],
 ['....kkk....','..kkwwwkk..','.kwwwwwwwk.','kkkwwwwwkkk','kpbkkkkkbpk','.kkwkbkwkk.','.kwwbbbwwk.','..kccwcck..','..kkkkkkk..','..bb...bb..'],
 ['.kkkkkkkkk.','.kwwwwwwwk.','.kwkkwwkwk.','.kakkkwkak.','.kwwkkkkwk.','.kwkwkkkwk.','.kwwwkwwwk.','.kwkwwwwrk.','.kcccccwwk.','.kkkkkkkkk.'],
 ['...........','......rrr..','....rrwwpr.','..rrwwrrpr.','.rwwrrwwpr.','.rwrwwwwpr.','.rwwwwpppr.','.rpppprrr..','.rrrrr.....','...........']
];
function drawTrialCraft(c,job,x,y,scale=1){
 const rows=craftPixels[job];
 if(!rows)return;
 c.save();c.translate(Math.round(x-5.5*scale),Math.round(y-10*scale));c.scale(scale,scale);
 rows.forEach((row,j)=>{
  for(let i=0;i<row.length;i++)if(row[i]!=='.'){c.fillStyle=craftInks[row[i]];c.fillRect(i,j,1,1)}
 });
 c.restore()
}
function paintTrial(o,x,y){
 const v=o.v,q=v.trial,working=!q.done&&trialSafe(v),phase=working?Math.sin(now/180):0;
 const side=q.seat===2?-1:1,dx=x+side*14;
 o.label+=' · '+(q.done?'完成':trialProgress(v)+'%');
 if(!guestPose(ctx,q.job+4,q.done?3:phase>.45?3:2,x,y,38,side===1,v.id))pilgrimSprite(ctx,v.look*6,x,y,35,side===1);
 frame(dx-7,y-5,15,6,'#d99553',brown);
 p(dx-6,y-4,13,1,light);
 drawTrialCraft(ctx,q.job,dx,y-5-Math.round(Math.max(0,phase)*2));
 if(q.done){patch(dx+4,y-18,light);return}
 p(dx-6,y-3,13,2,navy);
 p(dx-6,y-3,Math.floor(13*q.progress/trialSeconds),2,'#69e7bb');
 if(working&&phase>.58)patch(dx+4,y-18,cream)
}
