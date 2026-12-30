// Foreground companionship. All times below are ms of visible play.
const daydream={home:null,nextLine:0,nextPose:0,lastLine:'',trips:0,until:0,look:'',restCount:0};
const span=(a,b)=>1000*(a+(b-a)*Math.random());
function setAnchor(){
 const h=daydream;
 h.home={map:map.id,x:hero.x,y:hero.y};
 h.trips=0;h.restCount=0;h.until=now+span(360,620);h.nextLine=now+span(8,16);h.nextPose=now+span(2,5);
}

const tempoNames={quiet:'陪我发呆',ramble:'悠闲散步',plans:'计划出门',curious:'好奇探索'};
// Choose only between activities. The timer runs in foreground time.
function chooseTempo(first=false){
 const h=daydream,t=clock(),wish=S.book?.plan;
 const rest=S.danger||S.energy<28||S.mood<32||pressure()>45||troubled();
 const due=S.mail||walkers.some(o=>S.quests?.[o.id]<=t&&!(S.cool?.[o.id]>t))||wish&&!wish.done&&wish.next<=t;
 const shelter=stormSky();
 const set=(mode,reason,low,high)=>{
  h.mode=mode;h.reason=reason;h.changeAt=now+span(low,high);
  if(h.home&&h.home.map!==map.id)setAnchor()
 };
 if(first)return set('quiet',rest?'有点累了，想慢慢歇一会儿。':'先在你身边待一会儿。',42,66);
 if(rest){
  if(h.mode!=='quiet'||now>=h.changeAt)set('quiet','有点累了，想慢慢歇一会儿。',45,78);
  return
 }
 if(now<h.changeAt)return;
 if(fullness()<25&&!cake&&!S.berry)return set('plans','想找点吃的，填饱肚子。',35,65);
 if(due&&h.mode!=='plans'&&(!shelter||S.mail))return set('plans',S.mail?'有封信要送，趁现在出门吧。':'有件惦记的事，想去看看。',55,95);
 if(shelter)return set('quiet','等风雨小一些，再出门吧。',55,90);
 if(personalTempo(h,set))return;
 if(h.mode==='plans'||h.mode==='curious')return set('quiet','刚刚走了好远，陪我坐一会儿吧。',50,92);
 if(map===town&&!shelter&&S.energy>=55&&S.mood>=60&&(h.mode==='ramble'||Math.random()<.36))
  return set('curious','想跟着海鸥，去看看没走过的小路。',50,85);
 if(h.mode==='ramble'&&!shelter)return set('plans','想换个地方，看看朋友们在忙什么。',45,72);
 set('ramble',map===town?'沿着附近的小路，慢慢走一圈。':'在这里四处看看。',55,105)
}
function tempoCard(){
 const h=daydream;
 return '<section class="tempoCard"><b>'+(auto?'此刻 · '+tempoNames[h.mode]:'由你带路')+'</b><p>'+(auto?esc(condition?stateText[condition]:h.reason):'点「自己逛」，溟月会看心情、体力、天气和心愿，自己安排一天。')+'</p><div>'+Object.entries(tempoNames).map(([k,s])=>'<span class="'+(auto&&k===h.mode?'active':'')+'">'+s+'</span>').join('')+'</div><small>点地面随时接手。离线也能游玩，在线接管需单独开启。</small></section>'
}
function startCompany(){
 chooseTempo(true);
 setAnchor();stopAt=now+span(35,45);
 action='';poseEnd=0;daydream.look='';
}
function surroundings(){
 if(map!==town)return map===home?'home':map===tower?'tower':'inside';
 const tile=cell(town,Math.round(hero.x),Math.round(hero.y))?.kind;
 if(tile==='dock'||tile==='sand')return 'shore';
 for(const [dx,dy] of [[0,2],[0,-2],[2,0],[-2,0]])
  if(cell(town,Math.round(hero.x)+dx,Math.round(hero.y)+dy)?.kind==='sea')return 'shore';
 if(Math.hypot(hero.x-18,hero.y-20)<6)return 'square';
 return wetSky()?'rain':'path'
}
const littleTalk={
 home:['窗边的风好舒服。再陪我坐一会儿吧。','你听，窗外有海鸥。','本子摊开了，今天这页写什么好呢？'],
 shore:['刚才那朵浪花，好像一条小鲸。','主人，我们再听一会儿海吧。','等下一朵浪过来，看它能不能碰到我的鞋尖。'],
 square:['我数到第三圈，喷泉又把我逗忘了。','水滴落下来的声音，你听到了吗？','就坐在这儿，等朋友路过吧。'],
 rain:['看，雨滴落在你的手心啦。','雨落在树叶上的声音真好听。','要不要陪我等雨停？'],
 tower:['从这么高的地方看，船好小呀。','要是能看见鲸群，我就画在这页。'],
 path:['刚才有片叶子落到我的尾巴上。','你不用赶时间的话，我们在这里歇一会？','我想把这里画在本子上。'],
 inside:['想在这里找个角落坐下，陪我吗？','这里好安静，能听到外面的风。']
};
function startConversation(){
 const h=daydream,book=S.history.me||[],previous=book[book.length-1]?.[1];
 const choices=S.trust<35?['还没想好怎么说。能陪我安静一会儿吗？','我想先一个人散散步。']:littleTalk[surroundings()];
 const lines=choices.filter(s=>s!==(previous||h.lastLine));
 replyInfo.me={source:'随口一说',line:'溟月主动和你打招呼。'};
 h.lastLine=lines[Math.floor(Math.random()*lines.length)];
 h.nextLine=now+(S.trust<35?span(245,360):span(105,205));
 storeEntries([chatEntry('me','',h.lastLine)]);
 (S.history.me??=[]).push(['',h.lastLine]);S.history.me=S.history.me.slice(-15);
 emote('me',1);if(prefs.bubbles)speak('me',h.lastLine,12500);else show('溟月　'+h.lastLine,12500,true);save()
}
function takeInView(){
 const h=daydream,area=surroundings(),long=now+span(12,29);
 h.restCount++;h.nextPose=long+span(4,12);
 if(tryHumming())return;
 if(h.restCount%3===0){playPose('write',long-now);return}
 if(area==='shore'){
  let pick=0,dir='front';
  for(let [u,v,f] of [[0,1,'front'],[0,-1,'back'],[-1,0,'left'],[1,0,'right']]){
    let n=0;for(let j=1;j<7;j++)if(cell(map,Math.round(hero.x)+j*u,Math.round(hero.y)+j*v)?.kind==='sea')n+=7-j;
    if(n>pick){pick=n;dir=f}
  }
  hero.face=dir;playPose('seaView',long-now)
 }else if(area==='square'){hero.face='back';playPose('listen',long-now)}
 else{hero.face='front';playPose(Math.random()<.6?'sit':'write',long-now)}
}
function quietStop(){
 const h=daydream;
 if(!h.home||h.home.map!==map.id||Math.hypot(h.home.x-hero.x,h.home.y-hero.y)>9)setAnchor();
 h.trips++;h.nextPose=now+span(3,7);
 stopAt=now+(daydream.mode==='curious'?span(19,35):daydream.mode==='plans'?span(14,31):daydream.mode==='ramble'?span(22,55):span(46,96))
}
function nearBy(){
 const h=daydream,a=h.home,r=daydream.mode==='ramble'?12:5;
 const inside=(x,y)=>Math.hypot(x-a.x,y-a.y)<=r&&Math.hypot(x-hero.x,y-hero.y)<=r+1;
 const candidates=map.things.filter(o=>o.id&&inside(o.gx,o.gy)&&o.id!==previous&&
   (o.type==='npc'||['bench','sea','wishing','fountain','table','scope','farm','spring','orchard','berry','peak','bed'].includes(o.id))&&
   (!S.ready[o.id]||S.ready[o.id]<clock())&&Math.hypot(o.gx-hero.x,o.gy-hero.y)>1);
 if(candidates.length&&Math.random()<.5){
  const o=(leadWay()==='care'&&candidates.find(v=>v.type==='npc'))||candidates[Math.floor(Math.random()*candidates.length)];
  const pathHere=astar(map,Math.round(hero.x),Math.round(hero.y),o.gx,o.gy);
  if(!(S.cool[o.id]>clock())&&pathHere&&pathHere.length<=r+2){previous=o.id;startTrip(o.id,daydream.mode!=='quiet'&&Math.random()<.16);return}
 }
 for(let i=0;i<22;i++){
  const x=Math.round(a.x+(Math.random()*2-1)*r),y=Math.round(a.y+(Math.random()*2-1)*r);
  if(!free(map,x,y)||!inside(x,y)||Math.hypot(x-hero.x,y-hero.y)<1.8)continue;
  const shortPath=astar(map,Math.round(hero.x),Math.round(hero.y),x,y);
  if(shortPath&&shortPath.length<=r+2){route(x,y);action='在附近走走';return}
 }
 quietStop()
}
function companyTick(){
 if(pierMods.agenda?.holding?.())return;
 if(outing?.ask){askDirections();return}
 if((now>=checkRoutineAt||S.energy<16&&now>=stopAt)&&planSleep())return;
 
 if(humming||listenToSky()||dayAuto()||pierMods.agenda?.tryDue?.()||autoFurnish())return;
 if(!meeting&&!thinking&&!waitingResult&&!outing&&!rushGoal&&now>=stopAt)chooseTempo();
 if(worldTick())return;
 const h=daydream;
 if(!h.home)startCompany();
 if(now>=h.nextLine&&prefs.chatter&&!pending.me)startConversation();
 if(now>=h.nextPose&&now>=poseEnd&&now<stopAt-4000)takeInView();
 if(now<stopAt||seasideBreak())return;
 if(h.mode==='curious'&&map===town&&h.trips%3!==2&&startDiscovery(['gull','lost','find','gull'][h.trips%4]))return;
 if(h.mode==='ramble'&&h.trips%3===1&&Math.random()<.32&&startDiscovery())return;
 const wantsTrip=daydream.mode==='plans'||(daydream.mode==='ramble'&&h.trips>=3)||daydream.mode!=='quiet'&&now>=h.until;
 if(wantsTrip){
  const dest=fullness()<25&&!cake&&!S.berry?(previous==='store'||cash<price('cake',fairSlot())?'berry':'store'):choose();
  previous=dest;h.until=now+span(360,620);h.trips=0;startTrip(dest,Math.random()<.2);return
 }
 nearBy()
}
