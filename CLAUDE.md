# CLAUDE.md: Hinabi

## 1. Product

**Hinabi** (subtitle: Pinoy Daily Planner) is a mobile-first, local-first digital planner for Google Play and the Apple App Store. It should feel like a real paper planner that you decorate, and it should understand Filipino daily life: sahod, petsa de peligro, bayarin, ulam, and palengke.

**One-line test for every feature:** Does it make the planner feel more like paper, or does it make Pinoy daily planning easier? If neither, leave it out.

### Principles

1. **Useful for free.** Core daily, weekly, and monthly planning is never behind a paywall.
2. **Works offline.** Every Phase 1 feature works in airplane mode with no account.
3. **Fast on ordinary phones.** Cold start under 2 seconds and 60fps sticker gestures on a mid-range Android device.
4. **Warm, never guilt-tripping.** Unfinished tasks are normal.
5. **Ready to grow.** Entitlements, backup, and calendar sync stay modular.

### Name

* **Hinabi** means "woven". The idea is that you weave your day together.
* It is a working name until store and trademark checks are done. Keep the display name in one config file.
* Do not register a bundle ID or package name, or create an EAS project, until I confirm the name is final.
* The old name was TalaPH, dropped because of the Tala loan app. Do not use it in the app, code, or assets. The local folder may still use the old name.

### Inspiration and originality

The reference is the general experience of *Artful Agenda*: a paper-like planner with covers, handwriting-style fonts, stickers, lists, and daily, weekly, and monthly views.

Do not copy its artwork, covers, stickers, icons, copy, or exact screen layouts. All Hinabi assets must be original or properly licensed.

| Paper planner idea | Hinabi version |
|---|---|
| Covers | Banig, capiz, solihiya, and sari-sari store inspired designs |
| Stickers | Kape, taho, jeepney, tsinelas, sahod, bayad na, pahinga |
| Daily priorities | Big 3, with a no-guilt move to tomorrow |
| Meal planning | Ulam box with quick chips |
| Lists | Bayarin, Palengke, and custom lists |
| Calendar markers | PH holidays, Sahod, and Petsa de Peligro |

## 2. Phase 1 Scope (MVP)

### Navigation

Four tabs: `Today`, `Week`, `Month`, `Lists`. Settings opens from the header.

**One rule for the whole app:** up and down changes the date. Left and right changes the tab.

* Swiping left or right moves between the tabs in tab bar order. The page follows the finger, and the tab bar still works.
* Tab swipes and day changes are off while a sticker is selected or a sheet is open.
* Tab swipes must never interfere with sticker dragging, vertical scrolling, or the Week swipe.

Today is the home screen.

### Cover and welcome

* **Cover:** shown full screen on a fresh app launch, with a name plate: "Hinabi" and, if set, "Planner ni [name]". It swings open from the left to reveal Today in under 1 second, and a tap skips it. Never show it when returning from the background. With reduced motion, use a simple fade.
* **Welcome, first use only:** (1) the cover, "Habiin natin ang araw mo.", and "Simulan"; (2) an optional name; (3) payday: 15 at 30, 5 at 20, Iba pa (one or two days of the month), or "Laktawan muna". It ends with the cover opening to Today. Screens 2 and 3 have a back button.
* **Settings** edits the name, payday, and Petsa de Peligro.
* **No payday set:** Today shows "Ilagay ang araw ng sahod" instead of the payday summary. Tapping it opens Settings.
* **Saved with AsyncStorage:** only welcome completed, name, payday choice, the weekend and holiday switch, the Petsa de Peligro switch and its number of days, and whether the Month legend is shown. Load them before showing anything. If one of the first four is missing or broken, show the welcome. The others fall back to their defaults: on, 3 days, and shown.
* "Ulitin ang welcome" in Settings clears those saved values only. It never touches planner data. It is temporary. Remove it before release.

### Today

* **Big 3:** maximum of 3 priorities, with one-tap "Move to Tomorrow". If tomorrow already has 3, let the user choose what to replace or cancel.
* **Time Blocks:** hourly slots with manual entry.
* **Ulam:** quick text plus chips for almusal, tanghalian, merienda, and hapunan.
* **Tubig and Kape:** tap counters with undo.
* **Changing the day:** Today scrolls normally. Pulling up past the bottom opens the next day, and pulling down past the top opens the previous day. Small arrow buttons beside the date do the same. A new day opens at its top.
  * It takes at most two swipes: one to reach the edge, then one pull. Any new touch at the edge counts. The swipe that scrolls to the edge never changes the day, no matter how fast.
  * At the bottom, a pull needs about 70dp of finger travel, or a quick, short flick. At the top it needs about 120dp and a flick never counts, because every day opens there. The two distances are `PULL_AT_BOTTOM` and `PULL_AT_TOP` in `src/components/swipe.ts`. Moving back before releasing cancels it.
  * The page stretches with gentle resistance. On release it carries on from there at the finger's speed, and the next day slides in right behind it with no bounce, flash, or jump. For the next day both move up, and for the previous day both move down. The arrows use the same slide. With reduced motion, use a quick fade.
  * The days on each side are always rendered before they move. Do not use the system bounce on Today, since it fights this slide.
  * The hint shows as soon as the pull starts and grows clearer. Show "Hilahin pa para sa bukas" or "Hilahin pa para sa kahapon", then "Bitawan" when ready. Use the day name when not on today.
