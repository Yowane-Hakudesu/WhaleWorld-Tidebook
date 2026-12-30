// Street directory, individual controls and the traveler's own paper journal.
const lanternModes=[['life','生活'],['closet','衣橱'],['diary','日记'],['voyage','远行']];
const choiceFlags={
 allowGiving:['主动送礼','攒够工钱后，去烘焙坊为溟月买一份海莓蛋糕。每人一次。'],
 allowShopping:['自己逛店','按喜好买衣服或小摆件。钱归她自己，买过的不会再买。'],
 allowHelp:['主动互助','休息时去旅舍取面包和伞，送给还在路上的旅人。有空床就陪她走回来。']
};
function lanternDirectory(page){
 const a=S.isle.locals,n=a.filter(v=>v.home).length,p=a.filter(v=>v.journey).length;
 return '<div class="lanternLinks">'+btn('lantern/street/'+page,'<b>鲸湾小巷</b><small>入住 '+n+' / 6　·　远行 '+p+'</small>')+
 btn('lantern/rules/'+page,'<b>旅人心愿</b><small>送礼 · 购物 · 互助</small>')+'</div>'
}
function lanternRules(page){
 const a=S.isle;
 openPanel('旅人心愿','<article class="nightSky"><small>星灯旅舍　·　生活约定</small><b>让她们自己做些决定</b><p>花费从各自的积蓄扣除。送礼和购物合计每天最多自己发起一次，优先送礼。关闭后，已出发的旅人会办完这趟事。</p></article>'+
 Object.entries(choiceFlags).map(([k,[title,note]])=>'<div class="innSetting"><div><b>'+title+'</b><small>'+note+'</small></div>'+btn('lantern/toggle/'+page+'-'+k,a[k]?'已开启':'已关闭',a[k]?'major':'option')+'</div>').join('')+
 '<p class="paper">自动消费安排在 7 至 22 点，优先照顾工作和试工。随时可以在她的「生活」里单独安排。自选远行和短租可到「旅居手册」单独安排。</p>'+btn('isle/folk/'+page,'回旅舍名册'),'lanternRules')
}
function lanternStrip(v){
 return '<nav class="lanternStrip">'+lanternModes.map(([cmd,title])=>btn('lantern/'+cmd+'/'+v.id,title,cmd==='life'?'major':'option')).join('')+'</nav>'
}
function pocketNav(v,which){
 return '<div class="pocketTop">'+btn('isle/tenant/'+v.id,'‹ 近况')+'<span>'+travelName(v.id)+'　·　'+v.savings+' 枚</span>'+btn('room/view/'+v.id,'房间 ›')+'</div>'+
  '<nav class="lanternStrip">'+lanternModes.map(([k,name])=>btn('lantern/'+k+'/'+v.id,name,which===k?'picked':'option')).join('')+'</nav>'
}
function lanternHead(v){
 return '<header class="nightSky lifeHead">'+travelIcon(v)+'<div><small>'+guestAddress(v)+'　·　'+lookTitle(activeLook(v))+'</small><b>'+travelName(v.id)+'</b><span data-lantern-state="'+v.id+'">'+esc(lanternState(v)||neighborLife(v))+'</span></div></header>'
}
function pocketOpen(v,title,body,which='life',extra=''){
 openPanel(title,pocketNav(v,which)+body,'pocket'+which);
 sheet.dataset.lodger=v.id;sheet.dataset.extra=String(extra);showHomeIcons(v.id);paintCloset();liveLantern()
}
function jobMessage(v){
 if(v.trial)return trialCard(v);
 if(v.journey)return '<article class="innLetter"><b>不在镇上</b><p>出门期间保留房间和岗位，错过的班次不计工钱。</p>'+btn('lantern/voyage/'+v.id,'查看旅程')+'</article>';
 const q=v.outing;
 if(!q)return '';
 const cancelable=!q.paid&&q.kind!=='return';
 const detail=q.kind==='lease'||q.rent?pierMods.leases.detail(v):q.kind==='journal'?'回到住处，安静写 '+writingSeconds+' 秒，今天的这一页就会留在日记里。':
 q.kind==='bloom'?'走到潮汐集市，包花满 '+bloomSeconds+' 秒可挣 '+bloomReward+' 枚。':
 q.kind==='thanks'?q.paid?'海莓蛋糕已经买好，正由她亲手送到溟月身边。':'到海盐烘焙坊后，最多花自己的 '+q.quote+' 枚。':
 q.kind==='shop'?q.paid?'已经花了 '+q.paid+' 枚，带回去就能在房间里看到。':'到杂货铺后再确认价格和余量。':
 q.kind==='move'?'到新家后才会交 '+homeFee+' 枚，房间的布置会跟她一起走。':
 q.kind==='aid'?'来自旅舍的面包和伞。穿过小镇，陪她走到旅舍门口。':
 q.kind==='sail'?'到旧码头登船后开始计时。':'带着一份小礼物来见你。';
 return '<div class="lanternTask"><div class="inkLine"><i></i><small data-route="'+v.id+'"></small></div><b data-lantern-state="'+v.id+'">'+esc(lanternState(v))+'</b><small>'+detail+'</small>'+
 (q.kind==='bloom'?'<div class="innTrack"><i data-bloom="'+v.id+'"></i></div>':'')+'<div class="innActions">'+btn('isle/visit/'+v.id,'去看她','major')+(cancelable?btn('lantern/stop/'+v.id,'取消这趟'):'')+'</div></div>'
}
function lanternRow(title,note,button){
 return '<div class="innSetting"><div><b>'+title+'</b><small>'+note+'</small></div>'+button+'</div>'
}
function lanternPage(v){
 const id=v.id,w=welcomeRoad(),b=bloomCount(v),cost=price('cake'),stock=remains('cake'),enough=cost<=v.savings;
 const busy=!!(v.outing||v.journey||v.trial),a=S.isle;
 const canMeet=!S.travel.list.some(roadAlive)&&a.dockDay!==localDate(clock())&&hasInnBed();
 const gift=lanternRow('给溟月的蛋糕',v.thanked?'她还记得，亲手把蛋糕交给溟月的那一天。':'海盐烘焙坊现价 '+cost+' 枚 · 余 '+stock+' 份',v.thanked?btn('lantern/diary/'+id,'已送达'):stock&&enough?btn('lantern/thanks/'+id,'去买蛋糕'):stock?'<small>还差 '+(cost-v.savings)+' 枚</small>':'<small>已售罄</small>');
 const help=lanternRow('沿路照应',w?w.umbrella?'有空房了，去接'+travelName(w.id)+'到旅舍安顿。':w.aidFrom?'去给'+travelName(w.id)+'送伞，有空房就陪她回来。':'给'+travelName(w.id)+'送面包和伞，有空房就带她回来。':canMeet?'给旧码头捎个口信，请一位旅人来镇上歇脚。每天一次。':'街上暂时没有需要带路的旅人。',w?btn('lantern/aid/'+id+'-'+w.id,'去帮忙'):canMeet?btn('lantern/call/'+id,'邀来镇上'):btn('travel','看名册'));
 const earn=lanternRow('花摊帮工','集市全天接单 · 每单 '+bloomSeconds+' 秒，挣 '+bloomReward+' 枚。今天做了 '+b+' / 2 单。',b>=2?'<small>明天再来</small>':activeBloom()?'<small>有人帮忙</small>':btn('lantern/bloom/'+id,'去包花','major'));
 const links='<div class="lanternLinks">'+btn('lantern/market/'+id,'<b>逛杂货铺</b><small>新衣与小物</small>')+btn('lantern/move/'+id,'<b>去看房</b><small>'+homeFee+' 枚安家费</small>')+'</div>';
 pocketOpen(v,'旅人的生活',lanternHead(v)+jobMessage(v)+(!busy?earn+gift+help:'')+links+(pierMods.leases?.link?.(v)||'')+
 '<p class="pocketFine">工资和帮工收入都存进她自己的口袋。'+(busy?'这一趟结束后，就能安排别的事。':'到场才能完成，离开游戏时会替她记住走到哪儿了。')+'</p>'+
 '<div class="innActions">'+btn('homebook/view/'+id,'安家手账')+btn('lantern/rules/'+Math.max(0,Math.floor(v.bed/6)),'旅人心愿')+'</div>')
}
function marketPage(v){
 const list=lanternStock.map((item,i)=>{
  const price=lanternPrice(item),left=lanternRemaining(item),taken=boughtBy(v,item),money=v.savings>=price;
  const pic=i<2?lookCanvas(i+2,0):'<canvas data-treasure="'+shelfCode(item)+'" width="32" height="32"></canvas>';
  return '<article class="marketPiece">'+pic+'<div><b>'+lanternLabel(item)+'</b><small>'+(i<2?'日常衣装':'展台摆件')+' · '+price+' 枚 · 余 '+left+'</small></div>'+
   (taken?btn(i<2?'lantern/closet/'+v.id+'-'+(i+2):'room/view/'+v.id,'已拥有'):v.outing||v.trial||v.journey?'<small>稍后</small>':!left?'<small>售罄</small>':money?btn('lantern/buy/'+v.id+'-'+i,'去买','major'):'<small>差 '+(price-v.savings)+' 枚</small>')+'</article>'
 }).join('');
 pocketOpen(v,'海风杂货铺','<p class="innGuide">店里每半小时换一场。到店时如果涨价或卖光，这一趟会空手回来。衣服买到就会换上，小物带回家会摆到展台。</p>'+list+btn('lantern/life/'+v.id,'回到生活'),'market')
}
function streetResidences(v,page=0){
 const rows=lanternHomes.map(([name,,,color,,note],i)=>{
  const n=i+1,owner=homeOwner(n),reserved=houseReserved(n);
  const sign=owner?travelName(owner.id)+'的家':reserved?travelName(reserved.id)+'搬入中':'可以入住';
  const action=!v?owner?btn('isle/tenant/'+owner.id,'近况','major'):'':
   owner===v?btn('room/view/'+v.id,'已住下'):reserved?'':v.savings<homeFee?'<small>差 '+(homeFee-v.savings)+' 枚</small>':v.outing||v.trial||v.journey?'':btn('lantern/key/'+v.id+'-'+n,'搬到这儿','major');
  return '<article class="laneHome" style="--roof:'+color+'"><div><b>'+name+'</b><small>'+sign+'</small></div><p>'+note+'</p><div class="innActions">'+goBtn(cottageKey(n),'去看看')+action+'</div></article>'
 }).join('');
 const body='<p class="innGuide">'+(v?'从她的积蓄中一次交 '+homeFee+' 枚。不收日租。搬完再腾出原住处，工作、展台和行李都会保留。':'走进小屋，点窗边的桌子看房间。想搬家，在旅人近况中选「生活」和「去看房」。')+'</p><div class="laneGrid">'+rows+'</div>';
 if(v)return pocketOpen(v,'挑一扇喜欢的窗',body+btn('lantern/life/'+v.id,'回到生活'),'move');
 openPanel('鲸湾小巷',body+btn('isle/folk/'+page,'回星灯旅舍'),'laneStreet');sheet.dataset.floor=page
}

