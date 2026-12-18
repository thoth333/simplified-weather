package dev.thwth.simplifiedweather.widget;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Lets the web UI hand its settings and current place to the native widgets. */
@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridgePlugin extends Plugin {
    @PluginMethod
    public void sync(PluginCall call) {
        Double lat = call.getDouble("latitude"), lon = call.getDouble("longitude");
        if (lat == null || lon == null) {
            call.reject("latitude/longitude required");
            return;
        }
        Store store = new Store(getContext());
        boolean placeChanged = lat != store.lat() || lon != store.lon();
        store.saveSettings(call.getString("mode", "fraction"), call.getBoolean("fractionUnit", true),
                call.getString("name", ""), lat, lon);
        Updater.refreshAsync(getContext(), null, placeChanged || !store.dataMatchesPlace());
        call.resolve();
    }
}
