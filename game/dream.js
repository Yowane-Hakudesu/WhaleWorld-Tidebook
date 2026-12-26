// Private, seeded dream board. Every odd corridor is connected to the centre.
function makeDream(){
 const date=localDate(clock()),a=S.isle;
 if(a.dream?.date===date)return a.dream;
 const memories=[...S.book.events.slice().reverse(),...S.book.pages.flatMap(p=>p.lines)].filter(e=>e.note&&e.kind!=='dream');
 const cards=[...new Set(memories.map(e=>e.note))].slice(0,3);
 const fallback=['一盏灯浮在海面，等着归来的船。','云上有一只小鲸，轻轻拍了拍尾巴。','贝壳里传来一串很轻的铃声。'];
 const n=cards.length;while(cards.length<3)cards.push(fallback[cards.length]);
 const key=[...date+cards.join('')].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
 const order=[0,2,4,6,14,20,28,34,42,44,46,48].sort((a,b)=>seed(key,a,1)-seed(key,b,1));
 return a.dream={date,key,cards,n,at:24,spots:order.slice(0,3),rocks:order.slice(3,8),seen:[],found:[],line:'沿浅蓝格走，找三枚星贝，再回中央的月亮。'}
}
function dreamNear(i,j){return Math.abs(i%7-j%7)+Math.abs(Math.floor(i/7)-Math.floor(j/7))===1}
function dreamAction(k,t){
 const asleep=resting?.o.id==='bed';
 if(k==='wake'){closePanel();if(asleep)rise();return}
 if(!asleep){
  const old=S.isle.dream;
  return openPanel('梦中群岛','<div class="tideBanner">'+stampArt(15)+'<div><b>今夜，梦会记得什么？</b><span>躺上小床，点「入梦」。当天可继续上次的探索。</span></div></div>'+
  (old?old.found.map(i=>'<p class="paper">'+esc(old.cards[i])+'</p>').join(''):'')+'<div class="row">'+goBtn('bed','回家睡觉')+btn('isle','鲸湾生活')+'</div>','dreamInfo')||paintStamps()
 }
 const d=makeDream(),j=+t;
 if(k==='step'&&Number.isInteger(j)&&between(j,0,48)&&dreamNear(d.at,j)&&!d.rocks.includes(j)){
  d.at=j;if(!d.seen.includes(j))d.seen.push(j);
  const i=d.spots.indexOf(j);
  if(i>=0){d.line=(i<d.n?'记忆 · ':'梦里的风景 · ')+d.cards[i];if(!d.found.includes(i)){ring();d.found.push(i)}}
  if(j===24&&d.found.length===3&&!d.done){
   d.done=true;d.line='月亮亮起来了。醒来时，枕边多了一颗珍珠。';S.pearl++;mood(6);strain(-6);ring();recordDay('从梦中群岛带回了一颗珍珠。','dream')
  }
 }
 save();
 let html='';
 for(let z=0;z<49;z++){
  const i=d.spots.indexOf(z),can=dreamNear(z,d.at)&&!d.rocks.includes(z);
  const icon=z===d.at?stampArt(-3):z===24?'☾':d.rocks.includes(z)?'≈':i>=0&&!d.found.includes(i)?stampArt(15):d.seen.includes(z)?'✧':'·';
  html+='<button class="'+(can?'next':z===d.at?'at':d.rocks.includes(z)?'rock':'')+'" data-ui="isle/step/'+z+'" '+(can?'':'disabled')+'>'+icon+'</button>'
 }
 openPanel('梦中群岛　'+d.found.length+' / 3','<div class="dreamMap">'+html+'</div><div class="dreamLine">'+esc(d.line)+'</div><small>'+(d.done?'今天的珍珠已经带回来了。':d.found.length===3?'回到中央月亮，收下珍珠。':'点邻近的浅蓝格移动。浪花不能通过。')+'</small><div class="row">'+btn('close','继续睡')+btn('isle/wake','醒来','major')+'</div>','dream');paintStamps()
}
