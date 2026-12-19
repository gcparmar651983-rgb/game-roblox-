package com.example

import android.annotation.SuppressLint
import android.graphics.Color
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color as ComposeColor
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.example.ui.theme.MyApplicationTheme

private const val GAME_ASSET_URL = "file:///android_asset/pocket_heist/index.html"
private const val GAME_ASSET_PREFIX = "file:///android_asset/pocket_heist/"

class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()
    WindowCompat.getInsetsController(window, window.decorView).apply {
      isAppearanceLightStatusBars = false
      isAppearanceLightNavigationBars = false
      systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    }
    setContent {
      MyApplicationTheme {
        PocketHeistGameScreen(onExit = { finish() })
      }
    }
  }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun PocketHeistGameScreen(onExit: () -> Unit) {
  var webViewRef by remember { mutableStateOf<WebView?>(null) }
  var pageReady by remember { mutableStateOf(false) }

  val density = LocalDensity.current
  val layoutDirection = LocalLayoutDirection.current
  val lifecycleOwner = LocalLifecycleOwner.current
  val insets = WindowInsets.safeDrawing
  val topInsetDp = with(density) { insets.getTop(density).toDp().value }.coerceAtLeast(10f)
  val bottomInsetDp = with(density) { insets.getBottom(density).toDp().value }.coerceAtLeast(12f)
  val leftInsetDp = with(density) { insets.getLeft(density, layoutDirection).toDp().value }.coerceAtLeast(10f)
  val rightInsetDp = with(density) { insets.getRight(density, layoutDirection).toDp().value }.coerceAtLeast(10f)

  val pushSafeInsets: (WebView?) -> Unit = remember(topInsetDp, bottomInsetDp, leftInsetDp, rightInsetDp) {
    { view ->
      view?.evaluateJavascript(
        """
        (function(){
          var r = document.documentElement.style;
          r.setProperty('--safe-top', '${topInsetDp.toInt()}px');
          r.setProperty('--safe-bottom', '${bottomInsetDp.toInt()}px');
          r.setProperty('--safe-left', '${leftInsetDp.toInt()}px');
          r.setProperty('--safe-right', '${rightInsetDp.toInt()}px');
        })();
        """.trimIndent(),
        null
      )
    }
  }

  DisposableEffect(lifecycleOwner, webViewRef) {
    val observer = LifecycleEventObserver { _, event ->
      val wv = webViewRef ?: return@LifecycleEventObserver
      when (event) {
        Lifecycle.Event.ON_RESUME -> wv.onResume()
        Lifecycle.Event.ON_PAUSE -> wv.onPause()
        else -> Unit
      }
    }
    lifecycleOwner.lifecycle.addObserver(observer)
    onDispose {
      lifecycleOwner.lifecycle.removeObserver(observer)
    }
  }

  // Close in-game dialogs on Android Back before exiting
  BackHandler {
    val wv = webViewRef
    if (wv != null && pageReady) {
      wv.evaluateJavascript(
        "(function(){ return !!(window.PocketHeistApp && window.PocketHeistApp.handleBack()); })()"
      ) { result ->
        if (result != "true") {
          onExit()
        }
      }
    } else {
      onExit()
    }
  }

  DisposableEffect(webViewRef, topInsetDp, bottomInsetDp, leftInsetDp, rightInsetDp, pageReady) {
    if (pageReady) {
      pushSafeInsets(webViewRef)
    }
    onDispose {}
  }

  Box(
    modifier = Modifier
      .fillMaxSize()
      .background(ComposeColor(0xFF1B5E6B))
  ) {
    AndroidView(
      modifier = Modifier
        .fillMaxSize()
        .testTag("pocket_heist_webview"),
      factory = { context ->
        WebView(context).apply {
          layoutParams = ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
          )
          setBackgroundColor(Color.parseColor("#1B5E6B"))
          overScrollMode = View.OVER_SCROLL_NEVER
          isVerticalScrollBarEnabled = false
          isHorizontalScrollBarEnabled = false
          isFocusable = true
          isFocusableInTouchMode = true

          settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = true
            allowContentAccess = false
            @Suppress("DEPRECATION")
            allowFileAccessFromFileURLs = false
            @Suppress("DEPRECATION")
            allowUniversalAccessFromFileURLs = false
            cacheMode = WebSettings.LOAD_DEFAULT
            mediaPlaybackRequiresUserGesture = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
          }

          webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
              view: WebView,
              request: WebResourceRequest
            ): Boolean {
              return !request.url.toString().startsWith(GAME_ASSET_PREFIX)
            }

            override fun onPageFinished(view: WebView, url: String?) {
              super.onPageFinished(view, url)
              pageReady = true
              pushSafeInsets(view)
            }
          }

          loadUrl(GAME_ASSET_URL)
          webViewRef = this
        }
      },
      onRelease = { view ->
        view.stopLoading()
        view.destroy()
        webViewRef = null
      }
    )
  }
}
