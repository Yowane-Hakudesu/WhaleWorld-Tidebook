package world.whale.mingyue;
import android.app.*;
import android.content.*;
import android.os.*;
import java.util.Calendar;
import org.json.*;

public final class Tide extends Service {
 private static final int ID=32;
 private static final String END="companion.stop",DISMISSED="companion.dismiss";
 private static volatile Tide active;
 private final Handler main=new Handler(Looper.getMainLooper());
 private boolean dismissed;
 private String previous="";
 private long latest;
 static void schedule(Context c,boolean on){
  Intent i=new Intent(c,Tide.class);
  if(!on||!c.getSystemService(NotificationManager.class).areNotificationsEnabled()){
   c.stopService(i);c.getSystemService(NotificationManager.class).cancel(ID);return;
  }
  try{c.startForegroundService(i);}
  catch(RuntimeException ex){
   c.getSharedPreferences("world",0).edit().putBoolean("notify",false).apply();
   android.widget.Toast.makeText(c,"系统未允许启动陪伴，请在前台重新开启。",android.widget.Toast.LENGTH_LONG).show();
  }
 }
 static void changed(){
  Tide t=active;if(t!=null)t.main.post(()->{if(active==t&&!t.dismissed)t.publish(false);});
 }
 private final Runnable tick=new Runnable(){
  public void run(){
   if(active!=Tide.this)return;
   if(!getSystemService(NotificationManager.class).areNotificationsEnabled()){stopSelf();return;}
   if(!dismissed)publish(false);
   main.postDelayed(this,30000);
  }
 };
 @Override public int onStartCommand(Intent i,int flags,int startId){
  String a=i==null?"":i.getAction();
  if(END.equals(a)){
   active=null;main.removeCallbacks(tick);stopForeground(STOP_FOREGROUND_REMOVE);
   Main.stopSession(this);stopSelf();return START_NOT_STICKY;
  }
  if(DISMISSED.equals(a)){
   dismissed=true;
   if(active==null)stopSelf();
   return START_NOT_STICKY;
  }
  if(!getSharedPreferences("world",0).getBoolean("notify",false)){stopSelf();return START_NOT_STICKY;}
  active=this;dismissed=false;
  main.removeCallbacks(tick);publish(true);main.postDelayed(tick,30000);
  return START_NOT_STICKY;
 }
 private PendingIntent service(String action,int code){
  return PendingIntent.getService(this,code,new Intent(this,Tide.class).setAction(action),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
 }
 private void publish(boolean initial){
  NotificationManager nm=getSystemService(NotificationManager.class);
  if(initial)nm.createNotificationChannel(new NotificationChannel("life","溟月陪伴",NotificationManager.IMPORTANCE_LOW));
  long time=System.currentTimeMillis();
  JSONObject save;
  try{save=new JSONObject(getSharedPreferences("world",0).getString("save","{}"));}catch(Exception ignored){save=new JSONObject();}
  JSONObject s=save.optJSONObject("S"),p=save.optJSONObject("prefs");
  if(s==null)s=new JSONObject();
  long empty=s.optLong("fullUntil",time+86400000L),then=save.optLong("at",time);
  int food=Math.min(100,Math.max(0,(int)Math.ceil((empty-time)/864000.0)));
  String title="溟月 · "+save.optString("where","鲸鱼广场"),doing=save.optString("doing","在听海风");
  JSONObject slumber=s.optJSONObject("slumber");
  long wake=slumber!=null?slumber.optLong("until",0):save.optLong("wakeAt",0);
  boolean scheduled=save.optBoolean("auto")&&p!=null&&p.optBoolean("away",true)
    &&time-then>45000L&&time>=save.optLong("nightAt",Long.MAX_VALUE)&&s.optLong("sleptNight")!=wake&&s.optLong("wakeGrace")<=time;
  JSONObject danger=s.optJSONObject("danger"),echo=s.optJSONObject("echo");
  long critical=danger==null?Long.MAX_VALUE:danger.optLong("until",Long.MAX_VALUE);
  JSONObject swim=s.optJSONObject("swim");
  int hp=s.optInt("hp",100),energy=s.optInt("energy",0);
  boolean deep=swim!=null&&swim.optBoolean("deep");
  if(deep){
   long next=swim.optLong("next",time+1000);
   long loss=next+(energy>0?(energy+1L)*1000:0);
   if(hp>10)critical=Math.min(critical,loss+(hp-11L)*2000+300000L);
   if(time>=loss)hp=(int)Math.max(0,hp-1-(time-loss)/2000);
   if(time>=next)energy=(int)Math.max(0,energy-1-(time-next)/1000);
  }
  if(echo!=null||time>=critical||time>=empty+21600000L)
   doing=echo!=null&&echo.optBoolean("heard")?"小幽灵 · 去灯塔点灯":"小幽灵 · 找朋友引路";
  else if(critical<Long.MAX_VALUE)doing="生命垂危 · 约剩 "+((critical-time+59999L)/60000L)+" 分钟";
  else if(swim!=null)doing=!deep?"浅水玩水":energy>0?"深水游泳 · 体力 "+energy:"正在下沉 · 请捞上岸";
  else if(time>=empty)doing=time-empty>=21600000L?"变成小幽灵 · 点开去复活":"饿晕了 · 请喂食";
  else if(s.optInt("hp",100)==0||s.optInt("mood",100)==0)doing="需要你陪在身边";
  else if((slumber!=null||scheduled)&&wake>time){
   title="溟月 · 鲸鱼小屋";
   doing=(slumber==null?"预计已入睡":slumber.optString("kind","睡觉"))+" · "+new java.text.SimpleDateFormat("HH:mm",java.util.Locale.CHINA).format(new java.util.Date(wake))+" 起";
  }
  else if(time-then>45000L){
   title="溟月 · 后台陪伴";
   doing="在附近休息";
   if(p!=null&&p.optBoolean("away",true)){
    String[] activities={"在码头看鱼","给茶屋帮忙","到果园采海莓","找沫沫捡贝壳","逛杂货铺","逛鱼市","照看小羊","泡温泉"};
    long turns=(time-then)/900000L,slot=then/900000L+turns;
    Calendar t=Calendar.getInstance();t.setTimeInMillis(then+(turns+1)*900000L);
    doing="预计"+((t.get(Calendar.HOUR_OF_DAY)<6&&slot%4!=1)||s.optInt("energy",100)<12?"在睡觉":activities[(int)(slot%8)]);
   }
  }
  String status=doing+"  ·  饱食 "+food+"  ·  心情 "+s.optInt("mood",100)+"  ·  生命 "+hp;
  String key=title+status;
  if(!initial&&(key.equals(previous)||time-latest<2800))return;
  latest=time;previous=key;
  int flags=PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT;
  PendingIntent home=PendingIntent.getActivity(this,10,new Intent(this,Main.class),flags);
  PendingIntent chat=PendingIntent.getActivity(this,11,new Intent(this,Main.class).putExtra("chat",true),flags);
  Notification.Builder b=new Notification.Builder(this,"life").setSmallIcon(R.drawable.tide)
   .setContentTitle(title).setContentText(status).setStyle(new Notification.BigTextStyle().bigText(status))
   .setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false).setCategory(Notification.CATEGORY_SERVICE)
   .setDeleteIntent(service(DISMISSED,14)).setContentIntent(home)
   .addAction(new Notification.Action.Builder(null,"聊两句",chat).build())
   .addAction(new Notification.Action.Builder(null,"停止陪伴",service(END,13)).build());
  if(Build.VERSION.SDK_INT>=31)b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
  if(initial)startForeground(ID,b.build());else nm.notify(ID,b.build());
 }
 @Override public IBinder onBind(Intent i){return null;}
 @Override public void onDestroy(){if(active==this)active=null;main.removeCallbacksAndMessages(null);stopForeground(STOP_FOREGROUND_REMOVE);super.onDestroy();}
}
