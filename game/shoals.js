// The coast is observed from ordinary walkable cells. Neither the animals
// nor storm debris replace a terrain cell or enter the collision lists.
(()=>{
'use strict';
const animals=[
 {id:'fish',name:'银蓝鱼群',coast:0,watch:[16,30],spot:[16.1,33.4],size:29,time:'06–18 时',color:'#78e3eb',
  clue:'留意它们转向时的队形。',line:'三条银蓝小鱼一起转弯',story:'一小束银光散开又合拢，像潮水在写逗号。'},
 {id:'turtle',name:'青背海龟',coast:1,watch:[64,35],spot:[62.7,37.5],size:30,time:'08–16 时',color:'#79cf98',
  clue:'看看它用哪里向前划水。',line:'绿色前鳍一上一下划水',story:'海龟不慌不忙地往前游，背上的小岛也跟着动。'},
 {id:'jelly',name:'月铃水母',coast:2,watch:[24,78],spot:[26,81.5],size:29,time:'18–次日 06 时，或鲸歌极夜',color:'#d7a5ff',
  clue:'留意伞盖的边缘。',line:'淡紫色的伞盖一张一合',story:'小伞下垂着几缕亮线，连浪声都轻了。'},
 {id:'dolphin',name:'白浪海豚',coast:4,watch:[20,86],spot:[18.6,83.4],size:39,time:'05–09 时、16–20 时',color:'#76c5f3',
  clue:'它快要离开水面了，注意身体的弧线。',line:'细长的吻先跃出水面',story:'海豚画完一道弧线，水面又接住了它。'},
 {id:'crab',name:'潮纹小蟹',coast:3,watch:[55,73],spot:[53.5,73.05],size:21,time:'06–22 时的退潮期间',color:'#ffac84',
  clue:'看沙地上的脚印朝哪边走。',line:'横着挪步，举起一双橙色钳子',story:'沙子上有两排小脚印，向左一拐就不见了。'},
 {id:'whale',name:'远处的跃鲸',coast:5,watch:[72,123],spot:[72.1,127.3],size:54,time:'20–次日 05 时，或海上奇景',color:'#77afde',
  clue:'等它跃起，再看看落水时露出的尾鳍。',line:'宽大的双叶鲸尾拍起白浪',story:'远处的脊背像一座小岛。尾鳍落下时，天边也白了一瞬。'}
];
const terms=[/鱼群|群鱼|小鱼/,/海龟/,/水母/,/海豚/,/螃蟹|小蟹|海蟹|沙蟹/,/跃鲸|巨鲸|鲸鱼|鲸尾/];
const dives={reef:'珊瑚园',wreck:'沉船',grotto:'潜流洞',jellies:'水母海'};
const signs=[[18,30],[57,32],[36,70],[85,74],[10,117],[83,117]];
const organizers=['momo','sora','shio','bubble'];
const atlas=art('shoalart');
const D=()=>S.shoals;
const of=k=>animals.findIndex(a=>a.id===k);
const type=i=>Number.isInteger(i)&&animals[i];
const coast=i=>beaches[i][0];
const whenAt=t=>localDate(t)+' '+when(t);
const valid=t=>Number.isSafeInteger(t)&&t>0&&t<=8640000000000000;
const uid=k=>typeof k==='string'&&k.length>0&&k.length<=240;
const foreground=()=>!paused&&!document.hidden&&!window.pcBackground;
const present=()=>foreground()&&map===town&&pierReady()&&!S.echo&&!walking&&!dash&&!aiming&&!resting&&!auto;
const slot=()=>Math.floor(clock()/600000);
const near=(x,y,r)=>map===town&&Math.hypot(hero.x-x,hero.y-y)<=r;
const watchHere=i=>present()&&near(...animals[i].watch,1.65);
const natural=t=>skies[naturalSky(t)][0];
const calm=()=>!stormSky(seaWeather())&&!stormSky(natural(clock()));
const visible=()=>!sheet.hidden&&sheet.dataset.open==='shoals';
const record=key=>uid(key)?bayFacts({uid:key,limit:1})[0]:null;
const helperName=k=>people[k]?.[0]||'街坊';
let job=null,exam=null,team=null,next=0,lastSky='',nextRepaint=0,view='',selection=-1,session=0;
function active(i,t=clock(),weather=seaWeather()){
 if(!type(i)||stormSky(weather))return false;
 const h=new Date(t).getHours();
 switch(i){
  case 0:return h>=6&&h<18;
  case 1:return h>=8&&h<16;
  case 2:return h>=18||h<6||weather==='鲸歌极夜';
  case 3:return h>=5&&h<9||h>=16&&h<20;
  case 4:return h>=6&&h<22&&ebb();
  case 5:return h>=20||h<5||weather==='鲸歌极夜'||weather==='赤雾蜃潮'
 }
}
function init(){
 const old=D()||{},s=S.shoals={album:[],diveKeys:[],storm:null,lastStorm:0,repaired:[],archive:[]};
 for(let i=0;i<animals.length;i++){
  const v=old.album?.[i]||{};
  const a={days:Number.isSafeInteger(v.days)&&v.days>=0?v.days:0,first:0,last:0,shore:0,dive:0,notes:[]};
  for(const k of ['first','last','shore','dive'])if(valid(v[k]))a[k]=v[k];
  if(Array.isArray(v.notes))for(const n of v.notes.slice(0,4)){
   if(!n||!valid(n.at)||!uid(n.uid)||a.notes.some(x=>x.uid===n.uid))continue;
   if(n.site!=='shore'&&!Object.prototype.hasOwnProperty.call(dives,n.site))continue;
   a.notes.push({uid:n.uid,at:n.at,site:n.site,trial:n.trial===true})
  }
  s.album.push(a)
 }
 if(Array.isArray(old.diveKeys))s.diveKeys=old.diveKeys.filter(uid).slice(0,24);
 s.lastStorm=valid(old.lastStorm)?old.lastStorm:0;
 s.repaired=signs.map((_,i)=>valid(old.repaired?.[i])?old.repaired[i]:0);
 if(Array.isArray(old.archive))s.archive=old.archive.filter(uid).slice(0,10);
 const r=old.storm;
 if(r&&valid(r.at)&&Number.isInteger(r.beach)&&signs[r.beach]&&stormSky(r.sky)&&uid(r.uid)){
  const q=s.storm={at:r.at,beach:r.beach,sky:r.sky,uid:r.uid,phase:0,worker:'',people:[]};
  if(uid(r.post)&&organizers.includes(r.worker)){q.post=r.post;q.worker=r.worker;q.phase=1}
  if(q.phase&&valid(r.accepted)){q.accepted=r.accepted;q.phase=2}
  if(q.phase===2&&uid(r.clean)){q.clean=r.clean;q.phase=3}
  if(q.phase===3&&uid(r.finish)){q.finish=r.finish;q.phase=4}
  if(Array.isArray(r.people))q.people=[...new Set(r.people.filter(k=>organizers.includes(k)))];
  s.lastStorm=Math.max(s.lastStorm,r.at)
 }
 job=exam=team=null;next=nextRepaint=0;lastSky=view='';selection=-1;session=0
}
function index(i,site,key,at,trial=false){
 const a=D().album[i],kind=site==='shore'?'shore':'dive',day=workDay(at);
 if(!uid(key)||a[kind]&&workDay(a[kind])>=day||a.last>at||a.notes.some(r=>r.uid===key))return false;
 if(!a.first)a.first=at;
 if(!a.last||workDay(a.last)<day)a.days++;
 a.last=a[kind]=at;a.notes.unshift({site,uid:key,at,trial});a.notes.length=Math.min(4,a.notes.length);
 return true
}
// The diver owns the original event and saves the two updates together.
// A private sighting stays private. Never post a public duplicate or reward.
function dive(kind,site,key){
 const i=of(kind),d=D();
 if(!d||i<0||!foreground()||!Object.prototype.hasOwnProperty.call(dives,site)||!uid(key)||d.diveKeys.includes(key))return false;
 const e=record(key),t=clock();
 if(e?.kind!=='dive'||e.uid!==key||e.place!==site||!e.actors.includes('hero')||!valid(e.stamp)||
    t<e.stamp||t-e.stamp>6000||!terms[i].test(e.title+' '+e.body))return false;
 if(!index(i,site,key,e.stamp))return false;
 d.diveKeys.unshift(key);d.diveKeys.length=Math.min(24,d.diveKeys.length);return true
}
function recorded(i){
 const a=D().album[i];
 return !!a.shore&&workDay(a.shore)>=workDay(clock())
}
function sighting(i){
 const a=animals[i],t=clock(),s=D().album[i],weather=seaWeather(),trial=skyTrial>=0;
 if(!watchHere(i)||!active(i)||recorded(i)||s.last>t)return false;
 const note='溟月在'+coast(a.coast)+'看见'+a.name+'。'+a.line+'。'+a.story+(trial?' 当时正在体验'+weather+'。':'');
 const key=bayEvent({kind:'wild',title:coast(a.coast)+' · '+a.name,body:note,place:'town',
  actors:['hero'],scope:trial?'private':'public',key:'watch-'+a.id+'-'+localDate(t)});
 if(!index(i,'shore',key,t,trial))return false;
 recordDay(note,'coast');S.thought=a.story;playPose('wave',1700);save();return true
}

// An observed natural storm leaves one real job. Forecasts and temporary
// weather previews cannot create debris, duplicate pay or erase a repair.
const task=()=>D()?.storm;
const workSite=r=>signs[r.beach];
const joined=r=>r?.phase===2||r?.phase===3;
function news(r,stage,title,body,actors,source=''){
 return bayEvent({kind:'storm',place:'town',scope:'public',actors,title,body,source,
  key:'shore-'+localDate(r.at)+'-'+stage})
}
function eligible(id){
 const o=places[id];
 return !!o&&organizers.includes(id)&&!goingHome(o)&&actorPresent(o)&&!o.indoors&&!o.commute&&!o.seek&&!o.topple&&
  !pierMods.circle?.sick?.(id)&&!pierMods.shops?.duty?.(id)&&!pierBusy(id,'shoals')&&!(S.cool[id]>clock())&&
  rescue?.o!==o&&meeting?.id!==id&&!(o.surprised>now)&&!(o.greetUntil>now)&&letterRoute?.target!==id&&
  !todo.includes(o)&&guest?.id!==id&&!(sheet.dataset.open==='chat'&&talkId===id)
}
function organizer(r){
 if(eligible(r.worker))return r.worker;
 for(let j=0;j<organizers.length;j++){
  const id=organizers[(j+r.beach)%organizers.length];
  if(eligible(id))return id
 }
 return ''
}
function checkWeather(t){
 if(!foreground()||S.echo)return;
 const s=D(),r=task(),d=workDay(t),sky=seaWeather();
 if(!r||r.phase===4){
  if(skyTrial>=0||!stormSky(sky)||natural(t)!==sky||s.lastStorm&&workDay(s.lastStorm)>=d||
    s.repaired.some(at=>at&&workDay(at)>=d))return;
  const beach=d%signs.length,site=coast(beach),event={at:t,sky,beach,phase:0,worker:'',people:[]};
  const key=news(event,'storm',site+' · '+sky,sky+'掀翻了'+site+'岸边的木箱，指路牌也折断了。街坊准备等到第二天天气安全再去。',[]);
  if(!key)return;
  event.uid=key;s.storm=event;s.lastStorm=t;save();return
 }
 if(r.phase||d<=workDay(r.at)||!calm())return;
 const host=organizer(r);if(!host)return;
 const site=coast(r.beach);
 const key=news(r,'post',site+' · 一起收拾海岸',helperName(host)+'在广场贴了一张纸条，想找人一起清理木箱、扶好'+site+'的路牌。',[host],r.uid);
 if(!key)return;
 Object.assign(r,{phase:1,worker:host,post:key});save()
}
function busy(id){
 return !!team&&team.id===id&&team.until>now&&team.uid===task()?.uid&&joined(task())
}
function label(id){return busy(id)?'去海边修路牌':''}
function step(o){
 if(!busy(o.id)||!foreground()||!eligible(o.id)||!calm())return false;
 const [x,y]=workSite(task());
 const status=pierStepTo(o,x-1,y+1,1.1);
 if(status==='here'){o.face='right';o.watchSeaUntil=now+900}
 if(status==='blocked'&&team){team.blocked??=now;if(now-team.blocked>12000)team=null}
 else if(team)delete team.blocked;
 return status!=='blocked'
}
function here(r){
 const [x,y]=workSite(r);
 return present()&&near(x+1,y,1.65)&&near(x,y,2.9)
}
function together(r){
 if(!joined(r)||!here(r)||!calm()||!busy(r.worker)||!eligible(r.worker)||clock()<r.accepted)return false;
 const o=places[r.worker],[x,y]=workSite(r);
 return !o.walk&&Math.hypot(o.x-x+1,o.y-y-1)<=1.1&&near(o.x,o.y,4.55)
}
function siteTarget(x,y){
 for(const [a,b] of [[0,0],[0,1],[-1,0],[1,0],[0,-1],[-1,-1],[-1,1],[1,-1],[1,1]]){
  if(free(town,x+a,y+b))return {map:'town',gx:x+a,gy:y+b}
 }
}
function repairTile(x,y){
 for(const [a,b] of [[2,1],[2,0],[2,-1],[1,1],[0,1],[1,-1]]){
  if(free(town,x+a,y+b))return {map:'town',gx:x+a,gy:y+b}
 }
}
function accept(r){
 if(!r||r!==task()||r.phase<1||r.phase>=4||!foreground()||!pierReady())return board('先安顿好溟月，再来参加。');
 if(!calm()||workDay(clock())<=workDay(r.at)||clock()<r.accepted)return board('等天气平稳、日期对得上时再来。');
 const id=organizer(r);if(!id)return board('今天的帮手还没空，晚一点再来。');
 const [x,y]=workSite(r),tile=repairTile(x,y);
 if(!tile)return board('木牌前有人经过，稍后再去。');
 r.worker=id;if(!r.accepted)r.accepted=clock();r.phase=Math.max(2,r.phase);
 team={id,uid:r.uid,until:now+240000,started:now};save();
 if(here(r))return board(helperName(id)+'也会走过来。等她站稳，再一起开工。');
 pierGuide('shoals',tile,{kind:'repair',uid:r.uid},'和'+helperName(id)+'去'+coast(r.beach))
}
function finishRepair(r,phase){
 if(r!==task()||r.phase!==phase||!together(r))return board('等两个人都回到路牌前，再接着做。');
 const site=coast(r.beach),actor=r.worker,name=helperName(actor),p=[...new Set([...r.people,actor])];
 const clean=phase===2,title=site+(clean?' · 收好漂流木':' · 路牌修好了');
 const line=clean?name+'和溟月在'+site+'清走了破木箱，挑出一捆能修牌子的木板。':
  '溟月和'+p.map(helperName).join('、')+'一起收拾了'+site+'。木箱拆出的木板补上了断掉的路牌。';
 const key=news(r,clean?'clean':'finish',title,line,['hero',...p],clean?r.post:r.clean);
 if(!key)return board('没能收好本次记录，材料和进度保持原样。');
 r.people=p;
 if(clean){
  r.clean=key;r.phase=3;speak(actor,'这几块够结实，正好给路牌补一角。',4100);
  recordDay(line,'help');show('回收木板已经捆好。',2200);save();return board('清理完成。木板已捆好，留在牌边，修牌时才用。')
 }
 const s=D();r.phase=4;r.finish=key;s.repaired[r.beach]=clock();
 s.archive.unshift(key);s.archive.length=Math.min(10,s.archive.length);team=null;
 for(const id of p)bond(id,1);
 mood(3);recordDay(line,'help');S.thought='路牌竖起来了。下一位来海边的人就不会走错路啦。';
 speak(actor,'看，指向海湾的箭头又回来了！',4600);
 playPose('wave',2100);show(site+'的路牌修好了。',2700);save();board('路牌修好了，木板已经用完。可以在岸边看到新的木牌。')
}
function stopWork(message=''){
 if(job&&['work','gather','listen'].includes(pose))poseEnd=0;
 job=null;if(message)show(message,3200)
}
function start(kind,i){
 if(job||!foreground())return;
 if(kind==='look'){
  if(!watchHere(i)||!active(i)||recorded(i))return creature(i,'需要在合适的时段到岸边观察。');
  exam=null
 }else if(!together(task())||task().phase!==i)return board('等帮手停稳，再一起做。');
 const length=kind==='look'?[3,3.6,4,4.8,3.4,5.2][i]:i===2?3.4:4.2;
 job={kind,i,length,elapsed:0,next:0,at:clock(),day:workDay(clock()),uid:task()?.uid};
 closePanel();follow();
 const [x,y]=kind==='look'?animals[i].spot:workSite(task()),dx=x-hero.x,dy=y-hero.y;
 hero.face=Math.abs(dx)>.68*Math.abs(dy)?dx<0?'left':'right':dy>0?'front':'back';
 playPose(kind==='look'?'listen':i===2?'gather':'work',length*1000+350)
}
function processWork(dt,t){
 const j=job;if(!j)return;
 const see=j.kind==='look',r=task();
 if(!sheet.hidden||!foreground()||t<j.at||t-j.at>1750||j.day!==workDay(t)||dt>.6||
    (see?!watchHere(j.i)||!active(j.i)||recorded(j.i):j.uid!==r?.uid||j.i!==r?.phase||!together(r))){
  return stopWork(see?'观察已暂停。到岸边停稳后可以重新开始。':'这一步先停下。完成过的清理和木板会保留。')
 }
 j.at=t;j.elapsed+=Math.max(0,Math.min(.25,dt));
 if(j.elapsed>=j.length){
  stopWork();
  if(!see)return finishRepair(r,j.i);
  exam={i:j.i,until:now+90000,at:t,day:j.day,key:++session};
  return question()
 }
 if(now>=j.next){
  j.next=now+420;
  const text=see?'观察'+animals[j.i].name:j.i===2?'和'+helperName(r.worker)+'清理木箱':'一起固定路牌';
  show(text+' · '+Math.ceil(j.length-j.elapsed)+' 秒',680)
 }
}
function validExam(){
 return exam&&now<exam.until&&clock()>=exam.at&&clock()-exam.at<=90000&&workDay(clock())===exam.day&&watchHere(exam.i)&&active(exam.i)&&!recorded(exam.i)
}
function answer(key,i){
 if(!exam||exam.key!==key||!validExam()){exam=null;return book('刚才的观察已经结束。再去海边看一次吧。')}
 if(i!==exam.i)return question('还差一点。再想想刚刚看到的动作。');
 const j=exam.i;
 if(!sighting(j))return question('这次没能留下记录，稍等一下再确认。');
 exam=null;creature(j,'已写进图鉴。'+animals[j].story)
}
function tick(dt){
 if(!D())return;
 const t=clock();
 if(job)processWork(dt,t);
 if(now<next)return;
 next=now+650;
 if(!foreground()){team=null;exam=null;return}
 checkWeather(t);
 const r=task();
 if(team&&(!busy(team.id)||!eligible(team.id)||!calm()||!pierReady()||
   now-team.started>1200&&!visible()&&!job&&!here(r)&&!todo.some(o=>o.page==='shoals'&&o.data?.kind==='repair'))){
  team=null
 }
 if(!visible()||now<nextRepaint)return;
 nextRepaint=now+850;
 const change=[seaWeather(),skyTrial,slot(),r?.phase,!!team,r&&together(r),r&&organizer(r)].join('/');
 if(change===lastSky)return;
 lastSky=change;
 if(view==='repair')board('',true);
 if(view==='book')book('',true);
 if(view==='species')creature(selection,'',true)
}

// The second whale starts with a narrow splash extending left of its
// nominal cell. Use the same measured frame bounds on canvas and in UI.
function crop(i){
 const row=Math.floor(i/4),col=i%4;
 const xs=row===2?[0,313,620,923,1254]:[0,313,624,940,1254],ys=[0,313,626,944,1254];
 return [xs[col],ys[row],xs[col+1]-xs[col],ys[row+1]-ys[row]]
}
function icon(i){
 const [x,y,w,h]=crop(i);
 return '<span class="shoalIcon" aria-hidden="true" style="background-size:'+125400/w+'% '+125400/h+'%;background-position:'+
  (100*x/(1254-w))+'% '+(100*y/(1254-h))+'%"></span>'
}
function paint(c,i,x,y,size,flip=false){
 if(!atlas.naturalWidth||!atlas.naturalHeight)return;
 const [l,t,w,h]=crop(i),sx=atlas.naturalWidth/1254,sy=atlas.naturalHeight/1254;
 c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);
 c.imageSmoothingEnabled=true;c.drawImage(atlas,l*sx,t*sy,w*sx,h*sy,-size/2,-size/2,size,size);c.restore()
}
function poseAt(i){
 const a=animals[i],still=reducedSky.matches;
 const p=still ? .28 :(now/[6300,8400,6700,4800,5800,5200][i]+i*.111)%1;
 const leap=i===3||i===5,t=2*Math.PI*p;
 let x=a.spot[0],y=a.spot[1],frame=0,flip=false,rise=0,sink=0;
 if(leap){
  // Follow a ballistic arc on the visible half of the cycle. Below the
  // waterline only a short wake remains, then a fresh breach begins.
  const q=clamp((p-.055)/.78,0,1);
  x+=(2*q-1)*(i===5?1.32:1.03);
  const height=4*q*(1-q);
  frame=q>.54?1:0;rise=height*(i===5?16:13);
  sink=Math.max(0,1-height*2.7)*a.size*.92;
  if(p>.85||p<.04)sink=a.size
 }else{
  const amplitude=[1.1,.95,.6,0,1][i];
  x+=amplitude*Math.sin(t);y+=Math.cos(t*2)*(i===2?.27:i===4?.04:.09);
  frame=still?0:+(Math.cos(t*(i===0?6:3))>0);
  flip=(i===0||i===1)&&Math.cos(t)<0
 }
 const cx=(x+.5)*T,base=(y+.5)*V;
 return {i,cx,cy:base-rise+sink*.65,base,size:a.size,flip,frame:2*i+frame,leap,water:i!==4,depth:sink,p}
}
function drawAnimal(c,m){
 const {i,cx,cy,base,size,flip,leap,p}=m;
 c.save();
 if(m.water){
  c.strokeStyle='#c6fff1bd';c.lineWidth=1;
  for(let k=0;k<2;k++){
   const r=(p*3+k*.5)%1;
   c.globalAlpha=.7*(1-r);c.beginPath();c.ellipse(cx,base+size*.22,size*(.27+r*.48),1+r*3,0,.05,Math.PI-.05);c.stroke()
  }
  c.globalAlpha=1
 }
 c.fillStyle=m.water?'#124e8066':'#6d4a2b44';c.beginPath();
 c.ellipse(cx,base+size*.26,size*.32,size*.075,0,0,Math.PI*2);c.fill();
 c.save();
 if(leap){c.beginPath();c.rect(cx-size,base-size*1.5,size*2,size*1.8);c.clip()}
 if(i===2){c.shadowColor='#bfc7ff';c.shadowBlur=5}
 paint(c,m.frame,cx,cy,size,flip);c.restore();
 if(leap&&m.depth>2&&m.depth<size*.9){
  c.fillStyle='#e7fffe';for(let j=0;j<4;j++){
   const n=j%2?1:-1;c.fillRect(Math.round(cx+n*(4+j*3)),Math.round(base+size*.28-7*Math.sin(p*8+j)),2,2)
  }
 }
 if(job?.kind==='look'&&job.i===i){
  c.beginPath();c.arc(cx,base,size*.56,-Math.PI/2,Math.PI*2*job.elapsed/job.length-Math.PI/2);
  c.strokeStyle='#fff2a4';c.lineWidth=1.6;c.stroke()
 }
 c.restore()
}
function draw(c){
 if(map!==town||!D())return;
 const t=clock(),sky=seaWeather();
 for(let i=0;i<animals.length;i++)if(active(i,t,sky))drawAnimal(c,poseAt(i));
 const r=task();
 signs.forEach(([x,y],i)=>{
  const broken=r?.beach===i&&r.phase<4;
  if(!broken&&!D().repaired[i])return;
  const cx=(x+(broken ? .8:1.28))*T,b=(y+.98)*V;
  paint(c,broken?12:13,cx,b-11,23);
  if(!broken)return;
  paint(c,r.phase===3?15:14,cx+T*.86,b-9,20);
  if(r.phase>=1){
   const h=Math.round(b-28+(reducedSky.matches?0:Math.sin(now/420)));
   c.fillStyle='#654022';c.fillRect(cx-2,h-4,5,8);c.fillStyle='#ffdb62';c.fillRect(cx-1,h-3,3,4);c.fillRect(cx-1,h+2,3,1)
  }
 })
}
function touch(x,y){
 if(map!==town||!D()||!pierReady()||S.echo||aiming||dash||resting)return false;
 const r=task();
 for(let i=0;i<signs.length;i++){
  const [a,b]=signs[i],live=r?.beach===i&&r.phase<4;
  if(!live&&!D().repaired[i])continue;
  if(Math.abs(y-b-.3)<.78&&Math.abs(x-a-(live?1.2:1.28))<(live?1:.6)){
   if(live)board();else archive();return true
  }
 }
 for(let i=0;i<animals.length;i++){
  if(!active(i))continue;
  const m=poseAt(i);
  if(Math.abs(x*T-m.cx)<=m.size*.56&&Math.abs(y*V-Math.min(m.cy,m.base+m.size*.15))<=m.size*.56){
   creature(i);return true
  }
 }
 return false
}
function approach(i){
 if(!active(i))return creature(i,'它已经游开了。下一个时段再来吧。');
 const tile=siteTarget(...animals[i].watch);
 if(!tile)return creature(i,'岸边有人经过，等一下再来。');
 pierGuide('shoals',tile,{kind:'watch',i},'去'+coast(animals[i].coast)+'看'+animals[i].name)
}
function arrive(stop){
 if(!pierHere(stop,.5)||!present())return;
 if(stop.data?.kind==='repair'&&task()?.uid===stop.data.uid)return board(task().phase===4?'新木牌在眼前。':'到了受损的路牌旁。等帮手靠近，再一起动手。');
 const i=stop.data?.i;
 if(type(i))creature(i,active(i)?'到了岸边。先停下来观察它的动作吧。':'到岸时，它已经离开这一带。')
}

const button=(path,name,major=false)=>btn('shoals/'+path,esc(name),major?'major':'option');
const row=(...list)=>'<div class="shActions">'+list.filter(Boolean).join('')+'</div>';
const small=s=>'<small>'+esc(s)+'</small>';
const words=s=>'<p>'+esc(s)+'</p>';
function band(i,title,line){
 return '<div class="shBand">'+icon(i)+'<div><b>'+esc(title)+'</b>'+small(line)+'</div></div>'
}
function panel(mode,title,html,msg='',soft=false){
 const tab=mode==='repair'||mode==='history'?'repair':'book';
 const nav=row(button('book','海洋图鉴',tab==='book'),button('repair','风暴善后',tab==='repair'),btn('dive','潜水'),btn('sky','天气手账'));
 const content='<section class="shoalBook">'+nav+(msg?'<p class="shMessage" role="status">'+esc(msg)+'</p>':'')+
  html+row(btn('isle/wild','自然图鉴'),btn('pier','小镇手账'))+'</section>';
 const scroll=soft&&visible()&&view===mode?sheet.scrollTop:0;
 const activeButton=soft?document.activeElement?.dataset?.ui:'';
 view=mode;if(!soft)nextRepaint=now+1600;
 openPanel(title,content,'shoals');sheet.scrollTop=scroll;
 if(activeButton)Array.from(sheet.querySelectorAll('button')).find(a=>a.dataset.ui===activeButton)?.focus({preventScroll:true})
}
function book(msg='',soft=false){
 const w=seaWeather(),t=clock(),n=D().album.filter(a=>a.days).length,h=skyTrial>=0?' · 天气体验':'';
 const list=animals.map((a,i)=>{
  const item=D().album[i],here=active(i,t,w),done=recorded(i);
  return '<button class="shCard'+(here?' shActive':'')+'" data-ui="shoals/view/'+i+'">'+
   '<span class="shTag">'+(here?'正在出没':'等候时段')+'</span>'+icon(i*2)+'<b>'+a.name+'</b>'+
   small(coast(a.coast)+' · '+(done?'今日已看':item.days?'见过 '+item.days+' 天':'未记录'))+'</button>'
 }).join('');
 const line=stormSky(w)?'海上有风暴。留在安全的地方，等海面平静再出发。':when(t)+' · '+w+h+' · '+(ebb()?'退潮':'涨潮')+'。到岸边观察，认出它的动作。';
 panel('book','海洋图鉴',band(0,'海边见闻 · '+n+' / 6',line)+'<div class="shGrid">'+list+'</div>'+
  small('每种生物一天可各留一次岸上和潜水记录。当天只算见过一天。天气体验下的岸上观察仅留给自己。'),msg,soft)
}
function original(key){
 const e=record(key);if(!e||key!==e.uid)return;
 const api=pierMods.memories;
 if(api?.knows&&!api.knows('hero',e))return;
 if(!api?.read)return e;
 const row=records({uid:key,active:true,limit:1})[0],read=row&&api.read('hero',row);
 if(!read||read.hidden)return;
 return bayDecode(read)||(read.corrected&&typeof read.body==='string'?{...e,body:read.body}:null)
}
function proof(n){
 const f=original(n.uid);
 if(!f)return small('这次的原始记录暂时读不到。');
 const source=n.site==='shore'?n.trial?'岸上 · 天气体验':'岸上观察':'潜水 · '+dives[n.site];
 return '<details class="shEntry"><summary>'+esc(source)+'　'+stampText(n.at)+'</summary>'+
  words(f.body)+small((f.scope==='public'?'公开见闻':'私人记录')+' · '+f.uid)+'</details>'
}
const stampText=t=>localDate(t).slice(5)+' '+when(t);
function creature(i,msg='',soft=false){
 if(!type(i))return book();
 const a=animals[i],seen=D().album[i],live=active(i),here=watchHere(i),done=recorded(i);
 selection=i;
 const status=done?'今天已经写过岸上观察。':!live?stormSky(seaWeather())?'海上有风暴，先留在岸上。':'现在没有出没，等合适的时段吧。':here?'就在眼前。观察时先站稳，不要离开。':'在岸上就能看见，不用下水。';
 const go=live&&!here?button('go/'+i,'去岸边看看',true):live&&here&&!done?
  validExam()&&exam.i===i?button('resume/'+exam.key,'继续辨认',true):button('start/'+i,'安静观察',true):'';
 const history=seen.notes.length?'<h3>我的观察 · '+seen.days+' 天</h3>'+
  small('第一次　'+whenAt(seen.first)+'　最近　'+whenAt(seen.last))+seen.notes.map(proof).join(''):small('还没有留下观察记录。');
 panel('species',a.name,band(i*2,a.name+' · '+coast(a.coast),a.time)+
  '<div class="shScene">'+icon(i*2)+'<span>· · ·</span>'+icon(i*2+1)+'</div>'+words(a.clue)+small(status)+
  (go?row(go):'')+history+row(button('book','其他生物')),msg,soft)
}
function question(msg=''){
 if(!validExam())return book('已经离开刚才的观察位置。');
 const i=exam.i,a=animals[i];
 const opts=[i,(i+2)%6,(i+5)%6].sort((p,q)=>seed(p,exam.key,15)-seed(q,exam.key,15));
 panel('question','辨认刚才的动作',band(2*i,a.name,a.clue)+
  '<div class="shScene">'+icon(i*2)+'<span>· · ·</span>'+icon(i*2+1)+'</div>'+
  '<h3>你看见了什么？</h3><div class="shChoices">'+opts.map(k=>button('answer/'+exam.key+'/'+k,animals[k].line)).join('')+'</div>'+
  small('认对后才会留在图鉴里。站在这里，可以继续辨认。'),msg)
}
function bulletin(){
 const r=task();if(!r||r.phase<1||r.phase>=4)return '';
 return '<button class="pierRibbon" data-ui="shoals/repair">'+icon(r.phase===3?15:12)+'<b>'+coast(r.beach)+' · 修路牌'+small(r.phase===1?'街坊招募 · 收拾风暴留下的木箱':r.phase===2?'正在清理木箱':'木板已经备好')+'</b><span>›</span></button>'
}
function newsCard(key){
 const f=original(key);
 if(!f||f.kind!=='storm')return small('这一页的原始记录暂时读不到。');
 return '<article class="shProof"><b>'+esc(f.title)+'</b>'+small(whenAt(f.stamp))+
  words(f.body)+(f.actors.length?small('参与者　'+f.actors.map(id=>id==='hero'?'溟月':helperName(id)).join('、')):'')+'</article>'
}
function board(msg='',soft=false){
 const r=task(),safe=calm(),preview=skyTrial>=0;
 const honest=small('只记录前台亲历的自然雷雨和黑潮风暴。天气体验不会造成损坏，也不会改变真实天气下的施工条件。');
 let html='';
 if(!r){
  html=band(13,'海岸巡查','目前没有报修。')+words('遇到风暴时先避雨。第二天海面平静后，街坊会贴出修复纸条。')+honest
 }else{
  const host=organizer(r),site=coast(r.beach),done=r.phase===4,clean=r.phase===3;
  const helper=r.worker&&helperName(r.worker);
  const stage=['等次日召集','街坊招募','清理木箱','修补路牌','已修好'][r.phase];
  const sign=done?13:clean?15:12;
  html=band(sign,site+' · '+stage,localDate(r.at)+' 的'+r.sky+'折断了指路牌。')+
   '<div class="shTrail">'+['报修','召集','木箱','路牌'].map((label,i)=>'<span class="'+(i<r.phase?'done':i===r.phase?'there':'')+'">'+label+'</span>').join('')+'</div>'+
   '<div class="shScene">'+icon(done?13:12)+(done?'<b>旧木板补好了指路牌</b>':'<span>＋</span>'+icon(clean?15:14))+'</div>';
  if(done){
   html+=newsCard(r.finish)+row(button('sign/'+r.beach,'回海边看看'),btn('gazette','翻翻日报'))
  }else if(!r.phase){
   html+=words(workDay(clock())<=workDay(r.at)?'今天先不要冒险。等到第二天天气平稳、街坊出门再来。':
    safe?'等一位有空的街坊来召集大家。':'风浪还没有停。等天气平稳后再来。')+honest
  }else{
   const paired=together(r),assigned=busy(r.worker);
   const line=!safe?'正在刮风打雷，等自然天气和体验天气都平稳再出发。':
    !host?'街坊们正在忙着自己的事。等她们吃好饭或休息好，再回来看看。':
    paired?helper+'在路牌旁。'+(clean?'一捆木板已备好，固定上去就行。':'先收拾木箱，挑出能用的木板。'):
    assigned?helper+'已经在路上了。两个人都到场后再一起开工。':
    helperName(host)+'可以来帮忙。'+(clean?'接着用上回留的木板。':'带上工具，去岸边收拾木箱。');
   html+=words(line);
   if(preview)html+=small('自然天气 · '+natural(clock())+'　正在体验 · '+seaWeather());
   if(safe&&host)html+=row(paired?button('build/'+r.phase+'/'+r.at,clean?'用这一捆木板修牌':'清理木箱，收好木板',true):
    !assigned||!here(r)?button('accept/'+r.at,r.phase===1?'接下并带路':'继续集合',true):'',
    assigned?button('pause/'+r.at,'暂时离开'):'');
   html+=small('木板仅来自这只损坏的木箱。已完成的步骤会保留，不用出钱，也不会扣背包物品。')+
    '<details class="shEntry"><summary>当时的纸条</summary>'+newsCard(r.post)+'</details>'
  }
  html+='<details class="shEntry"><summary>风暴记录 · '+whenAt(r.at)+'</summary>'+newsCard(r.uid)+(r.clean?newsCard(r.clean):'')+'</details>'
 }
 panel('repair','风暴善后',html+row(button('history','历次修复'),btn('notices','公共留言板')),msg,soft)
}
function archive(){
 const list=D().archive.map(newsCard).join('');
 panel('history','修复记录',band(13,'海岸上的新路牌','留存最近十次修复记录。')+(list||words('还没有修复记录。'))+row(button('repair','回到善后')))
}
function interrupt(background=false){
 if(job)stopWork();
 if(background){team=null;exam=null}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt(true)});
