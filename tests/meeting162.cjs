// No network, recordings or user data. The shared fixture runs a fresh
// origin per scenario and aborts all requests outside the copied game tree.
'use strict';
const fixture=require('./baytest.cjs');
const setup=async ev=>ev(()=>{
 cancel();closePanel();dispatch('sky/0');closePanel();S.nextInvite=clock()+100*86400000;S.travel.next=clock()+1e8;nextPair=nextStroll=now+1e8;
 for(const o of walkers)o.nextWalk=now+1e8;
 window.A=()=>S.agenda;window.M=pierMods.agenda;
 window.ag=(k='')=>dispatch(k?'agenda/'+k:'agenda');
 window.fwd=(n=1)=>{for(let i=0;i<n;i++){step();for(const [id,v] of voicesOnMap)if(v.end<=now)voicesOnMap.delete(id)}};
 window.until=(test,n=3200)=>{for(let i=0;i<n;i++){if(test())return true;fwd()}return !!test()};
 window.setclock=(at)=>{utc=at;S.fullUntil=utc+24*HOUR;S.energy=90;dispatch('sky/0');closePanel();S.nextInvite=utc+100*86400000;fwd(3)};
 window.ask=(q,id='me')=>{chat(id);say(id,q);return $('line').textContent};
 window.clickAg=(k)=>{const el=sheet.querySelector('[data-ui^="agenda/'+k+'"]');check(el,'missing '+k);dispatch(el.dataset.ui)};
 window.brief=()=>[dateAt(),map.id,hero.x,hero.y,action,walking,auto,S.agenda.dates.map(z=>[z.id,z.reason]),S.agenda.route?.reason,S.agenda.route?.proof?.length,$('hint').textContent,sheet.dataset.open];
 window.dateAt=()=>localDate(clock())+' '+timeLabel(clock());
 fwd();render()});
