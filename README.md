<img src="icons/icon-192.png" alt="" width="96" height="96">

# Weekly Cooking

Decide what to eat this week and what to buy for it. The plan and the shopping list are shared: when one of you changes something, everyone in the home sees it right away.

| Week | Shopping | Cooking |
|---|---|---|
| ![The week's plan, one meal per day](docs/screenshots/week.png) | ![Shopping list grouped by supermarket section](docs/screenshots/shopping.png) | ![Cooking screen with ingredients and steps](docs/screenshots/cooking.png) |

| Pick a meal | Similar recipes | Dark theme |
|---|---|---|
| ![Choosing a meal for a day](docs/screenshots/day.png) | ![Similar recipes from your own meals and favourite sites](docs/screenshots/similar.png) | ![Meal collection in the dark theme](docs/screenshots/meals-dark.png) |

The app is in English, French, German, Greek, Italian, Portuguese and Spanish, and follows your phone's language. A new home gets its starter meals in the same language.

## Install

You need an invitation. Ask someone who already uses the app to invite your Google account.

- **Android:** open the [latest release](https://github.com/nkallergis/weekly-cooking/releases/latest), download the `.apk` file, open it and allow the installation. Android warns you because the app doesn't come from the Play Store.
- **iPhone:** open the [app page](https://nkallergis.github.io/weekly-cooking/) in Safari → Share → **Add to Home Screen**.
- **Computer:** open the same [page](https://nkallergis.github.io/weekly-cooking/).

Tap **Sign in with Google**. You only do this once.

## Set up a new home

The first person to open a new home gets a short setup. You can skip any part of it and come back later, from the Week screen or the bottom of Settings.

1. **Recipe language and servings.** You already have 48 meals, with ingredients and steps, in your language.
2. **What you don't eat,** such as pork, seafood or spicy food. The app won't suggest it. This goes by names and ingredients, so for allergies always check the recipe.
3. **Where recipes come from.** Pick 2-3 sites. They're grouped by language, with yours first.
4. **Swipe.** Keep the recipes you like, right for yes and left for no.
5. **Plan our week** fills the empty days, and the shopping list follows.

You don't need an AI key for any of this. With one, the ingredients and steps of the recipes you keep are filled in too.

## Week

Today's meal comes first, and the rest of the week is below it. The week starts on Saturday. Use the arrows to move between weeks.

- **Change week:** swipe left or right anywhere on the page, or use the arrows. On today's card, swiping shows other ideas instead.
- **Clear a week:** press and hold the dates at the top. You can undo it right after.
- **Fill the empty days** suggests meals, avoids what you ate recently and prefers meals that share fresh ingredients, so less is left over.
- **Change a meal:** tap the day, then **Choose another meal**. The circular arrow gives you a different suggestion.
- **Not in the mood for today's meal?** Swipe today's card sideways for other ideas. Nothing changes until you tap **We'll have this**. Once you tick items in Shopping, each card also estimates what's missing.
- **Move to another day:** if that day already has a meal, the two swap places.
- **Servings this day:** for when you have guests. The shopping list follows.
- **Cook it:** choose **Overview** for ingredients and steps on one screen, or **Step by step** for one step at a time in large text. Swipe or tap **Next**. Ticks and timers are the same in both, and your phone remembers the view you used last. When a step mentions a time, tap it to start a timer. Keep the app open on the screen to hear it.
- **Show similar meals:** similar recipes from your own meals and your favourite sites.
- **Leftovers:** when a batch meal covers another day, the shopping quantities grow to match.
- **Not cooking?** When you choose a meal, tap **Something else** and write anything you like, such as "Dinner with friends".

Deleted something by mistake? Tap **Undo** right away.

## Shopping

The week's ingredients appear on their own, grouped by supermarket section. Each ingredient is listed once, with the total.

- Tap an item when you've picked it up. This works without a signal too.
- Use **Add something else** for anything the house needs. If you paste a whole list, each line becomes its own item.
- **What do you always have?** Whatever you select stays off the list. When something runs out, open **Already at home** and tap **Ran out**.

## Meals and new recipes

- **Discover:** in **Meals**, tap **Discover** and swipe through recipes from your active sources, right to keep and left to skip. About four out of five are marked **Quick**, around 30 minutes or less. The ones you keep go straight into Meals. Skipped recipes stay hidden for your whole home, until you've seen them all and ask for them again.
- **Choose your sites:** Settings → **Recipe sources** → **Suggested sources by language**. You can also add any other site. With an AI key, tap **Get cards** and the AI looks for recipes there; with Claude or ChatGPT that's a small charge each time. Without a key, another site only gives you a Google search.
- **Many links at once:** open **New meal** or **Discover**, tap **Paste many links** and paste a whole note.
- **From your phone (Android):** on any recipe you like, tap **Share → Weekly Cooking**.
- **From anywhere:** in **Meals**, tap **New meal** and paste the recipe link.
- **From a picture:** in the same place, tap **From a photo or screenshot**, or share the picture to the app.

AI fills in the name, category, ingredients and steps. It can make mistakes, so check them before you tap **Save**. You can then pick a day for the meal. If it can't read the page, which is common with Instagram and TikTok, copy the ingredients into **Paste ingredients from a recipe**.

With **Discover** and **Paste many links**, recipes are read one by one while the app is open on that phone, and saved without asking you first, so look over the amounts later. Meals in your plan, from today on, are read first. The line in Meals shows how many are left: tap it to see why they're waiting, or to use **Try now** and **Retry all**. If you reach the free AI limit, reading continues later.

> **Recipes belong to their creators.** Weekly Cooking isn't affiliated with the recipe sites. Texts and photos may be protected by copyright, and some sites don't allow reading by AI. Keep what you save for personal use, don't republish it, and follow each site's terms.

### Choosing an AI

In Settings → **Reading recipes with AI**, choose one and paste its key. The key stays only on your phone, so each person in the home adds their own:

| AI | Cost | Key |
|---|---|---|
| Gemini | Limited recipes per day without billing. The only one that reads videos | [Google AI Studio](https://aistudio.google.com/apikey) |
| Claude | Charged per recipe, usually under 1 cent | [Claude Console](https://platform.claude.com/settings/keys) |
| ChatGPT | Charged per recipe, usually a few cents | [OpenAI Platform](https://platform.openai.com/api-keys) |

A Claude or ChatGPT subscription isn't enough on its own: you need an API key, which is billed separately. Set a monthly spending limit there. What the AI reads is saved for the whole home, so one key is enough to get started. Signing out removes the key from your phone, and so does clearing the browser's data. When a recipe can't be read, tap **✕** in the queue to choose whether to keep it in Meals or delete it there too. If three recipes from the same site can't be read, and none has worked, the app stops trying that site and marks it in your sources. Tap **Retry** on one of them to test the site again. **Test it** reads one recipe from each of your sources, so you can see which sites that AI can open. The app never switches to another AI by itself.

**What's in my fridge?** Enter or tap what you want to use up, separated by commas. Meals that use the most of it come first.

**Sources** shows only the meals from the sites you pick. It works together with the categories and the search. **No link** shows the ones without a recipe page.

Every meal gets its own drawing, based on its category and ingredients. Find a meal by name or ingredient and tap it to edit:

- **Favourite / Not again:** favourites are suggested more often, and "Not again" meals never.
- **Read what's missing with AI:** fills in ingredients or steps from the link. To do this for all your recipes at once, tap **Complete recipes with missing steps or ingredients** at the top of Meals. Only what's missing is added. Recipes the AI can't read, such as those without a link, are listed there too: keep each one as it is, delete it, or tap its name to add a link or steps.
- **Delete meal:** warns you if the meal is in the plan.

## Google Calendar

**Send to calendar**, below the week, adds the meals to your shared calendar. Only one of you needs to tap it. If the plan changes, tap **Update the calendar**.

Open a meal in the calendar and tap the **Cook it** link: the app opens straight on the ingredients of that day's recipe, with the steps right after. The link belongs to the day, so it always opens the meal that's in the plan now.

Each title starts with "Food:". To change or remove it, go to Settings → **Google Calendar** → **Text before each meal**.

The first time, Google says it hasn't verified the app. This is expected for a small private app: tap **Advanced**, continue to the app, and tick every box.

## Invite others

In Settings → **Your home**, enter the Gmail address of anyone who should see the same plan and shopping list. The app doesn't send an email, so tell them to open it and sign in with that account.

## Settings

Tap the icon at the top right, then a section to open it.

- **Only on your phone:** theme, colour, language and AI key. Besides Light and Dark there are twelve ready-made themes. Egg, Tomato and Pepper are plain, in the colours of the icon, and Automatic uses Egg or Pepper to match the phone. Material follows the style of Android: pick a starting colour or, in the Android app on Android 12 or later, the colours of your wallpaper. It comes in three versions: one that follows the phone, one always light and one always dark. The rest have a backdrop: Paper circles, Neon, Sunset, Aegean, Olive grove and Retro. **Auto** follows the phone's language.
- **Recipe language, for the whole home:** new recipes and the shopping list are written in it. The AI translates what it reads, from any site. If you change it, the starter meals you haven't edited are translated too. Your own recipes stay as they are.
- **For the whole home:** servings, the kind of meal for each day, days with little time (they get quick meals), what you don't eat, recipe sources, calendar and backup.

**Download a backup** saves your data to a file. **Restore from a file** replaces everything you have, on every phone in the home. AI keys aren't in the file, and restoring doesn't change them.

The version is at the bottom. When there is a new Android app, a message appears on the Week screen: tap it to download.

## Something not working?

| What you see | What to do |
|---|---|
| "The account … doesn't have access" | Sign in with the right Google account, or ask for an invitation. |
| A change doesn't appear | Check your connection, then close and reopen the app. |
| The Google window doesn't open | Allow pop-ups in the browser. |
| "The AI didn't respond" | Tap **Try again**. The app has already tried several times by then. |
| "The free AI limit has been reached" | Try again later, or paste the ingredients. |

---

Setup, access and technical details: [admin guide](docs/ADMIN.md).
