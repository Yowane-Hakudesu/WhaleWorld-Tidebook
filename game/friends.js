// Visible resident interactions are local. Repeated touches respect social distance.
let greeting=null;
function localFriend(id){
 return id!=='me'&&(isHost(id)&&Math.hypot(hero.x-places['host'+id].cx,hero.y-places['host'+id].fy)<3.2||map===home&&guest?.id===id&&!guest.leaving||nearbyPeople(3.2).some(o=>o.id===id))
}
function friendButton(id){
 if(!localFriend(id)||healthState())return '';
 return '<div class="row">'+((cake||S.berry)?btn('social/'+id+'/share','分点心'):'')+btn('social/'+id+'/five','击掌')+btn('social/'+id+'/sit','一起坐坐')+btn('social/'+id+'/tell','说说心事')+btn('song/start/'+id,'一起听潮')+'</div>'
}
function socialize(id,act){
 if(!localFriend(id)||healthState()||!['five','sit','tell'].includes(act))return;
 if(S.cool[id]>clock()){show(people[id][0]+'想先安静一下。');closePanel();return}
 cancel();closePanel();follow();
 const o=residentActor(id),name=people[id][0],five=act==='five',talk=act==='tell';
 const lines=five?['来击个掌？','啪！今天也要打起精神呀。']:talk?['我有一点难过，能听我说说吗？',comfortLine(id)]:['在这儿一起坐会儿吧。','好啊，慢慢来，我不赶时间。'];
 hero.face=o.cx<hero.x?'left':'right';
 if(map===town){o.nextWalk=now+11000;o.greetUntil=now+(five?3500:0)}
 greeting={id,act,at:now,until:now+(five?2700:9500)};
 playPose(five?'wave':'sit',five?2600:9500);
 conversation(id,...lines);
 const next=S.gestures??={};
 if(!(next[id]>clock())){
  next[id]=clock()+120000;bond(id,talk?3:2);mood(talk?6:3,five?0:3);
  if(!five){strain(-5);trustEvent('visit',2)}
  recordDay(five?'和'+name+'击掌了。':talk?'我向'+name+'说了心事。':'和'+name+'坐着看风景。','friend');
  keep(id,five?'和'+name+'击了掌。':talk?'我向'+name+'说起心事。'+name+'说：「'+lines[1]+'」':'和'+name+'坐在一起，安静地看了一会儿风景。')
 }
 save()
}
function comfortLine(id){
 return ({momo:'难过就慢慢说。我陪你等下一次退潮。',lulu:'把烦心事讲给喷泉听吧。我也在。',shio:'听，海风停了。你可以慢慢说。',rin:'说不出口也没关系，写封信给我吧。',yuki:'我给你留了颗海莓。要歇一会儿吗？',nana:'来，先捧着这杯热茶暖暖手。',bubble:'要不要和我数小鱼？数错了也没关系。',sora:'遇到逆风，停船休息一会儿也没关系。'})[id]
}
function friendPose(o,x,y){
 if(!greeting||greeting.id!==o.id||greeting.until<now||walking||condition)return false;
 if(greeting.act==='five'){
  const t=now-greeting.at;
  if(t>350&&t<1800){
   const cx=(x+(hero.x+.5)*T)/2;
   patch(cx,y-26,light);patch(cx-4,y-30,white);patch(cx+4,y-31,white)
  }
  return false
 }
 drawGuest({...o,sat:1,face:hero.x<o.cx?'left':'right'},x,y);
 return true
}

