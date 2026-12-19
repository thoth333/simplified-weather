package dev.thwth.simplifiedweather.widget;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * Settings of one widget: shown when it is placed and again from its long-press menu (Android 12+).
 * Built from plain views, styled like the app's sheets (src/app/sheets.css): same colors,
 * 8 / 12 dp corners, black = selected, thin dividers.
 */
public class WidgetConfigActivity extends Activity {
    // tokens.css (light)
    private static final int INK = 0xFF222222, SUB = 0xFF777777, LINE = 0xFFE3E3E3, BG = 0xFFFFFFFF;
    /** fill of selected cells and the 決定 button: softer than the text color */
    private static final int FILL = 0xFF4A4E57;
    private static final int R_S = 8, R_M = 12;

    private int widgetId = AppWidgetManager.INVALID_APPWIDGET_ID;
    private Store store;

    private Segmented modeSeg, dateSeg, themeSeg;
    private SeekBar opacityBar;
    private TextView opacityValue;
    private final List<Store.Widget> placeOptions = new ArrayList<>();
    private final List<View> placeDots = new ArrayList<>();
    private int placeSelected = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setResult(RESULT_CANCELED); // backing out leaves the widget unplaced
        Bundle extras = getIntent().getExtras();
        if (extras != null) widgetId = extras.getInt(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            finish();
            return;
        }
        store = new Store(this);
        Store.Widget cur = store.widget(widgetId);

        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setBackgroundColor(BG);
        page.setFitsSystemWindows(true);

