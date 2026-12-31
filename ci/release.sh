#!/usr/bin/env bash
# Βγάζει release για το VERSION του version.js, αν δεν έχει βγει ήδη. Τρέχει από το .github/workflows/ci.yml, μετά τις δοκιμές.
# release.sh check  → γράφει new=true|false και κάνει τους ελέγχους της έκδοσης
# release.sh build  → χτίζει και ελέγχει το υπογεγραμμένο APK στο dist/. Θέλει SIGNING_KEYSTORE (base64) και SIGNING_PASSWORD
# release.sh publish → δημιουργεί το GitHub Release. Θέλει GH_TOKEN και GITHUB_SHA
set -euo pipefail
cd "$(dirname "$0")/.."
CERT=1ec3223240892a0f065c6fccaf979caedf3531bb1497e40d1dbbe3812f6cfb0d # το κλειδί που έχουν ήδη τα κινητά
VERSION=$(sed -nE "s/^export const VERSION = '([0-9]+\.[0-9]+\.[0-9]+)', APK = [0-9]+;.*/\1/p" version.js)
APK=$(sed -nE "s/^export const VERSION = '[0-9.]+', APK = ([0-9]+);.*/\1/p" version.js)
fail() { echo "::error::$*"; exit 1; }
[ -n "$VERSION" ] && [ -n "$APK" ] || fail "Δεν διαβάζονται τα VERSION και APK στο version.js"
FILE=weekly-cooking-v$VERSION.apk
last() { git tag --list 'v[0-9]*' --sort=-v:refname | head -n 1; }

case "${1:-}" in
check)
  if git rev-parse -q --verify "refs/tags/v$VERSION" >/dev/null; then new=false; echo "Το v$VERSION έχει ήδη βγει."
  else
    new=true; prev=$(last)
    if [ -n "$prev" ]; then
      [ "$(printf '%s\n' "${prev#v}" "$VERSION" | sort -V | tail -n 1)" = "$VERSION" ] || fail "Το $VERSION είναι μικρότερο από το $prev"
      old=$(git show "$prev:version.js" 2>/dev/null | sed -nE 's/.*APK = ([0-9]+);.*/\1/p'); old=${old:-0}
      [ "$APK" -ge "$old" ] || fail "Το APK στο version.js ($APK) είναι μικρότερο από του $prev ($old)"
      git diff --quiet "$prev" HEAD -- android ":!android/gradle*" || [ "$APK" -gt "$old" ] || fail "Άλλαξε ο φάκελος android/ μετά το $prev: αύξησε το APK στο version.js"
    fi
    echo "Νέα έκδοση: v$VERSION (APK $APK)"
  fi
  echo "new=$new" >> "${GITHUB_OUTPUT:-/dev/null}" ;;
build)
  [ -n "${SIGNING_KEYSTORE:-}" ] && [ -n "${SIGNING_PASSWORD:-}" ] || fail "Λείπουν τα secrets SIGNING_KEYSTORE και SIGNING_PASSWORD"
  [ ! -e android/signing.properties ] || fail "Υπάρχει ήδη android/signing.properties"
  keys=$(mktemp -d); trap 'rm -rf "$keys" android/signing.properties' EXIT; umask 077
  printf %s "$SIGNING_KEYSTORE" | base64 -di > "$keys/key" || fail "Το SIGNING_KEYSTORE δεν είναι σωστό base64"
  printf 'storeFile=%s\nstorePassword=%s\nkeyAlias=weekly\n' "$keys/key" "$SIGNING_PASSWORD" > android/signing.properties
  # Οι δοκιμές κατεβάζουν το Android την ώρα που τρέχουν: μία δεύτερη προσπάθεια για διακοπή δικτύου. Πραγματικό σφάλμα αποτυγχάνει και τις δύο.
  gradle() { (cd android && ./gradlew --no-daemon ${GRADLE_ARGS:-} :app:testReleaseUnitTest :app:assembleRelease); }
  gradle || { echo "::warning::Το build απέτυχε, ξαναπροσπαθώ"; sleep 20; gradle; }
  mkdir -p dist; cp android/app/build/outputs/apk/release/app-release.apk "dist/$FILE"; chmod 644 "dist/$FILE"
  tools=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -n 1)
  info=$("$tools/aapt2" dump badging "dist/$FILE" | head -n 1)
  [[ $info == *"versionCode='$APK' versionName='$VERSION'"* ]] || fail "Λάθος έκδοση μέσα στο APK: $info"
  "$tools/apksigner" verify --print-certs "dist/$FILE" | grep -q "SHA-256 digest: $CERT" || fail "Το APK υπογράφηκε με άλλο κλειδί: δεν θα έμπαινε πάνω από το παλιό"
  (cd dist && sha256sum "$FILE") ;;
publish)
  prev=$(last)
  { echo '## Changes'; git log --no-merges --format='- %s' "${prev:+$prev..}HEAD"
    printf '\n**Android:** download `%s`. It installs over the previous version.\n\nSHA-256: `%s`\n' "$FILE" "$(sha256sum "dist/$FILE" | cut -d' ' -f1)"; } > dist/notes.md
  gh release create "v$VERSION" "dist/$FILE" --target "$GITHUB_SHA" --title "Weekly Cooking v$VERSION" --notes-file dist/notes.md ;;
*) fail "Χρήση: release.sh check|build|publish" ;;
esac
