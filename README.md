# Dhafra Dock · مرسى الظفرة

**Desert vehicle services in Liwa, run by Liwa locals: vehicle storage, tyre air points and recovery of stuck vehicles.**
Tatweer Hackathon Edition 2, Track 2: Community.

## The problem

Many visitors who come to Liwa for off-roading and camping own dune buggies, quad bikes, caravans or camping trailers. They keep them in Abu Dhabi, Dubai or Al Ain and tow them for hours to Liwa and back on every trip. That makes each visit harder and more expensive, so they come less often and mostly in festival season. When they leave, everything they brought leaves with them, and Liwa families earn little from these regular visitors.

Once visitors reach the sand, tyres have to be let down before the dunes and pumped back up before the highway, and many visitors have no compressor, so they drive back on soft tyres. Vehicles also get stuck in soft sand, and drivers without recovery gear or experience have to wait for help.

Storing these vehicles is a recognised problem in the UAE: Dubai's RTA opened a 335-space yard for caravans, boats and trailers to reduce random parking ([RTA](https://www.rta.ae/wps/portal/rta/ae/home/news-and-media/all-news/NewsDetails/launching-al-ruwayyah-yard-to-streamline-parking-for-caravans-boats-and-trailers)), and Abu Dhabi City Municipality runs campaigns asking people not to leave vehicles and boats in public spaces ([WAM](https://www.wam.ae/en/article/c1w8zus-abu-dhabi-municipality-urges-public-not-abandon)).

## Our solution

Dhafra Dock connects visitors with local Liwa hosts for three desert services:

1. **Vehicle storage:** owners leave their buggy, quad, 4x4 or caravan with a trusted host (a family with secure space or a licensed garage). The host keeps it checked and clean, adds photo check-ins, and gets it ready, or delivers it to the owner's camp, before each trip. No more towing.
2. **Tyre air points:** a local with a proper compressor and gauge lets tyres down before the dunes and pumps them back up before the highway, so visitors don't drive home on soft tyres.
3. **Recovery of stuck vehicles:** a visitor stuck in soft sand shares their location, and a local helper with a 4x4 and recovery gear, or a local recovery partner, takes the job. The app tells people to call 999 or 998 first if anyone is hurt.

Visitors pay their host directly when the service is done, and rate it afterwards, so good hosts build a visible reputation.

| Role | Who | What they get |
| --- | --- | --- |
| Visitors (pay) | Desert-vehicle owners and drivers from Abu Dhabi, Dubai and Al Ain | No towing, safer tyres, help when stuck |
| Hosts and helpers (earn) | Liwa and Madinat Zayed families, young locals, garages | Storage rent and paid service jobs |
| Local businesses | Shops, fuel stations, garages, cafés | More frequent visits all year |

## The app

`app/` is an installable bilingual app (English and Arabic, switch any time). Open it on a phone and choose "Add to Home Screen" or "Install app".

- **First open:** choose a language, see what Dhafra Dock does, then create an account or log in.
- **Sign up:** choose *Visiting Liwa* or *A Liwa host or helper*, then name, UAE mobile number and password. Hosts also choose their area and the services they offer.
- **Visitors:** a home screen with a red "Stuck in the sand?" button, vehicle storage booking, "Get it ready" requests with camp delivery, tyre air point booking, a recovery request that shares the phone's location, and *My requests* with status, photo check-ins, a call button for the host or helper, and a 1 to 5 star rating once a job is done. While a recovery request waits for a helper, a button can call a backup recovery partner (see Settings).
- **Hosts and helpers:** new requests for the services they offer, with storage requests in their own area first, "I'm on my way" for recovery calls with a Google Maps link, check-in of stored vehicles, photo check-ins from the phone camera, "Mark ready", "Mark done", a switch to go off duty for recovery calls, their star rating, jobs done and expected income.
- **Live alerts (shared mode):** when a visitor asks for a service, the host's phone shows a banner (red for recovery), vibrates and adds a count to the tab title. When a host is on the way, checks a vehicle in, accepts a tyre booking or finishes a job, the visitor's phone shows it the same way. Tapping the banner opens the jobs or *My requests*. These alerts work while the app is open.
- **Prices and payment:** every form shows the price (or "price to be confirmed", or "free") and that visitors pay their host directly. The request summary says the same.
- **Activity summary** (Profile → Activity summary): visitors, hosts, requests, completed jobs, average rating and income for local hosts, plus a CSV download with no names or phone numbers, for your proof folder.
- Works with a weak signal: the app keeps a copy of itself on the phone.

**Settings** are at the top of `app/app.js`: the team WhatsApp number (each request can then be sent to the team in one tap), prices in AED (`null` = to be confirmed until the survey is done, `0` = free), the backup recovery partner (`BACKUP_RECOVERY`: a name and phone number, only with their agreement), vehicle types, locations and the tyre air points. The two tyre points are samples; replace them with the real places your hosts agree to use.

