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
    public void roundsHalfAwayFromZero() {
        assertEquals(3, Simplify.roundTemp(2.5));
        assertEquals(-3, Simplify.roundTemp(-2.5));
        assertEquals(0, Simplify.roundTemp(-0.4));
    }
}
