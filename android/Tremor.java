package world.whale.mingyue;

import android.content.Context;
import android.hardware.*;

final class Tremor implements SensorEventListener {
 private final SensorManager manager;
 private final Sensor sensor;
 private final Runnable fire;
 private boolean active;
 private final ShakePattern pattern=new ShakePattern();
 Tremor(Context context,Runnable callback){
  manager=(SensorManager)context.getSystemService(Context.SENSOR_SERVICE);
  sensor=manager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
  fire=callback;
 }
 boolean available(){return sensor!=null;}
 void watch(boolean on){
  if(!available()||on==active)return;
  pattern.reset();
  if(on)active=manager.registerListener(this,sensor,SensorManager.SENSOR_DELAY_GAME);
  else {manager.unregisterListener(this);active=false;}
 }
 public void onAccuracyChanged(Sensor s,int accuracy){}
 public void onSensorChanged(SensorEvent event){
  float[] v=event.values;
  if(active&&pattern.sample(event.timestamp/1000000,v[0],v[1],v[2]))fire.run();
 }
}

// Require three strong, opposing impulses. A tilt, single bump or free fall
// should not be enough. Sensor timestamps are monotonic across app pauses.
final class ShakePattern {
 private double gx,gy,gz,px,py,pz;
 private long last=-1,first,peak,cooldown;
 private int count;
 void reset(){last=-1;count=0;}
 boolean sample(long t,double x,double y,double z){
  if(last<0||t-last>300){
   gx=x;gy=y;gz=z;last=t;count=0;return false;
  }
  double k=Math.exp(-(t-last)/240.0);
  last=t;
  gx+= (x-gx)*(1-k);gy+=(y-gy)*(1-k);gz+=(z-gz)*(1-k);
  double a=x-gx,b=y-gy,c=z-gz,m=Math.sqrt(a*a+b*b+c*c);
  if(t<cooldown||m<12)return false;
  if(t-first>850)count=0;
  if(count>0&&(t-peak<65||(a*px+b*py+c*pz)/m>-.35))return false;
  if(count==0)first=t;
  px=a/m;py=b/m;pz=c/m;peak=t;
  if(++count<3)return false;
  count=0;cooldown=t+8000;return true;
 }
}