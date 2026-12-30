// Private, deterministic browser only. No device, network, user data or video.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const root=path.resolve(process.env.WHALE_GAME_DIR||path.join(__dirname,'../game'));
const shots=process.env.WHALE_PHOTO_SHOTS;
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[],external=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.origin!=='https://whale.invalid'){external.push(u.origin);return r.abort()}
   return r.fulfill({path:path.join(root,path.basename(u.pathname))})
  });
  await page.addInitScript(()=>{
   let seed=154;
   Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
   window.utc=Number(sessionStorage.utc)||+new Date(2026,11,28,10,4);
   Date.now=()=>utc;window.requestAnimationFrame=()=>0
  });
  const prepare=()=>page.evaluate(()=>{
   $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');follow();render();
   window.check=(ok,msg)=>{
    if(!ok)throw Error(msg+' '+JSON.stringify({map:map.id,pos:[hero.x,hero.y],condition,
     panel:sheet.dataset.open,n:albumRows?.length,pose:livingPose(),note:sheet.querySelector('.pbNote')?.textContent,
     hint:$('hint').textContent}))
   };
   window.step=(ms=100)=>{now+=ms;utc+=ms;render()};
   window.clickUI=(id,key='')=>{
    const full='photolife/'+id+(key?'/'+key:'');
    const el=sheet.querySelector('[data-ui="'+full+'"]');check(el?.getClientRects().length,'missing or hidden '+full);el.click()
   };
   window.openAlbum=()=>{dispatch('photolife');check(sheet.dataset.open==='album','album entry')};
   window.focusPhoto=()=>albumFocus.row.key;
   window.sceneCopies=0;window.cameraDraws=0;window.privateLines=0;
   const ctx=CanvasRenderingContext2D.prototype,draw=ctx.drawImage,text=ctx.fillText;
   ctx.drawImage=function(...a){
    if(this.canvas===cv&&a[0]===lifeAtlas.get('tidephoto')?.img&&livingPose()==='camera'){
     const cell=livingRects.tidephoto[dressIndex()*4];
     check(a.slice(1,5).every((v,i)=>v===cell[i]),'wrong camera sprite cell');
     cameraDraws++
    }
    if(a[0]===cv&&this.canvas.width===320&&this.canvas.height===240){
     check(a.length===9&&a[1]>=0&&a[2]>=0&&a[1]+a[3]<=cv.width+.1&&a[2]+a[4]<=cv.height+.1,'scene crop bounds');
     sceneCopies++
    }
    if(a[0]===overlay&&this.canvas.width===320)throw Error('labels must not be copied');
    return draw.apply(this,a)
   };
   ctx.fillText=function(...a){
    if(String(a[0]).includes('私密')){
     check(this.canvas===overlay,'private text outside labels');privateLines++
    }
    return text.apply(this,a)
   }
  });
  async function picture(name){
   await page.evaluate(()=>{update(0);render()});
   await page.waitForFunction(()=>[...sheet.querySelectorAll('canvas[data-photo]')].every(e=>e.dataset.ready),null,{polling:60,timeout:4200});
   assert.equal(await page.evaluate(()=>sheet.scrollWidth<=sheet.clientWidth+1),true,'panel overflow');
   if(shots){
    fs.mkdirSync(shots,{recursive:true});
    await page.screenshot({path:path.join(shots,'v154-photo-'+name+'.png')})
   }
  }
  await page.goto('https://whale.invalid/index.html');await prepare();
  await page.evaluate(()=>{
   openAlbum();check(!albumPrefs.enabled&&!albumRows.length,'fresh album defaults');
  });
  await page.waitForFunction(()=>livingReady('camera'),null,{polling:60,timeout:6500});
  await picture('empty');
  const autoButton=page.locator('[data-ui="photolife/auto"]');
  await autoButton.tap({timeout:3000});assert.equal(await page.evaluate(()=>albumPrefs.enabled),true);
  await autoButton.tap({timeout:3000});assert.equal(await page.evaluate(()=>albumPrefs.enabled),false);
  await page.evaluate(()=>{
   closePanel();dispatch('sky/6');step(6000);openAlbum();
   check(!albumRows.length&&!sceneCopies,'no default autosnap');
   const energy=S.energy,hp=S.hp;
   S.energy=1;clickUI('snap');check(!albumShot&&sheet.textContent.includes('歇一会儿'),'energy guard');S.energy=energy;
   S.hp=5;clickUI('snap');check(!albumShot&&sheet.textContent.includes('照顾好'),'health guard');S.hp=hp;
   personalTrip={stage:'walk'};clickUI('snap');check(!albumShot,'personal trip guard');personalTrip=null;
   camera.pan=true;camera.x=hero.x+20;render();clickUI('snap');
   check(!albumShot&&sheet.textContent.includes('入镜'),'camera guard');follow();render();
   clickUI('snap');check(albumShot&&sheet.hidden&&livingPose()==='camera','camera action');
   step(300);check(albumShot&&!sceneCopies,'wait for pose');
   speak('me','私密对话',5000);show('私密输入',5000);debug=true;render()
  });
  await page.waitForFunction(()=>livingReady('camera'),null,{polling:60,timeout:6500});
  await page.evaluate(()=>{
   step(300);debug=false;
   check(sceneCopies===1&&cameraDraws&&privateLines&&albumRows.length===1&&sheet.dataset.open==='photodetail','single scene only');
   const r=albumRows[0];
   check(r.card.jpg.startsWith('/9j/')&&r.source.length<=96000&&!r.source.includes('私密'),'safe bounded jpeg');
   check(r.card.place===locationName()&&r.card.sky===weather&&r.card.line.includes('星光'),'metadata');
   check(!JSON.stringify(pack()).includes(r.card.jpg.slice(0,80)),'no photo in world save');
   clickUI('star',focusPhoto());check(albumRows[0].card.star,'favorite');
   check(!albumRows[0].card.auto,'manual');voicesOnMap.clear();$('hint').hidden=true;render();
   sessionStorage.utc=utc
  });
  await picture('detail');await page.reload();await prepare();
  await page.evaluate(()=>{
   openAlbum();check(albumRows.length===1&&albumRows[0].card.star,'favorite after reload');
   check(photoSummary().includes('珍藏 1'),'summary');clickUI('stars');check(photoVisible().length===1,'filter');
   clickUI('open',albumRows[0].key);
   dispatch('photolife/confirm/'+focusPhoto());check(photoReadSlot(0)!=='null','confirm guard');
   clickUI('drop',focusPhoto());check(sheet.dataset.open==='photodrop'&&sheet.textContent.includes('已珍藏'),'confirm before delete');
   sleepGame();wake();
   check(sheet.dataset.open==='photodetail'&&!albumFocus.confirm&&albumFocus.row===albumRows[0],'wake rebinds an open photo and cancels pending deletion');
   clickUI('drop',focusPhoto());
   clickUI('open',focusPhoto());check(photoReadSlot(0)!=='null','cancel deletion');
   const original=albumRows[0].source;
   clickUI('drop',focusPhoto());localStorage.setItem(albumPrefix+0,original+' ');
   clickUI('confirm',focusPhoto());check(photoReadSlot(0)===original+' ','stale deletion guard');
   clickUI('all');clickUI('auto');check(albumPrefs.enabled,'opt in');
   closePanel();dispatch('sky/8');step(5000);
   check(albumRows.length===2&&albumRows[0].card.auto&&albumRows[0].card.sky==='赤雾蜃潮','rare photo');
   const day=albumPrefs.day;
   openAlbum();clickUI('open',albumRows[0].key);clickUI('drop',focusPhoto());clickUI('confirm',focusPhoto());
   check(albumRows.length===1&&albumRows[0].card.star&&photoReadSlot(1)==='null','delete one');
   clickUI('auto');clickUI('auto');closePanel();dispatch('sky/7');step(5000);
   check(albumRows.length===1&&photoOptions().day===day,'deletion or toggle does not rearm');
   sessionStorage.utc=utc
  });
  await page.reload();await prepare();
  await page.evaluate(()=>{
   dispatch('sky/6');step(5000);openAlbum();check(albumRows.length===1&&albumPrefs.enabled,'daily cap after reload');
   closePanel();utc-=86400000;step(5000);check(albumRows.length===1,'clock rollback');
   utc+=2*86400000;S.fullUntil=clock()+24*HOUR;hero.x=23;hero.y=32;follow();
   dispatch('sky/1');step(5000);check(albumRows.length===1,'ordinary weather');
   dispatch('sky/7');window.pcBackground=true;step(5000);check(albumRows.length===1,'background guard');
   window.pcBackground=false;step(5000);check(albumRows.length===2,'new day');
   openAlbum();clickUI('auto');check(!albumPrefs.enabled,'opt out');closePanel();
   hero.x=14;hero.y=16;follow();dispatch('sky/0');showLivingPose('smile',1200);openAlbum();clickUI('snap');check(!albumShot,'busy pose');
   step(1500);clickUI('snap');step(620)
  });
  if(await page.evaluate(()=>!!albumShot)){
   await page.waitForFunction(()=>livingReady('camera'),null,{polling:60,timeout:6500});
   await page.evaluate(()=>step(220))
  }
  await page.evaluate(()=>{
   check(albumRows.length===3&&albumRows[0].card.sky==='晴'&&new Set(albumRows.map(r=>r.card.place)).size===3,'three scenes');
   clickUI('list');check(sheet.querySelectorAll('.pbPrint').length===3,'thumbnail grid')
  });
  await picture('book');
  await page.setViewportSize({width:320,height:670});
  await page.evaluate(()=>{resize();render()});await picture('compact');
  await page.evaluate(()=>{
   clickUI('stars');check(sheet.querySelectorAll('.pbPrint').length===1,'filter thumbnails');
   clickUI('open',photoVisible()[0].key);clickUI('star',focusPhoto());
   check(!photoVisible().length&&sheet.dataset.open==='album','remove favorite from filter');
   clickUI('all');const first=albumRows[0].source;
   const set=Storage.prototype.setItem,remove=Storage.prototype.removeItem,get=Storage.prototype.getItem;
   Storage.prototype.setItem=()=>{throw Error('quota')};Storage.prototype.removeItem=()=>{throw Error('readonly')};
   clickUI('auto');check(!albumPrefs.enabled,'failed toggle');
   clickUI('open',albumRows[0].key);clickUI('star',focusPhoto());check(photoReadSlot(albumRows[0].slot)===first,'failed star');
   clickUI('drop',focusPhoto());clickUI('confirm',focusPhoto());check(albumRows.length===3&&photoReadSlot(albumRows[0].slot)===first,'failed delete');
   clickUI('list');step(1800);clickUI('snap');step(620);
   check(!albumShot&&albumRows.length===3&&$('hint').textContent.includes('未保存'),'full storage');
   Storage.prototype.setItem=set;Storage.prototype.removeItem=remove;
   Storage.prototype.getItem=()=>{throw Error('read')};openAlbum();
   check(!albumRows&&sheet.textContent.includes('读不到'),'read error');Storage.prototype.getItem=get;clickUI('list');
   check(albumRows.length===3&&photoReadSlot(albumRows[0].slot)===first,'recover originals');
   localStorage.setItem(albumPrefix+3,'not-json');openAlbum();
   check(!albumRows.at(-1).card&&albumRows.length===4,'broken row reserved');
   clickUI('open',albumRows.at(-1).key);clickUI('drop',focusPhoto());clickUI('confirm',focusPhoto());
   check(photoReadSlot(3)==='null','broken row removal');
   for(let i=3;i<12;i++)photoWriteSlot(i,{...albumRows[0].card,stamp:clock()+i});
   openAlbum();check(albumRows.length===12&&!sheet.querySelector('[data-ui="photolife/snap"]'),'full album');
   const before=Array.from({length:12},(_,i)=>photoReadSlot(i));dispatch('photolife/snap');
   check(!albumShot&&before.every((s,i)=>photoReadSlot(i)===s),'no replacement');
   clickUI('open',albumRows[0].key);clickUI('drop',focusPhoto());clickUI('confirm',focusPhoto());
   check(albumRows.length===11&&sheet.querySelector('[data-ui="photolife/snap"]'),'free slot');
   closePanel();step(2000);openAlbum();clickUI('snap');step(100);openAlbum();step(700);
   check(!albumShot&&albumRows.length===11,'new panel cancels pending shot');
   step(1800);const data=lifeAtlas.get('tidephoto'),img=data.img;
   data.img=new Image();clickUI('snap');step(650);check(albumShot,'wait on missing camera art');
   step(740);check(!albumShot&&albumRows.length===11&&sheet.textContent.includes('对好焦'),'no idle substitute');
   data.img=img;step(1000);openAlbum();
   check(photoWords('灯塔北坡','晴',clock()).includes('灯塔'),'local flavor')
  });
  // Exercise the desktop layout with an isolated synchronous bridge. The
  // browser's prior album deliberately remains present to detect any fallback.
  await page.setViewportSize({width:1280,height:800});
  await page.addInitScript(()=>{
   window.whalePC={on(){},command(){},notice(){}};
   window.Harbor={
    hasAI:()=>false,save:v=>sessionStorage.world=v,load:()=>sessionStorage.world||'null',
    notificationsOn:()=>false,motion(){},chronicleRead:()=>'[]',chronicleAdd:()=>true,chronicleMark:()=>true,
    shoreRead:()=>'[]',shoreWrite:()=>true,
    photoRead:k=>window.blockRead?'':sessionStorage.getItem('pb.'+k)??'null',
    photoWrite(k,s){
     if(window.blockWrite||k<0||k>12||s.length>(k===12?128:96000))return false;
     if(s==='null')sessionStorage.removeItem('pb.'+k);else sessionStorage.setItem('pb.'+k,s);return true
    }
   }
  });
  await page.reload();await prepare();
  await page.evaluate(()=>{
   hero.x=23;hero.y=32;follow();refreshHud();render();
   check(localStorage.getItem(albumPrefix+0),'browser album still exists');
   openAlbum();check(albumRows.length===0&&!albumPrefs.enabled,'native/browser separation');
   window.blockRead=true;openAlbum();check(!albumRows,'bridge read failure');
   window.blockRead=false;openAlbum();clickUI('snap')
  });
  await page.waitForFunction(()=>livingReady('camera'),null,{polling:60,timeout:6500});
  await page.evaluate(()=>{
   step(610);check(albumRows.length===1&&cameraDraws&&albumRows[0].card.place==='旧码头','desktop photo');
   window.blockWrite=true;clickUI('star',focusPhoto());check(!albumRows[0].card.star,'bridge refused star');
   window.blockWrite=false;clickUI('star',focusPhoto());check(albumRows[0].card.star,'bridge retry');
   check(!sessionStorage.world?.includes(albumRows[0].card.jpg.slice(0,80)),'native save independent');
   $('hint').hidden=true;step(100)
  });
  await picture('desktop');
  await page.reload();await prepare();
  await page.evaluate(()=>{
   openAlbum();check(albumRows.length===1&&albumRows[0].card.star,'native reopen');
   prefs.model='pixel';resize();render();clickUI('snap');step(630);
   check(albumRows.length===2&&sceneCopies===1&&sheet.dataset.open==='photodetail','pixel photo')
  });
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log('PASS 1.5.4 local album: scene privacy, manual pose, daily opt-in, favorites, delete, reload, bounds, failure recovery')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

