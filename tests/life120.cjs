const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:858},deviceScaleFactor:2,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v12-'+k+'.png')});
 await p.addInitScript(()=>{
  window.requestAnimationFrame=()=>0;window.utc=+new Date(2026,11,20,11,0);Date.now=()=>utc;
  window.calls=[];window.Harbor={
   load:()=>localStorage.game||'null',save:v=>localStorage.game=v,notificationsOn:()=>false,
   hasAI:()=>true,ask:(id,s)=>calls.push({id,...JSON.parse(s)})
  }
 });
 await p.route('**/*',r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
 await p.goto('https://whale.invalid/index.html');
 await ev(`Promise.all(Object.values(textures).map(i=>i.decode()))`);
 await ev(`window.step=(n=1)=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}measureControls();render()};
 window.reply=(a,err='',n=64)=>{const c=calls.at(-1);receiveAI(c.id,typeof a==='string'?a:JSON.stringify(a),err,n,c.serial)};
 window.skip=h=>{sleepGame();utc+=h*HOUR;wake();step()};step();chat('me');say('me','哈喽哈喽呀')`);
 assert(await ev("calls.length===1&&calls[0].id==='me'&&calls[0].玩家==='哈喽哈喽呀'"));
 await ev("reply('','HTTP 401 · 密钥未通过验证',0)");
 assert(await ev("connection('me')==='本地对白'&&$('online').textContent.includes('401')&&!pending.me"));
 await ev("say('me','我喜欢雨天');reply('那就一起去听雨吧。');closePanel();save()");
 assert(await ev("S.usage.manual===64&&connection('me')==='在线回复'&&S.history.me.at(-1)[1]==='那就一起去听雨吧。'"));
 await ev("dispatch('auto');step(240)");assert.equal(await ev('calls.length'),2);
 await ev("dispatch('enableMind');closePanel();step(100)");assert(await ev("thinking?.mode==='plan'&&S.usage.calls===1&&calls.at(-1).记忆[0].includes('雨天')"));
 await ev(`window.friend=thinking.ids.find(id=>people[id]);reply({pick:thinking.ids.indexOf(friend),hello:'今天听到什么新鲜事？',thought:'想找朋友聊聊'});step(330)`);
 assert(await ev("meeting?.id===friend&&calls.length===3"));
 await ev('step(880)');assert(await ev("thinking?.mode==='social'&&calls.at(-1).溟月说.includes('新鲜事')"));
 await ev("reply({reply:'海边有一对小白鲸，下次再来看。',invite:true});step();mind()");
 assert(await ev("recall(friend)[0].includes('小白鲸')&&S.quests[friend]&&S.usage.tokens===128&&S.usage.calls===2"));
 await ev("closePanel();sleepGame();utc+=4*60000;wake();step(120)");assert(await ev("thinking?.mode==='plan'&&calls.at(-1).记忆.join('').includes('小白鲸')"));
 await ev("dispatch('auto');reply({pick:1,rush:true});step()");assert(await ev('!auto&&!walking&&!dash'));
 await ev("S.usage.calls=60;dispatch('auto');utc+=130000;step(1450)");assert.equal(await ev('calls.length'),5);
 await ev("cancel();S.usage.calls=11;dispatch('auto');step(120);reply({pick:9999});step()");
 assert(await ev("aiError&&auto&&!thinking"));
 await ev("cancel();aiError='';S.usage.calls=0;map=town;hero.x=18;hero.y=23;follow();dispatch('auto');startTrip('tower',true);step(5)");
 assert(await ev("auto&&S.hp<94&&S.hp>70&&knock&&S.thought.includes('快')"));
 await ev("step(36);cancel();prefs.away=false;S.fullUntil=clock()+24*HOUR;cash=0;cake=0;S.berry=0;skip(23.5)");
 assert(await ev("!condition&&fullness()>0&&fullness()<5"));
 await ev("skip(.6);go('home');sprint(25,25);dispatch('dash');dispatch('ride/jetty1');closePanel();step();");
 assert(await ev("condition==='faint'&&!walking&&!dash&&!aiming&&!auto"));await snap("faint");
 await ev("care();tend('porridge');step()");assert(await ev("!condition&&fullness()===30"));
 await ev("S.fullUntil=clock()+24*HOUR;skip(30.1);closePanel();step()");assert(await ev("condition==='ghost'"));await snap("ghost");
 await ev("care()");await snap('rescue');
 await ev("tend('friend');step()");assert(await ev("!condition&&S.revival===1&&S.memories.length>0"));
 await ev("S.fullUntil=clock()-7*HOUR;cash=80;checkCare();tend('coin');S.fullUntil=clock()-7*HOUR;S.pearl=1;checkCare();tend('pearl');step()");
 assert(await ev("cash===20&&S.pearl===0&&!condition&&S.revival===3"));
 await ev("S.mood=40;say('me','我很难过');reply('我陪你。');closePanel()");assert.equal(await ev("S.mood"),40);
 await ev("say('me','你这个废物')");
 assert(await ev("calls.at(-1).状态.感受==='低落'&&S.mood===18&&troubled()"));
 await ev("reply('这句话让我很难过。');say('me','滚');step();go('sea')");
 assert(await ev("S.mood===0&&condition==='sad'&&!walking"));
 await ev("say('me','对不起');step();say('lulu','你这个蠢货');step()");assert(await ev("!condition&&S.mood>0&&ties('lulu')==='想静一静'"));
 await ev("closePanel();save();wake();step();mind()");assert(await ev("ties('lulu')==='想静一静'&&recall('me',48).join('').includes('小白鲸')"));
 await ev("closePanel();chat('me');say('me','在吗');reply('<img src=x onerror=alert(1)>');");assert(await ev("!$('line').querySelector('img')"));
 assert.deepEqual(errors,[]);console.log("PASS chat, planner, resident response, memory, budget, stale response, dash collision, hunger, 3 revivals, mood, save")
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
