// A foreground route is a temporary authorization for ONE visit. The durable
// records in ownWish / homeLife never include a path, a timer, or a pending debit.
let personalTrip=null,livingMoment=null;
const livingStops={store:'看价签',table:'布置日记桌',bed:'叠被子',window:'擦窗子',sea:'沿途拾贝'};
function lifeCanMove(kind,automatic){
 if(document.hidden||window.pcBackground||!letterSafe()||condition||roadAir||fishing||humming||
  letterRoute||dayRoute||meeting||thinking||waitingResult||rushGoal||outing||visit||huntTarget||solace)return false;
 if(!automatic)return true;
 if(kind==='pinshop'||kind==='coatbox')return false;
 if(!auto||S.appointment||camera.pan||troubled()||fullness()<28||S.energy<32||sleepDue(clock(),true))return false;
 return kind==='chore'||kind==='porch'||!wetSky()
}
function stopPersonal(){
 const t=personalTrip;if(!t)return;
 personalTrip=null;livingMoment=null;
 // Leave a newer destination (e.g. a rescue) alone.
 if(!todo.length||todo.at(-1)===t.goal){
  path=[];todo=[];walking=false;action='';stopAt=now+6000;poseEnd=0
 }
 if(voicesOnMap.get('me')?.text===t.style?.line)voicesOnMap.delete('me');
 if(!sheet.hidden){
  const head=sheet.firstElementChild;
  queueMicrotask(()=>{if(sheet.firstElementChild===head)refreshLivingPanel()})
 }
}
const personalHandler=kind=>kind==='porch'||kind==='pinshop'||kind==='coatbox';
function startPersonal(kind,target,automatic=false,data={}){
 if(!(kind==='wish'?['store','table']:kind==='chore'?['bed','window']:kind==='porch'?['shelf','window']:(kind==='pinshop'||kind==='coatbox')?['store','shelf']:kind==='shore'?['sea']:[]).includes(target))return false;
 if(personalTrip||!lifeCanMove(kind,automatic)||automatic&&(walking||!sheet.hidden||now<stopAt)){
  if(!automatic)show(personalTrip?'手里还有一件事，先做完或停下来吧。':'等手头的事忙完、身体舒服了再去吧。',3800);
  return false
 }
 if(!automatic)cancel();
 if(prefs.model==='hd')for(const k of kind==='coatbox'?['purchases','porch','bagwalk','bagturn']:kind==='pinshop'?['starcase','purchases']:kind==='porch'?['porch','cabinsit','keepsake','sunroom']:target==='table'?['bagwalk','bagturn','purchases','keepsake','seagifts']:target==='store'?['purchases']:target==='sea'?['seagifts']:['sunroom'])livingImage(k);
 go(target,true);
 if(!walking||todo.at(-1)!==places[target])return false;
 livingMoment=stillPose=null;
 personalTrip={kind,target,automatic,data,goal:places[target],stage:'walk',progress:0,style:null};
 action=personalHandler(kind)?'去'+data.title:target==='store'?'去杂货铺挑心愿物':target==='table'?'回家摆心愿物':'去'+livingStops[target];
 show(action+'。',2300);save();return true
}
function personalHere(t){
 const o=t.goal;
 return !walking&&!path.length&&!todo.length&&o===places[t.target]&&o.id===t.target&&
  map.id===o.map&&hero.x===o.gx&&hero.y===o.gy
}
function personalArrival(o){
 const t=personalTrip;if(!t)return false;
 // Doors are handled in arrive() before this function is called.
 if(o!==t.goal||t.stage!=='walk'||!personalHere(t)||!lifeCanMove(t.kind,t.automatic)){
  stopPersonal();return true
 }
 const style=personalHandler(t.kind)?pierMods[t.kind].arrival(t):t.kind==='wish'?ownArrival(t):t.kind==='shore'?coastArrival(t):choreArrival(t);
 if(!style){stopPersonal();return true}
 t.style=style;t.stage='act';hero.face='front';action=personalHandler(t.kind)?t.data.title:livingStops[t.target];
 if(t.target==='store'&&prefs.model==='hd'){livingImage('bagwalk');livingImage('bagturn')}
 if(prefs.bubbles)speak('me',style.line,style.seconds*1000);
 else show(style.line,style.seconds*1000);
 save();return true
}
// Pause at a menu, interrupt on a real change in circumstances. Never settle
// from an offline delta, a resumed clock or an obsolete navigation callback.
function personalTick(dt){
 const t=personalTrip;
 if(!t)return false;
 if(!lifeCanMove(t.kind,t.automatic)||t.automatic&&t.kind==='wish'&&!S.ownWish.enabled||
    t.kind==='shore'&&t.automatic&&(!prefs.shellWalk||gustBlocked()||S.letters.job)||
    (t.stage==='walk'?(!walking||todo.at(-1)!==t.goal):!personalHere(t))){
  stopPersonal();return false
 }
 if(!sheet.hidden)return true;
 if(t.stage==='walk')return false;
 t.progress+=clamp(dt,0,.15);
 if(t.progress<t.style.seconds)return true;
 personalTrip=null;action='';stopAt=0;
 if(personalHandler(t.kind))pierMods[t.kind].finish(t);else if(t.kind==='wish')finishOwn(t);else if(t.kind==='shore')finishCoast(t);else finishChore(t);
 if(!personalTrip)stopAt=Math.max(stopAt,now+3500);
 save();return true
}
function tryLiving(){
 if(now<stopAt||personalTrip||walking||!auto||!sheet.hidden||!S.letters||S.letters.job?.auto)return false;
 return pierMods.porch.freeTime()||homeLifeAuto()||ownWishAuto()||pierMods.ripples?.freeTime?.()
}
function mealPose(id){
 if(id==='cake')return 'shortcake';
 if(id==='berry')return 'berry';
 if(id==='parcel')return 'bento';
 if(['soupCup','meal','porridge'].includes(id))return 'soup';
 if(['tea','soda','plum'].includes(id))return 'mug';
 return 'taste'
}
function showLivingPose(name,ms=2100){
 if(stunned()||S.swim||S.danger||healthState()||personalTrip||resting||lift||flight||dash||walking||fear())return false;
 if(prefs.model==='hd'&&livingIndex[name])livingImage(livingIndex[name].key);
 livingMoment={name,until:now+ms};
 stillPose=null;stopAt=Math.max(stopAt,now+ms);
 return true
}
function livingPose(){
 if(dayScene?.kind==='rain'&&now<dayScene.until&&!walking&&!dash&&!healthState()&&!S.danger&&!stunned()&&!fear()&&!lift&&!flight&&!S.swim)return 'palms';
 if(!personalTrip&&!livingMoment&&!(walking&&pierMods.ripples?.carrying?.()))return '';
 if(healthState()||S.danger||stunned()||S.swim||resting||lift||flight||fear()||dash||rescue)return '';
 const t=personalTrip;
 if(t?.stage==='act'){
  const f=t.style.frames;
  return f?.length?f[Math.min(f.length-1,Math.floor(f.length*t.progress/t.style.seconds))]:t.style.pose
 }
 if(walking&&(t?.target==='table'&&carryingWish()||t?.kind==='coatbox'&&t.data.task==='unpack'||pierMods.ripples?.carrying?.())){
  const step=Math.floor(hero.step)%4;
  if(hero.face==='back')return step===1?'bagaway':step===3?'bagbehind':'bagrest';
  if(hero.face==='front')return step===1?'bagfront':step===3?'bagforward':'bagstill';
  return step===1?'carry':step===3?'bagother':'bagstep'
 }
 if(livingMoment&&(walking||now>=livingMoment.until))livingMoment=null;
 return livingMoment?.name||''
}

