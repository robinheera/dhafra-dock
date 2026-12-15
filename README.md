# Dhafra Dock · مرسى الظفرة

**Desert vehicle services in Liwa, run by Liwa locals: vehicle storage, tyre air points and recovery of stuck vehicles.**

Built for the **Tatweer Hackathon, Edition 2, Track 2: Community**.

🌐 **Live app:** https://robinheera.github.io/dhafra-dock/app/

🎥 **Tester video:** https://www.youtube.com/watch?v=UH3eGjff3qE (a business and a customer testing it on their own phones, before the changes we made from their feedback)

## Summary

Dhafra Dock connects visitors who bring desert vehicles to Liwa with local hosts and helpers. Owners can leave their buggy, quad bike, 4x4 or caravan with a trusted host in Liwa instead of towing it from the city on every trip, book a tyre air point before the dunes and before the highway, and get a nearby helper when they are stuck in soft sand. Each business sets its own prices, so visitors compare them and choose who to book; new businesses can add a special offer to win their first customers. A smart pick suggests one business and says why, but it never chooses for the visitor. Visitors pay the business directly and review each job, earning points toward money off their next booking. Only real customers can review, so good hosts build a reputation people can trust, and Liwa families earn from regular visitors all year. The app works in English and Arabic and can be installed on a phone as a web app.

---

## The problem

Many visitors who come to Liwa for off-roading and camping own dune buggies, quad bikes, caravans or camping trailers. They keep them in Abu Dhabi, Dubai or Al Ain and tow them for hours to Liwa and back on every trip. That makes each visit harder and more expensive, so they come less often and mostly in festival season. When they leave, everything they brought leaves with them, and Liwa families earn little from these regular visitors.

- **Tyres:** tyres have to be let down before the dunes and pumped back up before the highway, and many visitors have no compressor, so they drive home on soft tyres.
- **Getting stuck:** vehicles get stuck in soft sand, and drivers without recovery gear or experience have to wait for help.
- **Storage:** storing these vehicles is a recognised problem in the UAE. Dubai's RTA opened a 335-space yard for caravans, boats and trailers to reduce random parking ([RTA](https://www.rta.ae/wps/portal/rta/ae/home/news-and-media/all-news/NewsDetails/launching-al-ruwayyah-yard-to-streamline-parking-for-caravans-boats-and-trailers)), and Abu Dhabi City Municipality asks people not to leave vehicles and boats in public spaces ([WAM](https://www.wam.ae/en/article/c1w8zus-abu-dhabi-municipality-urges-public-not-abandon)).

## Who it's for

| User | What they get |
|---|---|
| **Visitors** (desert-vehicle owners from Abu Dhabi, Dubai and Al Ain) | No towing on every trip, safer tyres for the drive home, and help when stuck |
| **Hosts and helpers** (Liwa and Madinat Zayed families, young locals, garages) | Storage rent and paid service jobs, with a star rating that builds their reputation |
| **Local businesses** (shops, fuel stations, garages, cafés) | More frequent visits all year, not only in festival season |

---

## Features

