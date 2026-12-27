const {chromium}=require('playwright-core'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await b.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;Date.now=()=>+new Date(2026,11,27,10,3)});
  const root=path.resolve(__dirname,process.argv[2]||'../game');
  await page.route('https://whale.invalid/**',r=>r.fulfill({path:path.join(root,path.basename(r.request().url()))}));
  await page.goto('https://whale.invalid/index.html');
  const result=await page.evaluate(()=>{
   cancel();closePanel();map=town;nextPair=nextEveryday=1e9;
   dispatch('sky/0');for(const o of walkers)o.nextWalk=1e9;
   let changes=0,frames=0,steps=0,bad=0,turns=0;
   for(const model of ['hd','pixel'])for(let outfit=0;outfit<4;outfit++)for(const [dx,dy] of [[1,1],[1,-1],[-1,1],[-1,-1]])for(const fps of [30,60,144]){
    prefs.model=model;S.isle.closet=outfit;
    hero.x=dx>0?13:19;hero.y=dy>0?24:30;
    path=Array.from({length:6},(_,i)=>[hero.x+(i+1)*dx,hero.y+(i+1)*dy]);
    const [tx,ty]=path.at(-1);walking=true;let last='';
    while(walking&&frames<1e5){
     const dt=(1+(frames%3)*.04)/fps;now+=dt*1000;update(dt);frames++;
     if(last&&last!==hero.face)changes++;last=hero.face;
     if(model==='hd'&&walking){
      const f=fullPose('me',hero.face,motion('me'));
      if(f.key!==fabrics[outfit][0]||f.n<8||f.n>11||f.flip!==(dx>0))bad++;
     }
    }
    if(hero.x!==tx||hero.y!==ty)throw Error('missed destination');steps++
   }
   if(typeof travelFace==='function'){
    for(const sequence of [[[0,1],[1,2],[1,3],[2,4]],[[1,1],[1,2],[2,3],[2,4]],[[1,0],[2,1],[3,1],[4,2]],[[1,1],[2,1],[3,2],[4,2]]]){
     let x=0,y=0;const faces=new Set();
     while(sequence.length){faces.add(travelFace(sequence,x,y,'front'));[x,y]=sequence.shift()}
     if(faces.size!==1)throw Error('staircase')
    }
    const routeTest=[[1,0],[2,0],[2,-1],[2,-2],[1,-2]];
    let x=0,y=0,face='';
    while(routeTest.length){const f=travelFace(routeTest,x,y,face);if(f!==face)turns++;face=f;[x,y]=routeTest.shift()}
    if(turns!==3)throw Error('lost turn');
    hero.x=18.2;hero.y=23.2;route(19,24);if(path[0]?.[0]!==19)throw Error('retarget reversed');
    plunge(108,136);
    for(const dx of [1,-1])for(const dy of [1,-1]){
     const tx=hero.x+dx,ty=hero.y+dy;
     paddle(tx,ty);if(strokes.length!==2)throw Error('water route');
     for(let frame=0;frame<18&&strokes.length;frame++){
      waterUpdate(.095);if(hero.face!==(dx>0?'right':'left'))throw Error('swim twitch')
     }
     if(hero.x!==tx||hero.y!==ty)throw Error('swim target')
    }
   }
   return {changes,steps,frames,bad,turns}
  });
  console.log(result);assert.deepEqual(errors,[]);
  if(!process.argv[2]){assert.equal(result.changes,0);assert.equal(result.bad,0);assert.equal(result.steps,96);assert.equal(result.turns,3);console.log('PASS stable diagonals, staircase, real turns, retarget and costumes')}
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
