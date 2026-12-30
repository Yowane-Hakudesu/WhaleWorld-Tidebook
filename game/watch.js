// Background time advances from main-process pulses. Keep rendering asleep.
// Health, hunger and water still use absolute time. No replay of missed messages.
if(window.whalePC)(()=>{
 const pc=window.whalePC;
 let last=0,snapshot=null;
 function current(){
  return {visitor:guest?.id,weather:seaWeather(),state:condition==='ghost'?'ghost':condition==='faint'?'faint':S.danger?'hurt':fullness()<=15?'hungry':'',
   help:S.aidedAt,wish:S.wish,place:locationName(),rest:resting?.o.id}
 }
 let nextThought=0;
 function reset(){
  last=performance.now();snapshot=current();nextThought=clock()+180000;
  if(document.hidden&&snapshot.state)snapshot.state=''
 }
 function background(hidden){
  if(window.pcBackground===hidden)return;
  window.pcBackground=hidden;reset();if(hidden)pierMods.capsule?.cover?.();
  if(hidden)pierMods.skies?.suspend?.();
  if(hidden){
   pierMods.starlit?.hide?.();
   pierMods.dive?.interrupt?.();
   pierMods.projects?.interrupt?.();
   pierMods.agenda?.suspend?.();
   cancelShutter();stopPersonal();
   if(snapshot.state)snapshot.state='';
   if(!prefs.notify){sleepGame();return}
   resetFingers();landTraveler();if(flight)land();abandonPlan();
   if(['concert','settings','sky','keys'].includes(sheet.dataset.open))closePanel();
   frameT=0;save()
  }else if(paused)wake();
  else{frameT=0;resize();refreshLivingPanel();render()}
 }
 pc.on('background',background);
 function checkPost(){
  const old=snapshot,v=snapshot=current(),t=clock();
  if(prefs.pcQuiet||!old)return;
  if(v.state&&v.state!==old.state){
   pc.notice('help',({hurt:'我在'+v.place+'受伤了，可以来帮我包扎吗？',faint:'溟月饿晕了，回来给她一点食物吧。',hungry:'肚子有点空了，想尝尝海莓蛋糕。',ghost:'溟月变成了小幽灵，可以一起去灯塔点灯。'})[v.state]);return
  }
  if(v.help&&v.help!==old.help)return pc.notice('safe','有街坊扶了我一把，我现在好多了。');
  if(v.visitor&&v.visitor!==old.visitor)return pc.notice('visitor',people[v.visitor][0]+'来鲸鱼小屋看溟月了。');
  if(v.weather!==old.weather&&skies.slice(6).some(s=>s[0]===v.weather))return pc.notice('rare',v.weather+' · '+skies.find(s=>s[0]===v.weather)[1]);
  if(t>=nextThought&&prefs.chatter&&!v.state){
   nextThought=t+600000;
   const line=v.rest==='bed'?'我先在鲸鱼小屋睡一会儿，醒来再去逛。':v.rest==='bath'?'热气把发梢都打湿了，还想泡一小会儿。':
    S.mood<36?'我在'+v.place+'，想静一静，等会儿再聊吧。':weather==='细雨'?'雨点落在海面上，会不会也有自己的节奏？':
    map===town&&surroundings()==='shore'?'我在'+v.place+'听潮，浪声一阵近、一阵远。':
    '我在'+v.place+'。'+(night?'夜已经深了，今天过得还好吗？':'有空的话，一起去海边走走吧。');
   pc.notice('thought',line)
  }
 }
 pc.on('pulse',()=>{
  if(!prefs.notify)return;
  if(!window.pcBackground)background(true);
  if(paused)return;
  if(!snapshot)reset();
  const stamp=performance.now(),ms=Math.min(2400,Math.max(0,stamp-last));last=stamp;
  const count=Math.max(1,Math.ceil(ms/125));
  for(let n=0;n<count;n++){now+=ms/count;update(ms/count/1000)}
  checkPost()
 });
 const btn=document.createElement('button');btn.id='pcWatch';
 $('pcTitle').insertBefore(btn,$('sideToggle'));
 function status(){
  btn.textContent=prefs.notify?'● 陪伴中':'后台陪伴';
  btn.classList.toggle('picked',!!prefs.notify);
  btn.title='最小化后让小镇继续生活。可在设置中单独关闭桌面通知。'
 }
 btn.onclick=()=>{
  native.notifications(!prefs.notify);prefs.notify=native.notificationsOn();
  status();save();if(sheet.dataset.open==='settings')settings();
  show(prefs.notify?'最小化后留在托盘，点托盘图标回来。':'后台陪伴已关闭。')
 };
 window.addEventListener('watchchange',status);status()
})()