| Feature | Where |
|---|---|
| Sign up as a visitor, or as a host or helper who chooses their place (one of the named places, or **somewhere else**: they type its name and can share their location so visitors see how far they are), their services and **their own prices** (the form starts with suggested prices), with an optional opening offer. The name is asked in English and Arabic (the app fills in the second one), so it shows in the language on screen | Sign-up screens, Profile |
| Vehicle storage booking for 2 days, 1 week, 1 month, the Liwa festival season or any number of days (each business can set a cheaper price for 1 month and the festival season), and "Get it ready" requests with delivery to the camp | Visitor home |
| Tyre air point booking: let air out, pump air in, or both, each with every business's own price | Visitor home |
| Named places in Liwa and Madinat Zayed, each with a Directions button that opens Google Maps, or **somewhere else**: the visitor types the place (for example Al Ain) and can share their location, so the price list shows how far away each business is. For a tyre job somewhere else, the business comes to them, with directions to the shared location | Storage and tyre forms |
| Vehicle types with "Other": the person types what the vehicle is | Every request form |
| "Stuck in the sand?" recovery request that shares the phone's location, with **two options**: pull the vehicle out of the sand (cheaper), or pull it out and tow it to the nearest garage. The visitor picks a helper from the price list or sends it to every available helper. A reminder to call 999 or 998 first if anyone is hurt, and an optional backup recovery partner | Visitor home |
| My requests: status, photo check-ins, a call button, and a review once the job is done | My requests |
| **Verified reviews:** after a finished job, the visitor gives 1 to 5 stars and can add a few words. Only the visitor who got that service can review it, and they can edit their review later. Reviews show as "Verified booking" with no reviewer name | My requests, host Profile, `firebase/firestore.rules` |
| **Price list:** every request form lists the businesses that offer the service, each with its own price for what the visitor picked, any offer, rating, distance and jobs done. It can be sorted by price, distance or reviews. The visitor chooses, the request goes to that business only, and they accept or decline it | Storage, tyre and recovery forms |
| **Busy switch:** a business turns *Taking new requests* off on its home screen when it already has a queue. It then leaves every price list until it turns it back on, and the jobs it already has stay. Our business tester asked for this. A visitor with a request form open sees the change straight away | Business home, Profile |
| **WhatsApp to the business:** after booking, one tap sends the request to the business the visitor chose on WhatsApp, with a link to open the app and accept. It reaches them even when the app is closed. The button stays on the request until the business answers | Request sent page, My requests |
| **Special offers for new businesses:** a business can take up to 50% off all its prices, for 1 day, 1 week, 1 month or until they turn it off. Businesses with fewer than 3 finished jobs show a "New" badge, and offers show as "20% off" in the price list | Sign-up, host Profile → My prices (and My place) |
| **Smart pick (suggests only):** it weighs each business's price, distance and reviews, and suggests one with up to three reasons, such as "Lowest price: AED 80" or "Closest to Mezaira'a: 3 km". Nothing is chosen for the visitor, so new businesses get the same chance | Storage, tyre and recovery forms |
| **Points for reviews:** every review earns 20 points, good or bad, and 80 points take AED 10 off one storage or tyre booking. Points are counted from reviews each time, never stored, so nobody can type in extra points. In the pilot the team covers the AED 10 (`voucherPaidBy` in the settings) | Visitor home, Profile, booking forms |
| Host jobs: requests sent to them (first) and to every business, Accept or Decline, "I'm on my way" with a Google Maps link, vehicle check-in, photo check-ins from the phone camera, Mark ready, Mark done, an off-duty switch for recovery calls, and **My prices** to change prices and offers any time | Jobs, Profile |
| Live alerts: a banner, vibration and a count in the tab title when a request or an update arrives (shared mode, while the app is open) | `app/cloud.js` |
| The agreed price is saved with each request and shown to both sides (with the offer in it), and a clear note that visitors pay the business directly | Request forms, My requests, Jobs |
| Activity summary with a CSV download that has no names or phone numbers (it says whether a review has words and the voucher amount, never the review itself) | Profile → Activity summary |
| English / Arabic with one button | All screens, `app/i18n.js` |
| Installs on a phone as a web app and opens with a weak signal | `app/manifest.webmanifest`, `app/sw.js` |
| Two modes: prototype (saved on one phone) and shared (free Firebase, live between phones) | `app/app.js`, `app/cloud.js`, `firebase/firestore.rules` |

---

## How it works

1. **Sign up.** A visitor enters their name in English and Arabic (the app fills in the second one for them to check), a UAE mobile number and a password. A host or helper also chooses their area, the services they offer and their own prices, and can add an opening offer.
2. **Compare and choose.** The visitor books storage, a tyre point or recovery. The form lists every business that offers it, with its own price. The smart pick suggests one and says why, and the visitor chooses (see below).
3. **Match.** The chosen business sees the request with the agreed price and accepts or declines it. If they decline, the visitor chooses another. A recovery request can also go to every available helper at once. In shared mode, phones show an alert within a second or two.
4. **Do the job.** The host checks the vehicle in, adds photo check-ins and marks it ready, or heads to a stuck vehicle with a Google Maps link. The visitor sees every step in *My requests*.
5. **Pay and review.** The visitor pays the host directly, then gives 1 to 5 stars and a few words. Each review earns points toward money off a later booking, and builds the host's reputation for the smart pick.
6. **Measure.** The activity summary counts visitors, hosts, requests, completed jobs, the average rating and income for local hosts, and downloads a CSV with no names or phone numbers.

