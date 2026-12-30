'use strict';
const fixture=require('./baytest.cjs');
const prep=ev=>ev(async()=>{
 cancel();closePanel();prefs.sound=false;S.energy=100;S.fullUntil=clock()+24*HOUR;S.hp=100;S.travel.next=S.nextInvite=clock()+86400000;
 dispatch('sky/0');closePanel();nextStroll=nextPair=now+2e5;for(const o of walkers)o.nextWalk=now+1e6;
 window.D=()=>S.divelog;
 window.diveBtn=(k,v='')=>{const el=sheet.querySelector('[data-ui^="dive/'+k+'/'+v+'"]');check(el&&!el.disabled,'unavailable '+k+' '+v);el.click()};
 window.actD=k=>pressUi('dive/'+k);
 window.waitD=async i=>{const id=['reef','wreck','grotto','jellies'][i];await Promise.all(diveArt.prep(id).map(e=>e.decode()));check(diveArt.ready(id),'art '+id)};
 window.focusD=i=>{diveBtn('follow',i+'/');step(58);diveBtn('study');step(15)};
 window.returnD=()=>{diveBtn('surface');step(50);check(sheet.dataset.open==='dive'&&sheet.innerText.includes('回到旧码头'),'return');widthOK()};
 window.isAtDock=()=>map===town&&pierHere('dock')&&!S.swim&&!S.danger;
 window.loadD=async(i,k='camera')=>{
  dispatch('dive');actD('site/'+i);actD('gear/'+i+'/'+k);await waitD(i);actD('go/'+i+'/'+k);step();
  check(sheet.dataset.open==='diveplay','go '+i);widthOK()
 };
 render()
});
const pacing=async ({ev,page,shot,reload})=>{
 await prep(ev);
 await ev(()=>{dispatch('pier');pressUi('dive');widthOK()});await page.locator('.diveMap img').last().evaluate(el=>el.decode());
 await shot('dive-list');
 await ev(async()=>{actD('site/0');await waitD(0);actD('poses');await waitD(0);widthOK()});
 await shot('dive-poses');
 await ev(async()=>{
  actD('zoom/4');actD('flip');await waitD(0);widthOK()
 });
 await shot('dive-study');
 await ev(async()=>{
  actD('poses');actD('site/0');actD('dock/0');check(walking&&!auto,'route');walkAll();
  check(isAtDock()&&sheet.innerText.includes('装备')||isAtDock()&&sheet.innerText.includes('下水'),'arrive');
  await waitD(0);widthOK();
 });
 await shot('dive-loan');
 await ev(()=>{
  window.base={money:cash,pocket:S.letters.pocket,energy:S.energy};
  actD('go/0/camera');step(21);widthOK();
  check($('deepSea')&&isAtDock()&&S.energy===base.energy-4,'start');
  sessionStorage.stale=sheet.querySelector('[data-ui^="dive/surface/"]').dataset.ui;
 });
 await shot('dive-reef');
 const aim=await page.locator('#deepSea').boundingBox();
 await page.touchscreen.tap(aim.x+.306*aim.width,aim.y+.32*aim.height);
 await ev(()=>{step(27);diveBtn('study');step(6);widthOK()});await shot('dive-approach');
 await ev(()=>{
  step(9);check(D().seen.reef[0]?.at&&bayFacts({kind:'dive',place:'reef'})[0].scope==='private','real touch');
  diveBtn('snap');diveBtn('snap');
  check(photoLoad()&&albumRows.length===1&&albumRows[0].card?.place==='珊瑚园'&&!albumRows[0].card.auto,'real underwater photo');
  check(!native&&!JSON.stringify(pack()).includes(albumRows[0].card.jpg.slice(40,130)),'separate album');
  focusD(1);focusD(2);focusD(3);check(sheet.querySelector('.quiz'),'site choice');widthOK();
 });await shot('dive-quiz');
 await ev(()=>{
  diveBtn('answer','0/');check(!D().seen.reef[3]&&sheet.querySelector('.quiz'),'first answer');diveBtn('answer','1/');
  check(D().seen.reef.every(Boolean)&&bayFacts({kind:'dive'}).length===4,'all sites');returnD();
  check(isAtDock()&&cash===base.money&&base.pocket===S.letters.pocket&&D().runs.length===1,'free return');
 });await shot('dive-return');
 await ev(()=>{pressUi('photolife');widthOK()});await page.waitForFunction(()=>document.querySelector('[data-photo]')?.dataset.ready==='1',null,{polling:80});await shot('dive-photo');
 await reload();await prep(ev);
 await ev(async()=>{
  check(D().runs[0].mask===15&&D().seen.reef.filter(Boolean).length===4&&isAtDock(),'safe reload');
  check(photoLoad()&&albumRows[0].card.sky==='水下','album reload');
  await loadD(0,'air');dispatch(sessionStorage.stale);step();check($('deepSea'),'old callback');
  focusD(0);check(bayFacts({kind:'dive'}).length===4,'same day receipt bound');
  dispatch('dive/book');diveBtn('near');step(50);closePanel();step(10);
  check(sheet.hidden&&D().runs.length===1&&!S.swim,'X returns safely')
 })
};
const expedition=async ({ev,page,shot,reload,assert})=>{
 await prep(ev);await ev(()=>landAt('dock'));
 for(const [i,site] of ['reef','wreck','grotto','jellies'].entries()){
  await ev(async i=>{
   await loadD(i,i%2?'air':'camera');
   const energy=S.energy;
   dispatch('dive/go/'+i+'/camera');dispatch('dive/follow/0/fake');dispatch('dive/answer/0/fake');
   check(S.energy===energy&&$('deepSea')&&!sheet.querySelector('.chosen'),'rejected stale controls');
   step(5);diveBtn('follow',0+'/');step(4);widthOK()
  },i);await shot('sea-'+site);
  await ev(i=>{
   step(44);diveBtn('study');step(13);
   for(const n of [1,2,3])focusD(n);
   check(!!sheet.querySelector('.quiz'),'puzzle available');
   diveBtn('answer',String(i%2)+'/');check(!!sheet.querySelector('.quiz'),'retry wrong answer');
   diveBtn('answer',String(1-i%2)+'/');check(!sheet.querySelector('.quiz'),'answer');
   check([...sheet.querySelectorAll('.depthTargets .checked')].length===4,'all observations');
   check(bayFacts({kind:'dive'}).length===(i+1)*4,'actual receipt count');
   returnD()
  },i);
 }
 await ev(()=>{
  check(S.shoals.album.every(s=>s.dive&&s.notes.some(n=>n.site!=='shore')),'indexed 6 distinct species');
  check(S.shoals.diveKeys.length===6,'one daily dive per species');
  check(D().runs.length===4&&D().runs.every(r=>r.mask===15),'4 returns');
  const uid=D().seen.jellies[0].uid;check(!pierMods.shoals.dive('fish','reef',uid),'cannot spoof species or place');
  check(!pierMods.shoals.dive('whale','jellies',uid),'cannot reuse receipt');
  actD('diary');widthOK();
 });await shot('sea-all');
 await ev(()=>{
  actD('run/0');check(sheet.dataset.open==='memories'&&sheet.textContent.includes('潜水归来'),'voyage reference');
  dispatch('dive');actD('diary');actD('ref/0/0');check(sheet.dataset.open==='memories'&&sheet.textContent.includes('鱼群'),'sighting reference');
  closePanel()
 });
 await reload();await prep(ev);
 await ev(async()=>{
  check(Object.values(D().seen).flat().filter(Boolean).length===16&&D().runs.length===4&&S.shoals.diveKeys.length===6,'reloaded');
  await loadD(2,'air');diveBtn('near');step(47);diveBtn('study');step(15);check(sheet.querySelector('.quiz'),'auto pick');
  step(676);check(sheet.textContent.includes('返航'),'reserve starts');step(50);
  check(isAtDock()&&!$('deepSea')&&sheet.textContent.includes('自动返航')&&D().runs.length===4,'O2 exhausted, no unfinished story logged');
  await loadD(0);utc-=1100;step();check(!document.querySelector('#deepSea')&&sheet.textContent.includes('时间有变化'),'clock back');
  await loadD(0);utc+=7500;step();check(!$('deepSea')&&isAtDock()&&sheet.textContent.includes('浮标带'),'long jump returns');
  await loadD(3,'air');diveBtn('near');step(18);skyTrial=7;step(54);check(!$('deepSea')&&sheet.textContent.includes('起风了'),'storm returns');
  const e=S.energy;
  actD('book');actD('site/0');actD('go/0/air');check(S.energy===e&&sheet.textContent.includes('风浪大'),'storm blocks next launch');
  skyTrial=0;S.energy=17;actD('go/0/air');check(S.energy===17&&sheet.textContent.includes('先吃饱'),'weak');
  S.energy=100;actD('poses');dispatch('dive/go/0/air');check(!$('deepSea')&&S.energy===100,'old launch on gallery');
  await loadD(1);diveBtn('follow','1/');step(3);window.pcBackground=true;step();
  check(sheet.hidden&&isAtDock(),'PC background');window.pcBackground=false;
  await loadD(0);diveBtn('follow','0/');step(15);sleepGame();
  check(paused&&sheet.hidden&&!$('deepSea')&&isAtDock(),'sleep');sessionStorage.testTime=utc
 });
 await reload();await prep(ev);
 await ev(async()=>{check(isAtDock(),'cold restart');await loadD(1);step()});
 await page.keyboard.press('d');await ev(()=>{step(10);check(sheet.querySelector('.depthActions button:not(:disabled)')&&!walking,'key move')});
 await page.keyboard.press('e');await ev(()=>{step(15);check(sheet.querySelector('.checked'),'E studies')});
 await page.keyboard.press('p');await ev(()=>{check($('deepSea')&&photoLoad()&&albumRows.length===1,'P underwater snapshot');widthOK()});
 await shot('dive-desktop');
 await page.keyboard.press('r');await ev(()=>{step(60);check(isAtDock()&&sheet.textContent.includes('已返航'),'R returns')});
 await ev(async()=>{
  const pic=albumRows[0].card;for(let i=1;i<12;i++)photoWriteSlot(i,{...pic,stamp:pic.stamp-i});
  await loadD(1);diveBtn('snap');check(sheet.textContent.includes('相册已经满')&&albumRows.length===12&&albumRows[0].card.stamp===pic.stamp,'full album preserves photos');
  closePanel();check(sheet.hidden&&!$('deepSea'),'interrupted')
 });
};
const gallery=async({ev,assert,page,shot})=>{
 await prep(ev);
 const result=await ev(async()=>{
  await waitD(0);prefs.motion=true;
  const c=document.createElement('canvas');c.width=480;c.height=300;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  let n=0,edge=0,fin=0,obscured=0;const bins=[],both=new Set();
  const layer=()=>c.cloneNode().getContext('2d',{willReadFrequently:true}),body=layer(),tip=layer();
  const raw=ctx.drawImage.bind(ctx);let layers=0;
  ctx.drawImage=(im,...p)=>{
   layers++;const tail=im instanceof HTMLCanvasElement,part=tail?tip:body;
   part.save();part.setTransform(ctx.getTransform());
   if(tail){
    fin++;part.beginPath();part.rect(im.width-64,-47,58,48);part.clip()
   }
   part.drawImage(im,...p);part.restore();raw(im,...p)
  };
  const board=document.createElement('canvas');board.width=1120;board.height=8*175;
  const art=board.getContext('2d');art.fillStyle='#e9f6f2';art.fillRect(0,0,1120,1400);
  for(const flip of [0,1])for(let frame=0;frame<16;frame++){
   const f=frame+(flip?16:0),speed=frame>=4&&frame<=7?206:550;let mark='';
   for(let ang=0;ang<=8;ang++){
    layers=0;body.clearRect(0,0,480,300);tip.clearRect(0,0,480,300);diveArt.card(c,frame,flip,ang*speed*Math.PI/4);
    check(layers===2,'layer count '+frame);
    const data=ctx.getImageData(0,0,480,300).data,b=body.getImageData(0,0,480,300).data,t=tip.getImageData(0,0,480,300).data;
    let blocked=0,visible=0;for(let p=3;p<t.length;p+=4){if(t[p]>190){visible++;if(b[p]>145)blocked++}}
    if(visible<(frame>=4&&frame<=7?1840:2170)||blocked>10)obscured++;
    let key=0,area=0;for(let p=3;p<data.length;p+=4){const a=data[p];if(a<64)continue;area++;
     const q=p>>2,x=q%480,y=Math.floor(q/480);
     if(x<1||x>=479||y<1||y>=299)edge++;
     if(ang===1)key=(Math.imul(key,31)+q)|0
    }
    if(ang===1){mark=key;both.add(mark);art.drawImage(c,f%4*280,Math.floor(f/4)*175,280,175)}
    if(area<13000)bins.push([frame,area]);n++
   }
  }
  window.seaPoseProof=board;
  return {n,edge,fin,obscured,bins,different:both.size}
 });
 console.log('suit review',JSON.stringify(result));assert.equal(result.edge,0);assert.equal(result.fin,288);assert.equal(result.obscured,0);assert.equal(result.n,288);assert.deepEqual(result.bins,[]);assert.equal(result.different,32);
 if(process.env.WHALE_BAY_SHOTS){
  require('node:fs').mkdirSync(process.env.WHALE_BAY_SHOTS,{recursive:true});
  const canvas=await ev(()=>seaPoseProof.toDataURL('image/png').split(',')[1]);
  require('node:fs').writeFileSync(require('node:path').join(process.env.WHALE_BAY_SHOTS,'sea-poses.png'),Buffer.from(canvas,'base64'))
 }
};
(async()=>{await fixture(pacing,{viewport:{width:320,height:680}});console.log('PASS mobile dive, free route, actual photo and resurfacing');await fixture(gallery);console.log('PASS diver poses');await fixture(expedition,{viewport:{width:1180,height:760},isMobile:false,hasTouch:false});console.log('PASS four expeditions, daily log, keyboard, interruptions and full album')})().catch(e=>{console.error(e);process.exitCode=1})
