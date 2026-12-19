package dev.thwth.simplifiedweather.widget;

import java.util.Calendar;
import java.util.Locale;

/** The daily notification's text and image data from a forecast. Port of the old src/core/notification.ts. */
public final class NotificationText {
    private NotificationText() {}

    /** a notification sent at or after this hour (local time) is about tomorrow */
    public static final int TOMORROW_FROM_HOUR = 16;
    private static final String[] WEEK = {"日", "月", "火", "水", "木", "金", "土"};

    public static final class Result {
        public String title, body, big;
        public NotificationImage.Data image;
    }

    public static int dayIndex(int hour) { return hour >= TOMORROW_FROM_HOUR ? 1 : 0; }

    /** "3℃ / 2℃" (fraction without units when fractionUnit is off), "9℃ / 6℃", "1.5" */
    public static String pairText(double max, double min, String mode, String unit, boolean fractionUnit) {
        if ("decimal".equals(mode)) return Simplify.toDecimal(max, min);
        Simplify.Reduced r = Simplify.reduce(max, min);
        String u = Simplify.unitSymbol(unit);
        if ("normal".equals(mode)) return r.max + u + " / " + r.min + u;
        return fractionUnit ? r.num + u + " / " + r.den + u : r.num + " / " + r.den;
    }

    /** "12月20日(日)"; "3/5(日)" (fraction) or "0.60(日)" (decimal); the weekday is optional */
    public static String dateText(String date, String dateMode, boolean weekday) {
        String[] p = date.split("-");
        int y = Integer.parseInt(p[0]), m = Integer.parseInt(p[1]), d = Integer.parseInt(p[2]);
        Calendar c = Calendar.getInstance();
        c.clear();
        c.set(y, m - 1, d);
        String wd = weekday ? "(" + WEEK[c.get(Calendar.DAY_OF_WEEK) - 1] + ")" : "";
        if (!"normal".equals(dateMode)) return Simplify.formatDate(m, d, dateMode) + wd;
        return m + "月" + d + "日" + wd;
    }

    static String pop(Integer p) { return p == null ? "--" : p + "%"; }

    /** @param f already converted to the display unit */
    public static Result build(Forecast f, String place, String mode, String dateMode, boolean weekday, String unit, boolean fractionUnit, int hour) {
        int index = Math.min(dayIndex(hour), f.days.size() - 1);
        Forecast.Day day = f.days.get(index);
        String dayLabel = dayIndex(hour) == 1 && index == 1 ? "明日" : "今日";
        String label = Weather.label(day.code);
        String sym = Simplify.unitSymbol(unit);
        Simplify.Reduced rounded = Simplify.reduce(day.max, day.min);
        String date = dateText(day.date, dateMode, weekday);
        Result r = new Result();
        r.title = dayLabel + " " + pairText(day.max, day.min, mode, unit, fractionUnit);
        r.body = place + "・" + label + "・降水 " + pop(day.pop);
        r.big = place + " " + date + "\n" + label + "・降水 " + pop(day.pop)
                + String.format(Locale.US, "\n最高 %d%s / 最低 %d%s", rounded.max, sym, rounded.min, sym);
        NotificationImage.Data d = new NotificationImage.Data();
        d.dayLabel = dayLabel;
        d.dateText = date;
        d.place = place;
        d.iconKind = Weather.icon(day.code);
        d.label = label;
        d.popText = "降水 " + pop(day.pop);
        d.mode = mode;
        d.tempUnit = unit;
        d.max = day.max;
        d.min = day.min;
        d.fractionUnit = fractionUnit;
        r.image = d;
        return r;
    }
}
