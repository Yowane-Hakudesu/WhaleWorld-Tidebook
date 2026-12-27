// Isolated evening save. Exercise actual navigation through doors and the original mail slot.
const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   let seed=40;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
   window.utc=+new Date(2026,11,27,20,3);Date.now=()=>utc
  });
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   return u.origin==='https://whale.invalid'?r.fulfill({path:path.join(__dirname,'../game',path.basename(u.pathname))}):r.abort()
  });
  await page.goto('https://whale.invalid/index.html');
  const result=await page.evaluate(()=>{
   $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');
   const wallet=cash,b=S.letters;
   const check=(ok,why)=>{if(!ok)throw Error(why+' · '+map.id+' · '+$('hint').textContent)};
   const walk=label=>{
    check(walking&&letterRoute,label+' did not start');
    let left=1800;
    while(walking&&left-->0){now+=95;utc+=95;update(.095)}
    check(!walking&&!letterRoute,label+' unfinished')
   };
   const host=id=>{
    const o=places['host'+id];
    check(isHost(id)&&hero.x===o.gx&&hero.y===o.gy,id+' wrong destination');
    check(cash===wallet&&S.mail===id,id+' changed player wallet or ordinary mail')
   };
   S.nextInvite=S.travel.next=clock()+3600000;
   nextPair=now+3600000;
   check(residentKeys.every(id=>places[id].indoors),'expected all residents at home');
   for(const [i,[,id]] of errands.entries()){
    b.posted=[i];b.done=[];S.mail=id;
    const before=b.pocket;
    dispatch('letters/take/'+b.day+'_'+i);
    const start='letters/start/'+b.job.at;
    dispatch(start);walk('pickup '+id);
    check(b.job?.picked&&b.pocket===before,id+' missing reserved parcel');
    dispatch(start);walk('delivery '+id);host(id);
    check(!b.job&&b.done.includes(i)&&b.pocket===before+10,id+' failed handoff');
    dispatch(start);
    check(!walking&&b.pocket===before+10,id+' stale delivery paid twice');
    dispatch('letters/replies/'+i);
    check(b.replies[i]?.count===1&&sheet.querySelector('.postReply')?.textContent.includes(errands[i][6]),id+' missing or duplicate reply');
    closePanel()
   }
   b.pocket=300;
   for(const id of residentKeys){
    S.mail=id;
    dispatch('letters/pick/'+id);
    const {item}=b.shopping,prior=b.gifts,stockBefore=remains(item),balance=b.pocket;
    dispatch('letters/gift');walk('purchase '+id);
    const cost=b.shopping.paid;
    check(cost>0&&remains(item)===stockBefore-1&&b.pocket===balance-cost,id+' incorrect purchase');
    dispatch('letters/gift');walk('present '+id);host(id);
    check(!b.shopping&&b.lastGift===id&&b.gifts===prior+1,id+' missing gift');
    dispatch('letters/gift');
    check(!walking&&b.gifts===prior+1&&b.pocket===balance-cost,id+' duplicate gift')
   }
   return {delivered:b.finished,gifts:b.gifts}
  });
  assert.deepEqual(errors,[]);
  assert.deepEqual(result,{delivered:8,gifts:8});
  console.log('PASS 8 indoor deliveries, 8 replies, 8 indoor gifts, stock, wallet, ordinary mail and duplicate protection')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