        // header: title and 閉じる, like the sheets
        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(Gravity.CENTER_VERTICAL);
        head.setPadding(dp(16), dp(14), dp(16), dp(14));
        TextView title = text("ウィジェットの設定", 16, INK, true);
        head.addView(title, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        TextView close = text("閉じる", 14, SUB, false);
        close.setPadding(dp(6), dp(4), dp(6), dp(4));
        close.setOnClickListener(v -> save()); // 閉じる applies the edits too, like 決定
        head.addView(close);
        page.addView(head);
        page.addView(divider());

        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setPadding(dp(16), dp(14), dp(16), dp(24));

        // same grouping and row layout as the app's settings sheet: caption, then "label ... control" rows
        body.addView(caption("表示", false));
        modeSeg = new Segmented(new String[]{"app", "normal", "fraction", "decimal"}, new String[]{"アプリ設定", "通常", "約分", "小数"}, cur.mode);
        body.addView(field("気温の表示", modeSeg.view));
        dateSeg = new Segmented(new String[]{"app", "normal", "fraction", "decimal"}, new String[]{"アプリ設定", "通常", "約分", "小数"}, cur.dateMode);
        body.addView(field("日付の表示", dateSeg.view));
        body.addView(note("「アプリ設定」は、アプリの設定に合わせます。"));

        body.addView(caption("外観", true));
        themeSeg = new Segmented(new String[]{"system", "light", "dark"}, new String[]{"システム", "ライト", "ダーク"}, cur.theme);
        body.addView(field("テーマ", themeSeg.view));
        opacityValue = text(cur.opacity + "%", 15, INK, false);
        body.addView(field("背景の濃さ", opacityValue));
        opacityBar = new SeekBar(this);
        opacityBar.setMax(100);
        opacityBar.setProgress(cur.opacity);
        opacityBar.setProgressTintList(ColorStateList.valueOf(FILL));
        opacityBar.setThumbTintList(ColorStateList.valueOf(FILL));
        opacityBar.setProgressBackgroundTintList(ColorStateList.valueOf(LINE));
        opacityBar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override public void onProgressChanged(SeekBar bar, int p, boolean user) { opacityValue.setText(p + "%"); }
            @Override public void onStartTrackingTouch(SeekBar bar) { }
            @Override public void onStopTrackingTouch(SeekBar bar) { }
        });
        // touching anywhere on the bar jumps the thumb there (the stock bar only moves when the thumb itself is grabbed)
        opacityBar.setOnTouchListener((v, e) -> {
            int action = e.getActionMasked();
            if (action == MotionEvent.ACTION_DOWN) v.getParent().requestDisallowInterceptTouchEvent(true);
            if (action == MotionEvent.ACTION_DOWN || action == MotionEvent.ACTION_MOVE) {
                int left = v.getPaddingLeft(), span = v.getWidth() - left - v.getPaddingRight();
                float ratio = Math.max(0f, Math.min(1f, (e.getX() - left) / Math.max(1, span)));
                opacityBar.setProgress(Math.round(ratio * opacityBar.getMax()));
                return true;
            }
            if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) v.getParent().requestDisallowInterceptTouchEvent(false);
            return true;
        });
        body.addView(opacityBar);
        body.addView(note("0% で背景が透明になります。"));

        body.addView(caption("地点", true));
        LinearLayout places = new LinearLayout(this);
        places.setOrientation(LinearLayout.VERTICAL);
        addPlace(places, "アプリの表示に合わせる", "app", "", 0, 0, cur);
        if (store.hasHere()) addPlace(places, "現在地(アプリで最後に取得した位置)", "here", "", 0, 0, cur);
        boolean found = "app".equals(cur.placeKind) || ("here".equals(cur.placeKind) && store.hasHere());
        try {
            JSONArray favs = new JSONArray(store.favorites());
            for (int i = 0; i < favs.length(); i++) {
                JSONObject f = favs.getJSONObject(i);
                found |= addPlace(places, f.getString("name"), "fixed", f.getString("name"), f.getDouble("latitude"), f.getDouble("longitude"), cur);
            }
        } catch (Exception ignored) {
            // no history
        }
        if (!found && "fixed".equals(cur.placeKind)) addPlace(places, cur.placeName, "fixed", cur.placeName, cur.lat, cur.lon, cur); // removed from the history since
        body.addView(places);
        body.addView(note("履歴の地点は、アプリで検索して選ぶと増えます。"));

        TextView ok = text("決定", 16, BG, true);
        ok.setGravity(Gravity.CENTER);
        ok.setBackground(round(FILL, R_M, 0, 0));
        ok.setPadding(0, dp(14), 0, dp(14));
        ok.setOnClickListener(v -> save());
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.topMargin = dp(28);
        body.addView(ok, lp);

        ScrollView scroll = new ScrollView(this);
        scroll.setVerticalScrollBarEnabled(false);
        scroll.addView(body);
        page.addView(scroll, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));
        setContentView(page);
        // back (button or gesture) also keeps the edits
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::save);
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (android.os.Build.VERSION.SDK_INT >= 33) super.onBackPressed(); // handled by the callback above
        else save();
    }

    // ---------- save ----------

    private void save() {
        Store.Widget w = store.widget(widgetId);
        w.mode = modeSeg.selected();
        w.dateMode = dateSeg.selected();
        w.theme = themeSeg.selected();
        w.opacity = opacityBar.getProgress();
        Store.Widget o = placeOptions.get(placeSelected);
        w.placeKind = o.placeKind;
        w.placeName = o.placeName;
        w.lat = o.lat;
        w.lon = o.lon;
        store.saveWidget(widgetId, w);
        Updater.refreshAsync(this, null, false); // fetches the place if it has no data yet, then redraws
        setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId));
        finish();
    }

    // ---------- places ----------

    /** adds a row to the list; returns true when it is the widget's current place */
    private boolean addPlace(LinearLayout list, String label, String kind, String name, double lat, double lon, Store.Widget cur) {
        Store.Widget o = new Store.Widget();
        o.placeKind = kind;
        o.placeName = name;
        o.lat = lat;
        o.lon = lon;
        int index = placeOptions.size();
        boolean same = kind.equals(cur.placeKind)
                && (!"fixed".equals(kind) || (Math.abs(lat - cur.lat) < 0.0005 && Math.abs(lon - cur.lon) < 0.0005));

        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(dp(2), dp(13), dp(2), dp(13));
        row.addView(text(label, 15, INK, false), new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        View dot = new View(this);
        row.addView(dot, new LinearLayout.LayoutParams(dp(18), dp(18)));
        row.setOnClickListener(v -> selectPlace(index));
        list.addView(row);
        list.addView(divider());

        placeOptions.add(o);
        placeDots.add(dot);
        if (same) placeSelected = index;
        selectPlace(placeSelected);
        return same;
    }

    private void selectPlace(int index) {
        placeSelected = index;
        for (int i = 0; i < placeDots.size(); i++) {
            // selected: filled ink circle; others: thin ring
            placeDots.get(i).setBackground(i == index ? round(FILL, 9, 0, 0) : round(BG, 9, 1, LINE));
        }
    }

    // ---------- small view helpers ----------

    /** A row of options inside a thin ink border; the selected one is filled (like .sheet-toggle). */
    private final class Segmented {
        final LinearLayout view = new LinearLayout(WidgetConfigActivity.this);
        private final String[] keys;
        private final TextView[] cells;
        private int selected;

        Segmented(String[] keys, String[] labels, String current) {
            this.keys = keys;
            cells = new TextView[keys.length];
            view.setOrientation(LinearLayout.HORIZONTAL);
            view.setBackground(round(BG, R_S, 1, INK));
            view.setPadding(dp(1), dp(1), dp(1), dp(1)); // keeps the cells off the border line
            for (int i = 0; i < keys.length; i++) {
                final int index = i;
                if (i > 0) { // divider between cells
                    View line = new View(WidgetConfigActivity.this);
                    line.setBackgroundColor(INK);
                    view.addView(line, new LinearLayout.LayoutParams(dp(1), ViewGroup.LayoutParams.MATCH_PARENT));
                }
                TextView t = text(labels[i], 14, INK, false);
                t.setGravity(Gravity.CENTER);
                t.setPadding(dp(12), dp(7), dp(12), dp(7));
                t.setOnClickListener(v -> select(index));
                cells[i] = t;
                view.addView(t, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
                if (keys[i].equals(current)) selected = i;
            }
            select(selected);
        }

        void select(int index) {
            selected = index;
            float r = dp(R_S) - dp(1); // inner radius = outer radius minus the border, so the border curve stays visible
            for (int i = 0; i < cells.length; i++) {
                boolean first = i == 0, last = i == cells.length - 1;
                GradientDrawable bg = new GradientDrawable();
                bg.setColor(i == index ? FILL : 0x00000000);
                // outer corners follow the border's curve; inner corners are square
                bg.setCornerRadii(new float[]{first ? r : 0, first ? r : 0, last ? r : 0, last ? r : 0, last ? r : 0, last ? r : 0, first ? r : 0, first ? r : 0});
                cells[i].setBackground(bg);
                cells[i].setTextColor(i == index ? BG : INK);
            }
        }

        String selected() { return keys[selected]; }
    }

    private GradientDrawable round(int fill, int radiusDp, int strokeDp, int strokeColor) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(fill);
        d.setCornerRadius(dp(radiusDp));
        if (strokeDp > 0) d.setStroke(dp(strokeDp), strokeColor);
        return d;
    }

    private View divider() {
        View v = new View(this);
        v.setBackgroundColor(LINE);
        v.setLayoutParams(new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, Math.max(1, dp(1) / 2 + 1)));
        return v;
    }

    private TextView text(String s, int sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    /** "label ... control" row, like .sheet-field */
    private LinearLayout field(String label, View control) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(0, dp(8), 0, dp(8));
        row.addView(text(label, 15, INK, false), new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        row.addView(control);
        return row;
    }

    private TextView caption(String s, boolean spaced) {
        TextView t = text(s, 12, SUB, false);
        t.setPadding(0, spaced ? dp(22) : 0, 0, dp(6));
        return t;
    }

    private TextView note(String s) {
        TextView t = text(s, 12, SUB, false);
        t.setLineSpacing(0, 1.3f);
        t.setPadding(0, dp(6), 0, 0);
        return t;
    }

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
}
