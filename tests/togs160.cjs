const bay=require('./baytest.cjs');
bay(async({ev,page,shot,assert})=>{
 await ev("cancel();dispatch('people');pressUi('togs')");
 const ready=()=>page.waitForFunction(()=>document.querySelectorAll('canvas[data-togs][data-state="ready"]').length===32,null,{polling:80});
 let cases=0;
 for(const w of [320,390,1280]){
  await page.setViewportSize({width:w,height:w>500?840:772});
  for(const id of await ev('residentKeys')){
   await ev(id=>dispatch('togs/'+id),id);await ready();
   const data=await ev(id=>{
    widthOK();const hash=new Set();
    const cells=[...sheet.querySelectorAll('[data-togs]')];
    for(const c of cells){
     check(getComputedStyle(c).position==='static'&&c.offsetHeight<=c.parentElement.offsetHeight,'pose overlaps '+id);
     const src=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
     const opaque=src.filter((x,i)=>i%4===3&&x>128).length;
     check(opaque>1650,'empty '+id+' '+c.dataset.slot);
     hash.add(c.toDataURL())
    }
    check(hash.size===32,'duplicate '+id);
    for(let i=20;i<32;i++){
     const [sx,sy,w,h,axis]=togsFrames[id][i],img=art(coatBooks[id]);
     const cv=document.createElement('canvas');cv.width=500;cv.height=320;const c=cv.getContext('2d');
     c.stroke=()=>{throw Error('a pole was drawn in a coat')};
     const cmds=[];const draw=c.drawImage.bind(c);
     c.drawImage=(...v)=>{cmds.push(v);draw(...v)};
     for(const flip of [true,false]){
      cmds.length=0;
      check(townCostumes.frame(c,id,i,250,300,h,flip));
      check(cmds.length===1&&cmds[0][0]===img&&/coat[a-z]+\.png$/.test(img.src),'umbrella on hood '+id);
      check(cmds[0].slice(1,5).join()===[sx,sy,w,h].join()&&cmds[0][5]===-axis,'rain cel '+id);
      check(300-h>0&&250+axis<500&&250+w-axis<500,'clip '+id);
     }
    }
    return cells.length
   },id);
   cases+=data;
   if(w===390&&id==='momo')await shot('clothes');
   if(w===320&&['momo','yuki','rin'].includes(id)){
    await ev(id=>{dispatch('togs/'+id+'/24');widthOK();check(document.querySelector('.togsStage').offsetHeight>120,'stage height')},id);await shot(id+'hood');
    await ev(id=>{dispatch('togs/'+id+'/24/flip');widthOK()},id);await shot(id+'turn')
   }
  }
 }
 assert.equal(cases,768);
 await ev(()=>{
  closePanel();dispatch('sky/2');step(3);
  for(const id of residentKeys){
   const o=places[id];if(!o.indoors)check(townCostumes.mode(id)==='rain',id);
   for(const mode of ['hd','pixel']){
    prefs.model=mode;
    for(const f of ['front','left','right','back'])actor(100,100,id,f)
   }
  }
  check(![...document.querySelectorAll('[data-togs]')].length||!sheet.innerText.includes('撑伞'));
  check(!closetCache.has('raincanopy'),'raincoat loaded umbrella');
  prefs.model='hd';closePanel();render()
 });
 console.log('PASS 256 distinct resident frames at three widths, 192 directed coat checks and pixel fallback')
}).catch(e=>{console.error(e);process.exitCode=1});
