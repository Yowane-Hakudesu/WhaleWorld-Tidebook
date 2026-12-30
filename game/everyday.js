// Local daily simulation. All time windows are taken from the phone clock.
const momentSheet=art('moments');
const momentBoxes=[
 [82,0,247,315],[363,21,258,302],[665,4,245,318],[956,6,233,314],
 [69,325,253,284],[357,350,261,267],[655,327,254,290],[943,327,253,290],
 [61,618,258,316],[356,618,262,316],[649,618,261,316],[949,618,251,316],
 [73,935,255,319],[373,935,239,319],[633,935,281,319],[947,935,260,319]
];
function momentFrame(c,i,x,y,h,flip=false){
 if(!momentSheet.naturalWidth)return false;
 const [a,b,w,k]=momentBoxes[i],s=h/k;
 c.save();c.translate(x,y);c.scale(flip?-1:1,1);c.imageSmoothingEnabled=true;
 if(i<8)travelerFin(c,w*s,h,4+i%4,i,finRoots.moments[i]);
 c.drawImage(momentSheet,a,b,w,k,-s*w/2,-h,s*w,h);c.restore();return true
}
let nextEveryday=0,sideTalk=null,nextIdle=14000,stillPose=null,offering=null,nextPair=0,thoughtAt=0;
const residentKeys=Object.keys(neighborsBook);
const localDate=t=>new Date(t).toLocaleDateString('sv-SE');
const quarter=()=>Math.floor(clock()/900000);
function neighborStatus(id,t=clock(),planned=false){
 const hour=new Date(t).getHours(),i=residentKeys.indexOf(id);
 if(hour<(6+i%3)||hour>=22+i%2)return '睡觉';
 if([7+i%2,12+i%2,18+i%2].includes(hour))return '吃饭';
 if(!planned&&pierMods.circle?.sick?.(id,t))return '在家';
 if(!planned&&hour===20&&pierMods.skies?.lateWalk?.(id,t))return '散步';
 if(hour<12||hour>=14&&hour<17)return '工作';
 return hour>=20?'在家':'散步'
}
function routineLabel(id){
 const stars=pierMods.skies?.label?.(id);if(stars)return stars;
 const event=pierMods.circle?.label?.(id)||pierMods.shops?.label?.(id)||pierMods.shoals?.label?.(id);if(event)return event;
 const s=neighborStatus(id),p=neighborsBook[id];
 return s==='工作'?p[2]:s==='在家'?p[3]:s==='吃饭'?'吃点东西':s==='睡觉'?'准备休息':'出门走走'
}
function initDays(){
 const b=S.book??={date:localDate(clock()),events:[],pages:[],pins:[],lives:{},links:{},talks:[],turn:0,wins:0,plan:null};
 for(const [i,id] of residentKeys.entries()){
  b.lives[id]??={pay:24+3*i,food:75+i,energy:85-i,mood:72+i*2,stock:2+i%3,at:quarter(),visits:0}
 }
 nextEveryday=0;nextPair=now+34000;sideTalk=stillPose=offering=null;nextIdle=now+10500;thoughtAt=now+13500;
 rollDate();if(!b.plan)chooseWish()
}
function runLives(){
 for(const id of residentKeys){
  const l=S.book.lives[id],end=quarter();
  for(let stamp=Math.max(l.at+1,end-671);stamp<=end;stamp++){
   const t=stamp*900000,s=neighborStatus(id,t),first=stamp%4===0;
   if(s==='工作'&&first)l.pay=Math.min(99999,l.pay+6+residentKeys.indexOf(id)%4);
   if(s==='吃饭'&&first||l.food<19){
    if(l.stock<1&&l.pay>=4){l.pay-=4;l.stock+=2}
    if(l.stock>0){l.stock--;l.food=Math.min(100,l.food+42)}
   }
   l.energy=clamp(l.energy+(s==='睡觉'?4:s==='工作'?-2:s==='在家'?1:-1),0,100);
   l.food=clamp(l.food-(s==='睡觉'?0:1),0,100);
   l.mood=clamp(l.mood+(l.food<20||l.energy<12?-1:s==='在家'||s==='散步'?1:0),12,98)
  }
  l.at=Math.max(l.at,end)
 }
}
function rollDate(){
 const b=S.book;if(b.date===localDate(clock()))return;
 writePage();b.date=localDate(clock());b.events=[]
}
// press is a public summary for the paper, or false to keep this entry in the journal.
function recordDay(text,kind='life',press,evidence=''){
 if(!S.book||!text)return;rollDate();
 const b=S.book,note=short(text,100);
 const fact=entry('event','me',locationName()+' · '+text);
 if(/^(?:inn|move|song|replay)-[a-z0-9]{1,24}$/.test(evidence))fact.uid='y1-'+evidence+'-'+fact.uid;
 storeEntries([fact]);
 if(/^replay-[a-z0-9]{1,24}$/.test(evidence))return;
 if(b.events.at(-1)?.note===note&&!press?.key)return;
 observeDay(kind,note,press);b.events.push({note,kind,at:clock(),site:locationName()});b.events=b.events.slice(-32)
}
function writePage(){
 const b=S.book;if(!b?.events.length)return;
 if(b.pages[0]?.date===b.date&&b.pages[0].through===b.events.at(-1).at)return;
 const useful=[...new Map(b.events.map(e=>[e.note,e])).values()].slice(-5);
 const page={date:b.date,at:clock(),through:b.events.at(-1).at,lines:useful.map(e=>({site:e.site,at:e.at,note:e.note})),
  end:S.mood<30?'今天有点难熬，想好好睡一觉。':b.plan&&!b.plan.done?'还惦记着一件事。'+b.plan.line:'今天的事，想多记一阵子。'};
 page.prose=localReflection(page);
 storeEntries([entry('diary','me',page.date+'　'+page.prose)]);
 storeEntries([entry('note','me',S.thought||everydayThought())]);
 b.pages=[page,...b.pages.filter(p=>p.date!==page.date)].slice(0,30)
}
function bestMemory(id,q){
 const b=S.book;
 if(!b)return [];
 return b.pins.filter(p=>p.id===id).sort((a,b)=>Number(q.includes(b.note.slice(0,5)))-Number(q.includes(a.note.slice(0,5)))).slice(0,2).map(p=>pierMods.memories.cleanNote(id,p)).filter(Boolean)
}
function chooseWish(){
 const b=S.book,prior=b.plan?.kind;
 let kind=(!wind&&prior!=='wind')?'wind':S.energy<38&&prior!=='bath'?'bath':cash<36&&prior!=='work'?'work':['pie','friend','work','star','bath'][b.wins%5];
 if(kind===prior)kind=kind==='pie'?'friend':'pie';
 const id=residentKeys.filter(k=>!(S.cool[k]>clock())).sort((a,b)=>(S.lastSeen[a]||0)-(S.lastSeen[b]||0)||Math.hypot(places[a].x-hero.x,places[a].y-hero.y)-Math.hypot(places[b].x-hero.x,places[b].y-hero.y))[0]||'lulu';
 const line={wind:'想在窗边挂一串自己捡的贝壳。',pie:'我想亲手烤一次海莓派。',work:'我想去茶屋帮工，攒下这笔钱。',friend:'好久没找'+people[id][0]+'了，想听听她的近况。',star:'想去观星台看看远处的海。',bath:'有点累了，想去云雾温泉歇一会儿。'}[kind];
 b.plan={kind,id,line,at:clock(),next:clock()+75000,done:false,base:S.counts.bake||0}
}
function wishStep(){
 const p=S.book.plan;
 if(p.done)return '';
 switch(p.kind){
  case 'wind':return shells?'window':'sea';
  case 'pie':return !S.berry?'berry':!S.flour?'millwork':'bake';
  case 'work':return 'serve';
  case 'friend':return p.id;
  case 'star':return 'peak';
  case 'bath':return 'bath'
 }
}
function wishProgress(id){
 const b=S.book,p=b?.plan;if(!p||p.done)return;
 const result={wind:wind&&'窗边终于有了自己的风铃。',pie:(S.counts.bake||0)>p.base&&'海莓派出炉了，给自己留了一份。',work:id==='paid-serve'&&'在茶屋忙了一阵，挣到了自己的工钱。',friend:id===p.id&&'今天终于见到了'+people[p.id][0]+'。',star:id==='peak'&&'从观星台往下看，小镇好小。',bath:id==='bath'&&'终于泡到了热乎乎的温泉。'}[p.kind];
 if(!result)return;
 p.done=true;p.result=result;p.next=clock()+150000;b.wins++;trustEvent('wish',3);mood(3);recordDay(result,'wish');S.thought=result;
 if(!voicesOnMap.has('me'))speak('me',result);save()
}
function actWish(manual=false){
 const p=S.book.plan;
 if(!p||p.done||healthState()||stunned()||lift||flight||S.swim)return false;
 if(!manual&&(!auto||p.next>clock()||S.danger||dayScene||dayRoute||meeting||visit||waitingResult||outing||thinking||S.appointment||troubled()||fullness()<16||S.energy<20||sleepDue()||stopAt>now))return false;
 if(p.kind==='friend'&&S.cool[p.id]>clock()){chooseWish();return false}
 const id=wishStep();
 if(!manual&&daydream.mode!=='plans')return false;
 if(!manual&&S.ready[id]>clock())return false;
 p.next=clock()+48000;S.thought=p.line;
 go(id,!manual);if(!manual)speak('me',p.line);
 return walking
}
function everydayThought(){
 if(healthState()==='ghost')return S.echo?.heard?'想去灯塔点亮归航灯。':'想找一个能听见我的朋友。';
 if(healthState()==='hurt')return '伤口好疼，想先包扎一下。';
 if(healthState()==='faint')return '好饿……想吃一点东西。';
 const p=S.book.plan;
 return S.energy<18?'好困，想回小屋休息。':fullness()<18?'有点饿了，想找点东西吃。':troubled()?'想找个安静的地方坐坐。':p.done?p.result:p.line
}
function showThought(){
 const tag=$('penny');
 if(!tag||!tag.dataset.until)return;
 const z=magnification(),x=(ox+(.5+hero.x)*T*z)*sx,y=(oy+((hero.y+.84)*V-44)*z)*sy;
 tag.hidden=now>+tag.dataset.until||!sheet.hidden||!!condition||!!resting||!!lift||!!flight||!!dash||!!S.swim||!!stunned()||!!fear()||voicesOnMap.has('me')||x<23||x>cv.clientWidth-23||y<164||y>cv.clientHeight-96;
 if(!tag.hidden){tag.style.left=Math.round(x-20)+'px';tag.style.top=Math.round(y-39)+'px'}
}
function dailyMotion(x,y){
 if(walking||dash||stunned()||condition||fear()||resting||lift||flight||rescue)return false;
 if(offering&&now<offering.end){
  const t=now-offering.start,stage=t<450?0:t<960?1:t<1940?2:3;
  if(prefs.model!=='hd')return false;
  oval(x,y,10,2,'#1a394944');return momentFrame(ctx,12+stage,x,y,40,offering.right)
 }
 if(!stillPose||stillPose.end<now||poseEnd>now||prefs.model!=='hd')return false;
 const elapsed=now-stillPose.start;
 oval(x,y,10,2,'#1a394944');
 return momentFrame(ctx,stillPose.n===8&&elapsed>1450?9:stillPose.n,x,y,40)
}
function offerSnack(id){
 if(!localFriend(id)||healthState()||stunned()||!(cake||S.berry)||S.cool[id]>clock())return;
 const o=residentActor(id),l=S.book.lives[id];
 closePanel();cancel();follow();if(cake)cake--;else S.berry--;
 l.food=clamp(l.food+18,0,100);l.mood=clamp(l.mood+4,0,100);
 offering={id,start:now,end:now+3200,right:o.cx>hero.x};
 hero.face=offering.right?'right':'left';o.nextWalk=now+5100;
 playPose('wave',3200);trustEvent('share',2);bond(id,2);mood(2);
 conversation(id,'分你一半，尝尝看！','唔，好甜。谢谢你还惦记着我！');
 const note='我和'+people[id][0]+'分了一份点心。';recordDay(note,'share');keep(id,note);save()
}
function offerFX(){
 if(!offering||now>offering.end||walking||lift||condition)return;
 const {id,start,right}=offering,v=clamp((now-start-1670)/530,0,1),o=residentActor(id);
 if(v<=0||!o)return;
 const x=(hero.x+.5)*T+(right?14:-14),y=(hero.y+.84)*V-16;
 const tx=(o.cx+.5)*T+(right?-7:7),ty=(o.fy+.84)*V-17;
 if(v<1){const a=x+(tx-x)*v,b=y+(ty-y)*v-9*Math.sin(Math.PI*v);oval(a,b,5,3,brown);oval(a,b-1,4,2,ochre);p(a,b-3,2,2,cream)}
 else{const liftY=(now-start-2200)/70;patch(tx,ty-21-liftY,'#ff797e');patch(tx+7,ty-19-liftY,light)}
}
function residentActor(id){return isHost(id)?places['host'+id]:map===home?guest:places[id]}
function everydayTick(){
 if(now<nextEveryday)return;
 nextEveryday=now+300;const b=S.book;
 rollDate();if(quarter()>b.lives.momo.at)runLives();
 if(b.plan.done&&clock()>=b.plan.next)chooseWish();
 if(!b.plan.done&&b.plan.kind==='wind'&&wind)wishProgress('window');
 if(offering&&now>=offering.end)offering=null;
 if(sideTalk&&now>=sideTalk.end)sideTalk=null;
 if(personalTrip||livingPose()||!sheet.hidden||condition||S.swim||resting||stunned()||lift||flight||fear()||rescue||meeting||greeting?.until>now||dayScene)return;
 if(!walking&&!dash&&!guest){
  if(now>=nextIdle&&now>=poseEnd){
   const n=S.energy<30?8:[10,11,8,9][(b.idles||0)%4];b.idles=(b.idles||0)+1;
   stillPose={n,start:now,end:now+(n===8?2550:1700)};nextIdle=now+17000+Math.random()*15000
  }
  if(now>=thoughtAt&&!voicesOnMap.has('me')){
   $('penny').dataset.until=now+7600;thoughtAt=now+56000
  }
 }
 if(map===town&&now>=nextPair&&!sideTalk)startStreetTalk()
}
const townLines={
 momo:['这两片贝壳合在一起，正好。要一片吗？','等潮水退下去，我们再一起找吧。'],
 lulu:['我留了一朵小雏菊，要别在帽子上吗？','那我去拿野餐篮，路上慢慢讲。'],
 shio:['听，灯塔那边有鲸歌。','先停一停，听听风怎么说。'],
 rin:['我明早还要送信，能不能早一点？','说定了。这回别迟到了。'],
 yuki:['今天的海莓格外甜，要尝尝吗？','我下午收完海莓就来。'],
 nana:['茶刚沏好，陪我坐一会儿吧。','喝口热茶再走也来得及。'],
 bubble:['猜猜我今天数到了几条银色的小鱼？','我知道一处好地方，就在木桥旁边！'],
 sora:['我想再核对一次旧海图。你去过北边吗？','我得先看看风向，傍晚再出发。']
};
const linkKey=(a,b)=>[a,b].sort().join('/');
function relation(a,b){
 const k=linkKey(a,b);
 return S.book.links[k]??={value:({'lulu/yuki':36,'bubble/shio':-14,'rin/sora':-9,'momo/shio':22})[k]||0,count:0}
}
function linkName(r){return r.value<0?'有些隔阂':r.value>=45?'挚友':r.value>=20?'亲近':r.value>=5?'熟悉':'初识'}
function startStreetTalk(){
 nextPair=now+12000;if(stroll)return;
 if(!sheet.hidden||stunned()||meeting||helping||map!==town)return;
 const freeNow=o=>!pierBusy(o.id)&&!o.walk&&!o.topple&&!voicesOnMap.has(o.id)&&!todo.includes(o)&&!(o.greetUntil>now)&&!(o.surprised>now)&&!S.travel.list.some(v=>v.talking===o.id&&v.wait>clock());
 const available=streetResidents().filter(freeNow);if(available.length<2)return;
 const b=S.book;
 const pairs=[];
 for(const a of available)for(const d of available){
  const dist=Math.hypot(a.cx-d.cx,a.fy-d.fy);
  if(a===d||dist>14)continue;
  const near=Math.min(Math.hypot(a.cx-hero.x,a.fy-hero.y),Math.hypot(d.cx-hero.x,d.fy-hero.y));
  const last=relation(a.id,d.id).at||0;
  if(clock()-last<180000)continue;
  pairs.push({a,d,dist,score:near+dist*.5})
 }
 pairs.sort((a,b)=>a.score-b.score);
 if(pairs.length&&!walkers.some(o=>o.seek)){
  let {a,d,dist}=pairs[0];
  if(dist<=3.6)return streetTalk(a,d,true);
  if(Math.hypot(a.cx-hero.x,a.fy-hero.y)<Math.hypot(d.cx-hero.x,d.fy-hero.y))[a,d]=[d,a];
  a.seek={id:d.id,end:now+20000};a.nextWalk=0;d.nextWalk=now+19000;
  nextPair=now+23000;return
 }
 if(!walkers.some(o=>o.seek)){
  const a=available[b.turn%available.length],others=available.filter(o=>o!==a);
  const d=others[(b.turn*3+1)%others.length];streetTalk(a,d,false)
 }
}
function streetStep(o){
 if(!o.seek)return false;
 const d=places[o.seek.id];
 if(o.seek.end<=now||map!==town||todo.includes(o)||todo.includes(d)||helping||d.topple||dayScene||meeting||condition||stunned()||lift){
  delete o.seek;o.aidHome=true;return false
 }
 if(!sheet.hidden||d.walk)return true;
 const dist=Math.hypot(o.x-d.x,o.y-d.y);
 if(dist<3.6){
  delete o.seek;o.aidHome=true;
  if(!sideTalk)streetTalk(o,d,true);return true
 }
 const choices=around(town,o.x,o.y).filter(([x,y])=>!reserved.has(y*W+x)&&Math.hypot(x-hero.x,y-hero.y)>1.5&&Math.hypot(x-d.x,y-d.y)<dist&&talkTile(o,x,y)&&!path.some(([a,b])=>a===x&&b===y));
 const option=choices.sort(([x,y],[a,b])=>Math.hypot(x-d.x,y-d.y)-Math.hypot(a-d.x,b-d.y))[0];
 if(!option){delete o.seek;o.aidHome=true;return false}
 const [x,y]=option;[o.gx,o.gy]=talkTile(o,x,y);
 o.face=x>o.x?'right':x<o.x?'left':y<o.y?'back':'front';o.walk={x,y,t:0};cell(town,x,y).solid=true;
 return true
}
function streetTalk(first,other,live){
 const b=S.book,a=first.id,d=other.id,r=relation(a,d),A=b.lives[a],D=b.lives[d];
 const answers={momo:'好呀，我拿有小月牙的那片。',lulu:'好呀，帮我别在左边吧。',shio:'听到了！这一次唱得好长。',rin:'好，明早第一声钟响就见。',yuki:'想！我来帮你洗海莓。',nana:'好，我带两块饼干来。',bubble:'五条？还是上次那群小鱼吗？',sora:'去过，北边的浅滩露出来了。'};
 let hello=townLines[a][0],reply=answers[a],score=3;
 if(r.value<0&&r.count%2===0){hello='上次闹别扭的事，咱们再聊聊？';reply='好，不过这次让我说完吧。';score=6}
 else if(D.energy<22||D.mood<38){reply='今天太累了，改天再聊好吗？';score=-2}
 else if(live&&A.stock&&D.food<55){hello='你还没吃饭吧？分你一个餐包。';reply='来得正好，肚子一直在叫呢。';D.food=Math.min(100,D.food+20);A.stock--;score=6}
 else if(r.count%3===1){hello='上次说的事，后来怎么样了？';reply=townLines[d][0]}
 else if(r.count%3===2){hello='我想听听你最近在忙什么。';reply=neighborsBook[d][5]}
 ({hello,reply,score}=socialTurn(a,d,r,hello,reply,score));
 const item={a,d,hello,reply,live,at:clock()};r.last=reply;r.value=clamp(r.value+score,-50,100);r.at=item.at;r.count++;
 A.mood=clamp(A.mood+Math.sign(score),0,100);D.mood=clamp(D.mood+Math.sign(score),0,100);
 storeEntries([townEntry(item)]);b.talks.unshift(item);b.talks=b.talks.slice(0,24);b.turn++;
 if(live){
  sideTalk={...item,end:now+11500};
  first.nextWalk=other.nextWalk=now+12500;first.greetUntil=other.greetUntil=now+5000;
  speak(a,hello,6600);speak(d,reply,8200,2600)
 }
 if(live)pierMods.circle?.noteTalk?.(item);
 nextPair=now+100000;save()
}
function joinTalk(){
 const s=sideTalk;
 if(!s||s.end<=now||map!==town||condition||Math.hypot(hero.x-places[s.a].cx,hero.y-places[s.a].fy)>7)return show('等走到她们身边再加入吧。');
 closePanel();s.end=now;relation(s.a,s.d).value=Math.min(100,relation(s.a,s.d).value+1);
 bond(s.a,1);bond(s.d,1);mood(2);playPose('wave',2200);
 speak('me','我也来听听，可以吗？');speak(s.d,'当然呀，给你留个位置！',4800,1400);
 recordDay('跟'+people[s.a][0]+'、'+people[s.d][0]+'一起聊了一会儿。','chat');save()
}
function storiesFor(id){
 const b=S.book,m=b.talks.find(t=>t.a===id||t.d===id);
 const peer=m&&(id===m.a?m.d:m.a);
 return {街角来信:letterContext(id),最近街坊故事:peer?relation(id,peer).news:undefined,近况:routineLabel(id),爱好:neighborsBook[id][3],愿望:neighborsBook[id][5],...(peer?{最近往来:people[peer][0]+' · '+linkName(relation(id,peer))+'，'+(id===m.a?m.hello:m.reply)}:{})}
}
function openNotebook(tab='wish',id){
 const b=S.book,p=b.plan;
 const nav='<div class="row bookTabs">'+[['wish','心愿'],['town','街坊'],['talks','闲聊'],['pages','日记'],['pins','珍藏']].map(([k,v])=>btn('book/'+k,v,tab===k?'major':'option')).join('')+'</div>';
 const card=html=>'<article class="dayCard">'+html+'</article>';let html='';
 if(tab==='wish'){
  const status=healthState();
  html=livingLink()+card('<small>'+locationName()+'　·　溟月在想</small><h3>'+esc(everydayThought())+'</h3><p>'+(status?'等好起来，再接着完成心愿。':p.done?'心愿已完成':(p.kind==='pie'?'采海莓 → 磨面粉 → 烤派':p.kind==='wind'?'捡贝壳 → 回家挂风铃':p.line))+'</p>'+
   (status?btn('care',status==='ghost'?'去复活':'照顾溟月','major'):p.done?'':btn('book/go','一起去 · '+places[wishStep()].label,'major')))+
   '<small>已完成 '+b.wins+' 个心愿。开启「自己逛」后她会找空闲时间出门。「陪我发呆」只在附近行动。</small>'+
   '<h3>今天的小事</h3>'+btn('letters/day','时光轴')+btn('archive/event','全部足迹')+b.events.slice(-4).reverse().map(e=>'<p class="paper">'+when(e.at)+'　'+esc(e.note)+'</p>').join('');
 }
 if(tab==='town'){
  if(id&&neighborsBook[id]){
   const l=b.lives[id],n=neighborsBook[id];
   html=card('<b>'+people[id][0]+' · '+n[0]+'</b><p>'+n[5]+'</p><small>正在'+routineLabel(id)+'　·　喜欢'+n[3]+'<br>饱食 '+l.food+'　精力 '+l.energy+'　心情 '+l.mood+'<br>积蓄 '+l.pay+' 枚　·　餐包 '+l.stock+' 份　·　珍爱'+n[4]+'</small><div class="row">'+goBtn('room'+id,'拜访 · '+n[1])+btn('chat/'+id,'聊聊')+'</div>')+'<h3>她和邻居们</h3>'+
    residentKeys.filter(k=>k!==id).map(k=>{const r=relation(id,k);return '<p class="paper">'+people[k][0]+'　·　'+linkName(r)+'　·　往来 '+r.count+' 次</p>'}).join('')+btn('book/town','所有街坊')
  }else html=residentKeys.map(k=>'<div class="person"><canvas data-actor="'+k+'"></canvas><b>'+people[k][0]+' · '+neighborsBook[k][0]+'<small>'+routineLabel(k)+'</small></b>'+btn('book/town/'+k,'近况')+goBtn('room'+k,'串门')+'</div>').join('')
 }
 if(tab==='talks'){
  html=(sideTalk&&now<sideTalk.end?btn('book/join','加入身边的交谈','major'):'')+
  (b.talks.map(t=>card('<small>'+travelTime(t.at)+'　·　'+(t.live?'街头偶遇':'往来书信')+'</small><p>'+people[t.a][0]+'　'+esc(t.hello)+'</p><p>'+people[t.d][0]+'　'+esc(t.reply)+'</p>')).join('')||'<p class="paper">镇上还很安静。散会儿步，等朋友们碰面吧。</p>')
 }
 if(tab==='talks')html=btn('archive/town','所有街谈')+html;
 if(tab==='pages'){
  html='<div class="row">'+btn('book/write','写下今天','major')+btn('reflect/diary','AI 写日记')+btn('archive/diary','历次日记')+btn('archive/event','全部足迹')+btn('notes','小本子')+'</div><small>AI 写作会使用当天部分足迹和重点对话。</small>'+
  (b.pages.map((p,i)=>card('<b>'+p.date+(p.curated?' · 溟月的信笺':'')+'</b><p>'+esc(p.prose||localReflection(p))+'</p>'+btn('book/page/'+i,'珍藏这一页'))).join('')||'<p class="paper">等发生第一件小事，再来写日记吧。</p>')
 }
 if(tab==='pins'){
  html='<small>珍藏保留到你主动移除。对话时只取当前角色相关的片段。</small>'+
   (b.pins.map((m,i)=>card('<b>'+people[m.id][0]+' · '+travelTime(m.at)+'</b><p>'+esc(pierMods.memories.cleanNote(m.id,m))+'</p>'+btn('book/drop/'+i,'移除珍藏'))).join('')||'<p class="paper">可以在日记或 AI 记忆里挑一段珍藏。</p>')+btn('mind','最近记忆')
 }
 openPanel('潮汐手账',nav+html,'book')
}
function bookAction(k,t){
 const b=S.book;
 if(k==='go')return actWish(true);
 if(k==='join')return joinTalk();
 if(k==='write'){writePage();save();return openNotebook('pages')}
 if(k==='drop'){b.pins.splice(+t,1);save();return openNotebook('pins')}
 if(k==='page'||k==='pin'){
  const page=b.pages[+t],item=k==='pin'?S.memories[+t]:page?{id:'me',at:page.at,note:page.date+'　'+(page.prose||localReflection(page))}:null;
  if(item&&!b.pins.some(m=>m.at===item.at&&m.id===item.id)){
   if(b.pins.length>=50)return openPanel('珍藏已满','可以先移除一条，再添加新的珍藏。'+btn('book/pins','管理珍藏'));
   b.pins.unshift({...item});save()
  }
  return openNotebook('pins')
 }
 openNotebook(k,t)
}

