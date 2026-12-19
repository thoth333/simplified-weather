package dev.thwth.simplifiedweather;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Tells the native window (system bars, backgrounds) whether the web app is showing its dark theme. */
@CapacitorPlugin(name = "Appearance")
public class AppearancePlugin extends Plugin {
    @PluginMethod
    public void set(PluginCall call) {
        boolean dark = call.getBoolean("dark", false);
        getContext().getSharedPreferences("appearance", android.content.Context.MODE_PRIVATE).edit().putBoolean("dark", dark).apply();
        getActivity().runOnUiThread(() -> {
            if (getActivity() instanceof MainActivity) ((MainActivity) getActivity()).applyTheme(dark);
        });
        call.resolve();
    }
}
