package studio.blmaker.app;
import android.app.*;
import android.os.*;
import android.webkit.*;
import android.widget.*;
import android.content.*;
import android.net.Uri;
import android.util.Base64;
import java.io.*;
public class Main extends Activity {
 WebView w; ValueCallback<Uri[]> cb; File tmp; FileOutputStream out; String name; boolean pending;
 static final String BASE="https://maker.local/";
 protected void onCreate(Bundle b){super.onCreate(b);
  getWindow().setStatusBarColor(0xff0d1019); getWindow().setNavigationBarColor(0xff0d1019);
  w=new WebView(this);w.setBackgroundColor(0xff0d1019);setContentView(w);
  WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(true);s.setCacheMode(WebSettings.LOAD_NO_CACHE);
  w.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,String url){return true;}
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){String u=r.getUrl().toString();if(u.startsWith(BASE)){
    String p=u.substring(BASE.length());if(p.matches("[a-zA-Z0-9_-]+\\.[a-zA-Z0-9]+"))try{
     String t=p.endsWith(".wasm")?"application/wasm":p.endsWith(".js")?"application/javascript":p.endsWith(".html")?"text/html":p.endsWith(".css")?"text/css":p.endsWith(".svg")?"image/svg+xml":p.endsWith(".png")?"image/png":p.endsWith(".bl")?"application/octet-stream":"text/plain";
     return new WebResourceResponse(t,t.startsWith("image")||t.endsWith("stream")||t.endsWith("wasm")?null:"UTF-8",getAssets().open(p));
    }catch(Exception e){} }
    return new WebResourceResponse("text/plain","UTF-8",null);
   }
  });
  w.setWebChromeClient(new WebChromeClient(){public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> callback, FileChooserParams params){
   if(cb!=null)cb.onReceiveValue(null);cb=callback;
   try{String[] types=params.getAcceptTypes();String type=types.length==1&&("image/*".equals(types[0])||"audio/*".equals(types[0]))?types[0]:"*/*";startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type),1);return true;}catch(Exception e){cb=null;return false;}
  }});
  tmp=new File(getCacheDir(),"output.part"); w.addJavascriptInterface(new Bridge(),"Native");w.loadUrl(BASE+"index.html");
 }
 public class Bridge {
  @JavascriptInterface public synchronized boolean startSave(String n){if(pending)return false;try{if(out!=null)out.close();out=new FileOutputStream(tmp); name=n.replaceAll("[^a-zA-Z0-9_.-]","_");return true;}catch(Exception e){return false;}}
  @JavascriptInterface public synchronized boolean chunk(String b){try{out.write(Base64.decode(b,Base64.NO_WRAP));return true;}catch(Exception e){return false;}}
  @JavascriptInterface public synchronized boolean finishSave(){try{out.close();out=null;pending=true;runOnUiThread(()->{try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(name.endsWith(".png")?"image/png":"application/octet-stream").putExtra(Intent.EXTRA_TITLE,name),2);}catch(Exception e){done(false);}});return true;}catch(Exception e){return false;}}
 }
 void done(boolean ok){runOnUiThread(()->{pending=false;tmp.delete();w.evaluateJavascript("window.onExport("+ok+")",null);});}
 protected void onActivityResult(int req,int res,Intent data){super.onActivityResult(req,res,data);Uri u=res==RESULT_OK&&data!=null?data.getData():null;
  if(req==1&&cb!=null){cb.onReceiveValue(u==null?null:new Uri[]{u});cb=null;}
  if(req==2){if(u==null){done(false);return;}new Thread(()->{try(InputStream in=new FileInputStream(tmp);OutputStream os=getContentResolver().openOutputStream(u,"wt")){byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1)os.write(b,0,n);}catch(Exception e){done(false);return;}done(true);}).start();}
 }
 public void onBackPressed(){w.evaluateJavascript("!!(window.goBack && window.goBack())",r->{if(!"true".equals(r))moveTaskToBack(true);});}
}
