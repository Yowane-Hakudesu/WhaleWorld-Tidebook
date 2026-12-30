package world.whale.mingyue;
import android.app.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.content.*;
import android.widget.*;
import android.security.keystore.*;
import android.util.Base64;
import android.text.InputType;
import android.content.pm.PackageManager;
import android.graphics.Color;
import java.net.URL;
import java.io.*;
import java.security.KeyStore;
import java.util.concurrent.*;
import java.util.regex.Pattern;
import javax.net.ssl.HttpsURLConnection;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import org.json.*;
public final class Main extends Activity {
 private WebView web;
 private Chronicle archive;
 private Tremor tremor;
 private void watchMotion(){
   if(tremor!=null)tremor.watch(visible&&ready&&prefs.getBoolean("motion",true));
 }
 private SharedPreferences prefs;
 private boolean ready;
 private volatile boolean visible;
 private static java.lang.ref.WeakReference<Main> current=new java.lang.ref.WeakReference<>(null);
 private boolean ending;
 static void stopSession(Context c){
   Main m=current.get();
   if(m==null||m.isDestroyed()){
    for(ActivityManager.AppTask task:c.getSystemService(ActivityManager.class).getAppTasks())task.finishAndRemoveTask();
    return;
   }
   m.ending=true;
   if(m.visible&&m.ready){
    m.web.evaluateJavascript("sleepGame()",r->m.finishAndRemoveTask());
    m.web.postDelayed(()->{if(!m.isFinishing()&&!m.isDestroyed())m.finishAndRemoveTask();},800);
   }else m.finishAndRemoveTask();
 }
 private int topInset;
 private void updateInset(){
   js("document.documentElement.style.setProperty('--inset','"+topInset+"px');if(window.measureControls)measureControls()");
 }
 private final ExecutorService pool=Executors.newFixedThreadPool(2);
 private static final String ORIGIN="https://whale.invalid/";
 // Only flat APK assets. Numbered outfit sheets such as tide0care.png are valid.
 private static final Pattern ASSET_FILE=Pattern.compile("[a-z][a-z0-9]*\\.(html|js|css|png)");
 static String assetFile(String url){
   if(url==null||!url.startsWith(ORIGIN))return null;
   String file=url.substring(ORIGIN.length());
   return ASSET_FILE.matcher(file).matches()?file:null;
 }
 private void js(String s){runOnUiThread(()->{if(web!=null&&!isDestroyed())web.evaluateJavascript(s,null);});}
 @Override public void onCreate(Bundle saved){
   super.onCreate(saved);current=new java.lang.ref.WeakReference<>(this);
   getSystemService(android.app.job.JobScheduler.class).cancel(118);
   prefs=getSharedPreferences("world",MODE_PRIVATE);
   tremor=new Tremor(this,()->{if(visible&&ready)js("window.shakeTown&&shakeTown()");});
   web=new WebView(this);
   web.setBackgroundColor(Color.rgb(58,125,139));
   WebSettings w=web.getSettings();
   w.setJavaScriptEnabled(true); w.setTextZoom(100); w.setAllowContentAccess(false); w.setAllowFileAccess(false);
   w.setGeolocationEnabled(false);w.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
   w.setCacheMode(WebSettings.LOAD_NO_CACHE);
   web.setWebViewClient(new WebViewClient(){
    @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
    @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
     String f=assetFile(r.getUrl().toString());
     if(f!=null){
      String m=f.endsWith("js")?"application/javascript":f.endsWith("css")?"text/css":f.endsWith("png")?"image/png":"text/html";
      try{return new WebResourceResponse(m,"UTF-8",getAssets().open(f));}catch(IOException ignored){}
     }
     return new WebResourceResponse("text/plain","UTF-8",null);
    }
    @Override public void onPageFinished(WebView v,String url){
     ready=true;watchMotion();updateInset();openIntent(getIntent());
     if(!visible)js("sleepGame()");
    }
   });
   archive=new Chronicle(getApplicationContext());
   web.addJavascriptInterface(new Bridge(),"Harbor");
   FrameLayout container=new FrameLayout(this);container.setBackgroundColor(Color.rgb(26,63,72));container.addView(web);
   container.setOnApplyWindowInsetsListener((v,insets)->{
    if(Build.VERSION.SDK_INT>=30){
     android.graphics.Insets m=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.ime()|WindowInsets.Type.displayCutout());
     v.setPadding(m.left,0,m.right,m.bottom);
     topInset=Math.round(m.top/getResources().getDisplayMetrics().density);
     if(ready)updateInset();
    }
    return insets;
   });
   setContentView(container);
   if(Build.VERSION.SDK_INT>=30){
    getWindow().setDecorFitsSystemWindows(false);
    getWindow().getInsetsController().setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    getWindow().getInsetsController().hide(WindowInsets.Type.systemBars());
   }
   getWindow().setStatusBarColor(Color.rgb(31,79,88));
   web.loadUrl(ORIGIN+"index.html");
 }
 @Override protected void onNewIntent(Intent i){super.onNewIntent(i);setIntent(i);if(ready)openIntent(i);}
 private void openIntent(Intent i){if(i.getBooleanExtra("chat",false)){i.removeExtra("chat");js("chat()");}}
 @Override public void onBackPressed(){web.evaluateJavascript("window.backGame&&backGame()",r->{if(!"true".equals(r))moveTaskToBack(true);});}
 @Override protected void onPause(){visible=false;watchMotion();if(ready)js("sleepGame()");web.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();visible=true;web.onResume();watchMotion();
   if(!ending&&prefs.getBoolean("notify",false)&&getSystemService(NotificationManager.class).areNotificationsEnabled())Tide.schedule(this,true);
   if(ready)js("if(paused)wake();systemChanged()");}
 @Override protected void onDestroy(){web.removeJavascriptInterface("Harbor");web.destroy();web=null;if(archive!=null)archive.close();pool.shutdownNow();super.onDestroy();}
 @Override public void onRequestPermissionsResult(int code,String[] p,int[] results){super.onRequestPermissionsResult(code,p,results);if(code==18)setNotice(results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED);}
 private void setNotice(boolean enable){
  prefs.edit().putBoolean("notify",enable).apply();
  Tide.schedule(this,enable);js("systemChanged()");
  if(enable&&!getSystemService(NotificationManager.class).areNotificationsEnabled())Toast.makeText(this,"请在系统设置中允许通知。",Toast.LENGTH_LONG).show();
   if(!enable)Toast.makeText(this,"通知已关闭，仍可在小本子查看进展。",Toast.LENGTH_SHORT).show();
 }
 public final class Bridge {

  @JavascriptInterface public boolean chronicleAdd(String json){
   try{archive.add(json);return true;}catch(Exception e){return false;}
  }
  @JavascriptInterface public String chronicleRead(String json){
   try{return archive.read(json);}catch(Exception e){return "null";}
  }
  @JavascriptInterface public boolean chronicleMark(String uid,int star,boolean hidden){
   try{archive.mark(uid,star,hidden);return true;}catch(Exception e){return false;}
  }
  @JavascriptInterface public String capsuleRead(int slot){
   try{return archive.capsuleRead(slot);}catch(Exception e){return "";}
  }
  @JavascriptInterface public boolean capsuleWrite(int slot,String value,String expected){
   try{return archive.capsuleWrite(slot,value,expected);}catch(Exception e){return false;}
  }
  // A physical hand-off needs a synchronous acknowledgement. The frequent
  // autosave path can continue using apply() as before.
  @JavascriptInterface public boolean capsuleCommit(String value){
   if(value==null||value.length()>600000)return false;
   String prior;
   try{
    new JSONObject(value).getJSONObject("S").getJSONArray("capsules");
    prior=prefs.getString("save",null);
   }catch(Exception invalid){return false;}
   boolean saved=false;
   try{
    saved=prefs.edit().putString("save",value).commit()&&value.equals(prefs.getString("save",null));
   }catch(Exception ignored){}
   if(!saved){
    // A failed commit can still update SharedPreferences in memory.
    try{prefs.edit().putString("save",prior).commit();}catch(Exception ignored){}
    return false;
   }
   try{if(notificationsOn())Tide.changed();}catch(Exception ignored){}
   return true;
  }
  @JavascriptInterface public String photoRead(int slot){
   try{return archive.photoRead(slot);}catch(Exception e){return "";}
  }
  @JavascriptInterface public boolean photoWrite(int slot,String value){
   try{return archive.photoWrite(slot,value);}catch(Exception e){return false;}
  }
  @JavascriptInterface public boolean motionAvailable(){return tremor.available();}
  @JavascriptInterface public void motion(boolean on){
   prefs.edit().putBoolean("motion",on).apply();runOnUiThread(Main.this::watchMotion);
  }
  @JavascriptInterface public String shoreRead(int page){
   return getSharedPreferences("shore"+page,MODE_PRIVATE).getString("entries","[]");
  }
  @JavascriptInterface public boolean shoreWrite(int page,String records){
   if(page<0||records==null||records.length()>100000)return false;
   return getSharedPreferences("shore"+page,MODE_PRIVATE).edit().putString("entries",records).commit();
  }
  @JavascriptInterface public void save(String value){
   if(value.length()>600000)return;
   try{JSONObject d=new JSONObject(value);d.getJSONObject("S");prefs.edit().putString("save",value).apply();
    if(notificationsOn())Tide.changed();
   }catch(Exception ignored){}
  }
  @JavascriptInterface public String load(){return prefs.getString("save","null");}
  @JavascriptInterface public boolean notificationsOn(){return prefs.getBoolean("notify",false)&&getSystemService(NotificationManager.class).areNotificationsEnabled();}
  @JavascriptInterface public void notifications(boolean v){
   runOnUiThread(()->{
    if(v&&Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=PackageManager.PERMISSION_GRANTED)
     requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},18);
    else setNotice(v);
   });
  }
  @JavascriptInterface public boolean hasAI(){return (prefs.contains("token")||prefs.getInt("auth",0)==5)&&!prefs.getString("endpoint","").isEmpty();}
  @JavascriptInterface public void configure(){runOnUiThread(()->configureAI());}
  @JavascriptInterface public void ask(String id,String data){
   if(id==null||!id.matches("[a-z]{2,12}"))return;
   // Keep credentials and destination on the same settings revision.
   java.util.Map<String,?> config=prefs.getAll();
   final int style=config.containsKey("protocol")?(Integer)config.get("protocol"):0,auth=config.containsKey("auth")?(Integer)config.get("auth"):0;
   final String end=(String)config.get("endpoint"),model=(String)config.get("model");
   final String iv=(String)config.get("iv"),token=(String)config.get("token");
   pool.execute(()->{
    JSONObject answer;long serial=0;
    try{
     JSONObject d=new JSONObject(data);serial=d.optLong("serial");d.remove("serial");
     if(!visible||end==null||model==null||auth!=5&&(token==null||token.isEmpty()))answer=SeaAI.error("请在前台配置在线服务");
     else answer=SeaAI.call(end,model,auth==5?"":decrypt(iv,token),id,d,style,auth);
    }catch(Exception e){answer=SeaAI.error("无法读取已保存的密钥，请重新填写");}
    js("receiveAI("+JSONObject.quote(id)+","+JSONObject.quote(answer.optString("text",""))+","+JSONObject.quote(answer.optString("error",""))+","+answer.optInt("tokens",0)+","+serial+")");
   });
  }
 }
 private String decrypt(String iv,String token)throws Exception{
  Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
  cipher.init(Cipher.DECRYPT_MODE,getKey(),new GCMParameterSpec(128,Base64.decode(iv,Base64.DEFAULT)));
  return new String(cipher.doFinal(Base64.decode(token,Base64.DEFAULT)),"UTF-8").trim().replaceFirst("(?i)^Bearer\\s+","").trim();
 }
 private String credential(String raw,String end)throws Exception{
  String k=raw.trim().replaceFirst("(?i)^Bearer\\s+","").trim();
  if(k.isEmpty()){
   String last=prefs.getString("endpoint","");
   if(!last.equals(end))throw new IOException();
   k=decrypt(prefs.getString("iv",""),prefs.getString("token",""));
   k=k.trim().replaceFirst("(?i)^Bearer\\s+","").trim();
  }
  if(!k.matches("[!-~]+"))throw new IOException();
  return k;
 }
 private EditText input(LinearLayout parent,String label,String content,boolean secret){
  EditText t=new EditText(this);t.setHint(label);t.setSingleLine(true);
  t.setInputType(InputType.TYPE_CLASS_TEXT|(secret?InputType.TYPE_TEXT_VARIATION_PASSWORD:InputType.TYPE_TEXT_VARIATION_URI));
  t.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);t.setText(content);parent.addView(t);return t;
 }
 private TextView label(LinearLayout group,String text){
  TextView line=new TextView(this);line.setText(text);line.setPadding(0,12,0,4);group.addView(line);return line;
 }
 private Spinner choose(LinearLayout group,String[] choices,int selection){
  Spinner sp=new Spinner(this);ArrayAdapter<String> a=new ArrayAdapter<>(this,android.R.layout.simple_spinner_item,choices);
  a.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);sp.setAdapter(a);sp.setSelection(selection);group.addView(sp);return sp;
 }
 private void configureAI(){
  LinearLayout panel=new LinearLayout(this);panel.setOrientation(LinearLayout.VERTICAL);panel.setPadding(36,10,36,24);
  label(panel,"只使用可信的 HTTPS 服务。聊天会发送角色资料和近期记录。测试只发 OK，可能产生少量费用。");
  label(panel,"接口协议");
  Spinner protocol=choose(panel,SeaAI.STYLES,prefs.getInt("protocol",0));
  String address=prefs.getString("base",prefs.getString("endpoint",SeaAI.DEEP));
  label(panel,"HTTPS 地址 · 含版本的基础路径或完整接口");
  EditText api=input(panel,"https://example.com/v1",address,false);
  CheckBox exact=new CheckBox(this);exact.setText("原样使用完整地址，不补路径");exact.setChecked(prefs.getBoolean("exact",prefs.contains("endpoint")&&!prefs.contains("base")));panel.addView(exact);
  label(panel,"模型 ID · 按服务方列表原样填写。Gemini 完整路径中用 {model} 代入。");
  EditText model=input(panel,"例如 provider/model",prefs.getString("model",SeaAI.FLASH),false);
  label(panel,"密钥发送方式");
  Spinner header=choose(panel,SeaAI.AUTH,prefs.getInt("auth",0));
  EditText key=input(panel,prefs.contains("token")?"同一接口留空可沿用密钥":"API Key","",true);
  TextView target=label(panel,"");
  Runnable preview=()->{
   try{int style=protocol.getSelectedItemPosition(),h=SeaAI.authMode(style,header.getSelectedItemPosition());
    String end=SeaAI.resolve(api.getText().toString(),style,model.getText().toString().trim(),exact.isChecked());
    target.setText("请求地址 · "+end+"\n"+(h==5?"不发送密钥":SeaAI.keyHeader(h)+(h==1?" · Bearer":""))+(prefs.contains("token")&&!end.equals(prefs.getString("endpoint",""))?"　地址已变，请重新填密钥":""));
   }catch(Exception e){target.setText("请核对 HTTPS 地址、路径和协议。不要在地址中放密钥或查询参数。");}
  };
  android.text.TextWatcher watcher=new android.text.TextWatcher(){
   public void beforeTextChanged(CharSequence s,int i,int b,int c){}
   public void onTextChanged(CharSequence s,int i,int b,int c){preview.run();}
   public void afterTextChanged(android.text.Editable e){}
  };
  api.addTextChangedListener(watcher);model.addTextChangedListener(watcher);
  AdapterView.OnItemSelectedListener update=new AdapterView.OnItemSelectedListener(){
   public void onItemSelected(AdapterView<?> p,View v,int i,long l){preview.run();}
   public void onNothingSelected(AdapterView<?> p){}
  };
  protocol.setOnItemSelectedListener(update);header.setOnItemSelectedListener(update);exact.setOnCheckedChangeListener((v,on)->preview.run());preview.run();
  LinearLayout tools=new LinearLayout(this);panel.addView(tools);
  Button test=new Button(this);test.setText("测试连接");tools.addView(test);
  Button custom=new Button(this);custom.setText("自定义中转");tools.addView(custom);

  TextView msg=label(panel,"默认对话协议适用于常见 OpenAI 兼容中转。需要 /api 前缀时请填至 /api/v1。");
  ScrollView scroll=new ScrollView(this);scroll.addView(panel);
  AlertDialog dialog=new AlertDialog.Builder(this).setTitle("在线 AI 服务").setView(scroll).setPositiveButton("保存",null).setNegativeButton("取消",null).setNeutralButton("清除配置",(d,w)->{
    prefs.edit().remove("endpoint").remove("model").remove("base").remove("protocol").remove("exact").remove("auth").remove("token").remove("iv").apply();js("aiChanged()");
  }).create();
  dialog.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);dialog.show();
  View.OnClickListener setup=v->{
   protocol.setSelection(0);header.setSelection(0);exact.setChecked(false);key.setText("");
   api.setText("");model.setText("");
   msg.setText("请粘贴中转地址、模型 ID 和该站的密钥。");api.requestFocus();
  };
  custom.setOnClickListener(setup);
  Button save=dialog.getButton(AlertDialog.BUTTON_POSITIVE);
  View.OnClickListener submit=v->{
   try{
    int style=protocol.getSelectedItemPosition(),h=header.getSelectedItemPosition();
    String base=api.getText().toString().trim(),raw=model.getText().toString().trim();
    if(raw.isEmpty()){msg.setText("请填写模型 ID。");return;}
    String end=SeaAI.resolve(base,style,raw,exact.isChecked()),name=style==0?SeaAI.model(end,raw):raw;
    String auth=h==5?"":credential(key.getText().toString(),end);
    if(v==test){
     View[] fields={api,model,key,test,custom,save,header,protocol,exact};
     for(View item:fields)item.setEnabled(false);
     msg.setText("正在测试 "+new URL(end).getHost()+" …");
     pool.execute(()->{
      JSONObject r=SeaAI.call(end,name,auth,"test",new JSONObject(),style,h);
      runOnUiThread(()->{if(dialog.isShowing()){
       for(View item:fields)item.setEnabled(true);
       msg.setText(r.has("text")?"连接成功 · "+name+"，请点保存":r.optString("error"));
      }});
     });return;
    }
    SharedPreferences.Editor edit=prefs.edit().putString("endpoint",end).putString("model",name).putString("base",base)
     .putInt("protocol",style).putInt("auth",h).putBoolean("exact",exact.isChecked());
    if(h==5)edit.remove("token").remove("iv");
    else{
     Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");cipher.init(Cipher.ENCRYPT_MODE,getKey());
     edit.putString("iv",Base64.encodeToString(cipher.getIV(),Base64.NO_WRAP)).putString("token",Base64.encodeToString(cipher.doFinal(auth.getBytes("UTF-8")),Base64.NO_WRAP));
    }
    edit.apply();dialog.dismiss();js("aiChanged()");
   }catch(Exception e){msg.setText("请检查 HTTPS 网址、模型 ID 和密钥。换接口要重新填密钥。");}
  };
  test.setOnClickListener(submit);save.setOnClickListener(submit);
 }
 private synchronized SecretKey getKey() throws Exception{
  KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
  if(ks.containsAlias("ww1"))return (SecretKey)ks.getKey("ww1",null);
  KeyGenerator gen=KeyGenerator.getInstance("AES","AndroidKeyStore");
  gen.init(new KeyGenParameterSpec.Builder("ww1",KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT).setBlockModes("GCM").setEncryptionPaddings("NoPadding").build());return gen.generateKey();
 }
}
