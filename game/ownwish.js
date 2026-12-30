// Personal keepsakes share the real market and errand purse. Only the wish,
// paid parcel and completed receipts survive a reload, never an in-flight offer.
const ownStories={
 stamp:['我想留一枚贝壳邮票，夹在自己的手账里。','我把邮票靠在本子旁边，边缘的小齿孔像一排白浪。'],
 ribbon:['海棠花谢得快，这根发带却能留住春天。','我把发带挽成蝴蝶结，窗边的风一吹，花瓣就动了。'],
 chart:['想摊开星图，找一找夜里跟着船走的那颗星。','我在海图上找到了灯塔，旁边空着的地方正好画一艘船。'],
 jam:['想在桌边留一罐海莓的颜色，等冬天也能看见。','我举着小罐对了对光，纸上那一点红像熟透的海莓。']
};
const ownIds=Object.keys(ownStories);
const ownCardWords={
 stamp:['贝壳信','邮票上的小贝壳，我多画了一道白边。把耳朵凑过来，就当我把今天的海浪也寄给你了。'],
 ribbon:['海棠结','风把发带吹开了两回，第三回才打好结。给你画下这朵不会被吹跑的花。'],
 chart:['归航星','我在海图上挑了一颗离家最近的星。哪天你回来得晚，就让它陪你走最后一小段路。'],
 jam:['甜一勺','刚才画果酱，差一点把夕阳也涂进罐子里。留一勺最亮的给你，等你想起这座岛时再打开。']
};
let ownRetry=0;
function chooseOwnGoal(id){
 const b=S.ownWish,available=ownIds.filter(k=>!b.collection[k]);
 if(!available.length)return null;
 const favorite={care:'stamp',nest:'jam',roam:'chart',music:'ribbon'}[leadWay()];
 const item=id||(available.includes(favorite)?favorite:available.sort((a,b)=>price(a)-price(b))[0]);
 return {item,chosen:!!id,at:clock(),first:price(item),paid:0}
}
function initOwnWish(){
 // Keep good receipts independently. Invalid proof of payment must never turn
 // into a free parcel, a new card or renewed permission to debit the purse.
 const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 const date=v=>Number.isSafeInteger(v)&&v>0&&v<=8640000000000000;
 const old=object(S.ownWish)?S.ownWish:{},list=object(old.collection)?old.collection:{};
 const validDay=typeof old.lastDay==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(old.lastDay);
 const b=S.ownWish={collection:{},display:'',enabled:old.enabled===true&&list===old.collection&&(validDay||old.lastDay===''),lastDay:validDay?old.lastDay:''};
 function readItem(v,id,receipt){
  if(!object(v)||!ownIds.includes(id)||v.item!==id||!Number.isSafeInteger(v.paid)||v.paid<0)return null;
  if(v.paid?!date(v.bought):v.bought!=null)return null;
  if(receipt?(!v.paid||!date(v.placed)):(v.placed!=null||v.card!=null))return null;
  const r={item:id,paid:v.paid};
  if(date(v.at))r.at=v.at;
  if(Number.isSafeInteger(v.first)&&v.first>0)r.first=v.first;
  if(typeof v.chosen==='boolean')r.chosen=v.chosen;
  if(v.paid){
   r.bought=v.bought;
   if(typeof v.automatic==='boolean')r.automatic=v.automatic;
   const day=localDate(r.bought);
   if(day>b.lastDay)b.lastDay=day
  }
  if(receipt){
   r.placed=v.placed;
   const c=v.card;
   if(object(c)&&c.at===r.placed&&(c.taken===0||date(c.taken))&&
      typeof c.title==='string'&&c.title.length>0&&c.title.length<=16&&
      typeof c.text==='string'&&c.text.length>0&&c.text.length<=180)
    r.card={title:c.title,text:c.text,at:c.at,taken:c.taken}
  }
  return r
 }
 for(const id of ownIds){
  if(!Object.hasOwn(list,id))continue;
  const r=readItem(list[id],id,true);
  if(r)b.collection[id]=r;else b.enabled=false
 }
 if(ownIds.includes(old.display)&&b.collection[old.display])b.display=old.display;
 b.goal=readItem(old.goal,old.goal?.item,false);
 if(!b.goal||b.collection[b.goal.item]){b.enabled=false;b.goal=chooseOwnGoal()}
 ownRetry=0
}
function carryingWish(){return !!S.ownWish?.goal?.paid}
function ownCardsWaiting(){
 return ownIds.filter(id=>{
  const card=S.ownWish?.collection?.[id]?.card;
  return card&&!card.taken
 }).length
}
function ownWishSummary(){
 const b=S.ownWish,g=b?.goal;
 if(!g)return b?.display?'四件小心愿都实现了，桌上摆着'+wares[b.display][0]+'。':'想给日记桌添件小东西。';
 const name=wares[g.item][0];
 if(g.paid)return '我买好了'+name+'，还要带回小屋摆在日记桌上。';
 return '在攒钱买'+name+'，零钱有 '+S.letters.pocket+' 枚，现价 '+price(g.item)+' 枚。'
}
// A gift selected in the purse has first claim on both money and stock.
function ownOffer(g,automatic=false,limit=Infinity){
 const id=g.item,b=S.letters,gift=b.shopping&&!b.shopping.paid?b.shopping.item:'';
 // remains() selects the active market. Keep its slot, price and basket together
 // even if the half hour changes between checking the tag and recording payment.
 const left=remains(id),market=S.fair,cost=price(id,market.slot),reserve=gift?price(gift,market.slot):0;
 const free=Math.max(0,b.pocket-reserve);
 let reason='';
 if(!Number.isSafeInteger(b.pocket)||b.pocket<0)reason='零钱账还没对上，先不买啦。';
 else if(cost>limit)reason='刚换市，价格涨了，先不买啦。';
 else if(left<=0)reason='这场已经卖完了，等下次换市吧。';
 else if(gift===id&&left===1)reason='最后一件要留给朋友。';
 else if(free<cost)reason='还差 '+(cost+reserve-b.pocket)+' 枚，我可以再跑几趟腿。';
 else if(automatic&&S.ownWish.lastDay>=localDate(clock()))reason='今天已经买过了，明天再逛。';
 else if(automatic&&cost>wares[id][1])reason='比平时贵，等便宜些再去。';
 return {cost,reserve,left,free,reason,market}
}
function ownWaitsForLetters(automatic){
 const b=S.letters;
 return !!letterRoute||automatic&&!!(b.job||b.free&&b.shopping?.paid)
}
function startOwn(automatic,limit=Infinity,again=''){
 const b=S.ownWish,g=again?b.collection[again]:b.goal;
 if(!g||personalTrip||again&&(carryingWish()||again===b.display))return false;
 if(automatic&&(!b.enabled||!auto))return false;
 if(ownWaitsForLetters(automatic)){if(!automatic)show('先把手头的留言和礼物送到吧。');return false}
 const target=g.paid?'table':'store',offer=g.paid?null:ownOffer(g,automatic,limit);
 if(offer?.reason){if(!automatic)ownWishPanel(offer.reason);return false}
 const data={token:g,item:g.item,quote:offer?.cost||0,again};
 return startPersonal('wish',target,automatic,data)
}
function ownWishAuto(){
 const b=S.ownWish;
 if(!b?.enabled||!b.goal||!auto||now<ownRetry||now<stopAt||walking||personalTrip||!sheet.hidden||
    daydream.mode==='quiet'||!letterSafe()||errandPause())return false;
 ownRetry=now+12000;
 return startOwn(true)
}
function checkOwnVisit(trip){
 const b=S.ownWish,d=trip.data,g=d.again?b.collection[d.again]:b.goal;
 if(!g||trip.kind!=='wish'||d.token!==g||d.item!==g.item||trip.target!==(g.paid?'table':'store')||
    !g.paid&&(!Number.isInteger(d.quote)||d.quote<1)||
    d.again&&(b.display===d.again||carryingWish())||!d.again&&b.collection[g.item])return {reason:'小心愿有变化，先看看手账吧。'};
 if(!personalHere(trip)||!lifeCanMove('wish',trip.automatic)||!sheet.hidden||ownWaitsForLetters(trip.automatic)||
    trip.automatic&&!b.enabled)return {reason:'先停一下，进度已经记下了。'};
 return g.paid?{}:ownOffer(g,trip.automatic,d.quote)
}
function ownArrival(trip){
 const {reason}=checkOwnVisit(trip);
 if(reason){show(reason);ownRetry=now+15000;return null}
 const d=trip.data,name=wares[d.item][0];d.arrived=true;
 if(trip.target==='store')return {seconds:3.6,pose:'compare',frames:['compare','pay'],line:'看看'+name+'的价签，再数一数零钱。'};
 if(d.again)return {seconds:2.6,pose:'arrange',frames:['arrange','smile'],line:'今天想把'+name+'摆在手边。'};
 return {seconds:4.5,pose:'arrange',frames:['arrange','write','offer'],line:'摆好'+name+'，再给你画张小画签。'}
}
function finishOwn(trip){
 const d=trip.data;
 if(!d.arrived||d.done||personalTrip||trip.stage!=='act'||!(trip.progress>=trip.style?.seconds))return false;
 d.done=true;
 const offer=checkOwnVisit(trip);
 if(offer.reason){show(offer.reason);ownRetry=now+15000;return false}
 const b=S.ownWish,g=d.token,id=g.item,name=wares[id][0],at=clock();
 if(trip.target==='store'){
  const cost=offer.cost,basket=offer.market.bought;
  basket[id]=(basket[id]||0)+1;
  g.paid=cost;g.bought=at;g.automatic=trip.automatic;
  if(b.lastDay<localDate(at))b.lastDay=localDate(at);
  pocketLine('给自己 · '+name,-cost);
  S.thought='我用自己攒的 '+cost+' 枚零钱，在海风杂货铺买到了'+name+'。';
  recordDay(S.thought,'goods');save();show(S.thought+' 回家啦！',4200);
  // The debit and paid parcel were saved together before requesting a new route.
  if(!startOwn(trip.automatic))show('买好了'+name+'，可以从小心愿继续带回家。',4200);
  return true
 }
 b.display=id;
 if(!d.again){
  // A card is born here, never from migrating an old receipt or re-displaying it.
  const [title,text]=ownCardWords[id];
  g.card={title,text,at,taken:0};
  g.placed=at;b.collection[id]=g;b.goal=chooseOwnGoal();if(!b.goal)b.enabled=false;
  S.thought='给你画了张「'+title+'」，收在小心愿里。';
  recordDay('日记桌上多了'+name+'。'+ownStories[id][1]+'我给你画了张「'+title+'」。','decor');
  keep('me','我花了 '+g.paid+' 枚自己的零钱买下'+name+'。'+ownStories[id][1]+'我给你画了张「'+title+'」。');
  // Leave a finished letter or an in-progress diary request alone.
  if(!pendingPage&&!S.book.pages.some(p=>p.date===S.book.date&&p.curated))writePage();
  mood(3)
 }else S.thought='今天想把'+name+'摆在手边。';
 stopAt=now+3900;showLivingPose(d.again?'smile':'offer',1800);show(S.thought,4700);save();return true
}
function paintOwnDisplay(o,x,y){
 const id=S.ownWish?.display;
 if(o!==places.table||map!==home||!id)return;
 oval(x+15,y-24,9,2,'#854b3255');frame(x+6,y-28,18,4,'#f7ce84','#915535');
 if(!drawTreasure(ctx,id,x+5,y-46,20))cropGoods(ctx,id,x+5,y-46,20)
}
function ownCardStrip(selected=''){
 const collection=S.ownWish.collection,ids=ownIds.filter(id=>collection[id]?.card);
 if(!ids.length)return '';
 const waiting=ownCardsWaiting();
 return '<div class="postCaption"><b>溟月送我的画签</b><span>'+(waiting?waiting+' 张待收':'已收下 '+ids.length+' 张')+'</span></div>'+
  '<div class="giftGrid replyGrid">'+ids.map(id=>{
   const c=collection[id].card;
   return btn('wishlife/card/'+id,treasureIcon(id)+esc(c.title)+'<small>'+(c.taken?'重读':'待收')+'</small>','giftPick'+(selected===id?' opened':''))
  }).join('')+'</div>'
}
function ownCardPanel(id){
 const r=S.ownWish.collection[id],c=r.card;
 const dated=t=>localDate(t)+' '+when(t);
 const accept=c.taken?'<small>'+dated(c.taken)+'<br>收下了这张画签</small>':btn('wishlife/accept/'+id+'_'+c.at,'收下这张画签','major');
 const letter='<article class="postCard postReply" data-own-card="'+id+'">'+wishPrint(id)+
  '<header>'+livingFigure('offer')+'<div><small>溟月画给你</small><b>'+esc(c.title)+'</b></div></header>'+
  '<p>'+esc(c.text)+'</p><div class="postCaption">'+accept+
  '<p class="postSign" style="margin:0">溟月　于鲸鱼小屋<small>'+dated(c.at)+'</small></p></div></article>';
 const source='<div class="goodsRow">'+treasureIcon(id)+'<div><b>画里的'+wares[id][0]+'</b><small>'+dated(r.bought)+
  ' 在海风杂货铺买下，用了 '+r.paid+' 枚自己攒的零钱。</small></div></div>';
 openPanel('送给你的小画签',letter+source+ownCardStrip(id)+
  '<div class="row">'+btn('wishlife','回到小心愿')+btn('living','回到她的生活')+'</div>','owncard')
}
function ownWishPanel(note=''){
 const b=S.ownWish,g=b.goal,active=personalTrip?.kind==='wish',busy=!!personalTrip;
 const owned=ownIds.filter(k=>b.collection[k]).sort((a,c)=>b.collection[c].placed-b.collection[a].placed);
 let html='<div class="postWallet"><small>跑腿和当班攒下的零钱</small><b>'+S.letters.pocket+' 枚</b><span>已带回小屋 '+owned.length+' / 4 件</span></div>';
 if(note)html+='<p class="paper">'+esc(note)+'</p>';
 html+=ownCardStrip();
 if(active){
  const t=personalTrip,status=t.stage==='act'?livingStops[t.target]:t.target==='store'?'去杂货铺':'带回小屋';
  html+='<div class="postCaption"><span>'+wares[t.data.item][0]+' · '+status+'</span>'+btn('close','继续','major')+btn('wishlife/pause','先停下')+'</div>'
 }
 else if(busy)html+='<small>手里的事还没做完，等一会儿再去吧。</small>';
 if(g){
  const id=g.item,name=wares[id][0],offer=!g.paid&&ownOffer(g);
  html+='<article class="postCard ongoing"><header>'+treasureIcon(id)+'<div style="flex:1"><small>'+(g.paid?'等着带回家':g.chosen?'我们选的心愿':'溟月的心愿')+'</small><b>'+name+'</b></div>'+livingFigure(g.paid?'carry':'wish')+'</header><p>'+ownStories[id][0]+'</p>';
  if(g.paid){
   html+='<small>'+localDate(g.bought)+' '+when(g.bought)+' 在海风杂货铺付了 '+g.paid+' 枚。包裹一直留着。</small>';
   if(!busy)html+=btn('wishlife/home/'+id,'带回日记桌','major')
  }else{
   const {cost,reserve,left,free,reason}=offer,base=wares[id][1];
   html+='<div class="postRoad"><span>现价 '+cost+' 枚</span><span>'+(cost===base?'平常价':(cost<base?'便宜 ':'贵了 ')+Math.abs(base-cost)+' 枚')+'</span><span>余 '+left+' 件</span></div>'+
    '<small>'+(g.first?'选中时 '+g.first+' 枚 · ':'')+when((offer.market.slot+1)*1800000)+' 换市</small>'+
    (reserve?'<small>给朋友的礼物留 '+reserve+' 枚，自己能用 '+free+' 枚。</small>':'')+
    '<div class="trustBar"><i style="width:'+Math.min(100,100*free/cost)+'%"></i></div>'+
    '<small>'+(reason||(b.enabled&&ownOffer(g,true).reason)||'零钱够了，一起去店里看看吧。')+'</small>';
   if(!busy){
    const primary=reason?(free<cost?btn('letters','去接留言','major'):btn('wishlife','再看行情')):btn('wishlife/buy/'+id+'_'+cost,'去买 · '+cost+' 枚','major');
    html+='<div class="lifeControls" style="grid-template-columns:1fr 1fr">'+primary+btn('letters/purse','看零钱账')+'</div>'
   }
   if(free<cost&&!S.letters.volunteer)html+='<small>想让她自己攒钱，可以在街角来信开启「自己逛时接留言」。</small>'
  }
  html+='</article>';
  html+='<div class="postCaption">自己逛时买给自己'+btn('wishlife/auto/'+(b.enabled?'off':'on'),b.enabled?'已开启':'已关闭',b.enabled?'major':'option')+'</div>'+
   '<small>开启后每天最多主动买一件，贵过平常价就等等。只花自己挣的零钱，给朋友的礼物优先。收齐四件就停。</small>';
  if(!g.paid&&!active){
   const others=ownIds.filter(k=>k!==id&&!b.collection[k]);
   if(others.length)html+='<div class="postCaption">也可以换个心愿'+(g.chosen?btn('wishlife/suggest','让溟月挑'):'')+'</div>'+
    others.map(k=>'<div class="goodsRow">'+treasureIcon(k)+'<div><b>'+wares[k][0]+'</b><small>现价 '+price(k)+' 枚</small></div>'+btn('wishlife/pick/'+k,'选这件')+'</div>').join('')
  }
 }else html+='<article class="postCard"><header>'+livingFigure('smile')+'<b>四件小心愿都实现了！</b></header><p>还记得第一件是怎么攒来的吗？翻翻下面的小票吧。</p></article>';
 if(owned.length){
  html+='<h3>我的收藏 · '+owned.length+' / 4</h3>';
  for(const id of owned){
   const r=b.collection[id],selected=[r.at?localDate(r.at)+' '+when(r.at):'',r.chosen==null?'':r.chosen?'一起挑选':'自己挑选',r.first?'当时 '+r.first+' 枚':''].filter(Boolean).join(' · ');
   html+='<article class="postCard"><header>'+treasureIcon(id)+'<div><b>'+wares[id][0]+'</b><small>'+(b.display===id?'日记桌上':'收在小屋里')+'</small></div></header>'+
    '<p>'+ownStories[id][1]+'</p><small>'+(selected?selected+'<br>':'')+
    localDate(r.bought)+' '+when(r.bought)+(r.automatic==null?' ':r.automatic?' 自己去了':' 一起去了')+'海风杂货铺 · 实付 '+r.paid+' 枚<br>'+localDate(r.placed)+' '+when(r.placed)+' 首次摆上日记桌</small>'+
    (b.display!==id&&!busy&&!g?.paid?btn('wishlife/display/'+id,'回小屋换上这件'):'')+'</article>'
  }
  html+='<div class="row">'+btn('book/pages','翻日记')+btn('archive/event','看足迹')+'</div>'
 }
 html+='<div class="row">'+btn('letters/purse','零钱包')+btn('living','回到她的生活')+'</div>';
 openPanel('给自己的小心愿',html,'ownwish')
}
function ownWishAction(k,t){
 if(!k)return ownWishPanel();
 const page=sheet.dataset.open,b=S.ownWish,g=b.goal,active=personalTrip?.kind==='wish';
 if(page!=='ownwish'&&page!=='owncard')return;
 if(k==='card'&&ownIds.includes(t)&&b.collection[t]?.card)return ownCardPanel(t);
 if(page==='owncard'){
  if(k!=='accept'||paused||document.hidden||window.pcBackground)return;
  const id=sheet.querySelector('[data-own-card]')?.dataset.ownCard;
  const c=ownIds.includes(id)&&b.collection[id]?.card;
  if(!c||c.taken||t!==id+'_'+c.at)return;
  c.taken=clock();
  recordDay('你收下了我画的「'+c.title+'」。','keepsake');save();
  return ownCardPanel(id)
 }
 if(k==='pause'&&active){stopPersonal();ownRetry=now+180000}
 if(k==='auto'&&g&&(t==='on'||t==='off')){
  b.enabled=t==='on';ownRetry=0;
  if(!b.enabled&&active&&personalTrip.automatic)stopPersonal();
  save()
 }
 if(!active){
  if(g&&!g.paid&&(k==='suggest'||k==='pick'&&ownIds.includes(t)&&!b.collection[t])){
   b.goal=chooseOwnGoal(k==='pick'?t:'');save()
  }
  if(k==='buy'&&g&&!g.paid){
   const [id,quote]=String(t).split('_');
   if(id===g.item&&Number.isInteger(+quote)&&+quote>0)return startOwn(false,+quote)
  }
  if(k==='home'&&g?.paid&&t===g.item)return startOwn(false);
  if(k==='display'&&!g?.paid&&ownIds.includes(t)&&b.collection[t]&&b.display!==t)return startOwn(false,0,t)
 }
 return ownWishPanel()
}
