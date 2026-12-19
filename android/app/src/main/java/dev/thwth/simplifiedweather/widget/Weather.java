package dev.thwth.simplifiedweather.widget;

/** Port of src/data/weatherCode.ts. */
public final class Weather {
    private Weather() {}

    public static String label(int code) {
        switch (code) {
            case 0: return "快晴";
            case 1: return "晴れ";
            case 2: return "晴れ時々曇り";
            case 3: return "曇り";
            case 45: return "霧";
            case 48: return "霧氷";
            case 51: return "弱い霧雨";
            case 53: return "霧雨";
            case 55: return "強い霧雨";
            case 56: return "弱い着氷性の霧雨";
            case 57: return "強い着氷性の霧雨";
            case 61: return "弱い雨";
            case 63: return "雨";
            case 65: return "強い雨";
            case 66: return "弱い着氷性の雨";
            case 67: return "強い着氷性の雨";
            case 68: return "みぞれ";
            case 71: return "弱い雪";
            case 73: return "雪";
            case 75: return "強い雪";
            case 77: return "霧雪";
            case 80: return "弱いにわか雨";
            case 81: return "にわか雨";
            case 82: return "激しいにわか雨";
            case 85: return "にわか雪";
            case 86: return "激しいにわか雪";
            case 95: return "雷雨";
            case 96: return "ひょうを伴う雷雨";
            case 99: return "激しいひょうを伴う雷雨";
            default: return "不明";
        }
    }

    /** clear | partly-cloudy | cloudy | fog | drizzle | rain | snow | thunder */
    public static String icon(int code) {
        switch (code) {
            case 0: case 1: return "clear";
            case 2: return "partly-cloudy";
            case 45: case 48: return "fog";
            case 51: case 53: case 55: case 56: case 57: return "drizzle";
            case 61: case 63: case 65: case 66: case 67: case 80: case 81: case 82: return "rain";
            case 68: case 71: case 73: case 75: case 77: case 85: case 86: return "snow";
            case 95: case 96: case 99: return "thunder";
            default: return "cloudy";
        }
    }

    // Snow correction, see src/data/weatherCode.ts (same thresholds and rules).
    static final double SNOW_MAX = 1.0, SLEET_MAX = 2.0;

    private static boolean wet(int c) {
        return c == 51 || c == 53 || c == 55 || c == 56 || c == 57 || c == 61 || c == 63 || c == 65 || c == 66 || c == 67
                || c == 80 || c == 81 || c == 82;
    }

    public static int codeAtTemperature(int code, double temp) {
        if (!wet(code)) return code;
        boolean heavy = code == 55 || code == 57 || code == 65 || code == 67 || code == 82;
        if (temp <= SNOW_MAX) return heavy ? 75 : 73;
        if (temp <= SLEET_MAX) return 68;
        return code;
    }

    /** codes/temps of the hours of one day */
    public static int dailyCodeFromHours(int code, int[] hourCodes, double[] hourTemps) {
        if (!wet(code)) return code;
        int wetN = 0, snow = 0, sleet = 0;
        for (int i = 0; i < hourCodes.length; i++) {
            if (!wet(hourCodes[i])) continue;
            wetN++;
            int c = codeAtTemperature(hourCodes[i], hourTemps[i]);
            if (c == 73 || c == 75) snow++;
            else if (c == 68) sleet++;
        }
        if (wetN == 0 || (snow + sleet) * 2 < wetN) return code;
        return snow * 2 >= snow + sleet ? 73 : 68;
    }
}
