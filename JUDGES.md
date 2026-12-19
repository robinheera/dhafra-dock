# Dhafra Dock: guide for judges

Dhafra Dock is a web app that lets local businesses store visitors' own desert vehicles in Liwa between trips, prepare them and deliver them to a camp or Liwa train station, run tyre air points and pull out stuck vehicles. This page puts everything you need to judge it in one place.

| Open it | Link |
|---|---|
| ▶️ Demo in your browser, with two sample businesses (the working MVP) | https://robinheera.github.io/dhafra-dock/app/?demo |
| 🌐 Live app, shared between phones | https://robinheera.github.io/dhafra-dock/app/ |
| 🎬 Demo video | https://youtu.be/Xc5QMBtuNgc |
| 🧪 Tester video (two outside testers on their own phones) | https://www.youtube.com/watch?v=UH3eGjff3qE |
| ✅ Automated test of every main flow: 28 of 28 checks passed | [`tests/last_run.txt`](tests/last_run.txt) |
| 📊 Pitch deck | [`docs/Dhafra-Dock-pitch.pdf`](docs/Dhafra-Dock-pitch.pdf) |

Dhafra Dock is software only, so there is no hardware to show. The videos above show it working.

---

## See it working in 2 minutes

1. Open https://robinheera.github.io/dhafra-dock/app/?demo and choose English or العربية.
2. **Create account → Visiting Liwa.** Use any name, any 05 number and a password of 6 or more characters. In the demo, everything stays in your browser.
3. **Book a tyre air point.** The price list shows both sample businesses with their own prices, the 20% offer and **the smart pick with its reasons**. Choose one and send.
4. **Profile → Log out**, then log in as the business you chose: the garage (050 000 0001) or the tyre service (050 000 0002), password `demo123`. Accept the job and mark it done.
5. Log back in as yourself, open **My requests**, leave a review and see your 20 points.
6. **Store a vehicle** with the garage. Once the garage has checked it in, tap **Get it ready → By train? Meet me at Liwa station**. The garage now sees "Deliver to: Liwa train station".
7. Press **Stuck in the sand?**, then switch the whole app to **Arabic**.

