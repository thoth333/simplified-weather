package dev.thwth.simplifiedweather.widget;

import static org.junit.Assert.assertEquals;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;

/** Runs the cases shared with the TypeScript tests (tests/cases/simplify-cases.json). */
public class SimplifyTest {
    @Test
    public void sharedCases() throws Exception {
        String json = new String(Files.readAllBytes(Paths.get("../../tests/cases/simplify-cases.json")), StandardCharsets.UTF_8);
        JSONArray cases = new JSONArray(json);
        for (int i = 0; i < cases.length(); i++) {
            JSONObject c = cases.getJSONObject(i);
            double max = c.getDouble("max"), min = c.getDouble("min");
            assertEquals("fraction " + max + "/" + min, c.getString("fraction"), Simplify.formatPair(max, min, "fraction"));
            assertEquals("decimal " + max + "/" + min, c.getString("decimal"), Simplify.formatPair(max, min, "decimal"));
            assertEquals("divisor " + max + "/" + min, c.getInt("divisor"), Simplify.reduce(max, min).divisor);
        }
    }

    @Test
    public void fahrenheitMatchesTypeScript() {
        assertEquals(32.0, Simplify.toUnit(0, "F"), 1e-9);
        assertEquals(-40.0, Simplify.toUnit(-40, "F"), 1e-9);
        assertEquals(7.5, Simplify.toUnit(7.5, "C"), 1e-9);
        assertEquals("34 / 25", Simplify.formatPair(Simplify.toUnit(20, "F"), Simplify.toUnit(10, "F"), "fraction"));
        assertEquals("43 / 16", Simplify.formatPair(Simplify.toUnit(30, "F"), Simplify.toUnit(0, "F"), "fraction"));
        assertEquals("2.7", Simplify.formatPair(Simplify.toUnit(30, "F"), Simplify.toUnit(0, "F"), "decimal"));
        assertEquals("°F", Simplify.unitSymbol("F"));
        assertEquals("℃", Simplify.unitSymbol("C"));
    }

    @Test
    public void snowCorrectionMatchesTypeScript() {
        assertEquals(73, Weather.codeAtTemperature(63, 0.6));
        assertEquals(75, Weather.codeAtTemperature(65, 0.6));
        assertEquals(73, Weather.codeAtTemperature(63, 1.0));
        assertEquals(68, Weather.codeAtTemperature(63, 1.5));
        assertEquals(68, Weather.codeAtTemperature(63, 2.0));
        assertEquals(63, Weather.codeAtTemperature(63, 2.1));
        assertEquals(3, Weather.codeAtTemperature(3, -5));
        int[] codes = {51, 55, 55, 61, 55, 61, 63, 63, 63, 63, 61, 61, 55, 53, 53};
        double[] temps = {5.4, 4.1, 3.6, 3.2, 3.1, 2.7, 1.1, 0.6, 0.8, 0.7, 0.7, 0.9, 1.0, 1.2, 1.2};
        assertEquals(73, Weather.dailyCodeFromHours(63, codes, temps));
        double[] warm = new double[codes.length];
        java.util.Arrays.fill(warm, 5.0);
        assertEquals(63, Weather.dailyCodeFromHours(63, codes, warm));
        assertEquals(3, Weather.dailyCodeFromHours(3, codes, temps));
    }

    @Test
    public void datesFollowTheModeLikeTypeScript() {
        assertEquals("12/18", Simplify.formatDate(12, 18, "normal"));
        assertEquals("2/3", Simplify.formatDate(12, 18, "fraction"));
        assertEquals("3/5", Simplify.formatDate(12, 20, "fraction"));
        assertEquals("0.67", Simplify.formatDate(12, 18, "decimal"));
        assertEquals("0.75", Simplify.formatDate(12, 16, "decimal"));
        assertEquals("0.03", Simplify.formatDate(1, 31, "decimal"));
    }

    @Test
    public void roundsHalfAwayFromZero() {
        assertEquals(3, Simplify.roundTemp(2.5));
        assertEquals(-3, Simplify.roundTemp(-2.5));
        assertEquals(0, Simplify.roundTemp(-0.4));
    }
}
