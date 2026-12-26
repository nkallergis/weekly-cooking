package io.github.nkallergis.weeklycooking;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;
import org.json.JSONTokener;

/** Σελίδα συνταγής → τίτλος, καθαρό κείμενο και, όπου υπάρχουν, τα δομημένα υλικά (schema.org/Recipe). */
final class Page {
  private static final int MAX_BYTES = 4_000_000, MAX_TEXT = 15_000;
  private static final Pattern LINK = Pattern.compile("https?://[^\\s<>\"]+");

  static JSONObject read(String shared, String title, String image) {
    JSONObject out = new JSONObject();
    try {
      out.put("title", title == null ? "" : title).put("text", cut(shared));
      if (image != null) out.put("image", image).put("url", "");
      Matcher m = LINK.matcher(shared);
      if (!m.find()) return out;
      String link = m.group().replaceAll("[).,;]+$", "");
      out.put("url", link);
      // Αν η σελίδα δεν ανοίξει, η εφαρμογή θα δοκιμάσει μόνο με το link.
      String html = fetch(link);
      if (html != null) parse(html, out);
    } catch (Exception e) { /* κρατάμε ό,τι έχουμε ήδη */ }
    return out;
  }

  private static String fetch(String link) {
    HttpURLConnection c = null;
    try {
      c = (HttpURLConnection) new URL(link.replaceFirst("^http:", "https:")).openConnection();
      c.setConnectTimeout(6000); c.setReadTimeout(8000);
      c.setRequestProperty("Accept", "text/html"); c.setRequestProperty("Accept-Language", "el,en;q=0.8");
      String type = c.getContentType();
      if (c.getResponseCode() != 200 || type == null || !type.contains("html")) return null;
      ByteArrayOutputStream buf = new ByteArrayOutputStream();
      try (InputStream in = c.getInputStream()) {
        byte[] b = new byte[16384];
        for (int n; (n = in.read(b)) > 0 && buf.size() < MAX_BYTES; ) buf.write(b, 0, n);
      }
      byte[] raw = buf.toByteArray();
      String head = type + " " + new String(raw, 0, Math.min(raw.length, 4096), StandardCharsets.ISO_8859_1);
      Matcher cs = Pattern.compile("charset=[\"']?([\\w-]+)", Pattern.CASE_INSENSITIVE).matcher(head);
      Charset set = StandardCharsets.UTF_8;
      if (cs.find()) try { set = Charset.forName(cs.group(1)); } catch (Exception e) { /* άγνωστο, μένει UTF-8 */ }
      return new String(raw, set);
    } catch (Exception e) { return null; }
    finally { if (c != null) c.disconnect(); }
  }

  static void parse(String html, JSONObject out) throws Exception {
    Matcher t = Pattern.compile("<title[^>]*>(.*?)</title>", Pattern.CASE_INSENSITIVE | Pattern.DOTALL).matcher(html);
    if (out.optString("title").isEmpty() && t.find()) out.put("title", text(t.group(1)));
    Matcher ld = Pattern.compile("<script[^>]*application/ld\\+json[^>]*>(.*?)</script>", Pattern.CASE_INSENSITIVE | Pattern.DOTALL).matcher(html);
    while (ld.find()) {
      JSONObject r = null;
      try { r = recipe(new JSONTokener(ld.group(1).trim()).nextValue(), 0); } catch (Exception e) { /* χαλασμένο JSON, πάμε στο επόμενο */ }
      if (r == null) continue;
      JSONArray in = r.optJSONArray("recipeIngredient"), ings = new JSONArray();
      if (in == null) in = r.optJSONArray("ingredients");
      if (in == null || in.length() == 0) continue;
      for (int i = 0; i < in.length(); i++) ings.put(text(in.optString(i)));
      out.put("ings", ings);
      if (!r.optString("name").isEmpty()) out.put("title", text(r.optString("name")));
      Matcher y = Pattern.compile("\\d+").matcher(r.optString("recipeYield"));
      if (y.find()) out.put("servings", Integer.parseInt(y.group()));
      break;
    }
    String body = html.replaceAll("(?is)<(script|style|noscript|svg|nav|footer|header|iframe)\\b.*?</\\1>", " ").replaceAll("(?s)<!--.*?-->", " ");
    int from = body.toLowerCase().indexOf("<body");
    body = text((from < 0 ? body : body.substring(from)).replaceAll("(?i)<(br|/p|/li|/h\\d|/div|/tr)[^>]*>", "\n"));
    // Οι μεγάλες σελίδες έχουν πολλά πριν από τη συνταγή· κρατάμε το κομμάτι γύρω από τα υλικά.
    int at = Math.max(body.indexOf("Υλικά"), body.indexOf("ΥΛΙΚΑ"));
    if (at < 0) at = body.indexOf("Ingredients");
    out.put("text", cut(body.substring(at > MAX_TEXT / 2 ? at - 2000 : 0)));
  }
  private static JSONObject recipe(Object o, int depth) {
    if (depth > 6) return null;
    if (o instanceof JSONArray) {
      JSONArray a = (JSONArray) o;
      for (int i = 0; i < a.length(); i++) { JSONObject r = recipe(a.opt(i), depth + 1); if (r != null) return r; }
    } else if (o instanceof JSONObject) {
      JSONObject j = (JSONObject) o;
      if (j.optString("@type").contains("Recipe")) return j;
      for (String k : new String[] {"@graph", "mainEntity", "mainEntityOfPage", "itemListElement"}) { JSONObject r = recipe(j.opt(k), depth + 1); if (r != null) return r; }
    }
    return null;
  }
  private static String text(String s) {
    s = s.replaceAll("(?s)<[^>]*>", " ").replace("&nbsp;", " ").replace("&quot;", "\"").replace("&lt;", "<").replace("&gt;", ">").replace("&frac12;", "½").replace("&frac14;", "¼");
    Matcher m = Pattern.compile("&#(x?)([0-9a-fA-F]{1,6});").matcher(s);
    StringBuffer b = new StringBuffer();
    while (m.find()) {
      String ch = " ";
      try { ch = new String(Character.toChars(Integer.parseInt(m.group(2), m.group(1).isEmpty() ? 10 : 16))); } catch (Exception e) { /* άκυρος κωδικός */ }
      m.appendReplacement(b, Matcher.quoteReplacement(ch));
    }
    return m.appendTail(b).toString().replace("&amp;", "&").replaceAll("[ \\t\\x0B\\f\\r\\u00a0]+", " ").replaceAll(" ?\\n[ \\n]*", "\n").trim();
  }
  private static String cut(String s) { return s.length() > MAX_TEXT ? s.substring(0, MAX_TEXT) : s; }
  private Page() {}
}
