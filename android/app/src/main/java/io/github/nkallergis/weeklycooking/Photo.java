package io.github.nkallergis.weeklycooking;

import android.content.ContentResolver;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.RectF;
import android.media.ExifInterface;
import android.net.Uri;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

/** Photo or screenshot of a recipe → small base64 JPEG, or null if it can't be read. */
final class Photo {
  // The image travels inside the link, and one Intent holds up to 1 MB in total. 150 KB becomes 200 in base64,
  // 267 once the whole JSON is encoded again, and 534 on older Android versions that send 2 bytes per character.
  static final int MAX_JPEG = 150_000, MAX_EDGE = 1600;

  static String read(ContentResolver files, Uri uri) {
    // Only content://. With file:// another app could make us read our own private files.
    if (!ContentResolver.SCHEME_CONTENT.equals(uri.getScheme())) return null;
    try {
      BitmapFactory.Options o = new BitmapFactory.Options();
      o.inJustDecodeBounds = true;
      try (InputStream in = files.openInputStream(uri)) { BitmapFactory.decodeStream(in, null, o); }
      int edge = Math.max(o.outWidth, o.outHeight);
      if (edge <= 0) return null;
      o.inJustDecodeBounds = false; o.inSampleSize = 1;
      while (edge / (o.inSampleSize * 2) >= MAX_EDGE) o.inSampleSize *= 2;
      Bitmap b;
      try (InputStream in = files.openInputStream(uri)) { b = BitmapFactory.decodeStream(in, null, o); }
      return b == null ? null : Base64.encodeToString(jpeg(b, turn(files, uri)), Base64.NO_WRAP);
    } catch (Exception | OutOfMemoryError e) { return null; }
  }

  /** The rotation the camera wrote in the EXIF. */
  private static Matrix turn(ContentResolver files, Uri uri) {
    int o = ExifInterface.ORIENTATION_NORMAL;
    try (InputStream in = files.openInputStream(uri)) {
      o = new ExifInterface(in).getAttributeInt(ExifInterface.TAG_ORIENTATION, o);
    } catch (Exception e) { /* no EXIF, it stays as it is */ }
    Matrix m = new Matrix();
    m.setRotate(o == 3 || o == 4 ? 180 : o == 5 || o == 6 ? 90 : o == 7 || o == 8 ? 270 : 0);
    if (o == 2 || o == 4 || o == 5 || o == 7) m.postScale(-1, 1); // mirrored
    return m;
  }

  /** Quality drops first and, if that's not enough, the image is made smaller. */
  private static byte[] jpeg(Bitmap src, Matrix turn) {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    for (float edge = Math.min(MAX_EDGE, Math.max(src.getWidth(), src.getHeight())); ; edge *= .75f) {
      Bitmap b = draw(src, turn, edge);
      for (int q = 85; q >= 45; q -= 10) {
        out.reset();
        if (!b.compress(Bitmap.CompressFormat.JPEG, q, out)) throw new IllegalStateException();
        if (out.size() <= MAX_JPEG) return out.toByteArray();
      }
      b.recycle();
    }
  }
  private static Bitmap draw(Bitmap src, Matrix turn, float edge) {
    RectF r = new RectF(0, 0, src.getWidth(), src.getHeight());
    Matrix m = new Matrix(turn);
    m.mapRect(r);
    float k = edge / Math.max(r.width(), r.height());
    m.postTranslate(-r.left, -r.top); m.postScale(k, k);
    Bitmap b = Bitmap.createBitmap(Math.max(1, Math.round(r.width() * k)), Math.max(1, Math.round(r.height() * k)), Bitmap.Config.ARGB_8888);
    Canvas c = new Canvas(b);
    c.drawColor(Color.WHITE); // JPEG would turn the transparent background of a PNG black
    c.drawBitmap(src, m, new Paint(Paint.FILTER_BITMAP_FLAG));
    return b;
  }
  private Photo() {}
}