function lookCanvas(look,pose){
 return '<canvas data-look="'+look+'" data-gesture="'+pose+'" width="192" height="152" aria-label="'+lookTitle(look)+' · '+gestureName(look,pose)+'"></canvas>'
}
function gestureName(look,n){
 if(look>=16)return guestPoses[n];
 const job=look===14?'看船票':look===15?'包花束':openings[look-4]?.[1],done=look===14?'提行李':look===15?'送花':craftNames[look-4];
 return look>=4&&n===2?job:look>=4&&n===3?done:guestPoses[n]
}
// The map may show an idle sprite while a sheet is being read. A labelled
// wardrobe card must never pass that fallback off as the requested action.
function poseLayers(look,pose,gait){
 if(pose!==21)return [guestLayer(look,pose)];
 return gait==='play'?[...rainSheets,'raincanopy']:[gait==='still'?'rainstill':'rainwalk','raincanopy']
}
function retryPose(look,pose,gait){
 for(const key of poseLayers(look,pose,gait)){
  const image=closetCache.get(key);
  if(image?.complete&&!image.naturalWidth)closetCache.delete(key)
 }
 const mini=art('mini');
 if(mini.complete&&!mini.naturalWidth)mini.src='mini.png'
}
function paintGesture(el,look,pose,x,y,h,flip=false){
 const gait=el.dataset.gait;
 const layers=poseLayers(look,pose,gait).map(guestAtlas);
 layers.push(art('mini'));
 const state=layers.some(img=>img.complete&&!img.naturalWidth)?'error':
  layers.every(img=>img.complete&&img.naturalWidth)?'ready':'pending';
 if(state!=='ready'&&el.dataset.artState===state)return;
 const c=el.getContext('2d'),big=el.id==='gesturePreview';
 if(el.dataset.artState!==state){
  el.dataset.artState=state;
  el.setAttribute('aria-busy',String(state==='pending'));
  const retry=big&&$('retryGesture');
  if(retry)retry.hidden=state!=='error'
 }
 c.clearRect(0,0,el.width,el.height);
 if(state==='ready'){
  const key=gait?rainStride(gait==='play'):'rainwalk';
  if(el.dataset.street)return streetSprite(c,look-4,4,x,y,h,flip,3,key);
  return guestPose(c,look,pose,x,y,h,flip,3,key)
 }
 c.save();
 c.font=(big?'20':'23')+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.fillStyle=state==='error'?'#974429':'#346676';
 const failed=big?'这张动作图暂时没有加载成功':'点按重试';
 c.fillText(state==='error'?failed:'加载中…',el.width/2,el.height/2,el.width-18);
 c.restore()
}
function paintCloset(){
 for(const el of sheet.querySelectorAll('[data-look]')){
  const n=+el.dataset.gesture,i=+el.dataset.look;
  paintGesture(el,i,n,85,n===15?125:142,n===15?83:n===13?101:131)
 }
 for(const el of sheet.querySelectorAll('[data-treasure]'))shelfMini(el.getContext('2d'),16,25,+el.dataset.treasure)
}
function guestCloset(v,chosen=activeLook(v)){
 const id=v.id,look=Number.isInteger(chosen)&&chosen>=0&&chosen<18?chosen:activeLook(v),own=ownedCoat(v,look),daily=guestCoat(v);
 const actions=look>=16?(look===(v.look===1?17:16)?'海风节时穿，也可以到安家手账改为闲时穿。':'另一位旅人的海风节衣装。'):look>3?(look===14?'远行时':look===15?'花摊帮工时':maps[openings[look-4][0]].name+'上工时')+'会自动换上。':own?(daily===look?'正在使用的日常衣服':btn('lantern/wear/'+id+'-'+look,'换上这件','major')):look===1||look===0?'这是另一位旅人来时带的衣服。':btn('lantern/market/'+id,'去杂货铺看看');
 const chip=n=>btn('lantern/closet/'+id+'-'+n,n===16?'潮花':n===17?'橘花':n===14?'远行':n===15?'花摊':n>=4?['烘焙','邮局','茶屋','渔场','工坊','杂货','磨坊','牧场','展馆','温泉'][n-4]:['水手','橘贝','麦田','山茶'][n],look===n?'picked':'option');
 const poses=Array.from({length:look<4?24:16},(_,n)=>'<figure>'+lookCanvas(look,n)+'<figcaption>'+gestureName(look,n)+'</figcaption><button type="button" class="expandGesture" aria-label="放大查看'+gestureName(look,n)+'" data-ui="lantern/pose/'+id+'-'+look+'-'+n+'"></button></figure>').join('');
 pocketOpen(v,'衣橱和动作册','<div class="closetTabs">'+Array.from({length:18},(_,n)=>chip(n)).join('')+'</div><div class="closetChoice"><b>'+lookTitle(look)+'</b><span>'+actions+'</span></div>'+
 '<div class="gestureGrid">'+poses+'</div><p class="pocketFine">她的日常装扮是'+lookTitle(daily)+'。制服、浴衣和旅行装会随行程更换，忙完就换回日常装。</p>','closet',look)
}
function guestDiary(v,page=0,star=0){
 const n=Math.max(0,Math.trunc(page)||0),spec={kind:'travelerDiary',actor:visitorId(v),limit:7,offset:n*6,star:!!star};
 const pages=records(spec),code=v.id+'-'+n+'-'+Number(spec.star);
 const prompt=star||n?'':v.outing?.kind==='journal'?jobMessage(v):
 lanternRow('今天的手记',writtenToday(v)?'她已经在家写下了今天的感受。':v.journey?'等她回镇，再一起读读她的日记。':v.outing||v.trial?'等这趟事忙完，便能回家写日记了。':'可请她回家写一页。晚上歇下来时，她也会自己写。',
 !writtenToday(v)&&!v.outing&&!v.journey&&!v.trial?btn('lantern/write/'+v.id,'请她写一页','major'):'');
 const content=pages.slice(0,6).map((r,i)=>'<article class="herLine"><div><small>'+esc(localDate(r.stamp))+'　'+when(r.stamp)+'</small>'+btn('lantern/mark/'+code+'-'+i,r.star?'★ 已珍藏':'☆ 珍藏')+'</div><p>'+esc(r.body)+'</p></article>').join('');
 pocketOpen(v,travelName(v.id)+'的日记','<header class="journalHead">'+lookCanvas(guestCoat(v),19)+'<div><b>在鲸湾的第 '+Math.max(1,workDay(clock())-workDay(v.settled)+1)+' 天</b><span>写给以后的自己</span></div></header>'+
 '<div class="diaryTools">'+btn('lantern/diary/'+v.id+'-0-'+(star?0:1),star?'全部日记':'只看珍藏')+btn('lantern/cards/'+v.id,'明信片')+btn('archive/memory/'+visitorId(v),'往事')+'</div>'+
 prompt+(content||'<p class="paper">还没有珍藏的日记。点一下星星，就能把喜欢的那页留下来。</p>')+'<div class="innActions">'+
 (n?btn('lantern/diary/'+v.id+'-'+(n-1)+'-'+Number(spec.star),'新一些'):'')+(pages.length>6?btn('lantern/diary/'+v.id+'-'+(n+1)+'-'+Number(spec.star),'更早的日记'):'')+'</div>','diary',n+'-'+Number(spec.star));
 for(const [i,el] of Array.from(sheet.querySelectorAll('.herLine button')).entries())el.onclick=e=>{
  e.stopPropagation();const r=pages[i],top=sheet.scrollTop;
  markRecord(r,r.star?0:1);guestDiary(v,star&&n&&pages.length===1?n-1:n,star);sheet.scrollTop=top
 }
}
function voyagePage(v,place=v.story,duration=0){
 const id=v.id,j=v.journey,p=passagePlaces[place]?place:v.story,d=journeyLengths[duration]?duration:0;
 const recent=v.post?postcard(v,v.post.place,v.post.note,v.post.at):'';
 let body='';
 if(j)body='<article class="nightSky"><small>从旧码头出发　·　房间和工作保留</small><b>寄往'+passagePlaces[j.place][0]+'的思念</b><p>'+travelTime(j.left)+' 启程　'+travelTime(j.backAt)+' 回港</p><div class="innTrack"><i data-voyage="'+id+'"></i></div><span data-voyage-left="'+id+'"></span></article>'+goBtn('dock','去旧码头等她');
 else if(v.outing||v.trial)body=jobMessage(v)+'<p class="pocketFine">这趟事情结束后，就能安排远行。</p>';
 else body='<div class="postLandscape"><canvas data-place="'+p+'" width="216" height="87"></canvas><b>'+passagePlaces[p][0]+(p===v.story?'　·　她的故乡':'')+'</b></div>'+
 '<div class="laneStops">'+passagePlaces.map(([place],i)=>btn('lantern/voyage/'+id+'-'+i+'-'+d,place,i===p?'picked':'option')).join('')+'</div>'+
 '<div class="laneTimes">'+voyageTimes.map((name,i)=>btn('lantern/voyage/'+id+'-'+p+'-'+i,name,i===d?'picked':'option')).join('')+'</div>'+
 '<p class="pocketFine">从旧码头登船后计时。路上会寄一张明信片，回镇后她会带礼物来见溟月。保留住所和工作，旅途中的班次没有工资。</p>'+
 '<div class="innActions">'+btn('lantern/sail/'+id+'-'+p+'-'+d,'动身去'+passagePlaces[p][0],'major')+'</div>';
 pocketOpen(v,'出发与重逢',body+(recent?'<h3>最近寄来的风景</h3>'+recent+btn('lantern/cards/'+id,'翻看所有明信片'):''),'voyage',p+'-'+d);
 renderPostcards()
}
function postcard(v,p,note,t){
 return '<article class="postalCard"><canvas data-place="'+p+'" width="216" height="87"></canvas><div><b>'+passagePlaces[p][0]+'</b><small>'+localDate(t)+'</small></div><p>'+esc(note)+'</p><strong>—— '+travelName(v.id)+'</strong></article>'
}
function letterCase(v,page=0){
 const list=records({actor:visitorId(v),kind:'postcard',offset:page*4,limit:5});
 const cards=list.slice(0,4).map(r=>{
  const [title,note]=r.body.split('｜');const i=passagePlaces.findIndex(k=>k[0]===title);
  return i<0?'':postcard(v,i,note,r.stamp)
 }).join('');
 pocketOpen(v,'她寄来的明信片',(cards||'<p class="paper">信箱里暂时没有明信片。等她从旧码头出发，第一张风景就会在路上了。</p>')+
 '<div class="innActions">'+(page?btn('lantern/cards/'+v.id+'-'+(page-1),'上一页'):'')+btn('lantern/voyage/'+v.id,'查看远行')+(list.length>4?btn('lantern/cards/'+v.id+'-'+(page+1),'下一页'):'')+'</div>','cards',page);renderPostcards()
}
function liveLantern(){
 const v=lodger(+sheet.dataset.lodger);
 if(!v||!sheet.dataset.open.startsWith('pocket'))return;
 const s=dailyRoutes.get(v.id),j=v.journey;
 for(const el of sheet.querySelectorAll('[data-lantern-state]'))el.textContent=lanternState(v)||neighborLife(v);
 for(const el of sheet.querySelectorAll('[data-route]'))el.textContent=s?'现在在'+maps[s.room].name:'准备出发';
 for(const el of sheet.querySelectorAll('[data-bloom]'))el.style.width=Math.min(100,100*(v.outing?.progress||0)/bloomSeconds)+'%';
 if(j){
  for(const el of sheet.querySelectorAll('[data-voyage]'))el.style.width=clamp((clock()-j.left)/(j.backAt-j.left)*100,0,100)+'%';
  const seconds=Math.max(0,Math.ceil(((j.sent?j.backAt:j.cardAt)-clock())/1000));
  for(const el of sheet.querySelectorAll('[data-voyage-left]'))el.textContent=(j.sent?'距离回港':'下一封来信')+'　'+(seconds>120?Math.ceil(seconds/60)+' 分钟':seconds+' 秒')
 }
}
function refreshLantern(v){
 if(sheet.hidden)return;
 const page=sheet.dataset.open,top=sheet.scrollTop;
 if(+sheet.dataset.lodger===v.id&&page.startsWith('pocket')){
  if(page==='pocketlife')lanternPage(v);
  if(page==='pocketvoyage')voyagePage(v);
  if(page==='pocketmarket')marketPage(v);
  if(page==='pocketmove')streetResidences(v);
  if(page==='pocketdiary')guestDiary(v,...sheet.dataset.extra.split('-').map(Number));
  if(page==='pocketcards')letterCase(v);
 }else if(page==='laneStreet')streetResidences(null,+sheet.dataset.floor);
 else if(page==='guestRoom')refreshGuestRoom(true);
 else if(page==='roadChat'&&viewTravelId===v.id&&v.journey)voyagePage(v);
 else refreshTrialPanel(v);
 sheet.scrollTop=top
}

