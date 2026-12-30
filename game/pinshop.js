// A one-off purchase and a repeatable stop in front of the wardrobe.
// Only the receipt persists. A path or an interrupted animation never pays.
(() => {
 'use strict';
 const cost=12,box=()=>S.starcase;
 function init(){
  const t=box(),valid=n=>Number.isSafeInteger(n)&&n>0&&n<8.64e15;
  const q=S.starcase={bought:0,paid:0,tries:0,last:0,uid:''};
  if(!valid(t?.bought)||t.paid!==cost)return;
  q.bought=t.bought;q.paid=cost;
  if(typeof t.uid==='string'&&t.uid.startsWith('bay:pin:'))q.uid=t.uid.slice(0,154);
  if(valid(t.last)&&valid(t.tries)){q.last=t.last;q.tries=Math.min(999999,t.tries)}
 }
 function quote(){
  const b=S.letters,g=b.shopping,staff=pierMods.shops.status('shop');
  const reserve=g&&!g.paid&&wares[g.item]?price(g.item):0;
  const free=Number.isSafeInteger(b.pocket)?Math.max(0,b.pocket-reserve):0;
  const reason=box().bought?'已经收进星盒啦。':!staff.open?'杂货铺'+staff.reason+'。':staff.staff==='hero'?'等别的店员接班再来挑发卡吧。':
   free<cost?'还差 '+(cost-free)+' 枚零钱，可以去当班或跑腿。':'';
  return {reserve,free,reason,staff}
 }
 function panel(note=''){
  const q=box(),b=!!q.bought,p=quote(),t=personalTrip;
  const summary=b?'我用自己的 '+q.paid+' 枚零钱买了这枚小海星。试戴完，放回衣柜里的星盒。':'等攒够 '+cost+' 枚，我想去杂货铺买下它。只用我跑腿和当班挣的零钱。';
  const detail=b?localDate(q.bought)+' 买下<br>'+(q.tries?'试戴 '+q.tries+' 次':'还没试过'):
   '杂货铺　'+p.staff.reason+(p.reserve?'　·　给朋友的礼物留 '+p.reserve+' 枚':'');
  const help=note||(!b?p.reason:'');
  const act=t?btn('living','查看手头的事','major'):b?btn('pinshop/try','去衣柜试戴','major'):
   !p.reason?btn('pinshop/buy','去买发卡 · 12 枚','major'):btn('pinshop','再看一眼');
  openPanel('海星发卡','<div class="pierBand"><b>星盒里的小海星</b><span>零钱 '+S.letters.pocket+' 枚</span></div>'+
   '<div class="lifeTiles"><article class="lifeTile">'+livingFigure(b?'pinshy':'unpin')+'<span><b>'+(b?detail:esc(detail))+'</b><small>'+summary+'</small></span></article></div>'+
   (help?'<p class="paper">'+esc(help)+'</p>':'')+'<div class="row">'+act+btn('letters/purse','核对零钱')+'</div>'+
   '<div class="row">'+(b?btn('isle/cloth','衣柜'):btn('shops','柜台排班'))+btn('shifts','去打工')+btn('letters','去跑腿')+btn('living','她的生活')+'</div>','pinshop');
  paintLivingCards()
 }
 function action(k){
  const buy=k==='buy';
  if(!buy&&k!=='try')return panel();
  if(personalTrip||!pierReady()||!lifeCanMove('pinshop',false))return panel('等手头的事忙完，身体舒服了再去吧。');
  if(buy&&quote().reason||!buy&&!box().bought)return panel();
  startPersonal('pinshop',buy?'store':'shelf',false,{task:k,token:box(),title:buy?'挑海星发卡':'试戴海星发卡',day:localDate(clock())})
 }
 function reason(t){
  const d=t.data;
  if(d.token!==box()||t.kind!=='pinshop'||t.automatic||!sheet.hidden||!personalHere(t)||!pierReady()||
     !lifeCanMove('pinshop',false)||d.day!==localDate(clock()))return '先停一下，等会儿再来。';
  if(d.task==='buy'&&t.target==='store')return quote().reason;
  return d.task==='try'&&t.target==='shelf'&&box().bought?'':'星盒还空着呢。'
 }
 function arrival(t){
  const why=reason(t);if(why){show(why,3700);return}
  t.data.arrived=true;
  return t.target==='store'?{seconds:4.8,frames:['compare','unpin','pay'],line:'小海星微微发亮，正好放进这个盒子。'}:
   {seconds:7.6,frames:['unpin','mirror','pinfit','pinshy'],line:'先把头发别到耳朵边……你看，像不像一颗小星星？'}
 }
 function finish(t){
  const d=t.data;
  if(!d.arrived||d.done||personalTrip||t.stage!=='act'||!(t.progress>=t.style?.seconds))return;
  d.done=true;
  const why=reason(t);if(why)return show(why,3800);
  const q=box(),buy=t.target==='store',at=clock();
  if(buy){
   const clerk=quote().staff.staff;
   q.bought=at;q.paid=cost;pocketLine('海星发卡',-cost);
   S.thought='我用自己挣的 '+cost+' 枚零钱买了海星发卡。回家试给你看吧！';
   q.uid=bayEvent({kind:'pin',place:'shop',title:'攒够一枚小海星',actors:['hero',clerk],body:S.thought,key:'star-'+at});
   recordDay(S.thought,'goods');keep('me',S.thought);mood(2)
  }else{
   q.tries=Math.min(999999,q.tries+1);q.last=at;
   S.thought='镜子里的小海星，正好靠在耳朵边。我把它收回星盒啦。';
   if(q.tries===1)bayEvent({kind:'pin',place:'home',title:'第一次戴上海星发卡',actors:['hero'],body:S.thought,source:q.uid,key:'mirror-'+q.bought})
  }
  showLivingPose(buy?'unpin':'pinshy',1800);show(S.thought,4500);save()
 }
 function answer(q){
  if(!box()||/^(我|记住|请记住)/.test(q)||!/(海星发卡|星盒|发夹|发卡)/.test(q))return '';
  return box().bought?'我的海星发卡是花 '+cost+' 枚自己的零钱买的。'+(box().tries?'试戴过 '+box().tries+' 次，收在衣柜里的星盒啦。':'等回到衣柜边，我戴给你看看。'):'杂货铺那枚海星发卡要 '+cost+' 枚。'+(quote().free>=cost?'我攒够啦，等店员在的时候去挑吧。':'还在慢慢攒呢。')
 }
 registerPier('pinshop',{action,init,arrival,finish,answer})
})();
