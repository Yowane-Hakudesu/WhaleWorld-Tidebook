const bay=require('./baytest.cjs');
bay(async({ev,assert,shot,page,reload})=>{
 await ev(()=>{
  cancel();dispatch('sky/0');step();
  const secret=bayEvent({kind:'secret',body:'只和我说的航向',actors:['momo','hero'],title:'不公开的生日',key:'secret'});
  const root=bayEvent({kind:'circle',body:'广场的铜铃响了第一声。',actors:['momo'],title:'广场钟声',place:'fountain',source:secret,key:'source',scope:'public'});
  for(let n=0;n<9;n++){
   utc+=1010;
   bayEvent({kind:'construction',actors:['yuki','lulu'],body:'木匠今天收到了第 '+n+' 份木材。',title:'修缮栈桥　'+n,source:root,scope:'public',key:'p'+n})
  }
  dispatch('pier');pressUi('gazette');
  window.paperPass=()=>{
   check(!sheet.innerText.includes('只和我说的')&&!sheet.innerText.includes('不公开'),'private event leaked');
   widthOK();
   const c=sheet.querySelector('canvas[data-actor]');
   if(c)check(getComputedStyle(c).position==='static','portrait floats');
  };
  paperPass();check(sheet.innerText.includes('修缮栈桥　8')&&sheet.innerText.includes('柜台采价'),'source and price');
  const berries=pierMods.shops.quote('berry');
  check(sheet.innerText.includes('海莓 '+berries.price+' 枚'),'real price');
  for(let n=0;n<3;n++)dispatch('gazette');
  check(bayFacts({kind:'market'}).length===1,'repeated price');
  check(bayFacts({kind:'weather'}).length<=2,'repeated sky')
 });
 for(const w of [320,390,1280]){
  await page.setViewportSize({width:w,height:w>500?880:810});
  await ev("paperPass()");await shot('daily'+w)
 }
 await ev(()=>{
  pressUi('gazette/source/0');paperPass();check(sheet.innerText.includes('参与者')&&sheet.innerText.includes('修缮栈桥'),'byline');
  sheet.querySelector('[data-ui^="gazette/source/"]').click();
  check(sheet.innerText.includes('广场的铜铃')&&!sheet.innerText.includes('追溯上一条'),'no secret source');paperPass();
  pressUi('gazette/page/0');pressUi('gazette/page/1');paperPass();
  check(sheet.innerText.includes('修缮栈桥　0'),'second page');
  pressUi('gazette/calendar');widthOK();
  const form=$('issueDay');form.elements[0].value='2026-12-28';form.requestSubmit();
  check(sheet.innerText.includes('这天没有留下公开记录'),'empty issue');
  pressUi('gazette/date/2026-12-29');
  check(sheet.innerText.includes('广场钟声'),'previous issue');
  utc+=86400000;dispatch('gazette');
  check(!sheet.innerText.includes('修缮栈桥')&&sheet.innerText.includes('柜台采价'),'midnight split');
  check(bayFacts({kind:'market'}).length===2,'new day same price')
 });
 await reload();
 await ev(()=>{
  dispatch('gazette/date/2026-12-29');widthOK();
  check(sheet.innerText.includes('广场钟声')&&!sheet.innerText.includes('不公开'),'restored public edition');
  dispatch('gazette/date/2026-02-31');check(sheet.innerText.includes('2026-12-30'),'invalid date');
  check(bayFacts({kind:'market'}).length===2,'restore does not duplicate')
 });
 console.log('PASS local prices, public sources, private exclusions, page navigation, calendar, restart and three widths')
}).catch(e=>{console.error(e);process.exitCode=1})