* **Sticker layer:** add, drag, pinch-resize, rotate, reorder, and delete.

### Week and Month

* **Week** is a planner spread: the whole week on one screen, 2 columns by 4 rows, Linggo to Sabado left to right, then down. The 8th box is "Buod ng linggo": unpaid bills due and unfinished Big 3 that week.
  * Each box shows the full day name and date, Sahod, Petsa de Peligro, and holiday labels, then Big 3, time blocks, and bills. Only whole lines that fit are shown, with "+2 pa" beside the date for the rest.
  * Today has a border and the label "Ngayon". Petsa de Peligro days have a gentle highlight.
  * The date range uses "-": "Enero 10 - 16, 2027", "Marso 28 - Abril 3, 2027", "Disyembre 27, 2026 - Enero 2, 2027". Screen readers say "hanggang".
  * Swipe up for next week and down for the previous week. Arrow buttons beside the date range do the same, with a "Ngayon" button when away from this week.
  * Week is read-only. Big 3 items show small done and not-done marks that cannot be tapped. Tapping anywhere in a day box opens that day in Today, where items are marked done.
  * Each item takes one compact line at 15pt text, so all 3 Big 3 items fit on a normal phone. Screen readers hear every item in the box, including hidden ones, and whether each Big 3 is done.
  * When larger system text makes the boxes too small, Week becomes a scrollable one-column list that changes weeks with the arrows only.
* **Month** is one month on one screen, Linggo to Sabado, with 4 to 6 rows. It is read-only.
  * The first day is set separately for each view: `WEEK_STARTS_ON` in `src/domain/week.ts` and `MONTH_STARTS_ON` in `src/domain/month.ts`.
  * Swipe up for the next month and down for the previous one. The header is the same as Week, with the full month and year.
  * Small shapes show what a day has: circle for "May plano" (Big 3 or time blocks), filled square for "May babayaran" (something is still unpaid), outlined square for "Bayad na lahat" (every bill that day is paid), diamond for "Sahod", triangle for "Holiday". Petsa de Peligro has a gentle highlight with a dashed edge. A legend explains them. Hiding it is remembered, and a small link shows it again.
  * Tapping a date opens a small sheet with its full date, Big 3, time blocks, bills due, sahod, and holidays. The date stays visible above the sheet, and another date can be tapped while it is open. "Buksan ang araw" opens the date in Today.
* Stickers are editable on the daily sheet only.

### Pinoy Context Engine

* **Sahod:** `15/30`, `5/20`, or custom paydays.
* **Petsa de Peligro:** a gentle highlight before the next payday. "Ipakita ang petsa de peligro" in Settings turns it off everywhere, including the legend and screen reader text. Sahod markers stay.
* **Bayarin:** due day, optional amount, monthly recurrence, paid status, and local reminders.
* **Bago Mag-Sahod:** total of unpaid bills due before the next payday. Show how many bills have no amount.
  * Bayarin wording, with the real next payday: "Itabi muna: ₱3,499", then "Para sa 2 bayarin bago ang sahod sa Enero 15". Groups: "Bayaran bago ang Enero 15" and "Sa sahod na".
  * Today wording: "Itabi muna: ₱3,499 (2 bayarin, 1 walang halaga)" on the second line of the payday summary.
* **Palengke:** grocery checklist with a "Copy to Messenger" plain-text formatter. Tap the box to check an item off, or its text to edit or delete it.
* **PH holidays:** bundled with the app, with a visibility toggle.

### Personalization

* 1 cover, 1 starter sticker pack, and 2 handwriting-style fonts plus a plain readable font.
* Every font must support `₱`, `ñ`, and `Ñ`.

### Data safety

* Manual backup to a file and restore from a file through the system share sheet and file picker.

### Out of scope for Phase 1

Accounts, cloud sync, calendar sync, purchases, ads, image export, widgets, handwriting or stylus input, AI features, and social features. Do not add these without asking.

## 3. Free and Pro

