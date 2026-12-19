package dev.thwth.simplifiedweather.widget;

import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;

import androidx.core.graphics.PathParser;

/** Port of src/components/Icon.tsx (48x48 viewBox). */
final class IconPainter {
    private IconPainter() {}

    static final int SUN = 0xFFE8552B, CLOUD = 0xFFC3C8CF, RAIN = 0xFF2F78D6, MOON = 0xFFE8B90F, SNOW = 0xFF13B5CF;
    private static final String CLOUD_PATH = "M15 33a7 7 0 0 1-1-13.9A10 10 0 0 1 33.4 17 8 8 0 0 1 34 33H15z";

    static void draw(Canvas c, String kind, boolean night, float x, float y, float size) {
        c.save();
        c.translate(x, y);
        c.scale(size / 48f, size / 48f);
        switch (kind) {
            case "clear":
                if (night) moon(c, 24, 24, 12); else sun(c, 24, 24, 8);
                break;
            case "partly-cloudy":
                if (night) moon(c, 17, 16, 8); else sun(c, 17, 16, 6);
                cloud(c, 4, 7);
                break;
            case "cloudy":
                cloud(c, 2, -2);
                break;
            case "fog":
                cloud(c, 2, -6);
                Paint s = stroke(RAIN, 2.4f);
                c.drawLine(12, 32, 36, 32, s);
                c.drawLine(16, 38, 32, 38, s);
                break;
            case "drizzle":
            case "rain": {
                // smaller cloud, bigger and thicker drops (rain: 4 long, drizzle: 3 short)
                cloud(c, 7, -4, 0.82f);
                if (kind.equals("rain")) {
                    Paint r = stroke(RAIN, 3.4f);
                    c.drawLine(13, 29, 10, 39, r);
                    c.drawLine(21, 29, 16.8f, 43, r);
                    c.drawLine(29, 29, 26, 39, r);
                    c.drawLine(37, 29, 32.8f, 43, r);
                } else {
                    Paint r = stroke(RAIN, 3f);
                    c.drawLine(15, 30, 13, 37, r);
                    c.drawLine(24, 30, 22, 37, r);
                    c.drawLine(33, 30, 31, 37, r);
                }
                break;
            }
            case "snow": {
                cloud(c, 2, -6);
                Paint f = stroke(SNOW, 2.6f);
                float[][] flakes = {{13, 36}, {24, 41}, {35, 36}};
                for (float[] p : flakes) {
                    c.drawLine(p[0] - 5f, p[1], p[0] + 5f, p[1], f);
                    c.drawLine(p[0] - 2.5f, p[1] - 4.3f, p[0] + 2.5f, p[1] + 4.3f, f);
                    c.drawLine(p[0] - 2.5f, p[1] + 4.3f, p[0] + 2.5f, p[1] - 4.3f, f);
                }
                break;
            }
            case "thunder": {
                cloud(c, 2, -6);
                Path b = new Path();
                b.moveTo(25, 28); b.lineTo(19, 38); b.lineTo(24, 38); b.lineTo(22, 45);
                b.lineTo(31, 34); b.lineTo(26, 34); b.lineTo(28, 28); b.close();
                c.drawPath(b, fill(SUN));
                break;
            }
            default:
                break;
        }
        c.restore();
    }

    private static Paint fill(int color) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(color);
        return p;
    }

    private static Paint stroke(int color, float w) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(color);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(w);
        p.setStrokeCap(Paint.Cap.ROUND);
        return p;
    }

    private static void cloud(Canvas c, float dx, float dy) {
        cloud(c, dx, dy, 1f);
    }

    private static void cloud(Canvas c, float dx, float dy, float scale) {
        Path path = PathParser.createPathFromPathData(CLOUD_PATH);
        c.save();
        c.translate(dx, dy);
        c.scale(scale, scale);
        c.drawPath(path, fill(CLOUD));
        c.restore();
    }

    private static void sun(Canvas c, float cx, float cy, float r) {
        c.drawCircle(cx, cy, r, fill(SUN));
        Paint s = stroke(SUN, 2.2f);
        for (int i = 0; i < 8; i++) {
            double a = i * Math.PI / 4;
            float cos = (float) Math.cos(a), sin = (float) Math.sin(a);
            c.drawLine(cx + cos * (r + 3), cy + sin * (r + 3), cx + cos * (r + 6), cy + sin * (r + 6), s);
        }
    }

    private static void moon(Canvas c, float cx, float cy, float r) {
        Path big = new Path(), cut = new Path();
        big.addCircle(cx, cy, r, Path.Direction.CW);
        cut.addCircle(cx + r * 0.55f, cy - r * 0.35f, r * 0.85f, Path.Direction.CW);
        big.op(cut, Path.Op.DIFFERENCE);
        c.drawPath(big, fill(MOON));
    }
}
