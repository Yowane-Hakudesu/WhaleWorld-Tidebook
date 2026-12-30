function livingFigure(name,outfit=dressIndex(),flip=false,large=false){
 const info=livingIndex[name];if(!info)return '';
 return '<canvas '+(large?'id="lifeStudy" width="660" height="500"':'width="240" height="182"')+
  ' class="livingFigure" data-living="'+name+'" data-dress="'+outfit+'" data-flip="'+Number(flip)+'" aria-label="'+fabrics[outfit][1]+' · '+info.label+'"></canvas>'
}
function treasureIcon(id){
 return lifeTreasures.includes(id)?'<canvas class="lifeGood" width="152" height="152" data-lifegood="'+id+'" aria-label="'+wares[id][0]+'"></canvas>':''
}
function livingLink(){
 const t=personalTrip,pack=carryingWish(),caption=t?(t.data.title||livingStops[t.target]):pack?'接着带回小屋':'家务 · 心愿物 · 海岛相册';
 return btn('living',livingFigure(pack?'carry':'wave')+'<span><b>她的生活</b><small>'+esc(caption)+'</small></span><i>›</i>','lifeLink')
}
// Never leave a Continue / Cancel button tied to a trip that was abandoned
// while a sheet stayed open. Preserve the player's place in a long sheet.
function refreshLivingPanel(){
 if(sheet.hidden||paused||document.hidden||window.pcBackground)return;
 const reopen={living:livingPanel,ownwish:ownWishPanel,houselife:homeLifePanel,smallWalk:walkPanel}[sheet.dataset.open];
 if(!reopen)return;
 const top=sheet.scrollTop;reopen();sheet.scrollTop=top
}
function livingPanel(){
 const t=personalTrip,g=S.ownWish.goal;
 const count=Object.keys(S.ownWish.collection).length;
 const address=map===home?'小屋里':locationName();
 const card=(ui,name,title,caption,cl)=>btn(ui,livingFigure(name)+'<span><b>'+title+'</b><small>'+esc(caption)+'</small></span><i>›</i>','lifeTile '+cl);
 const shelf=lifeTreasures.map(id=>'<span class="'+(S.ownWish.collection[id]?'placed':g?.item===id?'planned':'')+'">'+treasureIcon(id)+'</span>').join('');
 const active=t?'<div class="lifePause"><span><b>'+esc(t.data.title||livingStops[t.target])+'</b> · '+(t.stage==='act'?'进度 '+Math.floor(100*t.progress/t.style.seconds)+'%':'在路上')+'</span>'+btn('close','继续','major')+btn('living/stop','先停下')+'</div>':'';
 openPanel('她的生活',active+
  '<section class="livingTop"><span><small>'+esc(address)+' · '+esc(seaWeather())+'</small><b>'+(!g?'四份心愿，一张小桌':g.paid?'买好啦，带回家吧':'想攒钱买'+wares[g.item][0])+'</b></span><span class="lifeTrinkets">'+shelf+'</span></section>'+
  '<div class="lifeTiles">'+
  card('houselife',wetSky()?'wipe':'fold','小屋和口味',homeLifeSummary(),'lifeHouse')+
  card('wishlife',carryingWish()?'carry':ownCardsWaiting()?'offer':count===4?'arrange':'wish','给自己的小心愿',ownCardsWaiting()?'有 '+ownCardsWaiting()+' 张画签等你收下。'+ownWishSummary():ownWishSummary(),'lifeGoal')+
  card('photolife','camera','海岛相册',photoSummary(),'lifePhoto')+
  card('living/poses','relax','动作与表情',fabrics.length+' 套衣服 · 每套 '+livingScenes.length+' 个日常姿态','lifeLooks')+'</div>'+
  '<div class="lifeFoot">'+btn('porch','窗边与衣架')+btn('coatbox','雨衣心愿')+btn('pinshop','海星发卡')+btn('ripples','潮汐心愿')+btn('living/walk','沿途拾贝','major')+btn('letters','去跑腿')+btn('letters/purse','零钱包')+btn('book/pages','翻日记')+btn('isle/cloth','换衣服')+btn('chat/me','聊聊天')+'</div>'+
  '<small>点地面就能接手。买好的东西会留在小心愿里，等你继续带回家。</small>','living')
}
let lifeBackScroll=0;
function livingGallery(dress,back=false){
 const i=fabrics[dress]?+dress:dressIndex();
 const tabs=fabrics.map((f,n)=>btn('living/poses/'+n,['女仆装','雨衣','睡衣','浴衣'][n],n===i?'picked':'option')).join('');
 const item=({name,label},n)=>btn('living/look/'+i+'-'+n,livingFigure(name,i)+'<span>'+label+'</span>','lifePose');
 openPanel('动作与表情','<div class="lifeTabs">'+tabs+'</div><p class="lifeCaption"><b>'+fabrics[i][1]+'</b>点开看大图 · 预览不换装</p>'+
  '<div class="lifeGrid">'+livingScenes.map(item).join('')+'</div>'+
  '<div class="row">'+btn('living','她的生活')+btn('isle/cloth','去换装')+btn('design/me','角色动作册')+'</div>','livingGallery');
 if(back)sheet.scrollTop=lifeBackScroll
}
function studyLife(dress,n,flip){
 if(!fabrics[dress]||!livingScenes[n])return;
 const {name,label}=livingScenes[n],length=livingScenes.length;
 const to=(step,f=flip)=>'living/look/'+dress+'-'+((n+step+length)%length)+'-'+Number(f);
 openPanel(fabrics[dress][1]+' · '+label,
  '<div class="lifeStudy">'+livingFigure(name,dress,flip,true)+'</div><button hidden class="option" data-ui="living/retry" id="livingRetry">重新加载插画</button>'+
  '<div class="lifeControls">'+btn(to(-1),'上一个')+btn(to(0,!flip),'转身','major')+btn(to(1),'下一个')+'</div>'+
  '<div class="row">'+btn('living/back/'+dress,'返回动作册')+btn('living','她的生活')+'</div>','lifeStudy')
}
function livingAction(k,t){
 if(k==='retry')return retryLiving();
 if(k==='walk'||k==='shells')return walkAction(k,t);
 if(k==='stop'&&personalTrip){stopPersonal();save()}
 if(k==='poses'||k==='back')return livingGallery(t,k==='back');
 if(k==='look'){
  if(sheet.dataset.open==='livingGallery')lifeBackScroll=sheet.scrollTop;
  const [dress,n,f]=t.split('-').map(Number);return studyLife(dress,n,!!f)
 }
 return livingPanel()
}
