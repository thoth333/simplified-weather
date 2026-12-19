package dev.thwth.simplifiedweather;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import dev.thwth.simplifiedweather.widget.WidgetBridgePlugin;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WidgetBridgePlugin.class);
        registerPlugin(AppearancePlugin.class);
        registerPlugin(dev.thwth.simplifiedweather.widget.NotifyPlugin.class);
        super.onCreate(savedInstanceState);
        // Back gesture: the web app pushes a history entry per open sheet (settings, places), so go back
        // in the WebView first and leave the app only from the home screen.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView web = getBridge().getWebView();
                if (web.canGoBack()) {
                    web.goBack();
                } else {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                }
            }
        });
        // no rubber-band stretch when pulling past the top/bottom
        getBridge().getWebView().setOverScrollMode(View.OVER_SCROLL_NEVER);
        // no scrollbars
        getBridge().getWebView().setVerticalScrollBarEnabled(false);
        getBridge().getWebView().setHorizontalScrollBarEnabled(false);
        // Edge-to-edge is forced on newer Android: keep the web content out of the
        // status bar / navigation bar / camera cutout by padding the root view.
        View content = findViewById(android.R.id.content);
        ViewCompat.setOnApplyWindowInsetsListener(content, (v, windowInsets) -> {
            Insets bars = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        if (Build.VERSION.SDK_INT >= 29) {
            getWindow().setStatusBarContrastEnforced(false);
            getWindow().setNavigationBarContrastEnforced(false);
        }
        // the theme the app showed last time, until the web app tells the current one
        applyTheme(getSharedPreferences("appearance", MODE_PRIVATE).getBoolean("dark", false));
    }

    /** Paints the window and the system bars like the web page (white or dark) and picks light / dark bar icons. */
    public void applyTheme(boolean dark) {
        int bg = dark ? 0xFF101114 : Color.WHITE;
        View content = findViewById(android.R.id.content);
        getWindow().getDecorView().setBackgroundColor(bg);
        // edge-to-edge: the bar areas show this view's own background (the padding area), not the status bar color
        content.setBackgroundColor(bg);
        getWindow().setStatusBarColor(bg);
        getWindow().setNavigationBarColor(bg);
        getBridge().getWebView().setBackgroundColor(bg);
        WindowCompat.getInsetsController(getWindow(), content).setAppearanceLightStatusBars(!dark);
        WindowCompat.getInsetsController(getWindow(), content).setAppearanceLightNavigationBars(!dark);
    }
}
