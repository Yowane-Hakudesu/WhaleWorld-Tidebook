// 1.4 • Persist only observations and choices. Render caches and paths are transient.
const ways={care:['热心肠','会多去找街坊，喜欢送点心。'],roam:['好奇心','更常去追海鸥、走小路。'],nest:['恋家','更喜欢在家摆弄东西，或在附近发呆。'],music:['乐感','独处时更常哼起学过的歌。']};
const habitMap={friend:'care',chat:'care',help:'care',movein:'care',share:'care',visit:'care',wild:'roam',coast:'roam',date:'roam',decor:'nest',dream:'nest',song:'music',music:'music'};
const columns={errand:'街角来信',street:'街坊往来',movein:'新邻居',wild:'自然笔记',date:'岛上活动',music:'小镇乐声',song:'小镇乐声'};
const islandMenu=[['folk','星灯旅舍','安家与试工',11],['links','街坊往来','送礼与和好',2],['decor','布置小屋','家具与摆放',0],['cloth','衣装间','四季穿搭',-1],['wild','海岛生灵','观察与喂食',8],['dream','梦中群岛','找回旧时光',15],['traits','成长足迹','性格与习惯',5],['press','鲸湾小报','今日与往期',7]];
let isleAfter=0;
function loadIsland(){
 const a=S.isle??={closet:'auto',owned:[0],decor:{},locals:[],seen:{},papers:[],traits:{care:0,roam:0,nest:0,music:0},after:{},steps:[],lastTune:0};
 if(!a.seeded){
  a.seeded=true;
  for(const e of S.book.events.slice(-20))if(habitMap[e.kind])a.traits[habitMap[e.kind]]++;
 }
 loadHousing();isleAfter=0;resetFurniture();initWild();islandEdition()
}
function islandEdition(){
 const p=S.isle.papers,key=localDate(clock());
 if(p[0]?.date!==key){
  const i=p.findIndex(x=>x.date===key);
  p.unshift(i===-1?{date:key,items:[],weather:skies[naturalSky()][0],event:events[eventNow()]}:p.splice(i,1)[0]);p.length=Math.min(7,p.length)
 }
 return p[0]
}
// Legacy unsigned editions once copied the journal verbatim. Keep the archive
// intact and exclude only the specific private templates from public readers.
function pressPersonal(kind,text){
 if(typeof text!=='string')return true;
 if(kind==='date')return text==='这次没去，改天再见。'||/^错过了和.+的约定，下次早点出发吧。$/.test(text)||
  /^赶在暴雨前收好旧码头的缆绳和木箱，挣了 \d+ 枚贝壳币。$/.test(text);
 if(kind==='movein')return text.endsWith('得到了救治，住进星灯旅舍。')||
  text.includes('和溟月在星灯旅舍商量过，去')&&text.includes('完成了试工，确认留用后已到岗。');
 return kind==='music'&&/^寄给.+一段小曲，回信里多了三个音。$/.test(text)
}
function publicClipping(e){
 return e?.scope==='public'&&!e.hidden&&!pressPersonal(e.kind,e.body)
}
function reportIsland(kind,text,press){
 if(press===false)return;
 const items=islandEdition().items;
 if(!columns[kind]||items[0]?.text===text&&!press?.key)return;
 // The lodging system already filed one signed fact for this move. Mirror it in the weekly list only.
 if(!press?.mirror&&['song','music','wild','movein','date'].includes(kind))bayEvent({
  kind,place:press?.place||map.id,actors:press?.actors||['hero'],key:press?.key,
  title:columns[kind],body:short(text,100),scope:'public'
 });
 items.unshift({kind,text:short(text,100),at:clock()});items.length=Math.min(items.length,12)
}
function observeDay(kind,note,press){
 if(!S.isle)return;
 pierMods.agenda?.observe?.(kind);
 // No chat transcripts, personal memories or dreams in the public paper.
 if(['date','music','song','movein','wild'].includes(kind))reportIsland(kind,press?.text||note,press);
 const k=habitMap[kind],r=S.isle;
 if(!k||r.after[k]>clock())return;
 r.after[k]=clock()+45000;
 r.traits[k]=Math.min(100,r.traits[k]+2);
 if(r.traits[k]>=100)for(const j in ways)if(j!==k)r.traits[j]=Math.max(0,r.traits[j]-1);
 r.steps.unshift({k,at:clock(),note:kind==='chat'?'与街坊聊了一会儿。':short(note,55)});r.steps.length=Math.min(8,r.steps.length)
}
function leadWay(){
 const a=S.isle;if(!a)return '';
 return Object.keys(ways).filter(k=>a.traits[k]>=4).sort((x,y)=>a.traits[y]-a.traits[x]||(a.after[y]||0)-(a.after[x]||0))[0]||''
}
function temperament(){return ways[leadWay()]?.[0]||'还在尝试不同的生活'}
function personalTempo(h,set){
 if(h.personalUntil>now)return false;
 const k=pierMods.agenda?.tempo?.()||leadWay();if(!k)return false;
 h.personalUntil=now+145000;
 if(k==='roam'&&map===town){set('curious','想看看别处有没有新的小动物。',42,65);return true}
 if(k==='nest'||k==='music'){set('quiet',k==='music'?'想哼一段熟悉的小曲。':'想在熟悉的地方待会儿。',36,54);return true}
 if(k==='care'&&map===town){set('ramble','想去和街坊打声招呼。',45,62);return true}
 return false
}
function isleBanner(){return '<button class="gazette" data-ui="isle"><span>鲸湾生活</span><b>换装 · 小屋 · 梦境 · 小报　›</b></button>'}
const backIsle=()=>'<div class="row">'+btn('isle','鲸湾生活')+btn('tasks','委托与活动')+'</div>';
const stampArt=n=>'<canvas width="144" height="144" data-stamp="'+n+'"></canvas>';
function paintStamps(){
 for(const c of sheet.querySelectorAll('[data-stamp]')){
  const i=+c.dataset.stamp;
  if(i<0)dressIcon(c,-i-1);else drawStamp(c.getContext('2d'),i,72,139,131)
 }
}
function islandPanelHome(){
 openPanel('鲸湾生活','<div class="dayIntro"><b>'+localDate(clock()).slice(5).replace('-',' 月 ')+' 日　'+weather+'</b><span>'+esc(dressName())+' · '+temperament()+'</span></div>'+ 
 pierLink()+boardLink()+'<div class="whaleTiles">'+islandMenu.map(([k,title,sub,art])=>btn('isle/'+k,stampArt(k==='cloth'?-dressIndex()-1:art)+'<b>'+title+'</b><small>'+sub+'</small>','islet')).join('')+'</div><div class="row">'+btn('song','一起听潮')+btn('trust','小约定')+btn('tasks','委托')+'</div>','island');paintStamps()
}
function showGrowth(){
 const a=S.isle;
 openPanel('成长足迹','<div class="tideBanner"><canvas data-actor="me"></canvas><div><b>'+temperament()+'</b><span>经历会慢慢改变自己逛时的偏好。疲劳、吃饭和约定仍优先。</span></div></div>'+
 Object.entries(ways).map(([k,[name,line]])=>'<div class="trait"><b>'+name+'　'+a.traits[k]+'</b><div class="trustBar"><i style="width:'+a.traits[k]+'%"></i></div><small>'+line+'</small></div>').join('')+
 (pierMods.agenda?.growthLink?.()||'')+'<h3>最近留下的印象</h3>'+  (a.steps.map(s=>'<p class="paper"><b>'+ways[s.k][0]+' · '+when(s.at)+'</b><br>'+esc(s.note)+'</p>').join('')||'去观察一只小动物，或给邻居送点心。')+backIsle(),'traits')
}
function visibleIslandNews(page){
 const list=(Array.isArray(page?.items)?page.items:[]).slice(0,12).filter(e=>
  e&&!e.hidden&&Number.isFinite(e.at)&&columns[e.kind]&&!pressPersonal(e.kind,e.text));
 if(!list.length)return [];
 // Old mirrors have no UID. Match the same kind, exact body and publication
 // time. No correction text is ever substituted into either edition.
 const times=list.map(e=>e.at),since=Math.min(...times)-2000,until=Math.max(...times)+2001;
 const buckets=new Map(),limit=64;
 try{
  return list.filter(e=>{
   const kind=e.kind==='errand'?'town':'bay';
   if(!buckets.has(kind))buckets.set(kind,records({kind,since,until,limit},true));
   let rows=buckets.get(kind);
   if(rows.length>=limit)rows=records({kind,since:e.at-2000,until:e.at+2001,limit},true);
   return rows.length<limit&&!rows.some(r=>{
    if(Math.abs(r.stamp-e.at)>2000||!r.hidden&&pierMods.memories?.knows?.('owner',r)!==false)return false;
    if(kind==='town')return r.body===e.text;
    const f=bayDecode(r);
    return f?.body===e.text&&(f.kind===e.kind||e.kind==='movein'&&f.kind==='lodging')
   })
  })
 }catch{return []}
}
function readPress(page=0){
 islandEdition();const list=S.isle.papers,p=list[page]||list[0];
 const items=visibleIslandNews(p);
 openPanel('鲸湾小报',btn('gazette','看鲸湾日报和原始记录','major')+'<section class="news"><div>潮 汐 手 账　 /　'+p.date+'</div><h2>鲸 湾 小 报</h2><div>开刊天气 · '+p.weather+'　｜　'+p.event.split(' · ')[0]+'</div>'+
 pressExtra(p)+(items.length?items.map(e=>'<article><b>'+columns[e.kind]+'　'+when(e.at)+'</b><p>'+esc(e.text)+'</p></article>').join(''):'<p>今日还没有来稿。去探访新邻居、观察动物或与街坊合奏，回来就能看到动态。</p>')+
 '</section>'+btn('letters/day/'+p.date,'在我的时光轴回看这一天')+'<div class="row">'+list.map((s,i)=>btn('isle/press/'+i,i?s.date.slice(5):'今天',s===p?'major':'option')).join('')+'</div><small>保留最近七个有记录的日子。私人对话和梦境不会刊登。</small>'+backIsle(),'press')
}
function islandAction(k,t){
 const n=Number(t);
 if(!k)return islandPanelHome();
 if(k==='traits')return showGrowth();
 if(k==='press')return readPress(n||0);
 if(k==='links'||k==='pair'||k==='heal')return linksPage(k,t);
 if(['folk','job','hire','tenant','visit','drop','shelter'].includes(k))return housingAction(k,t);
 if(['cloth','wear','decor','buy','place','pick','remove','use'].includes(k))return interiorAction(k,t);
 if(['dream','step','wake','enter'].includes(k))return dreamAction(k,t);
 if(['wild','watch','treat','track'].includes(k))return wildAction(k,t)
}
function isleTick(dt){
 if(!S.isle)return;
 stepResidents(dt);
 trialTick(dt);lanternTick(dt);
 if(map===town)walkWild(dt);
 if(now<isleAfter&&Math.abs(clock()-lastHousingTick)<180000)return;
 lastHousingTick=clock();isleAfter=now+600;
 planNeighbors();
 for(const v of S.isle.locals)payday(v,clock());
 islandEdition();
 if(sheet.dataset.open==='guestRoom')refreshGuestRoom();
 if(sheet.dataset.open==='neighbor'&&$('lodging')&&$('lodging').dataset.room!==tenantRoom(lodger(+$('lodging').dataset.id)))newNeighbor(+$('lodging').dataset.id)
}
function islandActors(arr){
 if(map===town)arr.push(...wildActors);
 if(map!==town)roomLoss(arr);
 for(const v of S.isle.locals)if(inRoom(v)&&!lifting(v))arr.push(tenantActor(v))
}
function drawIslandObject(o,x,y){
 if(o.type==='deco'&&o.item===6&&S.isle.lamp)oval(x,y-14,21,18,'#ffdc7550');
 if(o.type==='lodger'){
  paintNeighbor(o,x,y)
 }else if(o.type==='wild')paintWild(o,x,y);
 else {oval(x,y,9,2,'#5c3a3044');drawStamp(ctx,o.item,x,y,23)}
}