Phase 1 ships with free features only. Keep an entitlement stub so Pro can be added later.

| | Free | Pro (Phase 2 onward) |
|---|---|---|
| Today, Week, Month | Yes | Yes |
| Bayarin and Palengke | Yes | Yes |
| Custom lists | 2 active | Unlimited |
| Covers and stickers | Starter set | All standard packs |
| Backup file and restore | Yes | Yes |
| Cloud backup and calendar sync | No | Yes |
| Image export | Watermarked | Clean |

* Bayarin and Palengke do not count toward the custom list limit.
* Never delete or lock access to a user's existing data when Pro ends.
* Pricing ideas to validate: ₱199 to ₱299 per year, and ₱29 to ₱49 per one-time pack.
* Ads, if added, must never appear on the Today sheet or interrupt planning.

## 4. Tech Stack

* **App:** React Native, Expo, strict TypeScript, Expo Router
* **SDK:** latest stable Expo SDK at project setup, then pinned (SDK 58 as of December 2026). Do not use beta SDKs.
* **Storage:** `expo-sqlite` for user data, `AsyncStorage` for small preferences only
* **Gestures:** `react-native-gesture-handler` and `react-native-reanimated`
* **Reminders:** `expo-notifications`, local notifications only
* **Builds:** EAS Build (`.aab` for Android, `.ipa` for iOS)
* **Phase 2:** Supabase, RevenueCat, Google Calendar OAuth

Install native and Expo packages with `npx expo install`. Before adding a dependency, confirm it supports the pinned SDK and the New Architecture, and explain why it is needed.

## 5. Architecture

```text
src/
  app/            Expo Router screens, kept thin
  features/       today, week, month, bills, palengke, lists, stickers, settings, welcome
  domain/         pure TypeScript: dates, payday, bills, holidays, messenger
  data/           SQLite client, migrations, repositories, backup
  entitlements/   useEntitlements()
  theme/          colors, typography, spacing, paper textures
  i18n/           UI copy
assets/           covers, stickers, fonts, holiday data
```

* `domain/` must not import React, React Native, or Expo.
* Screens and components access SQLite only through repositories.
* Check Pro access only through `useEntitlements()`. Never call a billing SDK from UI components.
* Keep user-facing text in `i18n/`, not inside components.

## 6. Data Rules

* Use UUID primary keys, plus `createdAt`, `updatedAt`, and `deletedAt` on user data.
* Store calendar dates as local `YYYY-MM-DD` strings. Never derive a planner date from a UTC timestamp.
* Store money as integer centavos.
* Track payments per bill and billing period. Do not use one `paid` flag on the recurring bill.
* Store sticker transforms as `xRatio`, `yRatio`, `scale`, `rotation`, and `zIndex`, relative to a fixed-aspect-ratio page.
* Save a sticker transform when the gesture ends, not on every frame.
* Migrations are explicit, versioned, and transactional. Never edit a migration that has shipped.
* Backup files include a schema version. Validate the whole file before restoring, and never leave a partial restore.

## 7. Pinoy Logic Rules

### Payday

* If a payday does not exist in a month, use the last day of that month.
* If a payday falls on a weekend or a regular or special non-working holiday, move it to the previous working day. Users can turn this off.
* Petsa de Peligro is the 3 days before the next adjusted payday by default. Users can choose 1 to 7 days, or turn it off.
* Use one function for adjusted paydays so all views always agree.

### Bills

* A bill due on the 29th, 30th, or 31st uses the last day of shorter months.
* Editing a recurring bill does not change past payment records.
* Schedule reminders in a rolling window and refresh them when the app opens or a bill changes. iOS limits pending local notifications.
* Ask for notification permission only when the user turns on a reminder. Bills must still work if it is denied.

### Holidays

* Types: `regular`, `special_non_working`, `special_working`.
* Each entry stores its date, name, type, source proclamation, and `isTentative`.
* Use Proclamation No. 1427, s. 2026 as the source for 2027. Check every date against the official text.
* The 2027 dates in `src/domain/holidays.ts` match news lists but are not yet checked against the official text. Do this before release.
* Eid'l Fitr and Eid'l Adha are proclaimed separately. Mark them tentative until then, and do not use tentative dates to move paydays.

## 8. Design and Voice

### Chosen direction: Banig

Plans are dyed strips woven into the page. `design/directions.html` is the visual reference.

