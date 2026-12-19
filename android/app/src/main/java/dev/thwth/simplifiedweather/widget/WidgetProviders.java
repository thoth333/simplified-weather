package dev.thwth.simplifiedweather.widget;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.os.Bundle;

/** One receiver per design (the system lists each separately in the widget picker). */
public final class WidgetProviders {
    private WidgetProviders() {}

    public abstract static class Base extends AppWidgetProvider {
        @Override
        public void onUpdate(Context context, AppWidgetManager mgr, int[] ids) {
            Updater.refreshAsync(context, goAsync(), true);
        }

        @Override
        public void onDeleted(Context context, int[] ids) {
            Store store = new Store(context);
            for (int id : ids) store.removeWidget(id);
        }

        @Override
        public void onAppWidgetOptionsChanged(Context context, AppWidgetManager mgr, int id, Bundle newOptions) {
            Updater.refreshAsync(context, goAsync(), false);
        }
    }

    public static class S1 extends Base {}
    public static class S2 extends Base {}
    public static class W2 extends Base {}
    public static class L1 extends Base {}
    public static class L2 extends Base {}
}