function lanternAction(k,t=''){
 const parts=String(t).split('-'),[id,i,j]=parts.map(Number),v=lodger(id);
 if(k==='streetArt')return arrivalGallery();
 if(k==='rules')return lanternRules(id);
 if(k==='toggle'&&Object.hasOwn(choiceFlags,parts[1])){
  const key=parts[1];S.isle[key]=!S.isle[key];nextNeighborChoice=now+6800;save();return lanternRules(id)
 }
 if(k==='street')return streetResidences(null,id);
 if(k==='rainView')return streetRainPreview(id);
 if(k==='rainGait')return setRainGait(id);
 if(!v&&!((k==='retry'||k==='turn')&&$('gesturePreview')?.dataset.street))return housingAction('folk');
 if(k==='life')return lanternPage(v);
 if(k==='market')return marketPage(v);
 if(k==='move')return streetResidences(v);
 if(k==='pose')return previewGesture(v,i,j);
 if(k==='retry'&&$('gesturePreview')){
  const el=$('gesturePreview');retryPose(+el.dataset.design,+el.dataset.slot,el.dataset.gait);paintPreview(true);return
 }
 if(k==='turn'&&$('gesturePreview')){const el=$('gesturePreview');el.dataset.flip=el.dataset.flip?'':'1';paintPreview(true);return}
 if(k==='closet')return guestCloset(v,i);
 if(k==='diary')return guestDiary(v,i,j);
 if(k==='voyage')return voyagePage(v,i,j);
 if(k==='cards')return letterCase(v,i);
 if(k==='write'){
  if(!beginOuting(v,{kind:'journal'}))show('她暂时还不能动笔。');
  return guestDiary(v)
 }
 if(k==='wear'){
  if(ownedCoat(v,i)&&i!==guestCoat(v)){
   v.wear=i;homeEvent(v,travelName(v.id)+'选了'+coatTitles[i]+'作日常装。');save()
  }
  return guestCloset(v,i)
 }
 if(k==='stop'){abandonOuting(v);return lanternPage(v)}
 if(k==='call'){
  const a=S.isle;
  if(guestFree(v)&&a.dockDay!==localDate(clock())&&hasInnBed()&&!S.travel.list.some(roadAlive)&&!shoreProblem&&!S.swim&&!lift&&!flight){
   newPilgrims(true);
   const w=S.travel.list.at(-1),p=places.dock;
   [w.x,w.y]=travelSpot(p.gx,p.gy,[],2,4)||[p.gx,p.gy];
   a.dockDay=localDate(clock());save();
   show(travelName(w.id)+'到旧码头了，可以请'+travelName(id)+'去照应她。',4900)
  }
  return lanternPage(v)
 }
 const task={bloom:{kind:'bloom'},thanks:{kind:'thanks'},aid:{kind:'aid',target:i},buy:{kind:'shop',item:lanternStock[i]},sail:{kind:'sail',place:i,duration:j},key:{kind:'move',house:i}}[k];
 if(task&&!beginOuting(v,task))show('暂时无法出发，请看看她的状态、积蓄和行程。');
 return lanternPage(v)
}


