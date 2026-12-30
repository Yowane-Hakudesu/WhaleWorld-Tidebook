// The player may call several shops faster than the pathfinder advances.
const bay=require('./baytest.cjs');
bay(async({ev,reload})=>{
 await ev(()=>{
  prefs.sound=false;cancel();closePanel();dispatch('sky/0');utc=+new Date(2027,0,8,10,3);
  S.nextInvite=S.travel.next=S.fullUntil=utc+86400000;
  const s=S.shops,initial=cash;
  for(const k of ['barn','bakery','shop','tea']){
   dispatch('shops');pressUi('shops/desk/'+k);pressUi('shops/call/'+k);
   check(s.calls[k]&&!pierMods.shops.lit(k),'reservation is not presence');
   const ids=Object.values(s.calls).map(q=>q.id);
   check(new Set(ids).size===ids.length,'same person promised to two counters')
  }
  const first=s.calls.bakery.id;
  dispatch('shops/desk/bakery');pressUi('shops/stop/bakery');
  check(!s.calls.bakery,'release by hand');pressUi('shops/call/bakery');
  check(s.calls.bakery.id===first&&cash===initial,'freed person may be called back');
  // A save from before the fix could contain a second claim to the same resident.
  s.calls.shop={...s.calls.bakery};sessionStorage.relieved=first
 });
 await reload();
 await ev(()=>{
  const s=S.shops;
  check(!s.calls.shop&&s.calls.bakery.id===sessionStorage.relieved,'duplicate in old save');
  const ids=()=>Object.values(s.calls).map(q=>q.id);
  check(new Set(ids()).size===ids().length,'restored duplicate');
  const start=utc;
  utc-=120000;step(12);check(!ids().length,'clock rollback cannot leave stale reservation');
  utc=start;dispatch('shops/desk/shop');pressUi('shops/call/shop');check(s.calls.shop,'fresh call after rollback');
  utc+=605000;step(12);check(!s.calls.shop,'expired relief released');
 });
 console.log('PASS unique rapid calls, manual cancellation, old duplicate, clock rollback, expiry')
}).catch(e=>{console.error(e.stack);process.exitCode=1})