function quietCorner(){
 const sx=Math.round(hero.x),sy=Math.round(hero.y),options=[];
 for(let x=sx-5;x<=sx+5;x++)for(let y=sy-5;y<=sy+5;y++){
  const d=Math.hypot(x-sx,y-sy);
  if(d<2||d>5||!free(map,x,y))continue;
  const privacy=map===town?Math.min(6,...walkers.map(o=>Math.hypot(o.cx-x,o.fy-y))):0;
  if(!free(map,x,y+1))continue;
  const edges=8-around(map,x,y).length;
  options.push({x,y,score:privacy+edges*.8-d*.25})
 }
 for(const o of options.sort((a,b)=>b.score-a.score)){
  const steps=astar(map,sx,sy,o.x,o.y);
  if(!steps||steps.length>8)continue;
  route(o.x,o.y);action='寻找安静角落';return
 }
}
function confidant(urgent=false){
 const here=map===town?hero:places[map.id];
 const score=o=>(familiar(o)?12:0)+Math.min(35,S.bond[o.id]||0)-.38*Math.hypot(here.x-o.x,here.y-o.y);
 return walkers.filter(o=>urgent?familiar(o):!(S.cool[o.id]>clock())).sort((a,b)=>score(b)-score(a))[0]
}
function confide(o){
 const line=recovering()?'刚回来的时候，我心里好空。能陪陪我吗？':S.accident?.cause==='throw'&&S.distressSource==='throw'&&clock()-S.accident.at<600000?'刚才摔得好疼，我现在还有点害怕。':'有些话一直在脑海里转。我能跟你说说吗？';
 const answer=comfortLine(o.id);
 conversation(o.id,line,answer);
 keep(o.id,'我说「'+line+'」'+o.label+'回答「'+answer+'」');
 S.thought=o.label+'听我说完了。现在好一点了。';S.lastSeen[o.id]=clock();
 S.supportAfter=clock()+110000;S.withdraw=false;solace=null;
 bond(o.id,3);mood(recovering()?2:9,4);strain(-9);checkCare(false);
 playPose('sit',11500);o.nextWalk=now+14000;
 greeting={id:o.id,act:'tell',at:now,until:now+11500};
 stopAt=now+15000;daydream.nextLine=now+30000;
}
// Small, local recovery steps. This never enables online requests.
function easeDistress(){
 if(!S.calmAt||S.echo||recovering())return;
 if(S.mood>=40){S.calmAt=null;return}
 if(clock()<S.calmAt||S.hp<=0||clock()>=S.fullUntil)return;
 const steps=1+Math.floor((clock()-S.calmAt)/10000);
 if(S.mood===0&&!auto&&!solace&&!sheet.hidden)return;
 mood(Math.min(40-S.mood,steps));S.calmAt+=steps*10000
}
function supportTick(){
 if(S.danger&&condition!=='sad'){
  // If she can still walk, seek a familiar face without starting an errand.
  if(!condition&&!(S.danger.seekAfter>clock())){
   S.danger.seekAfter=clock()+20000;
   const friend=confidant(true);
   if(friend){
    abandonPlan();solace=null;outing=bird=null;
    speak('me','有点撑不住了……去找'+friend.label+'帮忙。');
    go(friend.id,true)
   }
  }
  return true
 }
 if(!solace){
  if(greeting&&greeting.until>now&&condition!=='sad')return true;
  if((!troubled()&&pressure()<40)||S.supportAfter>clock()&&condition!=='sad'||bedtime||meeting||outing||visit)return false;
  if(!S.withdraw&&S.mood>=40&&pressure()<40)return false;
  if(S.aidedAt&&clock()-S.aidedAt<8000)return true;
  abandonPlan();outing=bird=null;
  solace={stage:'alone'};S.withdraw=false;
  S.thought='想先去安静的地方，等一会儿再说。';
  quietCorner();speak('me',S.thought,3600);return true
 }
 if(solace.stage==='alone'){
  solace={stage:'choose',until:now+11500};
  playPose('brood',11000);keep('me','在'+locationName()+'找了个角落，安静地坐了一会儿。');save();return true
 }
 if(now<solace.until)return true;
 const friend=confidant();
 if(solace.id||!friend||((S.berry||cake)&&(fullness()<50||Math.random()<.35))){
  if((S.berry||cake)&&snack()){
   S.thought='慢慢吃一点甜的，心里好像暖了些。';keep('me',S.thought);speak('me',S.thought);
   strain(-4);checkCare(false)
  }else{mood(3,2);checkCare(false);playPose('sit',7200);speak('me','先陪我听一会儿风吧。')}
  S.supportAfter=clock()+90000;stopAt=now+12000;solace=null;save();return true
 }
 solace={stage:'friend',id:friend.id};S.thought='想找'+friend.label+'说说心事。';
 speak('me',S.thought);go(friend.id,true);return true
}
