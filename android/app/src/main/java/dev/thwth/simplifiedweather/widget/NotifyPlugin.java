package dev.thwth.simplifiedweather.widget;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;

import androidx.core.app.NotificationManagerCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/**
 * The daily weather notification. The OS permission is asked for only in {@link #enable} / {@link #test},
 * that is when the user switches the feature on (or tries it), never at app start.
 */
@CapacitorPlugin(
        name = "Notify",
        permissions = {@Permission(strings = {Manifest.permission.POST_NOTIFICATIONS}, alias = "notifications")})
public class NotifyPlugin extends Plugin {
    private boolean allowed() {
        return NotificationManagerCompat.from(getContext()).areNotificationsEnabled();
    }

    /** saves the notification settings and re-arms (or cancels) the alarm */
    @PluginMethod
    public void configure(PluginCall call) {
        new Store(getContext()).saveNotify(call.getBoolean("enabled", false), call.getInt("hour", 7), call.getInt("minute", 0),
                call.getString("mode", "fraction"), call.getString("dateMode", "normal"), call.getBoolean("weekday", true));
        NotifyScheduler.schedule(getContext());
        call.resolve();
    }

    /** asks for the permission when needed; resolves { granted } */
    @PluginMethod
    public void enable(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "afterEnable");
            return;
        }
        resolveGranted(call);
    }

    @PermissionCallback
    private void afterEnable(PluginCall call) {
        resolveGranted(call);
    }

    private void resolveGranted(PluginCall call) {
        call.resolve(new JSObject().put("granted", allowed()));
    }

    /** { granted }: whether notifications can be shown now (the user may have turned them off in the device settings) */
    @PluginMethod
    public void status(PluginCall call) {
        resolveGranted(call);
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                .putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName())
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }

    /** Temporary: posts the notification a few seconds from now with the saved settings and the current hour. */
    @PluginMethod
    public void test(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "afterTestPermission");
            return;
        }
        startTest(call);
    }

    @PermissionCallback
    private void afterTestPermission(PluginCall call) {
        if (allowed()) startTest(call);
        else call.reject("denied");
    }

    private void startTest(PluginCall call) {
        Context app = getContext().getApplicationContext();
        int hour = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY);
        new Handler(Looper.getMainLooper()).postDelayed(() -> new Thread(() -> {
            try {
                NotifyReceiver.post(app, hour);
            } catch (Exception ignored) {
                // offline and nothing cached
            }
        }).start(), call.getInt("delayMs", 2500));
        call.resolve();
    }
}
