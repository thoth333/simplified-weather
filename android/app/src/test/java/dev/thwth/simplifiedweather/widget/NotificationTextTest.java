package dev.thwth.simplifiedweather.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class NotificationTextTest {
    private static Forecast forecast() {
        Forecast f = new Forecast();
        Forecast.Day today = new Forecast.Day();
        today.date = "2026-12-20"; today.code = 3; today.max = 9; today.min = 6; today.pop = 20;
        Forecast.Day tomorrow = new Forecast.Day();
        tomorrow.date = "2026-12-21"; tomorrow.code = 73; tomorrow.max = 7; tomorrow.min = 1; tomorrow.pop = 100;
        f.days.add(today);
        f.days.add(tomorrow);
        return f;
    }

    @Test
    public void todayBeforeSixteenTomorrowFrom() {
        assertEquals(0, NotificationText.dayIndex(7));
        assertEquals(0, NotificationText.dayIndex(15));
        assertEquals(1, NotificationText.dayIndex(16));
    }

    @Test
    public void pairFollowsModeAndUnit() {
        assertEquals("3℃ / 2℃", NotificationText.pairText(9, 6, "fraction", "C", true));
        assertEquals("3 / 2", NotificationText.pairText(9, 6, "fraction", "C", false));
        assertEquals("9℃ / 6℃", NotificationText.pairText(9, 6, "normal", "C", false));
        assertEquals("1.5", NotificationText.pairText(9, 6, "decimal", "C", true));
    }

    @Test
    public void dateFollowsModeAndWeekday() {
        assertEquals("3/5(日)", NotificationText.dateText("2026-12-20", "fraction", true));
        assertEquals("12月20日(日)", NotificationText.dateText("2026-12-20", "normal", true));
        assertEquals("0.60(日)", NotificationText.dateText("2026-12-20", "decimal", true));
        assertEquals("12月20日", NotificationText.dateText("2026-12-20", "normal", false));
        assertEquals("3/5", NotificationText.dateText("2026-12-20", "fraction", false));
    }

    @Test
    public void morningAndEvening() {
        NotificationText.Result m = NotificationText.build(forecast(), "東京", "fraction", "normal", true, "C", true, 7);
        assertEquals("今日 3℃ / 2℃", m.title);
        assertEquals("東京・曇り・降水 20%", m.body);
        assertTrue(m.big.contains("最高 9℃ / 最低 6℃"));
        NotificationText.Result e = NotificationText.build(forecast(), "東京", "fraction", "normal", true, "C", true, 21);
        assertEquals("明日 7℃ / 1℃", e.title);
        assertEquals("snow", e.image.iconKind);
    }
}
