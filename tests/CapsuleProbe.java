package world.whale.mingyue;
import android.content.ContextWrapper;
import android.database.sqlite.SQLiteDatabase;
import java.io.File;
import org.json.JSONArray;
import org.json.JSONObject;

// Run on an isolated Android test database or the project's desktop SQLite
// adapter. The real app path is never used, even in the upgrade fixture.
public final class CapsuleProbe {
 static void check(boolean ok){if(!ok)throw new AssertionError();}
 static final class Scratch extends ContextWrapper {
  private final File path;
  Scratch(File file){super(null);path=file;}
  public File getDatabasePath(String name){return path;}
 }
 static void seed(ContextWrapper ctx)throws Exception{
  try(Chronicle db=new Chronicle(ctx)){
   db.add(new JSONArray().put(new JSONObject().put("kind","chat").put("actor","hero")
    .put("uid","prior").put("stamp",185L).put("body","以前留下的谈话")).toString());
   check(db.photoWrite(0,"原先的照片"));
   check(db.photoWrite(12,"{\"enabled\":true}"));
  }
 }
 public static void main(String[] args)throws Exception{
  final String run=System.getProperty("sql.run");
  final boolean upgrade=run!=null&&args.length==1&&"upgrade".equals(args[0]);
  File file=upgrade?new File(run,"whale-upgrade.db"):
   File.createTempFile("whale-test-",".db",new File(run==null?"/data/local/tmp":run));
  Scratch ctx=new Scratch(file);
  final String words="写给以后的私语";
  try{
   if(!upgrade)seed(ctx);
   try(Chronicle db=new Chronicle(ctx)){
    check(new JSONArray(db.read("{kind:chat}")).length()==1);
    check("原先的照片".equals(db.photoRead(0)));
    check("{\"enabled\":true}".equals(db.photoRead(12)));
    for(int bad:new int[]{-1,12,13,Integer.MAX_VALUE}){
     check("".equals(db.capsuleRead(bad))&&!db.capsuleWrite(bad,words,"null"));
    }
    check(!db.capsuleWrite(0,"","null")&&!db.capsuleWrite(0,null,"null"));
    check(!db.capsuleWrite(0,words,null)&&!db.capsuleWrite(0,words,""));
    String card=new String(new char[100000]).replace((char)0,'x');
    for(int n=0;n<12;n++){
     String value=n==0||n==11?card:words;
     check("null".equals(db.capsuleRead(n)));
     check(!db.capsuleWrite(n,card+"x","null"));
     check(db.capsuleWrite(n,value,"null"));
     check(!db.capsuleWrite(n,"取代旧信","null"));
     check(!db.capsuleWrite(n,"取代旧信",value));
     check(!db.capsuleWrite(n,"null","不是这一瓶"));
     check(value.equals(db.capsuleRead(n)));
    }
    check(new JSONArray(db.read("{query:'写给以后的私语'}")).length()==0);
    check(db.capsuleWrite(0,"null",card));
    check("原先的照片".equals(db.photoRead(0)));
    check(db.photoWrite(0,"null")&&words.equals(db.capsuleRead(1)));
   }
   try(Chronicle db=new Chronicle(ctx)){
    check("null".equals(db.capsuleRead(0)));
    check(db.capsuleRead(11).length()==100000);
    check(words.equals(db.capsuleRead(1)));
    check(db.capsuleWrite(0,"新的一瓶","null"));
    check(!db.capsuleWrite(0,"null",words));
    check("新的一瓶".equals(db.capsuleRead(0)));
    check(new JSONArray(db.read("{kind:chat}")).getJSONObject(0).getString("uid").equals("prior"));
    check(new JSONArray(db.read("{query:'写给以后的私语'}")).length()==0);
    check("{\"enabled\":true}".equals(db.photoRead(12)));
   }
   System.out.println("PASS Chronicle "+(upgrade?"upgrade":"scratch")+" legacy photos, bounded slots, compare/delete, journal isolation and reopen");
  }finally{if(!upgrade)SQLiteDatabase.deleteDatabase(file);}
 }
}

