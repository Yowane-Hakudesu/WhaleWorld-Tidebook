// Speed in tiles per second. Integrate a short fixed spatial step through
// the grid, so even a slow frame can't skip a fence or a reserved NPC tile.
const dashLimit=28, topSpeed=16, thrust=5.15;
let rescue=null;
function impactDamage(speed,incidence,cushion=1){
 const v=speed/topSpeed,normal=clamp(incidence,0,1);
 return clamp(Math.round((2+109*v*v*(.08+.92*normal*normal))*cushion),2,100)
}
function dashContact(x,y,d){
 let hit;
 for(let j=Math.ceil(y-.75);j<=y+.75;j++)for(let i=Math.ceil(x-.75);i<=x+.75;i++){
  if(free(map,i,j))continue;
  const nx=x-clamp(x,i-.5,i+.5),ny=y-clamp(y,j-.5,j+.5),len=Math.hypot(nx,ny);
  if(len>=.235)continue;
  const incidence=len?-(nx*d.x+ny*d.y)/len:1;
  if(!hit||incidence>hit.angle)hit={i,j,angle:clamp(incidence,0,1)}
 }
 return hit
}
function familiar(o){
 return !!(S.familiar?.[o.id]||S.bond[o.id]>0||S.lastSeen[o.id]||S.history[o.id]?.length)
}
function launchRescue(damage,hard){
 rescue=null;
 if(!hard&&!S.danger||['faint','ghost'].includes(condition))return;
 const d=S.danger;
 let helper;
 if(map===home&&guest)helper=guest;
 if(map===town){
  const candidates=nearbyPeople(d?6:5);
  // A friend can step around a fountain or a tree, even when it blocks sight.
  if(d)for(const o of streetResidents()){
   if(candidates.includes(o)||Math.hypot(o.cx-hero.x,o.fy-hero.y)>6)continue;
   const path=astar(town,Math.round(hero.x),Math.round(hero.y),o.gx,o.gy);
   if(path&&path.length<=9)candidates.push(o)
  }
  helper=candidates.find(familiar);
  if(!helper)for(const o of candidates){
   if(!d){if(Math.random()<.48){helper=o;break}continue}
   if(!d.asked[o.id]){
    d.asked[o.id]=Math.random()<.6?'help':'call';
    if(d.asked[o.id]==='call'){
     const cry='有人在吗？这边有人受伤了，快来帮忙！';
     speak(o.id,cry,5700);if(!prefs.bubbles)show(o.label+'　'+cry);
     keep(o.id,o.label+'看见我摔伤，朝街上呼救。');save()
    }
   }
   if(d.asked[o.id]==='help'){helper=o;break}
  }
 }
 if(!helper)return;
 if(auto&&d){abandonPlan();walking=false;todo=[];path=[];action='';solace=null}
 const bandage=!!d||S.hp<=30||damage>=28||Math.random()<.45;
 rescue={o:helper,bandage,at:now,loss:S.hp,scene:map.id,cause:d?.cause||S.accident?.cause};
 helper.nextWalk=now+6000;helper.greetUntil=now;helper.surprised=now+1100;
 if(knock)knock.end=Math.max(knock.end,now+3900)
}
function helpStep(o){
 const queue=[[o.x,o.y,null]],seen=new Set([o.y*W+o.x]);
 for(let i=0;i<queue.length&&i<320;i++){
  const [a,b,first]=queue[i];
  if(first&&Math.hypot(a-hero.x,b-hero.y)<=2.35){
   const [x,y,spot]=first;
   [o.gx,o.gy]=spot;o.face=x===o.x?(y>o.y?'front':'back'):x<o.x?'left':'right';
   o.walk={x,y,t:0};cell(town,x,y).solid=true;return true
  }
  for(const [x,y] of around(town,a,b)){
   const k=y*W+x;if(seen.has(k)||reserved.has(k)||Math.hypot(x-hero.x,y-hero.y)<1||walkers.some(q=>q!==o&&q.gx===x&&q.gy===y))continue;
   const talk=first||talkTile(o,x,y);if(!talk)continue;
   seen.add(k);queue.push([x,y,first||[x,y,talk]])
  }
 }
 return false
}
function rescueTick(){
 if(!rescue&&S.danger&&now>=nextSearch&&!walking&&!dash&&!lift&&!flight){
  nextSearch=now+1100;launchRescue(0,true)
 }
 if(!rescue)return;
 const r=rescue,o=r.o,t=now-r.at,name=people[o.id][0];
 if(map.id!==r.scene||S.hp!==r.loss||['faint','ghost'].includes(healthState())||t>12000||dash||walking){rescue=null;return}
 if(t<550)return;
 if(!r.called){
  const msg='溟月，别急着站起来。我来帮你！';
  speak(o.id,msg,3300);if(!prefs.bubbles)show(name+'　'+msg);r.called=true
 }
 o.nextWalk=now+3200;
 if(o.walk)return;
 if(map===town&&Math.hypot(o.cx-hero.x,o.fy-hero.y)>2.35){
  if(helpStep(o)||t<2800)return;
  // A crowded approach tile can prevent stepping closer. Pass the kit
  // across the clear line of sight rather than abandoning an urgent rescue.
  if(!S.danger||!nearbyPeople(6).includes(o))return
 }
 if(!r.near){r.near=now;o.greetUntil=now;o.surprised=0;emote(o.id,3)}
 if(now-r.near<900||t<2050)return;
 rescue=null;
 const heal=Math.min(100-S.hp,r.bandage?32:5);
 S.hp+=heal;if(r.bandage){S.bleedUntil=0;dressingUntil=now+1450}
 if(knock)knock.end=now+560;
 checkCare(false);bond(o.id,2);emote(o.id,0);
 const line=r.bandage?'替我包扎了伤口':'把我扶了起来';
 keep(o.id,'我摔倒时，'+name+line+'。');
 S.thought=name+line+'。';S.aidedAt=clock();o.greetUntil=now;
 if(sheet.dataset.open==='care')closePanel();
 const reply=r.bandage?hurtReply(r.cause):'拉住我的手，慢慢站稳。';
 speak(o.id,reply,7000);speak('me','谢谢你……我会慢慢走的。',4200,2400);
 stopAt=now+7500;
 log(name+'　'+(prefs.bubbles?line:reply)+' 生命 ＋'+heal)
}
function drawHealthFX(x,y){
 if(condition==='ghost'||condition==='faint')return;
 const down=condition==='hurt'||stunned()&&knock.hard;
 if(S.hp<100&&(S.bleedUntil>clock()||condition==='hurt')){
  const t=now%1350/1350,dx=x+(down?12:7),dy=y-(down?12:15)+Math.round(13*t*t);
  if(t<.88){p(dx,dy-2,1,2,'#cc4646');oval(dx,dy,1,1,'#c43846');p(dx,dy-1,1,1,'#ffc0a2')}
  else p(dx-2,y-1,5,1,'#be4454')
 }
 if(rescue?.near||clock()-S.aidedAt<1600){
  const top=y-41+Math.round(Math.sin(now/170)*2);
  frame(x-7,top-7,15,15,white,'#408c82');p(x-1,top-5,3,11,'#56ab85');p(x-5,top-1,11,3,'#56ab85')
 }
}
function troubled(){return recovering()||(S.upsetUntil||0)>clock()||S.mood<40}
function feelingName(){
 if(condition==='ghost')return '思念';
 if(condition==='faint')return '虚弱';
 if(fear())return startled.freeze?'僵住':'害怕';
 return condition==='hurt'||stunned()?'疼痛':S.mood===0?'崩溃':S.mood<20?'低落':S.cryUntil>clock()?'委屈':troubled()?'分心':S.mood<55?'闷闷':S.mood<80?'平静':'开心'
}
function moodIcon(){
 const sad=stunned()||troubled()||S.mood<55;
 return healthIcons[2].replace('#358f94',sad?'#b06a7e':S.mood<80?'#4a85a8':'#358f94')
 .replace('m-7 4q3.5 5 7 0',sad?'M6.5 15q3.5-5 7 0':S.mood<80?'M6.5 13h7':'M6.5 12q3.5 5 7 0')
}
function upset(amount,source='words'){
 strain(amount<0?25:amount>=10?-10:-3);
 const t=clock();
 if(amount<0){
  S.upsetUntil=Math.min(t+30*60000,Math.max(t,S.upsetUntil||0)+10*60000);
  S.supportAfter=0;S.distressSource=source;S.calmAt=t+45000;S.thought='心里乱乱的，想先找个地方坐坐。';S.withdraw=true;
  if(auto){solace=null;abandonPlan();outing=bird=null;todo=[];path=[];walking=false;dash=null;action='';stopAt=now+14000}
 }else if(S.upsetUntil>t&&!(S.lastKind>t-90000)){
  S.lastKind=t;S.upsetUntil=Math.max(t,S.upsetUntil-(amount>=10?3:1)*60000)
 }
 if(!troubled())S.withdraw=false
}
function effort(value){return Math.max(1,Math.floor(value*(troubled()?.75:1)*(activeGood('tea')?1.25:1)))}
function moodNote(){
 const left=Math.ceil(((S.upsetUntil||0)-clock())/60000);
 if(!troubled())return '心情'+feelingName()+'。';
 return '心情'+feelingName()+(recovering()?'。复活后脚步有些沉，':'。走路慢两成，')+'帮工报酬约少四分之一，采收少一颗。'+(left>0?'还需要约 '+left+' 分钟缓一缓，真诚道歉或陪坐能缩短时间。':'心情恢复到 40 就能重新专心。')
}
