package world.whale.mingyue;
import org.json.*;
public class SeaAIProbe {
 static void check(boolean ok){if(!ok)throw new AssertionError();}
 public static void main(String[] args)throws Exception{
  for(String tail:new String[]{"","/","/v1","/v1/","/chat/completions","/v1/chat/completions"}){
   check(SeaAI.endpoint("https://api.deepseek.com"+tail).equals(SeaAI.DEEP));
  }
  check(SeaAI.endpoint("https://example.org/v1").equals("https://example.org/v1/chat/completions"));
  check(SeaAI.model(SeaAI.DEEP,"deepseek-chat").equals("deepseek-flash"));
  check(SeaAI.model(SeaAI.DEEP,"deepseek-v4-pro").equals("deepseek-v4-pro"));
  for(String bad:new String[]{"http://api.deepseek.com","https://api.deepseek.com/anthropic","https://example.org?key=abcdef","https://abc@example.org"}){
   try{SeaAI.endpoint(bad);throw new AssertionError();}catch(Exception expected){}
  }
  JSONObject payload=SeaAI.payload(SeaAI.DEEP,SeaAI.FLASH,"plan",new JSONObject());
  check(payload.getJSONObject("thinking").getString("type").equals("disabled"));
  check(payload.getJSONObject("response_format").getString("type").equals("json_object"));
  check(!SeaAI.payload("https://example.org","custom","me",new JSONObject()).has("thinking"));
  java.util.Set<String> roles=new java.util.HashSet<>();
  for(String id:new String[]{"momo","shio","lulu","bubble","rin","yuki","nana","sora"}){
   JSONObject actor=new JSONObject().put("actor",id);
   String person=SeaAI.payload(SeaAI.DEEP,SeaAI.FLASH,id,actor).getJSONArray("messages").getJSONObject(0).getString("content");
   check(roles.add(person)&&!person.contains("主人")&&!person.contains("蓝发")&&!person.contains("手账"));
   check(!id.equals("yuki")||person.contains("麦穗草帽"));
   check(SeaAI.system("social",actor).startsWith(SeaAI.resident(id)));
  }
  check(SeaAI.system("me",new JSONObject()).contains("主人"));
  System.out.println("PASS 8 different NPC system messages and social prompts");
  JSONObject r=SeaAI.parse(200,"{\"choices\":[{\"message\":{\"role\":\"assistant\",\"content\":\"你好呀！\"}}],\"usage\":{\"total_tokens\":59}}");
  check(r.getString("text").equals("你好呀！")&&r.getInt("tokens")==59);
  for(int status:new int[]{400,401,402,404,422,429,503}){
   String error=SeaAI.parse(status,"sensitive data").getString("error");
   check(error.contains(""+status)&&!error.contains("sensitive"));
  }
  System.out.println("PASS codec, endpoints and errors");
  if(args.length>0)System.out.println(SeaAI.call(SeaAI.DEEP,SeaAI.FLASH,"invalid-placeholder","test",new JSONObject()).optString("error"));
 }
}
