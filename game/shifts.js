// Counter shifts are separate from the one-tap errands. A ticket survives
// closing a panel and restarting. Only the current ticket can settle once.
(()=>{
 'use strict';
 const jobs=[
  ['竹影茶屋','serve','按客人留下的茶笺选茶、调味、斟茶。','tea',16],
  ['海盐烘焙坊','bake','称面粉、拌海莓，再烘到正好的火候。','bakery',19],
  ['潮汐灯塔','scope','转动镜片，让光线从海面那扇窗射出。','tower',22],
  ['月牙海滩','sea','捡走潮水送来的杂物，把活物留在海边。','sea',18],
  ['蓝鸥邮局','mail','给三封信选好邮戳，亲自送达最后一封。','post',26],
  ['鲸歌展馆','exhibit','带小客人参观，按展签回答提问。','museum',16],
  ['云朵牧舍','feed','从牧草间绕开石头，带两只羊回家。','barn',21],
  ['星灯旅舍','stew','安排三组访客的午休室，每间只能用一次。','inn',18]
 ];
 const tips=['泡一壶茶','烤海莓面包','校准灯镜','清理潮线','盖邮戳送信','水族讲解','带小羊回圈','排午休室'];
 const teas=['薄荷','海盐','柚子'],syrup=['原味','蜂蜜','牛奶'],size=['半盏','满盏'];
 const waste=['玻璃瓶','空罐头','旧纸盒','破渔网','一截塑料绳','寄居蟹','带芽的海草','沙里的小螺'];
 const signs=[['展柜里最圆的住客是河豚。','谁住在圆肚子展柜？',['河豚','小丑鱼','寄居蟹']],
  ['水母的缸亮起淡紫色的灯。','水母馆在哪片灯光下？',['珊瑚红','天蓝色','淡紫色']],
  ['海龟弧形的水道通向晒台。','顺着弧形水道会见到谁？',['鲸','海龟','海星']],
  ['泡泡画了三条有斑点的小鱼。','泡泡的画上有几条鱼？',['两条','三条','五条']],
  ['入口的木匣里，摆着一只旧船铃。','哪一件是老船留下的？',['船铃','贝壳','窗帘']]];
 const stamps=[['竹影茶屋','茶叶','serve'],['星灯旅舍','星月','stew'],['云朵牧舍','麦穗','feed']];
 const suites=['一楼 · 静庭','二楼 · 海景','一楼 · 海景','二楼 · 书房'];
 const visitors=['拄拐杖的旅客想在一楼看海','作家想用书桌查资料','听蝉的客人想选最安静的一间'];
 const D=()=>S.shifts,who=()=>S.shifts?.ticket;
 const title=i=>jobs[i][0];
 const shuffle=(n,r)=>Array.from({length:n},(_,i)=>i).sort((a,b)=>seed(a,r,21)-seed(b,r,21));
 const make=(i,forced)=>{
  const rand=forced??Math.floor(Math.random()*999999);
  return {i,uid:ledgerSession+'-'+(++archiveSerial),rev:0,rand,round:0,
   order:shuffle([2,3,3,8,3,5,2,3][i],rand),measures:[0,0],heat:0,rot:[rand%2,0,1,1],steps:0,items:[],sheep:[0,20],sel:0}
 };
 const home=t=>t.i===4&&t.round===3?stamps[t.order[2]][2]:jobs[t.i][1];
 function init(){
  if(!S.shifts||typeof S.shifts!=='object')S.shifts={};
  const s=D();if(!Array.isArray(s.until))s.until=[];
  if(!Array.isArray(s.slips))s.slips=[];
  const t=s.ticket;
  if(t&&(!jobs[t.i]||!t.uid||!Number.isInteger(t.rev)||!['order','measures','rot','items','sheep'].every(k=>Array.isArray(t[k]))))delete s.ticket
 }
 function list(note=''){
  const s=D(),t=who();
  let html='<div class="pierBand"><b>码头招工簿</b><span>零钱 '+S.letters.pocket+' 枚</span></div>';
  if(note)html+='<p class="paper">'+esc(note)+'</p>';
  if(t)html+='<article class="shiftCard">'+pierIcon(t.i)+'<div><b>'+tips[t.i]+' · 进行中</b><small>收起手账也会保留进度。</small></div></article><div class="row">'+btn('shifts/resume',pierHere(home(t))?'继续当班':'回到工作地点','major')+btn('shifts/leave','交还工牌')+'</div>';
  else{
   html+='<p class="shiftHelp">到现场接一班活。工钱里的 3 枚给溟月存进零钱袋，余下归你。每个地方交班十分钟后再接。</p>';
   html+='<div class="pierPages">'+jobs.map(([name,id,desc,p,wage],i)=>{
    const wait=remain(i);
    return '<button class="pierPage" data-ui="shifts/view/'+i+'">'+pierIcon(i)+'<b>'+tips[i]+'<small>'+(wait?'休整 '+wait+' 分钟':wage+' 枚 · '+name.slice(-2))+'</small></b></button>'
   }).join('')+'</div>'
  }
  html+='<div class="row">'+btn('pier','小镇手账')+btn('letters/purse','零钱账本')+btn('pinshop','海星发卡')+'</div>';
  if(s.slips.length)html+='<h3>交班存根</h3>'+s.slips.map(r=>'<p class="shiftSlip">'+esc(localDate(r.at).slice(5)+' '+when(r.at))+'　'+esc(tips[r.i])+'<small>你 ＋'+r.paid+'　溟月 ＋3'+(r.made?'　入库 · '+esc(r.made):'')+'</small></p>').join('');
  openPanel('打工体验',html,'shifts')
 }
 const remain=i=>Math.min(10,Math.max(0,Math.ceil(((D().until[i]||0)-clock())/60000)));
 function view(i){
  if(!jobs[i]||who())return list();
  const [name,id,note,p,wage]=jobs[i],wait=remain(i);
  openPanel(tips[i],'<article class="shiftCard">'+pierIcon(i)+'<div><b>'+name+'</b><small>'+note+'</small></div></article>'+
   '<p class="paper">交班时，你领 '+(wage-3)+' 枚，溟月攒下 3 枚。'+(wait?'下一班还有 '+wait+' 分钟。':'不收报名费，材料由店家提供。')+'</p><div class="row">'+(!wait?btn('shifts/start/'+i,'前往当班','major'):'')+btn('shifts','其他工作')+'</div>','shifts')
 }
 function visit(i){
  const t=who();
  if(t)i=t.i;
  if(!jobs[i]||!t&&remain(i))return list();
  return pierGuide('shifts',t?home(t):jobs[i][1],i,t?.i===4&&t.round===3?'投递信件':title(i))
 }
 function arrive(o){
  const i=o.data;
  if(!jobs[i]||!pierReady())return;
  if(!who()&&!remain(i)&&pierHere(jobs[i][1]))D().ticket=make(i);
  if(who()?.i!==i||!pierHere(home(who())))return list('工牌还在招工簿里。');
  playPose('work',1300);save();play()
 }
 function pay(t){
  if(t!==who()||!pierReady()||!pierHere(home(t))||remain(t.i))return;
  const [name,id,,place,wage]=jobs[t.i],at=clock(),s=D();
  delete s.ticket;s.until[t.i]=at+600000;
  const made=[0,1,6].includes(t.i)?pierMods.shops?.boost?.(place)||'':'';
  earn(wage-3);pocketLine('当班 · '+tips[t.i],3);count('shift'+t.i);mood(2);
  s.slips.unshift({at,i:t.i,made,paid:wage-3});s.slips.length=Math.min(s.slips.length,12);
  const note='溟月在'+name+'帮忙，完成了「'+tips[t.i]+'」。'+(made?'多备了一份'+made+'。':'');
  const uid=bayEvent({kind:'shift',key:t.uid,title:tips[t.i],body:note,actors:['hero'],place,scope:'public'});
  pierMods.souvenirs?.remember?.(uid);
  pierMods.notices?.credit?.('shift',place,uid);
  pierMods.projects?.help?.(t.i,uid);
  pierMods.agenda?.worked?.(t.i,uid);pierMods.ripples?.worked?.(t.i,uid);playPose('wave',2400);log(note+' 贝壳币 ＋'+(wage-3)+'，零钱 ＋3');
  list('收工啦。'+(made?made+'已入库。':'')+'你拿到 '+(wage-3)+' 枚，溟月拿到 3 枚。')
 }
 function controls(t){
  const b=(key,text,cl='option')=>btn('shifts/act/'+t.uid+'_'+t.rev+'/'+key,text,cl);
  const row=items=>'<div class="row">'+items.join('')+'</div>';
  const choice=(names,prefix='')=>row(names.map((s,i)=>b(prefix+i,s)));
  const meter=(name,v,max)=>'<div class="shiftCounter"><b>'+name+'　'+v+'</b><meter aria-label="'+name+'" value="'+v+'" min="0" max="'+max+'"></meter></div>';
  const i=t.i,r=t.round;
  if(i===0){
   const order=orderTea(t);
   return '<div class="shiftOrder"><b>第 '+(r+1)+' 壶 / 2</b><p>'+order.map((n,k)=>[teas,syrup,size][k][n]).join('　·　')+'</p></div>'+
    '<h3>'+['挑一份茶底','调味','斟茶'][t.steps]+'</h3>'+choice([teas,syrup,size][t.steps])
  }
  if(i===1){
   const [f,m]=mix(t);
   if(!r)return '<div class="shiftOrder">配方　'+f+' 勺面粉　'+m+' 颗海莓</div>'+
    meter('面粉',t.measures[0],6)+row([b('flour','加一勺'),b('scoop','加两勺')])+meter('海莓',t.measures[1],4)+row([b('fruit','加一颗'),b('empty','清空秤盘')])+b('knead','揉好入炉','major');
   return '<div class="shiftOrder">火候恰好在 '+(54+t.rand%4*6)+' 度。大火升 18 度，小火升 6 度。</div>'+meter('炉温',t.heat,100)+row([b('high','大火'),b('low','小火'),b('fan','降 6 度')])+b('take','戴手套出炉','major')
  }
  if(i===2){
   const path=light(t);
   let grid='';
   for(let n=0;n<9;n++){
    const mirror=[0,2,6,8].indexOf(n),lit=path.cells.includes(n);
    grid+=mirror<0?'<span class="'+(lit?'lit':'')+'">'+(lit?(n===1||n===7?'━':'┃'):'·')+'</span>':b('mirror'+mirror,t.rot[mirror]?'╲':'╱',lit?'lit':'dim')
   }
   return '<p class="shiftHelp">点四角转动镜片。从左上入光，经过四角，由右上射向外海。</p><div class="shiftRig"><b>→</b><div>'+grid+'</div><b>'+(path.ok?'☀':'→')+'</b></div>'+row([b('hint','提示'),b('shine','点亮航标','major')])
  }
  if(i===3){
   const spot=t.order[t.steps];
   return meter('巡过的潮线',t.steps,8)+'<div class="shiftShore">'+t.order.map((n,k)=>'<span class="'+(k===t.steps?'now':k<t.steps?'done':'')+'">'+(k<t.steps?'✓':k+1)+'</span>').join('')+'</div><h3>沙滩上有'+waste[spot]+'</h3>'+row([b('recycle','回收箱'),b('net','渔具筐'),b('rest','留在海边')])
  }
  if(i===4){
   if(r===3)return '<div class="shiftOrder">'+stamps[t.order[2]][0]+'等着最后一封信。</div>'+b('deliver','亲手投进信箱','major');
   return '<div class="shiftOrder">第 '+(r+1)+' 封　寄往'+stamps[t.order[r]][0]+'</div><p class="shiftHelp">茶叶寄茶屋，星月寄旅舍，麦穗寄牧舍。</p>'+choice(stamps.map(s=>s[1]+'章'))
  }
  if(i===5){
   const [note,q,answers]=signs[t.order[r]];
   return '<div class="shiftOrder">'+(t.steps?'小客人问　'+q:'展签 '+(r+1)+' / 3　'+note)+'</div>'+(t.steps?choice(answers):b('explain','听听小客人的问题','major'))
  }
  if(i===6){
   let squares='';
   for(let j=0;j<25;j++){
    const k=t.sheep.indexOf(j),rock=stones(t).includes(j);
    squares+='<span class="'+(j===12?'corral':rock?'rock':k===t.sel?'selected':k>=0?'wool':'')+'">'+(j===12?'羊圈':rock?'石':k>=0?k?'乙':'甲':'')+'</span>'
   }
   return '<div class="shiftField">'+squares+'</div><p class="shiftHelp">带小羊'+(t.sel?'乙':'甲')+'避开石头，进入中间的羊圈。</p>'+row(['左','上','下','右'].map((s,i)=>b('move'+i,s)))
  }
  return '<div class="shiftOrder">第 '+(r+1)+' 位访客<br>'+visitors[t.order[r]]+'。</div><p class="shiftHelp">午休室独立于长住床位。分配合适的房间。</p><div class="spots">'+suites.map((s,i)=>t.items.includes(i)?'<small>已安排 · '+s+'</small>':b('room'+i,s)).join('')+'</div>'
 }
 const orderTea=t=>[(t.rand+t.round)%3,(Math.floor(t.rand/3)+2*t.round)%3,(t.rand+t.round)%2];
 const mix=t=>[3+t.rand%3,2+(t.rand%2)];
 const stones=t=>t.rand%2?[2,6,8,18,22]:[1,8,15,18,22];
 function light(t){
  const cells=[];let x=0,y=0,dx=1,dy=0;
  while(x>=0&&x<3&&y>=0&&y<3&&cells.length<16){
   const n=x+y*3,m=[0,2,6,8].indexOf(n);cells.push(n);
   if(m>=0)[dx,dy]=t.rot[m]?[dy,dx]:[-dy,-dx];
   x+=dx;y+=dy
  }
  return {cells,ok:x===3&&y===0&&cells.length===7}
 }
 function play(msg=''){
  const t=who();
  if(!t)return list();
  if(!pierHere(home(t))||!pierReady())return list('回到工位就能接着做。');
  openPanel(tips[t.i],'<article class="shiftCard">'+pierIcon(t.i)+'<div><b>'+title(t.i)+'</b><small>'+esc(msg||jobs[t.i][2])+'</small></div></article><section class="shiftGame">'+controls(t)+'</section><div class="row">'+btn('shifts','暂时收工')+btn('shifts/reset','这一班重来')+'</div>','shifts')
 }
 function operate(key){
  const t=who(),i=t.i,r=t.round;
  const again=s=>{save();play(s)};
  const wrong=()=>again('差一点，看看要求，再试一次。');
  t.rev++;
  if(i===0){
   if(key!==String(orderTea(t)[t.steps]))return wrong();
   if(++t.steps===3){t.steps=0;if(++t.round===2)return pay(t)}
  }else if(i===1){
   if(!r){
    if(key==='empty')t.measures=[0,0];
    if(key==='fruit')t.measures[1]=Math.min(4,t.measures[1]+1);
    if(key==='flour'||key==='scoop')t.measures[0]=Math.min(6,t.measures[0]+(key==='flour'?1:2));
    if(key==='knead'){if(t.measures.some((x,j)=>x!==mix(t)[j]))return wrong();t.round=1}
   }else{
    if(key==='take')return t.heat===54+t.rand%4*6?pay(t):wrong();
    t.heat=clamp(t.heat+({high:18,low:6,fan:-6}[key]||0),0,96)
   }
  }else if(i===2){
   if(key==='shine')return light(t).ok?pay(t):wrong();
   if(key==='hint')return again('让光从左上向下，到左下转向右，再往上走。');
   if(/^mirror[0-3]$/.test(key))t.rot[+key.slice(-1)]^=1
  }else if(i===3){
   const a=t.order[t.steps];
   if(key!==(a<3?'recycle':a<5?'net':'rest'))return again('瓶罐纸盒能回收，渔网与绳子放进渔具筐，活物和海草留在海边。');
   if(++t.steps===8)return pay(t)
  }else if(i===4){
   if(r===3)return key==='deliver'?pay(t):wrong();
   if(key!==String(t.order[r]))return wrong();
   if(++t.round===3){save();return visit(i)}
  }else if(i===5){
   if(!t.steps){if(key!=='explain')return wrong();t.steps=1}
   else{
    t.steps=0;
    if(key!==String([0,2,1,1,0][t.order[r]]))return again('再和小客人读一遍展签吧。');
    if(++t.round===3)return pay(t)
   }
  }else if(i===6){
   if(!/^move[0-3]$/.test(key))return wrong();
   const n=t.sheep[t.sel],d=[-1,-5,5,1][+key.slice(-1)],j=n+d;
   if(j<0||j>=25||Math.abs(n%5-j%5)>1||stones(t).includes(j)||t.sheep.includes(j))return again('那边走不通，绕开试试。');
   t.sheep[t.sel]=j;
   if(j===12){
    t.sheep[t.sel++]=-1;if(t.sel===2)return pay(t);
    return again('甲进圈了。带上乙一起回来吧。')
   }
  }else{
   const wanted=[2,3,0][t.order[r]];
   if(key!=='room'+wanted||t.items.includes(wanted))return wrong();
   t.items.push(wanted);if(++t.round===3)return pay(t)
  }
  again('')
 }
 function action(k,a,b){
  const t=who();
  if(k==='view'&&/^[0-7]$/.test(a))return view(+a);
  if(k==='start'&&!t&&/^[0-7]$/.test(a))return visit(+a);
  if(k==='resume'&&t)return visit(t.i);
  if(k==='leave'&&t)return openPanel('交还工牌','<p class="paper">这次未完成的进度会清掉，不领工资，随时能重新报名。</p><div class="row">'+btn('shifts/drop/'+t.uid,'确定交还')+btn('shifts','保留进度','major')+'</div>','shifts');
  if(k==='drop'&&t?.uid===a&&t){delete D().ticket;save();return list()}
  if(k==='reset'&&t&&pierHere(home(t))){D().ticket=make(t.i,t.rand);save();return play()}
  if(k==='act'){
   if(!t||sheet.dataset.open!=='shifts'||a!==t.uid+'_'+t.rev)return;
   if(!pierReady()||auto||!pierHere(home(t)))return list('等回到工位，手上的活儿再接着做。');
   return operate(b||'')
  }
  list()
 }
 registerPier('shifts',{init,action,arrive,jobList:jobs})
})();
