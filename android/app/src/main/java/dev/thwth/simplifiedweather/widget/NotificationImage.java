package dev.thwth.simplifiedweather.widget;

import android.graphics.Bitmap;

/** Draws the image shown in the expanded notification (transparent, so the system's own background shows). */
public final class NotificationImage {
    private NotificationImage() {}

    public static final float WIDTH_DP = 340, HEIGHT_DP = 104;

    public static final class Data {
        public String dayLabel = "", dateText = "", place = "", iconKind = "cloudy", label = "", popText = "";
        public String mode = "fraction", tempUnit = "C";
        public double max, min;
        public boolean fractionUnit = true, dark = false;
    }

    public static Bitmap render(Data d, float density) {
        Renderer.Note n = new Renderer.Note();
        n.dayLabel = d.dayLabel;
        n.dateText = d.dateText;
        n.place = d.place;
        n.iconKind = d.iconKind;
        n.label = d.label;
        n.popText = d.popText;
        n.max = d.max;
        n.min = d.min;
        Renderer.Options o = new Renderer.Options();
        o.mode = d.mode;
        o.tempUnit = d.tempUnit;
        o.fractionUnit = d.fractionUnit;
        o.dark = d.dark;
        o.opacity = 0;
        return Renderer.renderNote(WIDTH_DP, HEIGHT_DP, density, n, o);
    }
}
