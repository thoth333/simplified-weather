package dev.thwth.simplifiedweather.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.widget.RemoteViews;

import dev.thwth.simplifiedweather.MainActivity;
import dev.thwth.simplifiedweather.R;

/** Fetches data (optionally) and redraws every placed widget. */
public final class Updater {
    private Updater() {}

    static final String[] KINDS = {"s1", "s2", "w1", "w2", "l1", "l2"};
    private static final Class<?>[] PROVIDERS = {
            WidgetProviders.S1.class, WidgetProviders.S2.class, WidgetProviders.W1.class,
            WidgetProviders.W2.class, WidgetProviders.L1.class, WidgetProviders.L2.class};

    /** Runs on a background thread; finishes the pending broadcast result when given. */
    public static void refreshAsync(Context ctx, BroadcastReceiver.PendingResult pending, boolean network) {
        Context app = ctx.getApplicationContext();
        new Thread(() -> {
            try {
                if (network) fetch(app);
            } catch (Exception ignored) {
                // keep showing the cached data
            }
            try {
                renderAll(app);
            } catch (Exception ignored) {
                // nothing sensible to do in the background
            }
            if (pending != null) pending.finish();
        }).start();
    }

    private static void fetch(Context ctx) throws Exception {
        Store s = new Store(ctx);
        double lat = s.lat(), lon = s.lon();
        String main = Api.get(Api.mainUrl(lat, lon));
        String precip = null;
        Double obs = null;
        try { precip = Api.get(Api.precipUrl(lat, lon)); } catch (Exception ignored) { }
        try { obs = Api.observe(ctx, lat, lon); } catch (Exception ignored) { }
        s.saveData(main, precip, obs, lat, lon);
    }

    static void renderAll(Context ctx) throws Exception {
        Store s = new Store(ctx);
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        Forecast f = s.main() != null && s.dataMatchesPlace() ? Forecast.parse(s.main(), s.precip(), s.obs()) : null;
        float density = ctx.getResources().getDisplayMetrics().density;
        for (int i = 0; i < KINDS.length; i++) {
            for (int id : mgr.getAppWidgetIds(new ComponentName(ctx, PROVIDERS[i]))) {
                Bundle o = mgr.getAppWidgetOptions(id);
                float w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
                float h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
                if (w <= 0 || h <= 0) continue;
                RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_image);
                if (f != null && !f.days.isEmpty()) {
                    rv.setImageViewBitmap(R.id.widget_image,
                            Renderer.render(KINDS[i], w, h, density, f, s.name(), s.mode(), s.unit()));
                }
                Intent open = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                rv.setOnClickPendingIntent(R.id.widget_image,
                        PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
                mgr.updateAppWidget(id, rv);
            }
        }
    }
}
