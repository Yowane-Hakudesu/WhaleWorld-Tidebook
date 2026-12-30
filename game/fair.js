// Price, order and stock change together on the half-hour.
const wares={
 cake:['海莓蛋糕',6,12,'饱食 +55，生命 +6','food'],
 soupCup:['海盐热汤',12,6,'体力 +25，饱食 +20','food'],
 tea:['焙香红茶',25,4,'帮工收入 +25% · 5 分钟','food'],
 soda:['浪花汽水',14,5,'步速 +24% · 3 分钟，饱食 −5','food'],
 plum:['酸梅冰沙',9,6,'心情 +14，减速 23% · 2 分钟','food'],
 float:['软木救生圈',38,3,'前台遇险且无人救援时自动消耗','gear'],
 fin:['鲸尾脚蹼',23,4,'游泳加速约 49% · 10 分钟','gear'],
 glove:['采果手套',30,3,'每次采收多 1 颗 · 5 分钟','gear'],
 ribbon:['海棠发带',16,4,'露露、娜娜喜欢','gift','lulu nana'],
 chart:['星砂海图',21,3,'汐、空喜欢','gift','shio sora'],
 stamp:['贝壳邮票',15,4,'凛、沫沫喜欢','gift','rin momo'],
 jam:['果酱小罐',17,4,'雪、泡泡喜欢','gift','yuki bubble'],
 berry:['海莓',0,0,'海莓牧场采收'],fish:['银鳞鱼',0,0,'码头钓鱼'],pearl:['海水珍珠',0,0,'退潮时去沙滩寻宝'],
 bottle:['漂流瓶',0,0,'退潮时去沙滩寻宝'],glass:['海玻璃',0,0,'退潮时去沙滩寻宝'],star:['星砂',0,0,'退潮时去沙滩寻宝']
};
const bids={berry:[4,13],fish:[2,37],pearl:[1,54],bottle:[1,46],glass:[1,33],star:[1,42]};
const resale={berry:8,fish:22,pearl:31,bottle:23,glass:17,star:21};
function stock(id){return id==='cake'?cake:['berry','fish','pearl'].includes(id)?S[id]:(S.goods?.[id]||0)}
function changeStock(id,n){
 if(id==='cake')cake+=n;
 else if(['berry','fish','pearl'].includes(id))S[id]+=n;
 else (S.goods??={})[id]=stock(id)+n
}
function activeGood(id){return (S.buffs?.[id]||0)>clock()}
function fairSlot(){return Math.floor(clock()/1800000)}
function fairDay(){
 const slot=fairSlot();
 if(S.fair?.slot!==slot)S.fair={slot,bought:{},order:Object.keys(bids)[slot%6],done:false};
 return S.fair
}
function price(id,slot=fairSlot()){
 const base=wares[id][1];
 return Math.round(base*(.8+((slot*7+Object.keys(wares).indexOf(id)*3)%9)*.05))
}
function shopCake(at=clock()){
 const slot=Math.floor(at/1800000),cost=price('cake',slot);
 const market=slot===fairSlot()?fairDay():S.fair?.slot===slot?S.fair:null;
 if(market&&(market.bought.cake||0)>=wares.cake[2]||!pay(cost))return 0;
 if(market)market.bought.cake=(market.bought.cake||0)+1;
 cake++;return cost
}
function sellPrice(id){return resale[id]||Math.max(1,Math.floor(price(id)*.52))}
function remains(id){return wares[id][2]-(fairDay().bought[id]||0)}
function bagLinks(){
 const buffs=Object.keys(S.buffs||{}).filter(activeGood).map(id=>wares[id][0]+' '+leftTime(S.buffs[id])).join(' · ');
 return '<div class="row">'+btn('fair/bag','随身物品','major')+btn('atlasSea','潮汐图鉴')+goBtn('shop','去赶集')+'</div>'+(buffs?'<small>'+buffs+'</small>':'')
}
function giftLinks(id){
 return condition?'':'<div class="row">'+Object.keys(wares).filter(k=>stock(k)&&wares[k][4]==='gift').map(k=>btn('goods/'+k+'/'+id,'赠 '+wares[k][0])).join('')+'</div>'
}
function itemMark(id){
 return btn('pocket/view/'+id,itemImage(id),'artButton')
}
function itemRow(id,label,info,button){
 return '<div class="goodsRow">'+itemMark(id)+'<div><b>'+label+'</b><small>'+info+'</small></div>'+button+'</div>'
}
let fairView='',quotedSlot;
function fair(tab='food',note=''){
 const bag=tab==='bag',d=fairDay();quotedSlot=d.slot;fairView=tab;
 if(!bag&&map!==shop)return go('shop');
 const tabs={food:'吃喝',gear:'装备',gift:'礼物',sell:'出售',order:'收购'};
 const rows=Object.keys(wares).filter(k=>bag||tab==='sell'?stock(k)>0:wares[k][4]===tab);
 let html='<section class="fair"><div class="fairInfo"><b>'+cash+' 枚贝壳币</b><span>'+(bag?'点物品右侧使用':'换市还剩 '+leftTime((d.slot+1)*1800000))+'</span></div>';
 if(!bag)html+='<div class="row">'+btn('isle/decor','家具铺')+btn('isle/cloth','衣装')+btn('isle/folk','新邻居')+'</div>';
 if(!bag)html+=btn('shops/desk/shop','值班与生鲜柜台')+'<nav>'+Object.entries(tabs).map(([k,v])=>btn('fair/'+k,v,k===tab?'major':'option')).join('')+'</nav>';
 if(note)html+='<div class="saleNote">'+esc(note)+'</div>';
 if(tab==='order'){
  const k=d.order,[n,c]=bids[k];
  html+='<h3>本场急收 · 每场一次</h3>'+itemRow(k,wares[k][0]+' × '+n,'现有 '+stock(k)+' · '+wares[k][3],d.done?'<b>已交货</b>':btn('goods/'+k+'/order','交货 ＋'+n*c,'major'))+'<p class="paper">收齐再交货，普通卖价每件 '+sellPrice(k)+' 枚。每半小时换一张订单。</p>'+btn('atlasSea','查看潮汐图鉴')
 }else{
  html+=rows.map(k=>{
   const [name,base,,desc,cat]=wares[k],n=stock(k);
   if(tab==='sell')return itemRow(k,name+' × '+n,'每次出售一件',btn('goods/'+k+'/sell','卖 ＋'+sellPrice(k),'major'));
   if(bag)return itemRow(k,name+' × '+n,desc+(activeGood(k)?' · 剩 '+leftTime(S.buffs[k]):''),k==='float'?'<small>自动</small>':cat==='gift'?btn('people','找朋友'):cat?btn('goods/'+k+'/use','使用','major'):'');
   const cost=price(k),left=remains(k);
   return itemRow(k,name,desc+'<br>剩 '+left+' · 已有 '+n+(base>cost?' · 降价':base<cost?' · 涨价':''),left?btn('goods/'+k+'/buy',cost+' 枚','major'):'<small>售罄</small>')
  }).join('')||'<p class="paper">还没有物品，退潮时去沙滩看看吧。</p>'
 }
 html+='<div class="row">'+(bag?goBtn('shop','去杂货铺'):btn('fair/bag','随身物品'))+btn('atlasSea','潮汐图鉴')+'</div></section>';
 openPanel(bag?'随身物品':'海风杂货铺',html,'fair')
}
function fairAction(a,k,t){
 if(a==='atlasSea')return seaBook();
 if(a==='findSea')return seekFind(+k);
 if(a==='fair')return k==='bag'?bag():fair(k);
 if(!Object.prototype.hasOwnProperty.call(wares,k)||condition||healthState())return care();
 const desc=wares[k],name=desc[0],d=fairDay(),scroll=sheet.scrollTop;
 if(['buy','sell','order'].includes(t)){
  if(map!==shop||sheet.dataset.open!=='fair')return;
  if(d.slot!==quotedSlot)return fair(fairView,'刚刚换市，请确认新价格。');
  if(t==='buy'){
   if(!desc[1]||remains(k)<=0)return;
   if(!pay(price(k)))return fair(fairView,'贝壳币还不够。');
   d.bought[k]=(d.bought[k]||0)+1;changeStock(k,1)
  }else if(t==='sell'){
   if(!stock(k))return;changeStock(k,-1);earn(sellPrice(k))
  }else{
   if(d.done||k!==d.order)return;
   const [n,c]=bids[k];if(stock(k)<n)return fair('order','数量不够，还差 '+(n-stock(k))+' 件。');
   d.done=true;changeStock(k,-n);earn(n*c);keep('me','在海风杂货铺交了一单'+name+'。')
  }
 }else if(t==='use'&&stock(k)){
  if(activeGood(k))return fair('bag','这件物品还在生效。');
  if(k==='cake')nourish(55);
  else if(k==='soupCup'){nourish(20);mood(0,13)}
  else if(['tea','fin','glove','soda','plum'].includes(k)){
   if(k==='soda'&&fullness()<=5)return fair('bag','先吃点东西，再喝汽水。');
   if(k==='soda')S.fullUntil-=1.2*HOUR;
   if(k==='plum')mood(14);
   (S.buffs??={})[k]=clock()+({soda:3,plum:2,fin:10}[k]||5)*60000
  }else return;
  changeStock(k,-1);if(desc[4]==='food')rememberTaste(k);checkCare(false)
 }else if(desc[4]==='gift'&&stock(k)&&places[t]?.type==='npc'&&localFriend(t)){
  if(S.cool[t]>clock()){closePanel();return show(people[t][0]+'现在想静一静。')}
  const favorite=desc[5].split(' ').includes(t);
  changeStock(k,-1);bond(t,favorite?5:2);closePanel();
  const line=favorite?'是'+name+'！你居然记得我喜欢这个。':'谢谢你特意带来的'+name+'。';
  keep(t,'送给'+people[t][0]+name+'，对方说「'+line+'」');settle(t,'送你'+name+'。',line,1);return
 }else return;
 recordDay(({buy:"买下",sell:"卖出",order:"交付",use:"使用"})[t]+name+"。","goods");
 save();refreshHud();if(t==="use")return bag();fair(fairView,({buy:'买下',sell:'卖出',order:'交付',use:'使用'})[t]+'了'+name+'。');sheet.scrollTop=scroll
}
