package dev.thwth.simplifiedweather.widget;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONObject;

import java.util.Locale;
import java.util.Set;

/** Settings pushed from the web app, per-widget settings, and the cached forecast of each place. */
final class Store {
    private final SharedPreferences p;

    Store(Context ctx) {
        p = ctx.getApplicationContext().getSharedPreferences("widget", Context.MODE_PRIVATE);
    }

    // ---------- app-wide settings (from the web app) ----------

    void saveSettings(String mode, String dateMode, boolean weekday, String tempUnit, boolean fractionUnit, String name, double lat, double lon) {
        p.edit().putString("mode", mode).putString("dateMode", dateMode).putBoolean("weekday", weekday).putString("tempUnit", tempUnit).putBoolean("unit", fractionUnit)
                .putString("name", name)
                .putString("lat", String.valueOf(lat)).putString("lon", String.valueOf(lon)).apply();
    }

    String mode() { return p.getString("mode", "fraction"); }
    /** how month/day is written: fraction | decimal | normal */
    String dateMode() { return p.getString("dateMode", "normal"); }
    /** write the weekday after dates */
    boolean weekday() { return p.getBoolean("weekday", true); }
    /** "C" or "F" */
    String tempUnit() { return p.getString("tempUnit", "C"); }
    /** keep the unit on reduced pairs */
    boolean unit() { return p.getBoolean("unit", true); }
    String name() { return p.getString("name", "東京"); }
    double lat() { return Double.parseDouble(p.getString("lat", "35.6895")); }
    double lon() { return Double.parseDouble(p.getString("lon", "139.6917")); }

    // ---------- daily notification ----------

    void saveNotify(boolean enabled, int hour, int minute, String mode, String dateMode, boolean weekday) {
        p.edit().putBoolean("notifyOn", enabled).putInt("notifyHour", hour).putInt("notifyMinute", minute)
                .putString("notifyMode", mode).putString("notifyDateMode", dateMode).putBoolean("notifyWeekday", weekday).apply();
    }

    boolean notifyEnabled() { return p.getBoolean("notifyOn", false); }
    int notifyHour() { return p.getInt("notifyHour", 7); }
    int notifyMinute() { return p.getInt("notifyMinute", 0); }
    String notifyMode() { return p.getString("notifyMode", "fraction"); }
    boolean notifyWeekday() { return p.getBoolean("notifyWeekday", true); }
    String notifyDateMode() { return p.getString("notifyDateMode", "normal"); }

    /** JSON array of {name, latitude, longitude}: the app's history, offered as places in the widget settings */
    void saveFavorites(String json) { p.edit().putString("favorites", json).apply(); }
    String favorites() { return p.getString("favorites", "[]"); }

    /** last known device position (set by the app while 現在地 is shown); null values clear it */
    void saveHere(Double lat, Double lon) {
        SharedPreferences.Editor e = p.edit();
        if (lat == null || lon == null) e.remove("hereLat").remove("hereLon");
        else e.putString("hereLat", String.valueOf(lat)).putString("hereLon", String.valueOf(lon));
        e.apply();
    }

    boolean hasHere() { return p.contains("hereLat"); }

    // ---------- per widget ----------

    static final class Place {
        final String name;
        final double lat, lon;

        Place(String name, double lat, double lon) {
            this.name = name;
            this.lat = lat;
            this.lon = lon;
        }

        /** cache key; rounded so the same place always maps to the same entry */
        String key() { return String.format(Locale.US, "%.3f,%.3f", lat, lon); }
    }

    static final class Widget {
        /** "app" (follow the app) | fraction | decimal | normal */
        String mode = "app";
        /** "app" (follow the app) | fraction | decimal | normal: how month/day is written */
        String dateMode = "app";
        /** "light" | "dark" */
        String theme = "light";
        /** background opacity, 0-100 */
        int opacity = 100;
        /** "app" (follow the app) | "here" (last known position) | "fixed" */
        String placeKind = "app";
        String placeName = "";
        double lat, lon;
    }

    void saveWidget(int id, Widget w) {
        try {
            JSONObject o = new JSONObject().put("mode", w.mode).put("dateMode", w.dateMode).put("theme", w.theme).put("opacity", w.opacity)
                    .put("placeKind", w.placeKind).put("placeName", w.placeName).put("lat", w.lat).put("lon", w.lon);
            p.edit().putString("w" + id, o.toString()).apply();
        } catch (Exception ignored) {
            // cannot happen: plain values
        }
    }

    Widget widget(int id) {
        Widget w = new Widget();
        String raw = p.getString("w" + id, null);
        if (raw == null) return w;
        try {
            JSONObject o = new JSONObject(raw);
            w.mode = o.optString("mode", "app");
            w.dateMode = o.optString("dateMode", "app");
            w.theme = o.optString("theme", "light");
            w.opacity = o.optInt("opacity", 100);
            w.placeKind = o.optString("placeKind", "app");
            w.placeName = o.optString("placeName", "");
            w.lat = o.optDouble("lat", 0);
            w.lon = o.optDouble("lon", 0);
        } catch (Exception ignored) {
            // defaults
        }
        return w;
    }

    void removeWidget(int id) { p.edit().remove("w" + id).apply(); }

    /** The place a widget shows. "here" falls back to the app's place until a position is known. */
    Place resolve(Widget w) {
        if ("fixed".equals(w.placeKind)) return new Place(w.placeName, w.lat, w.lon);
        if ("here".equals(w.placeKind) && hasHere()) {
            return new Place("現在地", Double.parseDouble(p.getString("hereLat", "0")), Double.parseDouble(p.getString("hereLon", "0")));
        }
        return new Place(name(), lat(), lon());
    }

    // ---------- cached data per place ----------

    void saveData(String key, String main, String precip, Double obs) {
        try {
            JSONObject o = new JSONObject().put("main", main).put("precip", precip == null ? "" : precip)
                    .put("obs", obs == null ? JSONObject.NULL : obs);
            p.edit().putString("d" + key, o.toString()).apply();
        } catch (Exception ignored) {
            // cannot happen
        }
    }

    static final class Data {
        String main, precip;
        Double obs;
    }

    Data data(String key) {
        String raw = p.getString("d" + key, null);
        if (raw == null) return null;
        try {
            JSONObject o = new JSONObject(raw);
            Data d = new Data();
            d.main = o.getString("main");
            d.precip = o.optString("precip", "");
            d.obs = o.isNull("obs") ? null : o.getDouble("obs");
            return d;
        } catch (Exception e) {
            return null;
        }
    }

    /** Drops cached forecasts of places no widget shows any more. */
    void keepOnly(Set<String> keys) {
        SharedPreferences.Editor e = p.edit();
        for (String k : p.getAll().keySet()) {
            if (k.startsWith("d") && !keys.contains(k.substring(1))) e.remove(k);
        }
        e.apply();
    }

    // ---------- AMeDAS station table ----------

    String stations() { return p.getString("stations", null); }
    long stationsAt() { return p.getLong("stationsAt", 0); }
    void saveStations(String json) { p.edit().putString("stations", json).putLong("stationsAt", System.currentTimeMillis()).apply(); }
}
