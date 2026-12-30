// Temporary Edge storage and the real PC SQL adapter in RAM only. No OS services.
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
const source=path.join(__dirname,'../game'),db=require('../pc/store.cjs')(':memory:');
const errors=[],badRoutes=[];
let writes=0,reads=0,last=0,down=false;
async function main(){
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   let n=708;Math.random=()=>((n=n*16807%2147483647)/2147483647);
   window.utc=+new Date(2026,11,29,10,4);Date.now=()=>utc;
   const ipc=(method,payload='')=>{
    const r=new XMLHttpRequest();r.open('POST','/local/'+method,false);r.send(payload);
    if(r.status!==200)throw Error('local bridge '+method);
    return r.responseText
   };
   window.Harbor={
    hasAI:()=>false,notificationsOn:()=>false,
    save:s=>ipc('save',s)==='ok',load:()=>ipc('load'),
    chronicleAdd:s=>ipc('rows',s)==='ok',chronicleRead:s=>ipc('read',s),
    chronicleMark:(uid,star,hidden)=>ipc('mark',JSON.stringify([uid,star,+hidden]))==='ok'
   }
  });
  await page.route('**/*',r=>{
   const url=new URL(r.request().url()),name=url.pathname;
   if(url.origin!=='https://whale.invalid'){badRoutes.push(url.origin);return r.abort()}
   if(process.env.WHALE_PRESSURE_ORIGINAL&&name==='/archive.js')return r.fulfill({path:path.resolve(__dirname,'../before/archive.js')});
   if(/^\/[a-z0-9]+\.(js|css|png|html)$/.test(name))return r.fulfill({path:path.join(source,path.basename(name))});
   if(name==='/favicon.ico')return r.fulfill({status:204,body:''});
   const msg=r.request().postData()||'';
   const reply=body=>r.fulfill({body,contentType:'text/plain;charset=utf-8'});
   if(name==='/local/save'){
    if(msg.length>600000){errors.push('oversized write');return r.fulfill({status:422,body:''})}
    JSON.parse(msg);db.put('save',msg);last=msg.length;writes++;return reply('ok')
   }
   if(name==='/local/load')return reply(db.get('save')||'null');
   if(name==='/local/rows')return reply(db.insert(msg)?'ok':'no');
   if(name==='/local/mark')return reply(db.mark(...JSON.parse(msg))?'ok':'no');
   if(name==='/local/read'){
    const q=JSON.parse(msg);assert((q.limit||0)<=100);reads++;
    if(down===true&&q.kind==='chat')return reply('null');
    if(typeof down==='string'&&q.actor===down&&q.kind==='chat'){
     const rows=JSON.parse(db.list(msg));return reply(JSON.stringify(rows.slice(0,4)))
    }
    return reply(db.list(msg))
   }
   badRoutes.push(url.pathname);return r.abort()
  });
  const ev=(f,x)=>page.evaluate(f,x);
  const setup=async()=>{
   await ev(()=>{
    $('boarding')?.remove();cancel();closePanel();Object.assign(prefs,{sound:false,notify:false,away:false,remoteAuto:false});
    S.fullUntil=clock()+86400000;S.nextInvite=S.travel.next=clock()+86400000;
    S.isle.allowHelp=S.isle.allowShopping=S.isle.allowGiving=false;
    window.ok=(test,why)=>{if(!test)throw Error(why)};
    window.sizes=()=>{
     const raw=JSON.stringify(pack()),out=guestSnapshot(raw),data=JSON.parse(out);
     return {raw:raw.length,out:out.length,refs:data.S.isle.locals.filter(v=>v.olderChatIds).length,
      top:Object.fromEntries(Object.entries(data.S).map(([k,v])=>[k,JSON.stringify(v??null).length]).filter(e=>e[1]>=1100).sort((a,b)=>b[1]-a[1]))}
    };
    window.arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
    window.trace=(tag,i)=>'bay:'+tag+':2026-12-28-'+i+'-receipt';
    window.proof=()=>JSON.stringify({
     wallet:[cash,cake,shells,S.letters.pocket],gift:S.letters.shopping,accepted:S.letters.job,
     work:S.shifts.ticket,bid:S.shops.parcel,bag:S.ripples?.bag,own:S.ownWish?.collection,
     kept:S.souvenirs?.box?.map(e=>[e.uid,e.lock]),route:S.agenda?.route?.proof,
     marked:S.projects?.jobs?.map(j=>[j.done,j.prize]),homes:S.isle.locals.map(v=>[v.id,v.savings,v.home])
    })
   });
   assert.deepEqual(errors,[])
  };
  const reload=async()=>{await page.reload();await setup()};
  await page.goto('https://whale.invalid/index.html');await setup();
  const plain=await ev(()=>{
   const t=clock(),rows=[],day=workDay(t);
   for(let n=0;n<66;n++){
    newPilgrims(true);const v=S.travel.list.at(-1);
    ok(admit(v),'admit '+n);
    if(n<6)v.home=n+1;
    Object.assign(v,{
     savings:150+n,shifts:70+n,roomStyle:{tone:3,lamp:true,display:23},wear:3,clothes:12,
     keeps:Object.fromEntries(shelfGoods.map(k=>[k,t])),
     crafts:Object.fromEntries(openings.map((_,j)=>[j,t])),
     thanked:t,entryDay:day,lastItem:'jam',aidTo:2,blooms:2,bloomDay:day,reunions:12,
     post:{at:t,place:4,note:passagePlaces[4][1]},
     landmarks:arr(8,j=>({at:t-j,line:'安家后在街上遇见了帮我认路的那位姑娘，我们决定改天一起搓面团。'.repeat(2),kind:'friend'})),
     dialog:arr(8,i=>[('问'+n+'-'+i).padEnd(240,'话'),('答'+n+'-'+i).padEnd(600,'潮')])
    });
    for(const [q,a] of v.dialog)rows.push(chatEntry(visitorId(v),q,a,t))
   }
   renumberBeds();ok(innGuests().length===60&&rows.length===528,'occupancy');
   for(const id of Object.keys(people)){
    S.history[id]=arr(15,i=>[('记'+id+i).padEnd(420,'流'),('述'+id+i).padEnd(480,'海')]);
    for(const [q,a] of S.history[id])rows.push(chatEntry(id,q,a,t))
   }
   ok(rows.length===663&&storeEntries(rows),'archive all 663 pairs');
   cash=991;save();return sizes()
  });
  console.log('66 guests plus 9 residents',plain,'saved',last);
  const full=await ev(()=>{
   const t=clock(),day=workDay(t),ago=d=>t-86400000*d,uid=trace,s=S.isle,b=S.book;
   const fill=(size,header)=>header.padEnd(size,'潮水退去的时候，在通向灯塔的栈桥旁捡到一枚像星星一样闪亮的小贝壳，晚饭前想把它送给在旅舍遇到的朋友。');
   for(const [i,v] of s.locals.entries()){
    const skills=(1<<20)-1;
    S.leases.rows[v.id]={skills,sold:24+i,roam:1,met:1+(v.id%66),metDay:day-1,attempt:day-1,...(i<6?{rent:[i+1,day+3],renew:1}:{room:1,spots:[34,74,108]})};
    Object.assign(v,{met:Object.fromEntries(residentKeys.map(k=>[k,t-i])),guideId:1+(v.id%66),aidFrom:1+(v.id%66),umbrella:true,helped:['lulu','yuki','nana'],paidDay:day,visits:35,homeUntil:t+90000});
    if(i<60)Object.assign(v,{job:Math.floor(i/6),seat:i%3,shift:Math.floor(i%6/3)})
   }
   const lines=i=>arr(5,j=>({site:'星灯旅舍',at:ago(i)-j,note:fill(100,'和旅人聊起第 '+(i+1)+' 天的第 '+(j+1)+' 件往事。')}));
   const all=arr(50,i=>({date:localDate(ago(i)),at:ago(i),through:ago(i)-1,lines:lines(i),end:'今天有点累，尾巴已经不想动了。',curated:true,prose:fill(380,'第 '+(i+1)+' 天的手账。')}));
   b.pages=all.slice(0,30);b.pins=all.map(p=>({id:'me',at:p.at,note:p.date+'　'+p.prose}));
   b.events=arr(32,i=>({note:fill(100,'旅人们今天的第 '+i+' 件事。'),at:t-i,site:'星灯旅舍',kind:'life'}));
   b.talks=arr(24,i=>({a:residentKeys[i%8],d:residentKeys[(i+1)%8],hello:fill(30,'还记得吗？'),reply:fill(38,'当然记得！'),live:true,at:t-i}));
   for(const [i,a] of residentKeys.entries())for(const d of residentKeys.slice(i+1)){
    const r=relation(a,d);r.count=43;r.value=62;r.last='上次我刚下班，在海边看见一条小船。';r.at=t;
    r.scenes=arr(5,j=>({text:fill(42,'今天在旅舍一起吃饭。'),at:ago(j)}))
   }
   S.memories=arr(48,i=>({id:residentKeys[i%8],at:t-i,withHero:true,note:fill(150,'我还记得第 '+i+' 次和你碰面。'),site:{map:'town',x:18,y:23}}));
   s.papers=arr(7,i=>({date:localDate(ago(i)),weather:'小雨',event:'码头集市',items:arr(12,j=>({kind:'movein',text:fill(80,'第 '+(i+1)+' 天 · '+(j+1)+' 号旅人搬进小屋。'),at:ago(i)-j}))}));
   const diary=all.map(p=>entry('diary','me',p.date+'　'+p.prose,p.at));
   ok(storeEntries(diary.concat(S.memories.map(m=>entry('memory',m.id,m.note,m.at)))),'diary and memories');
   for(const id of ownIds){
    const [title,text]=ownCardWords[id];
    S.ownWish.collection[id]={item:id,at:t,first:8,paid:8,bought:t,placed:t,chosen:true,automatic:false,card:{title,text,at:t,taken:t}}
   }
   S.ownWish.goal=null;S.ownWish.display='ribbon';for(let j=0;j<8;j++)rememberTaste('berry');
   Object.assign(S.letters,{pocket:167,shopping:{who:'momo',item:'ribbon',paid:14,at:t-400},job:{i:0,at:t-500,picked:t-300,auto:false,chosen:false},
    book:arr(16,i=>({at:ago(i),amount:-14,text:'给沫沫挑了海棠发带'})),finished:85,gifts:19});
   const bag={item:'cake',place:'bakery',at:t-300,automatic:false,cost:11,source:uid('snack',0)};
   Object.assign(S.ripples,{pages:Object.fromEntries(arr(7,i=>[i,{at:ago(i),source:uid('ripple',i)}])),
    bought:localDate(t),bag,meal:{...bag,at:ago(1),eaten:ago(1)+2000},recipe:{at:t-500,mix:2,source:uid('oven',1)},
    visit:{wrote:t-4000,posted:t-3000,source:uid('snow',1),read:t-2500,reply:uid('snow',2)}});
   Object.assign(S.shifts,{ticket:{i:4,uid:'counter-receipt-19',rev:3,rand:54321,round:2,order:[0,1,2],measures:[0,0],heat:0,rot:[1,0,1,1],steps:0,items:[],sheep:[0,20],sel:0},
    slips:arr(12,i=>({at:ago(i+1),i:i%8,made:'按约交班',paid:16}))});
   Object.assign(S.shops,{seq:111,parcel:{n:111,good:'cake',cost:4,day},
    booth:{permit:true,automatic:false,rows:Object.fromEntries(['berry','cake','fish','plum','jam','tea'].map(k=>[k,{qty:6,price:12}]))},
    slips:arr(18,i=>({n:110-i,at:t-i-10,place:'bakery',label:'海莓蛋糕',id:residentKeys[i%8],value:13,kind:'desk',uid:uid('shop',i)}))});
   S.projects.jobs.forEach((j,i)=>{
    const p=pierMods.projects.plans[i];
    Object.assign(j,{wood:p[4],cash:p[5],time:p[6],done:ago(10+i),prize:localDate(t),neighbors:Object.fromEntries(residentKeys.map(k=>[k,t])),
     notes:arr(15,n=>'12-26 10:12　'+fill(32,'一起修好了第 '+n+' 处栏杆。'))})
   });
   const d=S.souvenirs;
   d.box=arr(24,i=>({id:t-i,at:t-i,uid:uid('souvenir',i),item:'shell'}));d.last=t;
   d.traces=arr(44,i=>({uid:uid('visit',i),map:'town',x:18,y:23,at:t-i,label:'鲸鱼广场',away:false,seen:t-i}));
   const a=S.agenda;
   const visit=(i,k)=>({id:i,rev:1,at:ago(k+1),due:ago(k),where:'tower',who:'me',source:uid('agenda',i),reason:''});
   a.log=arr(16,i=>({...visit(10+i,i+1),end:ago(i+1),result:'met'}));
   a.dates=arr(8,i=>({...visit(i+1,-i-1),at:t}));
   const trip=(i,completed=true)=>{
    const steps=['waves','harbor','lens','spring','album'],at=ago(i+1);
    return {id:30+i,at,title:'custom',steps,who:'me',reason:'hold',
     proof:steps.slice(0,completed?5:3).map((key,j)=>({key,at:at+j,note:fill(67,'第 '+(j+1)+' 站。'),source:uid('agenda',i+'-'+j)}))}
   };
   a.books=arr(6,i=>trip(i));a.route=trip(6,false);a.serial=40;
   a.days=Object.fromEntries(arr(28,i=>[day-i,['early','care','roam','nest','music','baking','tides','hosting']]));
   S.letters.replies=Object.fromEntries(arr(8,i=>[i,{first:ago(46),last:ago(2),count:42}]));
   S.notices.used=arr(20,i=>uid('notice',i));
   S.circle.news=arr(5,i=>({uid:uid('circle',i),stamp:t-i,first:residentKeys[i],head:fill(39,'广场传来了新消息。'),
     paths:Object.fromEntries(residentKeys.map((id,n)=>[id,{stamp:t-i,uid:uid('circle',i+'-'+n),from:n?residentKeys[n-1]:'',seen:true}]))}));
   Object.assign(S.circle,{updates:arr(7,i=>({at:ago(i),line:fill(40,'今天在广场碰见了一位朋友。')})),
    notes:arr(6,i=>({at:ago(i),from:residentKeys[i],to:residentKeys[i+1],text:fill(54,'想邀请你一起到海边看夕阳。')}))});
   Object.assign(S.together,{history:arr(12,i=>({label:'合奏',delta:2,at:ago(i)})),
    letters:arr(16,i=>({id:residentKeys[i%8],style:0,score:'0123123',at:ago(i)}))});
   logs=arr(60,i=>'10:04 · '+fill(31,'今天傍晚在码头等人。'));
   cash=992;
   sessionStorage.receipts=proof();
   sessionStorage.chats=JSON.stringify(S.history);
   const out=sizes();save();return {...out,hint:$('hint').textContent}
  });
  console.log('Full receipts and history',full,'saved',last,'writes',writes,'reads',reads);
  const audit=async(coins,mode='full')=>{
   const data=await ev(({coins,mode})=>{
    const before=JSON.parse(sessionStorage.receipts);before.wallet[0]=coins;
    ok(cash===coins,'cash '+cash+' vs '+coins);
    ok(S.isle.locals.length===66&&innGuests().length===60,'housing');
    ok(JSON.stringify(S.history)===sessionStorage.chats,'history');
    for(const [i,v] of S.isle.locals.entries()){
     ok(v.dialog?.length===8&&!v.olderChatIds,'guest count '+i);
     for(let j=0;j<8;j++){
      const k=i===0&&sessionStorage.guestLine?j+1:j;
      if(k===8)ok(JSON.stringify(v.dialog[j])===sessionStorage.guestLine,'new guest line');
      else ok(v.dialog[j][0]===('问'+i+'-'+k).padEnd(240,'话')&&v.dialog[j][1]===('答'+i+'-'+k).padEnd(600,'潮'),'dialog '+i+'/'+j)
     }
    }
    ok(S.book.pages.length===30&&S.book.pages.every(p=>p.prose.length===380)&&S.book.pins.length===50&&S.memories.length===48,'diary or pins');
    ok(S.souvenirs.box.length===24&&S.souvenirs.traces.length===44,'souvenirs');
    ok(S.agenda.dates.length===8&&S.agenda.books.length===6&&S.agenda.log.length===16&&S.agenda.route.proof.length===3,'agenda');
    ok(S.shifts.slips.length===12&&S.shops.slips.length===18,'slips');
    ok(S.letters.book.length===16&&S.shops.parcel.n===111,'personal account');
    if(mode!=='full')ok(S.isle.locals.every(v=>v.line===v.dialog.at(-1)[1]),'long reply');
    return {before,after:JSON.parse(proof())}
   },{coins,mode});
   assert.deepEqual(data.after,data.before);
   console.log('PASS',mode,'reload',coins,'saved',last,'writes',writes)
  };
  assert.equal(JSON.parse(db.get('save')).cash,992);await reload();await audit(992);
  await ev(()=>{cash++;save()});await reload();await audit(993);
  const heavier=await ev(()=>{
   for(const [i,v] of S.isle.locals.entries()){
    const id=1+((i+1)%66),a=travelName(v.id),b=travelName(id),at=clock()-i;
    callTraveler(v,v.dialog.at(-1)[1]);
    const pair='今天在茶屋看见了一朵很漂亮的花，下回我们也去找找看吧。';
    Object.assign(v,{inJournal:true,source:'在线回复 · 648 tokens',partner:id,lastTalk:at,chats:55,
     favor:a+'和'+b+' · 帮忙缝好袋口',social:a+'　'+pair.padEnd(55,'呀')+'\n'+b+'　'+pair.padEnd(55,'呢'),
     shared:{id,day:localDate(at),line:'我和'+b+'约好了，下班后去码头看一会儿星星。'},trialDay:workDay(at)-1,journalAt:at})
   }
   const after=sizes();
   newPilgrims(true);const g=S.travel.list.at(-1);
   g.dialog=arr(8,i=>[('临时问'+i).padEnd(240,'话'),('临时答'+i).padEnd(600,'潮')]);g.line=g.dialog.at(-1)[1];
   ok(storeEntries(g.dialog.map(([q,a])=>chatEntry(visitorId(g),q,a,clock()))),'road receipt');
   const road=sizes();cash=994;save();return {after,road,hint:$('hint').textContent}
  });
  console.log('66 final replies + social meetings; one active roadside guest',heavier,'saved',last,'wallet',JSON.parse(db.get('save')).cash);
  if(process.env.WHALE_PRESSURE_ORIGINAL){
   assert(heavier.road.out>600000);assert.equal(JSON.parse(db.get('save')).cash,993);
   assert.match(heavier.hint,/未能保存/);
   console.log('CONFIRMED prior save rejected, no overwrite');assert.deepEqual(errors,[]);assert.deepEqual(badRoutes,[]);return
  }
  assert.equal(JSON.parse(db.get('save')).cash,994);await reload();await audit(994,'heavy');
  await ev(()=>{cash++;save()});await reload();await audit(995,'heavy');
  const lineSave=JSON.parse(db.get('save'));
  assert(lineSave.S.isle.locals.every(v=>v.inlineReply===true&&v.line==null&&v.dialog.length===2));
  assert.equal(lineSave.S.historyIds,undefined);
  const busy=await ev(()=>{
   // Quotation-heavy long input expands in JSON. All nine chat streams share
   // the same transaction time, so only the actor, UID and actual words identify each.
   const rows=[];
   for(const id of Object.keys(people)){
    const lines=arr(15,i=>[('档案 '+id+i).padEnd(420,'"\\"'),('回信 '+id+i).padEnd(480,'潮')]);
    S.history[id]=lines;
    for(const [q,r] of lines)rows.push(chatEntry(id,q,r,clock()))
   }
   ok(storeEntries(rows),'escaped archive');
   const me=S.history.me[0],before=me[1];me[1]='尚未入档的常驻角色原文';
   const draft=JSON.parse(guestSnapshot(JSON.stringify(pack()))).S;
   ok(!draft.historyIds?.me&&draft.history.me.length===15&&draft.history.me[0][1]===me[1],'unverified original removed');
   me[1]=before;sessionStorage.chats=JSON.stringify(S.history);
   cash=996;save();
   const packed=JSON.parse(native.load()).S;
   ok(S.isle.locals.every(v=>v.dialog.length===8&&v.line===v.dialog.at(-1)[1]&&!v.inlineReply),'live dialog changed');
   ok(!S.historyIds&&Object.values(S.history).every(lines=>lines.length===15),'live resident changed');
   const ids=Object.keys(packed.historyIds||{});
   ok(ids.length>0&&ids.every(id=>packed.history[id].length===2&&packed.historyIds[id].length===13),'missing resident references');
   const first=ids[0],r=S.history[first][0],original=r[1];r[1]='临时输入';
   const test=JSON.parse(guestSnapshot(JSON.stringify(pack()))).S;
   ok(!test.historyIds?.[first]&&test.history[first][0][1]===r[1],'stale cache reused after edit');r[1]=original;
   return {residentRefs:ids.length,...sizes()}
  });
  console.log('Quotes + archive-verified resident cache',busy,'saved',last);
  assert.equal(JSON.parse(db.get('save')).cash,996);
  await reload();await audit(996,'long');
  // Reload with no readable chat index. Original IDs must survive automatic
  // wake-time saving, another save, a newly received line and a second reload.
  const held=JSON.parse(db.get('save')).S;
  const links=held.historyIds,guestIds=held.isle.locals.map(v=>v.olderChatIds);
  const who=Object.keys(links)[0];down=true;await reload();
  const wait=await ev(who=>{
   ok(S.historyIds[who].length===13&&S.history[who].length===2,'lost pending history on wake');
   ok(S.isle.locals.every(v=>v.dialog.length===2&&v.olderChatIds.length===6&&v.line===v.dialog.at(-1)[1]),'guest tail on outage');
   const newLine=['多留一句话','档案恢复后，请把这句放在最后。'];
   const expected=JSON.parse(sessionStorage.chats);
   const guest=S.isle.locals[0],note=['旅人新问题','这是归档中断期间刚收到的一封回信。'];
   ok(storeEntries([chatEntry(who,...newLine,clock()),chatEntry(visitorId(guest),...note,clock())]),'append');
   guest.dialog.push(note);callTraveler(guest,note[1]);sessionStorage.guestLine=JSON.stringify(note);
   S.history[who].push(newLine);expected[who].push(newLine);expected[who].shift();
   sessionStorage.chats=JSON.stringify(expected);
   cash=997;save();return $('hint').textContent
  },who);
  const pending=JSON.parse(db.get('save'));
  assert.equal(pending.cash,997);assert.deepEqual(pending.S.historyIds,links);
  assert.deepEqual(pending.S.isle.locals.map(v=>v.olderChatIds),guestIds);
  console.log('PASS archive read outage and new resident and guest messages, saved',last,'hint',wait);
  down=who;await reload();
  const torn=JSON.parse(db.get('save')).S;
  assert.deepEqual(torn.historyIds[who],links[who]);assert.equal(torn.history[who].length,3);
  await ev(who=>{
   ok(S.historyIds[who].length===13&&S.history[who].length===3,'partial read destroyed IDs');
   ok(S.isle.locals.every(v=>v.dialog.length===8&&!v.olderChatIds),'independent guest restore')
  },who);
  console.log('PASS partial SQL page keeps unresolved IDs, other people recover');
  down=false;await reload();await audit(997,'recovered');await reload();await audit(997,'recovered-again');
  const preserved=db.get('save');
  await ev(()=>{
   // No matching archive rows. Even under extreme pressure, projected
   // compression may never discard these unarchived words to fit the limit.
   for(const [i,v] of S.isle.locals.entries())v.dialog[0][1]='尚未入档的消息 '+i;
   for(const id of Object.keys(people))S.history[id][0][1]='还有未写入个人档案的消息。';
   const out=JSON.parse(guestSnapshot(JSON.stringify(pack()))).S;
   ok(Object.values(out.history).every(h=>h.length===15&&!out.historyIds),'fabricated resident references');
   ok(out.isle.locals.every(v=>v.dialog.length===8&&!v.olderChatIds),'fabricated guest references');
   save();ok($('hint').textContent.includes('未能保存'),'oversize save was silent')
  });
  assert.equal(db.get('save'),preserved);
  console.log('PASS unverified overload is explicit, previous SQL save intact');
  assert.deepEqual(errors,[]);assert.deepEqual(badRoutes,[])
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>db.close());
