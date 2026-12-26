package world.whale.mingyue;
import org.json.*;
import java.io.*;
import java.net.*;
import javax.net.ssl.*;
import java.security.cert.Certificate;
import static world.whale.mingyue.SeaAIProbe.check;
public final class RelayProbe {
 static Wire wire;
 static String reply;
 static class Wire extends HttpsURLConnection{
  ByteArrayOutputStream data=new ByteArrayOutputStream();
  Wire(URL url){super(url);}
  public void disconnect(){}
  public boolean usingProxy(){return false;}
  public void connect(){}
  public String getCipherSuite(){return "test";}
  public Certificate[] getLocalCertificates(){return null;}
  public Certificate[] getServerCertificates(){return null;}
  public OutputStream getOutputStream(){return data;}
  public int getResponseCode(){return 200;}
  public InputStream getInputStream()throws IOException{return new ByteArrayInputStream(reply.getBytes("UTF-8"));}
 }
 public static void main(String[] args)throws Exception{
  URL.setURLStreamHandlerFactory(s->s.equals("https")?new URLStreamHandler(){
   protected URLConnection openConnection(URL u){return wire=new Wire(u);}
  }:null);
  String base="https://relay.invalid:8080/group/v1",name="custom-1";
  String[] suffix={"/chat/completions","/chat/completions","/responses","/messages","/models/custom-1:generateContent","/api/chat"};
  String[] json={"{choices:[{message:{content:'OK'}}]}","{choices:[{message:{content:[{type:'text',text:'OK'}]}}]}",
  "{output:[{type:'reasoning'},{type:'message',content:[{type:'output_text',text:'OK'}]}]}",
  "{content:[{type:'thinking',text:'skip'},{type:'text',text:'OK'}],usage:{input_tokens:12,output_tokens:10}}",
  "{candidates:[{content:{parts:[{thought:true,text:'skip'},{text:'OK'}]}}],usageMetadata:{totalTokenCount:22}}",
  "{message:{content:'OK'},eval_count:10,prompt_eval_count:12}"};
  String[] key={"messages","max_completion_tokens","instructions","system","systemInstruction","options"};
  for(int i=0;i<6;i++){
   String url=SeaAI.resolve(base+"/",i,name,false);
   check(url.equals(base+suffix[i])&&url.equals(SeaAI.resolve(url,i,name,false)));
   reply=new JSONObject(json[i]).toString();
   for(int auth=0;auth<6;auth++){
    JSONObject r=SeaAI.call(url,name,"dummy","me",new JSONObject().put("玩家","你好"),i,auth);
    check("OK".equals(r.optString("text"))&&(i<3||r.optInt("tokens")==22));
    check(!wire.getInstanceFollowRedirects()&&wire.getRequestMethod().equals("POST"));
    int expected=auth==0?(i==3?2:i==4?3:1):auth;
    for(int h=1;h<=4;h++){
     String value=wire.getRequestProperty(SeaAI.keyHeader(h));
     check(h==expected?(h==1?"Bearer dummy":"dummy").equals(value):value==null);
    }
    String body=wire.data.toString("UTF-8");JSONObject p=new JSONObject(body);
    check(p.has(key[i])&&body.contains("你好")&&!body.contains("dummy")&&!p.has("thinking"));
    check(i==4||p.optString("model").equals(name));
   }
  }
  check(SeaAI.resolve(base+"/override/",0,name,true).equals(base+"/override/"));
  check(SeaAI.resolve(base+"/models/{model}:generateContent",4,name,true).equals(base+suffix[4]));
  check(SeaAI.parse(200,"{\"choices\":[{\"message\":{\"content\":\"<think>no</think>OK\"}}]}").optString("text").equals("OK"));
  check(SeaAI.parse(200,"{}").has("error"));
  check(SeaAI.resolve("https://relay.invalid",0,name,false).equals("https://relay.invalid/v1/chat/completions"));
  System.out.println("PASS 36 mocked HTTPS protocol/auth combinations, paths and response parsing");
 }
}