---

## Demo flow for judges

1. Open the app on two phones (https://robinheera.github.io/dhafra-dock/app/) and choose a language.
2. **Phone 2:** sign up as *A Liwa host or helper*, offer all three services and change a price or two. Then log out and sign up a second business with different prices and a 20% opening offer.
3. **Phone 1:** sign up as *Visiting Liwa* and open vehicle storage. Both businesses are listed with their own prices; sort by price or distance, and read the smart pick's reasons. Choose one and book. Then press **Stuck in the sand?**, pick **Pull out of the sand** or **tow to the nearest garage**, and choose a helper.
4. **Phone 2:** the request appears with an alert and the agreed price. Press **I'm on my way**, check the stored vehicle in and add a photo, or press **Decline** to see the visitor asked to choose another business.
5. **Phone 1:** follow each step in *My requests*, call the business with one tap, and review the job when it is done: the home screen shows the 20 points earned. After four reviews, tick "Use 80 points" to take AED 10 off a booking.
6. Open **Profile → Activity summary** to see the numbers and download the CSV.
7. Press the language button to switch the whole app to **Arabic**.

With only one phone (prototype mode), do the visitor steps, log out, then sign up as a host.

---

## Testable claims

- **No app store needed.** The app installs from the browser on any phone.
- **Prices are clear before booking.** Every form shows the price or says it is still to be confirmed. Visitors pay the host directly, and the app never takes payment.
- **Requests reach hosts fast.** In shared mode, a request made on a visitor's phone shows on hosts' phones within a second or two, with a banner and vibration.
- **Every job leaves a record.** Status changes, photo check-ins and reviews are saved with the request.
- **Only real customers can review.** In shared mode, the security rules accept a review only from the visitor who booked that job, only once the host has finished it, and never from the host.
- **It costs nothing to run.** GitHub Pages and Firebase's free plan are enough for a pilot.
- **Safety comes first.** The recovery screen tells people to call 999 or 998 first if anyone is hurt.

---

## Proof

| What | Result | File |
|---|---|---|
| Sign-up survey in UAE off-road and caravan groups (contact details removed) | Survey ready, results to be added | `docs/signup_form.md`, `proof/` |
| Written agreement from at least one host in Liwa or Madinat Zayed | To be added | `partnership/` |
| At least 2 real people using the app (a visitor and a host on two phones) | Done: a tyre shop worker and a 4x4 owner from Al Ain tested it, and both are very likely to use it. The video shows the app before the changes we made from their feedback | `proof/testers/`, [test video](https://www.youtube.com/watch?v=UH3eGjff3qE) |
| Activity summary and CSV from the app | To be added | `proof/dhafra_dock_activity.csv` |
| Tyre air point pilot day (photos and counts) | Planned | `proof/` |

---

## Smart pick: how it suggests a business

The smart pick is a scoring rule, not a trained AI model, so anyone can check why a business was suggested. **It only suggests:** the price list never has a business chosen in advance, and the visitor always picks one themselves.

**Data:** each business's own price for what the visitor picked (after any offer), the village it signed up with (village-centre coordinates in the settings), the place the visitor chose (or their location for recovery), its verified reviews, and the jobs it finished.

**Rule:**

1. Give every business a review score. Every business starts as if it had 3 reviews of 4 stars, so a new business isn't pushed down and one 5-star review can't put anyone on top:

   `review score = (4 × 3 + sum of stars) / (3 + number of reviews)`

2. Give it a price score (the lowest price scores 1, a price twice as high scores 0.5) and a distance score (the nearest scores 1, further ones less).
3. Add them up with weights. For storage and tyres: price 45%, reviews 35%, distance 20%. For recovery, where speed matters most: distance 50%, price 25%, reviews 25%.
4. Only businesses within 50 km of the nearest one can be suggested, so a cheap business far away is never suggested over a nearby one. The highest total is suggested, with up to three reasons that are true compared with every other business: lowest price, a special offer, closest (by more than 1 km), best reviews, or most jobs done. If none of these stands out, the reason is "best mix of price, distance and reviews".
5. The visitor can sort the list by price, distance or reviews, and chooses any business. The request goes to that business only, who accepts or declines it.

**Assumptions:** a village centre stands in for each business's exact location (a business or visitor somewhere else can share their own), and distance is a straight line, not a road route. Without a shared location, a place somewhere else has no distance. The weights and numbers (4 stars, 3 reviews, 1 km, 50 km) are starting values in `SMART_PICK` and `PICK_WEIGHTS` in `app/app.js`, to be tuned with real pilot data.

---

## Existing solutions and how ours is different

| Today's option | What it does well | What it misses |
|---|---|---|
| **[UAE Rescue Group's app (إنقاذ الإمارات)](https://apps.apple.com/ae/app/id1455614366)** and volunteer teams such as **[BlueRex Offroad Rescue](https://gulfnews.com/uae/people/the-uae-couple-rescuing-stranded-drivers-for-free-and-how-theyve-helped-more-than-6000-vehicles-1.500672635)** | Free volunteer rescue anywhere in the UAE: the app shares your location and the nearest volunteer contacts you | Emergency rescue only: no storage or tyre points, and no income for Liwa locals. They stay the backup for emergencies |
| **Recovery companies** such as **[Bada Zayed Recovery Service](https://carrecoverybadazayed.odoo.com)** | Paid 24/7 towing and desert recovery in the Western Region, including Liwa | No storage or tyre points. They can be listed in the app as the backup recovery partner |
| **Tyre checkpoints at organised drives**, such as the **[KT Desert Drive](https://www.khaleejtimes.com/videos/kt-desert-drive-pay-extra-attention-to-the-tyres-before-cruising-up-the-dunes)** | Safe tyre pressure for that event's drivers | Only during the event |
| **Buggy rental companies**, mostly around Dubai | Vehicles ready to ride | You ride their vehicles, not your own |
| **City storage yards**, such as **[Dubai RTA's yard for caravans, boats and trailers](https://www.rta.ae/wps/portal/rta/ae/home/news-and-media/all-news/NewsDetails/launching-al-ruwayyah-yard-to-streamline-parking-for-caravans-boats-and-trailers)** | Organised parking in the city | Far from the desert, with no preparation or camp delivery |
| **Dhafra Dock** | **Run by Liwa locals:** storage at the desert, vehicles prepared and delivered to the camp, bookable tyre points, nearby recovery helpers, each business's own prices side by side, verified reviews and a smart pick that suggests and explains, English and Arabic | Starts small: a few hosts in Liwa and Madinat Zayed (see Limits) |

We found no service in Liwa that stores and prepares visitors' desert vehicles or runs bookable tyre points.

---

## Limits

- Requests pop up live while the app is open. When it is closed, the business gets them by WhatsApp. Push notifications are a next step.
- The starting prices (for example AED 100 to pull a vehicle out of the sand) and the three tyre points are samples until real businesses set their own.
- Some checks run in the app, not on a server: the agreed price and a visitor's points. Phone numbers are not checked by SMS yet. Businesses see every booking, price and voucher before they accept, and SMS sign-in is the next step.
- Storing vehicles for money needs a business licence, so the service starts with hosts that already have one, such as garages with yards.
- Recovery is not an emergency service. If anyone is hurt, call 999 or 998 first.

## Privacy

- Sign-up asks only for a name (in English and Arabic), a UAE mobile number and a password.
- Passwords are never stored as plain text: salted SHA-256 hashes in prototype mode, and Firebase Authentication in shared mode.
- In shared mode, signed-in users can see each other's names and phone numbers, so visitors and hosts can call each other. Only signed-in users can read anything, and the security rules stop people from changing other people's requests.
- A visitor's location is shared only when they ask for recovery, or when they tap *Share my location* for a place somewhere else.
- The activity CSV has no names or phone numbers, and survey results are published without contact details.
- A backup recovery partner is listed only with their agreement.
- Reviews show no reviewer name, only the stars, the words, the service and the month.

## Scalability and next steps

- **More areas and tyre points:** add them in the settings at the top of `app/app.js`. No other code changes are needed.
- **Push notifications:** so businesses get requests on a closed app without needing WhatsApp.
- **Real prices** from the survey and the first hosts.
- **Licensed partners first:** start with garages that already have yards and a licence, then more Liwa families as the service grows.
- **Volunteer teams as backup:** list a rescue team or recovery company as the backup partner in every area.

---

## Tech stack

- **App:** HTML, CSS and JavaScript, an installable web app with a service worker, hosted on GitHub Pages
- **Shared mode:** Firebase Authentication and Cloud Firestore (free Spark plan)
- **Maps and calls:** Google Maps links for helpers, phone call and WhatsApp links
- **Photos:** taken with the phone camera and compressed in the app

---

## How to run it

### 1. The app

1. Turn on GitHub Pages for this repo (**Settings → Pages →** deploy from the `main` branch, root folder). The app appears at `https://robinheera.github.io/dhafra-dock/app/`.
2. Fill in the settings at the top of `app/app.js`: the team WhatsApp number, the suggested starting prices in AED that a new business's price form starts with (`0` = free; storage has a price per day with cheaper 1-month and festival plans, the tyre service has one price per option, and recovery has `RESCUE_PRICES` for pulling out and for towing to a garage), the special-offer limit (`OFFERS`), the festival dates, the backup recovery partner (a name and phone number, only with their agreement), vehicle types, the areas and the tyre points (each with map coordinates).
3. All English and Arabic text is in `app/i18n.js`.

To try it on a computer, run `python -m http.server` inside `app/` and open http://localhost:8000.

### 2. Shared mode (free Firebase plan, about 15 minutes)

1. Go to https://console.firebase.google.com, choose **Add project**, name it (for example `dhafra-dock`) and finish. Google Analytics is not needed.
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable → Save.** People still only type their phone number and password; the app turns the number into a sign-in address.
3. **Build → Firestore Database → Create database**, pick a location close to the UAE, and start in **production mode**.
4. In Firestore, open **Rules**, replace everything with the contents of `firebase/firestore.rules`, and press **Publish**. Do this again whenever that file changes: the rules are what stop fake reviews.
5. **Project settings (gear) → Your apps → Web (`</>`) → Register app.** Copy the `firebaseConfig` object it shows.
6. In `app/app.js`, replace `FIREBASE: null` with that object, for example `FIREBASE: { apiKey: '...', authDomain: '...', projectId: '...', storageBucket: '...', messagingSenderId: '...', appId: '...' },`. These values are meant to be public; the security rules protect the data.
7. **Authentication → Settings → Authorized domains → Add domain:** `robinheera.github.io`.
8. Commit, push, and open the app on two phones: sign up as a visitor on one and as a host on the other.

The free plan's daily limits are far above what a pilot needs. Photos are stored as small compressed images inside the database, so no paid storage is needed.

### 3. Proof from the app

Open **Profile → Activity summary**, take a screenshot, then press **Download activity** and save the file as `proof/dhafra_dock_activity.csv`.

### 4. Sign-up survey

Make the Google Form from `docs/signup_form.md`. Before uploading the results to `proof/`, delete the contact details column.

---

## Repository structure

```
app/
  index.html                       the app
  app.js                           screens, requests and jobs (settings at the top)
  cloud.js                         shared mode: Firebase sign-in and live sync between phones
  i18n.js                          all English and Arabic text
  names.js                         writes a name in Arabic letters from English letters, and back
  app.css                          design
  sw.js, manifest.webmanifest      installable app that opens with a weak signal
  icons/                           app icons

firebase/
  firestore.rules                  who can read and change what in shared mode

docs/
  signup_form.md                   bilingual sign-up survey and group message

proof/                             survey results (no contact details), tester videos, screenshots
partnership/                       letters or emails from hosts, garages or Liwa organisations
```

---

## Credits

- Fonts: **IBM Plex Sans** and **IBM Plex Sans Arabic** (Google Fonts, SIL Open Font License).
- Shared mode: **Firebase** by Google.
- AI tools: **Claude** (Anthropic) for planning, research and code drafting.

## Team

Consists of three members:
1. Robin Heera
2. Mohammed Nahyan Ashraf
3. Jeriah Daniel Stephenson

## License

MIT License, see `LICENSE`. Built for the Tatweer Hackathon, Edition 2.
