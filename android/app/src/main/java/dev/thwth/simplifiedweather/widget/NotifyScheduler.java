package dev.thwth.simplifiedweather.widget;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;

import java.util.Calendar;

/** Sets (or cancels) the alarm for the next daily notification. Called on app changes, after each notification and on boot. */
public final class NotifyScheduler {
    private NotifyScheduler() {}

    static final String ACTION = "dev.thwth.simplifiedweather.NOTIFY";

    private static PendingIntent intent(Context ctx) {
        Intent i = new Intent(ctx, NotifyReceiver.class).setAction(ACTION);
        return PendingIntent.getBroadcast(ctx, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    public static void schedule(Context ctx) {
        Context app = ctx.getApplicationContext();
        AlarmManager am = app.getSystemService(AlarmManager.class);
        Store s = new Store(app);
        if (!s.notifyEnabled()) {
            am.cancel(intent(app));
            return;
        }
        Calendar t = Calendar.getInstance();
        t.set(Calendar.HOUR_OF_DAY, s.notifyHour());
        t.set(Calendar.MINUTE, s.notifyMinute());
        t.set(Calendar.SECOND, 0);
        t.set(Calendar.MILLISECOND, 0);
        if (t.getTimeInMillis() <= System.currentTimeMillis() + 1000) t.add(Calendar.DAY_OF_YEAR, 1);
        // inexact is enough here (a few minutes late is fine) and needs no special permission
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), intent(app));
    }
}
