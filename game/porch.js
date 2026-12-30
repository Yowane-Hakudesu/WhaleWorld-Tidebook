// The second hook is available only after the spare arrives home.
// The drying deadline is a wall-clock time. It never completes a walk or a job.
(()=>{
 'use strict';
 const names={hang:'挂雨衣',take:'收干衣',open:'拉开窗帘',close:'合上窗帘'};
 const line={hang:'把雨衣摇一摇，挂在柜旁。',take:'衣摆也干透了，收起来吧。',open:'拉开一点，让海风进来。',close:'把窗帘拉好，今晚留盏小灯。'};
 const memo={hang:'把柠檬雨衣挂在了衣柜旁。',take:'收好了晾干的雨衣。',open:'拉开了窗帘，海面的光照在被子上。',close:'合上窗帘，风铃却还醒着。'};
 const state=()=>S.porch;
 const dry=()=>!!state()?.hung&&state().dry<=clock();
 const status=()=>state()?.hung?dry()?'done':'hanging':state()?.wet?'wet':'ready';
 let next=0,shakeAt=0,rainAt=0,heldAt=0;
 const stamp=v=>Number.isSafeInteger(v)&&v>0?v:0;
 function init(){
  const q=state();
  const hung=stamp(q?.hung),ready=stamp(q?.dry);
  S.porch={closed:q?.closed===true,curtain:stamp(q?.curtain),wet:hung?0:stamp(q?.wet),hung,dry:hung?Math.min(hung+300000,Math.max(hung,ready||hung+180000)):0,
   wash:stamp(q?.wash),shake:stamp(q?.shake),noise:stamp(q?.noise),sip:stamp(q?.sip),late:stamp(q?.late),count:stamp(q?.count)};
  next=now+4500;rainAt=shakeAt=heldAt=0
 }
 function brief(){
  return {ready:'雨衣是干的',wet:'雨衣还湿着',hanging:'雨衣晾着呢',done:'雨衣晾干了'}[status()]
 }
 function reply(){
  const q=state();
  if(q.hung)return dry()?'雨衣已经干啦，在衣柜旁的挂钩上。':'柠檬雨衣还在衣柜旁晾着，差不多 '+timeLabel(q.dry)+' 就能收。';
  return q.wet?'衣摆上还有小水珠，回家挂在柜子旁吧。':dressIndex()===1?'我穿着柠檬雨衣呢，手里刚好可以接雨。':'雨衣收在小屋的衣柜里。'
 }
 function answer(text){
  if(!state()||/^(?:我|请记住|记住)/.test(text))return '';
  if(/(雨衣.*(哪|干|晾|收|湿|挂|穿)|晾干了吗)/.test(text))return reply();
  if(/窗帘.*(开|拉|合|关)/.test(text))return state().closed?'两片都拉上啦，光只从中间漏一点进来。':'窗帘拉开了。坐在床上也能望见海。';
  if(/睡过头|赖床/.test(text))return state().late?'上一次是 '+localDate(state().late)+'，铃声响了才想起来看时间。':'最近还没睡过头。';
  return ''
 }
 function wetCoat(){
  const q=state();if(q.wet)return;
  pierMods.coatbox.rotate(q);
  q.hung=q.dry=0;q.wet=clock();save()
 }
 function enter(dest){
  if(map===town&&dressIndex()===1&&wetSky()&&!S.swim&&!healthState())wetCoat();
  if(dest===home&&state()?.wet&&state().shake!==state().wet){
   shakeAt=now+100;heldAt=now+5100;
   if(prefs.model==='hd')livingLoad('shake')
  }
 }
 function tick(){
  if(paused||document.hidden||window.pcBackground)return;
  const q=state();
  if(!q)return;
  if(map===town&&dressIndex()===1&&wetSky()&&!healthState()&&!S.swim){
   if(!rainAt)rainAt=now+900;
   if(now>=rainAt&&!q.wet)wetCoat()
  }else rainAt=0;
  // A manually selected coat comes off the hook as soon as it is worn.
  if(q.hung&&dressIndex()===1){
   pierMods.coatbox.rotate(q);
   if(q.hung&&!dry())q.wet=q.hung;
   q.hung=q.dry=0;save()
  }
  if(shakeAt&&now>=shakeAt){
   if(map!==home||now>=heldAt||!q.wet||q.shake===q.wet){shakeAt=0;return}
   if(!walking&&!personalTrip&&!livingPose()&&sheet.hidden&&pierReady()&&!resting&&!todo.length&&
      !meeting&&!thinking&&!dayRoute&&now>=poseEnd&&showLivingPose('shake',1700)){
    shakeAt=0;q.shake=q.wet;show('甩掉一身小雨珠。',1600);save()
   }
  }
 }
 function available(task){
  return !!state()&&(task==='open'?state().closed:task==='close'?!state().closed:
   task==='hang'?status()==='wet':task==='take'&&status()==='done')
 }
 function begin(task,automatic=false){
  if(!available(task)||personalTrip||automatic&&task==='hang'&&+S.isle.closet===1)return false;
  const target=task==='open'||task==='close'?'window':'shelf';
  const token=target==='window'?state().curtain:state().wet||state().hung;
  return startPersonal('porch',target,automatic,{task,title:names[task],token,manualCoat:+S.isle.closet===1,day:localDate(clock())})
 }
 function valid(t){
  const {token,task,day,manualCoat}=t.data;
  if(!available(task)||map!==home||!sheet.hidden||!personalHere(t)||t.kind!=='porch'||!lifeCanMove('porch',t.automatic))return false;
  if(t.target==='window')return (task==='open'||task==='close')&&state().curtain===token&&localDate(clock())===day;
  if(t.target!=='shelf'||manualCoat!==(Number(S.isle.closet)===1))return false;
  return task==='take'?state().hung===token:task==='hang'&&state().wet===token
 }
 function arrival(t){
  if(!valid(t))return;
  const {task}=t.data;t.data.started=true;
  const seq=task==='hang'?['hanger']:task==='take'?['hanger','relax']:['curtain'];
  return {seconds:task==='hang'?4:3.2,pose:seq[0],frames:seq,line:line[task]}
 }
 function finish(t){
  if(!valid(t)||!t.data.started||t.stage!=='act'||!(t.progress>=t.style?.seconds))return;
  const q=state(),k=t.data.task,time=clock();
  if(k==='hang'){
   if(t.data.manualCoat)S.isle.closet='auto';
   q.hung=time;q.wet=0;q.dry=time+180000
  }else if(k==='take'){q.hung=q.dry=0;q.wash=time}
  else{q.closed=k==='close';q.curtain=time}
  q.count++;next=now+15000;
  let body=memo[k];
  if(k==='open'&&(night||wetSky()))body=night?'拉开窗帘，远处的灯塔眨了一下眼。':'拉开窗帘，看雨水从玻璃上滑下来。';
  bayEvent({kind:'room',place:'home',actors:['hero'],title:names[k],body,key:k+'-'+time+'-'+q.count});
  S.thought=body;log(body);showLivingPose(k==='hang'?'relax':'smile',1700)
 }
 function freeTime(){
  if(map!==home||now<next||!auto||!lifeCanMove('porch',true)||now<stopAt||livingPose())return false;
  next=now+16000;
  if(available('hang')&&Number(S.isle.closet)!==1)return begin('hang',true);
  if(available('take'))return begin('take',true);
  if(clock()-state().curtain<3600000)return false;
  const hour=new Date(clock()).getHours();
  if(hour>=7&&hour<11&&state().closed)return begin('open',true);
  if(hour>=20&&hour<23&&!state().closed)return begin('close',true);
  return false
 }
 // Brief awakenings keep the occupied bed and the original wake time. Only
 // "再睡五分" may change a scheduled deadline, once, while the player is here.
 function snooze(){
  const r=resting,s=S.slumber;
  if(!sheet.hidden||!r?.scheduled||r.o!==places.bed||!s||s.kind!=='夜眠'||s.extra||clock()>=s.until||S.danger||healthState())return;
  s.extra=s.until;s.until+=300000;r.duration+=300000;
  $('restBar').querySelector('[data-ui="porch/snooze"]')?.remove();
  show('再睡五分钟，'+timeLabel(s.until)+' 叫我。',3400);save()
 }
 function stir(r){
  if(!r||r!==resting||r.o!==places.bed||!sheet.hidden||condition||S.danger||S.echo||paused||document.hidden||window.pcBackground)return '';
  if(r.stirUntil>now&&r.duration-(now-r.at)>1250)return r.stir;
  return ''
 }
 function bedside(r){
  if(!r?.scheduled||!S.slumber||S.slumber.kind!=='夜眠'||r.o!==places.bed||condition||S.danger||
    !sheet.hidden||S.echo||paused||document.hidden||window.pcBackground||stir(r)||now-r.at<6900||
    now<r.turned+1000||S.slumber.until-clock()<9000||now<r.calmAt)return;
  const h=new Date(clock()).getHours(),q=state(),t=clock();
  const thunder=stormSky(seaWeather())&&t-q.noise>14400000;
  const water=h>=1&&h<5&&t-q.sip>54000000;
  if(!water&&!thunder)return;
  const name=thunder?'startle':'drink';
  if(prefs.model==='hd'&&livingLoad(name)==='pending')return;
  r.stir=name;r.stirUntil=now+(thunder?4100:3700);r.calmAt=now+48000;
  q[thunder?'noise':'sip']=t;
  const words=thunder?'雷把我吵醒了……抱一会儿枕头就好。':'半夜有点渴，喝一小口再睡。';
  bayEvent({kind:'sleep',place:'home',actors:['hero'],title:thunder?'窗外响起了雷声':'夜半醒来',body:words,key:name+'-'+t});
  if(prefs.chatter&&prefs.bubbles)speak('me',words,3900);
  else show(words,2600);
  save()
 }
 function sleptIn(){
  const s=S.slumber;
  if(!s||s.kind!=='夜眠'||!s.extra||state().late>=s.extra)return false;
  state().late=clock();
  bayEvent({kind:'sleep',place:'home',actors:['hero'],title:'多睡了五分钟',body:'本来要在 '+timeLabel(s.extra)+' 起床，和主人约好再睡五分钟。闹钟又响啦。',key:'delay-'+s.extra});
  return true
 }
 function reportSleep(q){
  const marks=[['late','赖床五分钟'],['noise','被雷声惊醒'],['sip','夜里喝水']].filter(([k])=>q[k]).sort(([a],[b])=>q[b]-q[a]);
  return marks.length?marks.map(([k,label])=>'<small>'+localDate(q[k])+'　'+timeLabel(q[k])+'　'+label+'</small>').join(''):'<small>暂时没有半夜醒来的记录。</small>'
 }
 function panel(){
  const q=state(),curtain=q.closed?'open':'close';
  const button=(k,text)=>personalTrip?'':btn('porch/'+k,text,'major');
  const card=(pose,title,words,control)=>'<article class="postCard"><header>'+livingFigure(pose)+'<div><small>鲸鱼小屋</small><b>'+title+'</b></div></header><p>'+words+'</p>'+control+'</article>';
  const coat=status()==='wet'?button('hang',Number(S.isle.closet)===1?'换回自动装，挂好雨衣':'去挂好雨衣'):dry()?button('take','去收衣服'):btn('isle/cloth','打开衣柜');
  const pause=personalTrip?'<div class="row">'+btn('close','接着忙')+btn('living/stop','先停下来')+'</div>':'';
  openPanel('窗边与衣架',pause+card('curtain',q.closed?'窗帘合上了':'窗帘拉开了',q.closed?'灯光从帘缝里钻进来。':'海风穿过窗子，把窗帘吹得鼓起来。',button(curtain,names[curtain]))+
   card(q.hung?'hanger':q.wet?'shake':'tilt',brief(),reply()+pierMods.coatbox.note(),coat+btn('coatbox','雨衣心愿'))+
   card('pillow','枕边小事','夜里睡熟后，口渴或雷声会让她短暂醒来。正式夜眠时还可以让她多睡五分钟。',reportSleep(q))+
   '<div class="row">'+btn('houselife','小屋和口味')+btn('living','她的生活')+'</div>','porch')
 }
 function action(k){
  if(k==='snooze')return snooze();
  if(!Object.hasOwn(names,k))return panel();
  if(!begin(k))return panel()
 }
 function after(o,x,y){
  if(map!==home||!state())return;
  const q=state(),t=personalTrip,act=t?.kind==='porch'&&t.stage==='act'?t:null;
  if(o===places.window){
   let phase=Number(q.closed);
   if(act?.target==='window')phase+=ease(clamp((act.progress-.5)/2.4,0,1))*(q.closed?-1:1);
   const w=5+Math.round(19*phase);
   frame(x-28,y-32,57,3,'#c07d54','#784438');
   for(const side of [-1,1]){
    const l=side<0?x-24:x+25-w;
    p(l,y-29,w,29,'#397b93');
    for(let i=0;i<w-1;i+=5){
     p(l+i,y-28,2,28,'#71b5ba');p(l+i,y-21,1,15,'#9bd4c8')
    }
    p(l,y-4,w,2,'#f3d293');p(l,y-2,w,1,'#885e46');
    if(phase<.55)frame(l-1,y-14,w+2,3,'#e9b86d',brown);
    oval(x+side*28,y-31,2,2,ochre)
   }
  }
  if(o===places.shelf){
   drawPeg(x-19,y-20,q.hung&&!(act?.data.task==='take'&&act.progress>1.2),dry());
   const spare=S.coatbox;
   if(!spare?.home)return;
   const taking=t?.kind==='coatbox'&&t.stage==='act'&&t.data.task==='collect'&&t.progress>1.2;
   drawPeg(x+19,y-20,spare.hung&&!taking,spare.dry<=clock())
  }
 }
 function drawPeg(u,v,hung,done){
   frame(u-4,v-11,9,4,'#af7140',brown);oval(u,v-9,2,2,ochre);
   if(!hung)return;
   p(u,v-9,1,4,brown);
   for(let i=0;i<6;i++)p(u-1-i,v-7+i,3+i*2,1,'#f9c047');
   frame(u-9,v-3,19,9,'#efaa32',brown);frame(u-6,v-4,13,16,'#ffcf4c',brown);
   oval(u,v-4,5,3,'#c78120');oval(u,v-5,4,2,'#ffdb70');p(u,v,1,10,'#cc8631');
   for(const i of [0,4,8])patch(u-1,v+i,navy);
   p(u-5,v+9,11,1,cream);
   if(!done)for(const i of [-5,4]){
    const f=(now/1130+(i<0?.45:0))%1;
    p(u+i,v+13+Math.floor(f*8),1,2,blue);patch(u+i,v+14+Math.floor(f*8),'#adf9fc')
   }
 }
 registerPier('porch',{init,action,enter,brief,answer,tick,freeTime,arrival,finish,after,stir,bedside,sleptIn})
})();
