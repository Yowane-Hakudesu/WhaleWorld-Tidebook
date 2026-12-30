// No real profiles, network, camera, album or release builds. The supplied
// Edge fixture loads the ordinary game and captures its own local canvas.
const bay=require('./baytest.cjs');
async function fixture(ev){
 await ev(()=>{
  cancel();closePanel();prefs.sound=false;nourish(100);
  S.travel.next=S.nextInvite=utc+30*86400000;nextStroll=now+99999999;
  window.sv=pierMods.souvenirs;
  window.btShelfTest=pierMods.capsule;
  window.frontItem=(n=1)=>S.souvenirs.box.find(o=>o.id===n);
  window.btExampleText='那年海风吹过，沙滩上的贝壳像散落的星星。';
  window.btHtmlExample='<img src=x onerror=window.leak=1> × 星星 & 手信';
  window.gbutton=k=>sheet.querySelector('[data-ui="capsule/'+k+'"]');
  window.tap=k=>{const b=gbutton(k);check(b&&!b.disabled,'missing '+k);b.click()};
  window.use=k=>{const b=gbutton(k);check(b&&!b.disabled,'missing '+k);return dispatch('capsule/'+k)};
  window.runPhoto=()=>{closePanel();render();const p=photoCapture(false);check(p?.card?.jpg?.startsWith('/9j/'),'real JPEG');return p};
  window.keepShell=()=>{
   cancel();closePanel();nourish(100);step(2);const n=S.souvenirs.last+1;
   shells+=1;dispatch('souvenirs/choose/shell');pressUi('souvenirs/mark/shell');
   check(frontItem(n)?.item==='shell','real numbered item');return frontItem(n)
  };
  window.endDay=(days=1)=>{
   const d=new Date(utc);d.setDate(d.getDate()+days);utc=+d;nourish(100)
  };
  window.first=(n=1)=>{
   closePanel();dispatch('capsule');tap('new');tap('pick/'+n);tap('select/0')
  };
  window.caption=(text=btExampleText,days=1)=>{
   $('btWords').value=text;tap('days/'+days);tap('preview')
  };
  window.normal=(n=1,text=btExampleText)=>{first(n);caption(text)};
  window.bottle=(n=0)=>native?native.capsuleRead(n):localStorage.getItem('whale.capsule1.'+n)??'null';
  window.meta=()=>JSON.parse(native?native.load():localStorage.getItem('whale.town1'));
  window.protectedState=()=>{
   const value=JSON.stringify(meta());
   check(!value.includes('那年海风')&&!value.includes('/9j/')&&!JSON.stringify(S).includes('那年海风'),'small public snapshot');
   check(!localStorage.chronicle?.includes('那年海风')&&!localStorage.chronicle?.includes('/9j/'),'no transcript');
   check(!records({query:'那年海风',limit:20}).length,'no searchable private words')
  };
  window.photoReady=async()=>{
   const c=sheet.querySelector('canvas[data-glass]');
   for(let i=0;c&&!c.dataset.ready&&i<80;i++)await new Promise(r=>setTimeout(r,20));
   check(c?.dataset.ready==='1'&&c.width===320&&c.height===240,'rendered original photo')
  };
  check(sv&&btShelfTest&&S.capsules.length===12,'capsule and keepsakes registered')
 })
}


