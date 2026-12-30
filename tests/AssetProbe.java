package world.whale.mingyue;

import java.io.File;
import java.io.IOException;
import java.util.Enumeration;
import java.util.HashSet;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;

// Run on the JDK with android.jar. Check the same selector used in the WebView
// before serving an APK's assets as files in browser regression tests.
public final class AssetProbe {
 private static final String BASE="https://whale.invalid/";

 private static void checkFile(Set<String> files,String name,long size){
  if(!name.matches("(?i).*\\.(html|js|css|png)"))return;
  if(!name.equals(Main.assetFile(BASE+name)))throw new AssertionError("WebView denied "+name);
  if(size<=0||!files.add(name))throw new AssertionError("Empty or duplicate asset "+name);
 }

 private static void verify(File source)throws IOException{
  Set<String> files=new HashSet<>();
  if(source.isDirectory()){
   File[] entries=source.listFiles();
   if(entries==null)throw new IOException("Cannot list "+source);
   for(File f:entries)if(f.isFile())checkFile(files,f.getName(),f.length());
  }else{
   try(ZipFile apk=new ZipFile(source)){
    Enumeration<? extends ZipEntry> entries=apk.entries();
    while(entries.hasMoreElements()){
     ZipEntry e=entries.nextElement();
     if(e.getName().startsWith("assets/"))checkFile(files,e.getName().substring(7),e.getSize());
    }
   }
  }
  for(String name:new String[]{"index.html","tailor.js","tailorframes.js","lanternui.js",
    "mini.png","harborwear.png","workshop.png","workbench.png","coastwork.png",
    "rainwalk.png","raincanopy.png","roadsteps.png","tide0errands.png","tide0house.png"})
   if(!files.contains(name))throw new AssertionError("Missing "+name+" in "+source);
  for(int group=0;group<4;group++)for(String pose:new String[]{"care","trail","sea"}){
   String name="tide"+group+pose+".png";
   if(!files.contains(name))throw new AssertionError("Missing "+name+" in "+source);
  }
  System.out.println("PASS "+source.getName()+" | "+files.size()+" WebView files, including all 14 numbered traveler atlases");
 }

 public static void main(String[] args)throws IOException{
  for(String url:new String[]{null,BASE,"http://whale.invalid/index.html","https://whale.invalid.example/index.html",
    "file:///android_asset/index.html",BASE+"sub/mini.png",BASE+"../mini.png",BASE+"sub\\mini.png",
    BASE+"%2emini.png",BASE+"mini.png?v=2",BASE+"mini.png#x",BASE+"NOTICE.txt",BASE+"mini.png.bak"})
   if(Main.assetFile(url)!=null)throw new AssertionError("Unexpected asset URL "+url);
  if(args.length==0)verify(new File("game"));
  for(String path:args)verify(new File(path));
 }
}
