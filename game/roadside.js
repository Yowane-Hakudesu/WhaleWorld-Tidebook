// Keep conversations and outstanding requests keyed by individual arrival, not costume.
const roadPending=new Map();
let roadAir=null;
const roadAlive=v=>!!v&&!v.archived&&(!!v.settled||clock()<v.until-3000);
const onIsland=v=>!!v&&!v.archived&&clock()<v.until;
const roadUpset=v=>v.unsettled>clock();
const roadVoices=['轻声细语，爱哼小曲','直率，常先说自己的打算','慢热，珍惜小物件','喜欢听海浪，对声音敏感','乐观，喜欢谈吃的','谨慎，说话很简短'];
function roadFeeling(v){
 if(!roadAlive(v))return travelState(v);
 if(v.settled)return v.journey?lanternState(v):maps[tenantRoom(v)].name;
 if(v.water)return '正往岸边游';
 if(v.dazed>clock())return '受惊了';
 if(roadUpset(v))return v.fright>=2?'害怕，想躲一躲':'有点委屈';
 return v.calm>clock()?'慢慢安心了':v.happy>clock()?'开心':v.fed||v.helped.length?'放松':'有些饿'
}
function roadFrame(v){
 const t=clock();
 if(!roadAlive(v))return -1;
 if(lift?.passenger===v||roadAir?.v===v)return 0;
 if(roadUpset(v))return v.dazed>t?1:2;
 if(v.calm>t)return 3;
 return -1
}
function roadReaction(v,rough){
 const t=clock(),repeated=t-(v.handled||0)<20000;
 v.handled=t;v.path=[];v.talking=null;v.wait=t+4600;
 if(!rough&&!repeated){
  callTraveler(v,roadUpset(v)?'让我自己慢慢走吧。':v.settled?'站稳啦。小心我的尾巴。':v.look?'帽子歪了……我站稳了。':'呼，碗还在。下次先叫我一声吧。');save();return
 }
 v.fright=Math.min(4,(roadUpset(v)?v.fright:0)+(rough?2:1));v.rough=(v.rough||0)+1;
 v.unsettled=t+v.fright*19000;v.happy=v.calm=0;v.dazed=t+(rough?3300:1300);v.wait=t+4200;
 const line=v.rough>1?'我说过会害怕的。让我自己走吧……':rough?'呜……摔疼了。不要再甩我了。':'一直把我拎起来，我有点害怕……';
 callTraveler(v,line);
 const witness=map===town&&streetResidents().filter(o=>!o.topple&&Math.hypot(o.cx-v.x,o.fy-v.y)<5).sort((a,b)=>Math.hypot(a.cx-v.x,a.fy-v.y)-Math.hypot(b.cx-v.x,b.fy-v.y))[0];
 if(witness){
  speak(witness.id,travelName(v.id)+'，你还好吗？请给她留点地方。',4300,1100);
  watchTraveler(witness,v,4500,2);v.witness=witness.id
 }else if(Math.hypot(hero.x-v.x,hero.y-v.y)<6)speak('me','她被吓到了。先让她歇一会儿吧。',3900,1600);
 save()
}
function easeTraveler(v){
 if(!roadUpset(v))return;
 v.fright=Math.max(0,v.fright-1);v.unsettled=Math.min(v.unsettled,clock()+v.fright*9000);
 if(!v.fright&&!v.critical){v.dazed=0;v.calm=clock()+14000}
}
function roadLocal(v,q){
 const name=travelName(v.id);
 const fact=socialTone(q)>=0&&homeReply(v,q);if(fact)return fact;
 if(v.settled){
  if(socialTone(q)<0)return '有事可以好好说。';
  if(/谁帮|朋友/.test(q))return v.helped.length?'我一直记得'+v.helped.map(k=>people[k][0]).join('、')+'。':'你帮我在旅舍安了家。';
  if(/以前|经历|哪里来/.test(q))return origins[v.story];
  return '我是'+name+'。'+tenantStory(v)
 }
 if(socialTone(q)<0)return '我只是想找点吃的……请不要这样说我。';
 if(/对不起|抱歉|我错了|别害怕|不甩你/.test(q))return roadUpset(v)?'我听到了。再让我坐一会儿，好吗？':'谢谢你肯跟我说这些。我好多了。';
 if(/你叫|名字|是谁/.test(q))return '我叫'+name+'。'+(v.look?'这只盆可以挡雨。':'这只碗一路跟着我。');
 if(/哪里|哪来|哪儿|身世|故事/.test(q))return '我'+origins[v.story];
 if(roadUpset(v))return v.fright>1?'我还有点发抖，别再把我拎起来了。':'我想自己待一小会儿。';
 if(/饭|吃|饿|面包|海莓/.test(q))return v.fed?'刚才你分给我的那一份，我还记得。':v.helped.length?people[v.helped[0]][0]+'给了我吃的呢。':'要是有一小块面包就好了。';
 if(/谁帮|朋友|居民/.test(q))return v.helped.length?'我记得'+v.helped.map(id=>people[id][0]).join('、')+'，她们分过食物给我。':'我刚来，还不太认识大家。';
 if(/碗|盆/.test(q))return v.look?'下雨时它能当帽子，晴天洗干净还能盛水。':'我把它敲得叮叮响，海鸟也会跟着唱。';
 return ['要听我哼一段船上的歌吗？','我在找一棵会在冬天开花的树。','这颗海玻璃，像不像一小块冻住的海？','听，浪花一声长，两声短。','有炉子就好了，我会烤红薯。','我想攒些木头，自己造条船。'][v.story]
}
function roadChat(id,localPair=null){
 const v=travelById(id);if(v?.journey)return voyagePage(v);if(!roadAlive(v)||v.water)return travelPanel(id);
 viewTravelId=id;
 const pend=roadPending.get(id),name=travelName(id),lines=(v.dialog||[]).concat(localPair?[localPair]:[]);
 openPanel(name+(v.settled?' · 邻里闲聊':' · 路边聊聊'),'<div class="roadHead">'+travelIcon(v)+'<div><strong>'+roadFeeling(v)+'</strong><small>'+roadVoices[v.story]+'</small></div>'+btn('archive/chat/'+visitorId(v),'往期')+btn('travel/bio/'+id,'生平')+'</div>'+
 '<div id="roadLog">'+(lines.length?lines.map(([q,a])=>'<p class="fromYou">'+esc(q)+'</p><p>'+esc(a)+'</p>').join(''):'<p>'+esc(v.line||askLines[id%4])+'</p>')+
 (pend?'<p class="fromYou">'+esc(pend.q)+'</p><small>正在想怎么回答……</small>':'')+'</div>'+
 '<div class="row">'+['你从哪里来？',roadUpset(v)?'对不起，我会轻一点。':v.settled?'工作怎么样？':'你饿吗？','谁帮过你？',v.settled?'有什么作品？':'你的心愿是什么？'].map(q=>'<button class="option" data-road="'+q+'">'+q+'</button>').join('')+'</div>'+
 '<form id="roadForm"><input maxlength="240" aria-label="和旅人聊天" autocomplete="off" placeholder="想跟'+name+'说点什么？"><button '+(pend?'disabled':'')+'>发送</button></form><small>'+esc(localPair?'本机核对 · 不写入在线聊天记录':v.source||(native?.hasAI()?'会使用已配置的在线服务':'本地对白'))+'</small>','roadChat');
 travelIcons();const box=$('roadLog');box.scrollTop=box.scrollHeight;
 $('roadForm').onsubmit=e=>{e.preventDefault();roadSay(v,e.target.elements[0].value)};
 sheet.querySelectorAll('[data-road]').forEach(el=>el.onclick=()=>roadSay(v,el.dataset.road))
}
function roadSay(v,line){
 const q=short(line,240).trim();if(!q||!roadAlive(v)||v.journey||v.water||roadPending.has(v.id))return;
 const tone=socialTone(q);if(tone<0){v.fright=Math.min(4,(roadUpset(v)?v.fright:0)+1);v.unsettled=clock()+47000;v.happy=v.calm=0}
 if(tone>=10)easeTraveler(v);
 const lookup=tone>=0&&pierMods.memories.answer(visitorId(v),q);
 if(lookup)return roadChat(v.id,[q,lookup]);
 const n=++serial,fact=tone>=0&&(pierMods.souvenirs?.answer?.(visitorId(v),q)||homeReply(v,q));roadPending.set(v.id,{n,q,fact});roadChat(v.id);
 if(fact)return roadReceive(n,'','');
 if(native?.hasAI()){
  try{
   native.ask('traveler',JSON.stringify({serial:n,姓名:travelName(v.id),经历:origins[v.story],安家:v.settled?tenantStory(v):undefined,旅途手账:homeContext(v),性格:roadVoices[v.story],装扮:(v.settled?lookTitle(activeLook(v)):v.look?'头顶银盆':'手捧碗')+'，有鲸尾',心情:roadFeeling(v),被粗暴拖动:v.rough||0,收到食物:v.fed,帮过我的人:v.helped.map(k=>people[k][0]),往事:longContext(visitorId(v),q),作息:v.settled?neighborLife(v):undefined,街坊:v.social||'',近期:pierMods.memories.transcript(visitorId(v),v.dialog||[]).slice(-6),玩家:q}));
   setTimeout(()=>roadReceive(n,'','等待超时'),55000);return
  }catch{}
 }
 roadReceive(n,'','')
}
function roadReceive(n,res,error,tokens=0){
 const pair=[...roadPending].find(([,r])=>r.n===n);if(!pair)return;
 const [id,{q,fact}]=pair;roadPending.delete(id);usage().manual+=tokens;
 const v=travelById(id);if(!roadAlive(v))return;
 const online=!!res&&!/主人|我是溟月/.test(res);
 const answer=online?short(res,600):fact||pastAnswer(visitorId(v),q)||roadLocal(v,q);
 v.source=online?'在线回复 · '+tokens+' tokens':(error?'连接失败 · ':'')+'本地对白';
 storeEntries([chatEntry(visitorId(v),q,answer)]);
 (v.dialog??=[]).push([q,answer]);v.dialog=v.dialog.slice(-8);
 if(!v.inJournal){recordDay('我和旅人'+travelName(v.id)+'聊了几句。','chat');v.inJournal=true}
 callTraveler(v,answer);save();
 if(sheet.dataset.open==='roadChat'&&viewTravelId===id)roadChat(id)
}
function travelerAt(q){
 if(S.swim||aiming)return;
 const h=hits.slice().reverse().find(h=>(h.o.type==='traveler'||h.o.type==='lodger')&&h.o.v!==roadAir?.v&&Math.abs(q.x-h.x)<=h.a&&Math.abs(q.y-h.y)<=h.b&&roadAlive(h.o.v));
 if(h)return {id:h.o.id,passenger:h.o.v}
}
function grabTraveler(v){
 if(!roadAlive(v)||v.critical||(v.settled?!inRoom(v):map!==town)||roadAir||dash||S.swim||stunned()||flight||resting)return;
 if(v.settled){const o=tenantActor(v);v.x=o.cx;v.y=o.fy}
 const [x,y]=lensCenter();lift={passenger:v,prior:{...camera},x:v.x,y:v.y,at:now,t:performance.now(),px:drag.x,py:drag.y,vx:0,vy:0,swing:0,peak:0,peakAt:0};
 camera.pan=true;camera.x=x;camera.y=y;v.path=[];v.talking=null;voicesOnMap.delete(visitorId(v));
 speak(visitorId(v),roadUpset(v)?'等等……我怕。':'咦？脚够不着地了！',3700)
}
function placeTraveler(v,x,y){
 let best=null,d=Infinity;
 for(const c of town.cells){
  if(c.solid||reserved.has(c.y*W+c.x)||Math.hypot(hero.x-c.x,hero.y-c.y)<1.65)continue;
  const k=(c.x-x)**2+(c.y-y)**2;
  if(k>=d||S.travel.list.some(b=>v!==b&&onIsland(b)&&Math.hypot(c.x-b.x,c.y-b.y)<1.7)||streetResidents().some(o=>Math.hypot(c.x-o.cx,c.y-o.fy)<1.5))continue;
  best=c;d=k
 }
 return best||v
}
function letGoTraveler(c,allow){
 const v=c.passenger,t=performance.now(),speed=Math.hypot(c.vx,c.vy);
 lift=null;Object.assign(camera,c.prior);$('focusBtn').hidden=!camera.pan;
 if(!allow||(v.settled?!inRoom(v):map!==town)||!roadAlive(v)){voicesOnMap.delete(visitorId(v));return}
 voicesOnMap.delete(visitorId(v));
 const toss=speed>740&&c.peak>7000&&t-c.t<135&&t-c.peakAt<190;
 const scale=toss?Math.min(3.3,speed/520)/speed:0;
 const x=clamp(Math.round(c.x+scale*c.vx),0,W-1),y=clamp(Math.round(c.y+scale*c.vy),0,H-1);
 // Aim into the water by releasing over it, or by throwing from shore.
 const ix=Math.round(c.x),iy=Math.round(c.y);
 if(v.settled)return dropNeighbor(v,{x:clamp(x,0,map.w-1),y:clamp(y,0,map.h-1)},toss,speed,c);
 const spot=swimmable(x,y)?{x,y}:swimmable(ix,iy)&&!v.water?{x:ix,y:iy}:placeTraveler(v,x,y);
 if(c.prior.pan||Math.hypot(spot.x-hero.x,spot.y-hero.y)>6/magnification())panTo(spot.x,spot.y);
 const rescued=!!v.water;
 delete v.water;delete v.dryAt;
 v.x=spot.x;v.y=spot.y;v.path=[];
 if(toss){
  v.impact=Math.round(speed);roadAir={v,x:c.x,y:c.y,at:now};v.wait=clock()+4500;save()
 }else if(swimmable(v.x,v.y))travelerSplash(v,false);
 else if(rescued)travelerDry(v,true);
 else roadReaction(v,false)
}
function tickRoad(){
 if(lift?.passenger&&!roadAlive(lift.passenger))releaseHold(false);
 if(roadAir&&(now-roadAir.at>=460||paused||!roadAlive(roadAir.v)))landTraveler();
 if(sheet.dataset.open==='roadChat'&&!roadAlive(travelById(viewTravelId)))travelPanel(viewTravelId)
}
function landTraveler(){
 if(!roadAir)return;
 const v=roadAir.v;roadAir=null;resolveImpact(v)
}
function resolveImpact(v){
 const speed=v.impact;delete v.impact;
 if(!roadAlive(v))return;
 if((!v.settled||tenantRoom(v)==='town')&&swimmable(v.x,v.y))return travelerSplash(v,true);
 // A modest toss just startles. Successive hard landings accumulate.
 v.vitality=Math.max(0,(v.vitality??100)-Math.round(23*(speed/1150)**2));
 if(v.vitality>0)return roadReaction(v,true);
 if(v.settled)loseLodging(v);
 v.rough=(v.rough||0)+1;v.cause='fall';v.naturalUntil=v.until;v.until=Math.max(v.born+305000,Math.min(v.until,clock()+3000));v.critical=roadAlive(v);
 v.dazed=v.until;v.path=[];v.talking=null;v.happy=0;
 roadPending.delete(v.id);voicesOnMap.delete(visitorId(v));
 show(v.critical?'旅人受伤了，点她的生平可免费收容并救治。':'旅人重重摔在地上，没能再站起来。',4200);save()
}
function travelerSplash(v,toss){
 const t=clock(),route=swimRoute(null,null,v.x,v.y);
 v.water={at:t,x:v.x,y:v.y,route};
 v.splashes=(v.splashes||0)+1;v.happy=v.calm=v.dazed=0;v.talking=null;v.path=[];
 v.fright=toss?2:1;v.unsettled=t+19000*v.fright;
 if(toss)v.rough=(v.rough||0)+1;
 roadPending.delete(v.id);
 callTraveler(v,!v.settled&&v.look?'哎呀！盆要漂走啦！':'好凉！我得往岸边游！');
 callFromBank(v,false);show('长按旅人，拖回岸上可以救起她。',3000);save()
}
function travelerDry(v,rescued){
 delete v.water;v.dryAt=clock();v.wait=v.dryAt+4200;
 v.calm=v.wait;v.unsettled=v.fright=0;v.path=[];
 if(rescued)callFromBank(v,true);
 callTraveler(v,rescued?'抓住了……谢谢你拉我上来。':'呼，终于踩到地了。让我歇一歇。');save()
}
function paddleTraveler(v,t){
 const {x,y,at,route}=v.water;
 const d=Math.max(0,(t-at-1450)/840);
 if(d>=route.length){
  const [a,b]=route[route.length-1]||[x,y],c=placeTraveler(v,a,b);
  v.x=c.x;v.y=c.y;travelerDry(v,false);return
 }
 const k=Math.floor(d),[ax,ay]=k?route[k-1]:[x,y],[bx,by]=route[k];
 v.x=ax+(bx-ax)*(d-k);v.y=ay+(by-ay)*(d-k)
}
function carriedTraveler(){
 const a=lift?.passenger?lift:roadAir;if(!a)return;
 const v=a.passenger||a.v,u=a.passenger?0:clamp((now-a.at)/460,0,1);
 const x=(a.x+(v.x-a.x)*u+.5)*T,y=(a.y+(v.y-a.y)*u+.84)*V;
 const h=a.passenger?ease((now-a.at)/200)*12:12*(1-u)+16*Math.sin(Math.PI*u);
 ctx.save();oval(x,y,8,2,'#17385246');ctx.translate(x,y-h-26);
 ctx.rotate(a.passenger?a.swing*.45+Math.sin(now/210)*.06:.18*Math.sin(u*Math.PI));
 if(v.settled&&guestPose(ctx,activeLook(v),4,0,26,39,false,v.id)){ctx.restore();return}
 if(!momentFrame(ctx,v.look*4,0,26,39))pilgrimSprite(ctx,v.look*6,0,26,39);
 ctx.restore()
}