*Start the demo again*, on the welcome screen, resets it. The full steps are in the [README](README.md#1-working-mvp-try-it-in-2-minutes).

---

## How it works

![How Dhafra Dock works. One request goes through five steps: the visitor asks, compares each business's own price, sees the smart pick with its reasons, the business gets a live alert and WhatsApp and does the job, and only the visitor who booked can leave a review. Every request is saved, in the browser for the demo or in Firebase in shared mode, which sends live updates to the other phone. Local businesses set their own prices and keep every dirham.](docs/img/how-it-works.png)

There is no server of our own. The app is static files in [`app/`](app/), served by GitHub Pages. In shared mode it uses Firebase's free plan for sign-in and for the database, and Firestore's security rules decide who can read and change what.

### How the data is structured

| Where | What it holds |
|---|---|
| `users` | Each person's role (visitor or business), names in English and Arabic, phone number, and for a business: its place, services, **its own prices**, any opening offer and whether it is taking new requests |
| `storage` | Vehicle storage: the vehicle, the dates, the business, check-in photos, and where to deliver it when the visitor taps *Get it ready* (a camp or Liwa train station). Status: requested, then stored once checked in, preparing after *Get it ready*, then ready |
| `tyres` | Tyre air point bookings: the place, let air out or pump air in, the agreed price. Status: booked, then done |
| `rescues` | Recovery requests with the visitor's shared location. Status: open, then on the way, then done |
| `photos` | Check-in photos, saved as small compressed images |

In shared mode these are Firestore collections ([`app/cloud.js`](app/cloud.js)). In the demo and prototype mode the same records are kept in the browser. Each booking also stores the list price, the offer and the price agreed, so the business sees exactly what it accepts. The [activity summary](proof/dhafra_dock_activity.csv) is downloaded from the app and has no names or phone numbers.

---

## Technical notes

### Where the code is

| Part | File | What it does |
|---|---|---|
| The app | [`app/app.js`](app/app.js) | Settings at the top (prices, offers, places, tyre points, smart pick numbers), every screen, the price list and smart pick, requests and jobs, reviews and points, the activity summary and the demo's sample businesses |
| Shared mode | [`app/cloud.js`](app/cloud.js) | Firebase sign-in (a phone number becomes a sign-in address, so people only type their number and password) and live updates from Firestore, so a new request or update appears on the other phone at once, with a note and a vibration. Loaded only when the Firebase settings are filled in |
| Database rules | [`firebase/firestore.rules`](firebase/firestore.rules) | Who can read and change what. For example, a review is accepted only from the visitor who got the service, after the job is done, and never from a business |
| Two languages | [`app/i18n.js`](app/i18n.js), [`app/names.js`](app/names.js) | All English and Arabic text, and filling in a name in the other language (fixed rules, not AI) |
| Weak signal | [`app/sw.js`](app/sw.js), [`app/manifest.webmanifest`](app/manifest.webmanifest) | Keeps a copy of the app so it opens with a weak signal in the desert, and lets it install on a phone |
| Automated test | [`tests/smoke_test.py`](tests/smoke_test.py) | Plays two businesses and a visitor in a phone-sized browser through every main flow, then checks the demo link |

### How to run it

1. **The demo, no setup:** open https://robinheera.github.io/dhafra-dock/app/?demo.
2. **On your own computer:** run `python3 -m http.server 8000` inside the `app/` folder and open http://localhost:8000/?demo. Keep `?demo` on, so everything stays in your browser.
3. **The automated test** (it runs in prototype mode and never touches the shared database):
   ```bash
   pip install playwright
   python -m playwright install chromium
   python tests/smoke_test.py
   ```
   It writes the result to [`tests/last_run.txt`](tests/last_run.txt): 28 of 28 checks passed, 0 page errors.
4. **Shared mode on your own Firebase project** takes about 15 minutes on the free plan. The steps are in the [README](README.md#2-shared-mode-free-firebase-plan-about-15-minutes).

---

## What is new, and where to see it

1. **Your own vehicle waits in Liwa all year, and comes to you.** A business stores it between trips, and on *Get it ready* delivers it to your camp or **Liwa train station**, so you can come by train and ride your own buggy. Festival parking only works during the festival, while you stay there. See the *Get it ready* screen in [`app/app.js`](app/app.js#L1366-L1368) and the comparison in the [README](README.md#what-already-exists-and-how-were-different).
2. **Every business's own price, side by side, before booking.** Local businesses set their prices, and we take no commission. See `quote` and `providers` in [`app/app.js`](app/app.js#L323-L341).
3. **A suggestion that explains itself and is fair to newcomers.** Every business starts as if it had 3 reviews of 4 stars, so one 5-star review can't put anyone on top and a new business isn't pushed down. The smart pick then weighs price, reviews and distance, and gives only reasons that are true against every other business. See `providers` and `suggestion` in [`app/app.js`](app/app.js#L329-L382), and the settings in [`CONFIG.SMART_PICK`](app/app.js#L59).
4. **Reviews only from real customers, checked by the database itself.** The rules accept a review only from the visitor who booked, only after the job is done, and never from the business. See `reviewOk` in [`firebase/firestore.rules`](firebase/firestore.rules#L76-L88).
5. **Built for the desert:** bookable tyre air points at the dune edge, *Stuck in the sand?* with your location, a busy switch for businesses, English and Arabic, and a copy that opens with a weak signal.

---

## What is real

| Part | Status |
|---|---|
| The app and every main flow | ✅ **Working.** The demo link, and shared mode between phones. The automated test passes 28 of 28 checks |
| Shared mode | ✅ **Live**, on Firebase's free plan. Our two testers used it between their own phones on 14 December, and the app's own record of that booking is in [`proof/dhafra_dock_activity.csv`](proof/dhafra_dock_activity.csv) |
| The two businesses in the demo | ⚠️ **Samples**, with made-up numbers. The demo hides the call and WhatsApp buttons for them |
| Businesses in the screenshots (Mariam, Hameem, Saeed) | ⚠️ **Samples** we made for the pictures |
| Starting prices and the three tyre points | ⚠️ **Samples**, until real businesses set their own |
| Testers | ✅ **Real people** outside our team: a tyre shop worker and a 4x4 owner from Al Ain. Both agreed to take part. Names, phone numbers and faces are left out. See [`proof/testers/`](proof/testers/README.md) |
| Partner | ✅ **Real signed letter** from BAGOMA Auto Repair Workshop, Madinat Zayed, dated 18 December, to offer vehicle storage and recovery through the app, and **a written confirmation from its owner** on 19 December: BAGOMA is actively working with us, has been promoting the app to its customers, and has introduced it to around 7 of them, 3 of whom took the app link. See [`partnership/`](partnership/README.md#the-owners-confirmation). |
| Businesses in Liwa town | ❌ **None yet.** Our first step after the hackathon |
| Train visitors | ⚠️ Delivery to the station is **built and tested**, but no train visitor has used it yet |

**Limits:** phone numbers aren't checked by SMS yet. The agreed price and a visitor's points are checked in the app, not on a server. Live alerts arrive while the app is open; otherwise the business gets the request by WhatsApp. More in the [README](README.md#limits).

---

## All the proof

| What | Where |
|---|---|
| Testers' answers, what they asked for and what we built | [`proof/testers/README.md`](proof/testers/README.md) |
| The app's record of the testers' booking | [`proof/dhafra_dock_activity.csv`](proof/dhafra_dock_activity.csv) |
| Automated test result | [`tests/last_run.txt`](tests/last_run.txt) |
| Partner letter and the owner's written confirmation | [`partnership/BAGOMA-partnership-letter.pdf`](partnership/BAGOMA-partnership-letter.pdf), [his message](partnership/README.md#the-owners-confirmation) |
| How we would run it, week by week | [`docs/HANDOVER.md`](docs/HANDOVER.md) |
| Everything in the proof folder | [`proof/README.md`](proof/README.md) |

**AI tools used:** Claude (Anthropic) planning, research, code drafting, and drafting the README, the pitch deck, the handover guide and the judges' guide. Every commit was made by a team member.