function action(k,t,u){
 if(!D())return;
 if(!k||k==='book')return book();
 if(k==='repair'){checkWeather(clock());return board()}
 if(k==='history')return archive();
 if(k==='view')return creature(+t);
 if(!visible())return;
 const key=['shoals',k,t,u].filter(v=>v!==undefined).join('/');
 if(!Array.from(sheet.querySelectorAll('[data-ui]')).some(b=>b.dataset.ui===key&&!b.disabled))return;
 if(k==='go')return approach(+t);
 if(k==='start')return start('look',+t);
 if(k==='resume'&&exam?.key===+t)return question();
 if(k==='answer')return answer(+t,+u);
 const r=task();if(!r)return;
 if(k==='pause'&&r.at===+t){team=null;return board('已经和帮手说好稍后再来。')}
 if(k==='accept'&&r.at===+t)return accept(r);
 if(k==='build'&&r.at===+u)return start('build',+t);
 if(k==='sign'&&r.phase===4&&r.beach===+t){
  const [x,y]=workSite(r),tile=repairTile(x,y);
  if(!tile)return board('路牌边有人经过，等一下再来。');
  pierGuide('shoals',tile,{kind:'repair',uid:r.uid},coast(r.beach)+'的新路牌')
 }
}
registerPier('shoals',{init,tick,draw,step,busy,label,action,arrive,touch,dive,bulletin,interrupt,
 cards(){return [['shoals',5,'海洋图鉴','巡看六类生物'],['shoals/repair',11,'风暴善后','和街坊修路牌']]}})
})();
