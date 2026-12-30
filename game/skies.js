// Four small seasons and a fictional sky for Whale World. Dates, nights,
// meals, safety and resident schedules always stay on the real game clock.
(()=>{
'use strict';
const MIN=60000,DAY=86400000,PERIOD=20*MIN;
const quarters=[
 ['春','树下系花','许愿树','wishing','照着花签挑三朵花，系上枝头。','心情变好，树上会留下花环。'],
 ['夏','码头花火','旧码头','dock','选一对喜欢的颜色，晚上来放烟花。','在岸边看一场自己的花火，心情变好。'],
 ['秋','枫叶下的海莓','海莓田','berry','从叶片与青果之间，找出成熟的海莓。','收下两颗海莓，可以带去烘焙。'],
 ['冬','初雪可可','小屋日记桌','table','挑好杯子，调一杯合心意的热饮。','喝完暖暖身子，补充饱食和体力。']
];
const phenomena=[
 ['full','满月','把圆月放在两根刻线正中。','那一轮月亮，像海水托起的一枚银币。'],
 ['eclipse','月食','找出月盘上暗红的弧边。','海上有片铜红，一点一点漫过月亮。'],
 ['meteor','流星雨','让刻线对准最亮的那颗流星。','几束光滑过去，海上也亮了一瞬。'],
 ['whale','鲸鱼座','把鲸鱼星座最亮的星星圈在中间。','原来这片星星连起来，刚好是一条鲸鱼。']
];
// The 8-night cycle is a story device, not an astronomical calculation.
const sequence=[3,2,3,0,1,3,2,0],tones=['珊瑚红','海蓝','蜜金','薄荷绿'],colors=['#ff8d7e','#74befa','#ffd466','#70e9d8'];
const K=()=>S.skies,day=t=>localDate(t),date=t=>day(t).slice(-5).replace('-','.'),shortTime=t=>date(t)+' '+timeLabel(t);
const rec=v=>v&&typeof v==='object'&&!Array.isArray(v);
const int=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
const stamp=t=>Number.isSafeInteger(t)&&t>=0&&t<=253402128000000;
const neighbor=id=>typeof id==='string'&&residentKeys.includes(id);
const name=id=>people[id]?.[0]||'街坊';
const clean=s=>typeof s==='string'&&/^bay:[a-z]+:[a-zA-Z0-9_-]{1,154}$/.test(s)?s:'';
const visible=()=>!paused&&!document.hidden&&!window.pcBackground&&!$('boarding');
const safety=()=>visible()&&pierReady()&&S.hp>15&&!resting&&!bedtime&&!S.slumber&&!dash&&!aiming&&!Number.isInteger(map.shelfIndex);
const quiet=()=>!K()?.effects||reducedSky.matches||prefs.softSky;
const keyAt=t=>{const d=new Date(t);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)};
const stampAt=(t,i=0)=>atMinute(t,720+1440*i);
const isNight=(t=clock())=>{const h=new Date(t).getHours();return h>=19||h<6};
const watchDay=(t=clock())=>stampAt(t,new Date(t).getHours()<6?-1:0);
const cycle=noon=>sequence[(keyAt(noon)%sequence.length+sequence.length)%sequence.length];
const modeToQuarter=t=>Math.floor((new Date(t).getMonth()+10)%12/3);
const phase=(t,s=K())=>s?.fast&&stamp(s.anchor)?Math.max(0,Math.floor((t-s.anchor)/PERIOD)):0;
function season(t=clock()){
 const s=K();
 return s?.fast&&int(s.start,4)?(s.start+phase(t,s))%4:modeToQuarter(t)
}
function untilFlip(t=clock()){
 const s=K(),d=new Date(t);
 if(s.fast)return s.anchor+(1+phase(t))*PERIOD;
 return +new Date(d.getFullYear(),d.getMonth()+3-((d.getMonth()+10)%3),1)
}
const easing=(a,b,x)=>{const y=clamp((x-a)/(b-a),0,1);return y*y*(3-2*y)};
function light(t=clock()){
 const d=new Date(t),h=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600+d.getMilliseconds()/3600000;
 const dawn=easing(4.75,7.25,h),set=easing(16.75,20.25,h);
 const dusk=4*(dawn*(1-dawn)+set*(1-set)),night=1-dawn+set;
 const arc=clamp((h-6)/12.5,0,1)*Math.PI;
 return {sun:Math.sin(arc)*(1-night),night,dusk,azimuth:-Math.cos(arc),morning:h<12,h}
}
function skyAt(t){
 if(skyTrial>=0&&t>=clock()&&t<skyUntil)return skies[skyTrial][0];
 return skies[naturalSky(t)][0]
}
const clear=v=>v==='晴'||v==='鲸歌极夜';
const canOut=(v=seaWeather())=>!wetSky(v)&&v!=='大风';
const seenTonight=(t=clock())=>K().views.some(z=>z.noon===watchDay(t));
const wentTogether=noon=>K().views.some(v=>v.noon===noon&&v.who!=='me');
const finished=(q,t=clock())=>K().done.some(z=>z.q===q&&day(z.at)===day(t));
const afterDinner=t=>new Date(t).getHours()===20;
const availableSlot=(due,id)=>neighbor(id)&&!(S.cool[id]>due)&&!pierMods.circle?.sick?.(id,due)&&
 (neighborStatus(id,due,true)==='散步'||afterDinner(due)&&neighborStatus(id,due,true)==='在家');
const oldClash=due=>!!(S.agenda?.dates?.some?.(d=>Math.abs(due-d.due)<30*MIN)||S.appointment&&Math.abs(due-S.appointment.due)<10*MIN);
const prime=noon=>atMinute(noon,19*60);
const endNight=noon=>atMinute(noon,1440+360);
const expired=(a,t=clock())=>!a||t>=a.end||t<a.at;
const due=(t=clock())=>{const a=K()?.invite;return !expired(a,t)&&a.due<=t};
const clashes=t=>!expired(K()?.invite)&&Math.abs(K().invite.due-t)<30*MIN;
function forecast(noon,party=false,t=clock()){
 const start=Math.max(t,prime(noon)),until=party?atMinute(noon,1260):endNight(noon);
 const result=[];
 for(let at=start;at<until;){
  let end=Math.min(Math.floor(at/600000)*600000+600000,until);
  if(skyTrial>=0&&at<skyUntil)end=Math.min(end,skyUntil);
  const v=skyAt(at);
  if(clear(v)){
   const prev=result.at(-1);
   if(prev?.end===at)prev.end=end;
   else result.push({due:at,end})
  }
  at=end
 }
 return result
}
function nextSlot(noon,id='',t=clock()){
 for(const z of forecast(noon,true,t)){
  let start=z.due;
  for(;z.end-start>=3*MIN;start=Math.floor(start/MIN)*MIN+MIN){
   const end=Math.min(z.end,atMinute(noon,new Date(start).getHours()===19?1200:1260));
   if(end-start>=3*MIN&&(!id||availableSlot(start,id))&&!oldClash(start))return {due:start,end}
  }
 }
}
function readInvite(a){
 if(!rec(a)||!neighbor(a.who)||![a.at,a.due,a.end,a.noon].every(stamp)||stampAt(a.noon)!==a.noon||
    a.due<prime(a.noon)||a.end>atMinute(a.noon,1260)||a.end<=a.due||a.at>a.due||a.due-a.at>10*DAY)return;
 return {who:a.who,at:a.at,due:a.due,end:a.end,noon:a.noon,source:clean(a.source)}
}
function readDone(v){
 if(!rec(v)||!int(v.q,4)||!stamp(v.at)||typeof v.note!=='string'||!v.note||v.note.length>108)return;
 return {q:v.q,at:v.at,note:v.note,fast:v.fast===true,source:clean(v.source)}
}
function readView(v){
 if(!rec(v)||!int(v.q,4)||!stamp(v.at)||v.noon!==watchDay(v.at)||!isNight(v.at)||cycle(v.noon)!==v.q||
    !['natural','trial','polar','trialpolar'].includes(v.sky)||v.who!=='me'&&!neighbor(v.who))return;
 return {q:v.q,at:v.at,noon:v.noon,sky:v.sky,who:v.who,source:clean(v.source)}
}
function readList(list,max,read,key){
 const out=[],keys=new Set();
 if(Array.isArray(list))for(const row of list.slice(0,max)){
  const v=read(row);
  if(!v||keys.has(key(v)))continue;
  keys.add(key(v));out.push(v)
 }
 return out
}
let journey=null,issuing=null,scene=null,proposal=null,manual=null,serial=0,bright=null,effect=null,reminded='',tickAt=0,lastPaint=0;
function init(){
 const v=rec(S.skies)?S.skies:{},s=S.skies={v:1,fast:false,start:modeToQuarter(clock()),anchor:clock(),effects:v.effects!==false};
 if(v.v===1&&v.fast===true&&stamp(v.anchor)&&int(v.start,4)&&v.anchor<=clock()){
  s.fast=true;s.start=v.start;s.anchor=v.anchor
 }
 s.done=readList(v.done,24,readDone,z=>day(z.at)+'-'+z.q);
 s.views=readList(v.views,24,readView,z=>z.noon+(z.who==='me'?'-me':'-party'));
 s.first=Array.from({length:8},(_,i)=>{
  const a=(i<4?readDone:readView)(v.first?.[i]);return a?.q===i%4?a:(i<4?s.done:s.views).find(z=>z.q===i%4)||null
 });
 s.invite=readInvite(v.invite);
 if(rec(v.fire)&&stamp(v.fire.at)&&clock()>=v.fire.at&&int(v.fire.a,4)&&int(v.fire.b,4)&&v.fire.a!==v.fire.b)
  s.fire={at:v.fire.at,a:v.fire.a,b:v.fire.b};
 journey=issuing=scene=proposal=manual=bright=effect=null;reminded='';tickAt=now+1300;
 if(!sheet.hidden&&sheet.dataset.open==='skies')main()
}

// Cast silhouettes onto the ground before the depth-sorted sprite pass.
// Occlusion and collision reservations stay with the original renderer.
const shadePaths={
 trunk:new Path2D('M-.13 0 L.13 0 L.13 .25 Q1 .34 .93 .64 Q.8 .9 0 1 Q-.82 .9 -.97 .59 Q-.9 .29 -.13 .25 Z'),
 house:new Path2D('M-1 0 L1 0 L1 .55 L.73 1 L-.73 1 L-1 .55 Z'),
 tower:new Path2D('M-1 0 L1 0 L.55 .7 L.78 .7 L.57 .87 L0 1 L-.57 .87 L-.78 .7 L-.55 .7 Z'),
 pole:new Path2D('M-.22 0 L.22 0 L.22 .58 L.83 .58 L.83 .89 L0 1 L-.83 .89 L-.83 .58 L-.22 .58 Z'),
 person:new Path2D('M-.31 0 L.31 0 L.55 .4 Q1 .62 .82 .8 Q0 1.23 -.82 .8 Q-1 .62 -.55 .4 Z')
};
const forms={tree:['trunk',16,38],lamp:['pole',5,28],tower:['tower',16,86],home:['house',38,56],shop:['house',38,56],
 hero:['person',10,35],npc:['person',9,33],traveler:['person',9,31],lodger:['person',9,31]};
function frameLight(){
 if(!K()?.effects)return;
 const t=clock(),slice=Math.floor(t/1000),dark=!!prefs.night;
 if(bright?.slice===slice&&bright.sky===weather&&bright.dark===dark&&bright.trial===skyTrial)return bright;
 const q=season(t);
 const v=light(t);
 if(weather==='鲸歌极夜'){v.sun=0;v.night=1;v.dusk=0}
 else if(!dark){v.night=0;v.dusk=0}
 return bright={...v,slice,sky:weather,q,dark,trial:skyTrial,nightId:cycle(watchDay(t)),wet:wetSky(),warm:clear(weather)}
}
function beam(){return frameLight()?.night}
function covers(x,y){
 const h=(hero.y+.84)*V;
 return !S.swim&&!lift&&!flight&&Math.abs((hero.x+.5)*T-x)<15&&y>h&&y-h<36
}
function shadows(objects){
 const f=frameLight();
 if(!f||f.night>.96||f.wet||mistSky())return;
 const strength=(1-f.night)*(.12+.07*Math.abs(f.azimuth))*(weather==='晴'?1:.56);
 const dx=-f.azimuth*(.76-.36*f.sun),dy=.1+.16*(1-f.sun);
 ctx.save();ctx.globalAlpha=strength;ctx.fillStyle=f.dusk>.35?'#453044':'#26394e';
 for(const o of objects){
  const shape=forms[o.type];
  if(!shape||o.type==='hero'&&(S.swim||resting||flight||lift))continue;
  const [key,width,height]=shape;
  ctx.save();ctx.transform(width,0,dx*height,dy*height,(o.cx+.5)*T,(o.fy+.84)*V);ctx.fill(shadePaths[key]);ctx.restore()
 }
 ctx.restore()
}
const crown=[[0,-36],[-9,-26],[7,-28],[0,-19]];
// Keep the seasonal canopy in nine tiny native-resolution stamps. The
// original wind transform still moves its leaves and blossoms together.
const leaves=new Map();
function foliage(s,k){
 const key=s*3+k;if(leaves.has(key))return leaves.get(key);
 const tile=document.createElement('canvas');tile.width=42;tile.height=50;
 const old=ctx;
 try{
  ctx=tile.getContext('2d');
  for(let i=0;i<crown.length;i++){
   const a=21+crown[i][0],b=45+crown[i][1],r=(k+i)%3;
   if(s===0){
    for(const [u,v] of [[0,0],[-4,4],[4,3]]){
     patch(a+u,b+v+1,'#d97183');patch(a+u,b+v,r===1?'#fff7e9':'#ffafcb');
     p(a+u,b+v,1,1,'#ffeea2')
    }
   }else if(s===2){
    oval(a,b+4,7,6,r===1?'#955233':'#b36232');
    oval(a,b+2,7,5,r===1?'#ed8b39':'#d8733b');oval(a-1,b,5,4,r===1?'#ffbf46':'#ed9f38');
    p(a-3,b-3,4,2,'#ffe085');p(a+1,b+1,3,1,'#ffc65e');p(a+3,b+4,2,2,'#fcb33c')
   }else if(s===3){
    oval(a,b+3,7,5,'#6aaaab');oval(a,b+1,7,4,'#b3d9e5');
    oval(a-1,b-1,6,3,'#e7f9ff');p(a-4,b-4,6,2,'#fffef1');
    p(a+3,b+2,2,3,'#cce9f7');p(a-5,b+2,2,2,'#d8edf8')
   }
  }
 }finally{ctx=old}
 leaves.set(key,tile);return tile
}
function windowsAt(type,a,b,amt){
 const alpha=ctx.globalAlpha*amt;
 if(type==='lamp'){
  if(covers(a,b))return;
  ctx.globalAlpha=alpha;lightPool(a,b-25,30,'#ffb94cd7');patch(a,b-25,'#ffffce');
  ctx.globalAlpha=alpha*.21;oval(a,b,12,4,'#ffdb8e')
 }else if(type==='home'||type==='shop'){
  for(const sign of [-1,1]){
   const c=a+25*sign;
   ctx.globalAlpha=alpha;lightPool(c,b-15,28,'#fba542d6');
   warmPane(c,b-15,type==='shop'?4:5)
  }
 }else if(type==='tower'){
  ctx.globalAlpha=alpha;lightPool(a,b-31,16,'#ffc957c0');p(a-2,b-36,4,8,'#fff3ae')
 }else{
  ctx.globalAlpha=alpha*.86;lightPool(a,b-17,24,'#ffcb688c')
 }
}
function after(o,x,y){
 if(map!==town||!K()?.effects||!bright)return;
 if(o.type==='tree'){
  const s=bright.q;
  if(s!==1)ctx.drawImage(foliage(s,(o.x+o.y)%3),x-21,y-45);
  else if(bright.night>.4&&(o.x+o.y)%3===0)patch(x+7+(quiet()?2:Math.sin(now/950)*5),y-16,'#fff793');
  if(o.id==='wishing'&&!s&&finished(0)){
   for(let j=0;j<9;j++){const i=j-4;patch(x+3*i,y-28-i*i*.34,j%2?'#ffe269':'#ff96ad')}
   p(x-2,y-29,5,3,'#fcba38');p(x-2,y-27,2,6,'#ea554d');p(x+1,y-27,2,4,'#ffb548')
  }
 }
 if(bright.q===3&&(o.type==='home'||o.type==='shop')){
  p(x-31,y-65,62,3,'#eefbfe');p(x-25,y-66,42,2,'#fafeff');p(x-18,y-63,8,3,'#dbf2ff')
 }
 if(bright.night>.06&&(o.type==='lamp'||maps[o.id]&&pierMods.shops?.lit?.(o.id)!==false)){
  ctx.save();windowsAt(o.type,x,y,easing(.06,.68,bright.night));ctx.restore()
 }
}
function warmPane(x,y,h){
 p(x-5,y-5,5,h,'#ffcb75');p(x+1,y-5,5,h,'#ffd38b');
 p(x-5,y+1,5,5,'#ffe397');p(x+1,y+1,5,5,'#ffcb71');
 p(x-4,y-4,2,3,'#fff1ad')
}
function wash(objects,w,h,z){
 const f=bright;
 if(!K()?.effects||!f)return false;
 const x=-ox/z,y=-oy/z,width=w/z+2,height=h/z+2;
 ctx.save();
 if(f.dusk>.005&&f.warm){
  const gradient=ctx.createLinearGradient(x,y,x+.34*width,y+height);
  gradient.addColorStop(0,f.morning?'#ffa6a7':'#c95057');gradient.addColorStop(.68,'#ffb454');gradient.addColorStop(1,'#fbe498');
  ctx.globalAlpha=f.dusk*.19;ctx.fillStyle=gradient;ctx.fillRect(x-1,y-1,width,height)
 }
 if(f.night>.005){
  const moon=f.nightId===0||f.nightId===1;
  const top=f.nightId===1?'#391941':'#152052';
  const gradient=ctx.createLinearGradient(x,y,x+width*.2,y+height);
  gradient.addColorStop(0,top);gradient.addColorStop(.56,'#1b2c61');gradient.addColorStop(1,'#0b2348');
  ctx.globalAlpha=f.night*(f.wet?.25:f.sky==='鲸歌极夜'?.23:moon?.34:.39);
  ctx.fillStyle=gradient;ctx.fillRect(x-1,y-1,width,height);
  if(f.warm){
   ctx.globalAlpha=f.night*(moon?.28:.12);
   lightPool(x+.25*width,y+.18*height,.73*height,f.nightId===1?'#ff9666a8':'#b1dcffbd')
  }
 }
 ctx.restore();return true
}
function burst(x,y,t,n,color){
 if(t<0||t>2.15)return;
 const rise=Math.max(0,.48-t);
 if(rise>0){
  const a=y+rise*rise*280;
  ctx.globalAlpha=.88;lightPool(x,a,9,'#ffeab3c4');patch(x,a,'#fffed2');p(x,a+3,1,10,color);
  return
 }
 t-=.48;
 const radius=36*(1-Math.exp(-t*3.6)),fall=t*t*12;
 ctx.globalAlpha=Math.min(.95,4*t,1.65-t);
 lightPool(x,y,Math.max(14,49-t*11),color+'6e');
 ctx.strokeStyle=color;ctx.lineWidth=1.35;ctx.beginPath();
 for(let i=0;i<n;i++){
  const angle=i*Math.PI*2/n,u=Math.cos(angle),v=Math.sin(angle),m=i%2===0?1:.78;
  const a=x+radius*u*m,b=y+radius*v*m+fall;
  ctx.moveTo(a,b);ctx.lineTo(a-u*9,b-v*9-fall*.2);
  patch(a,b,'#fffbc7');p(a-2*u,b-2*v,2,2,color);
  if(i%2===0)p(x+radius*u*.42,y+radius*v*.42+fall,2,2,'#fff3b0')
 }
 ctx.stroke()
}
function air(w,h,z){
 if(!K()?.effects||!bright||quiet()&&!effect)return;
 const f=bright;
 ctx.save();ctx.setTransform(density,0,0,density,0,0);
 if(!quiet()&&!f.wet&&f.q!==1&&f.sky!=='大风'){
  const n=clamp(Math.round(w*h/3700),12,72),snow=f.q===3;
  for(let i=0;i<n;i++){
   const a=(now*.00045+i*7.2),u=seed(i,31),v=seed(i,64);
   const x=(u*(w+22)+now*(snow?.004:.011)+Math.sin(a)*8)%(w+22)-9;
   const y=(v*(h+4)+now*(snow?.017:.022)*(1.1+u))%(h+4)-2;
   const col=snow?'#f6faffce':f.q?'#e38126d8':'#ffbdcddd';
   p(x,y,snow?1:2,1,col);
   if(i%3===0)p(x+Math.cos(a),y+1,1,1,snow?'#cbeaffbb':f.q?'#ffb238c9':'#fff2f1c0')
  }
 }
 if(effect&&map===town&&now<effect.end&&f.q===1&&!f.wet){
  const t=(now-effect.start)/1000;
  const x=ox+(places.dock.gx+.5)*T*z,y=oy+(places.dock.gy+.3)*V*z;
  if(x>-36&&x<w+36&&y>-36&&y<h+36){
   const still=quiet(),top=clamp(y-103,h*.29,h*.62);
   ctx.globalAlpha=still?.22:Math.min(1,t,(effect.end-now)/900)*.24;p(0,0,w,h,'#12152d');
   for(let i=0;i<(still?2:6);i++){
    const u=x+(i%2?-40:38)+Math.sin(i*9)*15;
    burst(clamp(u,38,w-38),top+17*(i%3),still?1.07:t-i*1.37,24,colors[i%2?effect.a:effect.b])
   }
  }
 }
 ctx.restore()
}

// The observatory is an illustration on paper. It never alters weather,
// local time or the state of a sky event at the real lighthouse.
const stars=[[-75,0],[-44,-11],[-20,-8],[11,1],[36,8],[59,-8],[52,-34],[69,-21],[88,-41],[73,-10],[64,9],[27,28],[-9,27],[-31,22],[-43,40],[-44,17],[-64,11]];
const focal=noon=>Math.round(28+seed(keyAt(noon),13)*41);
const mix=(a,b,f)=>'rgb('+a.map((v,i)=>Math.round(v*(1-f)+b[i]*f)).join(',')+')';
function dome(q,noon,focus=false,night=true){
 return '<canvas width="640" height="332" id="skDome" data-type="'+q+'" data-noon="'+noon+'" data-focus="'+Number(focus)+'" data-night="'+Number(night)+'" role="img" aria-label="'+(night?phenomena[q][1]+'的海边星空':'灯塔的光影示意')+'"></canvas>'
}
function paint(force=false){
 const el=$('skDome');
 if(!el||!force&&(quiet()||now-lastPaint<84))return;
 lastPaint=now;
 const c=el.getContext('2d'),nightOnly=el.dataset.night==='1',q=+el.dataset.type,noon=+el.dataset.noon;
 const t=quiet()?930:now,at=nightOnly?atMinute(noon,1280):atMinute(noon,+$('skDial').value);
 const f=light(at),a=f.night,focus=el.dataset.focus==='1';
 const x=focal(noon)*6.4,y=123;
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))};
 const disc=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()};
 const segment=(x,y,x1,y1,color,width=1.5)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.strokeStyle=color;c.lineWidth=width;c.stroke()};
 const gradient=(top,bottom,y1=0,y2=332)=>{const v=c.createLinearGradient(0,y1,0,y2);v.addColorStop(0,top);v.addColorStop(1,bottom);return v};
 const glow=(x,y,r,col)=>{const v=c.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,col);v.addColorStop(1,col.slice(0,7)+'00');disc(x,y,r,v)};
 c.save();
 rect(0,0,640,332,gradient(mix([73,169,215],[8,23,65],a),mix([242,247,218],[64,106,143],a),0,246));
 if(f.dusk>.01){
  c.globalAlpha=f.dusk*.86;rect(0,0,640,246,gradient('#763f8200','#ff8a51',10,246));c.globalAlpha=1
 }
 if(f.night<.98){
  const sx=320+f.azimuth*272,sy=240-f.sun*184;
  c.globalAlpha=1-f.night;glow(sx,sy,95,'#ffe287ea');disc(sx,sy,28,'#fff4b7');c.globalAlpha=1
 }
 if(a>.01){
  for(let i=0;i<115;i++){
   const u=seed(i,21)*640,v=seed(i,58)*237;
   c.globalAlpha=(.59+.28*Math.sin(t*.0018+i))*a;
   if(i%7===0){rect(u-3,v,8,2,'#ffffb5');rect(u,v-3,2,8,'#ffffb5')}
   else rect(u,v,2,2,'#f3f8ff')
  }
  c.globalAlpha=a;
  if(q===0||q===1){
   glow(x,y,q?73:129,q?'#e9795380':'#fff2bee0');
   disc(x,y,40,'#ffedbd');disc(x-4,y-3,34,'#fff5d9');
   for(let i=0;i<10;i++)disc(x-20+seed(i,77)*41,y-15+seed(i,81)*33,1+seed(i,33)*6,'#c9a16d42');
   if(q===1){
    c.save();c.beginPath();c.arc(x,y,40,0,Math.PI*2);c.clip();
    disc(x-18+4*Math.sin(t/6200),y-7,46,gradient('#241932','#b84535',y-32,y+38));c.restore()
   }
  }else if(q===2){
   for(let i=0;i<9;i++){
    const u=(t/2400+i*.69)%1,xx=x+seed(i,12)*438-171-u*120,yy=15+seed(i,26)*74+u*112;
    c.globalAlpha=a*Math.sin(Math.PI*u);const tail=c.createLinearGradient(xx,yy,xx+78,yy-61);
    tail.addColorStop(0,'#fffada');tail.addColorStop(1,'#ffe2ac00');segment(xx,yy,xx+78,yy-61,tail,3);disc(xx,yy,3,'#fffdd3')
   }
   c.globalAlpha=a;glow(x,y,26,'#ffd67dd9');disc(x,y,5,'#fff7cf');segment(x,y,x+92,y-62,'#fad18a66',2)
  }else{
   for(let i=0;i<stars.length;i++){
    const p=stars[i],r=stars[(i+1)%stars.length];
    segment(x+p[0],y+p[1],x+r[0],y+r[1],'#ffdaa2c7',1.6);disc(x+p[0],y+p[1],2.5,'#fce8b3')
   }
   segment(x-20,y-8,x,y,'#ffefaf');segment(x,y,x+27,y+28,'#ffefaf');
   glow(x,y,22,'#ffdc79');disc(x,y,4,'#fffdd3')
  }
  if(focus){c.strokeStyle='#ffda89';c.lineWidth=1.4;c.beginPath();c.arc(x,y,9,0,Math.PI*2);c.stroke()}
 }
 c.globalAlpha=1;
 rect(0,240,640,92,gradient(mix([72,176,200],[29,68,108],a),mix([37,127,160],[9,35,66],a),240,332));
 for(let i=0;i<92;i++){
  const level=seed(i,3),u=seed(i,13)*640+Math.sin(i+t/1300)*6,v=241+level*90;
  rect(u,v,6+seed(i,47)*35,2,i%4===0?'#9dd5d556':'#b0d6ff26')
 }
 const ref=a>.5?x:320+f.azimuth*270;
 for(let i=0;i<19;i++)rect(ref+Math.sin(i*68+t/830)*i*1.5-15,242+i*4.8,17+Math.sin(i*119+t/600)*7,2,i%3?'#ffc98595':'#fff4cdc0');
 const rock=mix([53,110,125],[8,32,54],a);
 for(let i=0;i<83;i++){
  const u=8*i,height=17+8*Math.sin(i/7)+10*seed(i,91);
  if(i<22||i>68)rect(u,245-height,9,height+4,rock)
 }
 const b=76;
 for(let i=0;i<74;i++)rect(b-12-i*.075,160+i,24+i*.15,1,i%30<12?'#da6d5a':'#ffdfa6');
 rect(b-16,138,32,25,'#142e49');rect(b-11,142,22,16,'#ffda7f');
 for(let i=0;i<8;i++)rect(b-2*i,123+2*i,4*i+1,2,'#e67560');
 rect(b-21,159,42,5,'#0e2f50');rect(b-4,206,8,20,'#163454');
 if(a>.1){
  c.globalAlpha=a;glow(b,150,35,'#ffdc87');
  const p=280+Math.sin(t/1500)*7;c.beginPath();c.moveTo(b,151);c.lineTo(p,128+Math.sin(t/3100)*31);c.lineTo(p,164+Math.sin(t/3100)*31);c.closePath();c.fillStyle='#ffdf9138';c.fill();c.globalAlpha=1
 }
 if(focus){
  const p=+$('skFind').value*6.4,close=Math.abs(x-p)<=19.3;
  const col=close?'#70ffd6':'#f0fbff';
  c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.arc(p,y,41,0,Math.PI*2);c.stroke();
  for(const i of [-1,1]){
   segment(p+i*24,y,p+i*52,y,col,2.5);
   segment(p,y+i*24,p,y+i*52,col,2.5)
  }
  $('skGuide').textContent=close?'星光落在刻线里了，记下这一刻吧。':p<x?'亮点在右边，向右转一点。':'亮点在左边，向左转一点。'
 }
 c.restore()
}

