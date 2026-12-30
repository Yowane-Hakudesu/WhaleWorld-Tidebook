// Each host chooses a walk around a personal interest. Only completed
// meetings live in the save. An invitation never reserves distant tiles.
const strollSpots={
 momo:['sea','月牙海滩','听贝壳里的潮声','这只螺的声音，像不像远处的浪？','嗯，捂住一边耳朵，听得更清楚。'],
 lulu:['fountain','喷泉边','挑压花的颜色','水花后面那个颜色，拿来配雏菊怎么样？','浅浅的蓝？夹进书里就像一片天。'],
 shio:['tower','灯塔外','分辨鲸歌','刚才那一声，是风还是鲸？','再听一会儿吧，我猜它还会唱。'],
 rin:['post','邮局门口','商量新邮戳的图案','想把海鸥刻进新邮戳，翅膀要朝哪边？','就朝着收信人的名字飞吧。'],
 yuki:['orchard','海莓田边','琢磨果派的馅儿','做派要不要放几颗酸一点的？','要！咬到酸的，下一口就更甜了。'],
 nana:['spring','山泉边','替茶杯选花纹','杯底画一圈水纹好不好？','再添一尾小鱼，倒茶的时候它就会游。'],
 bubble:['pier','海钓台旁','画小鱼','斑点画在尾巴上，还是背鳍上？','看那边，尾巴一摆，斑点也跟着跑。'],
 sora:['reef','旧船旁','对照星图认航向','顺着这几颗星，一直往北就是家吗？','这儿要拐个弯。你看，旁边还有一颗。']
};
let stroll=null,nextStroll=0,strollReturns=new Map();
function resetStroll(){
 stroll=null;nextStroll=now+73000;strollReturns.clear()
}
function strollWeather(){
 if(map!==town)return '回到街上，就能约她们见面。';
 if(wetSky()||stormSky())return '等风雨停了，再约她们出门。';
 if(paused||helping||healthState()||S.swim||dayScene||rescue||meeting||lift||flight||stunned()||fear()||resting)return '等这边安顿好了再约吧。';
 if(sideTalk?.end>now||walkers.some(o=>o.seek))return '街坊正在说话，等她们聊完吧。'
}
function strollBusy(o){
 const l=S.book.lives[o.id];
 return !actorPresent(o)||goingHome(o)||o.commute||o.topple||o.seek||o.surprised>now||o.greetUntil>now||
  todo.includes(o)||letterRoute?.target===o.id||l.energy<22||l.mood<38||l.food<20||S.travel.list.some(v=>v.talking===o.id&&v.wait>clock())||
  sheet.dataset.open==='chat'&&talkId===o.id||voicesOnMap.get(o.id)?.end>now
}
function strollReason(a,d){
 if(stroll)return boardName(stroll.a)+'和'+boardName(stroll.d)+(stroll.until?'正在':'约在')+strollSpots[stroll.a][1]+'。';
 const reason=strollWeather();if(reason)return reason;
 const r=relation(a,d);
 if(r.dispute||r.value<0)return '两人还有点别扭，先帮她们捎句话吧。';
 if(r.strolledAt>clock()-180000)return '刚一起散过步，过几分钟再约吧。';
 for(const id of [a,d]){
  if(goingHome(places[id]))return boardName(id)+'现在'+neighborStatus(id)+'，等出门再约吧。';
  if(pierBusy(id)||strollBusy(places[id]))return boardName(id)+'这会儿走不开。'
 }
}
function strollCard(a,d){
 const r=relation(a,d),host=r.strollHost===a?d:a,[,site,hobby]=strollSpots[host],why=strollReason(a,d);
 const watching=stroll&&map===town;
 return '<article class="postCard"><b>相约散步</b><p>'+(why||boardName(host)+'想去'+site+hobby+'。')+'</p>'+
  (watching?btn('letters/stroll/watch','看看她们'):why?'':btn('letters/stroll/'+host+'_'+(host===a?d:a),'约她们去'+site,'major'))+'</article>'
}
function inviteStroll(key){
 if(key==='watch'&&stroll&&map===town){
  const p=places[strollSpots[stroll.a][0]];
  closePanel();camera.pan=true;camera.x=p.gx;camera.y=p.gy;$('focusBtn').hidden=false;return
 }
 const [a,d]=String(key).split('_');
 if(a===d||!residentKeys.includes(a)||!residentKeys.includes(d))return;
 const reason=strollReason(a,d);
 if(reason)return show(reason);
 if(!startStroll(a,d,true))return show('碰头的地方有点挤，稍后再约吧。');
 closePanel();show(boardName(a)+'和'+boardName(d)+'约在'+strollSpots[a][1]+'，等她们走到一起吧。',5200)
}
function strollBlocked(o,x,y){
 return reserved.has(y*W+x)||walkers.some(q=>q!==o&&!q.indoors&&q.gx===x&&q.gy===y)||
  map===town&&(Math.hypot(hero.x-x,hero.y-y)<1.25||path.some(([a,b])=>a===x&&b===y))
}
// Find a route through streets and bridges without ever disabling collision
// on the starting tile. Recheck each step as the player and neighbors move.
function strollPath(o,tx,ty,peer){
 const blocked=new Set(reserved);
 for(const q of walkers)if(q!==o&&!q.indoors)blocked.add(q.gy*W+q.gx);
 if(map===town){
  for(const [a,b] of path)blocked.add(b*W+a);
  for(let a=Math.floor(hero.x)-1;a<=hero.x+1.25;a++)for(let b=Math.floor(hero.y)-1;b<=hero.y+1.25;b++)
   if(Math.hypot(hero.x-a,hero.y-b)<1.25)blocked.add(b*W+a)
 }
 const start=o.y*W+o.x,end=ty*W+tx,q=[start],prev=new Int32Array(W*H).fill(-1);
 prev[start]=start;
 for(const k of q){
  if(k===end){
   const steps=[];
   for(let i=k;i!==start;i=prev[i])steps.push([i%W,Math.floor(i/W)]);
   return steps.reverse()
  }
  for(const [x,y] of around(town,k%W,Math.floor(k/W))){
   const j=y*W+x;
   if(prev[j]!==-1||blocked.has(j))continue;
   // Center tiles of narrow boardwalks can't leave a two-tile talking
   // gap. Plan along the rail instead of temporarily blocking a player.
   if(!talkTile(o,x,y,peer)){blocked.add(j);continue}
   q.push(j);prev[j]=k
  }
 }
}
function startStroll(a,d,manual){
 if(pierBusy(a)||pierBusy(d))return false;
 const p=places[strollSpots[a][0]],A=places[a],D=places[d];
 for(const dy of [0,1,-1,2])for(const dx of [0,-1,1]){
  const left=p.gx+dx-1,y=p.gy+dy,right=left+2;
  if(!free(town,left+1,y)||!free(town,left,y)||!free(town,right,y))continue;
  const x=A.x<=D.x?left:right,u=x===left?right:left;
  if(strollBlocked(A,x,y)||strollBlocked(D,u,y)||!talkTile(A,x,y,{x:u,y})||!talkTile(D,u,y,{x,y}))continue;
  stroll={a,d,manual,expires:clock()+150000,plans:{[a]:{x,y},[d]:{x:u,y}}};
  strollReturns.delete(A);strollReturns.delete(D);
  return true
 }
}
function finishStroll(){
 const {a,d}=stroll,[,site,hobby,hello,reply]=strollSpots[a],r=relation(a,d),b=S.book;
 const item={a,d,hello,reply,live:true,at:clock()};
 stroll.until=now+11500;
 for(const id of [a,d]){
  const o=places[id];o.face=o.x===Math.min(places[a].x,places[d].x)?'right':'left';
  o.watchSeaUntil=stroll.until;o.nextWalk=stroll.until;
  b.lives[id].mood=Math.min(100,b.lives[id].mood+2)
 }
 r.strollHost=a;r.strolledAt=r.at=item.at;r.last=reply;r.count++;r.value=Math.min(100,r.value+4);
 r.news=boardName(a)+'和'+boardName(d)+'在'+site+'碰了面，一起'+hobby+'。';
 pairNote(a,d,r.news);reportIsland('street',r.news);
 storeEntries([townEntry(item)]);b.talks.unshift(item);b.talks.length=Math.min(24,b.talks.length);b.turn++;
 sideTalk={...item,end:stroll.until};speak(a,hello,6600);speak(d,reply,8200,2600);
 if(stroll.manual)show(r.news);
 nextPair=now+100000;save()
}
function endStroll(){
 for(const id of [stroll.a,stroll.d]){
  const o=places[id];
  if(!o.indoors&&!goingHome(o)&&Math.hypot(o.homeX-o.x,o.homeY-o.y)>2){
   o.aidHome=true;strollReturns.set(o,{x:o.homeX,y:o.homeY})
  }
 }
 if(stroll.manual&&!stroll.until&&sheet.hidden&&map===town&&!healthState())show('这次没能碰面，等两人都有空再约吧。');
 stroll=null;nextStroll=now+150000
}
function strollTick(){
 if(!stroll){
  if(now<nextStroll||!sheet.hidden)return;
  nextStroll=now+18000;
  if(strollWeather())return;
  const pairs=[];
  for(const [i,a] of residentKeys.entries())for(const d of residentKeys.slice(i+1)){
   const r=relation(a,d),A=places[a],D=places[d];
   if(strollBusy(A)||strollBusy(D)||A.walk||D.walk||strollReturns.has(A)||strollReturns.has(D)||
      r.dispute||r.value<0||r.at>clock()-180000)continue;
   const score=o=>Math.hypot(o.x-hero.x,o.y-hero.y);
   const dist=Math.hypot(A.x-D.x,A.y-D.y);
   if(dist>58)continue;
   pairs.push({a,d,score:Math.min(score(A),score(D))+dist*.5-r.value*.45})
  }
  for(const {a,d} of pairs.sort((l,r)=>l.score-r.score)){
   if(relation(a,d).strollHost===a?startStroll(d,a,false):startStroll(a,d,false))break
  }
  return
 }
 if(stroll.until){if(now>=stroll.until||map!==town||rescue||helping)endStroll();return}
 const {a,d,plans}=stroll,r=relation(a,d);
 if(stroll.expires<=clock()||strollWeather()||strollBusy(places[a])||strollBusy(places[d])||r.dispute||r.value<0)return endStroll();
 if(sheet.hidden&&[a,d].every(id=>!places[id].walk&&places[id].x===plans[id].x&&places[id].y===plans[id].y))finishStroll()
}
function strollStep(o){
 const plan=stroll?.plans[o.id],leg=plan||strollReturns.get(o);
 if(!leg)return false;
 if(!plan){
  if(!o.aidHome||goingHome(o)||Math.hypot(o.x-leg.x,o.y-leg.y)<=2){
   strollReturns.delete(o);return false
  }
  if(strollBusy(o)||!sheet.hidden||map===town&&Math.hypot(hero.x-o.x,hero.y-o.y)<2)return false
 }
 if(!sheet.hidden||o.x===leg.x&&o.y===leg.y||leg.retry>now)return true;
 const step=leg.steps?.[0],peer=plan&&stroll.plans[o.id===stroll.a?stroll.d:stroll.a];
 if(!step||!around(town,o.x,o.y).some(([x,y])=>x===step[0]&&y===step[1])||strollBlocked(o,...step)||!talkTile(o,...step,peer)){
  leg.steps=strollPath(o,leg.x,leg.y,peer);
  if(!leg.steps?.length){
   leg.retry=now+1800;
   if(!plan)strollReturns.delete(o);
   return !!plan
  }
 }
 o.face=travelFace(leg.steps,o.x,o.y,o.face);
 const [x,y]=leg.steps.shift();
 [o.gx,o.gy]=talkTile(o,x,y,peer);
 o.walk={x,y,t:0};cell(town,x,y).solid=true;
 return true
}
