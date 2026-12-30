// Shared hooks for the living town. Only durable decisions and receipts go
// into S. A cached route never owns a square beyond the current footstep.
const pierMods=Object.create(null),pierList=[],pierSteps=[],pierPainters=[],pierDetails=[];
let pierLegs=new WeakMap();
function registerPier(id,mod){
 if(!/^[a-z]+$/.test(id)||pierMods[id])throw Error('Duplicate town page '+id);
 pierMods[id]=mod;pierList.push(mod);
 if(mod.step)pierSteps.push(mod);
 if(mod.draw)pierPainters.push(mod);
 if(mod.after)pierDetails.push(mod)
}
function pierInit(){
 pierLegs=new WeakMap();
 for(const m of pierList)m.init?.()
}
function pierTick(dt){for(const m of pierList)m.tick?.(dt)}
function pierBusy(id,except){
 return !!(stroll?.plans[id]||strollReturns.has(places[id])||pierSteps.some(m=>m!==pierMods[except]&&m.busy?.(id)))
}
function pierResident(o){
 if(!o||o.walk||o.topple||o.indoors||o.commute||o.seek||o.surprised>now||o.greetUntil>now||todo.includes(o)||letterRoute?.target===o.id)return false;
 for(const m of pierSteps)if(m.step(o))return true;
 return false
}
// A meeting can cross the portrait, but never finish directly in front of
// the player. Pick the same safe endpoint even if the player is still en route.
function pierMeetingSpot(x,y,a,b,radius=2.12){
 const distance=Math.hypot(x-a,y-b);
 return Math.abs(x-a)>=.85&&distance>=1.25&&distance<=radius+.00001
}
function pierStepTo(o,x,y,radius=1.65,meeting=false){
 if(!o||o.indoors||o.commute||o.topple||!Number.isFinite(x+y+radius)||radius<0||radius>10)return 'blocked';
 if(o.walk)return 'walk';
 const near=(a,b)=>meeting?pierMeetingSpot(x,y,a,b,radius):Math.hypot(x-a,y-b)<=radius+.00001;
 if(near(o.x,o.y)){pierLegs.delete(o);return 'here'}
 let leg=pierLegs.get(o);
 if(!leg||leg.x!==x||leg.y!==y||leg.radius!==radius||leg.meeting!==meeting){
  leg={x,y,radius,meeting};pierLegs.set(o,leg)
 }
 if(leg.wait>now)return 'blocked';
 const viable=(a,b)=>!strollBlocked(o,a,b)&&talkTile(o,a,b);
 const next=leg.steps?.[0];
 if(!next||!around(town,o.x,o.y).some(([a,b])=>a===next[0]&&b===next[1])||!viable(...next)){
  const start=o.y*W+o.x,queue=[start],prev=new Int32Array(W*H).fill(-1);
  prev[start]=start;leg.steps=[];
  search:for(const n of queue){
   for(const [a,b] of around(town,n%W,Math.floor(n/W))){
    const j=b*W+a;
    if(prev[j]!==-1)continue;
    prev[j]=n;
    if(!viable(a,b))continue;
    const inPortrait=map===town&&!walking&&!dash&&Math.abs(hero.x-a)<.85&&Math.abs(hero.y-b)<2.6;
    if(near(a,b)&&!inPortrait){
     for(let i=j;i!==start;i=prev[i])leg.steps.push([i%W,Math.floor(i/W)]);
     leg.steps.reverse();break search
    }
    queue.push(j)
   }
  }
  if(!leg.steps.length){leg.wait=now+1800;return 'blocked'}
 }
 o.face=travelFace(leg.steps,o.x,o.y,o.face);
 const [a,b]=leg.steps.shift();
 [o.gx,o.gy]=talkTile(o,a,b);
 o.walk={x:a,y:b,t:0};cell(town,a,b).solid=true;return 'walk'
}
// A public column is opt-in. Private exchanges, AI transcripts and wallet
// details have no implicit path to other characters or to the newspaper.
function bayEvent(info){
 if(!info?.kind||!info.title||!info.body)return '';
 const ids=list=>Array.isArray(list)?[...new Set(list.filter(x=>typeof x==='string'&&x.length<=60&&x))].slice(0,16):[];
 const e={kind:String(info.kind).slice(0,50),place:String(info.place||map.id).slice(0,60),
  title:String(info.title).slice(0,80),body:String(info.body).slice(0,540),actors:ids(info.actors),
  witnesses:ids(info.witnesses),scope:info.scope==='public'?'public':'private',source:String(info.source||'').slice(0,240)};
 const row=entry('bay',e.actors[0]||'town',JSON.stringify(e));
 if(info.key)row.uid='bay:'+e.kind+':'+String(info.key).slice(0,154);
 return storeEntries([row])?row.uid:''
}
function bayDecode(row){
 try{
  const e=JSON.parse(row.body);
  if(!e?.title||typeof e.body!=='string'||!Array.isArray(e.actors)||!Array.isArray(e.witnesses))return;
  return {...e,uid:row.uid,stamp:row.stamp}
 }catch{}
}
function bayFacts(q={}){
 const limit=clamp(Math.floor(+q.limit||36),1,300),out=[];
 for(let i=0;i<12;i++){
  const rows=records({kind:'bay',uid:q.uid,active:true,offset:i*80,limit:80,since:q.since,until:q.until,query:q.query});
  for(const row of rows){
   const e=bayDecode(row);
   if(q.scope==='public'&&(!publicClipping(e)||pierMods.memories?.knows?.('owner',row)===false))continue;
   if(!e||q.uid&&e.uid!==q.uid||q.kind&&e.kind!==q.kind||q.scope&&e.scope!==q.scope||
     q.actor&&!e.actors.includes(q.actor)||q.place&&q.place!==e.place)continue;
   out.push(e);if(out.length>=limit)return out
  }
  if(rows.length<80||q.uid)break
 }
 return out
}
function pierIcon(i){
 const n=Number.isInteger(i)&&i>=0&&i<16?i:14;
 return '<span aria-hidden="true" class="pierIcon" style="background-position:'+((n%4)*100/3)+'% '+(Math.floor(n/4)*100/3)+'%"></span>'
}
function pierLink(){
 return '<button class="pierRibbon" data-ui="pier">'+pierIcon(8)+'<b>小镇手账<small>当班 · 摆摊 · 街坊 · 建设</small></b><span>›</span></button>'
}
function pierMenu(){
 const cards=[
 ['shops',8,'海风商街','值班与货架'],['shops/stall',6,'广场摆摊','备货和小票'],
 ['shifts',0,'打工体验','八种小差事'],['projects',11,'一起建设','镇上的新变化'],
 ['circle',9,'街坊小聚','拜访与心事'],['leases',10,'在这里安家','住处与手艺'],
 ['notices',13,'公共留言板','接单与回信'],['gazette',12,'鲸湾日报','当日见闻']];
 const extra=pierList.flatMap(m=>m.cards?.()||[]);
 const html=cards.concat(extra).filter(([k])=>pierMods[k.split('/')[0]]).map(([k,i,title,line])=>
  '<button class="pierPage" data-ui="'+k+'">'+pierIcon(i)+'<b>'+esc(title)+'<small>'+esc(line)+'</small></b></button>').join('');
 openPanel('小镇手账','<div class="pierBand"><b>潮汐小镇</b><span>'+localDate(clock())+'　'+skyNow()+'</span></div><div class="pierPages">'+html+'</div>'+
 '<div class="row">'+btn('tasks','委托')+btn('living','她的生活')+btn('people','居民册')+'</div>','pier')
}
registerPier('pier',{action:pierMenu})

