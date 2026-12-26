package world.whale.mingyue;
public final class ShakePatternTest {
 static void check(boolean v){if(!v)throw new AssertionError();}
 public static void main(String[] args){
  ShakePattern s=new ShakePattern();
  for(int t=0;t<=4000;t+=20){
   double a=t*.0004;
   check(!s.sample(t,1.8*Math.sin(3*a),9.8*Math.cos(a),9.8*Math.sin(a)));
  }
  check(!s.sample(4100,25,0,9.8));check(!s.sample(4200,0,0,9.8));
  check(!s.sample(5300,0,0,9.8));
  check(!s.sample(5400,24,0,9.8));check(!s.sample(5500,-24,0,9.8));
  check(s.sample(5600,24,0,9.8));s.reset();
  for(int t=5700;t<13200;t+=100)check(!s.sample(t,t%200==0?24:-24,0,9.8));
  s.reset();check(!s.sample(14000,0,9.8,0));
  check(!s.sample(14100,0,9.8,-24));check(!s.sample(14200,0,9.8,24));check(s.sample(14300,0,9.8,-24));
  System.out.println("PASS tilt, single bump, reversal, cooldown and resume");
 }
}