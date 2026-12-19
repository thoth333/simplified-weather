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
        store.saveSettings(call.getString("mode", "fraction"), call.getString("dateMode", "normal"), call.getBoolean("showWeekday", true), "F".equals(call.getString("unit")) ? "F" : "C",
                call.getBoolean("fractionUnit", true),
                call.getString("name", ""), lat, lon);
        com.getcapacitor.JSArray favorites = call.getArray("favorites");
        if (favorites != null) store.saveFavorites(favorites.toString());
        // the position of 現在地 (null while another place is shown: keep the last known one)
        Double hereLat = call.getDouble("hereLatitude"), hereLon = call.getDouble("hereLongitude");
        if (hereLat != null && hereLon != null) store.saveHere(hereLat, hereLon);
        // fetches only places that have no data yet; the periodic update refreshes the rest
        Updater.refreshAsync(getContext(), null, false);
        call.resolve();
    }
}