async function basic({ev,shot,reload}){
 await fixture(ev);
 await ev(()=>{
  dispatch('pier');pressUi('capsule');widthOK();tap('new');
  check(!gbutton('pick/1'),'no fake items');
  const q=keepShell();tap('item/'+q.id);check(!gbutton('select/0'),'no external photo');
  const p=runPhoto();photoDetail(p);check(!!gbutton('photo/'+p.key),'album link');tap('photo/'+p.key);tap('pick/1');
  check($('btWords')&&$('btDate'),'prefilled photo');
  closePanel();dispatch('capsule');tap('new');widthOK()
 });
 await shot('btObjects390');
 await ev(async()=>{tap('pick/1');await photoReady();widthOK()});await shot('btPhotos390');
 await ev(async()=>{
  tap('select/0');tap('preview');check(!gbutton('seal'),'empty note');
  $('btWords').value=btExampleText;$('btDate').value=localDate(clock());tap('preview');check(!gbutton('seal'),'today forbidden');
  $('btDate').value='2027-02-31';tap('preview');check(!gbutton('seal'),'invalid calendar date');
  tap('days/1');$('btWords').value='再来的时候，你还记得那阵海风吗？';await photoReady();widthOK()
 });await shot('btLetter390');
 await ev(async()=>{
  $('btWords').value=btHtmlExample;tap('preview');check(!sheet.querySelector('img[src=x]')&&!window.leak,'escaped message');
  tap('write');check($('btWords').value===btHtmlExample,'retain message on edit');$('btWords').value=btExampleText;tap('preview');await photoReady();widthOK()
 });await shot('btPreview390');
 await ev(async()=>{
  const v=frontItem(),id=v.uid,prior=[cash,shells,S.earned,S.spent];
  await use('seal');
  check(v.lock&&v.lock===S.capsules[0].key&&meta().S.souvenirs.box[0].lock===v.lock&&sv.entries().length===0,'exclusive saved lock');
  const c=JSON.parse(bottle()).contents,p=photoRow(0);
  check(c.photo.jpg===p.card.jpg&&c.words===btExampleText&&c.uid===id&&p.card.stamp===c.photo.stamp,'private full copy');
  check(!gbutton('open/0')&&!sheet.innerText.includes(btExampleText)&&!gbutton('drop/0'),'sealed contents hidden');
  dispatch('capsule/open/0');dispatch('capsule/erase/0');check(v.lock&&bottle()!=='null','early replay');
  dispatch('souvenirs/open/1');check(!sheet.querySelector('[data-ui="souvenirs/unpin/1"]'),'sealed item cannot leave box');tap('item/1');
  photoWriteSlot(0,null);check(photoRow(0)===null&&JSON.parse(bottle()).contents.photo.jpg===c.photo.jpg,'independent of deletion');
  const fresh=runPhoto();check(fresh.card.jpg!==undefined&&fresh.slot===0,'album can be reused');
  check(JSON.stringify(prior)===JSON.stringify([cash,shells,S.earned,S.spent]),'no charge or duplication');
  protectedState();dispatch('capsule');widthOK()
 });await shot('btShelf390');
 await reload();await fixture(ev);
 await ev(async()=>{
  const v=frontItem(),old=v.lock;check(old&&S.capsules[0].key===old,'reload sealed');
  dispatch('capsule');tap('view/0');endDay(-3);tap('view/0');check(!gbutton('open/0'),'clock rollback');
  endDay(4);tap('view/0');check(!!gbutton('open/0')&&v.lock,'date reached does not auto-open');
  const prior=[cash,shells,S.earned,S.spent];
  await use('open/0');check(!v.lock&&v.opened.length===1&&meta().S.capsules[0].opened&&sv.entries()[0].uid===v.uid,'exactly the same item');
  check(sheet.innerText.includes(btExampleText)&&!window.leak,'private letter visible only after release');
  dispatch('capsule/open/0');dispatch('capsule/take/0');
  check(v.opened.length===1&&sv.entries().length===1&&JSON.stringify(prior)===JSON.stringify([cash,shells,S.earned,S.spent]),'no duplicate');
  await photoReady();protectedState();widthOK()
 });await shot('btOpen390');
 await reload();await fixture(ev);
 await ev(async()=>{
  dispatch('capsule');tap('view/0');await photoReady();check(sheet.innerText.includes(btExampleText),'opened copy retained');
  tap('drop/0');tap('view/0');check(bottle()!=='null'&&gbutton('drop/0'),'cancel deletion');
  tap('drop/0');tap('erase/0');check(bottle()==='null'&&photoRow(0)&&sv.entries().length===1,'only reviewed copy deleted');
  normal();await use('seal');check(frontItem().lock&&frontItem().lock!==frontItem().opened[0],'fresh seal in reused slot')
 })
}


