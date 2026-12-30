// Dreams belong to this local shelf only. No scene script, choice or
// dream question becomes a diary entry, a social fact or a model message.
(()=>{
 'use strict';
 const rooms=[
  {id:'cabin',name:'浮空小屋',short:'云上小屋',light:'星光正从信箱的缝里漏出来。',parts:[
   ['门灯',18.3,48.7,'灯芯里躲着一只萤火虫。它眨了两下眼睛，好像在问路。','打开灯罩','陪它眨眼','它飞了出去，沿路把云朵都点亮了。','我们轮流眨眼，直到门灯打了个哈欠。'],
   ['圆窗',49.2,31,'圆窗后，书页慢慢翻动，风却在窗外。','敲敲玻璃','听它念完','一枚叶子书签飞来，在玻璃上画了个圈。','故事翻到最后一页，窗台上开出一朵小花。'],
   ['红信箱',79.7,57.8,'信封上一片空白。寄信人留了一点落日的颜色。','写给明天','寄给晚风','我在信里放进一粒露水。天亮时，它会认出自己的窗户。','晚风把信折成小鸟，停在屋顶的鲸鱼背上。']
  ],ends:['一座座云岛沿着微光排好队，天快亮了。','屋顶的小鲸摇摇尾巴，把云朵拉到我的被角。']},
  {id:'street',name:'水下街道',short:'水下街道',light:'鞋底响了一声，冒出一串气泡。',parts:[
   ['挂钟',21.9,33.5,'钟摆游走了，指针也分不清早上和晚上。','借它一枚贝壳','跟着鱼群数','贝壳轻轻敲了十下，早点铺开门了。','每游过一条鱼，钟就往前走一小格。'],
   ['纸船',49.2,73.5,'金色的纸船浮在脚面上。它要找一条通往天空的街。','吹一串气泡','指向石阶','它搭上最后一颗气泡，缓缓浮到海面。','它顺着台阶一级一级往上跳，像一条很小的金鱼。'],
   ['面包篮',82,60.3,'海螺面包还热着，凑近了却能听见港口的船笛声。','掰一半分享','轻轻转一下','面包屑变成了一群小星星，沿着石板路去上学。','螺纹越绕越远，直到我看见远处的灯塔。']
  ],ends:['潮水退到街角，石缝里留下了暖暖的面包香。','到了街的尽头，我发现自己正走在贝壳里面。']},
  {id:'whale',name:'巨鲸星河',short:'巨鲸星河',light:'抬起头，一座星空从头顶游过。',parts:[
   ['鲸的眼睛',28.4,36.5,'它的眼睛里有一小点金光。它也在看我吗？','挥挥手','闭上眼听','它眨了一下眼，海面就多了一颗星星。','低低的鲸歌一直唱到胸口，连呼吸都跟着慢了下来。'],
   ['金星',51.8,15.3,'一颗星星从鲸背上滚了下来，停在半空。','接住它','让它飘一会儿','它把手心烘得暖暖的，又从指缝里钻回夜空。','它在鲸背上方打了个滚，找到了自己星座里的空位。'],
   ['灯塔',81.3,67.5,'灯塔照向很远的海。巨鲸在等一声回信。','点亮塔灯','哼一小句','光在海面铺出一条小路，鲸鱼沿着它慢慢游回家。','一大一小两道声音在塔顶碰了碰，天边亮了一点。']
  ],ends:['我看着那条光路，直到它变成卧室门下细细的亮边。','最后一声鲸歌落在枕头上，很轻，像有人在说早安。']}
 ];
 // A lived experience supplies a motif. Never copy a free-text diary,
 // conversation or private enclosure onto the dream board.
 const accents=[
  [0,'小屋里的时光','一朵云学着被角的样子，叠得方方正正。','窗下有一床闻起来像阳光的被子。'],
  [1,'和街坊的相遇','水里的脚印两两相伴，沿小街走到很远。','石阶上还有一双湿漉漉的脚印，停下来等我。'],
  [1,'白天的忙碌','一排小木箱睡在店门口，摇晃时发出零钱的响声。','店门上的铃铛响了一声，一排空篮子自己排好了队。'],
  [2,'海边的见闻','一条银鱼在星光里划了个弯，游向月亮。','水面升起一串气泡，变成鲸背上的星点。'],
  [2,'夜空里的光','云缝里露出一片金色，望远镜自己追了上去。','望远镜伸出一根细细的光线，给星星指路。'],
  [2,'听见的乐声','有一串小音符，偷偷躲进了贝壳。','听，海风又把今天的旋律送过来了。'],
  [0,'季节的颜色','四季同时挤进一扇窗，风带着不同的香气。','窗台上有一片叶子，一会儿是春天，一会儿又变成了秋天。'],
  [0,'留下的纪念','一根金色的绳子系住海风，打了个蝴蝶结。','小小的纪念绳绕着庭院，系着一朵不肯走的云。'],
  [1,'沿途的风景','一条走过很多次的小路，悄悄通向了海底。','我认得前面的路口。白天这里还没有珊瑚呢。']
 ];
 const cues={house:0,decor:0,chore:0,movein:0,visit:1,friend:1,date:1,chat:1,help:1,share:1,gift:1,errand:2,work:2,shift:2,
  coast:3,wild:3,dive:3,voyage:3,skywatch:4,music:5,song:5,solstice:6,souvenir:7,travel:8};
 const validDay=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&localDate(new Date(s+'T12:00:00').getTime())===s;
 const day=()=>localDate(clock()),state=()=>S.isle;
 const live=()=>!paused&&!document.hidden&&!window.pcBackground;
 const asleep=()=>resting?.o.id==='bed'&&!resting.wakeCause&&!condition;
 const inSheet=()=>!sheet.hidden&&['dream','dreamInfo'].includes(sheet.dataset.open);
 const isTheme=q=>Number.isInteger(q)&&q>=0&&q<3;
 const filled=r=>r.filter(v=>v>=0).length;
 const chapters=()=>state().nights;
 const look=date=>chapters().find(r=>r.date===date);
 const full=q=>q.ink.reduce((n,r)=>n+filled(r),0);
 let showDate='',room=-1,spot=-1,token=0;
 function hide(){
  if(inSheet()||sheet.dataset.open==='chat'&&replyInfo[talkId]?.source==='枕边低语')closePanel();
  showDate='';room=spot=-1;token++
 }
 function clean(q){
  if(!validDay(q?.date)||!isTheme(q.first))return;
  const ink=rooms.map((r,i)=>r.parts.map((p,j)=>[0,1].includes(q.ink?.[i]?.[j])?q.ink[i][j]:-1));
  const motifs=Array.isArray(q.motifs)?[...new Set(q.motifs.filter(n=>Number.isInteger(n)&&accents[n]))].slice(0,3):[];
  return {date:q.date,first:q.first,ink,motifs,last:isTheme(q.last)?q.last:q.first}
 }
 function init(){
  hide();const s=state(),a=s.dream;
  const log=(Array.isArray(s.nights)?s.nights:[]).map(clean).filter(Boolean).sort((a,b)=>b.date.localeCompare(a.date));
  s.nights=log.filter((q,i)=>log.findIndex(r=>r.date===q.date)===i).slice(0,7);
  if(!validDay(s.lastStarPearl))delete s.lastStarPearl;
  if(!a)return;
  if(!validDay(a.date)){delete s.dream;return}
  if(a.done===true&&a.date>(s.lastStarPearl||''))s.lastStarPearl=a.date;
  const slot=n=>Number.isInteger(n)&&n>=0&&n<=48;
  const edges=[0,2,4,6,14,20,28,34,42,44,46,48],shape=Array.isArray(a.spots)&&a.spots.length===3&&Array.isArray(a.rocks)&&a.rocks.length===5?[...a.spots,...a.rocks]:[];
  if(new Set(shape).size!==8||!shape.every(z=>edges.includes(z))||!Array.isArray(a.cards)||a.cards.length!==3||!a.cards.every(x=>typeof x==='string')){
   delete s.dream;return
  }
  if(!slot(a.at)||a.rocks.includes(a.at))a.at=24;
  const unique=(v,f)=>Array.isArray(v)?[...new Set(v.filter(f))]:[];
  a.found=unique(a.found,isTheme);a.seen=unique(a.seen,slot);a.cards=a.cards.map(v=>v.slice(0,160));a.line=typeof a.line==='string'?a.line.slice(0,200):'';
  a.n=clamp(a.n|0,0,3);a.done=a.date<=(s.lastStarPearl||'')||a.done===true
 }
 function enter(date){
  const found=look(date);if(found)return found;
  const t=clock(),since=+new Date(date+'T00:00:00'),entries=[];
  function add(k,stamp){
   if(Number.isSafeInteger(stamp)&&stamp>=since&&stamp<=t&&Object.hasOwn(cues,k))entries.push([cues[k],stamp])
  }
  for(const r of S.book?.events||[])add(r?.kind,r?.at);
  for(const e of bayFacts({actor:'hero',since,until:t+1,limit:32}))add(e.kind,e.stamp);
  // A trip back to the bed shouldn't outweigh an outing. Sort with a
  // deterministic tie breaker, without reading the prose of any source.
  const motifs=[...new Set(entries.sort((a,b)=>(a[0]===8)-(b[0]===8)||b[1]-a[1]).map(e=>e[0]))].slice(0,3);
  const first=motifs.length?accents[motifs[0]][0]:Math.floor(Date.UTC(...date.split('-').map((n,i)=>+n-(i===1?1:0)))/86400000+6000000)%3;
  const q=clean({date,first,motifs});
  if(chapters().length===7&&date<chapters().at(-1).date)return;
  chapters().push(q);chapters().sort((a,b)=>b.date.localeCompare(a.date));chapters().length=Math.min(7,chapters().length);return q
 }
 function cards(date){return enter(date)?.motifs.map(i=>accents[i][2])||[]}
 function prize(date){
  const s=state();
  if(date!==day()||!asleep()||!live()||s.lastStarPearl>=date)return '月亮亮起来了。枕边的珍珠还在。';
  s.lastStarPearl=date;S.pearl++;mood(6);strain(-6);ring();
  return '月亮亮起来了。醒来时，枕边多了一颗珍珠。'
 }
 const say=(s,cl='')=>'<p class="'+cl+'">'+esc(s)+'</p>';
 const label=(q,i)=>q.first===i&&q.motifs.length?accents[q.motifs[0]][3]:rooms[i].light;
 const finish=(q,i)=>filled(q.ink[i])===3?rooms[i].ends[+(q.ink[i].reduce((a,b)=>a+b)>=2)]:'';
 const result=(q,i,j)=>q.ink[i][j]===-1?'':rooms[i].parts[j][6+q.ink[i][j]];
 const controls=()=>'<div class="lunaDock">'+btn('starlit/path/'+token,'找星贝')+btn('close','继续睡')+btn('isle/wake','醒来','major')+'</div>';
 function archive(){
  if(!live())return;
  if(asleep())return show();
  showDate='';room=spot=-1;token++;
  const list=chapters().filter(r=>r.date<=day()),legacy=state().dream;
  let body='<section class="nightShelf"><h3>醒来以后</h3>'+say('在自己的小床躺下，轻点「入梦」。白天的事会留下一点影子，枕边最多夹着七晚的梦。')+
   '<div class="lunaDock">'+goBtn('bed','回家睡觉')+btn('isle','鲸湾生活')+'</div>';
  if(list.length){
   body+='<h4>枕边的画页</h4>'+list.map(q=>'<button class="nightEntry" data-ui="starlit/read/'+q.date+'/'+token+'"><img src="dream'+rooms[q.last].id+'.png" alt=""><span><b>'+rooms[q.last].name+'</b><small>'+q.date+'　·　'+full(q)+' / 9</small></span></button>').join('');
   body+=say('想听她讲，可以问「昨晚梦见什么了？」。梦里的话只在本机回看，不会传给街坊。')
  }
  if(legacy&&legacy.date<=day()&&legacy.found.length)body+='<h4>星贝小径 · '+legacy.date+'</h4>'+legacy.found.map(j=>say(legacy.cards[j])).join('');
  openPanel('梦中群岛',body+'</section>','dreamInfo')
 }
 function show(index=-1,j=-1,q=null){
  if(!live())return;
  const playing=!q;
  if(playing){
   if(!asleep())return;
   q=enter(day());
   if(!q)return openPanel('梦中群岛','<p class="paper">本机日期比已经收好的七晚更早。等时间恢复，再来继续吧。</p>'+btn('isle/wake','醒来'),'dream');
   makeDream()
  }
  room=isTheme(index)?index:q.last;showDate=q.date;spot=isTheme(j)?j:-1;
  if(playing){q.last=room;save()}
  const r=rooms[room],ink=q.ink[room],done=finish(q,room),focus=r.parts[spot];
  const id=++token,b=(key,i,word,cls)=>btn('starlit/'+key+'/'+i+'/'+id,word,cls);
  let html='<section class="lunaBook" data-sleep="'+(playing?'live':'read')+'"><nav class="lunaTabs">'+rooms.map((rm,i)=>b('place',i,rm.short+(filled(q.ink[i])===3?' ✓':''),i===room?'picked':'option')).join('')+'</nav>';
  html+='<div class="lunaLayout"><div class="lunaWindow"><img alt="'+r.name+'" src="dream'+r.id+'.png">'+
   r.parts.map(([name,x,y],i)=>'<button type="button" aria-label="'+name+'" aria-pressed="'+(spot===i)+'" data-ui="starlit/touch/'+i+'/'+id+'" style="left:'+x+'%;top:'+y+'%" class="lunaTouch'+(ink[i]===-1?'':' remembered')+'"><i></i></button>').join('')+
   '</div><div class="lunaWords"><div class="lunaChips">'+r.parts.map(([name],i)=>b('touch',i,name,spot===i?'picked':ink[i]===-1?'option':'known')).join('')+'</div>';
  const head=playing?(q.first===room&&q.motifs.length?accents[q.motifs[0]][1]+' · ':'')+'留在梦里的片段　'+filled(ink)+' / 3':q.date+' · 梦境回看';
  html+='<div class="lunaExcerpt" aria-live="polite"><small>'+head+'</small>';
  if(focus){
   const choice=ink[spot],known=choice!==-1;
   html+=say(focus[3]);
   if(known)html+='<b>我选了「'+focus[4+choice]+'」</b>'+say(result(q,room,spot),'lunaResult');
   else if(playing)html+='<div class="lunaChips">'+b('pick',0,focus[4])+b('pick',1,focus[5])+'</div>';
   else html+=say('这一处还没看过。','lunaResult')
  }else html+=say(label(q,room))+say(playing?'碰一碰发亮的地方，或点画面下方的名字。':'点画面上的光圈，可以重读那时的选择。','lunaHint');
  if(done)html+=say(done,'lunaEnd');
  html+='</div></div></div>';
  if(playing)html+=controls();
  else html+='<div class="lunaDock">'+btn('starlit','七晚的梦')+btn('starlit/ask/'+q.date+'/'+id,'让她讲讲','major')+'</div>';
  openPanel((playing?'今夜 · ':'梦里 · ')+r.name,html+'</section>',playing?'dream':'dreamInfo')
 }
 function words(q,i=q.last){
  const lines=q.ink[i].map((v,j)=>result(q,i,j)).filter(Boolean);
  return '我梦见了'+rooms[i].name+'。'+(lines.at(-1)||label(q,i))+(finish(q,i)||'醒来以后，我还记得那里的光。')
 }
 function answer(id,text){
  if(!/(?:梦境|梦见|做.{0,4}梦|梦到|梦[中里话醒]|入梦|[昨今那前]晚.{0,8}梦|什么梦|梦了什么|梦的事|梦里的|枕边的画页)/.test(text))return '';
  if(id!=='me')return '我没有进过她的梦。等她醒了，问问她吧。';
  if(asleep())return '嘘……等我醒来，再把梦慢慢讲给你听。';
  const t=new Date(clock());t.setHours(12,0,0,0);
  if(/昨晚|昨天/.test(text))t.setDate(t.getDate()-1);
  if(/前晚|前天/.test(text))t.setDate(t.getDate()-2);
  const today=day(),listed=chapters().filter(q=>q.date<=today);
  const q=/昨晚|昨天|前晚|前天|今天|今晚/.test(text)?look(localDate(+t)):listed[0];
  if(!q)return '那一晚的梦我想不起来了。下次睡着时，可以碰一碰床边的「入梦」。';
  const i=rooms.findIndex(r=>text.includes(r.name)||text.includes(r.short));
  return words(q,i<0?q.last:i)
 }
 function action(k,t,u){
  if(!live())return;
  if(!k)return asleep()?show():archive();
  if(!inSheet())return;
  const playing=sheet.dataset.open==='dream';
  if(playing!==asleep())return;
  if(k==='read'){
   const n=look(t);if(!playing&&u===String(token)&&t<=day()&&n&&!showDate)return show(n.last,-1,n);
   return
  }
  const q=look(showDate);
  if(!q||q.date>day()||!sheet.querySelector('.lunaBook'))return;
  if(playing&&showDate!==day())return show();
  if(k==='path'&&playing&&t===String(token))return dreamAction('path');
  if(u!==String(token))return;
  if(k==='ask'&&!playing&&t===q.date&&!pending.me&&!healthState()){
   replyInfo.me={source:'枕边低语',line:'只在本机重读梦境。没有写进现实记忆。'};
   return chat('me',[q.date+' 的梦，还记得吗？',words(q,room)])
  }
  if(!/^[012]$/.test(t))return;
  const n=+t;
  if(k==='place')return show(n,-1,playing?null:q);
  if(k==='touch')return show(room,n,playing?null:q);
  if(k==='pick'&&playing&&isTheme(spot)&&n<2&&q.ink[room][spot]===-1){
   q.ink[room][spot]=n;ring();show(room,spot)
  }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
 registerPier('starlit',{init,show,archive,hide,prize,answer,action,traces:cards,cards:()=>[['starlit',15,'梦中群岛','枕边的七晚与星贝小径']]})
})();
