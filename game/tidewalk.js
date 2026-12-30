// A shell at the usual beach, along a genuine route. No new teleports and no
// saved continuation that could unexpectedly move the player after a reload.
function coastReady(){
 return !(S.ready.sea>clock())&&!(S.smallWalk?.day>=localDate(clock()))
}
function coastalWalk(id,automatic=false){
 const goal=places[id],beach=places.sea;
 if(!goal||!coastReady()||personalTrip||id==='sea'||!lifeCanMove('shore',automatic))return false;
 if(automatic){
  // Only free-time trips through an already nearby beach may take a detour.
  if(!prefs.shellWalk||!['curious','ramble'].includes(daydream.mode)||map!==town||!sheet.hidden||
    S.letters.job||S.letters.shopping?.paid||S.mail||S.swim||carryingWish()||gustBlocked()||
    !['home','tower','scope','peak','farm','feed','berry','dock','bench','spot','music','serve','wishing','millwork'].includes(id))return false;
  const x=Math.round(hero.x),y=Math.round(hero.y),to=goal.map==='town'?goal:places[goal.map];
  if(Math.hypot(x-beach.gx,y-beach.gy)>12||!to)return false;
  const a=astar(town,x,y,beach.gx,beach.gy),b=astar(town,beach.gx,beach.gy,to.gx,to.gy),direct=astar(town,x,y,to.gx,to.gy);
  if(!a?.length||!b||!direct||a.length+b.length-direct.length>6)return false
 }else if(id!=='tower'&&id!=='home')return false;
 return startPersonal('shore','sea',automatic,{day:localDate(clock()),dest:id})
}
function gustBlocked(){return wetSky()||stormSky()||seaWeather()==='大风'}
function coastArrival(t){
 if(!coastReady()||t.data.day!==localDate(clock()))return null;
 return {pose:'inspect',frames:['inspect','seashell'],seconds:3.4,line:'咦，沙子里藏着什么？'}
}
function finishCoast(t){
 if(!personalHere(t)||!lifeCanMove('shore',t.automatic)||!coastReady()||
    t.data.day!==localDate(clock())||t.automatic&&!prefs.shellWalk)return;
 const dest=t.data.dest,goal=places[dest];if(!goal||cool('sea',10))return;
 shells++;
 S.smallWalk={day:t.data.day,at:clock(),dest};
 const line='在月牙海滩绕了一小段路，捡到一枚带着海盐香的贝壳。';
 S.thought=line;recordDay(line,'goods');keep('me',line);save();
 go(dest,true);
 const words=walking?'找到啦。接着去'+goal.label+'。':'先收进背包吧。';
 show('贝壳 ＋1　'+words,3500);
 if(prefs.bubbles)speak('me',words,3300)
}
function walkPanel(words=''){
 const d=S.smallWalk,done=d?.day>=localDate(clock()),on=!!prefs.shellWalk;
 const msg=done?'今天已经顺路捡过贝壳了。明天再一起找吧。':!coastReady()?'刚捡过贝壳，等海浪退下去再看看吧。':'绕个小弯，在月牙海滩停一停。找到贝壳后再走到我们选的地方。';
 const choices=done?'':personalTrip?btn('living','看看现在的行程'):('<div class="postButtons">'+btn('living/walk/home','捡贝壳再回家','major')+btn('living/walk/tower','捡贝壳再去灯塔')+'</div>');
 const last=places[d?.dest];
 openPanel('沿途拾贝','<article class="postCard"><header>'+livingFigure(done?'seashell':'inspect')+'<b>月牙海滩 · '+(done?'今日已拾贝':'顺路去看看')+'</b></header>'+
  '<p>'+esc(words||msg)+'</p>'+choices+'</article>'+
  '<div class="postCaption">自己逛时顺路拾贝'+btn('living/shells/'+(on?'off':'on'),on?'已开启':'已关闭',on?'major':'option')+'</div>'+
  '<small>每天至多顺路捡一次。闲逛或好奇时，离海滩近、绕路不远，溟月才会停一停。赶约、送信、下雨和身体不舒服时会先顾眼前的事。平时仍能直接去海边拾贝。</small>'+
  (last?'<p class="paper">'+esc(d.day)+'　'+when(d.at)+' · 去'+last.label+'的路上，在月牙海滩找到了一枚贝壳。</p>':'')+
  '<div class="row">'+btn('living','她的生活')+btn('bag','随身物品')+btn('letters/day','时光轴')+'</div>','smallWalk')
}
function walkAction(k,t){
 if(k==='shells'&&sheet.dataset.open==='smallWalk'){
  prefs.shellWalk=t==='on';if(!prefs.shellWalk&&personalTrip?.kind==='shore'&&personalTrip.automatic)stopPersonal();
  save()
 }
 if(k==='walk'&&t&&sheet.dataset.open==='smallWalk'){
  if(coastalWalk(t))return;
  if(coastReady())return walkPanel('等手里的事忙完，站稳脚再出发吧。')
 }
 return walkPanel()
}
