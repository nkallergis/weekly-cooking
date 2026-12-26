package io.github.nkallergis.weeklycooking;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

import android.app.Application;
import android.content.ComponentName;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.util.Base64;
import com.google.androidbrowserhelper.trusted.LauncherActivity;
import com.google.androidbrowserhelper.trusted.ManageDataLauncherActivity;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.ShadowLooper;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = {28, 34})
public class LaunchTest {
  static final String URL = "https://nkallergis.github.io/weekly-cooking/";
  Application app;

  @Before public void browser() {
    app = RuntimeEnvironment.getApplication();
    ComponentName c = new ComponentName("com.android.chrome", "Main");
    shadowOf(app.getPackageManager()).addActivityIfNotPresent(c);
    IntentFilter f = new IntentFilter(Intent.ACTION_VIEW);
    f.addCategory(Intent.CATEGORY_BROWSABLE); f.addCategory(Intent.CATEGORY_DEFAULT); f.addDataScheme("https"); f.addDataScheme("http");
    shadowOf(app.getPackageManager()).addIntentFilterForActivity(c, f);
  }
  private Uri launched(Intent i) {
    ActivityController<LauncherActivity> a = Robolectric.buildActivity(LauncherActivity.class, i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)).setup();
    ShadowLooper.idleMainLooper();
    a.destroy(); // αλλιώς η επόμενη εκκίνηση θεωρεί ότι το app είναι ήδη ανοιχτό
    for (Intent n; (n = shadowOf(app).getNextStartedActivity()) != null; ) if (Intent.ACTION_VIEW.equals(n.getAction())) return n.getData();
    return null;
  }
  @Test public void requiredActivityIsDeclared() throws Exception {
    app.getPackageManager().getActivityInfo(new ComponentName(app, ManageDataLauncherActivity.class), PackageManager.MATCH_DISABLED_COMPONENTS);
  }
  @Test public void opensSite() { assertEquals(URL, String.valueOf(launched(new Intent(Intent.ACTION_MAIN)))); }
  @Test public void keepsSharedRecipe() { assertEquals(URL + "#share=abc", String.valueOf(launched(new Intent().setData(Uri.parse(URL + "#share=abc"))))); }
  @Test public void shareReachesLauncher() throws Exception {
    Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, "Φακές σούπα της γιαγιάς").putExtra(Intent.EXTRA_SUBJECT, "Φακές");
    Robolectric.buildActivity(ShareActivity.class, i).setup();
    Intent out = null;
    for (int n = 0; n < 50 && out == null; n++) { Thread.sleep(50); ShadowLooper.idleMainLooper(); out = shadowOf(app).getNextStartedActivity(); }
    assertEquals(LauncherActivity.class.getName(), out.getComponent().getClassName());
    String data = out.getDataString().split("#share=")[1];
    assertEquals("Φακές", new JSONObject(new String(Base64.decode(data, Base64.URL_SAFE), StandardCharsets.UTF_8)).getString("title"));
  }
}
