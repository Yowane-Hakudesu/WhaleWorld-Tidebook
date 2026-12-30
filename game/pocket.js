// Shared atlas coordinates for shop thumbnails, inspection and world props.
const itemArt=art('goods'),toolArt=art('tackle');
const catalog={
 ...wares,
 flour:['面粉',0,0,'在海莓磨坊磨制，和海莓一起烤蛋糕。'],
 shell:['贝壳',0,0,'月牙海滩拾取。可以赠给居民或回小屋挂风铃。'],
 rod:['钓竿',0,0,'永久工具 · 钓鱼时自动扩大收线范围。'],
 basket:['果篮',0,0,'永久工具 · 采收海莓时自动增加产量。'],
 pass:['海鸥车票',0,0,'永久通票 · 在海鸥站自动免车费。'],
 mail:['待送的包裹',0,0,'带到收件人身边完成投递。'],
 fragment:['鲸歌碎片',0,0,'和一颗海水珍珠一起用于修复展品。']
};
const itemKeys=Object.keys(catalog);
function quantity(id){
 if(id==='shell')return shells;
 if(id==='flour')return S.flour;
 if(id==='mail'||id==='fragment')return Number(!!S[id]);
 if(!wares[id])return Number(!!S.tools[id]);
 return stock(id)
}
function cropGoods(c,id,x,y,size){
 const i=itemKeys.indexOf(id),tools=i>=20,grid=tools?3:5,k=tools?i-20:i;
 const src=tools?toolArt:itemArt;
 if(i<0||!src.naturalWidth)return;
 const col=k%grid,row=Math.floor(k/grid);
 const xs=tools?[0,418,836,1254]:[
  [0,254,515,790,990,1254],[0,258,508,748,990,1254],
  [0,252,500,748,1015,1254],[0,254,492,748,985,1254]
 ][row];
 const ys=tools?[0,411,842,1254]:[0,258,507,735,980,1254];
 const left=xs[col],right=xs[col+1];
 c.save();c.imageSmoothingEnabled=true;
 c.drawImage(src,left,ys[row],right-left,ys[row+1]-ys[row],x,y,size,size);c.restore()
}
function itemImage(id){
 return '<canvas class="goodsPic" width="200" height="200" data-goods="'+id+'"></canvas>'
}
function fillImages(){
 for(const canvas of sheet.querySelectorAll('[data-goods]')){
  const paint=()=>cropGoods(canvas.getContext('2d'),canvas.dataset.goods,0,0,200);
  const image=itemKeys.indexOf(canvas.dataset.goods)>=20?toolArt:itemArt;
  if(image.naturalWidth)paint();else image.addEventListener('load',paint,{once:true})
 }
}
function drawHeld(x,y,face){
 const id=S.held;
 if(!id||!quantity(id)||stunned()||condition||lift||flight||fear())return;
 const side=face==='left'?-1:face==='front'?-.72:1;
 const liftY=walking?Math.abs(Math.sin(hero.step*Math.PI/2))*2:Math.sin(now/380)*.5;
 cropGoods(ctx,id,x+side*10-6,y-17-liftY,11)
}
function pocketAction(k,id){
 if(k==='away'){delete S.held;save();return bag()}
 if(!catalog[id])return;
 const [name,,,desc,type,likes]=catalog[id],n=quantity(id);
 if(k==='hold'&&n){
  S.held=id;save();closePanel();return show('手里拿着'+name+' · 点角色送出，点背包收起')
 }
 if(k==='eat'&&id==='berry'&&n){
  if(healthState())return care();
  changeStock(id,-1);nourish(12,'berry');log('吃了一颗海莓。');refreshHud();return bag()
 }
 const uses={fish:'stew',flour:'bake',fragment:'exhibit',shell:'window',mail:S.mail,pearl:'craft',basket:'berry',rod:'spot'};
 let use='';
 if(n){
  if(type==='food'||type==='gear'&&id!=='float')use=btn('goods/'+id+'/use','使用','major');
  else if(id==='berry')use=btn('pocket/eat/berry','吃一颗 · 饱食 +12','major')+goBtn('bake','去烤蛋糕');
  else if(type==='gift')use=btn('people','找朋友送礼');
  else if(uses[id])use=goBtn(uses[id],id==='mail'?'交给'+people[S.mail][0]:'去'+places[uses[id]].label);
  else if(id==='pass')use=btn('map','打开地图');
  else if(id!=='float')use=goBtn('shop','去出售')
 }
 openPanel(name,'<div class="inspection">'+itemImage(id)+'<h3>持有 '+n+(wares[id]?'　·　卖价 '+sellPrice(id)+' 枚':'')+'</h3><p>'+esc(desc)+'</p>'+
 (activeGood(id)?'<small>剩余 '+leftTime(S.buffs[id])+'</small>':'')+(likes?'<small>适合赠给 '+likes.split(' ').map(k=>people[k][0]).join('、')+'</small>':'')+
 '</div><div class="row">'+(n?btn(S.held===id?'pocket/away':'pocket/hold/'+id,S.held===id?'收起':'拿在手上'):'')+use+btn('bag','回背包')+(map===shop&&wares[id]?btn('fair/'+(type||'sell'),'回商店'):'')+'</div>'+(pierMods.souvenirs?.bagLink?.(id)||''),'inspect')
}
function bag(){
 const items=itemKeys.filter(k=>quantity(k)>0);
 const held=items.includes(S.held)?S.held:'';
 const cards=items.map(id=>btn('pocket/view/'+id,itemImage(id)+'<span>'+catalog[id][0]+'</span><b>×'+quantity(id)+'</b>','packItem'+(id===held?' equipped':''))).join('');
 openPanel('随身背包','<div class="packTop"><b>'+cash+' 枚贝壳币</b>'+(held?btn('pocket/away','收起'+catalog[held][0]):'<small>点物品查看用途</small>')+'</div>'+
 (pierMods.souvenirs?.bagLink?.()||'')+
 '<div class="pockets">'+cards+'</div>'+(cards?'':'<p class="paper">去海滩捡一枚贝壳吧。</p>')+
 '<div class="row">'+goBtn('shop','海风杂货铺')+goBtn('stall','集市工具')+btn('atlasSea','潮汐图鉴')+btn('care','照顾')+btn('notes','小本子')+'</div>','pack')
}
function atlasFrame(name,n,columns=4){
 const x=(n%columns)*313.5,y=Math.floor(n/columns)*313.5;
 return [x,y,313.5,313.5,156.75]
}
for(const key of ['dawn','greeting']){
 spriteRects[key]=Array.from({length:16},(_,i)=>atlasFrame(key,i));
 art(key)
}
let morningFace=null;
function tailMood(){
 if(fear()||S.moods.me===2&&now<reactionUntil.me)return 'scared';
 if(troubled()||condition==='sad'||S.cryUntil>clock()||morningFace?.grumpy&&now<morningFace.end)return 'sad';
 if(S.mood>=85||S.moods.me===1&&now<reactionUntil.me)return 'joy';
 return 'calm'
}
function restControl(){
 const r=resting;
 closePanel();setAuto(!auto);follow();
 if(!auto){show('已接手，点起床或出浴结束休息。');save();return}
 const bed=r.o.id==='bed',bath=r.o.id==='bath',elapsed=now-r.at;
 let note='再坐一小会儿。';
 if(bed){
  const t=clock(),times=rhythm(t);
  const nightTime=t>=times.night&&t<times.morning-15000;
  if(!r.scheduled&&nightTime&&!(S.wakeGrace>t)){
   startSleep({kind:'夜眠',until:times.morning});r.scheduled=true;curateDiary();
   r.duration=times.morning-t+elapsed+1200
  }
  const tired=r.scheduled||S.energy<60||elapsed<5000;
  note=tired?'好困……让我再睡一会儿。':'睡醒了，等我伸个懒腰。';
  if(!r.scheduled)r.duration=elapsed+(tired?22500:4200)
 }else if(bath){
  const stay=S.energy<85||S.mood<80||elapsed<6500;
  note=stay?'水好暖，再泡一会儿吧。':'暖和过来了，准备出浴啦。';
  r.duration=elapsed+(stay?17000:4200)
 }
 S.thought=note;speak('me',note);save()
}
function wakeReaction(){
 if(!resting||resting.o.id!=='bed'||resting.called||condition)return;
 resting.called=true;
 const grumpy=now-resting.at>2000&&(S.energy<32||Math.random()<.32);
 morningFace={grumpy,end:now+4200};
 const line=grumpy?'唔……差一点就梦完啦。':'醒啦，尾巴还压在被子里呢。';
 if(grumpy)mood(-2);
 speak('me',line,5100);storeEntries([entry('note','me',line)])
}
