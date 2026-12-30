// Daily editions are views over recorded in-game facts. There is no inference
// from a diary, a private conversation, a balance or an unfulfilled ticket.
(()=>{
 'use strict';
 const columns={weather:'气象台',market:'今日菜篮',circle:'街坊来稿',craft:'街坊的手艺',shop:'商街',shift:'当班速写',building:'新邻居',construction:'共建专栏',notice:'布告栏',bulletin:'布告栏',notices:'布告栏',song:'潮音',music:'演奏会',wild:'自然笔记',date:'海岛活动',movein:'新邻居',storm:'修缮',sky:'观星'};
 const month=t=>localDate(t);
 const head=f=>f.kind==='construction'?100:f.kind==='movein'?88:f.kind==='circle'?80:f.kind==='notice'?75:f.kind==='shift'?61:50;
 const reportLabels={berry:'海莓',cake:'海莓蛋糕',jam:'海莓酱',tea:'花茶'};
 let pages=[],date='',slot=0,view=[],next=0;
 function init(){next=0;date='';pages=[];view=[]}
 function observe(force=false){
  const t=clock(),key=month(t),part=Math.floor(t/3600000);
  const sky=seaWeather(),sample=skyTrial>=0;
  const tag=key+'-'+part+(sample?'-trial'+skyTrial:'');
  const data=S.printLog??={};
  if(data.day!==key)data.summary='';
  if(data.tag===tag&&!force&&data.day===key&&data.price===key+'-'+Math.floor(t/900000))return;
  const current=Object.keys(reportLabels).map(k=>pierMods.shops?.quote?.(k)).filter(Boolean);
  const summary=current.map(o=>reportLabels[o.good]+' '+o.price+' 枚 · '+(o.open?'在售 '+o.qty+' 份':'休息中')).join('，');
  if(data.tag!==tag){
   const s=bayEvent({kind:'weather',place:'tower',scope:'public',title:sky+(sample?' · 天气体验':' · 自然天气'),
    body:'灯塔观测　'+when(t)+'，'+sky+'。'+(skies.find(o=>o[0]===sky)?.[1]||'')+(sample?'这是一次天气体验。':''),key:tag});
   if(s)data.tag=tag
  }
  if(summary&&data.summary!==summary){
   // One price card per quarter hour, plus the first observation of each day.
   // Never replace a published quote with a new price.
   const priceTag=key+'-'+Math.floor(t/900000);
   if(data.price!==priceTag){
    const s=bayEvent({kind:'market',place:'shop',scope:'public',title:'柜台采价 · '+when(t),
     body:summary+'。价格与余量以结账时为准。',key:priceTag});
    if(s){data.price=priceTag;data.summary=summary;data.day=key}
   }
  }
 }
 function tick(){
  if(now<next)return;next=now+60000;
  observe()
 }
 function nav(){
  return '<div class="row">'+btn('pier','小镇手账')+btn('notices','留言板')+btn('isle/press','往日小报')+'</div>'
 }
 function parse(key){
  const day=new Date(key+'T00:00:00');
  if(!Number.isFinite(+day)||!/^\d{4}-\d\d-\d\d$/.test(key)||month(+day)!==key||+day>clock())return parse(month(clock()));
  const shift=n=>+new Date(day.getFullYear(),day.getMonth(),day.getDate()+n);
  return {since:+day,until:shift(1),before:month(shift(-1)),after:month(shift(1)),date:key}
 }
 function contributor(f){
  if(!f)return '';
  return f.actors.filter(id=>residentKeys.includes(id)).map(boardName).join('、')
 }
 function person(f){return f.actors.find(id=>residentKeys.includes(id))}
 function card(f,big=false){
  const at=view.push(f.uid)-1,who=contributor(f),id=person(f);
  return '<article class="pressCut'+(big?' front':'')+'"><div><span>'+esc(columns[f.kind]||'镇上见闻')+'</span><time>'+when(f.stamp)+'</time></div>'+
   (id?'<canvas data-actor="'+id+'" aria-label="'+esc(boardName(id))+'"></canvas>':'')+'<h3>'+esc(f.title)+'</h3>'+
   '<p>'+esc(f.body)+'</p><footer><span>'+esc(who||'鲸湾采编室')+'</span>'+btn('gazette/source/'+at,'原始记录','pressLink')+'</footer></article>'
 }
 function issue(key=month(clock()),n=0){
  observe(true);const span=parse(key);date=span.date;view=[];
  const facts=bayFacts({since:span.since,until:span.until,scope:'public',limit:300});
  const sky=facts.find(e=>e.kind==='weather'),prices=facts.find(e=>e.kind==='market');
  const body=facts.filter(e=>!['market','weather'].includes(e.kind)).sort((a,b)=>head(b)-head(a)||b.stamp-a.stamp);
  slot=clamp(Math.floor(+n||0),0,Math.max(0,Math.ceil(body.length/6)-1));pages=body.slice(slot*6,slot*6+6);
  let paper='<section class="pressPaper"><div class="pressDate">'+btn('gazette/date/'+span.before,'前一天','pressLink')+
   '<time>'+esc(date)+'</time>'+btn(span.until<=clock()?'gazette/date/'+span.after:'gazette',span.until<=clock()?'后一天':'今天','pressLink')+'</div>'+
   '<header>'+pierIcon(12)+'<strong>鲸湾日报</strong><div>潮汐小镇　·　公开见闻</div></header>';
  if(pages.length)paper+=card(pages[0],true);
  else if(sky)paper+='<p>还没有新的来稿。今天的观测已收在下面。</p>';
  else paper+='<p>这天没有留下公开记录。</p>';
  const dispatch=body.find(f=>f.kind==='circle'&&person(f));
  if(dispatch&&dispatch!==pages[0]&&!slot&&!pages.includes(dispatch))paper+=card(dispatch);
  if(!slot){if(sky)paper+=card(sky);if(prices)paper+=card(prices)}
  paper+=pages.slice(1).map(f=>card(f)).join('')+'</section><div class="row">'+
   (slot?btn('gazette/page/'+(slot-1),'前一版'):'')+(body.length>(slot+1)*6?btn('gazette/page/'+(slot+1),'翻到下版'):'')+
   btn('gazette','今日最新')+btn('gazette/calendar','查往期')+'</div>'+nav();
  openPanel('鲸湾日报',paper,'gazette')
 }
 function original(key){
  const uid=view[key],f=uid&&bayFacts({uid,scope:'public',limit:1})[0];
  if(!f)return issue(date,slot);
  const other=f.source&&bayFacts({uid:f.source,scope:'public',limit:1})[0],prev=other?view.push(other.uid)-1:-1;
  const name=maps[f.place]?.name||places[f.place]?.label||'潮汐小镇';
  const actors=f.actors.map(id=>id==='hero'||id==='me'?'溟月':residentKeys.includes(id)?boardName(id):/^wander\d+$/.test(id)?travelName(+id.slice(6)):'').filter(Boolean);
  openPanel('采编室 · 原始记录','<section class="pressPaper"><div class="pressDate">'+month(f.stamp)+'　'+when(f.stamp)+' · '+esc(name)+'</div><h3>'+esc(f.title)+'</h3><p>'+esc(f.body)+'</p>'+
   (actors.length?'<small>参与者　'+esc(actors.join('、'))+'</small>':'')+
   '<small>这份记录可在小镇公开阅读。</small></section><div class="row">'+(other?btn('gazette/source/'+prev,'追溯上一条'):'')+btn('gazette/page/'+slot,'回到这一版')+
   (f.kind==='market'?btn('shops','看实时货架'):f.kind==='weather'?btn('sky','天气手账'):'')+'</div>','gazette')
 }
 function calendar(){
  const list=records({kind:'bay',actor:'town',limit:100,active:true}).filter(r=>pierMods.memories?.knows?.('owner',r)!==false).map(bayDecode).filter(publicClipping);
  const dates=[...new Set(list.map(r=>month(r.stamp)))].slice(0,10);
  openPanel('翻阅往期','<form class="pressPicker" id="issueDay"><input required type="date" aria-label="日报日期" value="'+date+'" max="'+month(clock())+'"><button class="major">找这一天</button></form>'+
   '<h3>最近的观测日</h3><div class="spots">'+dates.map(t=>btn('gazette/date/'+t,t)).join('')+'</div>'+nav(),'gazette');
  $('issueDay').onsubmit=e=>{e.preventDefault();issue(e.target.elements[0].value)}
 }
 function action(k,t){
  if(k==='calendar')return calendar();
  if(k==='source'&&/^\d+$/.test(t))return original(+t);
  if(k==='page'&&date)return issue(date,+t);
  return issue(k==='date'?t:undefined)
 }
 registerPier('gazette',{init,tick,action})
})();
