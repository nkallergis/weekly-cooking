# Admin guide

For whoever sets up or changes the app. To learn how to use it, see the [README](../README.md).

## Common tasks

- **Invite or remove someone:** in the app, Settings → **Your home** or **Other homes**. See [Homes and invitations](#homes-and-invitations).
- **New Android phone:** authorize it once in the Android Developer Console. See [Authorizing Android phones](#authorizing-android-phones).
- **AI key:** each person enters their own in the app's Settings (Gemini, Claude or ChatGPT). It is stored only on that phone, never in the database. Never write it in the code.
- **Publish changes:** whatever is pushed to `main` goes online within minutes, in the Android app too. You only need a new APK when the `android/` folder changes.
- **New release:** change `VERSION` in `version.js`. See [Releases](#releases).
- **Backup:** Settings → **Download a backup**. It isn't automatic, so take one before big changes. See [Backups](#backups).

**Never commit:** user emails, the AI key, backups, the keystore or `signing.properties`. The repo is public.

## Setup from scratch

### Firebase (free Spark plan)

1. [Firebase Console](https://console.firebase.google.com) → new project, without Google Analytics.
2. **Authentication** → Sign-in method → enable only **Google**.
3. Authentication → Settings → **Authorized domains** → add the site's domain, such as `nkallergis.github.io`. Under User account linking, keep "Link accounts that use the same email".
4. **Firestore Database** → Create database → production mode, in a European region.
5. Firestore → **Rules** → paste [`firestore.rules`](../firestore.rules), replace `EMAIL_1` and `EMAIL_2` with the admins' emails in lower case → Publish. Everyone else is invited from the app.
6. Project settings → Your apps → Web (`</>`) → copy the values into `firebase-config.js`. They can be public: the rules control access.

If `apiKey` is empty, the app works locally on one device, without sign-in.

### Google Calendar

1. In the same project's Google Cloud, enable the **Google Calendar API**.
2. Google Auth Platform → **Audience**: the app must be "In production", or every user must be listed under Test users. This includes people you invite to other homes.

### GitHub Pages

Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

### GitHub Actions

`.github/workflows/ci.yml` runs the tests and publishes releases. Releases need two secrets, under Settings → Secrets and variables → Actions:

| Secret | Value |
|---|---|
| `SIGNING_KEYSTORE` | The keystore in base64: `base64 -w0 weekly-cooking.keystore` |
| `SIGNING_PASSWORD` | The `storePassword` from `signing.properties` |

Only the release job can read them. It never runs for pull requests.

## Releases

1. In `version.js`, change `VERSION`. If the `android/` folder changed since the last release (the Gradle wrapper doesn't count), also increase `APK` by one: it is the `versionCode`.
2. Push to `main`.

When the tests pass, `ci/release.sh` builds and signs the APK and publishes a `v<VERSION>` release with `weekly-cooking-v<VERSION>.apk`, its SHA-256 and the list of commits. If that version is already released, nothing happens.

The release stops if:

- a test fails
- `VERSION` is lower than the last release
- `android/` changed but `APK` didn't increase
- the APK is signed with a different key

To try again after a failure, open Actions → the failed run → **Re-run failed jobs**.

People with an older Android app see a download message on the Week screen when `APK` is higher than theirs and the release exists. The `weekly-cooking.apk` in the root is version 0.2.0. It stays only so that old links keep working.

## Android app

The `android/` folder opens the same site full screen (a Trusted Web Activity) and adds Weekly Cooking to the share menu. When you share a recipe, the phone reads the page and passes it to the app. Since 0.2.0 it accepts pictures too.

To build it yourself, set `ANDROID_HOME` and run `./gradlew :app:testReleaseUnitTest :app:assembleRelease` inside `android/`. To sign it, create `android/signing.properties` with `storeFile`, `storePassword` and `keyAlias`.

- **Always use the same keystore.** With another one, the app can't update and has to be uninstalled first.
- The app reports its `versionCode` by opening the site with `?apk=`. Versions before 0.2.0 don't: the site recognises them by the referrer and counts them as 2.
- To hide the address bar, `.well-known/assetlinks.json` in the `nkallergis.github.io` repo must contain the key's SHA-256 fingerprint. That repo also needs `.nojekyll`.

## Authorizing Android phones

During 2027 Google is extending its checks on apps installed from outside the Play Store to all countries. The app is registered in a free limited distribution account in the [Android Developer Console](https://android.google.com/developerconsole/developers), with its package name and the signing key's SHA-256.

1. **Devices** → **Add device**.
2. Scan the QR code with the phone you want to add, and accept.
3. Wait for "Checking authorization code" to become "Authorized".

- The limit is 50 phones. A removed phone still counts for 30 days.
- iPhones, and anyone using the app in a browser, don't need this.
- If the signing key changes, add the new one too: **Package names** → the app → **Keys**.

## Homes and invitations

Each home has its own plan, shopping list, meals, sources and calendar. No home can see another's data.

| Who | What they can do |
|---|---|
| Admins: the emails in the rules | Always belong to the original home. Can open new homes. |
| Members of a home | Invite and remove people in their own home. |
| Everyone else | Only see the sign-in screen. |

- An invitation is a `people/<email>` document with the `home` and who sent it. No email is sent, so tell the person to open the app.
- Each email belongs to one home. To move someone, remove them from the old one first.
- Removing someone ends their access but doesn't delete the home's data. Inviting them again under **Other homes** opens a new, empty home. The old one stays in Firestore, under `homes`.
- To change the admins, change the emails in the Firestore rules → Publish.
- All homes share Firebase's free quota.
- Whoever owns the Firebase project can read every home's data in the console. AI keys aren't there: they stay on each phone.

## Backups

The JSON file contains all five collections, **without the AI keys**. Keep it private: it includes the calendar id, which for Google is often an email address.

Restoring first shows how many items you have now and how many you will have. It then:

- Replaces all five collections for everyone in the home, and deletes whatever isn't in the file. Nothing is merged.
- Doesn't touch the AI key on each phone.
- Doesn't touch the access rules, Google Calendar events or each device's theme.
- Can be undone only while the message is showing, about 8 seconds.

Anything unrecognised is skipped, and the app says how many items are missing. **Every new data field must also be added to `CLEAN` in `backup.js`**, or it is lost when restoring.

## How it's built

Static files, with no build step.

| File | Purpose |
|---|---|
| `app.js` | Screens and actions |
| `store.js` | Storage and sync: Firestore or local |
| `logic.js` | Weeks, suggestions, leftovers, shopping list |
| `alternatives.js` | Similar recipes, reading ingredients from text |
| `ai.js` | Reading a recipe with Gemini, Claude or ChatGPT from a link, text, YouTube video or picture |
| `icons/` | Web and home screen icons. The Android ones are in `android/app/src/main/res`. If the drawing changes, change both and increase `APK` |
| `backup.js` | Creating, checking and cleaning the backup file |
| `upgrade.js` | Adds links, ingredients and steps to the starter meals in existing homes when `SEED` increases |
| `version.js` | App version (`VERSION`) and Android version code (`APK`) |
| `calendar.js` | Sending to Google Calendar |
| `today.js` | Alternatives on today's card and what's missing for them |
| `discover.js` | Which recipes Discover shows, links in pasted text, and the reading queue kept on each phone |
| `fridge.js` | "What's in my fridge?": finding meals by ingredients |
| `timer.js` | Finding times in the steps, timers |
| `art.js` | Drawings of the meals, made from category and ingredients |
| `seed.js` | Starter meals, written to the database only the first time |
| `sources.js`, `sources-en.js`, … | `PLACES`: the suggested sources for each language. A new home starts with none. The ready-made recipe links are read from these files, loaded only for the languages a home uses, not from the database, so new ones reach every home with the next version. One line per recipe, `Title\|path`, under its category; a leading `*` means quick (about 30 minutes or less) |
| `theme.js` | Theme and colour, per device. Material uses 16 tones per colour (`TONES`); `MainActivity.java` sends the wallpaper ones in the same order, after `#you=` |
| `themes/` | Backdrops of the themes. A new theme needs an entry in `SKINS` (`theme.js`), its colours in `style.css`, an SVG here and in `sw.js` (unless it is `plain`), and its name in `lang-*.js` |
| `lang.js` | Language, per device. Each text's key is the Greek text itself: `t('Ψώνια')` |
| `lang-en.js`, `lang-fr.js`, … | Translations of the menus |
| `seed-en.js`, `seed-fr.js`, … | The starter meals and known ingredients in each language |
| `steps-el.js`, `steps-en.js`, … | The steps of the starter meals, one per line |
| `avoid.js` | What a home doesn't eat (`settings/main.avoid`), recognised from names and ingredients. Not an allergy check |
| `foods.js` | Recipe language of a home (`settings/main.food`, Greek if missing), and recognising ingredients that aren't written in Greek |
| `sw.js` | Offline support. Add every new file to its `FILES` list |
| `vendor/firebase.js` | The Firebase SDK in one file |
| `ci/release.sh` | Checks, builds and publishes a release |

Code comments are in Greek.

**New language:** copy `lang-en.js`, `seed-en.js`, `steps-en.js` and `sources-en.js` (to `lang-nl.js` and so on, for example) and translate the values. Add the language to `ALL` in `lang.js`, to `TR` in `seed.js`, to `FOOD_LANGS`, `WORDS` and `KIND` in `foods.js`, to `PLACES` in `sources.js`, to `one` in `logic.js` and to `FILES` in `sw.js`. Check it with `node test-lang.mjs nl`, and add it to `tests/foodlang.cjs`. For the Android share screen, also create a `values-nl/` folder; that needs a new APK. Categories, aisles and units are stored as Greek keys in every language. Calendar titles are written in the home's recipe language.

### On each phone only

In the browser's storage (`localStorage`): `cooking-ai` (AI choice and keys, for the account that entered them; removed on sign-out), `cooking-queue` (recipes waiting to be read), theme and language.

### Data

Everything is in Firestore, under `homes/<home>/`. The original home is `homes/home/`.

| Collection | Contents |
|---|---|
| `meals` | Meals and ingredients, with quantities for 2 servings (sweets: the whole batch) |
| `weeks` | One document per week. Its id is the Saturday's date |
| `extras` | Items added to the shopping list by hand |
| `sources` | Recipe sources |
| `settings` | Shared settings, calendar |

Fields whose names don't explain them:

| Field | Values |
|---|---|
| `settings/main.intro` | `0` new home that hasn't finished the setup, `1` done. Missing means an older home |
| `settings/main.sites` | `'<ai> <site>'`: pages that AI couldn't read, or `['ok']` once it reads one. Three pages pause the site |
| `meals.like` | `1` favourite, `0` normal, `-1` not again. Missing means normal |
| `meals.steps` | Text, one step per line |
| `weeks.days.*.portions` | Servings for that day only (0 = Saturday). Empty = the shared setting. They stay with the day when its meal changes or moves |
| `weeks.checked` | Key `ingredient\|unit`, value the quantity bought or `false`. If more is needed later, the ingredient returns to the list |
| `weeks.need` | Ingredients that ran out, added to that week's list only |
| `settings.ai`, `settings.aiKey`, `settings.aiKeys` | Only up to 1.4, when AI keys were shared. Each phone that opens a newer version copies the keys it doesn't have (`adopt` in `ai.js`) and then deletes these fields |
| `meals.tried` | The link that was read and had no steps, so it isn't read (and charged) again |
| `meals.keep` | "Keep as it is": don't list this incomplete meal for cleanup |
| `settings.staples` | Per ingredient: its name if you always have it, `false` if not. If missing, anything in the "Ντουλάπι" (pantry) section counts as at home |

In the keys, an ingredient is its name without accents and with singular and plural merged (`canon` in `logic.js`), so "λεμόνι" and "λεμόνια" are one. Ticks saved in the older form, with the name as typed, still work.

Each meal in the calendar has a hidden `titrome` tag. The app only changes or deletes events with that tag. The link in its description is `?cook=` and the date; the Android app opens it because it is verified for this address (`assetlinks.json`).

## Tests

**Quick, logic only:** `for t in test*.mjs; do node $t || break; done`

**Everything, in a browser:** the `tests/` folder opens the app in a headless browser and checks usage, appearance, sharing and sync between two phones. Firebase is a local emulator, and the calendar and AI are fake, so real data is never touched. You need Node and Java 21.

```
cd tests
npm ci && npx playwright install chromium   # first time only
npm test                                    # or only some: node run.cjs share safety
```

They also run on every push and pull request. If a test fails there, its pictures are in the run's **screenshots** artifact.

| Name | What it checks |
|---|---|
| `features` | Older data, sweets, links, pasting and sharing the list |
| `planning` | Search, favourites, moving meals, servings per day |
| `safety` | Undo, warning before deleting, picking a day for a new meal |
| `shopping` | Merging ingredients, older ticks, "Already at home" |
| `cooking` | Cooking screen, photos, filling in with AI, new APK message |
| `backup` | Backup, restore, broken files |
| `alternatives` | Similar recipes, sources, converting ingredients |
| `share` | Sharing a recipe, and AI |
| `look` | Themes, colours, contrast, small screens |
| `foodlang` | Homes in other languages: starter meals, changing the recipe language, AI, and the main screens at 320px |
| `lang`, `lang-dark` | Language choice, every screen in English, Greek values in the database |
| `home` | Today first, past days, drawings, category filter, settings sections |
| `ais` | Choosing an AI, each key sent only to its own company, the test button, running out of credit |
| `intro` | Setting up a new home, homes without sources, getting cards from another site with AI |
| `themes` | Themes with a backdrop: contrast, choosing one, small screen |
| `filter` | Filtering meals by source, deleting unread recipes from the queue and Meals |
| `pause` | Pausing a site the AI can't read, and starting again |
| `callink` | Opening a day's recipe, at its ingredients, from its calendar link |
| `today`, `fridge`, `timer`, `steps`, `swipe`, `discover` | Today's alternatives, finding meals by ingredients, cooking timers, cooking step by step, swiping between weeks and clearing one, discovering recipes and reading many links |
| `sync` | Two phones, offline, access, calendar, upgrading an old database, restore. Also runs `rules` and `homes`: access rules, invitations, separate homes |
| `test`, `test-alt`, `test-cal`, `test-ai`, `test-backup`, `test-lang`, `test-fridge`, `test-today`, `test-timer`, `test-discover`, `test-foods`, `test-avoid` | The quick ones, in the root folder |

- The site is served on port 8123. If it's taken: `PORT=8200 npm test`. `sync` always needs 8080 and 9099 too, so it can't run twice at once.
- To add a test, start from `page.cjs`: it opens a phone with the starter meals, local storage and a fixed date. Then add it to `run.cjs`.
- The real AI services, the real Google sign-in and installing the APK aren't tested automatically. Try them on a phone before each release.
- The README pictures are made with `node run.cjs screenshots`.

Pictures of each screen are saved in `tests/shots/`. The Android app's own tests run as part of its build.

## Updating the Firebase SDK

`vendor/firebase.js` is built from `vendor/firebase.src.js`, in a folder with `firebase` and `esbuild` installed:

`npx esbuild firebase.src.js --bundle --minify --format=esm --target=es2020 --legal-comments=none --outfile=firebase.js`
