package dev.thwth.simplifiedweather.widget;

import android.content.Context;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/** Network access: Open-Meteo forecast and AMeDAS observation (same sources as the app). */
final class Api {
    private Api() {}

    private static final String FORECAST = "https://api.open-meteo.com/v1/forecast?timezone=Asia%2FTokyo&forecast_days=7";
    private static final String AMEDAS = "https://www.jma.go.jp/bosai/amedas";
    private static final double MAX_KM = 30;
    private static final long TABLE_TTL = 30L * 24 * 3600 * 1000;

    static String get(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(15000);
        try {
            if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
            InputStream in = c.getInputStream();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            return out.toString(StandardCharsets.UTF_8.name());
        } finally {
            c.disconnect();
        }
    }

    static String mainUrl(double lat, double lon) {
        return FORECAST + "&latitude=" + lat + "&longitude=" + lon + "&models=jma_seamless"
                + "&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code"
                + "&daily=weather_code,temperature_2m_max,temperature_2m_min";
    }

    static String precipUrl(double lat, double lon) {
        return FORECAST + "&latitude=" + lat + "&longitude=" + lon
                + "&hourly=precipitation_probability&daily=precipitation_probability_max";
    }

    /** Observed temperature at the nearest AMeDAS station within 30 km, or null. */
    static Double observe(Context ctx, double lat, double lon) throws Exception {
        JSONArray stations = stations(ctx);
        String latest = get(AMEDAS + "/data/latest_time.txt").trim();
        // "2026-12-18T00:30:00+09:00" -> "20261218003000"
        String stamp = latest.substring(0, 4) + latest.substring(5, 7) + latest.substring(8, 10)
                + latest.substring(11, 13) + latest.substring(14, 16) + "00";
        JSONObject map = new JSONObject(get(AMEDAS + "/data/map/" + stamp + ".json"));
        double bestKm = Double.MAX_VALUE;
        Double best = null;
        for (int i = 0; i < stations.length(); i++) {
            JSONArray s = stations.getJSONArray(i); // [id, lat, lon]
            double km = distanceKm(lat, lon, s.getDouble(1), s.getDouble(2));
            if (km > MAX_KM || km >= bestKm) continue;
            JSONObject o = map.optJSONObject(s.getString(0));
            JSONArray t = o == null ? null : o.optJSONArray("temp");
            if (t == null || t.isNull(0) || t.optInt(1, 1) != 0) continue;
            best = t.getDouble(0);
            bestKm = km;
        }
        return best;
    }

    private static JSONArray stations(Context ctx) throws Exception {
        Store store = new Store(ctx);
        String cached = store.stations();
        if (cached != null && System.currentTimeMillis() - store.stationsAt() < TABLE_TTL) {
            return new JSONArray(cached);
        }
        JSONObject table = new JSONObject(get(AMEDAS + "/const/amedastable.json"));
        JSONArray out = new JSONArray();
        java.util.Iterator<String> keys = table.keys();
        while (keys.hasNext()) {
            String id = keys.next();
            JSONObject s = table.getJSONObject(id);
            if (!s.optString("elems", "0").startsWith("1")) continue;
            JSONArray la = s.getJSONArray("lat"), lo = s.getJSONArray("lon");
            out.put(new JSONArray().put(id).put(la.getDouble(0) + la.getDouble(1) / 60).put(lo.getDouble(0) + lo.getDouble(1) / 60));
        }
        store.saveStations(out.toString());
        return out;
    }

    static double distanceKm(double aLat, double aLon, double bLat, double bLon) {
        double r = Math.PI / 180;
        double h = Math.pow(Math.sin((bLat - aLat) * r / 2), 2)
                + Math.cos(aLat * r) * Math.cos(bLat * r) * Math.pow(Math.sin((bLon - aLon) * r / 2), 2);
        return 2 * 6371 * Math.asin(Math.sqrt(h));
    }
}
