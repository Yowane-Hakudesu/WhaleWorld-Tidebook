// All captions below come from local state. No private ledger text enters the paper.
function boardLink(){
 const b=refreshBoard(),j=b.job;
 const title=j?errands[j.i][4]:'今天有 '+(b.posted.length-b.done.length)+' 张留言';
 return btn('letters','<i aria-hidden="true"></i><span><b>街角来信</b><small>'+title+'　·　'+b.pocket+' 枚零花钱</small></span><strong>›</strong>','postLink')
}
function mailNav(tab){
 return '<nav class="postNav">'+[['','留言板'],['replies','回信册'],['purse','零钱包'],['day','时光轴'],['isle/press','小报']].map(([k,label])=>btn(k.includes('/')?k:'letters/'+k,label,k===tab?'picked':'option')).join('')+'</nav>'
}
function letterCard(i,active){
 const b=S.letters,j=b.job,[a,d,site,item,title,line]=errands[i],done=b.done.includes(i);
 const step=active?(j.picked?2:1):0;
 const actions=done?btn('letters/replies/'+i,'读'+boardName(d)+'的回信'):active?
  '<div class="postButtons">'+btn('letters/start/'+j.at,step===2?'送给'+boardName(d):'带我取件','major')+
  btn('letters/delegate/'+j.at,'交给溟月')+'</div><details><summary>暂时放下</summary><p>进度可以留到明天。退回留言会一并归还代领的物品。</p>'+btn('letters/cancel/'+j.at,'退回留言')+'</details>':
  j?'':btn('letters/take/'+b.day+'_'+i,'接下留言','major');
 return '<article class="postCard '+(active?'ongoing':done?'signed':'')+'">'+
 '<header><canvas width="96" height="96" data-actor="'+a+'"></canvas><div><small>'+boardName(a)+' 寄给 '+boardName(d)+'</small><b>'+title+'</b></div>'+itemImage(item)+'</header>'+
 '<p>'+line+'</p><div class="postRoad"><span class="'+(step===1?'lit':'')+'">'+(step===2||done?'✓ ':'')+errandSite(site)+'</span><i></i><span class="'+(step===2?'lit':'')+'">'+boardName(d)+'</span><strong>'+(done?'已送达':'+10 枚')+'</strong></div>'+
 (active?'<small>'+(j.auto&&auto?'自己逛中 · ':'')+(step===2?'已取件，等一次当面交接。':'预留物品免费领取，不用自备。')+'</small>':'')+actions+'</article>'
}
function boardPanel(){
 const b=refreshBoard(),j=b.job;
 openPanel('街角来信',mailNav('')+
 '<div class="postScene"><canvas id="postSky" width="184" height="48"></canvas><span>'+b.day.slice(5).replace('-',' / ')+'　'+esc(seaWeather())+'</span><b>鲸湾留言板</b></div>'+
 '<div class="postCaption">'+(j?'正在帮忙 · 可以跨日继续':'每天三张，选一件小事出发')+btn('isle/links','街坊往来')+'</div>'+
 (j?letterCard(j.i,true):'')+b.posted.filter(i=>i!==j?.i).sort((a,d)=>Number(b.done.includes(a))-Number(b.done.includes(d))).map(i=>letterCard(i,false)).join('')+
 '<div class="postCaption"><b>自己逛时接留言</b>'+btn('letters/volunteer',b.volunteer?'已开启':'已关闭',b.volunteer?'major':'option')+'</div>'+
 '<small>开启后，溟月每天最多自己选一张，先照顾身体、赴约和避雨。你可以随时接手。报酬放进她自己的零钱包。</small>'+backIsle(),'board152');
 paintQuay($('postSky'))
}
function paintQuay(canvas){
 // Tiny day/night postcard sized for both the handheld sheet and the desktop dock.
 const c=canvas.getContext('2d'),dark=skyDark(),rain=wetSky(),sea=dark?'#1e547a':'#369baf';
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const glow=dark?'#ffdb86':'#fff6c9',ink='#214468';
 const sky=c.createLinearGradient(0,0,0,36);sky.addColorStop(0,dark?'#192c5d':rain?'#5683a6':'#68c8dc');sky.addColorStop(1,dark?'#825888':rain?'#b9d3da':'#ffe3ac');
 box(0,0,184,48,sky);box(0,33,184,15,sea);
 for(let i=0;i<70;i++)box(Math.floor(seed(i,1)*184),34+i%14,1+i%6,1,i%3?'#ffffff43':'#ffedba8a');
 for(let i=0;i<36;i++){
  const x=Math.floor(seed(i,9)*182),y=Math.floor(seed(i,2)*27);
  if(rain)box(x,y,1,3,'#d9faff85');
  else if(dark)box(x,y,1,1,glow);
  else if(i%8===0){box(x,y,18,2,'#fff7da');box(x+4,y-2,8,2,'#fff7da')}
 }
 for(let y=-6;y<=6;y++){const dx=Math.round(Math.sqrt(37-y*y));box(124-dx,15+y,dx*2+1,1,glow)}
 for(let x=85;x<184;x+=3){const y=32-Math.round(Math.max(0,1-Math.abs(x-155)/56)*6+seed(x,11)*3);box(x,y,3,35-y,'#437c80')}
 const roof=(x,y,w,col)=>{for(let i=0;i<6;i++)box(x+i,y-i,w-i*2,1,col);box(x,y,w,1,ink)};
 for(const [x,y,col] of [[105,30,'#b94f4b'],[122,29,'#45608e'],[165,27,'#cc6950']]){
  box(x,y,13,8,'#ffdeb0');roof(x-2,y,17,col);box(x+2,y+3,3,3,glow);box(x+8,y+2,3,6,ink)
 }
 box(145,13,10,21,ink);box(146,13,8,20,'#fff4d4');box(146,21,8,5,'#d75c51');
 box(144,10,12,7,ink);box(146,11,8,5,glow);box(149,11,1,5,ink);roof(143,10,14,'#e86750');
 box(149,2,1,4,ink);box(150,2,5,2,'#ffab6b');box(142,17,16,1,ink);
 for(let x=94;x<184;x+=9)box(x,36,2,5,ink);
 box(93,35,91,2,'#a6644b');box(93,34,91,1,'#ffdb95');
 for(let i=0;i<3;i++){const x=97+i*7,y=15-i%2*5;box(x,y,2,1,ink);box(x+2,y+1,1,1,ink);box(x+3,y,2,1,ink)}
}
function repliesPanel(n){
 const notes=S.letters.replies;
 const keys=Object.keys(notes).sort((a,b)=>notes[b].last-notes[a].last);
 const i=keys.includes(n)?n:keys[0];
 let letter='';
 if(i!=null){
  const [a,d,,item,title,,reply]=errands[i],m=notes[i];
  letter='<article class="postCard postReply"><header><canvas data-actor="'+d+'"></canvas><div><small>'+boardName(d)+' 写给溟月</small><b>'+title+'</b></div>'+itemImage(item)+'</header>'+
   '<p>溟月，</p><p>'+reply+'</p><p class="postSign">—— '+boardName(d)+'</p><small>第一次送达于 '+localDate(m.first)+'　·　已送达 '+m.count+' 次</small>'+
   '<div class="postButtons">'+btn('letters/day/'+localDate(m.first),'回看那天')+btn('letters/pair/'+a+'_'+d,'共同行迹')+'</div></article>'
 }
 openPanel('我的回信册',mailNav('replies')+'<div class="postCaption"><b>鲸湾邮戳</b><span>收到 '+keys.length+' / '+errands.length+' 封</span></div>'+
  '<div class="giftGrid replyGrid">'+errands.map(([,d,,item],index)=>notes[index]?
   btn('letters/replies/'+index,itemImage(item)+boardName(d),'giftPick'+(+i===index?' opened':'')):
   '<div class="sealed"><i>✉</i>'+boardName(d)+'</div>').join('')+'</div>'+
  (letter||'<p class="paper">把留言里的东西送到朋友手里，就能收到她的回信。每封信都会记着初次送达的日子。</p>'+btn('letters','去接一张留言','major')),'replies152')
}
function pursePanel(){
 const b=S.letters,g=b.shopping,suggestion=proposePresent();
 const cost=g&&price(g.item),ready=g&&(g.paid||b.pocket>=cost&&remains(g.item)>0);
 const pick=g?'<header class="postGift">'+itemImage(g.item)+'<div><small>小目标 · 送给'+boardName(g.who)+'</small><b>'+wares[g.item][0]+'</b></div><canvas data-actor="'+g.who+'"></canvas></header>'+
 '<p>'+(g.paid?'已花 '+g.paid+' 枚，礼物收好了。现在去找'+boardName(g.who)+'吧。':'杂货铺现价 '+cost+' 枚 · 余 '+remains(g.item)+' 件。'+(ready?'我攒够了，可以出发了！':!remains(g.item)?'等下一场赶集再去吧。':'还差 '+(cost-b.pocket)+' 枚。'))+'</p>'+
 '<div class="trustBar"><i style="width:'+(g.paid?100:Math.min(100,100*b.pocket/cost))+'%"></i></div><div class="postButtons">'+
 (ready?btn('letters/gift',g.paid?'亲手送去':'去杂货铺','major'):btn('letters','接点小事','major'))+(!g.paid?btn('letters/reset','换个目标'):'')+'</div>':
 '<b>下份礼物想送给谁？</b><p>我想给'+boardName(suggestion.who)+'挑一件'+wares[suggestion.item][0]+'。也听听你的主意。</p>'+
 '<div class="giftGrid">'+residentKeys.map(id=>btn('letters/pick/'+id,'<canvas data-actor="'+id+'"></canvas>'+boardName(id),'giftPick')).join('')+'</div>';
 openPanel('溟月的零钱包',mailNav('purse')+btn('wishlife','给自己的小心愿')+btn('pinshop','海星发卡')+'<div class="postWallet"><small>跑腿和当班攒下的贝壳币</small><b>'+b.pocket+' 枚</b><span>帮忙 '+(b.finished||0)+' 次　送礼 '+b.gifts+' 次</span></div>'+
 (b.unmatchedGift?'<p class="paper">有一份旧礼物的记录不完整，已另外保留。'+(Number.isSafeInteger(b.unmatchedGift.paid)&&b.unmatchedGift.paid>0?'原单已付 '+b.unmatchedGift.paid+' 枚，不会再次扣款。':'这份旧计划不会再扣款。')+'</p>':'')+
 '<article class="postCard">'+pick+'</article><div class="postCaption"><b>自己逛时挑礼物</b>'+btn('letters/free',b.free?'已开启':'已关闭',b.free?'major':'option')+'</div>'+
 '<small>开启后，溟月每天最多主动送一份。她只花自己的零钱，购买时占用商店库存。已选的目标优先。</small><h3>我的收支</h3>'+
 (b.book.map(a=>'<div class="coinLine"><span><small>'+localDate(a.at).slice(5)+'　'+when(a.at)+'</small>'+esc(a.text)+'</span><b>'+(a.amount>0?'+':'')+(a.amount||'✓')+'</b></div>').join('')||'<p class="paper">等我赚到第一枚，就把它记在这里。</p>')+backIsle(),'wallet152')
}
function pairPanel(key){
 const [a,d]=key.split('_');
 if(!residentKeys.includes(a)||!residentKeys.includes(d)||a===d)return;
 const r=relation(a,d),scenes=r.scenes||[];
 openPanel('共同行迹','<div class="pairHead"><canvas data-actor="'+a+'"></canvas><div><b>'+boardName(a)+' · '+boardName(d)+'</b><br>'+linkName(r)+' · 往来 '+r.count+' 次</div><canvas data-actor="'+d+'"></canvas></div>'+
 strollCard(a,d)+
 (r.gift&&people[r.giver]?'<p class="paper">留作纪念 · '+boardName(r.giver)+'送的'+esc(r.gift)+'</p>':'')+
 '<h3>最近的五件小事</h3>'+(scenes.map(s=>'<article class="postMoment"><small>'+localDate(s.at)+'　'+when(s.at)+'</small>'+esc(s.text)+'</article>').join('')||'<p class="paper">'+esc(r.news||'还没有一起做过什么。')+'</p>')+
 '<div class="row">'+btn('isle/links','街坊往来')+btn('letters','看看留言')+btn('archive/town','往日街谈')+'</div>','pair152')
}
function letterContext(id){
 const b=S.letters;if(!b)return;
 if(id==='me')return {零花钱:b.pocket,留言:b.job?errands[b.job.i][4]+(b.job.picked?'，已取件':'，待取件'):undefined,礼物:b.shopping?wares[b.shopping.item][0]+'给'+boardName(b.shopping.who)+(b.shopping.paid?'，已购买':'，未购买'):undefined,最近:b.book.slice(0,2).map(x=>x.text)};
 return Object.entries(S.book.links).filter(([key])=>key.split('/').includes(id)).flatMap(([,r])=>r.scenes||[]).sort((a,b)=>b.at-a.at).slice(0,2).map(x=>x.text)
}
function letterReply(id,q){
 if(id==='me'&&/零花钱|零钱包/.test(q)&&/多少|还剩|攒了|几枚/.test(q))return '我自己攒下了 '+S.letters.pocket+' 枚贝壳币。'+(S.letters.shopping?'想送给'+boardName(S.letters.shopping.who)+'的礼物，我还记得。':'每一笔都记在零钱包里啦。');
 if(id!=='me'&&/最近.*(邻居|街坊|和谁|跟谁)/.test(q)){
  const line=letterContext(id)?.[0];if(line)return '我记得最近这件事。'+line
 }
 return ''
}
function pressExtra(p){
 const b=refreshBoard();
 if(p.date!==localDate(clock()))return '';
 return '<p class="pressStrip">海风杂货铺　蛋糕 '+price('cake')+' 枚　·　'+(remains('cake')?'余 '+remains('cake')+' 份':'售罄')+'<br>此刻 '+esc(seaWeather())+'　·　今日留言已送达 '+(b.delivered||0)+' 件</p>'+btn('letters','翻开留言板')
}
function dayTimeline(value=''){
 const [raw,index]=value.split('_'),date=/^\d{4}-\d{2}-\d{2}$/.test(raw)?raw:localDate(clock());
 const page=Math.max(0,Math.floor(+index||0)),a=new Date(date+'T00:00:00'),shift=n=>new Date(a.getFullYear(),a.getMonth(),a.getDate()+n).getTime();
 const list=pierMods.memories.rows({timeline:true,byDate:true,since:+a,until:shift(1),offset:page*12,limit:13,active:true});
 const rows=list.slice(0,12).map(r=>{
  let line=esc(r.body);
  if(r.kind==='bay'){
   const e=bayDecode(r);
   line=e?'<details><summary>'+esc(e.title)+'</summary><p>'+esc(e.body)+'</p><small>'+(e.scope==='public'?'公开见闻':'私人记事')+'</small></details>':'这条见闻暂时读不到。'
  }
  if(r.kind==='memory'&&r.body.startsWith('你说过「')){
   line='<details><summary>你让她记住的话</summary><p>'+line+'</p></details>'
  }
  if(r.kind==='chat'){
   const [q,reply]=JSON.parse(r.body);
   line='<details><summary>与'+esc(ledgerTitle(r.actor))+'的对话'+(r.star?' ★':'')+'</summary><p>'+esc(q)+'</p><p>'+esc(reply)+'</p></details>'
  }
  return '<article class="postMoment"><small>'+when(r.stamp)+'　'+(sections[r.kind]||'印记')+(r.kind==='memory'?' · '+esc(ledgerTitle(r.actor)):'')+'</small>'+line+'</article>'
 }).join('');
 openPanel('我的时光轴',mailNav('day')+'<div class="postCaption">'+btn('letters/day/'+localDate(shift(-1)),'前一天')+'<b>'+date+'</b>'+(shift(1)<=clock()?btn('letters/day/'+localDate(shift(1)),'后一天'):btn('letters/day','今天'))+'</div>'+
 '<form id="postDate"><input type="date" aria-label="跳到日期" required max="'+localDate(clock())+'" value="'+date+'"><button>翻到这天</button></form><small>个人档案 · 从新到旧。对话原文默认收起。</small>'+btn('memories/date/'+date,'展开当天 · 原话与核对')+
 (rows||'<p class="paper">这天还没有留下记录。</p>')+
 '<div class="row">'+(page?btn('letters/day/'+date+'_'+(page-1),'较新'):'')+(list.length>12?btn('letters/day/'+date+'_'+(page+1),'更早'):'')+btn('archive/event','搜索档案')+btn('years/day/'+date,'编年史')+'</div>','timeline152');
 $('postDate').onsubmit=e=>{e.preventDefault();dayTimeline(e.target.elements[0].value)}
}

function letterPin(){
 const pin=$('letterPin'),{job,shopping}=S.letters;
 const gift=letterRoute?.type==='gift'||!job&&shopping?.paid;
 const hide=!!personalTrip||!gift&&!job||!sheet.hidden||!letterSafe()||camera.pan||!$('echoNote').hidden;
 if(pin.hidden!==!!hide)pin.hidden=!!hide;
 if(hide)return;
 const id=letterTarget(gift?'gift':'job'),name=people[id]?boardName(id):errandSite(id);
 const text=(letterRoute?'在路上 · ':auto||walking?'下一站 · ':people[id]?'送给':'去取件 · ')+name+'  ›';
 if(pin.textContent!==text)pin.textContent=text
}
