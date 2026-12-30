// Integration of the genuine local memories editor with the yearbook.
const bay=require('./baytest.cjs');
bay(async({ev,reload,page,shot})=>{
 const ready=async()=>{
  await page.waitForFunction(()=>sheet.dataset.open==='yearBook'&&!$('yrProgress'),null,{polling:25});
  await ev(()=>{widthOK();check(!sheet.innerText.includes('读不到'),'archive failed')})
 };
 const start=()=>ev(()=>{
  cancel();closePanel();prefs.sound=prefs.away=prefs.notify=false;
  S.fullUntil=utc+86400000;S.travel.next=S.nextInvite=utc+86400000;
  window.journal=pierMods.memories;
  check(journal?.amend&&journal?.read&&journal?.open,'requires the 1.6.2 local memories editor');
  window.firstCard=()=>sheet.querySelector('[data-year-first="inn"]');
  window.selectFirst=()=>{pressUi('years/tab/honors');check(!!firstCard(),'missing primary record');firstCard().click();widthOK()};
  window.currentRow=()=>records({kind:'event',limit:100}).find(r=>r.uid.startsWith('y1-inn-'))
 });
 await start();
 const admission=await ev(()=>{
  newPilgrims(true);const v=S.travel.list.at(-1);
  check(admit(v),'guest did not enter the inn');
  const old=currentRow();check(old,'old physical receipt');
  dispatch('memories');pressUi('years/day/'+localDate(clock()));
  return {name:travelName(v.id),uid:old.uid,at:old.stamp,text:old.body}
 });
 await ready();
 await ev(info=>{
  selectFirst();check(sheet.innerText.includes(info.name),'date navigation');
  pressUi('years/original');check(sheet.dataset.open==='memories'&&sheet.innerText.includes(info.name),'editor did not locate original');
  pressUi('memories/edit');check($('correctText').value===info.text,'edited the wrong row');
  $('correctText').value='鲸鱼广场 · 蓝穗住进星灯旅舍。';$('correctDate').value='2025-12-31';$('correctTime').value='23:59';
  pressUi('memories/commit');
  const changed=journal.read('owner',currentRow());
  check(changed.corrected&&changed.amendment&&localDate(changed.stamp)==='2025-12-31','editor failed');
  check(journal.raw(info.uid).body===info.text,'editor overwrote original');
  dispatch('years')
 },admission);
 await ready();
 await ev(info=>{
  pressUi('years/tab/honors');const card=firstCard();
  check(card?.innerText.includes('2025-12-31')&&card.innerText.includes('蓝穗'),'correction not reflected');
  card.click();check(!sheet.innerText.includes(info.name)&&sheet.innerText.includes('已修订'),'old name leaked');
  pressUi('years/day/2025-12-31');check(sheet.querySelectorAll('.yrLine').length===1,'wrong corrected day');
  dispatch('years/day/'+localDate(info.at));check(!sheet.querySelector('[data-year-kind="inn"]'),'newspaper brought back obsolete date');
  dispatch('years')
 },admission);
 await ready();await ev(()=>selectFirst());await shot('annual-real-editor');
 await reload();await start();
 await ev(()=>dispatch('years'));await ready();
 await ev(info=>{
  selectFirst();check(sheet.innerText.includes('2025-12-31'),'lost correction after reload');
  pressUi('years/original');pressUi('memories/history/0');pressUi('memories/undo');pressUi('memories/commit');
  const x=journal.read('owner',currentRow());
  check(!x.corrected&&x.stamp===info.at&&x.body===info.text,'undo failed');
  dispatch('years')
 },admission);
 await ready();
 await ev(info=>{
  selectFirst();check(sheet.innerText.includes(info.name)&&sheet.innerText.includes(localDate(info.at)),'undo did not reach yearbook');
  markRecord(currentRow(),0,true);step()
 },admission);
 await ready();
 await ev(()=>{
  check(!firstCard()&&!sheet.querySelector('.yrReceipt'),'hidden row returned through a different source');
  markRecord(currentRow(),0,false);step()
 });
 await ready();
 await ev(info=>{
  check(firstCard()?.innerText.includes(info.name),'restore not reflected');
  firstCard().click();check(sheet.querySelector('.yrReceipt'));
  // New public facts or unrelated records cannot kick the reader out of a source.
  storeEntries([entry('event','me','鲸鱼广场 · 到了广场。')]);step();
  check(sheet.querySelector('.yrReceipt')&&sheet.innerText.includes(info.name),'lost source after concurrent append');
  check(S.isle.locals.length===1&&journal.revisions(info.uid).length===2,'extra mutation')
 },admission);
 console.log('PASS live memories editor, private correction across years, original retained, undo, hide/unhide, reload, concurrent append');
}).catch(e=>{console.error(e);process.exitCode=1});
