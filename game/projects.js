// Neighbors can pitch in only while they are actually at a site, or offer
// a spare shipping crate from an attended shift. No overnight building.
(()=>{
 'use strict';
 const plans=[
  ['旧码头','dock','补好栈桥','钓台边添一处系船桩，每天能收一次小网。',3,16,7,'收起小网'],
  ['喷泉东园','bench','修一座小花园','围着长椅种花，坐下能多恢复一些心情和体力。',2,12,6,'花间小坐'],
  ['广场灯下','fountain','挂起星灯','傍晚亮灯，夜游时可摘一枚星贝。',2,14,6,'灯下拾贝'],
  ['星灯旅舍','inn','搭起迎客棚','门口有了遮雨棚，每天可领一碗热汤。',4,18,8,'领热汤']
 ];
 const d=()=>S.projects;
 let work=null,at=0;
 function init(){
  work=null;at=0;
  const s=S.projects&&typeof S.projects==='object'?S.projects:(S.projects={});
  s.wood=clamp(Math.floor(+s.wood||0),0,30);s.revision=+s.revision||0;
  s.jobs=plans.map((p,i)=>{
   const j=s.jobs?.[i]||{};
   return {wood:clamp(+j.wood||0,0,p[4]),cash:clamp(+j.cash||0,0,p[5]),time:clamp(+j.time||0,0,p[6]),
    done:j.done||0,prize:j.prize||'',neighbors:j.neighbors||{},notes:Array.isArray(j.notes)?j.notes.slice(0,15):[]}
  })
 }
 const here=i=>pierHere(plans[i][1],1.15)&&pierReady()&&!auto;
 const finished=(i)=>!!d()?.jobs?.[i]?.done;
 function note(i,msg){
  const j=d().jobs[i];j.notes.unshift(localDate(clock()).slice(5)+' '+when(clock())+'　'+msg);
  j.notes.length=Math.min(15,j.notes.length);d().revision++
 }
 function help(job,uid){
  if(![2,3,4,7].includes(job)||d().wood>=30)return;
  d().wood++;d().revision++;
  bayEvent({kind:'timber',key:uid||'',actors:['hero'],title:'回收旧木板',body:'当班时留下一块可用的旧木板，送到公共工地。',source:uid})
 }
 function complete(i){
  const j=d().jobs[i],[place,id,name,desc,w,c,t]=plans[i];
  if(j.done||j.cash<c||j.wood<w||j.time<t)return false;
  j.done=clock();note(i,'完工。'+desc);
  const uid=bayEvent({kind:'construction',title:name,body:place+'的工程完工了。'+desc,scope:'public',place:id,
   actors:['hero',...Object.keys(j.neighbors)],key:id});
  keep('me','在'+place+'和大家一起'+name+'，我还记得最后那一下锤子的声音。');
  pierMods.notices?.credit?.('project',id,uid);
  log(place+' · '+name+'，完工啦！');return true
 }
 function interrupt(){
  if(!work)return;
  work=null;
  if(pose==='work'||pose==='gather')poseEnd=0
 }
 const away=()=>paused||document.hidden||window.pcBackground;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()});
 function tick(dt){
  if(away())return interrupt();
  if(work){
   const {i,kind}=work,j=d().jobs[i];
   if(!sheet.hidden||!pierReady()||auto||!pierHere(kind==='salvage'?'sea':plans[i][1],1.15)){
    return interrupt()
   }
   work.elapsed+=Math.min(.15,dt);
   if(work.elapsed>=work.length){
    work=null;poseEnd=0;
    if(kind==='salvage'){
     d().wood=Math.min(30,d().wood+2);d().revision++;
     show('挑出了两块结实的漂流木。')
    }else{
     j.time=plans[i][6];note(i,'溟月完成现场施工');complete(i)
    }
    save();page(i);return
   }
   if(now>=work.next){work.next=now+450;show((kind==='salvage'?'挑选漂流木':'动手修建')+' · '+Math.ceil(work.length-work.elapsed)+' 秒',700)}
  }
  if(now<at)return;at=now+3500;
  for(const [i,j] of d().jobs.entries()){
   if(!j.wood||j.done||j.cash>=plans[i][5])continue;
   const site=places[plans[i][1]];
   for(const o of walkers){
    if(!actorPresent(o)||o.walk||o.topple||o.seek||rescue?.o===o||pierBusy(o.id)||j.neighbors[o.id]||Math.hypot(o.x-site.gx,o.y-site.gy)>4.5)continue;
    const life=S.book.lives[o.id];
    if(!life||!(life.pay>=24))continue;
    const n=Math.min(3,plans[i][5]-j.cash);
    life.pay-=n;j.cash+=n;j.neighbors[o.id]=n;
    note(i,boardName(o.id)+'路过，添了 '+n+' 枚');complete(i);save();break
   }
  }
 }
 function begin(i,kind){
  if(away())return;
  const j=d().jobs[i];
  if(j.done||!pierReady())return page(i);
  if(kind==='salvage'&&d().wood>28)return page(i);
  if(kind!=='salvage'&&(j.wood<plans[i][4]||j.cash<plans[i][5]))return page(i,'先把木板和预算凑齐，再一起动手。');
  if(!pierHere(kind==='salvage'?'sea':plans[i][1],1.15))return;
  closePanel();setAuto(false);follow();
  const length=kind==='salvage'?3:plans[i][6];
  work={i,kind,length,elapsed:0,next:0};playPose(kind==='salvage'?'gather':'work',length*1000+600)
 }
 function visit(i,kind){
  if(!plans[i])return;
  return pierGuide('projects',kind==='salvage'?'sea':plans[i][1],{i,kind},kind==='salvage'?'寻找漂流木':plans[i][0])
 }
 function arrive(o){
  const {i,kind}=o.data;
  if(kind==='look')return page(i);
  begin(i,kind)
 }
 function benefit(j,date){
  if(j.done>clock()||j.prize>date)return '等时间恢复后再来吧。';
  return j.prize===date?'今天已体验，明天再来吧。':''
 }
 function prize(i){
  const j=d().jobs[i],date=today();
  if(!j.done||benefit(j,date)||!here(i))return page(i);
  if(i===2&&!skyDark())return page(i,'等夜灯亮起来再来看看吧。');
  j.prize=date;d().revision++;
  const text=['今天的小网里有一尾鱼。','坐在花香里，心情和体力各恢复 12。','捡到一枚星光下的贝壳。','把一碗新煮的汤收进背包。'][i];
  if(i===0)S.fish++;if(i===1)mood(12,12);if(i===2)shells++;if(i===3)changeStock('soupCup',1);
  playPose(i===1?'sit':'gather',2700);log(text);page(i,text)
 }
 const bar=(s,n,max)=>'<div class="buildCount"><span>'+s+'</span><meter aria-label="'+s+'" value="'+n+'" min="0" max="'+max+'"></meter><b>'+n+' / '+max+'</b></div>';
 function page(i,msg=''){
  const s=d();
  if(!plans[i]){
   const list=plans.map(([place,id,name,desc,w,c,t],i)=>{
    const j=s.jobs[i];
    return '<article class="buildCard"><b>'+pierIcon([11,9,2,10][i])+name+'</b><small>'+place+' · '+(j.done?localDate(j.done)+' 完工':desc)+'</small>'+
     (j.done?'':bar('木板',j.wood,w)+bar('贝壳币',j.cash,c))+btn('projects/view/'+i,j.done?'去看看':'参与建设')+'</article>'
   }).join('');
   return openPanel('一起建设','<div class="pierBand"><b>公共木料 '+s.wood+' 块</b><span>完工 '+s.jobs.filter(j=>j.done).length+' / 4</span></div>'+list+btn('pier','回到小镇手账'),'projects')
  }
  const [place,id,name,desc,w,c,t,reward]=plans[i],j=s.jobs[i],need=Math.min(5,c-j.cash);
  const button=(act,text)=>btn('projects/'+act+'/'+i+'/'+s.revision,text,'major');
  let body='<div class="pierBand"><b>'+place+'</b><span>木料 '+s.wood+' 块　钱包 '+cash+' 枚</span></div>'+
   '<p class="paper">'+desc+'</p>'+(msg?'<p class="buildMsg">'+esc(msg)+'</p>':'');
  const unavailable=j.done&&benefit(j,today());
  if(j.done)body+='<p class="buildMsg">'+localDate(j.done)+' 竣工 · '+(unavailable||'今天还可以来一次。')+'</p><div class="row">'+
   (here(i)?(unavailable?'':button('prize',reward)):button('look','前往现场'))+'</div>';
  else body+='<article class="buildCard">'+bar('木板',j.wood,w)+bar('贝壳币',j.cash,c)+
   '<small>去海边捡漂流木，或到灯塔、海滩、邮局、旅舍当班回收旧木板。交出木板后，路过的街坊也会添一点预算。捐出后不退回。</small></article>'+
   '<div class="row">'+(s.wood<29&&j.wood<w?button('salvage','拾木板 ＋2'):'')+
   (s.wood&&j.wood<w?button('wood','交 '+Math.min(s.wood,w-j.wood)+' 块木板'):'')+
   (need?button('fund','捐出 '+need+' 枚'):'')+
   (j.wood>=w&&!need?button('build','现场施工 · '+t+' 秒'):button('look','前往现场'))+'</div><small>施工时可随时接手。中断后材料保留，回来重新施工就好。</small>';
  body+='<div class="row">'+btn('projects','建设清单')+btn('shifts','去当班')+btn('pier','小镇手账')+'</div>';
  if(j.notes.length)body+='<h3>工地日志</h3>'+j.notes.map(n=>'<p class="buildMsg">'+esc(n)+'</p>').join('');
  openPanel(name,body,'projects')
 }
 function action(k,a,b){
  const i=+a,j=d().jobs[i];
  if(!j||!plans[i])return page();
  if(k==='view'||b!==String(d().revision)||sheet.dataset.open!=='projects')return page(i);
  if(k==='look')return visit(i,k);
  if(k==='prize')return prize(i);
  if(j.done)return page(i);
  if(k==='salvage'||k==='build')return visit(i,k);
  if(k==='wood'){
   const n=Math.min(plans[i][4]-j.wood,d().wood);
   if(n>0){d().wood-=n;j.wood+=n;note(i,'存入 '+n+' 块木板')}
  }else if(k==='fund'){
   const n=Math.min(5,plans[i][5]-j.cash);
   if(!n||!pay(n))return page(i,'钱包里暂时没有这么多。');
   j.cash+=n;note(i,'为工程捐出 '+n+' 枚贝壳币')
  }
  save();page(i)
 }
 function lantern(x,y,hue){
  const dark=skyDark();
  if(dark)oval(x,y,11,10,'#ffdc8138');
  p(x-1,y-5,2,4,'#6f4730');frame(x-3,y-3,7,7,dark?'#ffcf57':hue,'#744530');
  p(x-1,y-2,2,4,dark?'#fff8bd':'#fff3cf');p(x-1,y+4,3,1,'#744530');p(x,y+5,1,3,hue)
 }
 function draw(){
  if(map!==town||!d()?.jobs)return;
  if(finished(0)){
   for(let n=0;n<7;n++){
    const y=(35+n)*V;
    for(let k=0;k<3;k++){
     p(22*T,y+5*k,3*T,5,k===1?'#ad6945':'#c8814b');
     p(22*T+1,y+5*k,3*T-2,1,'#f5c080');
     for(let t of [4,47])p(22*T+t,y+5*k+2,2,1,'#704543')
    }
    if(n%2===0)for(let side of [22*T-2,25*T+1]){
     frame(side-2,y-4,6,10,'#995338','#634836');p(side-1,y-4,4,2,'#f4cd9e');p(side-1,y+2,4,1,'#ffe4b0')
    }
   }
   for(let i=0;i<15;i++){
    const a=25*T+5+(i%5)*3,b=37*V+4+Math.floor(i/5)*4+Math.round(Math.sin(now/620+i*.18));
    p(a,b,2,2,i%2?'#f69054':'#ffe7a5')
   }
  }
  if(finished(1)){
   for(let i=0;i<2;i++){
    const x=(24+3*i)*T+7,y=21*V+10;
    oval(x,y,12,5,'#75a353');frame(x-9,y-8,19,9,'#af7950','#774529');
    for(let k=0;k<7;k++){
     const a=x-8+k*3,b=y-10-Math.round(Math.cos(k*2)*3);
     p(a,b,2,5,'#398955');oval(a,b,3,2,['#ffc64b','#ed7173','#fff1ae'][k%3]);p(a,b,1,2,'#fff7e1')
    }
   }
   for(let i=0;i<4;i++){
    const x=25*T+16+Math.floor(Math.sin(now/870+i*63)*24),y=21*V-15+Math.floor(Math.cos(now/730+i*18)*6);
    p(x,y,2,3,'#f7995e');p(x-2,y-1,2,2,'#fff5bc')
   }
  }
 }
 function after(o,x,y){
  if(map!==town||!d()?.jobs)return;
  if(finished(2)&&o.type==='lamp'&&o.y<=29){
   p(x-9,y-31,18,2,'#754432');lantern(x-8,y-26,'#d65c39');lantern(x+8,y-26,'#4ea9a9')
  }
  if(finished(3)&&o.id==='inn'){
   for(const k of [-1,1])frame(x+25*k-1,y-23,4,25,'#ab6a45','#7b3d27');
   for(let j=0;j<7;j++){
    const a=x-31+j*9;
    p(a,y-27,9,9,j%2?'#f9e4b4':'#28767b');oval(a+4,y-18,5,3,j%2?'#f8db9d':'#2c9591')
   }
   for(const k of [-1,1])lantern(x+25*k,y-12,'#dc6841')
  }
 }
 registerPier('projects',{init,tick,interrupt,action,arrive,draw,after,help,finished,plans})
})();
