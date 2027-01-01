package io.github.nkallergis.weeklycooking;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

import android.app.Application;
import android.content.ComponentName;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.util.Base64;
import com.google.androidbrowserhelper.trusted.ManageDataLauncherActivity;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.Random;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;
import org.robolectric.shadows.ShadowLooper;
import org.robolectric.shadows.ShadowToast;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = {28, 34})
@GraphicsMode(GraphicsMode.Mode.NATIVE) // real bitmaps and JPEGs
public class LaunchTest {
  static final String URL = "https://nkallergis.github.io/weekly-cooking/";
  static final Uri IMAGE = Uri.parse("content://gallery/1");
  Application app;
  String start;

  @Before public void browser() throws Exception {
    app = RuntimeEnvironment.getApplication();
    start = URL + "?apk=" + app.getPackageManager().getPackageInfo(app.getPackageName(), 0).versionCode;
    ComponentName c = new ComponentName("com.android.chrome", "Main");
    shadowOf(app.getPackageManager()).addActivityIfNotPresent(c);
    IntentFilter f = new IntentFilter(Intent.ACTION_VIEW);
    f.addCategory(Intent.CATEGORY_BROWSABLE); f.addCategory(Intent.CATEGORY_DEFAULT); f.addDataScheme("https"); f.addDataScheme("http");
    shadowOf(app.getPackageManager()).addIntentFilterForActivity(c, f);
  }
  private Uri launched(Intent i) {
    ActivityController<MainActivity> a = Robolectric.buildActivity(MainActivity.class, i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)).setup();
    ShadowLooper.idleMainLooper();
    a.destroy(); // otherwise the next launch thinks the app is already open
    for (Intent n; (n = shadowOf(app).getNextStartedActivity()) != null; ) if (Intent.ACTION_VIEW.equals(n.getAction())) return n.getData();
    return null;
  }
  @Test public void requiredActivityIsDeclared() throws Exception {
    app.getPackageManager().getActivityInfo(new ComponentName(app, ManageDataLauncherActivity.class), PackageManager.MATCH_DISABLED_COMPONENTS);
  }
  @Test public void opensSiteWithWallpaperColours() {
    String url = String.valueOf(launched(new Intent(Intent.ACTION_MAIN)));
    if (Build.VERSION.SDK_INT < 31) { assertEquals(start, url); return; }
    assertTrue(url, url.matches(java.util.regex.Pattern.quote(start) + "#you=[0-9a-f]{96}"));
    assertTrue(url.contains("#you=" + String.format("%06x", app.getColor(android.R.color.system_accent1_100) & 0xFFFFFF)));
  }
  @Test public void iconKeepsItsName() {
    Intent i = app.getPackageManager().getLaunchIntentForPackage(app.getPackageName());
    assertEquals("com.google.androidbrowserhelper.trusted.LauncherActivity", i.getComponent().getClassName());
  }
  @Test public void calendarLinkOpensItsDay() { assertTrue(String.valueOf(launched(new Intent(Intent.ACTION_VIEW, Uri.parse(URL + "?cook=2026-12-26")))).startsWith(URL + "?cook=2026-12-26")); }
  @Test public void keepsSharedRecipe() { assertEquals(start + "#share=abc", String.valueOf(launched(new Intent().setData(Uri.parse(start + "#share=abc"))))); }
  @Test public void versionComesFromVersionJs() throws Exception {
    String js = new String(Files.readAllBytes(Paths.get("../../version.js")), StandardCharsets.UTF_8);
    String name = app.getPackageManager().getPackageInfo(app.getPackageName(), 0).versionName;
    assertTrue(js.contains("VERSION = '" + name + "', APK = " + start.split("apk=")[1] + ";"));
  }
  @Test public void manageSpaceKeepsPlainUrl() throws Exception {
    assertEquals(URL, app.getPackageManager().getActivityInfo(new ComponentName(app, ManageDataLauncherActivity.class), PackageManager.GET_META_DATA | PackageManager.MATCH_DISABLED_COMPONENTS)
      .metaData.getString("android.support.customtabs.trusted.MANAGE_SPACE_URL"));
  }

  /** Shares and waits for either the app or an error message (null). */
  private Intent share(Intent i) throws Exception {
    ShareActivity a = Robolectric.buildActivity(ShareActivity.class, i).setup().get();
    for (int n = 0; n < 600 && !a.isFinishing(); n++) { Thread.sleep(50); ShadowLooper.idleMainLooper(); }
    assertTrue(a.isFinishing());
    return shadowOf(app).getNextStartedActivity();
  }
  private JSONObject shared(Intent out) throws Exception {
    assertEquals(MainActivity.class.getName(), out.getComponent().getClassName());
    String[] url = out.getDataString().split("#share=");
    assertEquals(start, url[0]);
    return new JSONObject(new String(Base64.decode(url[1], Base64.URL_SAFE), StandardCharsets.UTF_8));
  }
  private Intent image(byte[] file) {
    shadowOf(app.getContentResolver()).registerInputStreamSupplier(IMAGE, () -> new ByteArrayInputStream(file));
    return new Intent(Intent.ACTION_SEND).setType("image/*").putExtra(Intent.EXTRA_STREAM, IMAGE);
  }
  private static byte[] file(Bitmap b, Bitmap.CompressFormat f) {
    ByteArrayOutputStream o = new ByteArrayOutputStream();
    assertTrue(b.compress(f, 95, o));
    return o.toByteArray();
  }
  private static Bitmap photo(JSONObject share) throws Exception {
    byte[] j = Base64.decode(share.getString("image"), Base64.NO_WRAP);
    assertTrue("bytes " + j.length, j.length <= 150 * 1024);
    assertEquals(0xFFD8, (j[0] & 255) << 8 | j[1] & 255);
    Bitmap b = BitmapFactory.decodeByteArray(j, 0, j.length);
    assertTrue(Math.max(b.getWidth(), b.getHeight()) <= 1600);
    return b;
  }
  private static boolean near(int want, int got) {
    return Math.abs(Color.red(want) - Color.red(got)) + Math.abs(Color.green(want) - Color.green(got)) + Math.abs(Color.blue(want) - Color.blue(got)) < 40;
  }

  @Test public void shareReachesLauncher() throws Exception {
    JSONObject s = shared(share(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, "Φακές σούπα της γιαγιάς").putExtra(Intent.EXTRA_SUBJECT, "Φακές")));
    assertEquals("Φακές", s.getString("title"));
    assertFalse(s.has("image"));
  }
  @Test public void imageReachesLauncher() throws Exception {
    Bitmap b = Bitmap.createBitmap(2000, 1000, Bitmap.Config.ARGB_8888); // red on the left, transparent on the right
    for (int y = 0; y < 1000; y++) for (int x = 0; x < 1000; x++) b.setPixel(x, y, Color.RED);
    JSONObject s = shared(share(image(file(b, Bitmap.CompressFormat.PNG))));
    for (String k : new String[] {"title", "text", "url"}) assertEquals("", s.getString(k));
    Bitmap p = photo(s);
    assertEquals(1600, p.getWidth()); assertEquals(800, p.getHeight());
    assertTrue(near(Color.RED, p.getPixel(200, 400))); assertTrue(near(Color.WHITE, p.getPixel(1400, 400)));
  }
  @Test public void imageKeepsItsText() throws Exception {
    Bitmap b = Bitmap.createBitmap(300, 200, Bitmap.Config.ARGB_8888);
    JSONObject s = shared(share(image(file(b, Bitmap.CompressFormat.PNG)).putExtra(Intent.EXTRA_TEXT, "Φακές σούπα").putExtra(Intent.EXTRA_SUBJECT, "Φακές")));
    assertEquals("Φακές", s.getString("title")); assertEquals("Φακές σούπα", s.getString("text")); assertEquals("", s.getString("url"));
    assertEquals(300, photo(s).getWidth()); // small ones are not enlarged
  }
  @Test public void imageFollowsExifRotation() throws Exception {
    Bitmap b = Bitmap.createBitmap(400, 200, Bitmap.Config.ARGB_8888);
    b.eraseColor(Color.BLUE);
    for (int y = 0; y < 200; y++) for (int x = 0; x < 200; x++) b.setPixel(x, y, Color.RED);
    byte[] j = file(b, Bitmap.CompressFormat.JPEG);
    // SOI and right after it APP1 with a single field: Orientation = 6 (90° clockwise).
    int[] exif = {0xFF, 0xD8, 0xFF, 0xE1, 0, 34, 'E', 'x', 'i', 'f', 0, 0, 'M', 'M', 0, 42, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0};
    ByteArrayOutputStream o = new ByteArrayOutputStream();
    for (int x : exif) o.write(x);
    o.write(j, 2, j.length - 2);
    Bitmap p = photo(shared(share(image(o.toByteArray()))));
    assertEquals(200, p.getWidth()); assertEquals(400, p.getHeight());
    assertTrue(near(Color.RED, p.getPixel(100, 50))); assertTrue(near(Color.BLUE, p.getPixel(100, 350)));
  }
  @Test public void noisyImageStaysWithinLimit() throws Exception {
    int w = 4000, h = 3000;
    int[] px = new int[w * h];
    Random r = new Random(1);
    for (int i = 0; i < px.length; i++) px[i] = r.nextInt() | 0xFF000000;
    Intent out = share(image(file(Bitmap.createBitmap(px, w, h, Bitmap.Config.ARGB_8888), Bitmap.CompressFormat.JPEG)));
    photo(shared(out));
    assertTrue(out.getDataString().length() * 2 < 600_000); // well below the Intent's 1 MB
  }
  @Test public void unreadableImageShowsMessage() throws Exception {
    assertNull(share(image("δεν είμαι εικόνα".getBytes(StandardCharsets.UTF_8))));
    assertEquals(app.getString(R.string.bad_image), ShadowToast.getTextOfLatestToast());
  }
  @Test public void missingOrPrivateImageShowsMessage() throws Exception {
    for (String u : new String[] {"content://gallery/none", "file:///data/data/x/secret.jpg"}) {
      ShadowToast.reset();
      assertNull(share(new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, Uri.parse(u))));
      assertEquals(app.getString(R.string.bad_image), ShadowToast.getTextOfLatestToast());
    }
  }
  /** The share screen follows the phone's language; anything that isn't Greek shows English. */
  private void speaks(String nothing, String badImage) throws Exception {
    assertNull(share(new Intent(Intent.ACTION_SEND).setType("text/plain")));
    assertEquals(nothing, ShadowToast.getTextOfLatestToast());
    assertNull(share(image("δεν είμαι εικόνα".getBytes(StandardCharsets.UTF_8))));
    assertEquals(badImage, ShadowToast.getTextOfLatestToast());
    assertEquals("Weekly Cooking", app.getString(R.string.app_name));
  }
  private void english() throws Exception { speaks("I couldn’t find a recipe in what you shared.", "I couldn’t open the image."); }
  @Test @Config(qualifiers = "el-rGR") public void greekPhoneSpeaksGreek() throws Exception { speaks("Δεν βρήκα συνταγή σε αυτό που κοινοποίησες.", "Δεν μπόρεσα να ανοίξω την εικόνα."); }
  @Test @Config(qualifiers = "en-rUS") public void englishPhoneSpeaksEnglish() throws Exception { english(); }
  @Test @Config(qualifiers = "de-rDE") public void otherPhoneSpeaksEnglish() throws Exception { english(); }
}
