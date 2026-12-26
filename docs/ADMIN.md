# Οδηγός διαχείρισης

Για όποιον στήνει ή αλλάζει την εφαρμογή. Για τη χρήση της, δες το [README](../README.md).

## Συνηθισμένες εργασίες

- **Προσθήκη ή αφαίρεση χρήστη:** Firebase → Firestore → **Rules** → άλλαξε τη λίστα με τα emails (με πεζά) → Publish. Η καρτέλα Users του Authentication δεν δίνει πρόσβαση.
- **Κλειδί AI:** δημιουργείται στο [Google AI Studio](https://aistudio.google.com/apikey) και μπαίνει στις Ρυθμίσεις της εφαρμογής. Μένει στη βάση. Μην το γράψεις στον κώδικα.
- **Δημοσίευση αλλαγών:** ό,τι ανεβαίνει στο `main` βγαίνει online σε λίγα λεπτά, και στο Android app. Νέο APK χρειάζεται μόνο αν αλλάξει ο φάκελος `android/`.

**Δεν μπαίνουν ποτέ στο repo:** emails χρηστών, κλειδί AI, keystore και `signing.properties`. Το repo είναι δημόσιο.

## Στήσιμο από την αρχή

### Firebase (δωρεάν πλάνο Spark)

1. [Firebase Console](https://console.firebase.google.com) → νέο project, χωρίς Google Analytics.
2. **Authentication** → Sign-in method → ενεργοποίησε μόνο το **Google**.
3. Authentication → Settings → **Authorized domains** → πρόσθεσε το domain της σελίδας, π.χ. `nkallergis.github.io`. Στο User account linking άφησε το «Link accounts that use the same email».
4. **Firestore Database** → Create database → production mode, περιοχή στην Ευρώπη.
5. Firestore → **Rules** → επικόλλησε το [`firestore.rules`](../firestore.rules) με τα πραγματικά emails στη θέση των `EMAIL_1` και `EMAIL_2` → Publish.
6. Project settings → Your apps → Web (`</>`) → αντέγραψε τις τιμές στο `firebase-config.js`. Επιτρέπεται να είναι δημόσιες· την πρόσβαση την ελέγχουν οι κανόνες.

Αν το `apiKey` μείνει κενό, η εφαρμογή δουλεύει τοπικά σε μία συσκευή, χωρίς σύνδεση.

### Google Calendar

1. Στο Google Cloud του ίδιου project ενεργοποίησε το **Google Calendar API**.
2. Google Auth Platform → **Audience**: η εφαρμογή πρέπει να είναι «In production» ή οι χρήστες να υπάρχουν στους Test users.

### GitHub Pages

Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

## Android app

Ο φάκελος `android/` ανοίγει την ίδια σελίδα σε πλήρη οθόνη (Trusted Web Activity) και προσθέτει το Weekly Cooking στο μενού κοινοποίησης. Στην κοινοποίηση, το κινητό διαβάζει τη σελίδα της συνταγής και την παραδίδει στην εφαρμογή.

1. Φτιάξε το `android/signing.properties` με `storeFile`, `storePassword` και `keyAlias`, και όρισε το Android SDK (`ANDROID_HOME` ή `android/local.properties`).
2. Αύξησε το `versionCode` στο `android/app/build.gradle`.
3. Μέσα στο `android/`: `gradle :app:testReleaseUnitTest :app:assembleRelease`
4. Αντέγραψε το `app/build/outputs/apk/release/app-release.apk` στη ρίζα του repo ως `weekly-cooking.apk`.

Χρησιμοποίησε πάντα το ίδιο keystore. Με άλλο, το app δεν ενημερώνεται και θέλει πρώτα απεγκατάσταση.

Για να μη φαίνεται γραμμή διευθύνσεων, το `.well-known/assetlinks.json` στο repo `nkallergis.github.io` πρέπει να έχει το αποτύπωμα SHA-256 του κλειδιού. Εκεί χρειάζεται και το `.nojekyll`.

## Πώς είναι φτιαγμένο

Στατικά αρχεία, χωρίς build.

| Αρχείο | Τι κάνει |
|---|---|
| `app.js` | Οθόνες και ενέργειες |
| `store.js` | Αποθήκευση και συγχρονισμός: Firestore ή τοπικά |
| `logic.js` | Εβδομάδες, προτάσεις, περισσεύματα, λίστα για ψώνια |
| `alternatives.js` | Παρόμοιες συνταγές, ανάγνωση υλικών από κείμενο |
| `ai.js` | Ανάγνωση συνταγής με Gemini |
| `calendar.js` | Αποστολή στο Google Calendar |
| `seed.js`, `sources.js` | Αρχικά φαγητά και πηγές· γράφονται στη βάση μόνο την πρώτη φορά |
| `theme.js` | Θέμα και χρώμα, ανά συσκευή |
| `sw.js` | Λειτουργία χωρίς σήμα. Κάθε νέο αρχείο μπαίνει και στη λίστα `FILES` |
| `vendor/firebase.js` | Το Firebase SDK σε ένα αρχείο |

Τα δεδομένα είναι στο Firestore, κάτω από το `homes/home/`:

| Συλλογή | Περιεχόμενο |
|---|---|
| `meals` | Φαγητά και υλικά, με ποσότητες για 2 μερίδες (στα γλυκά, για όλη τη δόση) |
| `weeks` | Μία εγγραφή ανά εβδομάδα, με id την ημερομηνία του Σαββάτου |
| `extras` | Όσα προστέθηκαν με το χέρι στα ψώνια |
| `sources` | Πηγές συνταγών |
| `settings` | Κοινές ρυθμίσεις, κλειδί AI, ημερολόγιο |

Στο ημερολόγιο, κάθε γεύμα έχει κρυφή ετικέτα `titrome`. Η εφαρμογή αλλάζει ή σβήνει μόνο καταχωρίσεις με αυτή την ετικέτα.

## Tests

**Γρήγορα, μόνο η λογική:** `node test.mjs && node test-alt.mjs && node test-cal.mjs && node test-ai.mjs`

**Όλα μαζί, και στον browser:** ο φάκελος `tests/` ανοίγει την εφαρμογή σε browser χωρίς οθόνη και ελέγχει χρήση, εμφάνιση, share και συγχρονισμό δύο κινητών. Το Firebase είναι τοπικός εξομοιωτής, και το ημερολόγιο και το AI ψεύτικα, οπότε δεν αγγίζει τα πραγματικά δεδομένα. Θέλει Node και Java.

```
cd tests
npm install && npx playwright install chromium   # μόνο την πρώτη φορά
npm test                                         # ή ένα μόνο: node run.cjs share
```

Οι εικόνες από κάθε οθόνη μένουν στο `tests/shots/`. Τα tests του Android app τρέχουν μαζί με το build του.

## Ενημέρωση του Firebase SDK

Το `vendor/firebase.js` χτίζεται από το `vendor/firebase.src.js`, σε φάκελο με εγκατεστημένα τα `firebase` και `esbuild`:

`npx esbuild firebase.src.js --bundle --minify --format=esm --target=es2020 --legal-comments=none --outfile=firebase.js`