async function browserFaults({ev,reload,shot}){
 await fixture(ev);
 await ev(async()=>{
  const v=keepShell();runPhoto();normal();
  const write=Storage.prototype.setItem;window.realSet=write;
  Storage.prototype.setItem=function(k,v){
   if(this===localStorage&&k==='whale.capsule1.0')throw Error('simulated storage full');
   return write.call(this,k,v)
  };
  await use('seal');
  check(!v.lock&&!meta().S.souvenirs.box[0].lock&&bottle()==='null','write failure keeps item');
  Storage.prototype.setItem=function(k,v){
   if(this===localStorage&&k==='whale.town1')throw Error('simulated snapshot full');
   return write.call(this,k,v)
  };
  normal();await use('seal');
  check(!v.lock&&!meta().S.souvenirs.box[0].lock&&bottle()!=='null','only pending copy, not sealed');
  tap('view/0');check(gbutton('retry/0')&&!gbutton('open/0'),'pending recovery');
  await use('retry/0');check(!v.lock,'second save failure retains item');
  Storage.prototype.setItem=write;
  photoWriteSlot(0,null)
 });
 await shot('btPending320');
 await reload();await fixture(ev);
 await ev(async()=>{
  dispatch('capsule');tap('view/0');await use('retry/0');
  const v=frontItem(),key=v.lock;
  check(key&&meta().S.souvenirs.box[0].lock===key,'pending resumed using private copy');
  endDay();
  const write=Storage.prototype.setItem,read=Storage.prototype.getItem;
  Storage.prototype.getItem=function(k){if(k==='whale.capsule1.0')throw Error('storage offline');return read.call(this,k)};
  dispatch('capsule');tap('view/0');check(!gbutton('open/0')&&!gbutton('recover/0')&&!gbutton('drop/0')&&v.lock,'unavailable backend');
  Storage.prototype.getItem=read;tap('view/0');
  Storage.prototype.setItem=function(k,v){if(k==='whale.town1')throw Error('failed snapshot');return write.call(this,k,v)};
  await use('open/0');check(v.lock===key&&!v.opened?.length&&meta().S.souvenirs.box[0].lock===key,'commit failure no phantom unlock');
  Storage.prototype.setItem=write;
  const original=bottle();
  localStorage.setItem('whale.capsule1.0',original.slice(0,-19));dispatch('capsule');tap('view/0');
  check(!gbutton('open/0')&&gbutton('recover/0'),'damaged backup');
  tap('recover/0');check(v.lock===key&&!sheet.innerText.includes(btExampleText),'ask before returning original');
  localStorage.setItem('whale.capsule1.0',original);tap('take/0');check(v.lock===key&&gbutton('open/0'),'stale recovery confirmation');
  localStorage.setItem('whale.capsule1.0',original.replace('星星','天边'));dispatch('capsule');tap('view/0');
  check(gbutton('recover/0'),'check catches malformed contents');
  tap('recover/0');tap('take/0');check(!v.lock&&v.opened[0]===key&&bottle()!=='null','specific unit, preserve damaged copy');
  localStorage.setItem('whale.capsule1.0',original);dispatch('capsule');tap('view/0');await photoReady();
  check(sheet.innerText.includes(btExampleText)&&v.opened.length===1,'restored private copy');
  tap('drop/0');localStorage.setItem('whale.capsule1.0',original.slice(0,-11));tap('erase/0');
  check(bottle()!=='null','never erase different copy');widthOK();protectedState()
 });
 await shot('btRecovered320')
}
async function concurrency({ev,shot}){
 await fixture(ev);
 await ev(async()=>{
  const v=keepShell(),p=runPhoto(),photo=p.card;
  normal();
  photoWriteSlot(0,{...photo,sky:'不同的天气'});await use('seal');
  check(!v.lock&&bottle()==='null','reject substituted original with same stamp');
  photoWriteSlot(0,{...photo,jpg:'/9j/AAAA'});
  normal();await use('seal');check(!v.lock&&bottle()==='null','bad JPEG never seals');
  photoWriteSlot(0,photo);normal();
  const create=window.createImageBitmap;
  window.createImageBitmap=async(...args)=>{await new Promise(r=>{window.unlockTest=r});return create(...args)};
  const waiting=use('seal');
  dispatch('capsule/seal');check(!v.lock&&bottle()==='null','double-click during decode');
  closePanel();unlockTest();await waiting;
  check(!v.lock&&bottle()==='null','closed during decode');
  window.createImageBitmap=create;normal();
  const before=sv.entries()[0];sv.seal(v.id,'already.claimed');
  await use('seal');check(v.lock==='already.claimed'&&bottle()==='null','physical item claimed elsewhere');
  sv.release(v.id,'already.claimed');check(keepId(before,v),'same test item');
  function keepId(a,b){return a.id===b.id&&a.uid===b.uid}
  normal();await use('seal');const key=v.lock;
  S.capsules[0]=null;dispatch('capsule');tap('view/0');check(!gbutton('drop/0'),'item lock reconstructs missing slip');
  endDay();dispatch('capsule');tap('view/0');
  window.createImageBitmap=async()=>{throw Error('decode unavailable')};
  await use('open/0');check(v.lock===key&&gbutton('take/0'),'decode failure demands separate confirmation');
  window.createImageBitmap=create;tap('view/0');await use('open/0');check(!v.lock&&v.opened.includes(key),'retry after decoder recovers');
  tap('drop/0');btShelfTest.cover();dispatch('capsule/erase/0');
  check(sheet.hidden&&bottle()!=='null','background cancels deletion');
  normal();await use('seal');check(v.lock===S.capsules[1].key,'second independent bottle');
  localStorage.removeItem('whale.capsule1.1');dispatch('capsule');tap('view/1');
  check(!gbutton('recover/1')&&v.lock,'missing file not a shortcut');
  endDay();tap('view/1');tap('recover/1');tap('take/1');
  check(!v.lock&&sv.entries().length===1&&v.opened.length===3&&meta().S.capsules[1].opened,'recover without a new item');
  protectedState();widthOK()
 });
 await shot('btNoCopy320')
}


