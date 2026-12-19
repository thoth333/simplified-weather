package dev.thwth.simplifiedweather.widget;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.os.Build;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;

/** Draws the six widget designs (mirrors src/widgets/Gallery.tsx). Canvas units are dp. */
final class Renderer {
    private static final String[] WEEK = {"日", "月", "火", "水", "木", "金", "土"};
    private static final float PAD = 12;
    private static final float DAY_ROW = 30;

    private final Canvas c;
    private final float w, h;
    private final Forecast f;
    /** How one widget is drawn: its own mode/theme/opacity plus the app-wide unit settings. */
    static final class Options {
        String mode = "fraction";
        /** how month/day is written (set separately from the temperatures) */
        String dateMode = "normal";
        boolean weekday = true;
        /** "C" or "F" */
        String tempUnit = "C";
        /** keep the unit on reduced pairs */
        boolean fractionUnit = true;
        boolean dark = false;
        /** background opacity, 0-100 */
        int opacity = 100;
    }

    private final String place, mode, dateMode;
    private final boolean weekday;
    private final boolean unit;
    private final String sym;
    private final int maxC, minC, sepC, textC, subC, accentC;
    private final Typeface bold = Typeface.DEFAULT_BOLD;
    private final Typeface unitFace;

    private Renderer(Canvas c, float w, float h, Forecast f, String place, Options o) {
        this.c = c;
        this.w = w;
        this.h = h;
        this.f = f;
        this.place = place;
        this.mode = o.mode;
        this.dateMode = o.dateMode;
        this.weekday = o.weekday;
        this.unit = o.fractionUnit;
        this.sym = Simplify.unitSymbol(o.tempUnit);
        // same palette as the app's light / dark tokens (src/app/tokens.css)
        this.maxC = o.dark ? 0xFFFF6B7A : 0xFFF43F51;
        this.minC = o.dark ? 0xFF7FA8E6 : 0xFF578CDA;
        this.sepC = o.dark ? 0xFF666666 : 0xFFAAAAAA;
        this.textC = o.dark ? 0xFFECECEC : 0xFF222222;
        this.subC = o.dark ? 0xFF9A9FA8 : 0xFF777777;
        this.accentC = o.dark ? 0xFF6AA5F0 : 0xFF0061CA;
        this.unitFace = Build.VERSION.SDK_INT >= 28 ? Typeface.create(Typeface.DEFAULT, 500, false) : Typeface.DEFAULT;
    }

    static Bitmap render(String kind, float wDp, float hDp, float density, Forecast f, String place, Options o) {
        Bitmap bmp = Bitmap.createBitmap(Math.max(1, Math.round(wDp * density)), Math.max(1, Math.round(hDp * density)), Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);
        c.scale(density, density);
        Paint bg = new Paint(Paint.ANTI_ALIAS_FLAG);
        bg.setColor(((Math.round(Math.max(0, Math.min(100, o.opacity)) * 2.55f)) << 24) | (o.dark ? 0x1B1D22 : 0xFFFFFF));
        c.drawRoundRect(0, 0, wDp, hDp, 20, 20, bg);
        Renderer r = new Renderer(c, wDp, hDp, f, place, o);
        switch (kind) {
            case "s1": r.s1(); break;
            case "s2": r.s2(); break;
            case "w2": r.w2(); break;
            case "l1": r.l1(); break;
            default: r.l2(); break;
        }
        return bmp;
    }

    /** What a notification image shows (see NotificationImage). */
    static final class Note {
        String dayLabel, dateText, place, iconKind, label, popText;
        double max, min;
    }

    /** The notification's expanded image: the same big colored pair as the app, with the weather beside it. */
    static Bitmap renderNote(float wDp, float hDp, float density, Note n, Options o) {
        Bitmap bmp = Bitmap.createBitmap(Math.round(wDp * density), Math.round(hDp * density), Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);
        c.scale(density, density);
        Renderer r = new Renderer(c, wDp, hDp, null, n.place, o);
        r.note(n);
        return bmp;
    }

    private void note(Note n) {
        text(n.dayLabel + " " + n.dateText + "  " + n.place, 2, 12, 12, subC, false, Paint.Align.LEFT, w - 4);
        pair(n.max, n.min, 2, 74, 46, Paint.Align.LEFT, w * 0.62f);
        IconPainter.draw(c, n.iconKind, false, w - 2 - 44, 14, 44);
        text(n.label, w - 2, 76, 14, textC, true, Paint.Align.RIGHT, w * 0.34f);
        text(n.popText, w - 2, 94, 12, accentC, false, Paint.Align.RIGHT);
    }

    // ---------- designs ----------

    private void s1() {
        text(place, w / 2, PAD + 11, 12, subC, false, Paint.Align.CENTER);
        pair(f.days.get(0).max, f.days.get(0).min, w / 2, h / 2 + 15, 40, Paint.Align.CENTER, w - PAD * 2);
        text(now() + sym, w / 2, h - PAD - 2, 12, subC, false, Paint.Align.CENTER);
    }

