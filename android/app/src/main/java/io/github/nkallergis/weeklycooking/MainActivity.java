package io.github.nkallergis.weeklycooking;

import android.net.Uri;
import android.os.Build;
import com.google.androidbrowserhelper.trusted.LauncherActivity;

/** Opens the page and, on Android 12 or later, tells it the wallpaper colours for the Material theme. */
public class MainActivity extends LauncherActivity {
  @Override protected Uri getLaunchingUrl() {
    Uri url = super.getLaunchingUrl();
    // After #, so the colours never reach the server. A shared recipe already uses that part of the address.
    return Build.VERSION.SDK_INT < 31 || url.getFragment() != null ? url : url.buildUpon().encodedFragment("you=" + colours()).build();
  }
  /** The same order as TONES in theme.js. */
  private String colours() {
    int[] ids = {
      android.R.color.system_accent1_100, android.R.color.system_accent1_200, android.R.color.system_accent1_600, android.R.color.system_accent1_700, android.R.color.system_accent1_800,
      android.R.color.system_accent2_100, android.R.color.system_accent2_700,
      android.R.color.system_neutral1_10, android.R.color.system_neutral1_50, android.R.color.system_neutral1_100, android.R.color.system_neutral1_800, android.R.color.system_neutral1_900,
      android.R.color.system_neutral2_100, android.R.color.system_neutral2_200, android.R.color.system_neutral2_500, android.R.color.system_neutral2_700 };
    StringBuilder s = new StringBuilder();
    for (int id : ids) s.append(String.format("%06x", getColor(id) & 0xFFFFFF));
    return s.toString();
  }
}