async function nativeWorld({ev,reload,page},pc){
 await page.addInitScript(pc=>{
  const val=k=>localStorage.getItem(k)??'null';
  const put=(k,v)=>{localStorage.setItem(k,v);return true};
  window.apiFault='';
  window.apiChecks=[];
  window.btSendBackground=()=>{};
  if(pc)window.whalePC={on(k,f){if(k==='background')window.btSendBackground=f},command(){},notice(){}};
  window.Harbor={
   load:()=>val('whale.town1'),save:v=>put('whale.town1',v),
   hasAI:()=>false,notificationsOn:()=>false,motion(){},
   photoRead:n=>val('album'+n),photoWrite:(n,v)=>put('album'+n,v),
   capsuleRead:n=>apiFault==='read'?'':val('glass'+n),
   capsuleWrite(n,v,e){
    if(!Number.isInteger(n)||n<0||n>=12||v.length>100000||val('glass'+n)!==e||apiFault==='write')return false;
    if(apiFault==='short')return put('glass'+n,v.slice(0,-10));
    return put('glass'+n,v)
   },
   capsuleCommit(v){
    const target=JSON.parse(v).S,old=S.souvenirs.box.find(o=>o.id===1);
    apiChecks.push([!!old.lock,!!target.souvenirs.box.find(o=>o.id===1)?.lock]);
    if(apiFault==='commit'||v.length>600000)return false;
    return put('whale.town1',v)
   }
  }
 },pc);
 await reload();await fixture(ev)
}


async function desktop(ctx){
 const {ev,shot,reload}=ctx;
 await nativeWorld(ctx,true);
 await ev(async()=>{
  const v=keepShell();runPhoto();normal(1,'愿明年夏天，还能见到月牙海滩。');
  await use('seal');check(v.lock&&apiChecks.length===1&&!apiChecks[0][0]&&apiChecks[0][1],'persist then lock');
  endDay();tap('view/0');dispatch('capsule');widthOK()
 });
 await shot('btDue1280');
 await reload();await fixture(ev);
 await ev(async()=>{
  const v=frontItem();dispatch('capsule');tap('view/0');
  await use('open/0');check(!v.lock&&apiChecks[0][0]&&!apiChecks[0][1],'persist then release');
  await photoReady();widthOK()
 });
 await shot('btDesktop1280');
 await ev(()=>{
  tap('drop/0');btSendBackground(true);btSendBackground(false);dispatch('capsule/erase/0');
  check(bottle()!=='null'&&sheet.dataset.open!=='capsule','desktop background protects confirmation')
 })
}


async function android(ctx){
 const {ev,shot}=ctx;
 await nativeWorld(ctx,false);
 await ev(async()=>{
  const v=keepShell();runPhoto();
  normal();S.testPressure='界'.repeat(600000);
  await use('seal');delete S.testPressure;
  check(!v.lock&&!apiChecks.length&&bottle()==='null','oversize world rejected before copying content');
  apiFault='short';normal();await use('seal');
  check(!v.lock&&!apiChecks.length&&bottle()!=='null','truncated independent backup');
  apiFault='';tap('view/0');tap('drop/0');tap('erase/0');check(bottle()==='null','explicit damaged draft cleanup');
  apiFault='write';normal();await use('seal');
  check(!v.lock&&!apiChecks.length&&bottle()==='null','native write failure');
  apiFault='commit';normal();await use('seal');
  check(!v.lock&&apiChecks.length===1&&bottle()!=='null'&&!meta().S.souvenirs.box[0].lock,'failed synchronous commit');
  apiFault='read';dispatch('capsule');check(!gbutton('new'),'native unavailable never falls back');
  apiFault='';dispatch('capsule');tap('view/0');await use('retry/0');check(v.lock,'native resume');
  endDay();tap('view/0');apiFault='commit';await use('open/0');
  check(v.lock&&meta().S.souvenirs.box[0].lock&&!v.opened?.length,'synchronous commit failure leaves item sealed');
  apiFault='';await use('open/0');check(!v.lock&&v.opened.length===1,'one successful release');
  protectedState();widthOK()
 });
 await shot('btAndroid320')
}


