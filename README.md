# Dhafra Dock · مرسى الظفرة

**A home base in Liwa for visitors own desert vehicles, run by Liwa locals: vehicle storage, tyre air points and help when you're stuck in the sand.**

Built for the **Tatweer Hackathon, Edition 2, Track 2: Community**.

![Dhafra Dock: welcome screen, price list with smart pick, "Get it ready" with delivery to Liwa train station, and the price list in Arabic](docs/img/hero.png)

*Mariam, Hameem and Saeed in these screens are sample businesses we made for the pictures, not real businesses, and their prices are only examples.*

| | |
|---|---|
| ⚖️ **For judges** | [JUDGES.md](JUDGES.md): how it works, how to run it, what is new and what is real, on one page |
| ▶️ **Try it in 2 minutes** | **https://robinheera.github.io/dhafra-dock/app/?demo**: a demo in your browser with two sample businesses. No account in our shared database and no real phone number needed ([the steps](#1-working-mvp-try-it-in-2-minutes)) |
| 🌐 **Live app** | https://robinheera.github.io/dhafra-dock/app/ (shared mode: accounts and requests go live between phones) |
| 🎬 **Demo video** | [Watch it on YouTube](https://youtu.be/Xc5QMBtuNgc): the whole app, step by step, with a voice-over and captions |
| 🤝 **Local partner** | **BAGOMA Auto Repair Workshop**, Madinat Zayed, signed up to offer vehicle storage and recovery through the app ([signed letter](partnership/BAGOMA-partnership-letter.pdf)) |
| 📊 **Pitch deck** | [`docs/Dhafra-Dock-pitch.pdf`](docs/Dhafra-Dock-pitch.pdf) |
| 🧪 **Tester video** | https://www.youtube.com/watch?v=UH3eGjff3qE (two outside testers on their own phones, before the changes we made from their feedback) |

**In short:** people who drive Liwa's dunes tow their buggies, quad bikes and caravans about 3 hours each way, because there is nowhere in Liwa to leave them between trips. Dhafra Dock lets Liwa businesses store those vehicles, run tyre air points and pull out stuck vehicles, each at their own prices, in English and Arabic. Two outside testers did a full booking on their own phones without help, and our first local partner, BAGOMA Auto Repair Workshop in Madinat Zayed, has signed up to offer storage and recovery through the app.

### For the committee: where each criterion is answered

| Criterion | Section |
|---|---|
| **Working MVP** | [1. Working MVP: try it in 2 minutes](#1-working-mvp-try-it-in-2-minutes) |
| **Problem and fit** | [2. Problem and fit](#2-problem-and-fit) |
| **Evidence from real users** | [3. Evidence from real users](#3-evidence-from-real-users) and [Changes since Milestone 3](#changes-since-milestone-3) |
| **Novelty** | [4. Novelty: what's new, and what already exists](#4-novelty-whats-new-and-what-already-exists) |
| **Feasibility and impact** | [5. Feasibility and impact: who runs it, what it costs, who benefits](#5-feasibility-and-impact-who-runs-it-what-it-costs-who-benefits) |
| **Partnership** | [6. Partnerships](#6-partnerships): a signed letter from BAGOMA Auto Repair Workshop, Madinat Zayed |
| **AI tools used** | [AI tools used](#ai-tools-used) |

---

## Changes since Milestone 3

At Milestone 3 on 15 December, two outside testers had tried a full tyre booking on their own phones, one as the business and one as the customer, and we had already built the two things they asked for: the busy switch and a shared GPS location for off-road places. Since then:

| When | What changed | See it |
|---|---|---|
| 16 Dec | **Requests reach the business on WhatsApp.** After booking, one tap sends the request to the chosen business on WhatsApp, so they see it even when the app is closed | [Live app](https://robinheera.github.io/dhafra-dock/app/) |
| 16 Dec | **The busy switch works live.** Price lists update while a visitor fills in a form, and the visitor is told straight away if the business they chose has just switched to busy | [Live app](https://robinheera.github.io/dhafra-dock/app/) |
| 16 Dec | **The app's own record as proof:** the testers' booking, downloaded from the app's activity summary | [`proof/dhafra_dock_activity.csv`](proof/dhafra_dock_activity.csv) |
| 18 Dec | **A local partner.** BAGOMA Auto Repair Workshop in Madinat Zayed signed a letter to offer vehicle storage and recovery to visitors through the app, at its own prices, and to tell its customers about Dhafra Dock | [Signed letter](partnership/BAGOMA-partnership-letter.pdf) |
| 19 Dec | **Partner confirms in writing.** BAGOMA's owner wrote that BAGOMA is actively working with us, has been promoting the app to its customers, and has introduced it to around 7 of them, 3 of whom took the app link | [His message](partnership/README.md#the-owners-confirmation) |
| Final | **Meet me at Liwa station.** In *Get it ready*, one tap asks the host to bring the vehicle to Liwa train station, for visitors arriving on the new Etihad Rail line | [Screenshot](docs/img/get-ready-train.png) |
| Final | **A demo link for judges.** `app/?demo` runs in your browser with two sample businesses, so every step can be tried on one phone | [Try it](https://robinheera.github.io/dhafra-dock/app/?demo) |
| Final | **A new demo video with a voice-over**, slower and in full HD so every screen can be read | [YouTube](https://youtu.be/Xc5QMBtuNgc) |
| Final | **Tested and fixed.** An automated test runs every main flow and the demo link (28 of 28 checks passed with 0 errors on 18 December), and a booking made between 11 pm and midnight no longer suggests a time that has already passed | [`tests/last_run.txt`](tests/last_run.txt) |
| Final | **README rebuilt around the judging criteria**, with what already exists, each claim with its proof and status, sourced numbers, and who runs it and what it costs. Also new: screenshots, a demo video, an 8-slide pitch deck and a handover guide | [Demo video](https://youtu.be/Xc5QMBtuNgc), [deck](docs/Dhafra-Dock-pitch.pdf), [handover guide](docs/HANDOVER.md) |

---

## 1. Working MVP: try it in 2 minutes

Everything below works today on one phone or computer, with no account in our shared database:

1. Open **https://robinheera.github.io/dhafra-dock/app/?demo** and choose English or العربية.
2. **Create account → Visiting Liwa.** Use any name, any 05 number and any password of 6 or more characters: in the demo, it all stays in your browser.
3. **Book a tyre air point.** Pick a place and *Pump air in*. The price list shows both sample businesses with their own prices, the 20% offer and the smart pick's reasons. Choose one and send.
4. **Profile → Log out**, then **I already have an account**: log in as the business you chose, the garage (050 000 0001) or the tyre service (050 000 0002), with the password `demo123`. Accept the job and mark it done.
5. Log back in as yourself, open **My requests**, leave a review and see your 20 points.
6. **Store a vehicle** with the garage. Once the garage has checked it in, tap **Get it ready → By train? Meet me at Liwa station**: the garage now sees "Deliver to: Liwa train station".
7. Press **Stuck in the sand?** to send a recovery request with your location, then switch the whole app to **Arabic** with the language button.

*Start the demo again* on the welcome screen resets it. The [live app](https://robinheera.github.io/dhafra-dock/app/) works the same way in shared mode, between two phones, with an alert as each request arrives.

### What backs each claim

| Claim | Evidence | Status |
|---|---|---|
| The app works end to end: storage, Get it ready (including delivery to the station), tyre points, recovery, accept and decline, the busy switch, reviews, points, English and Arabic | The demo link above; our [automated test](tests/last_run.txt) of every main flow and of the demo link (28 of 28 checks passed, 0 errors, 18 December); the [demo video](https://youtu.be/Xc5QMBtuNgc) | ✅ Proven |
| Real people can use it without help | Two people outside our team, a tyre shop worker and a 4x4 owner from Al Ain, booked and did a tyre job on their own phones, both without help ([their answers](proof/testers/README.md), [video](https://www.youtube.com/watch?v=UH3eGjff3qE)) | ✅ Proven, small test |
| Prices are clear before booking | Both testers said yes; every form shows each business's price before booking | ✅ Proven |
| We change it for its users | Both testers' requests were built within a day: the *Taking new requests* switch, and a shared GPS location for off-road places ([what we changed](proof/testers/README.md#what-we-learned)) | ✅ Proven |
| The app keeps its own record | [`proof/dhafra_dock_activity.csv`](proof/dhafra_dock_activity.csv), downloaded from the app: the testers' booking on 14 December, AED 20 after the business's 20% offer, accepted and marked done | ✅ Proven, one job |
| Only the customer who booked can review | [`firebase/firestore.rules`](firebase/firestore.rules) accept a review only from the visitor on that job, only after it's finished, never from the business. Limit: phone numbers aren't checked by SMS yet, so one person could open two accounts | ✅ With a stated limit |
| Local businesses will offer their services through it | BAGOMA Auto Repair Workshop in Madinat Zayed signed a letter on 18 December to offer vehicle storage and recovery through the app ([letter](partnership/BAGOMA-partnership-letter.pdf)) | ✅ ✅ Signed, and confirmed in writing on 19 December ([his message](partnership/README.md#the-owners-confirmation)). Its first jobs are still to come |
| Businesses in Liwa town will join | None yet. The prices and the three tyre points in the app are samples | ❌ Not yet: our first step after the hackathon |
| Train visitors will use it | The station delivery is built and tested, but no train visitor has used it yet | ⚠️ Built, not yet tried by a visitor |

---

## 2. Problem and fit

### The problem

People who come to Liwa for dune driving and camping own buggies, quad bikes, 4x4s and caravans, but they keep them in Abu Dhabi, Dubai or Al Ain. Liwa is about 3 hours by car from Abu Dhabi and 4 to 4.5 hours from Dubai ([YallaMotor](https://www.yallamotor.com/en/news/the-liwa-international-festival-2025-54905)), and there is nowhere in Liwa to leave a vehicle between trips, so buggies, quad bikes and caravans travel there and back on a trailer every time. Nothing they own stays behind for a Liwa business to look after.

Three things go wrong on these trips:

- **Towing.** With nowhere to leave a buggy or a caravan, it goes home on the trailer after every trip, 3 hours each way.
- **Tyres.** Tyres are let down before the dunes and pumped back up before the highway ([Khaleej Times](https://www.khaleejtimes.com/videos/kt-desert-drive-pay-extra-attention-to-the-tyres-before-cruising-up-the-dunes)). Our customer tester, a 4x4 owner who drives to Liwa for weekend dune trips, wanted a tyre service *"instead of driving slowly on low PSI tires searching for an open petrol station or waiting in long queues"*.
- **Getting stuck.** One volunteer rescue couple alone has helped more than 6,000 stranded vehicles in the UAE for free ([Gulf News](https://gulfnews.com/uae/people/the-uae-couple-rescuing-stranded-drivers-for-free-and-how-theyve-helped-more-than-6000-vehicles-1.500672635)).

The new train makes this sharper: since late November 2026, **Etihad Rail runs passenger trains to Liwa**, about 1 hour 20 minutes from Abu Dhabi ([Khaleej Times](https://www.khaleejtimes.com/uae/transport/etihad-rail-8-daily-train-trips-liwa-festival-abu-dhabi)). But a train can't carry your buggy, and from the station visitors need a taxi or a rental car ([Khaleej Times](https://www.khaleejtimes.com/transport/liwa-festival-tickets-train-taxi-fares-food-guide)).

### Who it's for

| Who | What they need | How they use Dhafra Dock |
|---|---|---|
| **Visitors** who bring their own buggy, quad bike, 4x4 or caravan to Liwa | No towing, safe tyre pressure, and help nearby when stuck | Store the vehicle in Liwa, book a tyre point, ask for recovery, and compare every business's price first |
| **Liwa and Madinat Zayed businesses**: garages with yards, tyre shops, recovery drivers, young locals with a pickup | Paid work from these regular visitors | Set their own prices and offers, accept or decline jobs, and build a rating |
| **Train visitors** on the new Etihad Rail line | Their own vehicle in Liwa without the 3-hour drive | *Get it ready* at Liwa train station |

### Why it fits Track 2: Community

- **The money stays in Al Dhafra.** Local businesses set their own prices and keep all of it: we take no commission, and visitors pay them directly.
- **The work goes to locals.** Hosts and helpers are Liwa and Madinat Zayed people and businesses, and a new one gets a fair start: an opening offer, a "New" badge and the same starting rating as everyone else.
- **Visitors can come back more often**, outside festival season too, because their vehicle is already waiting in Liwa.
- **Safer trips:** tyres done right before the highway, and a nearby helper when someone is stuck. The app says to call 999 or 998 first if anyone is hurt.
- **Arabic and English** on every screen, with one button.

---

## 3. Evidence from real users

Two people outside our team tested Dhafra Dock on their own phones on 14 December, in the desert near Al Ain: one as the business and one as the customer.

| Tester | Who they are, in their words | What they did | What they told us |
|---|---|---|---|
| **A, the business** | Works at a tyre and 4x4 service shop in Al Ain providing *"the exact same desert vehicle services that garages offer in Al Dhafra"* | Joined as a business, set a 20% offer, accepted the booking and marked it done | Did it without help; setting prices and an offer was clear; *"very likely"* to offer services on an app like this |
| **B, the customer** | Al Ain resident and 4x4 owner who drives *"out to Liwa and across Al Dhafra for weekend dune driving and desert camping"* | Compared the prices and booked a tyre air service | Did it without help; knew the price before booking; *"very likely"* to use it on a real trip to Liwa |

**What they asked for, and what we built**

| They asked | What we built | When |
|---|---|---|
| The business: *"An easy toggle to mark myself busy or offline when the shop or mobile unit already has a queue"* | A *Taking new requests* switch: a busy business leaves every price list until it switches back. Since 16 December, a visitor is told at once if their chosen business goes busy | 15 December, improved 16 December |
| The customer: *"a live GPS pin drop option for desert exit points in Liwa, since street addresses do not work off-road"* | *Somewhere else* with *Share my location* on tyre jobs; the business gets directions to the pin | 15 December |

The app's own record of their booking is in [`proof/dhafra_dock_activity.csv`](proof/dhafra_dock_activity.csv): a tyre job on 14 December, AED 20 after the business's 20% offer, accepted and marked done. Their full answers, their consent and the [test video](https://www.youtube.com/watch?v=UH3eGjff3qE) are in [`proof/testers/`](proof/testers/README.md).

**Limits:** two testers, both from Al Ain rather than Liwa, and one real job. No Liwa business and no train visitor has used it yet.

---

## 4. Novelty: what's new, and what already exists

### What's new

1. **A home base for your own vehicle, all year.** Your buggy, quad bike, 4x4 or caravan waits in Liwa between trips, checked and ready. Nothing we found does this outside festival season.
2. **Train + your own vehicle.** With the new rail line, a visitor can take the train to Liwa and find their own buggy or 4x4 waiting at the station, ready to ride. No towing and no 3-hour drive. Without Dhafra Dock, coming by train means leaving your own vehicle at home.
3. **Bookable tyre air points at the dune edge**, with each business's price shown before booking.
4. **Liwa locals are the providers, and they keep every dirham.** We take no commission. New businesses get a fair start: everyone starts with the same rating, offers up to 50% off help win first customers, and the smart pick never pushes a newcomer down.
5. **A suggestion that explains itself.** The smart pick shows its reasons ("Lowest price: AED 22", "Closest to Mezaira'a: under 1 km"), and only customers who booked a job can review it.

### What already exists, and how we're different

| Today's option | What it does well | What it misses |
|---|---|---|
| **Festival RV parking and camping**, booked through the festival's official app ([Khaleej Times](https://www.khaleejtimes.com/uae/uaes-liwa-festival-2027-guide-free-entry-6000-drone-shows-camping-fireworks)), including Liwa Sports Club's serviced parking with power, water and drainage ([Liwa Sports Club](https://lsc.ae/mec-category/liwa-activities)), which held 840 caravans in the 2024 season ([Nukta](https://nukta.com/liwa-sports-club-attempts-to-set-new-world-record)) | A serviced place for people **staying in** their caravan or camp during the festival | Only during the festival, and only while you're there. Your vehicle can't wait in Liwa between trips, and nobody prepares or delivers it |
| **Family or friends near the desert** | Free and trusted | Only for people who have them. No check-ins, no photos, no delivery, and nothing is recorded |
| **Free volunteer rescue**, such as the **[UAE Rescue Group app (إنقاذ الإمارات)](https://apps.apple.com/ae/app/id1455614366)** and **[BlueRex Offroad Rescue](https://gulfnews.com/uae/people/the-uae-couple-rescuing-stranded-drivers-for-free-and-how-theyve-helped-more-than-6000-vehicles-1.500672635)** | Free help anywhere in the UAE | Depends on a volunteer being free and nearby. We don't replace volunteers: Dhafra Dock adds paid local helpers with a price you see first, and towing to a garage |
| **Recovery companies**, such as **[Bada Zayed Recovery Service](https://carrecoverybadazayed.odoo.com)** | Paid 24/7 towing and desert recovery in the Western Region, including Liwa | One company at a time: no storage or tyre points, and no way to compare helpers' prices |
| **Tyre checkpoints at organised drives**, such as the **[KT Desert Drive](https://www.khaleejtimes.com/videos/kt-desert-drive-pay-extra-attention-to-the-tyres-before-cruising-up-the-dunes)** | Safe tyre pressure for that event's drivers | Only during the event |
| **Buggy rental companies**, mostly around Dubai | Vehicles ready to ride | You ride their vehicles, not your own |
| **City storage yards**, such as **[Dubai RTA's 335-space yard for caravans, boats and trailers](https://www.rta.ae/wps/portal/rta/ae/home/news-and-media/all-news/NewsDetails/launching-al-ruwayyah-yard-to-streamline-parking-for-caravans-boats-and-trailers)** | Organised parking in the city | Hours from the desert, with no preparation or delivery |
| **Train + taxi or rental car** ([Khaleej Times](https://www.khaleejtimes.com/transport/liwa-festival-tickets-train-taxi-fares-food-guide)) | Fast, no driving | You can't bring your own buggy or 4x4 |
| **Dhafra Dock** | Your own vehicle waits in Liwa all year, prepared and delivered to your camp or the train station; bookable tyre points; nearby helpers; every business's own price side by side; verified reviews; English and Arabic | Starts small: a few hosts in Liwa and Madinat Zayed (see [Limits](#limits)) |

**In one line:** the festival parks caravans for people staying at the festival; Dhafra Dock keeps your own desert vehicle in Liwa between trips, run by Liwa locals, so you can come back any weekend, even by train.

---

## 5. Feasibility and impact: who runs it, what it costs, who benefits

**Who runs it.** Our team runs the pilot, taking turns each week: answer messages, sign up and check new hosts, look at new reviews, and download the activity summary. Everything a new person needs is in [`docs/HANDOVER.md`](docs/HANDOVER.md), and all settings (places, prices, festival dates, tyre points) are at the top of one file, `app/app.js`, so a Liwa partner such as a garage or a youth group can take it over without writing code.

**What it costs: AED 0 a month.** The app is hosted free on GitHub Pages, and shared mode runs on Firebase's free Spark plan, which includes 1 GiB of storage, 50,000 reads and 20,000 writes a day ([Firebase](https://firebase.google.com/docs/firestore/pricing)). That is enough for a pilot. The app never handles payments, so there is no payment fee and no money to manage, and each business gives the AED 10 points discount itself (`voucherPaidBy: 'host'` in the settings), so nothing depends on our money.

**Who benefits, and by how much**

| Who | What they gain | How much |
|---|---|---|
| **Liwa and Madinat Zayed families, garages and young locals** | Monthly storage rent and paid jobs (tyres, preparation, delivery, recovery), with a rating that builds their reputation | **An example, not a forecast:** a garage yard storing 10 vehicles at the app's suggested AED 300 a month earns **AED 3,000 a month**. **100% stays with the business:** we take no commission |
| **New local businesses** | A fair start: an opening offer, a "New" badge and an equal starting rating | Offers up to 50% off, for a day, a week, a month or until turned off |
| **Visitors** | No towing, safer tyres for the drive home, help nearby, and their own vehicle waiting even if they come by train | Abu Dhabi to Liwa: about **3 hours** by car ([YallaMotor](https://www.yallamotor.com/en/news/the-liwa-international-festival-2025-54905)) or **1 hour 20 minutes** by train ([Khaleej Times](https://www.khaleejtimes.com/uae/transport/etihad-rail-8-daily-train-trips-liwa-festival-abu-dhabi)), with no trailer either way |
| **Liwa shops, fuel stations and cafés** | Visitors whose vehicles wait in Liwa can come back any weekend, not only in festival season | Measured during the pilot with the activity summary |

**The scale it can grow into:** the last Liwa International Festival welcomed **more than 700,000 visitors** over 23 days ([Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/arts-culture/liwa-international-festival-2026-liwa-2026-highlights-al-dhafra-region-as-leading-winter-tourism-destination-in-abu-dhabi/)), and the new train line brings people to Liwa without their vehicles.

**How we measure it:** the app's **Activity summary** counts visitors, businesses, requests, finished jobs, the average rating and **the income earned by local businesses**, and downloads a CSV with no names or phone numbers. We plan to publish it in `proof/` every month of the pilot.

**Pilot goals for the first 3 months** (goals, not results): 3 hosts in Liwa, 20 vehicles stored, 1 tyre point running on weekends, and a monthly activity report.

**The main risk** is that too few businesses join. The first has: BAGOMA Auto Repair Workshop in Madinat Zayed signed up to offer storage and recovery ([letter](partnership/BAGOMA-partnership-letter.pdf)), but no business in Liwa town has joined yet. Our first step after the hackathon is to sign up three there, starting with garages that already have a business licence and a yard, since storing vehicles for money needs one.

**If it grows:**

| When | What we change |
|---|---|
| More than a few hundred active users | Each phone loads only its own area's requests instead of everything, so it stays inside the free plan |
| More businesses join | Check phone numbers by SMS, and show a business's phone number only after a booking |
| Costs appear | Firebase's pay-as-you-go plan, covered by a small monthly fee for busy businesses or a local sponsor. Visitors always use it free |
| Storage for money grows | Work with licensed garages first (see [Limits](#limits)) |

---

## 6. Partnerships

**BAGOMA Auto Repair Workshop** (Industrial Area, Madinat Zayed, Al Dhafra Region) is our first partner. Its owner, Azizul Islam, signed a partnership letter dated 18 December 2026, with the workshop stamp: [**the signed letter**](partnership/BAGOMA-partnership-letter.pdf).

| The workshop agreed to | Details |
|---|---|
| **Offer two services through the app** | **Vehicle storage** between desert trips, and **vehicle recovery**: pulling stuck vehicles out of the sand and towing them to the workshop for repair |
| **Set its own prices** | Dhafra Dock is free for the workshop and takes no commission. Customers pay the workshop directly |
| **Bring in customers** | Answer requests in the app, tell its customers about Dhafra Dock and share the app with them |
| **Help improve it** | Work with our team to improve the service |
| **Be checked** | It agreed to the letter being published here. To check it, call the workshop on +971 50 135 3182, the number on the letter |

**Next:** set up the workshop business account in the live app with its prices, then find hosts in Liwa town. In December we also contacted a Liwa desert camp and a recovery company; neither has replied yet. How we got the letter, and a picture of it: [`partnership/`](partnership/README.md).

---

## Features

| Feature | Where |
|---|---|
| Sign up as a visitor, or as a business that chooses its place (one of the named places, or **somewhere else** with a shared location), its services, **its own prices** and an optional opening offer. Names are asked in English and Arabic, and the app fills in the second one | Sign-up, Profile |
| Vehicle storage for 2 days, 1 week, 1 month, the festival season or any number of days, and **Get it ready** with delivery to your camp or **Liwa train station** | Visitor home |
| Tyre air points: let air out, pump air in, or both, each with every business's own price | Visitor home |
| **Stuck in the sand?**: shares the phone's location, with two options (pull out, or pull out and tow to the nearest garage), sent to one helper or every available helper. Reminds people to call 999 or 998 first if anyone is hurt | Visitor home |
| **Price list** with each business's price, any offer, rating, distance and jobs done, sorted by price, distance or reviews. The request goes only to the business the visitor chooses, who accepts or declines | Every request form |
| **Smart pick** that suggests one business with up to three reasons, and never chooses | Every request form |
| **Busy switch**: a business turns *Taking new requests* off and leaves every price list until it turns it back on. Asked for by our business tester | Business home, Profile |
| **WhatsApp to the business**: one tap sends the request to the chosen business, with a link to open the app and accept | Request sent page, My requests |
| **Verified reviews** (1 to 5 stars and a few words) and **points** (20 per review; 80 points take AED 10 off one booking, given by the business) | My requests, Profile |
| Business jobs: accept, decline, "I'm on my way" with a Google Maps link, check-in, photo check-ins, Mark ready, Mark done, an off-duty switch for recovery, and **My prices** | Jobs, Profile |
| Live alerts with a banner and vibration when a request or update arrives (shared mode, while the app is open) | `app/cloud.js` |
| **Activity summary** with a CSV download that has no names or phone numbers | Profile → Activity summary |
| English and Arabic with one button, and it opens with a weak signal after the first visit | All screens, `app/i18n.js`, `app/sw.js` |
| Three ways to run it: the demo link (`?demo`: this browser only, with two sample businesses), prototype (saved on one phone) and shared (free Firebase, live between phones) | `app/app.js`, `app/cloud.js`, `firebase/firestore.rules` |

| Get it ready: delivery to Liwa train station | A business's home: jobs and income | Booking in Arabic, with smart pick | Activity summary, with no names |
|---|---|---|---|
| ![Get it ready: the visitor asks the host to bring the stored buggy to Liwa train station](docs/img/get-ready-train.png) | ![A business's home: vehicles stored, jobs done, expected income and the switch for taking new requests](docs/img/business-home.png) | ![Booking a tyre air point in Arabic, with the smart pick suggestion and each business's price](docs/img/price-list-arabic.png) | ![Activity summary: visitors, hosts, requests, rating and income for local businesses, with no names or phone numbers](docs/img/activity-summary.png) |

*Screens from the app with test accounts we made for these pictures.*

## Smart pick: how it suggests a business

The smart pick is a scoring rule, not a trained AI model, so anyone can check why a business was suggested. **It only suggests:** no business is chosen in advance, and the visitor always picks one.

1. Every business gets a review score. Each starts as if it had 3 reviews of 4 stars, so a new business isn't pushed down and one 5-star review can't put anyone on top: `review score = (4 × 3 + sum of stars) / (3 + number of reviews)`
2. It gets a price score (the lowest price scores 1, a price twice as high scores 0.5) and a distance score (the nearest scores 1, further ones less).
3. They are added with weights. Storage and tyres: price 45%, reviews 35%, distance 20%. Recovery, where speed matters most: distance 50%, price 25%, reviews 25%.
4. Only businesses within 50 km of the nearest one can be suggested. The highest total is suggested, with up to three reasons that are true compared with every other business: lowest price, a special offer, closest (by more than 1 km), best reviews or most jobs done.

**Assumptions:** a village centre stands in for each business's exact location (a business or visitor somewhere else can share their own), and distance is a straight line. The numbers are starting values in `SMART_PICK` and `PICK_WEIGHTS` in `app/app.js`, to be tuned with pilot data.

## Limits

- Requests pop up live while the app is open. When it's closed, the business gets them by WhatsApp.
- The starting prices (for example AED 100 to pull a vehicle out of the sand) and the three tyre points are samples until real businesses set their own.
- The demo link's two businesses are samples, its accounts stay in that browser only, and it hides the call and WhatsApp buttons, since the sample numbers aren't real.
- Some checks run in the app, not on a server: the agreed price and a visitor's points. Businesses see every booking, price and discount before they accept.
- Phone numbers aren't checked by SMS yet.
- Storing vehicles for money needs a business licence, so the service starts with hosts that already have one, such as garages with yards.
- Recovery is not an emergency service. If anyone is hurt, call 999 or 998 first.

## Privacy

- Sign-up asks only for a name (in English and Arabic), a UAE mobile number and a password.
- Passwords are never stored as plain text: salted SHA-256 hashes in prototype mode and the demo, and Firebase Authentication in shared mode.
- In shared mode, signed-in users can see each other's names and phone numbers so visitors and businesses can call each other. Only signed-in users can read anything, and the security rules stop people from changing other people's requests.
- A visitor's location is shared only when they ask for recovery, or tap *Share my location* for a place somewhere else.
- The activity CSV has no names or contact details. Reviews show no reviewer name.

## AI tools used

- **Claude (Anthropic)** planning, research, code drafting, and drafting the README, the pitch deck, the handover guide and the judges guide. Every commit was made by a team member.
- The **smart pick** and the **English ↔ Arabic name filling** (`app/names.js`) are fixed rules written in code, not AI models.
- Our team made every decision and tested the app with real people.

## How to run it

### 1. The app

1. Turn on GitHub Pages for this repo (**Settings → Pages →** deploy from the `main` branch, root folder). The app appears at `https://robinheera.github.io/dhafra-dock/app/`.
2. Fill in the settings at the top of `app/app.js`: the team WhatsApp number, the suggested starting prices in AED (`0` = free), the special-offer limit (`OFFERS`), the festival dates, vehicle types, the areas and the tyre points (each with map coordinates).
3. All English and Arabic text is in `app/i18n.js`.

To try it on a computer, run `python -m http.server` inside `app/` and open http://localhost:8000 (add `?demo` for the demo with two sample businesses).

### 2. Shared mode (free Firebase plan, about 15 minutes)

1. Go to https://console.firebase.google.com, choose **Add project**, name it (for example `dhafra-dock`) and finish. Google Analytics is not needed.
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable → Save.** People still only type their phone number and password; the app turns the number into a sign-in address.
3. **Build → Firestore Database → Create database**, pick a location close to the UAE, and start in **production mode**.
4. In Firestore, open **Rules**, replace everything with the contents of `firebase/firestore.rules`, and press **Publish**. Do this again whenever that file changes: the rules are what stop fake reviews.
5. **Project settings (gear) → Your apps → Web (`</>`) → Register app.** Copy the `firebaseConfig` object it shows.
6. In `app/app.js`, replace the `FIREBASE` settings with that object. These values are meant to be public; the security rules protect the data.
7. **Authentication → Settings → Authorized domains → Add domain:** `robinheera.github.io`.
8. Commit, push, and open the app on two phones: sign up as a visitor on one and as a business on the other.

Photos are stored as small compressed images inside the database, so no paid storage is needed.

### 3. The automated test

See [`tests/README.md`](tests/README.md). It runs the main flows in a browser and writes the result to `tests/last_run.txt`.

## Repository structure

```
JUDGES.md                one page for judges: how it works, how to run it, what is new and what is real
app/                     the app (settings at the top of app.js; all text in i18n.js)
firebase/firestore.rules who can read and change what in shared mode
docs/
  HANDOVER.md            how to run the pilot week by week, and how to hand it over
  Dhafra-Dock-pitch.pdf  the pitch deck (8 slides)
  img/                   screens of the app
tests/                   the automated test of the main flows and the demo link, and its last result
proof/                   testers' answers and the app's record of their booking (no names)
partnership/             the signed letter from BAGOMA Auto Repair Workshop, our first partner
```

## Credits

- Fonts: **IBM Plex Sans** and **IBM Plex Sans Arabic** (Google Fonts, SIL Open Font License).
- Shared mode: **Firebase** by Google.

## Team

1. Robin Heera
2. Mohammed Nahyan Ashraf
3. Jeriah Daniel Stephenson

## License

MIT License, see `LICENSE`. Built for the Tatweer Hackathon, Edition 2.
