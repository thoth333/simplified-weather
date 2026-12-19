package dev.thwth.simplifiedweather.widget;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.os.Build;
import android.widget.RemoteViews;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import dev.thwth.simplifiedweather.MainActivity;
import dev.thwth.simplifiedweather.R;

/** Posts the daily notification when the alarm fires; re-arms the alarm after boot / update / each notification. */
public class NotifyReceiver extends BroadcastReceiver {
    private static final String CHANNEL = "daily";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        NotifyScheduler.schedule(ctx); // next one (also what boot / app update need)
        if (!NotifyScheduler.ACTION.equals(intent.getAction())) return;
        PendingResult pending = goAsync();
        Context app = ctx.getApplicationContext();
        new Thread(() -> {
            try {
                post(app, new Store(app).notifyHour());
            } catch (Exception ignored) {
                // no data and no network: skip today's notification
            }
            pending.finish();
        }).start();
    }

    /** fetches the forecast of the app's place (cached one if offline) and posts it; runs on a background thread */
    static void post(Context ctx, int hour) throws Exception {
        Store s = new Store(ctx);
        Store.Place place = new Store.Place(s.name(), s.lat(), s.lon());
        Forecast f;
        try {
            String main = Api.get(Api.mainUrl(place.lat, place.lon));
            String precip = null;
            Double obs = null;
            try { precip = Api.get(Api.precipUrl(place.lat, place.lon)); } catch (Exception ignored) { }
            try { obs = Api.observe(ctx, place.lat, place.lon); } catch (Exception ignored) { }
            s.saveData(place.key(), main, precip, obs);
            f = Forecast.parse(main, precip, obs);
        } catch (Exception offline) {
            Store.Data d = s.data(place.key());
            if (d == null) throw offline;
            f = Forecast.parse(d.main, d.precip, d.obs);
        }
        f = f.convert(s.tempUnit());
        if (f.days.isEmpty()) return;
        NotificationText.Result r = NotificationText.build(f, place.name, s.notifyMode(), s.notifyDateMode(), s.notifyWeekday(), s.tempUnit(), s.unit(), hour);
        show(ctx, r);
    }

    private static void show(Context ctx, NotificationText.Result r) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "毎日の天気", NotificationManager.IMPORTANCE_DEFAULT);
            ctx.getSystemService(NotificationManager.class).createNotificationChannel(ch);
        }
        Intent open = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent tap = PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        // collapsed: the system's own title / text; expanded: the big colored numbers drawn as an image
        r.image.dark = (ctx.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        RemoteViews big = new RemoteViews(ctx.getPackageName(), R.layout.notification_big);
        big.setImageViewBitmap(R.id.note_image, NotificationImage.render(r.image, ctx.getResources().getDisplayMetrics().density));
        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_logo)
                .setColor(0xFF4A4E57)
                .setContentTitle(r.title)
                .setContentText(r.body)
                .setStyle(new NotificationCompat.DecoratedCustomViewStyle())
                .setCustomBigContentView(big)
                .setContentIntent(tap)
                .setAutoCancel(true);
        try {
            NotificationManagerCompat.from(ctx).notify(1, b.build());
        } catch (SecurityException ignored) {
            // permission revoked in the meantime
        }
    }
}