    private void s2() {
        Forecast.Day t = f.days.get(0);
        text(place, PAD, PAD + 11, 12, subC, false, Paint.Align.LEFT);
        IconPainter.draw(c, Weather.icon(f.currentCode), !f.isDay, w - PAD - 26, PAD - 2, 26);
        pair(t.max, t.min, w / 2, h / 2 + 17, 38, Paint.Align.CENTER, w - PAD * 2);
        text(now() + sym + "・" + pop(curPop()), w / 2, h - PAD - 2, 11, subC, false, Paint.Align.CENTER);
    }

    private void w2() {
        boolean compact = h < 150;
        float hoursH = compact ? 46 : 54;
        float hoursTop = h - PAD - hoursH;
        float size = Math.max(22, Math.min(38, (hoursTop - (PAD + 11 + 10) - 8) / 0.74f));
        header(size, 30);
        hours(6, hoursTop, compact);
    }

    private void l1() {
        Forecast.Day t = f.days.get(0);
        text(place + " " + longDay(t.date), w / 2, PAD + 11, 12, subC, false, Paint.Align.CENTER);
        pair(t.max, t.min, w / 2, PAD + 11 + 10 + 31, 42, Paint.Align.CENTER, w - PAD * 2);
        float rowY = PAD + 11 + 10 + 31 + 8;
        String label = Weather.label(f.currentCode);
        Paint m = paint(14, textC, true);
        float lw = m.measureText(label), pw = paint(12, accentC, false).measureText(pop(curPop()));
        float total = 28 + 6 + lw + 8 + pw, x = (w - total) / 2;
        IconPainter.draw(c, Weather.icon(f.currentCode), !f.isDay, x, rowY, 28);
        text(label, x + 34, rowY + 19, 14, textC, true, Paint.Align.LEFT);
        text(pop(curPop()), x + 34 + lw + 8, rowY + 19, 12, accentC, false, Paint.Align.LEFT);
        text(now() + sym, w / 2, rowY + 28 + 15, 12, subC, false, Paint.Align.CENTER);
        float hoursTop = rowY + 28 + 22;
        hours(6, hoursTop, true);
        float daysTop = hoursTop + 46 + 4;
        int n = (int) Math.max(0, Math.min(6, Math.min(f.days.size() - 1, Math.floor((h - PAD - daysTop) / DAY_ROW))));
        days(1, n, daysTop, n * DAY_ROW);
    }

    private void l2() {
        header(40, 30);
        float top = PAD + 82, avail = h - PAD - top;
        int n = (int) Math.max(1, Math.min(6, Math.min(f.days.size() - 1, Math.floor(avail / DAY_ROW))));
        days(1, n, top, n * DAY_ROW);
    }

    // ---------- parts ----------

    /** place/date + pair on the left, icon and current temperature on the right. */
    private void header(float pairSize, float unusedGap) {
        Forecast.Day t = f.days.get(0);
        text(place + " " + longDay(t.date), PAD, PAD + 11, 12, subC, false, Paint.Align.LEFT, w - PAD * 2 - 80);
        pair(t.max, t.min, PAD, PAD + 11 + 10 + pairSize * 0.74f, pairSize, Paint.Align.LEFT, w - PAD * 2 - 80);
        IconPainter.draw(c, Weather.icon(f.currentCode), !f.isDay, w - PAD - 34, PAD, 34);
        text(now() + sym, w - PAD, PAD + 34 + 16, 12, subC, false, Paint.Align.RIGHT);
    }

    /** hour columns: label, icon, temperature. top = y of the label's top. */
    private void hours(int n, float top, boolean compact) {
        List<Forecast.Hour> hs = f.upcoming(n);
        float colW = (w - PAD * 2) / n;
        for (int i = 0; i < hs.size(); i++) {
            Forecast.Hour hr = hs.get(i);
            float cx = PAD + colW * (i + 0.5f);
            int hour = Integer.parseInt(hr.time.substring(11, 13));
            text(String.valueOf(hour), cx, top + 10, 12, subC, false, Paint.Align.CENTER);
            float is = compact ? 18 : 20;
            IconPainter.draw(c, Weather.icon(hr.code), hour >= 18 || hour < 6, cx - is / 2, top + (compact ? 14 : 16), is);
            double temp = i == 0 ? f.currentTemp : hr.temp;
            text(String.valueOf(Simplify.roundTemp(temp)), cx, top + (compact ? 43 : 50), 13, textC, false, Paint.Align.CENTER);
        }
    }

