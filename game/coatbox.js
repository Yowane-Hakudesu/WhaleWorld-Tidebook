// The original yellow coat is always free. A second one can be bought
// once, only at a staffed counter, and only from the private coin purse.
(()=>{
 'use strict';
 const cost=18,box=()=>S.coatbox;
 const stamp=x=>Number.isSafeInteger(x)&&x>0&&x<8.64e15?x:0;
 const day=()=>localDate(clock());
 const inView=()=>!paused&&!document.hidden&&!window.pcBackground;
 let serial=0;
 function init(){
  serial++;
  const old=box(),q=S.coatbox={wish:stamp(old?.wish),bought:0,paid:0,home:0,hung:0,dry:0,swaps:0,uid:''};
  if(!stamp(old?.bought)||old.paid!==cost)return;
  q.wish=Math.min(q.wish||old.bought,old.bought);q.bought=old.bought;q.paid=cost;
  q.uid=old.uid==='bay:coat:sale-'+old.bought?old.uid:'';
  if(!stamp(old.home))return;
  q.home=old.home;q.swaps=clamp(old.swaps|0,0,999999);
  q.hung=stamp(old.hung);q.dry=q.hung?clamp(stamp(old.dry)||q.hung+180000,q.hung,q.hung+180000):0
 }
 function ready(){return box().hung&&box().dry<=clock()}
 // S.porch is always the currently selected garment. If it's still wet
 // on the left peg, swap it with the dry spare before wearing either.
 function rotate(q){
  const b=box();
  if(!b?.home||!q?.hung||q.dry<=clock()||b.hung&&!ready())return false;
  b.hung=q.hung;b.dry=q.dry;b.swaps=Math.min(999999,b.swaps+1);
  q.hung=q.dry=0;return true
 }
 function note(){
  const b=box();
  if(!b?.home)return b?.bought?'另一件还在包里，得先送回衣柜。':'挂起三分钟就能晾干。下雨出门会取走这件雨衣。';
  if(b.hung)return ready()?'右边那件也晾干啦，随时能收起来。':'右边那件晾到 '+timeLabel(b.dry)+'。';
  return '柜子里还有一件干的。再下雨就换上它。'
 }
 function quote(){
  const s=pierMods.shops.status('shop'),l=S.letters,g=l.shopping;
  const reserve=g&&!g.paid&&wares[g.item]?price(g.item):0;
  const free=Number.isSafeInteger(l.pocket)?Math.max(0,l.pocket-reserve):0;
  const why=box().bought?'我已经买到啦。':free<cost?'还差 '+(cost-free)+' 枚。打工或跑腿能攒零钱。':
   !s.open?'杂货铺'+s.reason+'。':s.staff==='hero'?'等别的店员接班再来吧。':'';
  return {free,reserve,why,s}
 }
 function answer(text){
  const b=box();if(!b||/^(?:请记住|记住|请记下)/.test(text)||!/(换洗|第二件|备用|两件|替换|攒|想买|买了|多少钱|几件|多少枚).{0,8}雨衣|雨衣.{0,10}(换洗|备用|几件|两件|攒|买|多少钱|几枚|第二件)/.test(text))return '';
  if(b.home)return '我有两件柠檬雨衣。'+pierMods.porch.answer('雨衣在哪？')+note();
  if(b.bought)return '新的那件用我攒的 '+cost+' 枚零钱买好了。在包里，得先带回小屋。';
  return '平时穿的柠檬雨衣还在。再买一件要 '+cost+' 枚零钱。'+(quote().free>=cost?'已经够啦。':'还差 '+(cost-quote().free)+' 枚，我想自己慢慢攒。')
 }
 const img=i=>'<span class="slickerArt" aria-hidden="true"><img src="coatbox.png" alt="" style="left:'+(-100*(i%2))+'%;top:'+(-100*(i>>1))+'%"></span>';
 function panel(msg=''){
  const b=box(),p=quote(),owned=!!b.bought,saved=!!b.home,n=++serial;
  const key=(k,l,cl='option')=>btn('coatbox/'+k+'/'+n,l,cl);
  const both=saved&&b.hung&&S.porch.hung;
  const summary=saved?(both?ready()&&S.porch.dry<=clock()?'两件都晾干啦':'两件都在衣架上':'换洗的雨衣'):owned?'新雨衣在包里':b.wish?'再攒一件柠檬雨衣':'下次下雨之前';
  const status=saved?pierMods.porch.answer('雨衣在哪？')+note():owned?'收进衣柜以后，原来的雨衣没晾干也能换着穿了。':'常穿的雨衣还在呢。想再买件一样的，这样原来的可以在家慢慢晾。';
  const text=saved?'已经换穿 '+b.swaps+' 次。':owned?'旧衣照常能穿，收货不用再付钱。':p.reserve?'先留 '+p.reserve+' 枚给朋友的礼物。':'只用我跑腿和当班攒的零钱。';
  let actions='';
  if(personalTrip)actions=btn('living','查看行程','major');
  else if(saved)actions=(ready()?key('collect','去收右边那件','major'):'')+btn('porch','窗边与衣架');
  else if(owned)actions=key('unpack','带回衣柜','major');
  else if(!b.wish)actions=key('wish','记下心愿','major');
  else actions=(!p.why?key('buy','去买雨衣 · '+cost+' 枚','major'):btn('shifts','去打工','major'))+key('pause','先不攒了');
  const detail=owned?localDate(b.bought)+' · 零钱 −'+cost:'可用零钱 '+p.free+' / '+cost;
  openPanel('雨衣心愿','<section class="coatStory"><div class="coatCover">'+img(saved?(b.hung&&!ready()||S.porch.hung&&S.porch.dry>clock()?2:3):owned?1:0)+
   '<div><b>'+summary+'</b><small>'+esc(detail)+'</small>'+(!owned?'<progress value="'+Math.min(cost,p.free)+'" max="'+cost+'" aria-label="攒够备用雨衣的零钱"></progress>':'')+'</div></div>'+
   '<p>'+esc(status)+'</p><p>'+esc(text)+'</p>'+
   (msg||!owned&&b.wish&&p.why?'<p class="coatNote" role="status">'+esc([msg,!owned&&b.wish&&p.why].filter(Boolean).join(' '))+'</p>':'')+
   '<div class="row">'+actions+'</div>'+
   '<div class="row">'+btn('letters/purse','零钱包')+(owned?btn('isle/cloth','衣柜'):btn('shops','排班'))+btn('living','她的生活')+'</div>'+
   '<small>'+esc(saved?'每件挂满三分钟就能晾干。溟月要穿雨衣时，会先拿干的那件。':owned?'带回小屋前，新雨衣会一直放在包里。':`记下心愿不会锁定零钱。确认去买后，走到有人值班的柜台完成付款，才会扣除 ${cost} 枚。`)+'</small></section>','coatbox')
 }
 function action(k,t){
  if(!inView())return;
  if(!k)return panel();
  const b=box();
  if(sheet.hidden||sheet.dataset.open!=='coatbox'||t!==String(serial)||!['wish','pause','buy','unpack','collect'].includes(k)||
     !sheet.querySelector('[data-ui="coatbox/'+k+'/'+serial+'"]'))return;
  if((k==='wish'||k==='pause')&&!b.bought){
   b.wish=k==='wish'?clock():0;save();return panel(b.wish?'记下啦。':'以后想要再来看看。')
  }
  if(personalTrip||!pierReady()||!lifeCanMove('coatbox',false))return panel('等手头的事忙完再去吧。');
  if(k==='buy'&&(!b.wish||quote().why)||k==='unpack'&&(!b.bought||b.home)||k==='collect'&&!ready())return panel();
  const title={buy:'买替换雨衣',unpack:'把新雨衣收好',collect:'收右边的雨衣'}[k];if(!title)return;
  if(!startPersonal('coatbox',k==='buy'?'store':'shelf',false,{title,task:k,box:b,day:day(),stamp:b.hung}))panel('等路口通畅再去吧。')
 }
 function blocked(t){
  const d=t.data,b=box();
  if(!d||t.automatic||t.kind!=='coatbox'||!inView()||!sheet.hidden||!lifeCanMove(t.kind,false)||!pierReady()||
    d.box!==b||!personalHere(t)||day()!==d.day)return '先歇一下，等会儿再去吧。';
  if(t.target==='store'&&d.task==='buy'&&b.wish)return quote().why;
  if(t.target==='shelf'&&b.bought&&(d.task==='unpack'&&!b.home||d.task==='collect'&&ready()&&d.stamp===b.hung))return '';
  return '衣架上有变化，回去看看吧。'
 }
 function arrival(t){
  const why=blocked(t);if(why){show(why,3600);return}
  t.data.arrived=true;
  if(t.data.task==='buy')return {seconds:5,frames:['compare','wish','pay'],line:'袖口也一样。这个码就合适！'};
  return t.data.task==='unpack'?{seconds:4,frames:['arrange','hanger','smile'],line:'挂钩一个在左，一个在右。'}:
   {seconds:3.5,frames:['hanger','relax'],line:'这件也干了，收好啦。'}
 }
 function finish(t){
  const d=t.data,b=box();
  if(!d?.arrived||d.done||personalTrip||t.stage!=='act'||!(t.progress>=t.style?.seconds))return;
  d.done=true;const why=blocked(t);if(why){show(why,3800);return}
  const nowAt=clock(),purchase=d.task==='buy',put=d.task==='unpack';
  let summary;
  if(purchase){
   const clerk=quote().s.staff;
   summary='我花了 '+cost+' 枚自己的零钱，买了一件替换的柠檬雨衣。';
   pocketLine('替换雨衣',-cost);b.bought=nowAt;b.paid=cost;
   b.uid=bayEvent({kind:'coat',place:'shop',actors:['hero',clerk],body:summary,title:'新的柠檬雨衣',key:'sale-'+nowAt});
  }else if(put){
   b.home=nowAt;summary='柠檬雨衣收进柜子了。下次留一件在家，穿干的出去。';
   bayEvent({kind:'coat',place:'home',actors:['hero'],body:summary,title:'第二个挂钩',source:b.uid,key:'home-'+b.bought})
  }else{
   b.hung=b.dry=0;summary='我把右边晾干的雨衣叠好了。'
  }
  S.thought=summary;recordDay(summary,purchase?'goods':'chore');showLivingPose('smile',1600);show(summary,4900);save()
 }
 registerPier('coatbox',{init,action,arrival,finish,answer,rotate,note})
})();