// All transient work is owned by this exact pier stop. An interrupted walk
// never claims an arrival or a reward. An invitation stays in the notebook.
const owns=a=>!!a&&todo.at(-1)?.type==='pierStop'&&todo.at(-1)?.data===a;
const holding=()=>!!journey, busy=id=>id!=='me'&&journey?.who===id;
const known=id=>neighbor(id)&&!!(S.familiar?.[id]||S.bond[id]>=2);
const label=id=>busy(id)?journey.phase==='scene'?'在灯塔看星星':'去灯塔赴约':'';
// After dinner only the accepted partner may briefly leave her house.
// The normal street/door logic releases a walkable tile. No coordinates
// or timetable values are overridden for any other resident.
function lateWalk(id,t=clock()){
 return busy(id)&&journey.mode==='pair'&&K().invite?.who===id&&due(t)&&afterDinner(t)&&!pierMods.circle?.sick?.(id,t)
}
function leavingHome(a){
 const o=places[a.who],t=clock();
 return a.phase==='walk'||a.phase==='wait'?afterDinner(t)&&availableSlot(t,a.who)&&!!o&&
  (o.indoors||o.commute||goingHome(o))&&!o.topple&&!o.seek&&!pierBusy(a.who,'skies')&&
  !pierMods.shops?.duty?.(a.who)&&guest?.id!==a.who:false
}
function readyFriend(id){
 const o=places[id];
 return !!o&&neighbor(id)&&actorPresent(o)&&!goingHome(o)&&!o.indoors&&!o.commute&&!o.seek&&!o.topple&&!(o.surprised>now)&&
   !(o.greetUntil>now)&&availableSlot(clock(),id)&&!pierBusy(id,'skies')&&!pierMods.shops?.duty?.(id)&&
   !S.travel.list.some(v=>v.talking===id&&v.wait>clock())
}
function step(o){
 if(!busy(o.id)||!readyFriend(o.id))return false;
 const p=places.tower;
 pierStepTo(o,p.gx,p.gy,2.12,true);return true
}
function together(a){
 if(a.who==='me')return true;
 const o=places[a.who];return !!o&&map===town&&actorPresent(o)&&!o.walk&&pierMeetingSpot(hero.x,hero.y,o.x,o.y)
}
function release(id){
 if(id==='me')return;
 const o=places[id];
 if(o&&!o.indoors&&!goingHome(o)&&!o.commute&&!pierBusy(id,'skies')&&Math.hypot(o.x-o.homeX,o.y-o.homeY)>2){
  o.aidHome=true;strollReturns.set(o,{x:o.homeX,y:o.homeY})
 }
}
function interrupt(){
 const a=journey;journey=scene=null;
 if(!a)return;
 if(owns(a)){todo=[];path=[];walking=false;action=''}
 if(a.line&&action===a.line)action='';
 if(a.pose&&livingMoment===a.pose)livingMoment=null;
 release(a.who)
}
function suspend(){
 const active=journey||proposal;
 interrupt();proposal=null;effect=null;
 if(active&&!sheet.hidden&&sheet.dataset.open==='skies')main('回来后再选一次吧，已经约好的观星时间会保留。')
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
function conflict(){
 return !safety()||!sheet.hidden&&sheet.dataset.open!=='skies'||S.energy<16||fullness()<17||dayRoute||dayScene||meeting||visit||
    waitingResult||rushGoal||thinking||outing||huntTarget||personalTrip||letterRoute||solace||humming||fishing||roadAir||pierMods.agenda?.holding?.()
}
function reason(a){
 if(!a||a.at>clock())return '时间有变化，请重新出发。';
 if(conflict())return '先安顿好溟月，等手头的事忙完再来。';
 const t=clock(),v=seaWeather();
 if(a.mode==='season'){
  if(season()!==a.q||a.calendar!==day(t))return '日期或季节变了，回来看看现在能参加的活动。';
  if(finished(a.q))return '这项活动今天已经完成。';
  if((a.q!==3||map!==home)&&!canOut(v))return '风雨大，等天晴了再出门吧。';
  return ''
 }
 if(!isNight()||watchDay(t)!==a.noon||cycle(a.noon)!==a.q)return '观测的夜晚已过，等下次星光。';
 if(!clear(v))return '云层挡住了星光。天气转好后再回来吧。';
 if(a.who!=='me'){
  const z=K().invite;
  if(!z||z.at!==a.key||z.who!==a.who||z.noon!==a.noon||!due(t))return '观星时间变了，请核对邀约。';
  if(oldClash(z.due))return '还有另一份约定，先处理原来的邀约吧。';
  if(!readyFriend(z.who)&&!leavingHome(a))return name(z.who)+'还走不开。约定时间内可以再来。'
 }
 return ''
}
function launch(mode,q){
 const t=clock(),b=mode==='pair'?K().invite:null;
 const a={mode,q,at:t,time:t,calendar:day(t),noon:watchDay(t),who:b?.who||'me',key:b?.at,
   target:mode==='season'?quarters[q][3]:'tower',phase:'walk',id:++serial};
 const err=reason(a);
 if(err||mode==='pair'&&!b)return main(err||'已经没有这份邀约了。');
 if(journey||walking||todo.length||path.length)return main('先停稳再出发，原来的路线会让给你。');
 if(prefs.model==='hd'){
  const pose=mode!=='season'?'think':q===1?'smile':q===3?'mug':'';
  if(pose)livingLoad(pose)
 }
 issuing=a;proposal=null;
 try{
  pierGuide('skies',a.target,a,mode==='season'?quarters[q][2]:'灯塔观星台');
  if(owns(a)&&walking)journey=a;
  if(journey===a&&lateWalk(a.who)&&places[a.who].indoors)places[a.who].nextWalk=now+400
 }finally{issuing=null}
}
function arrive(o){
 const a=o.data;
 if(!a||a!==journey&&a!==issuing||a.phase!=='walk')return;
 journey=a;
 const why=reason(a);
 if(why||!pierHere(a.target,.22)||path.length||todo.length)return stop(why||'走到目标前才能参加。');
 hero.face='back';a.phase='wait';a.since=clock();stopAt=now+3000;
 if(!together(a)){
  action=a.line='等'+name(a.who)+'来观星';show('到灯塔了。'+name(a.who)+'还在路上。',4400)
 }else startScene(a)
}
function startScene(a){
 if(prefs.model==='hd'){
  const pose=a.mode!=='season'?'think':a.q===1?'smile':a.q===3?'mug':'';
  if(pose)livingLoad(pose)
 }
 a.phase='scene';action=a.line=a.mode==='season'?quarters[a.q][1]:'仰望星空';
 const r=keyAt(a.at),i=Math.floor(seed(r,2)*3);
 scene={id:a.id,rev:0,selected:[],goal:[i,(i+2)%3,(i+1)%3],mug:r%3,level:1+Math.floor(seed(r,7)*4),
    tiles:[0,1,2,3,4,5].sort((u,v)=>seed(u,r,5)-seed(v,r,5)),heat:2,focus:focal(a.noon)>50?24:76};
 if(a.mode==='season'&&a.q===1&&K().fire)scene.selected=[K().fire.a,K().fire.b];
 if(a.who!=='me'){
  const o=places[a.who];o.face=o.x<hero.x?'right':'left';speak(a.who,'我来了。星图借你，找找最亮的那一点。',4600)
 }
 renderScene()
}
function stop(text){
 const on=sheet.dataset.open==='skies'&&!sheet.hidden;
 interrupt();
 if(!text||!visible())return;
 if(on)main(text);else if(sheet.hidden&&!healthState())show(text,5300)
}
function tick(){
 if(!K())return;
 if(!visible()){if(journey||proposal)suspend();return}
 const t=clock(),a=journey;
 if(a){
  const why=reason(a);
  if(why||t<a.time||t-a.time>6500)return stop(why||'刚才暂停了，回来后再试吧。');
  a.time=t;
  if(a.phase==='walk'){
   if(!walking||!owns(a)||!sheet.hidden)return stop();
   if(t-a.at>4*MIN)return stop('路口不通，稍后再试。')
  }else if(!pierHere(a.target,.22))return stop();
  else if(a.phase==='wait'){
   if(!sheet.hidden)return stop();
   if(together(a))startScene(a);
   else if(t-a.since>3*MIN)return stop('伙伴还没有到，约定时间里可以再去。')
  }else if(a.phase==='scene'){
   if(sheet.hidden||sheet.dataset.open!=='skies'||!$('skScene'))return stop();
   if(!together(a))return stop('等到两个人都在灯塔前，再一起看。')
  }
 }
 if(!sheet.hidden&&sheet.dataset.open==='skies')paint();
 if(now<tickAt)return;
 tickAt=now+1000;
 if(effect&&now>=effect.end)effect=null;
 if(sheet.dataset.open==='skies'&&!sheet.hidden&&$('skLive')&&$('skLive').dataset.key!==fingerprint()){
  const top=sheet.scrollTop;manual==='stars'?starMenu():main();sheet.scrollTop=top
 }
 if(!a&&due()&&sheet.hidden&&!walking&&!conflict()&&!S.appointment&&now>=hintEnd&&reminded!==K().invite.source+'-'+K().invite.at){
  reminded=K().invite.source+'-'+K().invite.at;show('和'+name(K().invite.who)+'看星星的时间到了。点时钟打开四季星历。',6200)
 }
}
const privateEntry=(kind,key,title,body,place,who='me',source='')=>bayEvent({kind,key,title,body,place,scope:'private',actors:who==='me'?['hero']:['hero',who],source});
const summerNight=()=>new Date(clock()).getHours()>=19&&new Date(clock()).getHours()<22;
function goodScene(key){
 const a=journey,v=scene;
 if(!v||!a||key!==v.id+'-'+v.rev||a.id!==v.id||a.phase!=='scene'||!$('skScene'))return false;
 const err=reason(a);
 if(err||!pierHere(a.target,.22)||!together(a)){stop(err||'到现场，等伙伴到齐再记下来。');return false}
 return true
}
function completeSeason(a,v){
 const q=a.q,s=K(),at=clock(),sel=v.selected,evt=quarters[q];
 let note;
 if(q===0){
  if(sel.join()!==v.goal.join())return renderScene('先按花签的顺序把三朵花都找齐。');
  note='按花签的颜色系了一圈小花，春风吹来时，愿望也摇了一下。';mood(5);playPose('wave',3700)
 }else if(q===1){
  if(sel.length!==2||sel[0]===sel[1])return renderScene('选两种不同的烟花颜色。');
  if(!summerNight()){
   s.fire={at,a:sel[0],b:sel[1]};interrupt();save();return main('配色夹进手账了。夏季 19:00 到 21:59 到旧码头，亲手点亮花火。')
  }
  note=tones[sel[0]]+'和'+tones[sel[1]]+'的烟花在码头上方一齐绽开。';delete s.fire;
  effect={start:now,end:now+9500,a:sel[0],b:sel[1]};mood(6);if(livingReady('smile'))showLivingPose('smile',4600);else playPose('wave',2600)
 }else if(q===2){
  if(sel.length!==2||!sel.includes(0)||!sel.includes(1))return renderScene('找出两颗深紫色的成熟海莓。');
  S.berry+=2;count('berry');note='翻开枫叶，摘下两颗熟透的海莓。带回去做点心吧。';playPose('gather',3500)
 }else{
  if(sel[0]!==v.mug||v.heat!==v.level)return renderScene('再看一眼溟月留下的杯子和甜度。');
  nourish(10);note='在小屋里捧起一杯暖可可，等杯沿上最后一缕白雾消失。';if(livingReady('mug'))showLivingPose('mug',3700);else playPose('sit',2600)
 }
 const source=privateEntry('solstice','done-'+day(at)+'-'+q+'-'+(s.fast?'fast':'real'),evt[1],note,a.target);
 const line={q,note,at,fast:s.fast,source};s.done.unshift(line);s.done=s.done.slice(0,24);s.first[q]??=line;
 interrupt();closePanel();S.thought=note;recordDay(note,'solstice');keep('me',note);save();show(note,5400)
}

function completeView(a,v){
 if(Math.abs(focal(a.noon)-v.focus)>3)return renderScene('亮点还在刻线外面，慢慢转动望远镜。');
 const s=K(),q=a.q,at=clock(),noon=a.noon,who=a.who,pair=who!=='me';
 if(pair?wentTogether(noon):seenTonight())return stop('这个夜晚的观测已经记下了。');
 const trial=skyTrial>=0&&at<skyUntil,polar=seaWeather()==='鲸歌极夜';
 const sky=polar?(trial?'trialpolar':'polar'):trial?'trial':'natural';
 const body=(pair?'和'+name(who)+'在灯塔前':'在灯塔前')+'看到了'+phenomena[q][1]+'。'+phenomena[q][3]+(trial?'（体验天气）':'');
 const source=privateEntry('skywatch','seen-'+day(noon)+'-'+phenomena[q][0]+'-'+who+'-'+sky,
   '星图上的'+phenomena[q][1],body,'tower',who,pair?s.invite?.source:'');
 const line={at,noon,q,who,sky,source};s.views.unshift(line);s.views=s.views.slice(0,24);s.first[q+4]??=line;
 if(pair){
  delete s.invite;bond(who,2);keep(who,'和溟月在灯塔看了'+phenomena[q][1]+'。');
  speak(who,'这片星光我会记住的。',4800);relationTick.at=now+7000
 }
 mood(3);interrupt();closePanel();if(livingReady('think'))showLivingPose('think',3900);else playPose('write',2300);S.thought=body;recordDay(body,'skywatch');keep('me',body);save();show(body,6200)
}
function offerReason(z){
 if(!z||!known(z.who))return '先和街坊说说话，熟悉后再来邀请。';
 if(wentTogether(z.noon))return '这晚已经和伙伴看过星星。';
 if(z.noon<watchDay()||z.noon>stampAt(watchDay(),7))return '请在未来八个夜晚中选一天。';
 if(!availableSlot(z.due,z.who)||S.cool[z.who]>clock())return name(z.who)+'那时还不方便，等空闲再约。';
 const t=clock(),start=Math.max(t,z.due);
 if(start+2*MIN>z.end||oldClash(start))return '可见时间太短，或和别的约定重叠了。请再选一次。';
 const v=forecast(z.noon,true,t);
 if(!v.some(a=>a.due<=start&&a.end>=z.end))return '能见度预报有变化，请再看看星历。';
 return ''
}
function draft(noon,id){
 const slot=nextSlot(noon,id),old=K().invite;
 if(!slot)return friends(noon,'今晚暂时没有合适的空档。');
 const a={...slot,who:id,noon,former:old?.at,born:clock(),stamp:++serial};
 const why=offerReason(a);if(why)return friends(noon,why);
 proposal=a;
 const msg='「'+shortTime(a.due)+' 到 '+timeLabel(a.end)+'，在灯塔前一起看'+phenomena[cycle(noon)][1]+'。我有空，等你确认。」';
 page('stars',card(face(id),name(id)+'的回信',msg,primary('yes/'+a.stamp,'确认相约')+button('friends/'+noon,'再想想'),true)+
  note(old?'确认后会替换 '+date(old.noon)+' 和'+name(old.who)+'的原约。':'确认后才写入星历。约定当天需要你主动出发，没来不扣信任。'))
}
function answer(key){
 const a=proposal,t=clock();
 if(!a||String(a.stamp)!==key)return;
 proposal=null;
 const s=K(),old=s.invite;
 if(a.former!==old?.at||t<a.born||t-a.born>5*MIN)return starMenu('草稿已经过期，重新商量一次吧。');
 const why=offerReason(a);if(why)return friends(a.noon,why);
 const z={at:t,noon:a.noon,due:Math.max(a.due,t),end:a.end,who:a.who};
 const text=shortTime(z.due)+'，和'+name(z.who)+'约好在灯塔前看'+phenomena[cycle(z.noon)][1]+'。';
 z.source=privateEntry('skyinvite','invite-'+z.at+'-'+z.who,old?'观星改期':'观星约定',text,'tower',z.who,old?.source||'');
 s.invite=z;save();starMenu(text)
}
function revoke(token){
 const a=K().invite;
 if(!a||String(a.at)!==token)return;
 privateEntry('skyinvite','cancel-'+a.at+'-'+a.who,'放下观星约定','划掉了 '+shortTime(a.due)+' 的灯塔约定。','tower',a.who,a.source);
 delete K().invite;save();starMenu('这一晚先不约，以后还可以再写信。')
}
// Individual atlas windows follow the measured transparent gutters. This
// retains the whale's nose, the tripod legs and the atlas bookmark.
const windows=[
 [13,37,303,325],[331,18,606,326],[625,36,935,322],[967,12,1243,326],
 [13,342,306,625],[323,340,610,625],[624,374,944,619],[965,350,1223,626],
 [14,639,295,920],[327,639,611,922],[648,635,925,915],[937,643,1240,916],
 [8,923,305,1244],[315,926,612,1243],[612,953,938,1231],[945,968,1243,1219]
];
function icon(i){
 const [x,y,r,b]=windows[i],w=r-x,h=b-y,l=Math.max(w,h),pct=k=>(k*100).toFixed(3)+'%';
 return '<span class="skStamp" aria-hidden="true"><i style="width:'+pct(w/l)+';height:'+pct(h/l)+';background-size:'+pct(1254/w)+' '+pct(1254/h)+';background-position:'+pct(x/(1254-w))+' '+pct(y/(1254-h))+'"></i></span>'
}
const button=(k,t,kind='option')=>btn('skies'+(k?'/'+k:''),t,kind),primary=(k,t)=>button(k,t,'major');
const row=t=>t?'<div class="skRow">'+t+'</div>':'';
const note=t=>'<p class="skHelp">'+esc(t)+'</p>';
const alert=t=>t?'<div role="status" class="skAlert">'+esc(t)+'</div>':'';
const face=id=>'<canvas data-actor="'+id+'" width="96" height="96"></canvas>';
const card=(pic,title,desc='',options='',deep=false)=>'<article class="skCard'+(deep?' skOcean':'')+'"><header>'+pic+
 '<div><b>'+esc(title)+'</b>'+(desc?'<small>'+esc(desc)+'</small>':'')+'</div></header>'+row(options)+'</article>';
const h3=t=>'<h3>'+esc(t)+'</h3>';
const stampSet=(offset=0)=>'<div class="skSet">'+Array.from({length:4},(_,i)=>{
 const n=offset+i,v=K().first[n];
 return '<div class="'+(v?'skInk':'skPale')+'">'+icon(offset?i+8:i)+'<b>'+(offset?phenomena[i][1]:quarters[i][0])+'</b><small>'+(v?date(v.at):'待收集')+'</small></div>'
}).join('')+'</div>';
function page(tab,html,text=''){
 manual=tab;
 const tabs=[['','四季'],['stars','星历'],['dial','光影'],['book','图鉴']];
 const nav=tabs.map(([k,v])=>button(k,v,k===tab?'picked':'option')).join('');
 openPanel('四季星历','<section class="skPage"><nav>'+nav+'</nav>'+alert(text)+html+
  '<footer>'+btn('sky','天气手账')+btn('days','小镇日历')+'</footer></section>','skies');
 sheet.querySelector('.skPage nav .picked')?.setAttribute('aria-current','page')
}
function link(){
 const q=season(),invite=K()?.invite;
 const line=due()?'和'+name(invite.who)+'看星星的时间到了':quarters[q][1]+' · '+date(watchDay())+' 夜有'+phenomena[cycle(watchDay())][1];
 return button(due()?'stars':'',icon(due()?15:q)+'<span><b>四季星历</b><small>'+esc(line)+'</small></span><em>›</em>','skLink')
}
function fingerprint(){return [day(clock()),Math.floor(clock()/MIN),season(),seaWeather(),Number(due()),Number(expired(K().invite))].join('-')}
const live=()=>'<i hidden id="skLive" data-key="'+fingerprint()+'"></i>';
function main(text=''){
 proposal=null;
 const s=K(),q=season(),[seasonName,title,place,,how,gain]=quarters[q];
 const p=q===1&&s.fire?'配色已收好。'+tones[s.fire.a]+'和'+tones[s.fire.b]+'，等一个夏夜。':how;
 const f=finished(q);
 const invitation=due()?pairCard():'';
 const body=live()+invitation+card(icon(q),seasonName+' · '+title,place+'　'+p,
  f?button('book','今天已完成 · 看印记'):primary('take/'+q,q===1&&!summerNight()?'去码头配色':'去'+place)+button('info/'+q,'活动说明'),true)+
  note(f?gain+' 今天的印记已经收好了。':gain+' 每个季节的活动每天各记一次。')+
  '<div class="skSeasons">'+quarters.map(([n,t],i)=>button('info/'+i,icon(i)+'<span>'+n+' · '+t+'<small>'+(q===i?'正在这一季':'看看玩法')+'</small></span>','skTile')).join('')+'</div>'+
  h3('季节快慢')+card(icon(5),s.fast?'加速 · 每 20 分钟一季':'跟随本机月份',
  (s.fast?'下一季　'+shortTime(untilFlip()):'三月入春，六月入夏，九月入秋，十二月入冬。')+' 只改变四季景色和活动。',
  s.fast?button('mode/real','恢复月份')+button('mode/next','翻到下一季'):button('mode/fast','试试加速季节'))+
  note('饱食、救援、作息、天气和星历始终按原时间走。图鉴保留已完成的印记。');
 page('',body,text)
}

function info(q){
 const [n,title,place,,how,gain]=quarters[q];
 const more=[
  '先看纸签的三个颜色，按顺序各摘一朵。选错时花签还在，可以接着找。',
  '白天先到码头挑好两色。夏季 19:00 至 21:59，天气平稳时再到旧码头看花火。改了季节，配色也会留下。',
  '找藏在叶子间的两颗深紫果。青果留给下一阵秋风，成熟的能带回家。',
  '看看溟月今天想拿哪个杯子，再照心意卡选甜度。无需购买材料。'
 ];
 const nowQ=q===season(),action=!nowQ?'':finished(q)?button('book','今天的印记'):primary('take/'+q,'去'+place);
 page('',card(icon(q),n+' · '+title,place+'　'+how,action,true)+note(more[q])+note(gain)+
  (nowQ?'':note('等到'+n+'季再来。四季页可以切换为加速季节。'))+row(button('','返回四季')))
}
function changeMode(kind){
 const s=K(),t=clock();
 if(!['real','fast','next'].includes(kind)||kind==='next'&&!s.fast)return;
 const from=season(t);s.fast=kind!=='real';s.start=s.fast?(from+(kind==='next'?1:0))%4:modeToQuarter(t);
 s.anchor=t;bright=null;effect=null;save();
 main((s.fast?'加速季节':'现实月份')+' · '+quarters[season()][0]+'季。星历、作息和生存计时照常。')
}
function dial(){
 const t=clock(),v=light(),at=new Date(t),q=cycle(watchDay());
 const dial=at.getHours()*60+at.getMinutes(),on=K().effects;
 page('dial',card(icon(v.h<6||v.h>=20?7:v.h<10?4:v.h<17?5:6),'灯塔的一天','拖动刻度，看日出、暮色和月光。只改变下方的示意图。','',true)+
  dome(q,watchDay(),false,false)+
  '<label for="skDial" class="skRange"><b id="skHour"></b><input type="range" min="0" max="1439" step="1" value="'+dial+'" id="skDial" aria-label="示意时间"></label>'+
  row(button('dawn','朝霞')+button('noon','正午')+button('night','日落')+button('moon','月光'))+
  card(icon(6),on?'场景光影已开启':'使用简洁场景','可关闭连续光影、季节装饰和动态效果。观测与活动仍可参加。',
   button('fx/'+(on?'off':'on'),on?'切换到简洁场景':'开启场景光影'))+
  note('昼夜按本机时间。'+(!prefs.night?'设置中的夜景已关闭。':'')+
   (on&&(reducedSky.matches||prefs.softSky)?'已减弱动态效果。':'')+' 试天气不会改变季节和月相。')+
  row(btn('settings','游戏设置')));
 $('skDial').oninput=showDial;showDial()
}
function showDial(){
 const el=$('skDial');if(!el)return;
 const t=atMinute(clock(),+el.value),f=light(t);
 $('skHour').textContent=timeLabel(t)+' · '+(f.night>.95?'灯火沿岸':f.dusk>.42?(f.morning?'晨光初起':'落日余晖'):f.sun>.85?'日影最短':f.morning?'日影向右':'日影向左');
 paint(true)
}
function pairCard(){
 const a=K().invite;if(!a)return '';
 const text=expired(a)?'错过了时段 · 可以重新约':due()?'现在可以出发':'约定已写好';
 const slot=shortTime(a.due)+' 至 '+timeLabel(a.end)+'，灯塔门前。'+text+'。';
 return card(face(a.who),'和'+name(a.who)+'看'+phenomena[cycle(a.noon)][1],slot,
  (due()?primary('pair/'+a.at,'一同赴约'):'')+button('stars','看星历')+button('drop/'+a.at,'放下约定'))
}
const forecastText=v=>v.length?'预计可见　'+v.slice(0,2).map(r=>timeLabel(r.due)+' 至 '+timeLabel(r.end)).join('、')+(v.length>2?' 等':''):'这一晚云层较厚。';
function starMenu(text=''){
 proposal=null;
 const t=clock(),noon=watchDay(t),q=cycle(noon),liveNow=isNight(t)&&clear(seaWeather()),a=K().invite;
 const state=!isNight(t)?'等到 19:00 再看。':!liveNow?'云层挡住视线，等晴天或鲸歌极夜。':seenTonight()?'今晚的印记已经收好。':'现在可以去灯塔前观测。';
 let body=live()+(a?pairCard():'')+card(icon(q+8),date(noon)+' 夜 · '+phenomena[q][1],state,
  (liveNow&&!seenTonight()?primary('see/'+noon,'去灯塔观测'):'')+button('peek/'+noon,'看星图'),true)+
  note('小镇故事中的星历，不代表现实天文预报。每晚 19:00 至次日 06:00，邀约选在 19:00 至 21:00，街坊吃完晚饭再出门。以到场天气为准。')+
  h3('八夜星历');
 for(let i=0;i<8;i++){
  const n=stampAt(noon,i),event=cycle(n),v=forecast(n),pair=nextSlot(n);
  const line=forecastText(v)+(pair&&!wentTogether(n)?' 邀约时段 '+timeLabel(pair.due)+' 至 '+timeLabel(pair.end)+'。':'');
  body+=card(icon(8+event),date(n)+' 夜 · '+phenomena[event][1],line,
   button('peek/'+n,'预览')+(pair&&!wentTogether(n)?button('friends/'+n,(a?'改约':'邀请')+'熟人'):''))
 }
 page('stars',body,text)
}
function friends(noon,text=''){
 proposal=null;
 const v=nextSlot(noon);if(!v)return starMenu(text||'选择的时段已经过了。');
 let body=card(icon(15),date(noon)+' 夜 · '+phenomena[cycle(noon)][1],'19:00 至 21:00，按每个人的晚饭时间找一个晴朗的空档。','',true);
 for(const id of residentKeys){
  const slot=nextSlot(noon,id),free=slot&&!(S.cool[id]>clock()),knows=known(id);
  const line=!knows?'先聊过天再约吧。':free?timeLabel(slot.due)+' 至 '+timeLabel(slot.end)+(afterDinner(slot.due)?' · 饭后从家里出发':' · 出门散步时'):'暂时不方便，等另一个晴朗的夜晚吧。';
  body+=card(face(id),name(id),line,knows&&free?button('ask/'+noon+'/'+id,'问问'+name(id)):btn('chat/'+id,'聊一聊'))
 }
 page('stars',body+row(button('stars','返回星历')),text)
}
function peek(noon){
 const q=cycle(noon);
 page('stars',card(icon(q+8),phenomena[q][1]+' · 星图预览',date(noon)+' 夜。'+phenomena[q][2],'',true)+dome(q,noon)+
  note('这里只看示意图。到灯塔现场转动望远镜，才会留下这一夜的观测记录。')+
  row((nextSlot(noon)&&!wentTogether(noon)?button('friends/'+noon,'邀请熟人'):'')+button('stars','返回星历')));
 paint(true)
}
function book(){
 const s=K(),list=[...s.done.map(z=>({...z,type:0})),...s.views.map(z=>({...z,type:1}))].sort((a,b)=>b.at-a.at);
 let body=card(icon(14),'星海印记 · '+s.first.filter(Boolean).length+' / 8','四季与星历各四枚。第一次遇见的日子会一直留在这里。','',true)+stampSet()+stampSet(4)+
  h3('最近的见闻');
 if(!list.length)body+=note('去参加这一季的活动，或在灯塔前找一颗星。');
 for(const v of list){
  const q=v.q;
  if(v.type){
   const sky=({polar:'鲸歌极夜',trial:'体验天气',trialpolar:'体验极夜',natural:'自然天气'})[v.sky];
   body+=card(icon(8+q),phenomena[q][1]+' · '+shortTime(v.at),(v.who==='me'?'独自':'和'+name(v.who))+' · '+sky+'。'+phenomena[q][3])
  }else body+=card(icon(q),quarters[q][1]+' · '+shortTime(v.at),(v.fast?'加速季节':'现实月份')+'。'+v.note)
 }
 page('book',body+note('各保留最近 24 条记录。私人观测与回信不会写进公共小报。'))
}

const petal=['樱粉','乳白','浅金'],mugs=['鲸尾杯','月牙杯','星花杯'];
function renderScene(text=''){
 const a=journey,v=scene;if(!a||!v)return;
 v.rev++;const key=v.id+'-'+v.rev,sel=v.selected,q=a.q;
 const tap=(n,label,kind='option')=>button('choose/'+key+'/'+n,label,kind);
 const done=label=>primary('finish/'+key,label);
 let body='<div id="skScene">',controls='';
 if(a.mode!=='season'){
  body+=card(icon(13),phenomena[q][1]+' · 现场观测',(a.who==='me'?'灯塔门前。':'和'+name(a.who)+'在灯塔门前。')+phenomena[q][2],'',true)+
    dome(q,a.noon,true)+'<label class="skRange"><b id="skGuide"></b><input type="range" min="10" max="90" step="1" id="skFind" aria-label="望远镜水平刻度" value="'+v.focus+'"></label>'+
    row(tap(0,'向左微调')+tap(1,'向右微调'));
  controls=done('记下星光')
 }else if(q===0){
  body+=card(icon(q),'春日花签','顺序是 '+v.goal.map(i=>petal[i]).join(' → ')+'。挑好三朵，一起系上树。','',true)+
   '<div class="skChain">'+v.goal.map((i,n)=>'<span class="skPetal p'+i+'"><i></i>'+(n<sel.length?'✓ ':n+1+' · ')+petal[i]+'</span>').join('')+'</div>'+
   row([0,1,2].map(i=>tap(i,'<span class="skPetal p'+i+'"><i></i>'+petal[i]+'</span>')).join(''));
  if(sel.length===3)controls=done('把花环系好')
 }else if(q===1){
  const ready=sel.length===2;
  body+=card(icon(q),'挑两色花火',ready?sel.map(i=>tones[i]).join(' × '):'选两种不同的颜色。再点一次可以换掉它。','',true)+
   '<div class="skChoices">'+tones.map((t,i)=>tap(i,'<i class="skColor" style="background:'+colors[i]+'"></i>'+(sel.includes(i)?'✓ ':'')+t,sel.includes(i)?'picked':'option')).join('')+'</div>'+
   note(summerNight()?'抬头看旧码头上方的天空。':'现在先收好配色。夏季 19:00 至 21:59 再回到码头来看。');
  if(ready)controls=done(summerNight()?'点亮花火':'收好配色')
 }else if(q===2){
  body+=card(icon(q),'叶子下藏着什么？','挑出两颗深紫的海莓。已经摘到 '+sel.length+' 颗。','',true)+
   '<div class="skFruit">'+v.tiles.map(i=>tap(i,'<i class="skBerry b'+Math.floor(i/2)+'"></i>'+(sel.includes(i)?'已收好':i<2?'紫果':i<4?'青果':'枫叶'),sel.includes(i)?'picked':'option')).join('')+'</div>';
  if(sel.length===2)controls=done('收进背包')
 }else{
  body+=card(icon(q),'雪夜的心意卡','「今天想用'+mugs[v.mug]+'喝可可，甜度 '+v.level+' 格就刚好。」','',true)+
    row(mugs.map((name,i)=>tap(i,name,sel[0]===i?'picked':'option')).join(''))+
    '<label class="skRange"><b id="skSweet">甜度　'+v.heat+' 格</b><input type="range" min="1" max="4" step="1" id="skHeat" aria-label="甜度" value="'+v.heat+'"></label>';
  if(sel.length)controls=done('捧起热可可')
 }
 page(a.mode==='season'?'':'stars',body+row(controls+button('leave/'+key,'先停下'))+'</div>',text);
 if($('skFind')){
  $('skFind').oninput=e=>{if(scene===v){v.focus=+e.target.value;paint(true)}};paint(true)
 }
 if($('skHeat'))$('skHeat').oninput=e=>{if(scene===v){v.heat=+e.target.value;$('skSweet').textContent='甜度　'+v.heat+' 格'}}
}
function choose(k,n){
 if(!goodScene(k))return;
 const a=journey,v=scene,sel=v.selected;
 if(a.mode!=='season'){
  if(!int(n,2))return;
  v.focus=clamp(v.focus+(n===0?-3:3),10,90);$('skFind').value=v.focus;paint(true);return
 }
 if(a.q===0&&int(n,3)){
  if(sel.length===3)return;
  if(v.goal[sel.length]!==n)return renderScene('这一朵该找'+petal[v.goal[sel.length]]+'色。');
  sel.push(n)
 }else if(a.q===1&&int(n,4)){
  if(sel.includes(n))sel.splice(sel.indexOf(n),1);
  else{if(sel.length===2)sel.shift();sel.push(n)}
 }else if(a.q===2&&int(n,6)){
  if(n>=2)return renderScene(n<4?'还没熟，再等它几天。':'是片枫叶，下面还有海莓吗？');
  if(!sel.includes(n))sel.push(n)
 }else if(a.q===3&&int(n,3))sel[0]=n;
 else return;
 renderScene()
}
function visibleAction(cmd){
 return !sheet.hidden&&sheet.dataset.open==='skies'&&[...sheet.querySelectorAll('[data-ui]')].some(b=>!b.disabled&&b.dataset.ui==='skies/'+cmd)
}
function actionUI(k='',t='',u=''){
 if(!K()||!visible())return;
 const cmd=[k,t,u].filter(Boolean).join('/');
 const top=['','stars','book','dial'].includes(k);
 if(!top&&!visibleAction(cmd))return;
 if(top){
  interrupt();proposal=null;
  if(k==='stars')return starMenu();
  if(k==='book')return book();
  if(k==='dial')return dial();
  return main()
 }
 const n=Number(t),noon=stamp(n)&&stampAt(n)===n&&n>=watchDay()&&n<=stampAt(watchDay(),7)?n:0;
 if(['peek','friends','ask','see'].includes(k)&&!noon)return starMenu('星历翻到新的一天了。');
 switch(k){
 case 'mode':return changeMode(t);
 case 'info':if(int(n,4))return info(n);return;
 case 'take':if(int(n,4))return launch('season',n);return;
 case 'friends':return friends(noon);
 case 'ask':if(neighbor(u))return draft(noon,u);return;
 case 'yes':return answer(t);
 case 'drop':{
  const a=K().invite;
  if(a?.at===n)page('stars',card(face(a.who),'放下这份约定？',shortTime(a.due)+' 和'+name(a.who)+'在灯塔门前。',
    button('stars','先保留')+primary('clear/'+a.at,'确认放下')));
  return
 }
 case 'clear':return revoke(t);
 case 'peek':return peek(noon);
 case 'see':
  if(noon!==watchDay()||seenTonight())return starMenu('已经没有待记录的观测。');
  return launch('solo',cycle(noon));
 case 'pair':
  if(K().invite?.at!==n||!due())return starMenu('请再核对赴约时间。');
  return launch('pair',cycle(K().invite.noon));
 case 'fx':
  K().effects=t==='on';bright=null;effect=null;save();return dial();
 case 'dawn':case 'noon':case 'night':case 'moon':
  $('skDial').value=({dawn:366,noon:724,night:1110,moon:1290})[k];return showDial();
 case 'leave':return stop('进度还没写入，随时能回来重新试。');
 case 'choose':return choose(t,Number(u));
 case 'finish':
  if(!goodScene(t))return;
  return journey.mode==='season'?completeSeason(journey,scene):completeView(journey,scene)
 }
}
registerPier('skies',{init,action:actionUI,arrive,tick,step,busy,holding,interrupt,suspend,due,clashes,label,lateWalk,
 light,isNight,season,shadows,after,beam,wash,air,link,covers,
 cards(){return [['skies',2,'四季星历','季节活动和灯塔邀约']]}})
})();