**Two modes**
- **Prototype mode** (default, nothing to set up): accounts and requests are saved on the phone where they were made. To show the full flow on one phone, sign up as a visitor, make requests, log out, then sign up as a host. Passwords are stored as salted SHA-256 hashes, never as plain text.
- **Shared mode** (free Firebase plan): accounts work on any phone, and a request made on a visitor's phone appears on hosts' phones within a second or two, with a live alert. Use this for real testers and for the live demo.

**Turn on shared mode (about 15 minutes, free)**
1. Go to https://console.firebase.google.com, choose **Add project**, name it (for example `dhafra-dock`) and finish. Google Analytics is not needed.
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable → Save.** People still only type their phone number and password; the app turns the number into a sign-in address.
3. **Build → Firestore Database → Create database**, pick a location close to the UAE, and start in **production mode**.
4. In Firestore, open **Rules**, replace everything with the contents of `firebase/firestore.rules`, and press **Publish**.
5. **Project settings (gear) → Your apps → Web (`</>`) → Register app.** Copy the `firebaseConfig` object it shows.
6. In `app/app.js`, replace `FIREBASE: null` with that object, for example `FIREBASE: { apiKey: '...', authDomain: '...', projectId: '...', storageBucket: '...', messagingSenderId: '...', appId: '...' },`. These values are meant to be public; the security rules protect the data.
7. **Authentication → Settings → Authorized domains → Add domain:** `<username>.github.io`.
8. Commit, push, and open the app on two phones: sign up as a visitor on one and as a host on the other.

The free plan's daily limits are far above what a pilot needs. Photos are stored as small compressed images inside the database, so no paid storage is needed.

**Run it:** turn on GitHub Pages (Settings → Pages → deploy from the main branch) and open `https://<username>.github.io/dhafra-dock/app/`. You can also serve the folder locally with `python -m http.server` inside `app/`.

## Repository structure

```
app/               installable bilingual app: index.html, app.js (settings at the top),
                   i18n.js (all English and Arabic text), app.css, sw.js, manifest, icons
app/cloud.js       shared mode: Firebase sign-in and live sync between phones
firebase/          firestore.rules: who can read and change what in shared mode
proof/             survey results (no names), tester videos, screenshots
partnership/       letters or emails from host garages, farms or Liwa organisations
```

## Proof

- Sign-up survey results from UAE off-road and caravan groups (contact details removed).
- Written agreement from at least one host in Liwa or Madinat Zayed.
- Videos of at least 2 real people using the app (ideally a visitor and a host on two phones in shared mode).
- `proof/dhafra_dock_activity.csv` from Profile → Activity summary, and a screenshot of the summary.
- Photos and counts from the tyre air point pilot day.

## Licensing note

Storing other people's vehicles for money is a commercial activity, so the service starts with hosts that already hold a business licence, such as garages with yards.

## Existing solutions and how ours is different

Rescue apps answer emergencies. Dhafra Dock keeps visitors' vehicles in Liwa, ready and safe to drive, and the people who do it are Liwa locals who earn from it. We found no service in Liwa that stores and prepares visitors' desert vehicles or runs bookable tyre points.

| What exists | What it does | How Dhafra Dock is different |
| --- | --- | --- |
| [UAE Rescue Group's app (إنقاذ الإمارات)](https://apps.apple.com/ae/app/id1455614366) and volunteer teams such as [BlueRex Offroad Rescue](https://gulfnews.com/uae/people/the-uae-couple-rescuing-stranded-drivers-for-free-and-how-theyve-helped-more-than-6000-vehicles-1.500672635) | Free volunteer rescue anywhere in the UAE: the app shares your location and the nearest volunteer contacts you | Not an emergency service. Recovery is one of three services, done by nearby Liwa helpers, and the volunteer teams stay the backup |
| Recovery companies such as [Bada Zayed Recovery Service](https://carrecoverybadazayed.odoo.com) | Paid 24/7 towing and desert recovery in the Western Region, including Liwa | Can be listed as the backup recovery partner in the app. They don't offer storage or tyre points |
| Tyre inflation checkpoints at organised drives, such as the [KT Desert Drive](https://www.khaleejtimes.com/videos/kt-desert-drive-pay-extra-attention-to-the-tyres-before-cruising-up-the-dunes) | Only for that event's drivers | Bookable tyre points at the dune edge for everyone, every weekend, run by locals |
| Buggy rental companies, mostly around Dubai | Rent out their own vehicles | Owners keep their own vehicles, stored and prepared in Liwa |
| City storage yards, such as [Dubai RTA's yard for caravans, boats and trailers](https://www.rta.ae/wps/portal/rta/ae/home/news-and-media/all-news/NewsDetails/launching-al-ruwayyah-yard-to-streamline-parking-for-caravans-boats-and-trailers) | Parking in the city | Storage at the desert, with preparation and delivery to the camp |

## AI tools used

- Claude (Anthropic): planning, research and code drafting.

## Team

Add each team member's name and role here.
