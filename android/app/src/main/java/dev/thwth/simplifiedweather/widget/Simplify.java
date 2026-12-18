package dev.thwth.simplifiedweather.widget;

import java.util.Locale;

/** Port of src/core/simplify.ts. Shared cases: tests/cases/simplify-cases.json. */
public final class Simplify {
    private Simplify() {}

    public static final class Reduced {
        public final int num, den, max, min, divisor;

        Reduced(int num, int den, int max, int min, int divisor) {
            this.num = num;
            this.den = den;
            this.max = max;
            this.min = min;
            this.divisor = divisor;
        }
    }

    /** Round half away from zero. */
    public static int roundTemp(double value) {
        int r = (int) Math.floor(Math.abs(value) + 0.5);
        return value < 0 ? -r : r;
    }

    public static int gcd(int a, int b) {
        int x = Math.abs(a), y = Math.abs(b);
        while (y != 0) {
            int t = x % y;
            x = y;
            y = t;
        }
        return x;
    }

    public static Reduced reduce(double maxTemp, double minTemp) {
        int max = roundTemp(maxTemp), min = roundTemp(minTemp);
        int g = gcd(max, min);
        int divisor = g == 0 ? 1 : g;
        return new Reduced(max / divisor, min / divisor, max, min, divisor);
    }

    public static String toDecimal(double maxTemp, double minTemp) {
        int max = roundTemp(maxTemp), min = roundTemp(minTemp);
        if (min == 0) return max == 0 ? "—" : "∞";
        double ratio = (double) max / min;
        double q = Math.floor(Math.abs(ratio) * 10 + 0.5) / 10;
        boolean negative = ratio < 0 && q != 0;
        return (negative ? "-" : "") + String.format(Locale.US, "%.1f", q);
    }

    /** Text such as "3 / 2" or "1.5" (mode: fraction | decimal | normal). */
    public static String formatPair(double maxTemp, double minTemp, String mode) {
        if ("decimal".equals(mode)) return toDecimal(maxTemp, minTemp);
        Reduced r = reduce(maxTemp, minTemp);
        if ("normal".equals(mode)) return r.max + " / " + r.min;
        return r.num + " / " + r.den;
    }
}
