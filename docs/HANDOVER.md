# Running Dhafra Dock: the handover guide

Everything one person needs to keep Dhafra Dock running after the hackathon, or to hand it to a Liwa partner. No coding is needed for any step here.

## What runs where

| Part | Where | Cost |
|---|---|---|
| The app | GitHub Pages, from the `app/` folder of this repo | Free |
| Accounts, requests, reviews, photos, "Back by" plans, poster pages | Firebase project `dhafra-dock` (Authentication + Cloud Firestore), Spark plan | Free: 1 GiB stored, 50,000 reads and 20,000 writes a day |
| Who can read and change what | `firebase/firestore.rules`, published in the Firebase console | Free |
| Settings: places, suggested prices, festival dates, tyre points, offers, points | The top of `app/app.js` | Free |
| All English and Arabic text | `app/i18n.js` | Free |
| The demos for showing the app: both sides on one screen (`app/two-phones.html`, or `app/two-phones.html?stage` on a projector) and `app/?demo`. The QR code on our last slide opens `app/?try`, which goes to both sides on one screen. Samples only, saved in that browser, never in Firebase | `twoStart` and `DEMO_HOSTS` near the top of `app/app.js` | Free |

Payments never go through the app: visitors pay each business directly.

## Every week (about 30 minutes, team members take turns)

1. **Open the app** and make sure it loads, signs in, and shows the price lists.
2. **New businesses:** call each new business once and check that its place and prices make sense. Help it hang its poster: Profile → **My poster** → Save or Print, one A4 page for the gate. Ask storage businesses to show their trade licence. Once you have seen it, add the *Licence checked* mark (see Common changes).
3. **Reviews:** read new reviews. Reviews can't be edited by us, but if a review breaks the law or shares private details, delete that request in the Firebase console (Firestore → the request → delete).
4. **Messages:** answer anyone who contacted the team on WhatsApp.
   If an owner reports a problem with a vehicle, call both sides the same day. The condition record on the booking shows what they agreed at check-in. We help them talk; we don't decide who pays.
5. **Usage:** Firebase console → Firestore → Usage. If daily reads stay above about 35,000 (70% of the free 50,000), plan the change in "When it grows" below.

## Every month

1. Profile → **Activity summary** → **Download activity (CSV, no names)**.
2. Save it in `proof/` as `activity-YYYY-MM.csv` and commit it. This is how we show impact: requests, finished jobs, average rating, bookings that came from a poster and income for local businesses.

## Common changes

| To change | Do this |
|---|---|
| Festival dates for next season | `app/app.js` → `FESTIVAL: { start: '…', end: '…' }` |
| A new place, or a real tyre point | `app/app.js` → `LOCATIONS` or `TYRE_POINTS` (English name, Arabic name, latitude, longitude) |
| Riding places the app knows in both languages | `app/app.js` → `RIDE_PLACES`, for example Tal Moreeb (English name, Arabic name, latitude, longitude, and the station to get off at). A visitor can type any other place |
| The taxi from a station | `app/app.js` → `STATIONS` → `taxi`: what drivers ask to Tal Moreeb and the hours to allow (AED 50 and 1 hour from Liwa station, Khaleej Times, 11 December 2026). Ask a driver again each season. `TAXI_PHONE` is Abu Dhabi Taxi's booking number, 600 535353 |
| Places somebody stuck in the sand can choose when the phone can't find itself | `app/app.js` → `NEAR_PLACES`, for example Tal Moreeb (English name, Arabic name, latitude, longitude). The towns from `LOCATIONS` are in the list too |
| Things to bring with a vehicle | `app/app.js` → `EXTRAS`, with its text in `app/i18n.js` (`ex.…`) in both languages |
| How long before "No answer yet" shows on a call for help | `app/app.js` → `NO_ANSWER` (5 minutes) |
| A new train station | `app/app.js` → `STATIONS`: one line with the English name, the Arabic name and the places it is near. Train times are never stored: the visitor types the time on their ticket |
| The *Licence checked* mark | `app/app.js` → `CHECKED`: the business's account id (Firebase console → Firestore → `users`) and the date you saw the licence, for example `CHECKED: { 'AbC123': '2027-01-05' }`. Take it out when the licence ends |
| Suggested starting prices | `app/app.js` → `STORAGE_DAY_AED`, `PLANS`, `TYRE_PRICES`, `RESCUE_PRICES`, and `DELIVERY_AED` for bringing a stored vehicle and collecting it after the ride (each business still sets its own) |
| The team WhatsApp number | `app/app.js` → `TEAM_WHATSAPP`, digits only, e.g. `9715XXXXXXXX` |
| The colour of a garage's sign | It comes from the garage's account by itself. The list of colours is `SIGNS` in `app/scene.js` |
| Any text, in English and Arabic | `app/i18n.js` (change both languages) |
| After changing any app file | Raise the number in `app/sw.js` (`dhafra-dock-v17` → `v18`) so phones load the new version |
| After changing `firebase/firestore.rules` | Firebase console → Firestore → Rules → paste the whole file → **Publish**. The app keeps working with the older rules, but "Back by" stays hidden, poster pages ask people to sign up first, and the stricter protection starts only after you publish |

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

Recovery is not an emergency service. The app tells people to call **999** (police) or **998** (ambulance) first if anyone is hurt. Keep that message in every version. With no internet, the app shows the helpers' numbers it saved on the phone, so ask regular visitors to log in once before a trip.

**"Back by" is a reminder between two people, not a rescue service.** Tell every garage three things:

1. Keep the app open while somebody is out, or tap **Add to my calendar** on the card, so the phone rings even with the app closed.
2. When the card turns red: call the person, keep trying for about half an hour, then call 999 and read them what the card says (where they went, when they left, when they should have been back).
3. Tap **is back** as soon as you see them, so nobody worries.
