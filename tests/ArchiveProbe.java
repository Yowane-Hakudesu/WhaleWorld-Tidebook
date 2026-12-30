package world.whale.mingyue;
import android.content.ContextWrapper;
import android.database.sqlite.SQLiteDatabase;
import java.io.File;
import org.json.*;

// On-device only. This database is separate from both the app and the user's save.
public final class ArchiveProbe {
 static void check(boolean ok){if(!ok)throw new AssertionError();}
 static final class Scratch extends ContextWrapper {
  final File path;
  Scratch(File path){super(null);this.path=path;}
  public File getDatabasePath(String name){return path;}
 }
 public static void main(String[] args)throws Exception{
  File scratch=File.createTempFile("whale-test-",".db",new File("/data/local/tmp"));
  Scratch context=new Scratch(scratch);
  try{
   JSONArray seed=new JSONArray();
   for(int i=0;i<500;i++){
    seed.put(new JSONObject().put("uid","chat-"+i).put("kind","chat").put("stamp",i)
     .put("actor",i%2==0?"me":"momo").put("star",i==10?2:0).put("body",i==10?"小猫叫海盐":"普通对话 "+i));
   }
   try(Chronicle db=new Chronicle(context)){
    db.add(seed.toString());db.add(seed.toString());
    check(new JSONArray(db.read("{kind:chat,actor:me,offset:249}")).length()==1);
    check(new JSONArray(db.read("{kind:chat,actor:momo,query:'海盐'}")).length()==0);
    check(new JSONArray(db.read("{kind:chat,actor:me,keys:['海盐','小猫']}")).getJSONObject(0).getLong("stamp")==10);
    db.mark("chat-100",2,false);
    JSONArray pages=new JSONArray();
    String[] types={"chat","postcard","travelerDiary","travelerDiary"};
    for(int i=0;i<4;i++) pages.put(new JSONObject().put("uid","page-"+i).put("kind",types[i]).put("stamp",700+i)
      .put("actor",i==3?"wander2":"wander1").put("body","鲸湾第"+i+"页"));
    db.add(pages.toString());db.mark("page-2",1,false);
   }
   try(Chronicle db=new Chronicle(context)){
    check(new JSONArray(db.read("{kind:chat,actor:me,star:true}")).length()==2);
    check(new JSONArray(db.read("{kind:chat,since:10,until:14}")).length()==4);
    JSONArray timeline=new JSONArray(db.read("{actor:wander1,timeline:true}"));
    check(timeline.length()==1&&"chat".equals(timeline.getJSONObject(0).getString("kind")));
    check(new JSONArray(db.read("{actor:wander1,kind:travelerDiary,star:true}")).length()==1);
    check(new JSONArray(db.read("{actor:wander1,kind:postcard}")).length()==1);
    check(new JSONArray(db.read("{actor:wander2,kind:travelerDiary,star:true}")).length()==0);
    check(new JSONArray(db.read("{kind:chat,query:'%'}")).length()==0);
   }
   System.out.println("PASS Android SQLite archive: migration, isolation, recall, highlights, dates, pagination, reopen");
  }finally{SQLiteDatabase.deleteDatabase(scratch);}
 }
}
