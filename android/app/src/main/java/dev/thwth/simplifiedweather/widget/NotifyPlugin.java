package dev.thwth.simplifiedweather.widget;

import android.Manifest;
import android.content.Intent;
import android.os.Build;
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
                call.getString("mode", "fraction"), call.getString("dateMode", "normal"));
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

}