    private void days(int from, int n, float top, float height) {
        float row = n == 0 ? 0 : height / n;
        for (int i = 0; i < n && from + i < f.days.size(); i++) {
            Forecast.Day d = f.days.get(from + i);
            float cy = top + row * (i + 0.5f);
            text(shortDay(d.date), PAD, cy + 5, 13, textC, false, Paint.Align.LEFT);
            IconPainter.draw(c, Weather.icon(d.code), false, PAD + 68, cy - 11, 22);
            pair(d.max, d.min, w / 2 + 22, cy + 6, 17, Paint.Align.CENTER, w * 0.36f);
            text(pop(d.pop), w - PAD, cy + 5, 13, accentC, false, Paint.Align.RIGHT);
        }
    }

    // ---------- text helpers ----------

    private String now() {
        return String.format(java.util.Locale.US, "%.1f", f.currentTemp);
    }

    private static String pop(Integer p) {
        return p == null ? "--" : p + "%";
    }

    private Paint paint(float size, int color, boolean isBold) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setTextSize(size);
        p.setColor(color);
        p.setTypeface(isBold ? bold : Typeface.DEFAULT);
        return p;
    }

    private void text(String s, float x, float y, float size, int color, boolean isBold, Paint.Align align) {
        text(s, x, y, size, color, isBold, align, Float.MAX_VALUE);
    }

    private void text(String s, float x, float y, float size, int color, boolean isBold, Paint.Align align, float maxW) {
        Paint p = paint(size, color, isBold);
        float tw = p.measureText(s);
        if (tw > maxW) p.setTextSize(size * maxW / tw);
        p.setTextAlign(align);
        c.drawText(s, x, y, p);
    }

    private static final class Seg {
        final String s;
        final int color;
        final float scale;
        final boolean isUnit;

        Seg(String s, int color, float scale, boolean isUnit) {
            this.s = s;
            this.color = color;
            this.scale = scale;
            this.isUnit = isUnit;
        }
    }

    /** The max/min pair: colored numbers, small ℃ units; shrinks to fit maxW. */
    private void pair(double max, double min, float x, float baseline, float size, Paint.Align align, float maxW) {
        List<Seg> segs = new ArrayList<>();
        if ("decimal".equals(mode)) {
            segs.add(new Seg(Simplify.toDecimal(max, min), textC, 1, false));
        } else {
            Simplify.Reduced r = Simplify.reduce(max, min);
            boolean normal = "normal".equals(mode);
            int a = normal ? r.max : r.num, b = normal ? r.min : r.den;
            boolean showUnit = normal || unit;
            segs.add(new Seg(String.valueOf(a), maxC, 1, false));
            if (showUnit) segs.add(new Seg(sym, maxC, 0.5f, true));
            segs.add(new Seg(" / ", sepC, 1, false));
            segs.add(new Seg(String.valueOf(b), minC, 1, false));
            if (showUnit) segs.add(new Seg(sym, minC, 0.5f, true));
        }
        float total = 0;
        for (Seg s : segs) total += segPaint(s, size).measureText(s.s);
        float k = total > maxW ? maxW / total : 1;
        total *= k;
        float cx = align == Paint.Align.CENTER ? x - total / 2 : align == Paint.Align.RIGHT ? x - total : x;
        for (Seg s : segs) {
            Paint p = segPaint(s, size * k);
            p.setTextAlign(Paint.Align.LEFT);
            c.drawText(s.s, cx, baseline, p);
            cx += p.measureText(s.s);
        }
    }

    private Paint segPaint(Seg s, float size) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setTextSize(size * s.scale);
        p.setColor(s.color);
        p.setTypeface(s.isUnit ? unitFace : s.s.trim().equals("/") ? Typeface.DEFAULT : bold);
        return p;
    }

    // ---------- dates ----------

    private static Calendar cal(String date) {
        String[] p = date.split("-");
        Calendar c = Calendar.getInstance();
        c.clear();
        c.set(Integer.parseInt(p[0]), Integer.parseInt(p[1]) - 1, Integer.parseInt(p[2]));
        return c;
    }

    private String shortDay(String date) {
        Calendar c = cal(date);
        return Simplify.formatDate(c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH), dateMode)
                + (weekday ? "(" + WEEK[c.get(Calendar.DAY_OF_WEEK) - 1] + ")" : "");
    }

    /** precipitation probability of the current hour (the weather shown is the current one too) */
    private Integer curPop() {
        List<Forecast.Hour> now = f.upcoming(1);
        return now.isEmpty() ? null : now.get(0).pop;
    }

    /** 12月20日(日); in fraction / decimal mode the pair form, like the app */
    private String longDay(String date) {
        if (!"normal".equals(dateMode)) return shortDay(date);
        Calendar c = cal(date);
        return (c.get(Calendar.MONTH) + 1) + "月" + c.get(Calendar.DAY_OF_MONTH) + "日" + (weekday ? "(" + WEEK[c.get(Calendar.DAY_OF_WEEK) - 1] + ")" : "");
    }
}
