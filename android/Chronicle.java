package world.whale.mingyue;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import org.json.*;
import java.util.ArrayList;

// Kept separate from the small, frequently rewritten game snapshot.
final class Chronicle extends SQLiteOpenHelper {
 Chronicle(Context context){super(context,"chronicle.db",null,1);}
 public void onCreate(SQLiteDatabase db){
  db.execSQL("CREATE TABLE log(seq INTEGER PRIMARY KEY,uid TEXT UNIQUE,kind TEXT,actor TEXT,stamp INTEGER,body TEXT,star INTEGER,hidden INTEGER DEFAULT 0)");
  db.execSQL("CREATE INDEX thread ON log(kind,actor,seq)");
  db.execSQL("CREATE INDEX by_day ON log(kind,stamp)");
 }
 public void onUpgrade(SQLiteDatabase db,int from,int to){}
 void add(String input)throws JSONException{
  JSONArray batch=new JSONArray(input);
  SQLiteDatabase db=getWritableDatabase();
  db.beginTransaction();
  try{
   for(int i=0;i<batch.length();i++){
    JSONObject row=batch.getJSONObject(i);
    ContentValues v=new ContentValues();
    for(String key:new String[]{"uid","kind","actor","body"})v.put(key,row.getString(key));
    v.put("stamp",row.getLong("stamp"));
    v.put("star",row.optInt("star"));
    db.insertWithOnConflict("log",null,v,SQLiteDatabase.CONFLICT_IGNORE);
   }
   db.setTransactionSuccessful();
  }finally{db.endTransaction();}
 }
 String read(String input)throws JSONException{
  JSONObject spec=new JSONObject(input);
  ArrayList<String> args=new ArrayList<>();
  StringBuilder sql=new StringBuilder("SELECT uid,actor,body,stamp,star,kind,hidden FROM log WHERE 1");
  for(String key:new String[]{"kind","actor","uid"}){
   String s=spec.optString(key);
   if(!s.isEmpty()){sql.append(" AND ").append(key).append("=?");args.add(s);}
  }
  if(spec.optBoolean("star"))sql.append(" AND star>0");
  if(spec.optBoolean("active"))sql.append(" AND hidden=0");
  if(spec.optBoolean("timeline")||spec.optBoolean("byDate"))sql.append(" AND kind<>'amend'");
  if(spec.optBoolean("timeline"))sql.append(" AND kind NOT IN ('travelerDiary','postcard')");
  String query=spec.optString("query");
  if(!query.isEmpty()){sql.append(" AND instr(lower(body),lower(?))>0");args.add(query);}
  if(spec.has("since")){sql.append(" AND stamp>=? AND stamp<?");args.add(spec.getString("since"));args.add(spec.getString("until"));}
  JSONArray keys=spec.optJSONArray("keys");
  if(keys!=null){
   sql.append(" ORDER BY (star*3");
   for(int i=0;i<Math.min(keys.length(),18);i++){
    sql.append("+ 4*(instr(lower(body),lower(?))>0)");args.add(keys.getString(i));
   }
   sql.append(") DESC, ");
  }else sql.append(" ORDER BY ");
  if(spec.optBoolean("byDate"))sql.append("stamp DESC, ");
  sql.append("seq DESC LIMIT ").append(Math.min(100,Math.max(1,spec.optInt("limit",13)))).append(" OFFSET ").append(Math.max(0,spec.optInt("offset")));
  JSONArray out=new JSONArray();
  try(Cursor c=getReadableDatabase().rawQuery(sql.toString(),args.toArray(new String[0]))){
   while(c.moveToNext()){
    JSONObject row=new JSONObject();
    for(int i=0;i<7;i++)row.put(c.getColumnName(i),i==3||i==4||i==6?c.getLong(i):c.getString(i));
    out.put(row);
   }
  }
  return out.toString();
 }
 void mark(String uid,int star,boolean hidden){
  ContentValues v=new ContentValues();
  v.put("star",star);v.put("hidden",hidden?1:0);
  getWritableDatabase().update("log",v,"uid=?",new String[]{uid});
 }
 // Existing installations already have chronicle.db. Add this isolated table
 // lazily so that opening old history does not depend on a new album.
 // Private time capsules use neither album slots nor searchable log rows.
 // Keep version-1 databases readable even when optional storage is full.
 private SQLiteDatabase glassDb;
 private synchronized SQLiteDatabase capsules(){
  SQLiteDatabase db=getWritableDatabase();
  if(glassDb!=db){
   db.execSQL("CREATE TABLE IF NOT EXISTS capsule(slot INTEGER PRIMARY KEY CHECK(slot BETWEEN 0 AND 11),card TEXT NOT NULL)");
   glassDb=db;
  }
  return db;
 }
 String capsuleRead(int slot){
  if(slot<0||slot>=12)return "";
  String sql="SELECT CASE WHEN length(card) BETWEEN 1 AND 100000 THEN card ELSE '!' END FROM capsule WHERE slot=?";
  try(Cursor c=capsules().rawQuery(sql,new String[]{Integer.toString(slot)})){
   return c.moveToFirst()?c.getString(0):"null";
  }
 }
 boolean capsuleWrite(int slot,String value,String expected){
  if(slot<0||slot>=12||value==null||value.isEmpty()||value.length()>100000||
     expected==null||expected.isEmpty()||expected.length()>100000||
     "null".equals(value)=="null".equals(expected)||"!".equals(value))return false;
  SQLiteDatabase db=capsules();
  db.beginTransaction();
  try{
   if(!expected.equals(capsuleRead(slot)))return false;
   if("null".equals(value))db.delete("capsule","slot=?",new String[]{Integer.toString(slot)});
   else{
    ContentValues row=new ContentValues();
    row.put("slot",slot);row.put("card",value);
    db.insertOrThrow("capsule",null,row);
   }
   if(!value.equals(capsuleRead(slot)))return false;
   db.setTransactionSuccessful();return true;
  }finally{db.endTransaction();}
 }
 private SQLiteDatabase albumDb;
 private synchronized SQLiteDatabase album(){
  SQLiteDatabase db=getWritableDatabase();
  if(albumDb!=db){
   db.execSQL("CREATE TABLE IF NOT EXISTS album(slot INTEGER PRIMARY KEY CHECK(slot BETWEEN 0 AND 12),card TEXT NOT NULL)");
   albumDb=db;
  }
  return db;
 }
 String photoRead(int slot){
  if(slot<0||slot>12)return "";
  // Keep even a malformed record bounded before it enters a CursorWindow.
  String sql="SELECT CASE WHEN length(card) BETWEEN 1 AND CAST(? AS INTEGER) THEN card ELSE '!' END FROM album WHERE slot=?";
  try(Cursor c=album().rawQuery(sql,new String[]{slot==12?"128":"96000",Integer.toString(slot)})){
   return c.moveToFirst()?c.getString(0):"null";
  }
 }
 boolean photoWrite(int slot,String value){
  if(slot<0||slot>12||value==null||value.isEmpty()||value.length()>(slot==12?128:96000))return false;
  if("null".equals(value)){
   album().delete("album","slot=?",new String[]{Integer.toString(slot)});
   return true;
  }
  ContentValues row=new ContentValues();
  row.put("slot",slot);row.put("card",value);
  return album().replaceOrThrow("album",null,row)==slot;
 }
}