function localReflection(page){
 const lines=page.lines;
 const favorite=lines.find(e=>/一起|朋友|安家|海花|约好|唱|聊/.test(e.note))||lines.at(-1);
 if(!favorite)return page.end;
 const place=favorite.site||'小镇';
 const focus=favorite.note.replace(/ ＋.*$/,'').replace(/[。！]$/,'');
 const ending=/安家|旅舍/.test(focus)?'想到今晚有人可以安心睡一觉，我也松了口气。':
  /聊|一起|朋友/.test(focus)?'明天遇见她，想问问后来怎么样了。':page.end;
 return '合上本子前，我又想起了'+place+'。'+focus+'。'+ending
}
let pendingPage=null;
function reflectNow(kind){
 if(!native?.hasAI())return dispatch('ai');
 if(pendingPage)return show('还在落笔，稍等一下。');
 rollDate();
 if(!S.book.events.length)recordDay('在'+locationName()+'停了一会儿，想把今天的心情记下来。');
 writePage();save();curateDiary(true,kind)
}
function curateDiary(manual=false,kind='diary'){
 const page=S.book.pages[0],u=usage();
 if(!page||page.date!==S.book.date){
  if(manual)show('今天还没有记下小事。');
  return
 }
 if(paused||document.hidden||pendingPage)return;
 if(!manual&&(!remote()||!auto||!sheet.hidden||thinking||clock()<u.after||u.calls>=60||S.book.sent===page.date))return;
 const n=++serial;
 pendingPage={n,page,kind,manual};
 if(!manual){S.book.sent=page.date;u.calls++;u.after=clock()+120000}
 const since=atMinute(clock(),0);
 // Give each part of the day a chance, even if the evening was very busy.
 const events=[];
 for(let hour=0;hour<24;hour+=3){
  const from=atMinute(since,hour*60),until=atMinute(since,(hour+3)*60);
  const segment=pierMods.memories.rows({kind:'event',byDate:true,since:from,until,limit:100},'me').reverse();
  if(segment.length)events.push(segment)
 }
 const moments=[];
 for(const segment of events){
  const count=Math.min(segment.length,Math.floor(16/events.length));
  for(let i=0;i<count;i++){
   const e=segment[Math.round(i*(segment.length-1)/Math.max(1,count-1))];
   moments.push(when(e.stamp)+' '+short(e.body,90))
  }
 }
 const important=pierMods.memories.rows({kind:'chat',actor:'me',byDate:true,star:true,since,until:atMinute(since,1440),limit:2},'me')
  .map(e=>short(pierMods.memories.talk(e)[0],125)).filter(Boolean);
 if(manual)show('溟月在写了…');
 save();
 try{
  native.ask('diary',JSON.stringify({serial:n,篇幅:kind==='note'?'只写一句心里话':'日记和心里话',心情:S.mood,体力:S.energy,惦记:everydayThought(),今天叮嘱:important,事件:moments}));
  setTimeout(()=>finishDiary(n,''),55000)
 }catch{finishDiary(n,'')}
}
function finishDiary(n,text,tokens=0){
 if(pendingPage?.n!==n)return;
 const {page,manual,kind}=pendingPage;
 pendingPage=null;
 usage()[manual?'manual':'tokens']+=tokens;
 if(!manual&&!prefs.remoteAuto)return;
 const current=S.book.pages.find(p=>p.date===page.date&&p.through===page.through);
 let result={};
 try{result=JSON.parse(text.replace(/^```(?:json)?|```$/gi,''))||{}}catch{
  if(text&&!/^\s*[{`]/.test(text))result[kind]=text
 }
 const prose=short(result.diary,380),note=short(result.note,110);
 if(note)storeEntries([entry('note','me',note)]);
 if(kind==='diary'&&prose){
  if(current){current.prose=prose;current.curated=true}
  storeEntries([entry('diary','me',page.date+'　'+prose)])
 }else if(current&&Array.isArray(result.events)&&Number.isInteger(result.end)){
  const indices=[...new Set(result.events)].filter(i=>Number.isInteger(i)&&current.lines[i]).slice(0,4);
  if(indices.length){current.lines=indices.map(i=>current.lines[i]);current.prose=localReflection(current);current.curated=true}
 }else if(!note&&manual)show('没有收到完整文字，原来的内容还在。');
 save();
 if(sheet.dataset.open==='book'&&sheet.querySelector('[data-ui="book/write"]'))openNotebook('pages');
 if(sheet.dataset.open==='notes')journal()
}
