(() => {
'use strict';
const $=key=>document.getElementById(key);
const {command,on}=window.whaleBuddy;
const scenes={tower:'潮汐灯塔',farm:'海莓牧场',beach:'月牙海滩',home:'鲸鱼小屋'};
const skies=['晴','薄雾','细雨','大风','雷雨','大雾','鲸歌极夜','黑潮风暴','赤雾蜃潮'];
// Fixed public reply ids in the same order as game/letters.js → errands[].
const replies=[
 ['露露','我把花压平了，刚好能贴在邮票旁边。'],
 ['雪','原来是我早上摘的那一篮，闻起来真甜。'],
 ['空','你看，这里多了一颗小星星，回航就认它。'],
 ['沫沫','蝴蝶结还在！这下两只手都能用来捡贝壳了。'],
 ['泡泡','红得像海上那盏小灯！我留一颗慢慢吃。'],
 ['凛','谢谢，信袋我会放远一点的。先暖暖手。'],
 ['汐','灯光穿过去，墙上真的有一片海。'],
 ['娜娜','正好配刚烤好的小饼干，给你也留一块。']
];
const notices={
 help:['溟月需要你','小镇传来了求助，能回来看看我吗？'],
 safe:['街坊来信','刚才有朋友来帮忙，我现在好多啦。'],
 visitor:['鲸鱼小屋','有街坊在门前轻轻敲门，回来见一面吧。'],
 thought:['溟月的小纸条','我在这里听海风，也有点想你了。'],
 rare:['灯塔观测站','天色有点特别。快来小镇看看海上的变化。'],
 sample:['试寄 · 小屋来信','我把一颗小海星画在了信纸角落。收到这封信，就当我们碰了碰手。']
};
const labels={walk:'沿岸散步',sit:'坐着摇尾巴',yawn:'打个哈欠',idle:'歇一会儿',smile:'好开心',read:'读航海日记',cake:'吃海莓蛋糕',
 fold:'整理床铺',wipe:'擦窗子',sleep:'睡着了',worry:'需要照料',wave:'向你挥手',nap:'眯一会儿',watch:'望着海面',rain:'听雨'};
const answers={finished:'读完啦，歇会儿吧',eaten:'海莓蛋糕好甜',empty:'背包里没有蛋糕',full:'肚子已经饱啦',busy:'现在不方便吃',asleep:'先回小镇唤醒我吧',timeout:'回小镇确认一下吧'};
const root=document.body,stage=document.createElement('canvas');
stage.width=264;stage.height=228;
const paint=stage.getContext('2d'),room=$('room').getContext('2d',{willReadFrequently:true});
const look=$('look').getContext('2d',{willReadFrequently:true}),lens=$('lens').getContext('2d');
const cabin=new Image();cabin.onload=()=>{if(options?.mode==='cabin'&&current)drawCabin(current)};
const mins=ms=>String(Math.floor(Math.ceil(ms/1000)/60)).padStart(2,'0')+':'+String(Math.ceil(ms/1000)%60).padStart(2,'0');
let options,current,remaining='',result='',messageTimer,confirmTimer,bite=null,over=false;
let leaveTimer,drag=null,dropClick=false,waveTimer;
function heroLabel(){
 if(options?.role!=='figure')return;
 const el=$('state');
 el.classList.toggle('running',!!options.focus&&!result&&!options.paused);
 el.textContent=result||(options.paused?'桌边已暂停':options.focus?'陪读 '+remaining:
  current?.asleep?'小镇休息中':current?.pose==='worry'?'回小镇看看我':over?labels[current?.pose]||'':'')
}
function feedback(value){
 clearTimeout(messageTimer);result=answers[value]||'';heroLabel();
 messageTimer=setTimeout(()=>{result='';heroLabel()},value==='finished'?9800:3300)
}
function clearBite(){
 bite=null;$('bite').hidden=true;root.classList.remove('prompt');clearTimeout(confirmTimer)
}
function setOptions(v){
 const reset=options?.mode!==v.mode||options?.scene!==v.scene;
 if(reset||(!options?.focus&&v.focus)||v.paused){result='';clearTimeout(messageTimer)}
 if(reset)current=null;
 options=v;$(v.role).hidden=false;
 for(const mode of ['pet','cabin'])root.classList.toggle(mode,v.mode===mode);
 root.classList.toggle('expanded',v.expanded);
 if(v.role==='post'){
  if(!$('glass').src)$('glass').src='seaglass.png';
  $('letter').hidden=!v.expanded;
  const [who,line]=Number.isInteger(v.note)?replies[v.note]:notices[v.note]||notices.sample;
  $('from').textContent=(Number.isInteger(v.note)?'回信 · ':'')+who;
  $('line').textContent=line;
  $('bottle').title=v.expanded?'折起信纸':'展开漂流瓶';
  $('bottle').setAttribute('aria-label',$('bottle').title);
  return
 }
 const bar=$(v.role).querySelector('nav'),pause=bar.querySelector('[data-act=pause]');
 pause.textContent=v.role==='view'?v.paused?'继续':'暂停':v.paused?'▷':'Ⅱ';
 pause.title=v.paused?'继续桌边显示与专注':'暂停桌边显示与专注';pause.setAttribute('aria-label',pause.title);
 if(v.role==='view'){
  $('spot').textContent=scenes[v.scene];
  weatherCaption();return
 }
 if(v.mode==='cabin'){if(!cabin.src)cabin.src='cabincut.png'}
 else if(cabin.hasAttribute('src'))cabin.removeAttribute('src');
 if(reset||v.paused||v.focus)clearBite();
 bar.querySelector('[data-act=switch]').textContent=v.mode==='pet'?'回屋':'出来';
 bar.querySelector('[data-act=cake]').disabled=!!v.focus||v.paused;
 if(v.focus)remaining=mins(v.focus.left||Math.max(0,v.focus.end-Date.now()));
 heroLabel()
}
function weatherCaption(){
 $('sky').textContent=options.paused?'桌边已暂停':current?.asleep?'小镇休息中':current?(current.night?'夜 · ':'昼 · ')+skies[current.sky]:'等待小镇'
}
function windowSky(g,v){
 const t=v.asleep||options.paused?0:performance.now()/1000,n=v.sky;
 g.save();g.translate(864,402);g.beginPath();g.rect(0,0,294,176);g.clip();
 const colors=['#fff3b41c','#f0faf866','#4675945a','#346b7970','#253769a8','#d2e4ece0','#171049c9','#081333d8','#a7374d74'];
 g.fillStyle=colors[n];g.fillRect(0,0,294,176);
 if(v.night&&n!==6){g.fillStyle='#07164699';g.fillRect(0,0,294,176)}
 if(v.night||n===6){
  g.fillStyle='#fff2be';g.fillRect(39,22,24,24);g.fillRect(35,26,32,16);
  for(let i=0;i<18;i++)g.fillRect(9+(i*131)%277,8+(i*89)%79,4,4)
 }
 if(n===6)for(let i=0;i<34;i++){
  g.fillStyle=i%2?'#70e7f970':'#7bfabc88';
  g.fillRect(9*i,12+10*Math.cos(t+3*i/8),9,23+8*Math.sin(i/8+t))
 }
 for(let i=0;i<13;i++){
  g.fillStyle=v.night?'#aae5fe88':'#eeffffbc';
  g.fillRect((t*12+i*249)%325-18,124+Math.sin(t+i)*3+(i*7)%46,11+7*(i%3),3)
 }
 if(n===2||n===4||n===7)for(let i=0;i<36;i++){
  const x=(i*179+Math.floor(t*22)*3)%329-15,y=(i*83+Math.floor(t*63)*4)%213-15;
  g.fillStyle='#e3f9ff91';g.fillRect(x,y,3,9);g.fillRect(x+2,y+9,3,7)
 }
 if(n===3||n===8)for(let i=0;i<12;i++){
  g.fillStyle=n===8?'#ffd6c4a0':'#efffffa0';
  g.fillRect((t*117+i*179)%376-48,31+(i*41)%95,22+i,3)
 }
 g.restore()
}
function drawCabin(v){
 if(!cabin.naturalWidth)return;
 const g=room,q=g.canvas.width/1536;
 g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,1536,1024);
 g.drawImage(cabin,0,0);
 if(v.night){
  g.save();g.globalCompositeOperation='source-atop';
  const shade=g.createLinearGradient(0,0,0,1024);
  shade.addColorStop(0,'#08204873');shade.addColorStop(.6,'#2530554d');shade.addColorStop(1,'#0e173333');
  g.fillStyle=shade;g.fillRect(0,0,1536,1024);g.restore()
 }
 windowSky(g,v);
 const sleeping=['nap','sleep'].includes(v.pose);
 const [x,y,width]=sleeping?[282,759,381]:v.pose==='fold'?[569,831,449]:v.pose==='wipe'?[948,748,437]:
  v.pose==='read'?[845,868,479]:v.pose==='watch'?[967,821,451]:[763,865,480];
 if(!sleeping){
  g.fillStyle='#071d4247';g.beginPath();g.ellipse(x,y-15,137,25,0,0,2*Math.PI);g.fill()
 }
 g.drawImage(stage,x-width/2,y-width*152/176,width,width*152/176)
}
function picture(v){
 if(v.still){if(current)current.asleep=v.asleep;heroLabel();if(options.role==='view')weatherCaption();return}
 const [w,h]=options.role==='view'?[240,136]:[264,228];
 if(!v.pixels||v.pixels.byteLength!==w*h*4)return;
 const pixels=new ImageData(new Uint8ClampedArray(v.pixels.buffer),w,h);
 const {pixels:_,...meta}=v;current=meta;
 if(options.role==='view'){lens.putImageData(pixels,0,0);weatherCaption();return}
 paint.putImageData(pixels,0,0);
 if(options.mode==='cabin')drawCabin(v);
 else{look.clearRect(0,0,352,304);look.drawImage(stage,0,0,352,304)}
 const food=$('figure').querySelector('[data-act=cake]');
 food.title=v.cake?'使用背包里的 1 块海莓蛋糕':'背包里没有海莓蛋糕';
 heroLabel()
}
function inside(x,y){
 if(!options||x<0||y<0||x>=innerWidth||y>=innerHeight)return false;
 if(options.role!=='figure')return true;
 // When the control strips appear the character makes room for them.
 // Hold the target while the pointer is crossing the transparent gap.
 if(bite||over&&(y<35||options.mode==='pet'&&x>innerWidth*.1&&x<innerWidth*.9&&y<innerHeight*.93))return true;
 const c=options.mode==='cabin'?room:look;
 const r=c.canvas.getBoundingClientRect();
 const u=Math.floor((x-r.left)*c.canvas.width/r.width),v=Math.floor((y-r.top)*c.canvas.height/r.height);
 if(!Number.isFinite(u)||!Number.isFinite(v)||u<0||v<0||u>=c.canvas.width||v>=c.canvas.height)return false;
 try{return c.getImageData(u,v,1,1).data[3]>22}catch{return true}
}
function hover(active){
 clearTimeout(leaveTimer);
 if(active===over||drag&&!active)return;
 if(!active){
  leaveTimer=setTimeout(()=>{
   if(drag)return;
   over=false;root.classList.remove('over');command('hover',false);heroLabel()
  },240);return
 }
 over=true;root.classList.add('over');command('hover',true);heroLabel()
}
const point=e=>[Math.round(e.screenX),Math.round(e.screenY)];
window.addEventListener('mousemove',e=>{
 if(!drag)hover(inside(e.clientX,e.clientY))
});
window.addEventListener('mouseleave',()=>hover(false));
window.addEventListener('pointerdown',e=>{
 if(e.button!==0||e.target.closest('button:not(#bottle)'))return;
 clearTimeout(waveTimer);hover(true);dropClick=false;
 const [x,y]=point(e);
 drag={id:e.pointerId,x,y,started:false,target:e.target};
 try{e.target.setPointerCapture?.(e.pointerId)}catch{}
});
window.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const [x,y]=point(e);
 if(!drag.started){
  if(Math.hypot(x-drag.x,y-drag.y)<4)return;
  drag.started=true;dropClick=true;root.classList.add('drag');command('down',[drag.x,drag.y])
 }
 command('move',[x,y])
});
function up(e){
 if(!drag||e.pointerId!==drag.id)return;
 if(drag.started){command('up');root.classList.remove('drag');setTimeout(()=>{dropClick=false},250)}
 drag=null;
 if(!inside(e.clientX,e.clientY))hover(false)
}
for(const name of ['pointerup','lostpointercapture','pointercancel'])window.addEventListener(name,up);
window.addEventListener('dblclick',e=>{
 if(dropClick||e.target.closest('button'))return;
 clearTimeout(waveTimer);command('back')
});
window.addEventListener('contextmenu',e=>{e.preventDefault();hover(true)});
window.addEventListener('click',e=>{
 if(dropClick){dropClick=false;return}
 const act=e.target.closest('[data-act]')?.dataset.act;
 if(act==='bite'){
  if(bite!==null)command('cake',bite);
  clearBite();return
 }
 if(act==='cake'){
  if(!current?.cake)return feedback('empty');
  command('cake');return
 }
 if(act){clearBite();command(act);return}
 if(options?.role==='figure'){
  clearTimeout(waveTimer);
  waveTimer=setTimeout(()=>command('wave'),310)
 }
});
on(v=>{
 if(v.type==='options')return setOptions(v);
 if(v.type==='park'){
  clearTimeout(leaveTimer);over=false;drag=null;dropClick=false;
  root.classList.remove('over','drag');clearBite();heroLabel();return
 }
 if(!options)return;
 if(v.type==='frame')picture(v);
 if(v.type==='remaining'){remaining=mins(v.ms);heroLabel()}
 if(v.type==='result')feedback(v.value);
 if(v.type==='confirm'){
  clearBite();bite=v.ticket;$('bite').hidden=false;$('bite').disabled=true;root.classList.add('prompt');
  setTimeout(()=>{if(bite===v.ticket)$('bite').disabled=false},250);
  confirmTimer=setTimeout(clearBite,4600)
 }
});
command('ready')
})()