// Explicit questions about local facts are answered without an online turn.
// Receipts and the album itself never enter the model context.
function livingAnswer(q){
 const pin=pierMods.pinshop.answer(q);if(pin)return pin;
 const spare=pierMods.coatbox.answer(q);if(spare)return spare;
 const house=pierMods.porch.answer(q);if(house)return house;
 const longWish=pierMods.ripples?.answer?.(q);if(longWish)return longWish;
 if(!S.ownWish||!S.homeLife||/^我(?:喜欢|想|爱)|^(?:请)?记住/.test(q))return '';
 const ask=q.replace(/[？?吗呀啊呢嘛，。！!～\s]/g,'');
 const t=homeTaste(),w=S.ownWish;
 if(/(?:你|最近|这几天|溟月).*(?:爱吃什么|喜欢吃什么|最喜欢吃啥|爱喝什么|想吃什么|口味如何|吃腻了)|^想吃什么$/.test(ask)){
  if(fullness()<25)return '肚子咕咕叫了，先给我吃点能填饱肚子的吧。';
  if(t.tired)return '最近连着三次都是'+homeDishes[t.latest][0]+'。下次想换成'+homeDishes[t.wish][0]+'。';
  if(t.favorite)return '最近吃得最多的是'+homeDishes[t.favorite][0]+'。'+homeDishes[t.favorite][1];
  return t.latest?'上次尝了'+homeDishes[t.latest][0]+'。还想再试试别的味道。':'我还没尝到几样，想先和你一起挑。'
 }
 if(/(?:你|溟月|最近|现在).*(?:想买|想攒钱买|在攒钱|买了什么|要买什么)|^(?:给自己的)?小心愿(?:是什么|进度如何)?$/.test(ask)){
  if(/买了什么/.test(ask)){
   const last=Object.values(w.collection).sort((a,b)=>b.placed-a.placed)[0];
   if(!carryingWish())return last?'最近带回家的是'+wares[last.item][0]+'，花了我 '+last.paid+' 枚零钱。':'还没给自己买东西呢，想先帮街坊们跑跑腿。'
  }
  return ownWishSummary()
 }
 if(/(?:日记)?桌(?:上|边).*(?:什么|啥)|(?:换了|摆了)什么(?:收藏|心愿物)/.test(ask)){
  const id=w.display,receipt=w.collection[id];
  return receipt?'我摆了'+wares[id][0]+'。'+ownStories[id][1]:'桌上摊着我的手账。等攒够零钱，再给它找个伴。'
 }
 if(/(?:画签|送我的画|给我的小画).*(?:张|收|有|哪|什么)|(?:有没有|几张|多少张).*画签/.test(ask)){
  const sent=ownIds.filter(id=>w.collection[id]?.card),left=ownCardsWaiting();
  if(left)return '有 '+left+' 张画签在「给自己的小心愿」里等你。第一张叫《'+w.collection[sent.find(id=>!w.collection[id].card.taken)].card.title+'》。';
  return sent.length?'我画过 '+sent.length+' 张，都交给你啦。把小心愿翻开，还能再看一遍。':'想等第一件心愿物放上日记桌，再画一张送你。'
 }
 if(/家务.*(?:做|干|如何|怎样)|(?:叠|收拾).*(?:被子|小床|屋子|小屋).*了|(?:擦.*窗|窗.*擦).*了/.test(ask)){
  const d=workDay(clock()),h=S.homeLife;
  return (h.bed===d?'被子叠好啦。':'被子还没叠。')+(h.window===d?'玻璃上又能看见海光了。':'窗子还等我擦呢。')
 }
 if(/(?:海岛相册|拍的照片|相片|照片).*(?:哪里|在哪|打开|怎么看)|(?:怎么|如何).*拍照/.test(ask))return '点我的头像，打开「她的生活」里的海岛相册。站稳后点快门，就能把眼前的小镇留在本机。';
 return ''
}

