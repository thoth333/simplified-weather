package dev.thwth.simplifiedweather.widget;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Parsed forecast (same merge rules as src/data/openMeteo.ts). */
public final class Forecast {
    public static final class Hour {
        public String time;
        public int code;
        /** the model code before the snow correction (needed for the day summary) */
        public int rawCode;
        public double temp;
        public Integer pop;
    }

    public static final class Day {
        public String date;
        public int code;
        public double max, min;
        public Integer pop;
    }

    public String currentTime;
    public int currentCode;
    public double currentTemp;
    public boolean isDay;
    public final List<Hour> hours = new ArrayList<>();
    public final List<Day> days = new ArrayList<>();

    /** @param precipJson nullable; @param observed nullable AMeDAS temperature. */
    public static Forecast parse(String mainJson, String precipJson, Double observed) throws JSONException {
        JSONObject m = new JSONObject(mainJson);
        Map<String, Integer> hourPop = new HashMap<>(), dayPop = new HashMap<>();
        if (precipJson != null && !precipJson.isEmpty()) {
            try {
                JSONObject p = new JSONObject(precipJson);
                collect(p.getJSONObject("hourly"), "precipitation_probability", hourPop);
                collect(p.getJSONObject("daily"), "precipitation_probability_max", dayPop);
            } catch (JSONException ignored) {
                // probabilities stay null
            }
        }
        Forecast f = new Forecast();
        JSONObject cur = m.getJSONObject("current");
        f.currentTime = cur.getString("time");
        f.currentTemp = observed != null ? observed : cur.getDouble("temperature_2m");
        f.currentCode = Weather.codeAtTemperature(cur.getInt("weather_code"), cur.getDouble("temperature_2m"));
        f.isDay = cur.optInt("is_day", 1) == 1;

        JSONObject h = m.getJSONObject("hourly");
        JSONArray ht = h.getJSONArray("time"), hv = h.getJSONArray("temperature_2m"), hc = h.getJSONArray("weather_code");
        for (int i = 0; i < ht.length(); i++) {
            if (hv.isNull(i)) continue;
            Hour x = new Hour();
            x.time = ht.getString(i);
            x.temp = hv.getDouble(i);
            int rawCode = hc.isNull(i) ? 3 : hc.getInt(i);
            x.code = Weather.codeAtTemperature(rawCode, x.temp);
            x.rawCode = rawCode;
            x.pop = hourPop.get(x.time);
            f.hours.add(x);
        }
        JSONObject d = m.getJSONObject("daily");
        JSONArray dt = d.getJSONArray("time"), dmax = d.getJSONArray("temperature_2m_max"),
                dmin = d.getJSONArray("temperature_2m_min"), dc = d.getJSONArray("weather_code");
        for (int i = 0; i < dt.length(); i++) {
            if (dmax.isNull(i) || dmin.isNull(i)) continue;
            Day x = new Day();
            x.date = dt.getString(i);
            x.max = dmax.getDouble(i);
            x.min = dmin.getDouble(i);
            List<Integer> codes = new ArrayList<>();
            List<Double> temps = new ArrayList<>();
            for (Hour hh : f.hours) if (hh.time.startsWith(x.date)) { codes.add(hh.rawCode); temps.add(hh.temp); }
            int[] ca = new int[codes.size()];
            double[] ta = new double[codes.size()];
            for (int k = 0; k < ca.length; k++) { ca[k] = codes.get(k); ta[k] = temps.get(k); }
            x.code = Weather.dailyCodeFromHours(dc.isNull(i) ? 3 : dc.getInt(i), ca, ta);
            x.pop = dayPop.get(x.date);
            f.days.add(x);
        }
        return f;
    }

    private static void collect(JSONObject block, String key, Map<String, Integer> out) throws JSONException {
        JSONArray t = block.getJSONArray("time"), v = block.getJSONArray(key);
        for (int i = 0; i < t.length(); i++) if (!v.isNull(i)) out.put(t.getString(i), v.getInt(i));
    }

    /** Converts every temperature in place to the display unit (no-op for "C"). */
    public Forecast convert(String unit) {
        if (!"F".equals(unit)) return this;
        currentTemp = Simplify.toUnit(currentTemp, unit);
        for (Hour x : hours) x.temp = Simplify.toUnit(x.temp, unit);
        for (Day x : days) {
            x.max = Simplify.toUnit(x.max, unit);
            x.min = Simplify.toUnit(x.min, unit);
        }
        return this;
    }

    /** The next `count` hours starting from the current hour (src/core/hours.ts). */
    public List<Hour> upcoming(int count) {
        String from = currentTime.substring(0, 13) + ":00";
        List<Hour> out = new ArrayList<>();
        for (int i = 0; i < hours.size() && out.size() < count; i++) {
            if (hours.get(i).time.compareTo(from) >= 0) out.add(hours.get(i));
        }
        return out;
    }
}
