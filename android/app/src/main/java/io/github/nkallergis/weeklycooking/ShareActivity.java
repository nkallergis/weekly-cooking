package io.github.nkallergis.weeklycooking;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;
import com.google.androidbrowserhelper.trusted.LauncherActivity;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** Δέχεται μια κοινοποίηση, διαβάζει τη σελίδα από το κινητό και την παραδίδει στην εφαρμογή. */
public class ShareActivity extends Activity {
  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    String text = getIntent().getStringExtra(Intent.EXTRA_TEXT), title = getIntent().getStringExtra(Intent.EXTRA_SUBJECT);
    if (text == null || text.trim().isEmpty()) { Toast.makeText(this, R.string.nothing, Toast.LENGTH_LONG).show(); finish(); return; }
    int p = (int) (24 * getResources().getDisplayMetrics().density);
    LinearLayout box = new LinearLayout(this);
    box.setPadding(p, p, p, p); box.setGravity(Gravity.CENTER_VERTICAL);
    TextView label = new TextView(this);
    label.setText(R.string.reading); label.setTextSize(17); label.setPadding(p, 0, 0, 0);
    box.addView(new ProgressBar(this)); box.addView(label);
    setContentView(box);
    new Thread(() -> {
      JSONObject out = Page.read(text, title);
      runOnUiThread(() -> open(out));
    }).start();
  }
  private void open(JSONObject share) {
    if (isFinishing() || isDestroyed()) return; // ο χρήστης πάτησε «πίσω»
    String data = Base64.encodeToString(share.toString().getBytes(StandardCharsets.UTF_8), Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
    startActivity(new Intent(this, LauncherActivity.class).setData(Uri.parse(getString(R.string.url) + "#share=" + data)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    finish();
  }
}
