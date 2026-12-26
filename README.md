# Τι τρώμε

Εβδομαδιαίο πρόγραμμα μαγειρέματος με κοινή λίστα για ψώνια. Στατικά αρχεία, χωρίς build.

## 1. Firebase (δωρεάν πλάνο Spark)

1. https://console.firebase.google.com → νέο project. Το Google Analytics δεν χρειάζεται.
2. **Authentication** → Sign-in method → ενεργοποίησε μόνο το **Google**.
3. Authentication → Settings → **Authorized domains** → πρόσθεσε το domain της σελίδας, π.χ. `nkallergis.github.io`. Οι χρήστες ορίζονται στους κανόνες, στο βήμα 5.
4. **Firestore Database** → Create database → production mode, περιοχή στην Ευρώπη.
5. Firestore → **Rules**: επικόλλησε το `firestore.rules`, βάλε τα δύο emails στη θέση των `EMAIL_1` και `EMAIL_2` (με πεζά) και πάτησε Publish. Μην ανεβάσεις τα emails στο repo.
6. Project settings → Your apps → Web (`</>`) → αντέγραψε τις τιμές στο `firebase-config.js`. Επιτρέπεται να είναι δημόσιες· την πρόσβαση την ελέγχουν οι κανόνες.

7. Για το ημερολόγιο: στο Google Cloud του ίδιου project ενεργοποίησε το **Google Calendar API** και, στο Google Auth Platform → **Audience**, έλεγξε ότι η εφαρμογή είναι «In production» ή ότι οι χρήστες είναι στους Test users.

## 2. GitHub Pages

1. Ανέβασε τα περιεχόμενα του φακέλου στη ρίζα ενός repo.
2. Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

## 3. Στα κινητά

Άνοιξε τη σελίδα, «Προσθήκη στην αρχική οθόνη», άνοιξέ τη από εκεί και συνδέσου. Η σύνδεση μένει.

## Ανάπτυξη

`node test.mjs && node test-alt.mjs && node test-cal.mjs` τρέχει τα tests της λογικής. Τα αρχικά φαγητά είναι στο `seed.js` και γράφονται μόνο την πρώτη φορά· μετά αλλάζουν μέσα από την εφαρμογή.
Το `vendor/firebase.js` είναι το επίσημο Firebase SDK σε ένα αρχείο.
