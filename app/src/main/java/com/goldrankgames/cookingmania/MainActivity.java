package com.goldrankgames.cookingmania;
import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
public final class MainActivity extends Activity {
 private WebView web;
 @Override public void onCreate(Bundle b){super.onCreate(b);FrameLayout root=new FrameLayout(this);root.setBackgroundColor(0xff26243a);web=new WebView(this);web.setBackgroundColor(0xff26243a);WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setBlockNetworkLoads(true);s.setAllowContentAccess(false);s.setAllowFileAccess(true);s.setAllowUniversalAccessFromFileURLs(false);s.setAllowFileAccessFromFileURLs(false);s.setSupportZoom(false);web.setWebViewClient(new WebViewClient(){@Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !r.getUrl().toString().startsWith("file:///android_asset/");}});root.addView(web,new FrameLayout.LayoutParams(-1,-1));setContentView(root);if(Build.VERSION.SDK_INT>=30){root.setOnApplyWindowInsetsListener((v,i)->{android.graphics.Insets a=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());v.setPadding(a.left,a.top,a.right,a.bottom);return WindowInsets.CONSUMED;});root.requestApplyInsets();}web.loadUrl("file:///android_asset/index.html");}
 @Override protected void onPause(){if(web!=null){web.evaluateJavascript("window.pauseGame && pauseGame()",null);web.onPause();}super.onPause();}
 @Override protected void onResume(){super.onResume();if(web!=null){web.onResume();web.evaluateJavascript("window.resumeGame && resumeGame()",null);}}
 @Override public void onBackPressed(){if(web!=null)web.evaluateJavascript("window.backGame && backGame()",null);}
 @Override protected void onDestroy(){if(web!=null){web.destroy();web=null;}super.onDestroy();}
}