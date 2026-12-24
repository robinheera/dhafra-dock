# Dhafra Dock: guide for judges

Dhafra Dock is a web app that lets local businesses store visitors' own desert vehicles in Liwa between trips, prepare them and bring them to a camp, to the dunes or to Liwa or Madinat Zayed train station, notice when somebody isn't back from the dunes, run tyre air points and pull out stuck vehicles. This page puts everything you need to judge it in one place.

| Open it | Link |
|---|---|
| 📱📱 **Both sides on one screen** (start here): the customer's phone and the garage's phone, in English, with samples | https://robinheera.github.io/dhafra-dock/app/two-phones.html |
| 🆕 The newest version in one minute: both phones, in English (23 December, no sound) | https://robinheera.github.io/dhafra-dock/docs/demo-23-december.mp4 |
| ▶️ The demo with your own account, kept in your browser | https://robinheera.github.io/dhafra-dock/app/?demo |
| 🌐 Live app, shared between phones | https://robinheera.github.io/dhafra-dock/app/ |
| 🎬 Demo video (18 December, before the latest improvements) | https://youtu.be/Xc5QMBtuNgc |
| 🧪 Tester video (two outside testers on their own phones) | https://www.youtube.com/watch?v=UH3eGjff3qE |
| ✅ Automated test of every main flow: 84 of 84 checks passed | [`tests/last_run.txt`](tests/last_run.txt) |
| 🆕 What we improved since 19 December | [README](README.md#what-we-improved-since-19-december) |
| 📊 Pitch deck | [`docs/Dhafra-Dock-pitch.pdf`](docs/Dhafra-Dock-pitch.pdf) |

Dhafra Dock is software only, so there is no hardware to show. The videos above show it working.

---

## See it working in 2 minutes

**The quick way:** open https://robinheera.github.io/dhafra-dock/app/two-phones.html and follow the line at the top. Ahmed compares three garages and picks Saeed, Saeed checks his buggy in and records its condition, Ahmed agrees, comes back by train and taxi, meets Saeed and his buggy in the desert, and drives into the dunes. The *Skip* button jumps to the train, to the desert, and to the minute he should have been back: Saeed's phone turns red. One tap turns either phone into Arabic. On a phone, switch sides with one tap.

**With your own account:**

1. Open https://robinheera.github.io/dhafra-dock/app/?demo and choose English or العربية.
2. **Create account → Visiting Liwa.** Use any name, any 05 number and a password of 6 or more characters. In the demo, everything stays in your browser.
3. **Book a tyre air point.** The price list shows three sample businesses with their own prices, Khalfan's 20% offer and **the smart pick with its reasons**. Sort it by price, distance or reviews. Tap one, check the details and **Confirm**.
4. **Profile → Log out**, then log in as the business you chose: Saeed (050 000 0001), Khalfan (050 000 0002) or Mariam (050 000 0003), password `demo123`. Accept the job and mark it done.
5. Log back in as yourself, open **My requests**, leave a review and see your 20 points.
6. **Store a vehicle** with Saeed. Log in as Saeed, tap **Check in vehicle** and record its condition. Back as yourself, tap **Yes, I agree**, then **Get it ready → I'm coming by train**. For a buggy or a quad bike, choose the taxi and write Tal Moreeb. Saeed now sees where you meet, the time and the agreed price.
7. As Saeed, tap **Mark ready**, then **Mark done** once you have handed it over (and open **Profile → My poster** to scan it). Back as yourself, tap **Yes, all fine** and tell Saeed where you're going and until when.
8. Press **Stuck in the sand?**, then switch the whole app to **Arabic**.

*Start the demo again*, on the welcome screen, resets it. The full steps are in the [README](README.md#1-working-mvp-try-it-in-2-minutes).

---

## How it works

![How Dhafra Dock works. One trip in five steps: you ask; you compare every garage's own price, with a smart pick that says why; the garage gets a live alert and WhatsApp, checks the vehicle in, and both sides agree its condition; it meets you at your camp or in the desert, with the price shown first; and before the dunes the garage knows when to expect you, so its phone turns red if you are late. Every request is saved, in the browser for the demo or in Firebase in shared mode, which sends live updates to the other phone. Local businesses set their own prices and keep every dirham.](docs/img/how-it-works.png)

There is no server of our own. The app is static files in [`app/`](app/), served by GitHub Pages. In shared mode it uses Firebase's free plan for sign-in and for the database, and Firestore's security rules decide who can read and change what.

### How the data is structured

| Where | What it holds |
|---|---|
| `users` | Each person's role (visitor or business), names in English and Arabic, phone number, and for a business: its place, services, **its own prices**, any opening offer and whether it is taking new requests |
| `storage` | Vehicle storage: the vehicle, the dates, the business, the condition record and the owner's answer, and where and when to bring it after *Get it ready* (a place in the desert for someone who comes by train and taxi, a train station, a camp, or pick-up) and what to bring with it. Status: requested, accepted, stored once checked in, preparing after *Get it ready*, then ready, with the time the business handed it over (*Mark done*) and the owner's answer. A vehicle that comes back from a trip is checked in again, and earlier records are kept |
| `tyres` | Tyre air point bookings: the place, let air out or pump air in, the agreed price. Status: booked, then done |
| `rescues` | Recovery requests with the visitor's shared location. Status: open, then on the way, then done |
| `outings` | "Back by": where somebody is driving, until when, whether the business has seen it, and when they were back. Only the two people in it can read it, and the owner's phone deletes it a week after they're back |
| `cards` | What a business's poster page shows: its name, place, services, prices and offer. Anyone can open one by its address, nobody can list them, and the rules keep phone numbers out |
| `photos` | Check-in photos, saved as small compressed images |

In shared mode these are Firestore collections ([`app/cloud.js`](app/cloud.js)). In the demo and prototype mode the same records are kept in the browser. Each booking also stores the list price, the offer and the price agreed, so the business sees exactly what it accepts, and whether it came from a poster. The [activity summary](proof/dhafra_dock_activity.csv) is downloaded from the app and has no names or phone numbers.

---

## Technical notes

### Where the code is

| Part | File | What it does |
|---|---|---|
| The app | [`app/app.js`](app/app.js) | Settings at the top (prices, offers, places, tyre points, smart pick numbers), every screen, the price list and smart pick, requests and jobs, "Back by", a business's own page, reviews and points, the activity summary and the demo's sample businesses |
| Shared mode | [`app/cloud.js`](app/cloud.js) | Firebase sign-in (a phone number becomes a sign-in address, so people only type their number and password) and live updates from Firestore, so a new request or update appears on the other phone at once, with a note and a vibration. Loaded only when the Firebase settings are filled in |
| Database rules | [`firebase/firestore.rules`](firebase/firestore.rules) | Who can read and change what. For example, a review is accepted only from the visitor who got the service, after the job is done; only the owner can change where a vehicle goes; a condition record can't be changed once the owner has answered; a business can't touch another business's jobs; and only two people can read where somebody is driving |
| The poster | [`app/poster.js`](app/poster.js) | Draws a business's A4 poster on its own phone, with the QR code made by our own code. No service, no cost, and it works with no internet |
| The drawings | [`app/scene.js`](app/scene.js) | Every picture in the app, drawn by our own code: the garages and their signs, the vehicles, the yard, and the sky over Liwa at that hour, with that day's sunset. No stock photos and no picture library |
| Two languages | [`app/i18n.js`](app/i18n.js), [`app/names.js`](app/names.js) | All English and Arabic text, and filling in a name in the other language (fixed rules, not AI) |
| Weak signal | [`app/sw.js`](app/sw.js), [`app/manifest.webmanifest`](app/manifest.webmanifest) | Keeps a copy of the app and uses it when the signal is weak or gone, and lets it install on a phone. With no internet, the app shows the recovery helpers saved on the phone, with call and SMS buttons, and a request says *Not sent yet* until the database has it |
| Both sides at once | [`app/two-phones.html`](app/two-phones.html) | The same app twice, side by side, sharing one sample database in the browser. Add `?stage` for a projector |
| Automated test | [`tests/smoke_test.py`](tests/smoke_test.py) | Plays two businesses and a visitor in a phone-sized browser through every main flow, then checks the demo link, the poster page, the whole trip on two phones and the no-internet screen |

### How to run it

1. **The demo, no setup:** open https://robinheera.github.io/dhafra-dock/app/?demo.
2. **On your own computer:** run `python3 -m http.server 8000` inside the `app/` folder and open http://localhost:8000/?demo. Keep `?demo` on, so everything stays in your browser.
3. **The automated test** (it runs in prototype mode and never touches the shared database):
   ```bash
   pip install playwright
   python -m playwright install chromium
   python tests/smoke_test.py
   ```
   It writes the result to [`tests/last_run.txt`](tests/last_run.txt): 84 of 84 checks passed, 0 page errors.
4. **Shared mode on your own Firebase project** takes about 15 minutes on the free plan. The steps are in the [README](README.md#2-shared-mode-free-firebase-plan-about-15-minutes).

---

## What is new, and where to see it

1. **Your own vehicle waits in Liwa all year, and comes to you.** A business stores it between trips, and on *Get it ready* brings it to you. **Come by train and leave the car at home:** a buggy isn't allowed on the road, so you take a taxi to the dunes and the garage meets you there with it on a trailer. A 4x4 can wait at Liwa or Madinat Zayed station. Festival parking only works during the festival, while you stay there. See the *Get it ready* screen in [`app/app.js`](app/app.js#L2031-L2129) and the comparison in the [README](README.md#what-already-exists-and-how-were-different).
2. **The garage that hands it over is also the one who notices.** Before the dunes, the owner says where and until when. The garage's phone then watches the time, turns red if they're late and says what to do, in its own language. The rules let only those two people read it. See *Back by* in [`app/app.js`](app/app.js#L2442-L2557) and `outings` in [`firebase/firestore.rules`](firebase/firestore.rules#L158-L179).
3. **A handover both sides can trust.** The garage records damage, fuel and keys with a few taps, the owner agrees on their own phone, each in their own language, and after that the database lets nobody change it. See `checkinForm` and `conditionBox` in [`app/app.js`](app/app.js#L2344-L2390), and `recordOk` in [`firebase/firestore.rules`](firebase/firestore.rules#L48-L56).
4. **Every business's own price, side by side, before booking.** Local businesses set their prices, and we take no commission. The list also sorts by distance and by reviews, and shows price, distance and reviews once more before anything is sent. See `quote` and `providers` in [`app/app.js`](app/app.js#L459-L476).
5. **A suggestion that explains itself and is fair to newcomers.** Every business starts as if it had 3 reviews of 4 stars, so one 5-star review can't put anyone on top and a new business isn't pushed down. The smart pick then weighs price, reviews and distance, and gives only reasons that are true against every other business. See `providers` and `suggestion` in [`app/app.js`](app/app.js#L464-L517), and the settings in [`CONFIG.SMART_PICK`](app/app.js#L82).
6. **Reviews only from real customers, checked by the database itself.** The rules accept a review only from the visitor who booked, only after the job is done, and never from the business. See `reviewOk` in [`firebase/firestore.rules`](firebase/firestore.rules#L104-L114).
7. **A poster for the garage's gate.** Its phone draws an A4 poster in Arabic and English, and the QR code opens that garage's own page with its prices, no account needed. See `screenPoster` and `screenGarage` in [`app/app.js`](app/app.js#L1419-L1461).
8. **Built for the desert:** bookable tyre air points at the dune edge, *Stuck in the sand?* with your location, an SMS to a helper when there is no internet, a busy switch for businesses, English and Arabic, and a copy that opens with a weak signal.

---

## What is real

| Part | Status |
|---|---|
| The app and every main flow | ✅ **Working.** The demo link, and shared mode between phones. The automated test passes 84 of 84 checks |
| Shared mode | ✅ **Live**, on Firebase's free plan. Our two testers used it between their own phones on 14 December, and the app's own record of that booking is in [`proof/dhafra_dock_activity.csv`](proof/dhafra_dock_activity.csv) |
| The people and businesses in both demos | ⚠️ **Samples**, with made-up numbers. The demos never call or message them |
| People and businesses in the screenshots (Ahmed, Saeed, Khalfan, Mariam) | ⚠️ **Samples** we made for the pictures |
| Starting prices and the three tyre points | ⚠️ **Samples**, until real businesses set their own |
| Testers | ✅ **Real people** outside our team: a tyre shop worker and a 4x4 owner from Al Ain. Both agreed to take part. Names, phone numbers and faces are left out. See [`proof/testers/`](proof/testers/README.md) |
| Partner | ✅ **Real signed letter** from BAGOMA Auto Repair Workshop, Madinat Zayed, dated 18 December, to offer vehicle storage and recovery through the app. See [`partnership/`](partnership/README.md) |
| Businesses in Liwa town | ❌ **None yet.** Our first step after the hackathon |
| Storage, the condition record, and meeting a train visitor in the desert or at a station | ⚠️ **Built and tested by us.** Nobody outside our team has stored a vehicle or come by train yet. Our testers' real job was a tyre booking |
| "Back by" and the poster | ⚠️ **Built and tested by us** on 23 December. Nobody has used them on a real trip, and no poster is up at a gate yet |
| *Licence checked* mark | ⚠️ **Built, not given to any business yet:** we add it only after seeing a trade licence. The one in the two-phone demo is part of the sample |

**Limits:** phone numbers aren't checked by SMS yet. The agreed price and a visitor's points are checked in the app, not on a server. Live alerts, also the red one, arrive while the app is open; otherwise the business has the message in its WhatsApp. "Back by" is a reminder between two people, not a rescue service: in danger, call 999. More in the [README](README.md#limits).

---

## All the proof

| What | Where |
|---|---|
| Testers' answers, what they asked for and what we built | [`proof/testers/README.md`](proof/testers/README.md) |
| The app's record of the testers' booking | [`proof/dhafra_dock_activity.csv`](proof/dhafra_dock_activity.csv) |
| Automated test result | [`tests/last_run.txt`](tests/last_run.txt) |
| Partner letter | [`partnership/BAGOMA-partnership-letter.pdf`](partnership/BAGOMA-partnership-letter.pdf) |
| How we would run it, week by week | [`docs/HANDOVER.md`](docs/HANDOVER.md) |
| Everything in the proof folder | [`proof/README.md`](proof/README.md) |

**AI tools used:** Claude (Anthropic) planning, research, code drafting, and drafting the README, the pitch deck, the handover guide and the judges' guide. Every commit was made by a team member.
