const {DatabaseSync}=require('node:sqlite');
module.exports=file=>{
 const db=new DatabaseSync(file);
 db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3500;CREATE TABLE IF NOT EXISTS state(k TEXT PRIMARY KEY,v TEXT);CREATE TABLE IF NOT EXISTS book(uid TEXT PRIMARY KEY,kind TEXT,actor TEXT,body TEXT,stamp INTEGER,star INTEGER,hidden INTEGER);CREATE INDEX IF NOT EXISTS byActor ON book(kind,actor,stamp);");
 const put=db.prepare('INSERT OR REPLACE INTO state VALUES(?,?)'),get=db.prepare('SELECT v FROM state WHERE k=?');
 const add=db.prepare('INSERT OR IGNORE INTO book VALUES(?,?,?,?,?,?,?)'),mark=db.prepare('UPDATE book SET star=?,hidden=? WHERE uid=?');
 // One bounded row per picture, plus a small preference row. Keep both out of
 // the autosave and the personal history used for conversation retrieval.
 const photoSlot=n=>Number.isInteger(n)&&n>=0&&n<=12;
 let album;
 function pictures(){
  // If this optional table cannot be added on upgrade, opening the world
  // and reading existing conversations must still work.
  if(!album){
   db.exec('CREATE TABLE IF NOT EXISTS album(slot INTEGER PRIMARY KEY CHECK(slot BETWEEN 0 AND 12),card TEXT NOT NULL)');
   album={
    read:db.prepare("SELECT CASE WHEN length(card) BETWEEN 1 AND ? THEN card ELSE '!' END AS card FROM album WHERE slot=?"),
    put:db.prepare('INSERT OR REPLACE INTO album(slot,card) VALUES(?,?)'),
    drop:db.prepare('DELETE FROM album WHERE slot=?')
   }
  }
  return album
 }
 // An immutable private enclosure per bottle. Neither the island save nor
 // the searchable journal is allowed to contain the photo or the message.
 let glass;
 function capsules(){
  if(!glass){
   db.exec('CREATE TABLE IF NOT EXISTS capsule(slot INTEGER PRIMARY KEY CHECK(slot BETWEEN 0 AND 11),card TEXT NOT NULL)');
   glass={
    read:db.prepare("SELECT CASE WHEN length(card) BETWEEN 1 AND 100000 THEN card ELSE '!' END AS card FROM capsule WHERE slot=?"),
    put:db.prepare('INSERT INTO capsule(slot,card) VALUES(?,?)'),
    drop:db.prepare('DELETE FROM capsule WHERE slot=?')
   }
  }
  return glass
 }
 const inside=n=>Number.isInteger(n)&&n>=0&&n<12;
 const capsuleRead=n=>inside(n)?capsules().read.get(n)?.card??'null':'';
 function capsuleWrite(n,value,expected){
  if(!inside(n)||[value,expected].some(s=>typeof s!=='string'||!s.length||s.length>100000)||
     (value==='null')===(expected==='null')||value==='!')return false;
  const q=capsules();
  db.exec('BEGIN IMMEDIATE');
  try{
   if(capsuleRead(n)!==expected){db.exec('ROLLBACK');return false}
   if(value==='null')q.drop.run(n);else q.put.run(n,value);
   if(capsuleRead(n)!==value){db.exec('ROLLBACK');return false}
   db.exec('COMMIT');return true
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 function capsuleCommit(value){
  if(typeof value!=='string'||value.length>600000)return false;
  try{const d=JSON.parse(value);if(!d?.S||typeof d.S!=='object'||!Array.isArray(d.S.capsules))return false}catch{return false}
  db.exec('BEGIN IMMEDIATE');
  try{
   put.run('save',value);
   if(get.get('save')?.v!==value){db.exec('ROLLBACK');return false}
   db.exec('COMMIT');return true
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 return {
  capsuleRead,capsuleWrite,capsuleCommit,
  get:k=>get.get(k)?.v,put:(k,v)=>put.run(k,v),
  photoRead:n=>photoSlot(n)?pictures().read.get(n===12?128:96000,n)?.card??'null':'',
  photoWrite(n,s){
   if(!photoSlot(n)||typeof s!=='string'||!s.length||s.length>(n===12?128:96000))return false;
   if(s==='null')pictures().drop.run(n);
   else pictures().put.run(n,s);
   return true
  },
  insert(s){
   const rows=JSON.parse(s);db.exec('BEGIN');
   try{for(const r of rows)add.run(r.uid,r.kind,r.actor,r.body,r.stamp,r.star||0,+!!r.hidden);
    db.exec('COMMIT');return true
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  mark:(id,star,hidden)=>!!mark.run(star,+!!hidden,id).changes,
  list(s){
   const q=JSON.parse(s),where=[],args=[];
   for(const k of ['actor','kind','uid'])if(q[k]){where.push(k+'=?');args.push(q[k])}
   if(q.active)where.push('hidden=0');
   if(q.byDate||q.timeline)where.push("kind<>'amend'");
   if(q.timeline)where.push("kind NOT IN ('travelerDiary','postcard')");
   if(q.star)where.push('star>0');
   if(q.since){where.push('stamp>=? AND stamp<?');args.push(q.since,q.until)}
   if(q.query){where.push('instr(lower(body),lower(?))>0');args.push(q.query)}
   const terms=(q.keys||[]).slice(0,40);
   const score=q.keys?'(star*3'+terms.map(()=>'+4*(instr(lower(body),lower(?))>0)').join('')+') DESC,':'';
   const sql='SELECT * FROM book'+(where.length?' WHERE '+where.join(' AND '):'')+' ORDER BY '+score+(q.byDate?'stamp DESC,':'')+'rowid DESC LIMIT ? OFFSET ?';
   return JSON.stringify(db.prepare(sql).all(...args,...terms,q.limit||13,q.offset||0))
  },close:()=>db.close()
 }
}
