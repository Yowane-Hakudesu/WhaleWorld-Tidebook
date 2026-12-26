// Local events use positions in the current room. They never spend a model call.
let witness=null,outing=null,bird=null,nextVisit=0;
function loadVillage(){
 S.trust??=65;S.petting??={};S.reassure??={};S.careGifts??={};S.helpAfter??={};S.explored??={};S.aid??=0;
 S.lastLoss??=0;initTogether();S.hungerSeen??=0;
 clearWitness();nextVisit=0;outing=bird=null
}
function trustName(){return S.trust>=85?'很安心':S.trust>=60?'信赖':S.trust>=35?'有些犹豫':'需要空间'}
function nearbyPeople(radius=6){
 if(map!==town)return [];
 return streetResidents().filter(o=>{
  const d=Math.hypot(o.cx-hero.x,o.fy-hero.y);
  if(d>radius)return false;
  for(let i=1;i<Math.ceil(d);i++){
   const x=Math.round(hero.x+(o.cx-hero.x)*i/Math.ceil(d)),y=Math.round(hero.y+(o.fy-hero.y)*i/Math.ceil(d));
   if(cell(map,x,y)?.solid&&!(x===o.x&&y===o.y)&&!(x===o.walk?.x&&y===o.walk?.y))return false
  }
  return true
 }).sort((a,b)=>Math.hypot(a.cx-hero.x,a.fy-hero.y)-Math.hypot(b.cx-hero.x,b.fy-hero.y))
}
function watchOver(type,o=nearbyPeople()[0]){
 if(!o)return;
 if(witness?.type===type&&now-witness.at<18000)return;
 const name=o.label;
 const [comfort,ask,button]=({
  words:['溟月，我在这儿。先缓一缓。','屏幕那边的你，刚才那句话让她难过了。愿意跟她说声对不起吗？','向溟月道歉'],
  hungry:['溟月，我带了热饭，先坐下歇歇。','她已经饿得站不起来了。能帮我把饭喂给她吗？','喂她吃饭'],
  ghost:['溟月，跟着我的声音回来吧。','她的灯熄了。我们一起把她带回来，好吗？','点亮归航灯'],
  tired:['别硬撑，我陪你在这里坐坐。','我带了份饭，放在你们的背包里了。要不要现在照顾她？','去照顾她']
 })[type];
 if(type==='hungry'||type==='tired')S.aid=Math.max(1,S.aid);
 witness={id:o.id,type,name,comfort,ask,button,at:now};
 o.nextWalk=now+23000;o.greetUntil=now+2500;emote(o.id,3);
 keep(o.id,name+'看见我'+({words:'难过',hungry:'饿晕',ghost:'变成幽灵',tired:'没精神'})[type]+'，留下来陪我。');
 announce();save()
}
function clearWitness(){
 if(witness&&S.moods[witness.id]===3)emote(witness.id,0);
 witness=null;$('appeal')?.remove()
}
function announce(){
 const old=$('appeal');if(!witness){old?.remove();return}
 const w=witness,stage=now-w.at>=2300?'ask':'comfort',host=sheet.hidden?$('phone'):sheet;
 if(old?.parentNode===host&&old.dataset.step===stage&&old.dataset.when===String(w.at))return;
 old?.remove();
 const box=document.createElement('div');box.id='appeal';box.dataset.step=stage;box.dataset.when=w.at;
 box.innerHTML='<canvas data-actor="'+w.id+'"></canvas><div><b>'+w.name+' · '+(stage==='ask'?'对你说':'轻声安慰溟月')+'</b><p>'+w[stage]+'</p>'+(stage==='ask'?btn('assist/'+w.type,w.button,'major'):'')+'</div>'+btn('assist/later','×','later');
 if(sheet.hidden)host.append(box);else sheet.querySelector('.sheetHead')?.after(box);
 drawBust(box.querySelector('canvas'),w.id)
}
function assist(type){
 if(!witness)return;
 const id=witness.id;clearWitness();
 if(type==='later')return;
 if(type==='words'){
  keep(id,people[id][0]+'陪我们说开了。');S.cryUntil=0;
  remember('me','对不起，刚才说得太重了。','我听到了。我们慢慢来，好吗？',0);tend('comfort');return
 }
 if(type==='hungry'&&S.aid&&healthState()==='faint'){tend('parcel');return}
 care()
}
function villageTick(){
 if(witness){
  if(now-witness.at>24000||map!==town)clearWitness();else announce()
 }
 if(now<nextVisit)return;nextVisit=now+1400;
 const t=clock(),sick=condition==='ghost'||condition==='faint';
 if(sick){
  const key=condition+S.fullUntil;
  if(S.hungerSeen!==key&&nearbyPeople().length){S.hungerSeen=key;watchOver(condition==='ghost'?'ghost':'hungry')}
  return
 }
 if(witness||walking||dash||stunned()||rescue||resting||solace||S.danger||condition==='sad'||clock()-S.aidedAt<30000)return;
 const helper=nearbyPeople(4.5).find(o=>(S.bond[o.id]||0)>=3&&!(S.cool[o.id]>t));
 if(helper&&(S.energy<25||S.hp<55||fullness()<20)&&!(S.careGifts[helper.id]>t)&&!S.aid){
  S.careGifts[helper.id]=t+4*HOUR;helper.nextWalk=now+32000;
  if(!condition){mood(2,5);playPose('sit',4300)}
  watchOver('tired',helper)
 }
}
function favor(id){
 if(id==='me'||!(S.bond[id]>=2)||S.helpAfter[id]>clock()||S.cool[id]>clock())return '';
 const key=['momo','shio','bubble','sora'].includes(id)?'shell':'berry';
 const item=key==='shell'?'一枚贝壳，给风铃补一片':'一颗海莓，给朋友做果酱';
 return '<div class="favor"><b>'+people[id][0]+'的小请求</b><p>能帮我找'+item+'吗？</p><div class="row">'+btn('favor/'+id+'/'+key,key==='shell'?'给贝壳 ×1':'给海莓 ×1','major')+goBtn(key==='shell'?'sea':'berry','去找材料')+'</div></div>'
}
function helpResident(id,key){
 if(!favor(id)||!nearbyPeople(3).some(o=>o.id===id))return;
 if(key==='shell'?shells<1:S.berry<1){$('line').textContent='还没有材料，找到再来吧。';return}
 if(key==='shell')shells--;else S.berry--;
 S.helpAfter[id]=clock()+6*HOUR;bond(id,4);trustEvent('help',2);mood(3);
 const msg=people[id][0]+'收下了'+(key==='shell'?'贝壳':'海莓')+'，约好下次来陪我。';
 keep(id,msg);S.quests[id]=clock()+15*60000;
 settle(id,'找到了，给你。','谢谢你特意跑一趟，下一次换我来帮你。',1)
}
function startDiscovery(kind='gull'){
 if(!auto||map!==town||condition)return false;
 const x=Math.round(hero.x),y=Math.round(hero.y),curious=daydream.mode==='curious';
 const near=streetResidents().filter(o=>!(S.cool[o.id]>clock())&&Math.hypot(o.gx-x,o.gy-y)<9).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
 const guide=curious&&kind==='lost'?near[0]:null;
 const r=curious?7:4,options=[];
 for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
  const tx=x+a,ty=y+b,d=Math.hypot(a,b);
  if(d<2.4||d>r||!free(town,tx,ty))continue;
  if(!curious&&daydream.home&&Math.hypot(tx-daydream.home.x,ty-daydream.home.y)>5)continue;
  if(guide&&Math.hypot(tx-guide.gx,ty-guide.gy)>5)continue;
  const tile=cell(town,tx,ty).kind,score=(S.explored[tx+','+ty]?0:4)+(['sand','dock'].includes(tile)?2:0)+Math.random()*3;
  options.push({tx,ty,score,tile})
 }
 for(const dest of options.sort((a,b)=>b.score-a.score)){
  const routeHere=astar(town,x,y,dest.tx,dest.ty);
  if(!routeHere||routeHere.length>r+3)continue;
  const isBird=kind!=='find';
  outing={...dest,kind:guide?'lost':isBird?'gull':'find',guide:guide?.id};
  if(isBird)bird={x,y,tx:dest.tx,ty:dest.ty,at:now,span:Math.max(800,routeHere.length*270),end:now+12500};
  route(dest.tx,dest.ty);action=isBird?'跟着海鸥':'看看小路';S.thought=isBird?'那只海鸥叼着什么？':'想看看这条岔路通向哪里。';show(S.thought,2500);save();return true
 }
 return false
}
function discover(){
 const o=outing;outing=null;if(!o||map!==town||!auto)return;
 const key=o.tx+','+o.ty;S.explored[key]=clock();
 if(Object.keys(S.explored).length>64)delete S.explored[Object.keys(S.explored)[0]];
 if(o.guide){
  S.thought='走岔了，去问问'+people[o.guide][0]+'吧。';show(S.thought);outing={ask:o.guide,after:now+3200};stopAt=now+4000;return
 }
 const obj=o.kind==='gull'?'海鸥留下一根白羽毛。':o.tile==='sand'?'在沙滩上发现小螃蟹的脚印。':o.tile==='dock'?'发现栈桥下面有一群银色小鱼。':'看见了一朵躲在草里的蓝花。';
 S.thought=obj;keep('me',locationName()+' · '+obj);mood(2);playPose('gather',1700);show(obj,4200)
}
function askDirections(){
 const id=outing.ask;if(now<outing.after)return;
 outing=null;visit={id,hello:'跟着海鸥走岔了，回大路怎么走呀？',directions:true};startTrip(id)
}
function directions(id){
 const o=places[id];
 const targets=town.things.filter(t=>t.id&&t.label&&t.type!=='npc'&&Math.hypot(o.gx-t.gx,o.gy-t.gy)>1).sort((a,b)=>Math.hypot(a.gx-o.gx,a.gy-o.gy)-Math.hypot(b.gx-o.gx,b.gy-o.gy));
 const t=targets[0],dx=t.gx-o.gx,dy=t.gy-o.gy;
 return '朝'+(Math.abs(dx)>Math.abs(dy)?dx>0?'东':'西':dy>0?'南':'北')+'走，看到'+t.label+'就认识路了。'
}
function drawBird(){
 if(!bird||map!==town||now>bird.end){bird=null;return}
 const b=bird,t=clamp((now-b.at)/b.span,0,1),lift=Math.sin(Math.PI*t)*10;
 const x=Math.round((b.x+(b.tx-b.x)*t+.5)*T),y=Math.round((b.y+(b.ty-b.y)*t+.5)*V-44-lift+Math.sin(now/280)*2);
 const wing=Math.round(3*Math.sin(now/115));
 for(const d of [-1,1])for(let i=0;i<7;i++){
  const h=y-Math.round(Math.sin(Math.PI*i/7)*2+i*wing/6);p(x+d*(i+2),h,1,3,'#285675');p(x+d*(i+2),h,1,2,i===6?'#668898':white)
 }
 oval(x,y,3,2,'#33546c');oval(x,y-1,3,1,white);p(x+1,y-3,3,3,white);p(x+2,y-3,1,1,ink);p(x+4,y-2,2,1,'#ec9d43')
}
