const bay=require('./baytest.cjs');
bay(async({ev,shot,reload,page,assert})=>{
 await ev("cancel();closePanel();dispatch('sky/0');dispatch('tasks');pressUi('pier');widthOK()");
 await shot('town');
 const solve=()=>ev(()=>{
  window.testShiftAct=key=>{
   const button=[...sheet.querySelectorAll('[data-ui^="shifts/act/"]')].find(n=>n.dataset.ui.endsWith('/'+key));
   check(button,'missing key '+key);window.last=button.dataset.ui;button.click()
  };
  window.testShiftTicket=()=>S.shifts.ticket;
  window.teaKey=()=>{const {rand:r,round:k,steps:j}=testShiftTicket();return [(r+k)%3,(Math.floor(r/3)+2*k)%3,(r+k)%2][j]}
 });
 await solve();
 await page.setViewportSize({width:320,height:690});
 await ev("pressUi('shifts');widthOK()");
 await shot('shifts');
 for(let round=0;round<9;round++){
  const i=round===8?6:round;
  if(round===8)await ev('utc+=601000;step()');
  const [before,wallet,amount]=await ev('[cash,S.letters.pocket,pierMods.shifts.jobList['+i+'][4]]');
  await ev(i=>{
   dispatch('shifts');pressUi('shifts/view/'+i);pressUi('shifts/start/'+i);walkAll();
   check(testShiftTicket()?.i===i,'job '+i);widthOK()
  },i);
  await shot('job'+i);
  if(i===6)await ev("testShiftTicket().rand="+(round===8?1:0)+";dispatch('shifts/resume')");
  if(i===0){
   await ev("testShiftAct((teaKey()+1)%3);check(!testShiftTicket().steps);testShiftAct(teaKey());check(testShiftTicket().steps===1);dispatch(last);check(testShiftTicket().steps===1)");
   await reload();await solve();
   await ev("check(testShiftTicket().steps===1);dispatch('shifts');pressUi('shifts/resume');walkAll();for(let i=0;i<5;i++)testShiftAct(teaKey())")
  }else if(i===1){
   await ev(()=>{
    const r=testShiftTicket().rand;testShiftAct('knead');check(testShiftTicket().round===0);
    for(let n=0;n<3+r%3;n++)testShiftAct('flour');
    for(let n=0;n<2+r%2;n++)testShiftAct('fruit');
    testShiftAct('knead');testShiftAct('take');check(testShiftTicket().round===1);for(let n=0;n<3;n++)testShiftAct('high');
    for(let n=0;n<r%4;n++)testShiftAct('low');testShiftAct('take')
   })
  }else if(i===2){
   await ev("testShiftAct('shine');check(testShiftTicket());if(!testShiftTicket().rot[0])testShiftAct('mirror0');testShiftAct('mirror3');testShiftAct('shine')")
  }else if(i===3)await ev("for(const n of testShiftTicket().order)testShiftAct(n<3?'recycle':n<5?'net':'rest')");
  else if(i===4){
   await ev("for(const n of testShiftTicket().order)testShiftAct(n);check(walking);cancel();check(testShiftTicket().round===3);dispatch('shifts');pressUi('shifts/resume');walkAll();testShiftAct('deliver')")
  }else if(i===5)await ev("for(let i=0;i<3;i++){testShiftAct('explain');testShiftAct([0,2,1,1,0][testShiftTicket().order[i]])}");
  else if(i===6)await ev(()=>{
    const blocks=testShiftTicket().rand%2?[2,6,8,18,22]:[1,8,15,18,22];
    for(const k of [0,1]){
     const seen=new Set(),queue=[[testShiftTicket().sheep[k],[]]];
     for(const [n,keys] of queue){
      if(n===12){for(const m of keys)testShiftAct('move'+m);break}
      if(seen.has(n))continue;seen.add(n);
      [-1,-5,5,1].forEach((d,i)=>{const j=n+d;if(j>=0&&j<25&&Math.abs(j%5-n%5)<=1&&!blocks.includes(j)&&!testShiftTicket().sheep.includes(j))queue.push([j,keys.concat(i)])})
     }
    }
  });
  else await ev("for(const n of testShiftTicket().order)testShiftAct('room'+[2,3,0][n])");
  const stat=await ev(i=>{check(!testShiftTicket(),'not paid '+i);dispatch(last);dispatch('shifts/start/'+i);check(!testShiftTicket());return [cash,S.letters.pocket,S.shifts.slips.length,bayFacts({kind:'shift'}).length]},i);
  assert.deepEqual(stat,[before+amount-3,wallet+3,round+1,round+1]);console.log('PASS work',i,stat)
 }
 await reload();await ev("check(S.shifts.slips.length===9&&bayFacts({kind:'shift'}).length===9);dispatch('shifts');widthOK()");
 console.log('PASS 8 real routes + puzzles, duplicate protection, interruptions, wallet and inventory')
}).catch(e=>{console.error(e);process.exitCode=1});