// A larger, animated preview uses the exact same frames, direction and tail rig as the map.
let closetPreviewAt=0;
function rainTools(){
 return '<div class="diaryTools" id="rainTools">'+['看原图','演示走路','站好'].map((n,i)=>'<button type="button" aria-pressed="'+(i===0)+'" class="'+(i?'option':'major')+'" data-ui="lantern/rainGait/'+i+'">'+n+'</button>').join('')+'</div>'
}
function streetRainPreview(i){
 if(i!==0&&i!==1)return;
 const label=(i?'顶盆':'抱碗')+'旅人';
 retryPose(i+4,21);
 openPanel('雨中细看','<div class="galleryStage"><span>'+label+'</span><canvas width="440" height="360" id="gesturePreview" data-street="1" data-design="'+(i+4)+'" data-slot="21" aria-label="'+label+'撑伞"></canvas><b>撑伞</b><button id="retryGesture" type="button" data-ui="lantern/retry/0" hidden>重新加载</button></div>'+
  rainTools()+'<div class="diaryTools">'+btn('lantern/rainView/'+(1-i),'换一位')+btn('lantern/turn/0','转个身')+btn('lantern/streetArt','回动作册')+'</div>','pocketpose');
 delete sheet.dataset.lodger;delete sheet.dataset.extra;paintPreview(true)
}
function setRainGait(i){
 const el=$('gesturePreview'),buttons=$('rainTools')?.querySelectorAll('button');
 if(!el||+el.dataset.slot!==21||!buttons?.[i])return;
 el.dataset.gait=['','play','still'][i];
 buttons.forEach((b,j)=>{b.classList.toggle('major',i===j);b.classList.toggle('option',i!==j);b.setAttribute('aria-pressed',String(i===j))});
 retryPose(+el.dataset.design,21,el.dataset.gait);paintPreview(true)
}
function previewGesture(v,look,pose){
 const count=look<4?24:16;
 if(!Number.isInteger(look)||look<0||look>17||!Number.isInteger(pose)||pose<0||pose>=count)return guestCloset(v);
 retryPose(look,pose);
 const action='lantern/pose/'+v.id+'-'+look+'-';
 const pager=btn(action+(pose+count-1)%count,'‹ 上一张')+btn('lantern/turn/'+v.id,'转个身')+btn(action+(pose+1)%count,'下一张 ›');
 const body='<div class="galleryStage"><span>'+lookTitle(look)+'</span><small>'+(pose+1)+' / '+count+'</small><canvas width="440" height="360" id="gesturePreview" data-design="'+look+'" data-slot="'+pose+'" aria-label="'+gestureName(look,pose)+'"></canvas><b>'+gestureName(look,pose)+'</b><button id="retryGesture" type="button" data-ui="lantern/retry/'+v.id+'" hidden>重新加载</button></div>'+
 (pose===21?rainTools():'')+'<div class="diaryTools">'+pager+'</div><div class="innActions">'+btn('lantern/closet/'+v.id+'-'+look,'回到这一套','major')+'</div>';
 pocketOpen(v,'动作细看',body,'pose',look+'-'+pose);paintPreview(true)
}
function paintPreview(force=false){
 if(!force&&now<closetPreviewAt)return;
 const el=$('gesturePreview');if(!el)return;
 closetPreviewAt=now+40;
 const pose=+el.dataset.slot,look=+el.dataset.design;
 const walking=[1,8,9,17,21].includes(pose)||pose===2&&(look<4||look>=16);
 const breath=pose===21?rainBob(el.dataset.gait==='play')*300/rainHeight:walking?Math.abs(Math.sin(now/152))*9:pose===13?Math.sin(now/390)*4:pose===4?Math.sin(now/250)*6:0;
 paintGesture(el,look,pose,el.dataset.flip?239:201,(pose===15?289:328)-breath,pose===15?190:pose===13?228:300,!!el.dataset.flip)
}
