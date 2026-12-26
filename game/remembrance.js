// The island list, visible actors and permanent pages have different lifetimes.
const seaFlower=art('seaflower');
let memorialPage=0;
const memorialCauses={fall:'摔落重伤',exhaustion:'旅途劳顿，体力耗尽'};
function travelerCause(v){return memorialCauses[v.cause]||'旧档未记载'}
function flowerWitnesses(v){
 return [...new Set([...(v.helped||[]),v.hit,...(v.acquainted||[]),v.witness,...(v.seenBy||[])])].filter(k=>reception[k])
}
function recollectGuest(v,id){
 const name=travelName(v.id);
 if(v.helped.includes(id))return '我给过'+name+reception[id][2]+'。她一连说了两声谢谢。';
 if(v.hit===id)return '那时我只顾着赶路，还推了'+name+'一把。想跟她道声歉。';
 if(v.witness===id)return '我记得'+name+'那次摔倒，吓得直发抖。';
 if(v.acquainted?.includes(id))return '那天'+name+'来问我有没有吃的。那只银碗，我还认得。';
 if(v.seenBy?.includes(id))return '那天我就在附近。后来潮水带走了'+name+'。';
 return ''
}
function flowerCard(v){
 if(onIsland(v))return '';
 const friends=flowerWitnesses(v);
 const memory=v.flowerAt?friends.map(id=>'<div class="shoreQuote"><canvas data-actor="'+id+'"></canvas><div><b>'+people[id][0]+'</b><br>'+esc(recollectGuest(v,id))+'</div></div>').join(''):'';
 return '<div class="shoreCard"><img src="seaflower.png" alt=""><div><strong>海岸追忆</strong><small>死因 · '+travelerCause(v)+'</small>'+
 (v.flowerAt?'<small>'+travelTime(v.flowerAt)+' 已放海花</small>':btn('travel/flower/'+v.id,'放一朵海花','major'))+'</div></div>'+
 (v.flowerAt?(memory||'<p class="paper">溟月　愿这一朵花陪你走过最后一段海路。</p>'):'<small>海花免费。'+(friends.length?'放花后，可以读到与她相遇的街坊留下的话。':'愿她的名字留在这片海边。')+'</small>')
}
function leaveFlower(v){
 if(!v||onIsland(v)||v.flowerAt)return;
 if(shoreProblem)return travelPanel(v.id,'海岸记录无法写入，暂时不能放花。');
 const t=clock();
 if(v.archived){
  // Update only the original page. Never rebuild it from a partial read.
  const index=shoreBook.indexOf(v),page=Math.floor(index/pageSize),slot=index%pageSize;
  try{
   const rows=JSON.parse(native?.shoreRead?native.shoreRead(page):localStorage.getItem('whale.shore.'+page));
   if(index<0||rows[slot]?.id!==v.id||rows.length<Math.min(pageSize,shoreBook.length-page*pageSize))throw Error('page mismatch');
   rows[slot].flowerAt=t;
   if(!writeShorePage(page,rows))throw Error('write failed')
  }catch{return travelPanel(v.id,'没能保存海花，请检查设备存储后再试。')}
 }
 v.flowerAt=t;
 const name=travelName(v.id);
 recordDay('为旅人'+name+'放了一朵海花。','flower');
 for(const id of flowerWitnesses(v)){
  const line=recollectGuest(v,id);
  S.travel.help[id]={name,line,after:t+90000,memorial:v.id};
 }
 save();travelPanel(v.id);ring()
}
function watchTraveler(o,v,ms,emotion){
 const dx=v.x-o.cx,dy=v.y-o.fy;
 o.face=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'back':'front');
 o.watchSeaUntil=now+ms;o.greetUntil=o.watchSeaUntil;
 o.nextWalk=Math.max(o.nextWalk||0,now+ms);emote(o.id,emotion)
}
function callFromBank(v,rescued){
 if(map!==town||paused||document.hidden)return;
 const dist=o=>Math.hypot(o.cx-v.x,o.fy-v.y);
 const o=streetResidents().filter(a=>!a.walk&&!a.topple&&dist(a)<7&&!(a.surfAfter>now))
   .sort((a,b)=>dist(a)-dist(b))[0];
 if(!o)return;
 const name=travelName(v.id);
 o.surfAfter=now+8500;watchTraveler(o,v,4400,rescued?1:2);
 const line=rescued?name+'上岸了。先歇一歇吧。':weather==='暴雨'?'浪太大了！快把她拉回岸上！':
  weather==='海雾'?'看不清就听我的声音，岸在这边！':o.id==='shio'?'看灯塔的光，往岸边游！':name+'，往浅水游！我在岸上看着你。';
 speak(o.id,line,4300,800)
}
function shoreFarewell(v,t){
 if(v.farewell)return;
 v.farewell=true;farewellFriends(v);if(v.former&&v.former.room!=='town')return;
 // Only people actually present in the foreground can witness the event.
 if(map!==town||t-v.until>1400||t-v.until< -3000||paused||document.hidden)return;
 const close=o=>Math.hypot(o.cx-v.x,o.fy-v.y);
 const residents=streetResidents().filter(o=>!o.topple&&!o.walk&&close(o)<5.8).sort((a,b)=>close(a)-close(b)).slice(0,2);
 v.seenBy=residents.map(o=>o.id);
 const name=travelName(v.id);
 for(const [i,o] of residents.entries()){
  watchTraveler(o,v,6800,3);
  const line=i?'把路让一让，别围在这里。':v.helped.includes(o.id)?name+'？是我，你还听得见吗？':
   v.cause==='fall'?'她摔得很重！别再拉她，快来帮忙！':o.id==='shio'?'我去灯塔叫人，先陪着她。':'她倒下了！谁能来帮忙？';
  speak(o.id,line,4800,350+i*2100)
 }
 if(!condition&&!resting&&!S.swim&&Math.hypot(hero.x-v.x,hero.y-v.y)<6){
  if(!walking)hero.face=hero.x>v.x?'left':'right';emote('me',3);
  speak('me',name+'……我在这里陪你。',4600,residents.length?3200:0);
  recordDay('在'+locationName()+'送别了旅人'+name+'。','farewell')
 }
}
function drawWake(v,x,y,age,phase){
 ctx.save();
 ctx.globalAlpha*=clamp((1800000-age)/180000,0,1);
 ctx.translate(x,y+Math.sin(phase*.55)*1.4);
 oval(0,-2,22,4,'#96e0db');oval(0,-2,19,3,'#51b1c1');
 ctx.rotate(Math.sin(phase*.5)*.052);
 pilgrimSprite(ctx,6*v.look+5,0,0,23);
 for(let i=-2;i<=2;i++)oval(i*7,Math.sin(i+phase)-2,5,1.6,i%2?'#d7faffdd':'#b4e9f3cc');
 if(age<21500)for(let i=0;i<10;i++)oval(Math.sin(i*5+phase)*21,-5+Math.cos(i+phase*3)*6,3,2,'#e4fbf9');
 if(v.flowerAt&&seaFlower.naturalWidth){
  const rise=clamp((clock()-v.flowerAt)/1300,0,1);
  ctx.drawImage(seaFlower,9+3*rise,-12-(1-rise)*15+Math.sin(phase),17,16)
 }
 ctx.restore()
}
function memorialRows(list){
 const past=[...list.filter(v=>!onIsland(v)).reverse(),...shoreBook.slice().reverse()];
 const pages=Math.max(1,Math.ceil(past.length/8));
 memorialPage=clamp(memorialPage,0,pages-1);
 const rows=past.slice(memorialPage*8,memorialPage*8+8);
 return '<h3>海岸追忆 · '+past.length+'</h3><small>离世约 18 秒后随浪入海，半小时后淡出。生平和海花一直留在这里。</small>'+
 (rows.map(travelerRow).join('')||'<p class="paper">这里还没有留下名字。</p>')+
 (pages>1?'<div class="row">'+(memorialPage?btn('travel/page/'+(memorialPage-1),'上一页'):'')+'<small>'+ (memorialPage+1)+' / '+pages+'</small>'+(memorialPage+1<pages?btn('travel/page/'+(memorialPage+1),'下一页'):'')+'</div>':'')
}