* **Colors:** Straw `#E8E4C8` (background), Talong `#3B1F3A` (text and tab bar), Magenta `#AE2159`, Dahon `#3D6838`, Ube `#663B82`, Dilaw `#E0A02A`
* **Fonts:** Shantell Sans for headings and entries, Alegreya Sans for labels and controls. The second handwriting font is still to be chosen.
* **Paper:** pandan straw with a fine woven emboss
* **Cover:** stepped diamond banig weave with a plain name plate
* **Today header:** one woven band at the top. Do not add more patterns to this screen.
* **Date:** the full day name large, with the full date smaller below it: "Miyerkules", then "Enero 13, 2027". Both lines open the date picker.
* **Day and month names:** never abbreviate them in Tagalog anywhere in the app. Always write Lunes to Linggo and Enero to Disyembre in full. The only exception is the Month column headers, which use the English letters S M T W T F S, starting on Sunday. Screen readers hear the full Tagalog names.
* **Payday summary:** two lines at most. Tapping it opens Bayarin.
* **Big 3:** solid dyed strips with woven ends. This is the only section with solid strips.
* **Time blocks:** straw background, thin colored woven edge, dark text
* **Tubig and Kape:** counters that fill like woven cells

### General rules

* Warm paper background, subtle grain, soft shadows, and enough white space to feel calm.
* Filipino details should be subtle and specific. Avoid tourist-poster clichés and flag colors everywhere.
* Decoration must never make text hard to read or cover a control.
* Tap targets are at least 48dp. Support screen readers, larger system text, and reduced motion.
* Never use color alone to show paid, overdue, or Petsa de Peligro.

Use natural, light Taglish. Keep Settings, errors, backup, and permission text especially clear.

| Use | Avoid |
|---|---|
| "Bukas na lang? Okay lang." | "You failed to finish 2 tasks." |
| "May 3 bayarin bago mag-sahod." | "Warning! Bills are piling up!" |
| "Wala pang plano. Simulan natin sa isa." | "You have not planned anything today." |

Never joke about a user's lack of money, debt, or missed payments.

## 9. Build Order

### Current phase: UI/UX first

* Permanent save is done, and now comes before Week and Month. Big 3, time blocks, ulam, Tubig and Kape, stickers, bills, payments, and Palengke items are in SQLite.
* There is no sample data. New screens use the saved data through hooks and repositories, with a friendly empty state.
* Every change is saved before the screen shows it. If the database fails to open or save, say so clearly. Never erase or reset data automatically.
* Do not build reminders, backup, or cloud sync yet.
* The visual direction is Banig (Section 8). Update the Banig preview in `design/directions.html` and get my approval before setting up Expo.
* Order: project setup, theme and core components, Today, the sticker prototype, Lists, permanent save, Week, Month, then Settings. The sticker prototype now comes before the Lists screen, and it still needs a test on a real Android phone.
* Stop after each screen for my review.

### After I approve the UI

Continue with the steps below. Skip work that is already done, including SQLite and its migrations. Finish and verify each step before starting the next.

1. Project setup, theme tokens, navigation shell, and SQLite migrations
2. Sticker prototype tested on a real mid-range Android device
3. Payday, holiday, and bill logic with unit tests
4. Today sheet without stickers
5. Bayarin, Bago Mag-Sahod, and reminders
6. Palengke, custom lists, and Copy to Messenger
7. Week and Month views
8. Production sticker layer, cover, and fonts
9. Backup and restore
10. Accessibility, performance, privacy policy, and store release preparation

## 10. Roadmap

* **Phase 2 (v1.1):** RevenueCat purchases, Supabase cloud backup, remote holiday updates, Google Calendar two-way sync, image export
* **Phase 3 (v1.2):** local artist sticker and cover drops, home-screen widgets, shareable story templates
* **Ideas to validate first:** 13th month planner, paluwagan tracker, Ber months countdown

## 11. Working Rules for Claude Code

* Work on one build step at a time, in small and verifiable increments.
* For work that touches several files, share a short plan before coding.
* Ask before changing scope, the database schema, a core dependency, or a rule in this file.
* Do not add sample data to the app. State clearly what is missing or unfinished.
* Preserve user data and offline behavior in every change.
* Never commit secrets, signing keys, or `.env` files.
* This is a Windows PC without Python. Never try Python. Use the built-in file editing tools for edits, and Node only when a script is truly needed.
* My test phone is an iPhone with Expo Go. No Android phone is available yet.

### Commands

Update these if the project scripts change.

```bash
npx expo start          # run the app
npx tsc --noEmit        # type check
npx expo lint           # lint
npm test                # tests
npx expo-doctor         # dependency and config check
```

### Definition of Done

All checks apply, including data persistence.

* Type check, lint, and tests pass.
* The feature works in airplane mode, and its data survives an app restart.
* Domain logic is tested for February, leap years, year-end, weekends, and holidays when relevant.
* Empty, long-text, and error states are handled.
* The layout works on a small Android phone and a current iPhone size.
* Report what changed, how it was checked, and anything not tested.
