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
    static final int MAXC = 0xFFF43F51, MINC = 0xFF578CDA, SEP = 0xFFAAAAAA, TEXT = 0xFF222222, SUB = 0xFF777777, ACCENT = 0xFF0061CA;
    private static final String[] WEEK = {"日", "月", "火", "水", "木", "金", "土"};
    private static final float PAD = 12;

    private final Canvas c;
    private final float w, h;
    private final Forecast f;
    private final String place, mode;
    private final boolean unit;
    private final Typeface bold = Typeface.DEFAULT_BOLD;
    private final Typeface unitFace;

    private Renderer(Canvas c, float w, float h, Forecast f, String place, String mode, boolean unit) {
        this.c = c;
        this.w = w;
        this.h = h;
        this.f = f;
        this.place = place;
        this.mode = mode;
        this.unit = unit;
        this.unitFace = Build.VERSION.SDK_INT >= 28 ? Typeface.create(Typeface.DEFAULT, 500, false) : Typeface.DEFAULT;
    }

    static Bitmap render(String kind, float wDp, float hDp, float density, Forecast f, String place, String mode, boolean unit) {
        Bitmap bmp = Bitmap.createBitmap(Math.max(1, Math.round(wDp * density)), Math.max(1, Math.round(hDp * density)), Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);
        c.scale(density, density);
        Paint bg = new Paint(Paint.ANTI_ALIAS_FLAG);
        bg.setColor(0xFFFFFFFF);
        c.drawRoundRect(0, 0, wDp, hDp, 20, 20, bg);
        Renderer r = new Renderer(c, wDp, hDp, f, place, mode, unit);
        switch (kind) {
            case "s1": r.s1(); break;
            case "s2": r.s2(); break;
            case "w1": r.w1(); break;
            case "w2": r.w2(); break;
            case "l1": r.l1(); break;
            default: r.l2(); break;
        }
        return bmp;
    }

    // ---------- designs ----------

    private void s1() {
        text(place, w / 2, PAD + 11, 12, SUB, false, Paint.Align.CENTER);
        pair(f.days.get(0).max, f.days.get(0).min, w / 2, h / 2 + 15, 40, Paint.Align.CENTER, w - PAD * 2);
        text("現在 " + now() + "℃", w / 2, h - PAD - 2, 12, SUB, false, Paint.Align.CENTER);
    }

    private void s2() {
        Forecast.Day t = f.days.get(0);
        text(place, PAD, PAD + 11, 12, SUB, false, Paint.Align.LEFT);
        IconPainter.draw(c, Weather.icon(f.currentCode), !f.isDay, w - PAD - 26, PAD - 2, 26);
        pair(t.max, t.min, w / 2, h / 2 + 17, 38, Paint.Align.CENTER, w - PAD * 2);
        text("現在 " + now() + "℃・降水 " + pop(t.pop), w / 2, h - PAD - 2, 11, SUB, false, Paint.Align.CENTER);
    }

    private void w1() {
        Forecast.Day t = f.days.get(0);
        float rightW = 96, leftW = w - PAD * 2 - rightW - 6, cy = h / 2;
        text(place + " " + longDay(t.date), PAD, cy - 22, 12, SUB, false, Paint.Align.LEFT, leftW);
        pair(t.max, t.min, PAD, cy + 16, 42, Paint.Align.LEFT, leftW);
        float colH = 34 + 6 + 15 * 3, y = cy - colH / 2, rx = w - PAD;
        IconPainter.draw(c, Weather.icon(f.currentCode), !f.isDay, rx - 34, y, 34);
        y += 34 + 6;
        text(Weather.label(f.currentCode), rx, y + 11, 14, TEXT, true, Paint.Align.RIGHT, rightW);
        text("現在 " + now() + "℃", rx, y + 26, 12, SUB, false, Paint.Align.RIGHT, rightW);
        text("降水 " + pop(t.pop), rx, y + 41, 12, ACCENT, false, Paint.Align.RIGHT, rightW);
    }

    private void w2() {
        header(38);
        hours(6, h - PAD - 38);
    }

    private void l1() {
        Forecast.Day t = f.days.get(0);
        text(place + " " + longDay(t.date), w / 2, PAD + 12, 12, SUB, false, Paint.Align.CENTER);
        pair(t.max, t.min, w / 2, PAD + 12 + 8 + 36, 46, Paint.Align.CENTER, w - PAD * 2);
        float rowY = PAD + 12 + 8 + 36 + 14;
        String label = Weather.label(f.currentCode);
        Paint m = paint(14, TEXT, true);
        float lw = m.measureText(label), pw = paint(12, ACCENT, false).measureText("降水 " + pop(t.pop));
        float total = 30 + 6 + lw + 8 + pw, x = (w - total) / 2;
        IconPainter.draw(c, Weather.icon(f.currentCode), !f.isDay, x, rowY, 30);
        text(label, x + 36, rowY + 20, 14, TEXT, true, Paint.Align.LEFT);
        text("降水 " + pop(t.pop), x + 36 + lw + 8, rowY + 20, 12, ACCENT, false, Paint.Align.LEFT);
        text("現在 " + now() + "℃", w / 2, rowY + 30 + 16, 12, SUB, false, Paint.Align.CENTER);
        hours(6, rowY + 30 + 26);
        days(1, 3, h - PAD - 3 * 30, 3 * 30);
    }

    private void l2() {
        header(40);
        float top = PAD + 78, avail = h - PAD - top;
        int n = Math.min(6, Math.max(0, f.days.size() - 1));
        float row = Math.min(34, avail / Math.max(1, n));
        days(1, n, top + (avail - row * n) / 2, row * n);
    }

    // ---------- parts ----------

    /** place/date + pair on the left, icon and current temperature on the right. */
    private void header(float pairSize) {
        Forecast.Day t = f.days.get(0);
        text(place + " " + longDay(t.date), PAD, PAD + 11, 12, SUB, false, Paint.Align.LEFT, w - PAD * 2 - 80);
        pair(t.max, t.min, PAD, PAD + 11 + 6 + pairSize * 0.74f, pairSize, Paint.Align.LEFT, w - PAD * 2 - 80);
        IconPainter.draw(c, Weather.icon(f.currentCode), !f.isDay, w - PAD - 34, PAD, 34);
        text("現在 " + now() + "℃", w - PAD, PAD + 34 + 16, 12, SUB, false, Paint.Align.RIGHT);
    }

    /** hour columns: label, icon, temperature. top = y of the label's top. */
    private void hours(int n, float top) {
        List<Forecast.Hour> hs = f.upcoming(n);
        float colW = (w - PAD * 2) / n;
        for (int i = 0; i < hs.size(); i++) {
            Forecast.Hour hr = hs.get(i);
            float cx = PAD + colW * (i + 0.5f);
            int hour = Integer.parseInt(hr.time.substring(11, 13));
            text(i == 0 ? "現在" : String.valueOf(hour), cx, top + 11, 12, SUB, false, Paint.Align.CENTER);
            IconPainter.draw(c, Weather.icon(hr.code), hour >= 18 || hour < 6, cx - 10, top + 16, 20);
            double temp = i == 0 ? f.currentTemp : hr.temp;
            text(String.valueOf(Simplify.roundTemp(temp)), cx, top + 50, 13, TEXT, false, Paint.Align.CENTER);
        }
    }

    private void days(int from, int n, float top, float height) {
        float row = n == 0 ? 0 : height / n;
        for (int i = 0; i < n && from + i < f.days.size(); i++) {
            Forecast.Day d = f.days.get(from + i);
            float cy = top + row * (i + 0.5f);
            text(shortDay(d.date), PAD, cy + 5, 13, TEXT, false, Paint.Align.LEFT);
            IconPainter.draw(c, Weather.icon(d.code), false, PAD + 68, cy - 11, 22);
            pair(d.max, d.min, w / 2 + 22, cy + 6, 17, Paint.Align.CENTER, w * 0.36f);
            text(pop(d.pop), w - PAD, cy + 5, 13, ACCENT, false, Paint.Align.RIGHT);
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
            segs.add(new Seg(Simplify.toDecimal(max, min), TEXT, 1, false));
        } else {
            Simplify.Reduced r = Simplify.reduce(max, min);
            boolean normal = "normal".equals(mode);
            int a = normal ? r.max : r.num, b = normal ? r.min : r.den;
            boolean showUnit = normal || unit;
            segs.add(new Seg(String.valueOf(a), MAXC, 1, false));
            if (showUnit) segs.add(new Seg("℃", MAXC, 0.5f, true));
            segs.add(new Seg(" / ", SEP, 1, false));
            segs.add(new Seg(String.valueOf(b), MINC, 1, false));
            if (showUnit) segs.add(new Seg("℃", MINC, 0.5f, true));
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

    private static String shortDay(String date) {
        Calendar c = cal(date);
        return (c.get(Calendar.MONTH) + 1) + "/" + c.get(Calendar.DAY_OF_MONTH) + "(" + WEEK[c.get(Calendar.DAY_OF_WEEK) - 1] + ")";
    }

    private static String longDay(String date) {
        Calendar c = cal(date);
        return (c.get(Calendar.MONTH) + 1) + "月" + c.get(Calendar.DAY_OF_MONTH) + "日(" + WEEK[c.get(Calendar.DAY_OF_WEEK) - 1] + ")";
    }
}
