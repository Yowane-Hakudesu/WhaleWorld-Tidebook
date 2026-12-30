const assert=require('node:assert/strict'),http=require('node:http');
const AI=require('./ai.cjs');
const motion=require('./motion.cjs');
async function test(){
 const alert=require('./alerts.cjs')();
 assert.equal(alert('chat','private',1000),null);
 assert.ok(alert('rare','极夜',2000));
 assert.equal(alert('visitor','来访',5000),null);
 assert.ok(alert('help','包扎',5100));
 assert.equal(alert('help','包扎',5800),null);
 assert.ok(alert('visitor','来访',130000));
 assert.ok(alert('thought','听潮',330000));
 for(const [kind,face] of Object.entries({rare:'surprise',help:'tear',safe:'joy',visitor:'hello',thought:'hello'})){
  const post=require('./alerts.cjs')()(kind,'浪'.repeat(150),1);
  assert.equal(post.face,face);assert.equal(post.content.length,100);
  assert.ok(require('node:fs').existsSync(require('node:path').join(__dirname,'emotes',face+'.png')))
 }
 assert.equal(require('./alerts.cjs')()('thought','我想静一静',1).face,'tear');
 const drag=(points,dt=110,enabled=true)=>{
  const move=motion();return points.filter((x,i)=>move(x,30,5000+i*dt,enabled)).length
 };
 assert.equal(drag([100,260,90,250,80,270,50,270]),1);
 assert.equal(drag([100,260,90,250],110,false),0);
 assert.equal(drag([100,260,90,250],410),0);
 assert.equal(drag([0,180,360,550,710]),0);
 assert.equal(drag([0,22,0,25,0,26]),0);
 const db=require('./store.cjs')(':memory:');
 for(const slot of [0,11,12]){
  const card='x'.repeat(slot===12?128:96000);
  assert.equal(db.photoRead(slot),'null');
  assert.equal(db.photoWrite(slot,card),true);
  assert.equal(db.photoWrite(slot,card+'x'),false);
  assert.equal(db.photoRead(slot),card);
  assert.equal(db.photoWrite(slot,'null'),true);
  assert.equal(db.photoRead(slot),'null')
 }
 for(const slot of [-1,0.5,'0',13]){
  assert.equal(db.photoRead(slot),'');
  assert.equal(db.photoWrite(slot,'x'),false)
 }
 assert.equal(db.photoWrite(1,'{"line":"小岛随拍"}'),true);
 assert.deepEqual(JSON.parse(db.list('{"query":"小岛随拍"}')),[]);
 assert.equal(db.get('album'),undefined);
 const rows=['潮汐','贝壳','鲸鱼'].map((body,i)=>({body,uid:String(i),stamp:10+i,kind:'chat',actor:i<2?'me':'rin'}));
 const list=q=>JSON.parse(db.list(JSON.stringify(q))).map(r=>r.body);
 db.insert(JSON.stringify(rows));db.insert(JSON.stringify(rows));
 assert.deepEqual(list({actor:'me'}),['贝壳','潮汐']);
 assert.deepEqual(list({actor:'me',keys:['潮汐']}),['潮汐','贝壳']);
 assert.ok(db.mark('0',1,false));assert.deepEqual(list({star:true}),['潮汐']);
 assert.ok(db.mark('0',1,true));assert.deepEqual(list({active:true,actor:'me'}),['贝壳']);
 const notes=['chat','travelerDiary','postcard','travelerDiary'].map((kind,i)=>({kind,actor:i===3?'wander2':'wander1',uid:'k'+i,body:['你好','鲸湾的早晨','北岸渔村','小船'][i],stamp:100+i}));
 db.insert(JSON.stringify(notes));assert.ok(db.mark('k1',1,false));
 assert.deepEqual(list({actor:'wander1',timeline:true,limit:1}),['你好']);
 assert.deepEqual(list({actor:'wander1',kind:'travelerDiary',star:true}),['鲸湾的早晨']);
 assert.deepEqual(list({actor:'wander1',kind:'postcard'}),['北岸渔村']);
 assert.deepEqual(list({actor:'wander2',kind:'travelerDiary'}),['小船']);db.close();
 const res=[{choices:[{message:{content:'ok'}}]},{choices:[{message:{content:[{text:'ok'}]}}]},
 {output:[{type:'reasoning',content:'hidden'},{type:'message',content:[{text:'ok'}]}]},
 {content:[{type:'text',text:'ok'}]},{candidates:[{content:{parts:[{thought:true,text:'hidden'},{text:'ok'}]}}]},{message:{content:'ok'}}];
 const requests=[];
 const server=http.createServer((req,reply)=>{
  let body='';req.on('data',b=>body+=b);req.on('end',()=>{
   requests.push({url:req.url,body:JSON.parse(body),headers:req.headers});
   reply.writeHead(200,{'Content-Type':'application/json'});reply.end(JSON.stringify(res[requests.length-1]))
  })
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  for(let style=0;style<6;style++){
   const c={url:'http://127.0.0.1:'+server.address().port,model:'demo',style,auth:0,key:'test'};
   const r=await AI.ask(c,'me',{玩家:'海边见'});assert.equal(r.text,'ok');
   assert.ok(JSON.stringify(requests[style].body).includes('海边见'))
  }
  assert.deepEqual(requests.map(r=>r.url),['/v1/chat/completions','/v1/chat/completions','/v1/responses','/v1/messages','/v1beta/models/demo:generateContent','/api/chat']);
  assert.equal(requests[0].headers.authorization,'Bearer test');
  assert.equal(requests[3].headers['x-api-key'],'test');
  assert.equal(requests[4].headers['x-goog-api-key'],'test');
  assert.equal(requests[5].headers.authorization,undefined)
 }finally{server.close()}
 console.log('PASS window motion, local archive, 6 simulated chat APIs')
}
test().catch(e=>{console.error(e);process.exitCode=1})
