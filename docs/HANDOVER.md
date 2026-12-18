# Running Dhafra Dock: the handover guide

Everything one person needs to keep Dhafra Dock running after the hackathon, or to hand it to a Liwa partner. No coding is needed for any step here.

## What runs where

| Part | Where | Cost |
|---|---|---|
| The app | GitHub Pages, from the `app/` folder of this repo | Free |
| Accounts, requests, reviews, photos | Firebase project `dhafra-dock` (Authentication + Cloud Firestore), Spark plan | Free: 1 GiB stored, 50,000 reads and 20,000 writes a day |
| Who can read and change what | `firebase/firestore.rules`, published in the Firebase console | Free |
| Settings: places, suggested prices, festival dates, tyre points, offers, points | The top of `app/app.js` | Free |
| All English and Arabic text | `app/i18n.js` | Free |
| The demo for showing the app (`app/?demo`): two sample businesses, saved only in that browser, never in Firebase | `DEMO_HOSTS` near the top of `app/app.js` | Free |

Payments never go through the app: visitors pay each business directly.

## Every week (about 30 minutes, team members take turns)

1. **Open the app** and make sure it loads, signs in, and shows the price lists.
2. **New businesses:** call each new business once, check that its place and prices make sense, and that storage businesses have a licence.
3. **Reviews:** read new reviews. Reviews can't be edited by us, but if a review breaks the law or shares private details, delete that request in the Firebase console (Firestore → the request → delete).
4. **Messages:** answer anyone who contacted the team on WhatsApp.
5. **Usage:** Firebase console → Firestore → Usage. If daily reads stay above about 35,000 (70% of the free 50,000), plan the change in "When it grows" below.

## Every month

1. Profile → **Activity summary** → **Download activity (CSV, no names)**.
2. Save it in `proof/` as `activity-YYYY-MM.csv` and commit it. This is how we show impact: requests, finished jobs, average rating and income for local businesses.

## Common changes

| To change | Do this |
|---|---|
| Festival dates for next season | `app/app.js` → `FESTIVAL: { start: '…', end: '…' }` |
| A new place, or a real tyre point | `app/app.js` → `LOCATIONS` or `TYRE_POINTS` (English name, Arabic name, latitude, longitude) |
| Suggested starting prices | `app/app.js` → `STORAGE_DAY_AED`, `PLANS`, `TYRE_PRICES`, `RESCUE_PRICES` (each business still sets its own) |
| The team WhatsApp number | `app/app.js` → `TEAM_WHATSAPP`, digits only, e.g. `9715XXXXXXXX` |
| Any text, in English and Arabic | `app/i18n.js` (change both languages) |
| After changing any app file | Raise the number in `app/sw.js` (`dhafra-dock-v10` → `v11`) so phones load the new version |
| After changing `firebase/firestore.rules` | Firebase console → Firestore → Rules → paste the file → **Publish** |

Edit a file on GitHub with the pencil icon, then **Commit changes**. GitHub Pages updates the app within a few minutes.

## When it grows

| Sign | Change |
|---|---|
| Daily reads near the free limit | Load only the requests for the user's own area instead of every request |
| More businesses join | Turn on SMS checks for phone numbers, and show a business's number only after a booking |
| Costs appear | Move to Firebase's pay-as-you-go Blaze plan, covered by a small monthly fee from busy businesses or a local sponsor; visitors stay free |

## Handing it over to a partner

1. GitHub: **Settings → Collaborators** → add the partner, or transfer the repo.
2. Firebase: **Project settings → Users and permissions** → add the partner as Owner.
3. Give them this guide. Nothing else is needed.

## Safety

Recovery is not an emergency service. The app tells people to call **999** (police) or **998** (ambulance) first if anyone is hurt. Keep that message in every version.