async function rack({ev,shot,reload}){
 await fixture(ev);
 await ev(async()=>{
  runPhoto();for(let i=1;i<=12;i++){
   keepShell();normal(i,'第 '+i+' 封信。');
   await use('seal');check(S.capsules[i-1]?.key===frontItem(i).lock,'bottle '+i)
  }
  const first=bottle();dispatch('capsule');
  check(!gbutton('new')&&gbutton('view/11')&&sv.entries().length===0,'all slots are reserved');
  dispatch('capsule/item/999');check(bottle()===first,'full rack no eviction');dispatch('capsule');
  widthOK()
 });
 await shot('btFull320');
 await reload();await fixture(ev);
 await ev(async()=>{
  endDay();
  const last=bottle(11);
  dispatch('capsule');tap('view/0');await use('open/0');
  check(sv.entries().length===1&&frontItem(12).lock,'one bottle at a time');
  tap('drop/0');tap('erase/0');normal();await use('seal');
  check(bottle(11)===last&&!sv.entries().length,'explicit reuse isolated');
  widthOK()
 })
}


async function touchAndDates({page,ev,shot}){
 await fixture(ev);
 await ev(()=>{keepShell();runPhoto();dispatch('capsule')});
 const tap=k=>page.locator('[data-ui="capsule/'+k+'"]').tap();
 await tap('new');await tap('pick/1');await tap('select/0');
 await page.locator('#btWords').fill('到了那年的二月，要再来看看海。');
 await page.locator('#btDate').fill('2028-02-29');
 await tap('preview');await ev(async()=>{await photoReady();widthOK();check(gbutton('seal'),'leap date')});
 await shot('btConfirm320');
 await tap('seal');
 await page.waitForFunction(()=>!!gbutton('view/0'),null,{polling:20});
 await ev(()=>{
  const q=frontItem();check(!!q.lock&&gbutton('view/0'),'touch seal');
  utc=+new Date(2028,1,28,23,59,59);
  tap('view/0');check(!gbutton('open/0'),'before leap day');
  utc+=1000;tap('view/0');check(gbutton('open/0')&&q.lock,'local midnight')
 });
 await tap('open/0');
 await page.waitForFunction(()=>!!gbutton('drop/0'),null,{polling:20});
 await ev(async()=>{await photoReady();widthOK();check(!frontItem().lock&&frontItem().opened?.length===1,'touch open')});
 await shot('btLeap320')
}
async function oldSave({ev,reload,page}){
 await fixture(ev);
 await ev(()=>{keepShell();runPhoto();delete S.capsules;save()});
 await page.addInitScript(()=>{
  window.Harbor={load:()=>localStorage.getItem('whale.town1')||'null',save:s=>localStorage.setItem('whale.town1',s),hasAI:()=>false,notificationsOn:()=>false,motion(){},
   photoRead:n=>localStorage.getItem('whale.album1.'+n)??'null',
   photoWrite:(n,s)=>{localStorage.setItem('whale.album1.'+n,s);return true}}
 });
 await reload();await fixture(ev);
 await ev(()=>{
  check(!S.capsules.some(Boolean)&&sv.entries().length===1&&photoRow(0)?.card,'additive empty rack');
  dispatch('capsule');check(!gbutton('new'),'old bridge safe fallback');
  dispatch('capsule/item/1');check(!gbutton('select/0')&&!frontItem().lock&&photoRow(0)?.card,'old bridge cannot claim any item');
  widthOK()
 })
}
(async()=>{
 await bay(basic);console.log('PASS real keepsake and JPEG, privacy, dates, reload, release, deletion, reuse');
 const small={viewport:{width:320,height:688}};
 await bay(browserFaults,small);console.log('PASS unavailable storage, failed world saves, interrupted sealing, damaged private copy, stale deletes');
 await bay(concurrency,small);console.log('PASS decode errors, stale and duplicate actions, background, changed item, missing copy and marker');
 await bay(desktop,{viewport:{width:1280,height:800},isMobile:false,hasTouch:false});console.log('PASS desktop bridge contract and background');
 await bay(android,small);console.log('PASS Android bridge contract and readback faults');
 await bay(rack,small);console.log('PASS twelve independent slots with explicit reuse');
 await bay(touchAndDates,small);console.log('PASS physical touch path, custom date, leap day and local midnight');
 await bay(oldSave,small);console.log('PASS old snapshots and missing native interface');
})().catch(e=>{console.error(e.stack);process.exitCode=1})