async function scenario(name,fn,options){
 await fixture(async ctx=>{await setup(ctx.ev);await fn(ctx)},options);
 console.log('PASS '+name)
}
(async()=>{


 await scenario('all 8 residents x 16 sites have a reachable meeting tile',async({ev})=>{
  const n=await ev(()=>{
   setclock(+new Date(2026,11,30,17,1));fwd(360);
   ag('write/me');
   const sites=[...$('agendaPlace').options].map(i=>i.value);
   check(sites.length===16&&residentKeys.length===8,'roster');
   let total=0;
   // Only probe one first step and the cached endpoint. Restore the board
   // between trials. The scenarios below complete real journeys end to end.
   for(const id of residentKeys){
    const o=places[id];check(!o.walk&&!o.indoors&&actorPresent(o),'unavailable '+id);
    const original={...o};
    for(const k of sites){
     const p=places[k];hero.x=p.gx;hero.y=p.gy;
     const status=pierStepTo(o,p.gx,p.gy,2.12,true);
     const end=pierLegs.get(o)?.steps?.at(-1)||(o.walk&&[o.walk.x,o.walk.y])||[o.x,o.y];
     check(status!=='blocked'&&Math.abs(p.gx-end[0])>=.85&&Math.hypot(p.gx-end[0],p.gy-end[1])>=1.25&&
       Math.hypot(p.gx-end[0],p.gy-end[1])<=2.12,'unsafe '+id+' '+k+' '+status+' '+end);
     if(o.walk)cell(town,o.walk.x,o.walk.y).solid=false;
     Object.assign(o,original);pierLegs.delete(o);total++
    }
   }
   return total
  });
  if(n!==128)throw Error('missing case')
 });
 for(const group of [
  ['bench','fountain','spring','berry','pier','tower','wishing','home'],
  ['museum','post','farm','inn','dock','bakery','tea','sea']
 ])await scenario('arrivals '+group.join(' '),async({ev})=>{
  await ev(()=>{
   S.travel.next=clock()+100*86400000;
   setclock(+new Date(2026,11,30,17,1));fwd(360)
  });
  for(let i=0;i<group.length;i++){
   const result=await ev(({where,i})=>{
    const id=residentKeys[i],o=places[id];
    ag('write/me');$('agendaPartner').value=id;$('agendaPlace').value=where;
    $('agendaDate').value=localDate(clock());$('agendaTime').value=timeLabel(clock()+120000);
    clickAg('check/new');clickAg('yes/');closePanel();
    const d=A().dates[0];check(d?.where===where&&d.who===id,'wrong booking');
    setclock(d.due);
    const issue=()=>!actorPresent(o)||neighborStatus(id)!=='散步'||o.commute||S.cool[id]>clock()||o.seek||o.topple||
     o.surprised>now||o.greetUntil>now||pierBusy(id)||pierMods.shops.duty(id)||pierMods.circle.sick(id)||
     S.travel.list.some(v=>v.talking===id&&v.wait>clock());
    if(issue())until(()=>!issue(),1600);
    ag();clickAg('go/');
    check(M.holding()&&M.busy(id),'did not start '+JSON.stringify([id,actorPresent(o),neighborStatus(id),!!o.commute,S.cool[id]-clock(),!!o.seek,!!o.topple,o.surprised-now,o.greetUntil-now,pierBusy(id),pierMods.shops.label?.(id),pierMods.circle.label?.(id),strollReturns.has(o)]));
    const before=[hero.x,hero.y,o.x,o.y];
    let both=0,steps=0;
    for(let k=0;M.holding()&&k<2400;k++){
     fwd();
     if(o.walk)steps++;
     if(action==='如约而至'){
      check(!o.walk&&pierHere(where)&&Math.abs(hero.x-o.x)>=.85&&Math.hypot(hero.x-o.x,hero.y-o.y)>=1.25&&
        Math.hypot(hero.x-o.x,hero.y-o.y)<=2.12,'premature conversation');
      both++
     }
    }
    const log=A().log[0];
    check(!M.holding()&&!M.busy(id)&&!A().dates.length&&log?.result==='met'&&log.who===id&&log.where===where&&
     both>=32&&steps>0&&pierHere(where)&&Math.hypot(before[0]-hero.x,before[1]-hero.y)>0,
     'failed '+JSON.stringify([where,id,d.reason,both,steps,o.x,o.y,o.walk,o.seek,o.indoors,neighborStatus(id),pierBusy(id),timeLabel(clock())]));
    return [id,where,hero.x,hero.y,o.x,o.y,both,steps]
   },{where:group[i],i});
   console.log('met',result.join(' '))
  }
 });

 await scenario('a passing traveler does not take an active guest',async({ev})=>{
  await ev(()=>{
   S.travel.next=clock()+100*86400000;
   ag('write/me');$('agendaPartner').value='momo';$('agendaPlace').value='tower';
   clickAg('check/new');clickAg('yes/');closePanel();
   const d=A().dates[0];
   setclock(d.due);fwd(360);ag();clickAg('go/');
   const o=places.momo;
   check(M.holding()&&M.busy(o.id)&&!o.walk,'did not reserve');
   newPilgrims(true);const v=S.travel.list.at(-1);
   v.x=o.x;v.y=o.y+1.5;voicesOnMap.delete(o.id);
   wander(v,clock());
   check(v.talking!==o.id&&!(o.greetUntil>now),'interruption by traveler');
   check(until(()=>!M.holding(),2400)&&A().log[0]?.result==='met','lost meeting');
   check(!pierBusy(o.id,'agenda')||strollReturns.has(o),'leaked occupation');
   const a=walkers.find(q=>q!==o&&!q.walk&&!q.topple&&!q.indoors&&!(q.greetUntil>now)&&!pierBusy(q.id));check(a,'control');
   v.x=a.x;v.y=a.y+.6;voicesOnMap.delete(a.id);v.met={};
   wander(v,clock());
   check(v.talking===a.id,'ordinary greeting suppressed')
  })
 });
})().catch(e=>{console.error(e);process.exitCode=1});