// A stop deliberately borrows the approach tile, never the action of the
// prop. Closing a shop, feeding sheep or accepting mail requires its own tap.
function pierReady(){
 return !paused&&!healthState()&&!condition&&!S.danger&&!S.swim&&!stunned()&&!flight&&!lift&&!rescue&&!guest&&!fear()
}
function pierHere(target,r=.8){
 const p=typeof target==='string'?places[target]:target;
 return !!p&&map.id===p.map&&Math.hypot(hero.x-p.gx,hero.y-p.gy)<=r&&!walking&&!dash
}
function pierGuide(page,target,data='',label=''){
 const pt=typeof target==='string'?places[target]:target;
 if(!pt||!maps[pt.map]||!pierMods[page]?.arrive)return show('这个地方暂时去不了。');
 if(!pierReady())return show('等溟月安顿好了再出门吧。');
 if(map.id!==pt.map&&(map!==town&&!places['out'+map.id]||pt.map!=='town'&&!places[pt.map]))return show('先回到镇上再出发。');
 const stop={id:'walkTo'+page,type:'pierStop',page,data,map:pt.map,gx:pt.gx,gy:pt.gy,label:label||pt.label||'约好的地方'};
 cancel();closePanel();follow();
 if(pierHere(pt,.15))return pierMods[page].arrive(stop);
 if(map.id!==pt.map){
  if(map!==town)todo.push(places['out'+map.id]);
  if(pt.map!=='town')todo.push(places[pt.map])
 }
 todo.push(stop);next()
}
