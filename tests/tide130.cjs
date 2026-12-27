const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright-core');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v13-'+k+'.png')});
 const device=await p.context().newCDPSession(p);
 const act=(type,coords)=>device.send('Input.dispatchTouchEvent',{type,touchPoints:coords.map(([x,y],id)=>({x,y,id:id+1}))});
 await p.addInitScript(()=>{const base=+new Date(2026,11,20,11,1);Date.now=()=>base+performance.now()});
 await p.goto(require('url').pathToFileURL(path.join(__dirname,'../game/index.html')).href);
 await p.waitForTimeout(1200);
 await ev(`for(const o of walkers)o.nextWalk=9999999;
  window.place=(x,y)=>{cancel();closePanel();map=town;hero.x=x;hero.y=y;hero.face='front';follow();render()};place(23,61);prefs.night=false;hintEnd=0;render()`);
 await snap('farm');
 async function pinch(d1,d2){
  const points=d=>[[190-d,397],[190+d,397]];
  await act('touchStart',points(d1));
  for(let i=1;i<=5;i++)await act('touchMove',points(d1+(d2-d1)*i/5));
  await act('touchEnd',[]);await p.waitForTimeout(200)
 }
 const before=await ev("[(190/sx-ox)/prefs.zoom,(397/sy-oy)/prefs.zoom]");
 await pinch(42,122);const after=await ev("[(190/sx-ox)/prefs.zoom,(397/sy-oy)/prefs.zoom]");
 console.log('map anchor',before,after);
 assert(Math.abs(before[0]-after[0])<2&&Math.abs(before[1]-after[1])<2);
 assert(await ev("!walking&&sheet.hidden&&prefs.zoom>2.7&&!petEffect&&!camera.pan"));
 await snap('zoom');
 const hit=async(id,dx,h,long=false)=>{
  const [x,y]=await ev(`(()=>{const o='${id}'==='me'?hero:places['${id}'];return [(ox+((o.x+.5)*T+${dx})*magnification())*sx,(oy+((o.y+.84)*V-${h})*magnification())*sy]})()`);
  await act('touchStart',[[x,y]]);if(long)await p.waitForTimeout(380);await act('touchEnd',[]);await p.waitForTimeout(120)
 };
 await hit('me',0,32);assert(await ev("petEffect?.zone==='head'"));await snap('pet');
 await ev("petEffect=null;S.petting.me=0;poseEnd=0;emote('me',0);hero.face='left';render()");await hit('me',15,10);assert(await ev("petEffect?.zone==='tail'"));
 await pinch(128,44);await ev("petEffect=null;follow();render()");await hit('yuki',0,12,true);
 assert(await ev("petEffect?.id==='yuki'&&petEffect.zone==='body'&&!walking&&sheet.hidden"));
 await hit('yuki',0,28);await p.waitForTimeout(400);assert(await ev("talkId==='yuki'&&sheet.dataset.open==='chat'"));
 await ev("closePanel();S.bond.yuki=5;S.berry=1;chat('yuki')");await snap('favor');
 await ev("dispatch('favor/yuki/berry');closePanel();chat('me');say('me','你这个废物')");
 assert(await ev("witness?.id==='yuki'&&S.trust<65&&$('appeal').dataset.step==='comfort'"));
 await ev("witness.at-=3000;announce()");await snap('words');
 await ev("dispatch('assist/words');closePanel();S.fullUntil=clock()-1000;nextVisit=0;checkCare();villageTick()");
 assert(await ev("condition==='faint'&&witness.type==='hungry'&&S.aid===1&&!walking"));
 await ev("witness.at-=3000;announce()");await snap('food');
 await ev("dispatch('assist/hungry')");
 assert(await ev("!condition&&!S.aid&&fullness()>0"));
 await ev("place(18,23);dispatch('auto');daydream.mode='curious';startDiscovery('lost');render()");
 await p.waitForTimeout(480);await snap('gull');
 assert(await ev("bird&&outing?.guide"));
 await ev("for(let j=0;j<165;j++){now+=100;update(.1)}");
 assert(await ev("S.memories.some(m=>m.note.includes('跟着海鸥'))"));
 await ev("cancel();clearWitness();map=home;hero.x=6;hero.y=8;follow();prefs.zoom=1;render()");
 await pinch(55,125);assert(await ev("prefs.zoom>2&&map===home&&!walking"));await snap('room');
 await ev("window.score=S.trust;save();wake()");assert(await ev("score===S.trust"));
 assert.deepEqual(errors,[]);console.log('PASS gestures, petting, help, witness, trust, gull and directions')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
