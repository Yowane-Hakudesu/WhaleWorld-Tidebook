const {DatabaseSync}=require('node:sqlite');
module.exports=file=>{
 const db=new DatabaseSync(file);
 db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3500;CREATE TABLE IF NOT EXISTS state(k TEXT PRIMARY KEY,v TEXT);CREATE TABLE IF NOT EXISTS book(uid TEXT PRIMARY KEY,kind TEXT,actor TEXT,body TEXT,stamp INTEGER,star INTEGER,hidden INTEGER);CREATE INDEX IF NOT EXISTS byActor ON book(kind,actor,stamp);");
 const put=db.prepare('INSERT OR REPLACE INTO state VALUES(?,?)'),get=db.prepare('SELECT v FROM state WHERE k=?');
 const add=db.prepare('INSERT OR IGNORE INTO book VALUES(?,?,?,?,?,?,?)'),mark=db.prepare('UPDATE book SET star=?,hidden=? WHERE uid=?');
 return {
  get:k=>get.get(k)?.v,put:(k,v)=>put.run(k,v),
  insert(s){
   const rows=JSON.parse(s);db.exec('BEGIN');
   try{for(const r of rows)add.run(r.uid,r.kind,r.actor,r.body,r.stamp,r.star||0,+!!r.hidden);
    db.exec('COMMIT');return true
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  mark:(id,star,hidden)=>!!mark.run(star,+!!hidden,id).changes,
  list(s){
   const q=JSON.parse(s),where=[],args=[];
   for(const k of ['actor','kind'])if(q[k]){where.push(k+'=?');args.push(q[k])}
   if(q.active)where.push('hidden=0');
   if(q.timeline)where.push("kind NOT IN ('travelerDiary','postcard')");
   if(q.star)where.push('star>0');
   if(q.since){where.push('stamp>=? AND stamp<?');args.push(q.since,q.until)}
   if(q.query){where.push('instr(lower(body),lower(?))>0');args.push(q.query)}
   const terms=(q.keys||[]).slice(0,40);
   const score=q.keys?'(star*3'+terms.map(()=>'+4*(instr(lower(body),lower(?))>0)').join('')+') DESC,':'';
   const sql='SELECT * FROM book'+(where.length?' WHERE '+where.join(' AND '):'')+' ORDER BY '+score+'rowid DESC LIMIT ? OFFSET ?';
   return JSON.stringify(db.prepare(sql).all(...args,...terms,q.limit||13,q.offset||0))
  },close:()=>db.close()
 }
}
