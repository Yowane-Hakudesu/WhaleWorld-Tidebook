// Street board. Save intent and completed steps only. Travel tickets are transient.
const errands=[
 ['momo','lulu','mail','stamp','寄给春天的贝壳','露露有一封压着雏菊的信，能把邮局留好的贝壳邮票带给她吗？','我把花压平了，刚好能贴在邮票旁边。','wave'],
 ['lulu','yuki','bake','cake','刚出炉的那一块','雪忙着收海莓。帮我把烘焙坊留给她的蛋糕送去吧。','原来是我早上摘的那一篮，闻起来真甜。','work'],
 ['shio','sora','book','chart','补上北边的星','灯塔的潮汐簿里夹了一张星图，空今晚要拿它对航线。','你看，这里多了一颗小星星，回航就认它。','write'],
 ['rin','momo','craft','ribbon','别让海风吹跑了','工房补好了沫沫的发带。她弯腰拾贝时，头发总是挡眼睛。','蝴蝶结还在！这下两只手都能用来捡贝壳了。','work'],
 ['yuki','bubble','berry','berry','挑一颗最红的','牧场给泡泡留了一小篮熟透的海莓，别让它在太阳下晒久了。','红得像海上那盏小灯！我留一颗慢慢吃。','gather'],
 ['nana','rin','serve','tea','给邮差的热茶','凛又背着满满一袋信出门了。来茶屋取一壶热茶，替我交给她。','谢谢，信袋我会放远一点的。先暖暖手。','work'],
 ['bubble','shio','sea','glass','透光的小窗','月牙海滩有一小片蓝玻璃，举到灯下会像海一样。能带给汐吗？','灯光穿过去，墙上真的有一片海。','gather'],
 ['sora','nana','store','jam','晚茶的搭档','杂货铺留了一罐海莓酱。送到娜娜手里，今晚的茶就有伴了。','正好配刚烤好的小饼干，给你也留一块。','wave']
];
const boardName=id=>people[id][0];
const errandSite=id=>places[id].map==='town'?places[id].label:maps[places[id].map].name;
let letterRoute=null,letterRetry=0;
// Older worlds can have a balance without a ledger, or a gift SKU no
// longer sold. Preserve valid receipts and never reauthorize either auto buyer
// on the basis of incomplete wallet data.
function initLetters(){
 const record=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 const count=v=>Number.isSafeInteger(v)&&v>=0;
 const date=v=>count(v)&&v<=8640000000000000;
 const index=i=>Number.isInteger(i)&&i>=0&&i<errands.length;
 const indices=a=>Array.isArray(a)?[...new Set(a.filter(index))]:[];
 const b=record(S.letters)?S.letters:(S.letters={});
 const lines=Array.isArray(b.book)?b.book.filter(r=>record(r)&&date(r.at)&&typeof r.text==='string'&&Number.isSafeInteger(r.amount)).slice(0,16):[];
 const g=b.shopping;
 let incomplete=!count(b.pocket)||!Array.isArray(b.book)||b.book.length!==lines.length;
 if(!count(b.pocket))b.pocket=0;
 b.book=lines;
 for(const key of ['gifts','finished','delivered'])if(!count(b[key]))b[key]=0;
 if(g!=null&&(!record(g)||!residentKeys.includes(g.who)||!['stamp','ribbon','jam','chart'].includes(g.item)||!count(g.paid))){
  // A damaged receipt is evidence, never a second debit or an automatic refund.
  b.unmatchedGift={who:typeof g.who==='string'?g.who.slice(0,32):'',item:typeof g.item==='string'?g.item.slice(0,48):'',paid:count(g.paid)?g.paid:0,at:date(g.at)?g.at:0};
  b.shopping=null;incomplete=true
 }
 b.shopping??=null;
 if(incomplete&&record(S.ownWish))S.ownWish.enabled=false;
 if(incomplete&&record(S.ripples))S.ripples.buy=false;
 b.free=!incomplete&&b.free===true;b.volunteer=b.volunteer===true;
 if(!record(b.job)||!index(b.job.i))b.job=null;
 b.posted=indices(b.posted);b.done=indices(b.done);
 if(typeof b.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(b.day))b.day='';
 const replies=record(b.replies)?b.replies:{};
 b.replies=Object.fromEntries(Object.entries(replies).filter(([k,v])=>
  String(+k)===k&&index(+k)&&record(v)&&date(v.first)&&date(v.last)&&count(v.count)));
 letterRoute=null;letterRetry=now+18000;
 resetStroll();refreshBoard();return b
}
function refreshBoard(){
 const b=S.letters,d=localDate(clock());
 if(b.day>=d)return b;
 // No rollover debt. An accepted request stays available beyond midnight.
 const start=Math.floor(Date.parse(d+'T00:00:00Z')/86400000)*3;
 b.day=d;b.done=[];b.posted=[];b.delivered=0;
 for(let n=0;b.posted.length<3;n++){
  const i=(start+n*3)%errands.length;
  if(b.job?.i!==i)b.posted.push(i)
 }
 return b
}
function pocketLine(text,amount=0){
 const b=S.letters;
 if(!Array.isArray(b.book))b.book=[];
 b.pocket+=amount;
 b.book.unshift({at:clock(),text,amount});b.book.length=Math.min(16,b.book.length)
}
function pairNote(a,d,line){
 const r=relation(a,d);
 (r.scenes??=[]).unshift({text:line,at:clock()});r.scenes.length=Math.min(5,r.scenes.length)
}
function publicPost(kind,text){
 const uid=entry('town','street',text);
 storeEntries([uid]);reportIsland(kind,text);
 return uid.uid
}
function chooseRecipient(){
 const b=S.letters;
 const ids=residentKeys.filter(id=>!(S.cool[id]>clock())&&!(S.muted[id]>clock()));
 const pick=(ids.length?ids:residentKeys).slice().sort((a,d)=>(S.bond[d]||0)-(S.bond[a]||0));
 return pick.find(id=>id!==b.lastGift)||pick[0]
}
function giftFor(id){return ['stamp','ribbon','jam','chart'].find(k=>wares[k][5].split(' ').includes(id))}
function proposePresent(){
 const who=chooseRecipient();return {who,item:giftFor(who),paid:0}
}
function takeLetter(i,chosen=false){
 const b=refreshBoard();
 if(b.job||!b.posted.includes(i)||b.done.includes(i))return;
 b.job={i,at:clock(),picked:0,auto:chosen,chosen};
 if(chosen)b.chosenDay=b.day;
 const line=(chosen?'今天想自己帮个忙，我选了':'我接下了留言')+'「'+errands[i][4]+'」。';
 recordDay(line,'errand');
 if(chosen){S.thought=line;speak('me',line,4000)}
 save();return true
}
function chooseLetter(){
 const b=refreshBoard();
 if(!b.volunteer||b.chosenDay>=b.day||b.job)return false;
 const eligible=b.posted.filter(i=>{
  const [a,d]=errands[i];
  return !b.done.includes(i)&&!(S.cool[a]>clock()||S.cool[d]>clock())
 });
 // Prefer a new story, then someone we know well.
 const score=i=>errands[i].slice(0,2).reduce((s,id)=>s+(S.bond[id]||0),b.replies[i]?0:201);
 const i=eligible.sort((a,d)=>score(d)-score(a))[0];
 return i!=null&&takeLetter(i,true)
}
function letterTarget(type){
 const b=S.letters;
 if(type==='gift')return b.shopping&&(b.shopping.paid?b.shopping.who:'store');
 if(!b.job)return;
 const [,who,site]=errands[b.job.i];
 return b.job.picked?who:site
}
function letterSafe(){
 return !paused&&!healthState()&&!S.danger&&!S.swim&&!stunned()&&!fear()&&!lift&&!flight&&!rescue&&!dash&&!resting&&!guest&&!dayScene&&!bedtime
}
function sendLetter(type,automatic=false){
 const b=S.letters,g=b.shopping,target=letterTarget(type);
 if(!target||!letterSafe()||meeting||thinking||waitingResult||dayRoute||outing||visit||rushGoal){
  if(!automatic)show('等手里的事忙完、身体舒服一点，再动身吧。');return false
 }
 if(type==='gift'&&!g.paid&&(price(g.item)>b.pocket||remains(g.item)<1)){
  if(!automatic)show('等攒够零花钱、店里有货再去吧。');return false
 }
 if(people[target]&&S.cool[target]>clock()){if(!automatic)show('先给她一点独处的时间吧。');return false}
 if(!automatic)cancel();
 go(target,true);
 if(!walking||!todo.length){letterRetry=now+15000;return false}
 const goal=todo.at(-1);
 // Keep the real NPC in todo so ordinary movement and home scheduling respect it.
 letterRoute={goal,type,target,token:type==='gift'?g:b.job,automatic,quote:type==='gift'&&!g.paid?price(g.item):0};
 action=(people[target]?'去找'+boardName(target):'去'+errandSite(target))+(type==='gift'?' · 小礼物':' · 街坊留言');
 save();return true
}
function errandPause(){
 if(troubled()||fullness()<28||S.energy<32||sleepDue(clock(),true))return '等吃饱、休息好再出发。';
 if(wetSky())return '等雨停了再出发。';
 if(S.appointment)return '先去赴约，之后再出发。';
 if(document.hidden||window.pcBackground)return '等回到小镇再继续。'
}
function letterAuto(){
 const b=S.letters;
 if(!b||!auto||now<stopAt||now<letterRetry||!letterSafe()||!sheet.hidden||errandPause())return false;
 if(b.job?.auto)return sendLetter('job',true);
 if(daydream.mode==='quiet'||b.job||dayRoute||outing||visit||meeting||thinking||waitingResult)return false;
 if((!b.free||!b.shopping?.paid)&&chooseLetter())return sendLetter('job',true);
 if(!b.free||b.giftDay>=localDate(clock()))return false;
 if(!b.shopping){
  const g=proposePresent();
  if(b.pocket<price(g.item)||!remains(g.item))return false;
  b.shopping=g
 }
 return sendLetter('gift',true)
}
function receiveLetter(o){
 const t=letterRoute;
 if(!t||t.goal!==o||todo.length)return false;
 letterRoute=null;
 const b=refreshBoard(),j=b.job,g=b.shopping,k=t.type,id=t.target;
 const actual=o.type==='host'?map.host:o.id;
 // A moving recipient, a changed price, a medical emergency or a canceled job
 // must never turn into free items or a duplicate settlement.
 if(!letterSafe()||actual!==id||o.map!==map.id||hero.x!==o.gx||hero.y!==o.gy||
    t.token!==(k==='gift'?g:j)||id!==letterTarget(k)||t.automatic&&(!auto||errandPause()||k==='gift'&&!b.free)||
    people[id]&&(!recipient(id)||S.cool[id]>clock()||o.walk||Math.hypot(hero.x-o.cx,hero.y-o.fy)>3.6)){
  stopAt=letterRetry=now+8000;show('没能当面交接。进度还在，稍后可以继续。');return true
 }
 const at=clock();let line,reply,poseKey='wave';
 if(k==='job'){
  const [a,d,site,item,title,,thanks,pose]=errands[j.i];
  if(!j.picked){
   j.picked=at;poseKey=pose;
   line='我在'+errandSite(site)+'取好了「'+wares[item][0]+'」，下一站去找'+boardName(d)+'。';
   recordDay(line,'errand');speak('me',line,3800)
  }else{
   const r=relation(a,d);const tip=10;
   const note=b.replies[j.i]??={first:at,count:0};note.count++;note.last=at;note.where=map.id;
   b.job=null;b.delivered=(b.delivered||0)+1;if(b.posted.includes(j.i)&&!b.done.includes(j.i))b.done.push(j.i);
   pocketLine('帮忙 · '+title,tip);b.finished=(b.finished||0)+1;
   r.value=clamp(r.value+4,-50,100);r.count++;r.at=at;
   r.news=boardName(a)+'托溟月把'+wares[item][0]+'送给了'+boardName(d)+'。';
   pairNote(a,d,r.news);publicPost('errand',r.news);
   bond(a);bond(d,2);trustEvent('help',2);mood(3,-2);
   line='我替'+boardName(a)+'把'+wares[item][0]+'送到了'+boardName(d)+'手上。跑腿攒下了 '+tip+' 枚零花钱。';
   recordDay(line,'help');keep('me',line);
   keep(d,'溟月替'+boardName(a)+'送来了'+wares[item][0]+'。');reply=thanks;
   if(note.count===1)line+=' 收到了'+boardName(d)+'的回信。'
  }
 }else{
  const label=wares[g.item][0],name=boardName(g.who);
  if(!g.paid){
   const cost=price(g.item);
   if(cost>t.quote||cost>b.pocket||!remains(g.item)){letterRetry=now+30000;show('店里的行情变了，等下一趟再买。');return true}
   const basket=fairDay().bought;basket[g.item]=(basket[g.item]||0)+1;
   pocketLine('给'+name+'挑了'+label,-cost);g.paid=cost;g.at=at;
   line='我用自己的零花钱买了'+label+'，想亲手送给'+name+'。';speak('me',line);recordDay(line,'errand');poseKey='gather'
  }else{
   b.shopping=null;b.gifts++;b.lastGift=g.who;b.giftDay=localDate(at);
   line='我把在海风杂货铺挑的'+label+'送给了'+name+'。';
   pocketLine('亲手送给'+name+' · '+label);recordDay(line,'share');keep('me',line);
   keep(g.who,'溟月用自己攒的零花钱，送了我一份'+label+'。');
   reply='是我喜欢的'+label+'！谢谢你还记得。';bond(g.who,4);mood(5);trustEvent('share',2)
  }
 }
 if(reply){
  hero.face=o.cx<hero.x?'left':'right';o.greetUntil=now+5200;o.nextWalk=now+6500;
  speak('me','给，路上一直小心拿着呢。',3000);speak(id,reply,4800,1600)
 }
 playPose(poseKey,2400);S.thought=line;show(line,4600);stopAt=letterRetry=now+(reply?7200:4300);
 save();return true
}
function letterAction(k,t){
 const b=refreshBoard();
 if(!k)return boardPanel();
 if(k==='purse')return pursePanel();
 if(k==='replies')return repliesPanel(t);
 if(k==='day')return dayTimeline(t);
 if(k==='stroll')return inviteStroll(t);
 if(k==='pair')return pairPanel(t);
 if(k==='next'){
  if(!sheet.hidden||!letterSafe())return;
  if(letterRoute||walking||auto)return letterRoute?.type==='gift'||!b.job?pursePanel():boardPanel();
  if(b.job)return sendLetter('job');
  if(b.shopping?.paid)return sendLetter('gift');
 }
 if(k==='take'){
  const [date,n]=t.split('_'),i=Number(n);
  if(b.day===date)takeLetter(i);return boardPanel()
 }
 if(k==='cancel'&&b.job&&+t===b.job.at){
  if(letterRoute?.type==='job')cancel();
  b.job=null;save();return boardPanel()
 }
 if(k==='start'&&b.job&&+t===b.job.at){
  b.job.auto=b.job.chosen=false;save();return sendLetter('job')
 }
 if(k==='delegate'&&b.job&&+t===b.job.at){
  if(!letterSafe()||sheet.dataset.open!=='board152')return show('等休息好再出发吧。');
  const reason=errandPause();
  if(reason){
   b.job.auto=true;b.job.chosen=false;
   if(!auto){cancel();setAuto(true)}
   closePanel();show('我记下了，'+reason,4600);save();return
  }
  if(sendLetter('job')){
   b.job.auto=true;b.job.chosen=false;const label=action;setAuto(true);action=label;letterRoute.automatic=true;save()
  }
  return
 }
 if(k==='volunteer'){
  b.volunteer=!b.volunteer;
  if(!b.volunteer&&b.job?.chosen){
   b.job.auto=b.job.chosen=false;
   if(letterRoute?.automatic&&letterRoute.type==='job'){cancel();setAuto(true)}
  }
  save();return boardPanel()
 }
 if(k==='free'){
  b.free=!b.free;
  if(!b.free&&letterRoute?.automatic&&letterRoute.type==='gift'){cancel();setAuto(true)}
  save();return pursePanel()
 }
 if(k==='pick'&&!b.shopping&&residentKeys.includes(t)){
  b.shopping={who:t,item:giftFor(t),paid:0};save();return pursePanel()
 }
 if(k==='reset'&&b.shopping&&!b.shopping.paid){
  if(letterRoute?.type==='gift')cancel();
  b.shopping=null;save();return pursePanel()
 }
 if(k==='gift'&&b.shopping)return sendLetter('gift')
}
