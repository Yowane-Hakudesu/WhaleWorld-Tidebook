const bay=require('./baytest.cjs');
bay(async({ev,shot,reload,page,assert})=>{
 await page.setViewportSize({width:320,height:704});
 const define=()=>ev(()=>{
  window.jobBtn=(a,i)=>{const button=[...sheet.querySelectorAll('[data-ui]')].find(n=>n.dataset.ui.startsWith('projects/'+a+'/'+i+'/'));check(button,a);const key=button.dataset.ui;button.click();return key};
  window.clickSite=(a,i)=>{jobBtn(a,i);walkAll();step(110);widthOK()};
  window.visitSite=i=>dispatch('projects/view/'+i)
 });
 await define();
 await ev("cancel();dispatch('sky/0');cash=400;dispatch('projects');widthOK()");
 await shot('projects');
 for(let i=0;i<4;i++){
  await ev(i=>{
   visitSite(i);
   const s=S.projects,j=s.jobs[i],plan=pierMods.projects.plans[i];
   while(j.wood<plan[4]){
    if(!s.wood)clickSite('salvage',i);
    check(s.wood>0,'salvage');
    const prev=jobBtn('wood',i),n=j.wood;
    dispatch(prev);check(j.wood===n,'duplicate plank')
   }
   while(j.cash<plan[5]){
    const prev=jobBtn('fund',i),balance=cash;
    dispatch(prev);check(cash===balance,'duplicate money')
   }
   check(j.cash===plan[5]&&!j.done);
   if(!i){
    jobBtn('build',i);walkAll();step(10);cancel();dispatch('tasks');step(95);check(!j.done);
    visitSite(i)
   }
   clickSite('build',i);check(j.done,'incomplete '+i);closePanel();follow();render()
  },i);
  await shot('made'+i);await reload();await define();
  await ev(i=>{
   const j=S.projects.jobs[i];check(j.done,'lost after reload');
   if(i===2){utc=+new Date(2026,11,29,21,5);night=true;prefs.night=true;step(2)}
   visitSite(i);if(!pierHere(pierMods.projects.plans[i][1],1.15))clickSite('look',i);
   const prev=jobBtn('prize',i),r=[S.fish,S.mood,shells,stock('soupCup')];
   check(j.prize===today(),'no prize '+i);
   dispatch(prev);check(String(r)===String([S.fish,S.mood,shells,stock('soupCup')]),'replayed');
   if(i===2){utc=+new Date(2026,11,30,10,0);S.fullUntil=utc+9999999;step(2)}
  },i);
  console.log('PASS build, restart, receipt and site reward',i)
 }
 await ev("check(bayFacts({kind:'construction',scope:'public'}).length===4);check(stock('soupCup')>0)");
 console.log('PASS four persistent projects and map benefits')
}).catch(e=>{console.error(e);process.exitCode=1});
