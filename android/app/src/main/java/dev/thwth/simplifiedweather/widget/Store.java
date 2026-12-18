package dev.thwth.simplifiedweather.widget;

import android.content.Context;
import android.content.SharedPreferences;

/** Settings pushed from the web app plus the last fetched data. */
final class Store {
    private final SharedPreferences p;

    Store(Context ctx) {
        p = ctx.getApplicationContext().getSharedPreferences("widget", Context.MODE_PRIVATE);
    }

    void saveSettings(String mode, boolean fractionUnit, String name, double lat, double lon) {
        p.edit().putString("mode", mode).putBoolean("unit", fractionUnit).putString("name", name)
                .putString("lat", String.valueOf(lat)).putString("lon", String.valueOf(lon)).apply();
    }

    String mode() { return p.getString("mode", "fraction"); }
    boolean unit() { return p.getBoolean("unit", true); }
    String name() { return p.getString("name", "東京"); }
    double lat() { return Double.parseDouble(p.getString("lat", "35.6895")); }
    double lon() { return Double.parseDouble(p.getString("lon", "139.6917")); }

    void saveData(String main, String precip, Double obs, double lat, double lon) {
        p.edit().putString("main", main).putString("precip", precip).putString("obs", obs == null ? "" : String.valueOf(obs))
                .putString("dataLat", String.valueOf(lat)).putString("dataLon", String.valueOf(lon)).apply();
    }

    String main() { return p.getString("main", null); }
    String precip() { return p.getString("precip", null); }
    Double obs() { String s = p.getString("obs", ""); return s.isEmpty() ? null : Double.valueOf(s); }
    /** true when the cached data belongs to the current place */
    boolean dataMatchesPlace() {
        return String.valueOf(lat()).equals(p.getString("dataLat", "")) && String.valueOf(lon()).equals(p.getString("dataLon", ""));
    }

    String stations() { return p.getString("stations", null); }
    long stationsAt() { return p.getLong("stationsAt", 0); }
    void saveStations(String json) { p.edit().putString("stations", json).putLong("stationsAt", System.currentTimeMillis()).apply(); }
}
