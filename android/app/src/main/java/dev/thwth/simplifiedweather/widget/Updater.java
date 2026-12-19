package dev.thwth.simplifiedweather.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.widget.RemoteViews;

import java.util.HashMap;
import java.util.Map;

import dev.thwth.simplifiedweather.MainActivity;
import dev.thwth.simplifiedweather.R;

/** Fetches data (optionally) and redraws every placed widget. Each widget has its own place and look. */
public final class Updater {
    private Updater() {}

    static final String[] KINDS = {"s1", "s2", "w2", "l1", "l2"};
    private static final Class<?>[] PROVIDERS = {
            WidgetProviders.S1.class, WidgetProviders.S2.class,
            WidgetProviders.W2.class, WidgetProviders.L1.class, WidgetProviders.L2.class};

    /** Runs on a background thread; finishes the pending broadcast result when given. */
    public static void refreshAsync(Context ctx, BroadcastReceiver.PendingResult pending, boolean network) {
        Context app = ctx.getApplicationContext();
        new Thread(() -> {
            try {
                // also fetch when a widget shows a place that has no data yet
                if (network || missingData(app)) fetch(app);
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

    /** every distinct place any placed widget shows, by cache key */
    private static Map<String, Store.Place> placesInUse(Context ctx, Store s) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        Map<String, Store.Place> out = new HashMap<>();
        for (Class<?> provider : PROVIDERS) {
            for (int id : mgr.getAppWidgetIds(new ComponentName(ctx, provider))) {
                Store.Place p = s.resolve(s.widget(id));
                out.put(p.key(), p);
            }
        }
        return out;
    }

    private static boolean missingData(Context ctx) {
        Store s = new Store(ctx);
        for (String key : placesInUse(ctx, s).keySet()) if (s.data(key) == null) return true;
        return false;
    }

    private static void fetch(Context ctx) {
        Store s = new Store(ctx);
        Map<String, Store.Place> places = placesInUse(ctx, s);
        for (Map.Entry<String, Store.Place> e : places.entrySet()) {
            Store.Place p = e.getValue();
            try {
                String main = Api.get(Api.mainUrl(p.lat, p.lon));
                String precip = null;
                Double obs = null;
                try { precip = Api.get(Api.precipUrl(p.lat, p.lon)); } catch (Exception ignored) { }
                try { obs = Api.observe(ctx, p.lat, p.lon); } catch (Exception ignored) { }
                s.saveData(e.getKey(), main, precip, obs);
            } catch (Exception ignored) {
                // this place keeps its cached data
            }
        }
        if (!places.isEmpty()) s.keepOnly(places.keySet());
    }

    /** the device is in dark mode now */
    static boolean systemDark(Context ctx) {
        return (ctx.getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK)
                == android.content.res.Configuration.UI_MODE_NIGHT_YES;
    }

    static void renderAll(Context ctx) {
        Store s = new Store(ctx);
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        float density = ctx.getResources().getDisplayMetrics().density;
        for (int i = 0; i < KINDS.length; i++) {
            for (int id : mgr.getAppWidgetIds(new ComponentName(ctx, PROVIDERS[i]))) {
                Bundle o = mgr.getAppWidgetOptions(id);
                float w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
                float h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
                if (w <= 0 || h <= 0) continue;
                Store.Widget ws = s.widget(id);
                Store.Place place = s.resolve(ws);
                Renderer.Options opt = new Renderer.Options();
                opt.mode = "app".equals(ws.mode) ? s.mode() : ws.mode;
                opt.dateMode = "app".equals(ws.dateMode) ? s.dateMode() : ws.dateMode;
                opt.weekday = s.weekday();
                opt.tempUnit = s.tempUnit();
                opt.fractionUnit = s.unit();
                opt.dark = "dark".equals(ws.theme) || ("system".equals(ws.theme) && systemDark(ctx));
                opt.opacity = ws.opacity;
                RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_image);
                Store.Data d = s.data(place.key());
                try {
                    Forecast f = d == null ? null : Forecast.parse(d.main, d.precip, d.obs).convert(s.tempUnit());
                    if (f != null && !f.days.isEmpty()) {
                        rv.setImageViewBitmap(R.id.widget_image, Renderer.render(KINDS[i], w, h, density, f, place.name, opt));
                    }
                } catch (Exception ignored) {
                    // unreadable cache: keep the previous image
                }
                Intent open = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                rv.setOnClickPendingIntent(R.id.widget_image,
                        PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
                mgr.updateAppWidget(id, rv);
            }
        }
    }
}
