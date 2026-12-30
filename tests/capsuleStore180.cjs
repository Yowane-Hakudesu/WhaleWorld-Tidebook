// A fresh temporary, pre-capsule desktop installation, never a player profile.
'use strict';
const assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const store=require('../pc/store.cjs');
function probe(file){
 let legacy=new DatabaseSync(file);
 legacy.exec("CREATE TABLE state(k TEXT PRIMARY KEY,v TEXT);CREATE TABLE album(slot INTEGER PRIMARY KEY CHECK(slot BETWEEN 0 AND 12),card TEXT NOT NULL);");
 legacy.prepare('INSERT INTO state VALUES(?,?)').run('save','{"S":{"legacy":true}}');
 legacy.prepare('INSERT INTO album VALUES(?,?)').run(0,'旧照片');
 legacy.prepare('INSERT INTO album VALUES(?,?)').run(12,'{"enabled":true}');
 legacy.close();
 let db=store(file);
 const words='胶囊的手写私语',draft=JSON.stringify({words});
 const receipt=JSON.stringify({S:{capsules:[{key:'btl.0.local',opened:0}]}});
 try{
  db.insert(JSON.stringify([{uid:'actual-memory',kind:'day',actor:'hero',stamp:1,body:'旧的谈话'}]));
  assert.equal(db.get('save'),'{"S":{"legacy":true}}');
  for(let n=0;n<12;n++){
   const card='鲸'.repeat(100000);
   assert.equal(db.capsuleRead(n),'null');
   assert.equal(db.capsuleWrite(n,card+'!', 'null'),false);
   assert.equal(db.capsuleWrite(n,card,'null'),true);
   assert.equal(db.capsuleWrite(n,card,'null'),false);
   assert.equal(db.capsuleWrite(n,'stale',card),false);
   assert.equal(db.capsuleWrite(n,'null','stale'),false);
   assert.equal(db.capsuleRead(n),card);
   assert.equal(db.capsuleWrite(n,'null',card),true)
  }
  for(const n of [-1,.5,'0',12,99]){
   assert.equal(db.capsuleRead(n),'');
   assert.equal(db.capsuleWrite(n,draft,'null'),false)
  }
  for(const broken of [null,{},'',42,'!',undefined])assert.equal(db.capsuleWrite(0,broken,'null'),false);
  assert.equal(db.capsuleWrite(0,draft,'null'),true);
  for(const broken of [null,'{}','{"S":{}}','x'.repeat(600001)])assert.equal(db.capsuleCommit(broken),false);
  assert.equal(db.get('save'),'{"S":{"legacy":true}}');
  assert.equal(db.capsuleCommit(receipt),true);
  assert.equal(db.photoRead(0),'旧照片');
  assert.equal(db.photoRead(12),'{"enabled":true}');
  assert.deepEqual(JSON.parse(db.list(JSON.stringify({query:words}))),[]);
  assert.equal(JSON.parse(db.list('{}'))[0].body,'旧的谈话')
 }finally{db.close()}
 db=store(file);
 try{
  assert.equal(db.capsuleRead(0),draft);
  assert.equal(db.get('save'),receipt);
  // Inject a failed save and verify that both independent data sets survive.
  const other=new DatabaseSync(file);
  try{
   other.exec("CREATE TRIGGER fail_write BEFORE INSERT ON state BEGIN SELECT RAISE(ABORT,'test failed storage');END;");
   assert.throws(()=>db.capsuleCommit('{"S":{"capsules":[]}}'),/test failed storage/);
   assert.equal(db.get('save'),receipt);
   assert.equal(db.capsuleRead(0),draft);
   other.exec('DROP TRIGGER fail_write');
   other.prepare('INSERT INTO capsule VALUES(?,?)').run(1,'a'.repeat(100001));
   assert.equal(db.capsuleRead(1),'!');
   assert.equal(db.capsuleWrite(1,draft,'null'),false);
   assert.equal(db.capsuleWrite(1,'null','!'),true)
  }finally{other.close()}
  assert.equal(db.capsuleWrite(0,'null',draft),true);
  assert.equal(db.get('save'),receipt);
  assert.equal(db.photoRead(0),'旧照片')
 }finally{db.close()}
}
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'whale-private-probe-'));
try{
 probe(path.join(temp,'fixture.sqlite'));
 console.log('PASS desktop legacy migration, twelve capped slots, CAS, SQLite transactions, rollback and private history');
}finally{
 for(const name of ['fixture.sqlite','fixture.sqlite-shm','fixture.sqlite-wal','fixture.sqlite-journal']){
  const filename=path.join(temp,name);
  if(path.dirname(filename)===temp&&fs.existsSync(filename))fs.unlinkSync(filename)
 }
 fs.rmdirSync(temp)
}

