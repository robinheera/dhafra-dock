# Dhafra Dock · مرسى الظفرة

**A home base in Liwa for your own desert vehicle, run by Liwa locals: vehicle storage, tyre air points and help when you're stuck in the sand.**

Built for the **Tatweer Hackathon, Edition 2, Track 2: Community**.

![Dhafra Dock in four screens: compare every garage's own price, agree the vehicle's condition at check-in, come by train and meet it in the desert, and the garage's phone turning red when someone isn't back from the dunes](docs/img/hero.png)

*Ahmed, Saeed, Khalfan and Mariam in these screens are samples we made for the pictures, not real people or businesses, and their prices are only examples.*

| | |
|---|---|
| ⚖️ **For judges** | [JUDGES.md](JUDGES.md): how it works, how to run it, what is new and what is real, on one page |
| 📱📱 **See both sides at once** | **https://robinheera.github.io/dhafra-dock/app/two-phones.html**: the customer's phone and the garage's phone on one screen, in English, with live alerts between them. One tap turns either into Arabic. Nothing to sign up for |
| 🆕 **The newest version in one minute** | [Watch it](https://robinheera.github.io/dhafra-dock/docs/demo-23-december.mp4): the customer and the garage side by side, both in English, from the price list to what happens when someone isn't back from the dunes |
| ▶️ **Or use it yourself** | https://robinheera.github.io/dhafra-dock/app/?demo: the demo with your own account, kept in your browser ([the steps](#1-working-mvp-try-it-in-2-minutes)) |
| 🌐 **Live app** | https://robinheera.github.io/dhafra-dock/app/ (shared mode: accounts and requests go live between phones) |
| 🎬 **Demo video** | [Watch it on YouTube](https://youtu.be/Xc5QMBtuNgc): the whole app, step by step, with a voice-over and captions (recorded on 18 December, before the [latest improvements](#what-we-improved-since-19-december)) |
| 🤝 **Local partner** | **BAGOMA Auto Repair Workshop**, Madinat Zayed, signed up to offer vehicle storage and recovery through the app ([signed letter](partnership/BAGOMA-partnership-letter.pdf)) |
| 📊 **Pitch deck** | [`docs/Dhafra-Dock-pitch.pdf`](docs/Dhafra-Dock-pitch.pdf) |
| 🧪 **Tester video** | https://www.youtube.com/watch?v=UH3eGjff3qE (two outside testers on their own phones, before the changes we made from their feedback) |

**In short:** people who drive Liwa's dunes tow their buggies, quad bikes and caravans about 3 hours each way, because we couldn't find anywhere in Liwa that keeps them between trips. Dhafra Dock lets Liwa businesses store those vehicles, run tyre air points and pull out stuck vehicles, each at their own prices, in English and Arabic. And before someone drives into the dunes, their garage knows when to expect them back. Two outside testers did a full booking on their own phones without help, and our first local partner, BAGOMA Auto Repair Workshop in Madinat Zayed, has signed up to offer storage and recovery through the app.

### For the committee: where each criterion is answered

| Criterion | Section |
|---|---|
| **Working MVP** | [1. Working MVP: try it in 2 minutes](#1-working-mvp-try-it-in-2-minutes) |
| **Progress** | [What we improved since 19 December](#what-we-improved-since-19-december) |
| **Problem and fit** | [2. Problem and fit](#2-problem-and-fit) |
| **Evidence from real users** | [3. Evidence from real users](#3-evidence-from-real-users) and [Changes since Milestone 3](#changes-since-milestone-3) |
| **Novelty** | [4. Novelty: what's new, and what already exists](#4-novelty-whats-new-and-what-already-exists) |
| **Feasibility and impact** | [5. Feasibility and impact: who runs it, what it costs, who benefits](#5-feasibility-and-impact-who-runs-it-what-it-costs-who-benefits) |
| **Partnership** | [6. Partnerships](#6-partnerships): a signed letter from BAGOMA Auto Repair Workshop, Madinat Zayed |
| **AI tools used** | [AI tools used](#ai-tools-used) |

---

## What we improved since 19 December

Finished on 24 December, after we read our own app the way a visitor and a garage owner would.

**The five that matter most**

| What is new | Why it matters |
|---|---|
| **"Back by": somebody notices.** Before driving into the dunes, the owner tells the garage where they are going and until when. From then on the garage's phone watches the time. If they're late, it turns red and says what to do: call them, keep trying for half an hour, then call 999, and what to tell them. The owner can take one hour more, or say "I'm back", with one tap | There is often no signal in the dunes, and the people who know you're out there are usually hours away. The garage isn't. Only those two people can read the plan, and the database enforces it |
| **Come by train, and meet your buggy in the desert.** A buggy or a quad bike isn't allowed on the road, so it can't be driven away from a station. *Get it ready* now asks how you'll get to the dunes. **By taxi:** you choose the place and the time, for example Tal Moreeb at 16:15, and the garage meets you there with your buggy on its trailer. Or **with the garage**, from the station, if it has a seat for you. A 4x4 can simply wait at Liwa or Madinat Zayed station. The garage's price for bringing it and collecting it is shown before you ask | Since 30 November the train brings people to Liwa without their cars, and there is no festival shuttle from the station: a taxi to Tal Moreeb is about AED 50 ([Khaleej Times](https://www.khaleejtimes.com/uae/transport/liwa-festival-tickets-train-taxi-fares-food-guide)). This is the last part of the trip, and the app plans it for both sides |
| **A condition record both sides agree.** When a vehicle arrives, the garage records any damage, the fuel and the keys with a few taps. The owner agrees, or adds what is missing, and says when they have it back or reports a problem. The answers are choices, not text, so the garage taps them in Arabic and the owner reads them in English | It settles "what if it's damaged?" before anyone has to argue about it |
| **A poster for every garage's gate.** The garage's own phone draws it, in Arabic and English, with a QR code. Whoever scans it sees that garage's prices in their phone's language, with no account, and can go straight on to a booking. The activity summary counts the bookings that came from posters | "How will people find you?" At the gate, where they stop with their trailers. It costs one printed page |
| **[Two phones on one screen](https://robinheera.github.io/dhafra-dock/app/two-phones.html).** The customer's phone and the garage's phone, side by side, in English or Arabic. A request on one shows on the other at once, and a *Skip* button moves the story to the train, to the desert and past the time he said | Anyone can see both sides in a minute, without signing up or logging in and out |

![Two phones side by side. Ahmed tells Saeed's garage that he will be back from Tal Moreeb by 17:30. The clock jumps to 17:31, and Saeed's phone turns red: call Ahmed, keep trying for half an hour, then call 999](docs/img/back-by.gif)

**A new look, drawn for Liwa**

- **Every garage is a painted sign over a rolling shutter,** in its own colours and in both languages, like the workshops you pass on the way in. The price list is a street of them.
- **The picture says where your vehicle is before you read a word:** waiting at the shutter, inside the garage, on the trailer, with you, or out in the dunes. The garage sees its own yard: who is in, which place is free, and who is out.
- **The sky is Liwa's sky at that hour,** with that day's sunset. *Back by* shows the sun going down as the time runs out, and when somebody isn't back, the sky turns red on both phones.
- **All of it is our own drawing, made by code** ([`app/scene.js`](app/scene.js)). No stock photos and no picture library, so the app stays small and still opens with a weak signal.

**Also new for drivers**

- **The list shows what you ask for.** Sort by price and you see each price, by distance and you see the kilometres, by reviews and you see the stars and what each review was for.
- **One last look before anything is sent.** Tap a business and you see its price, its distance, its reviews and what it charges to bring your vehicle. Then you confirm, go back or cancel. If the price has changed in the meantime, the app asks again.
- **Stuck, and the phone can't find itself?** Choose the nearest place from a list, for example Tal Moreeb. The helper sees it, with the distance and directions.
- **Same as last time.** One tap fills in the last trip for the next one, and a finished tyre job can be booked again.
- **Things to bring with it:** drinking water, recovery boards, a shovel, a full tank. The garage sees them in its own language.
- **When nobody answers a call for help,** after five minutes the app shows who else to call, 999, and a button to ask every helper at once.
- **Help with no internet.** The app keeps the recovery helpers' numbers on the phone, and shows them with call and SMS buttons. The SMS carries your location.
- **A "yes" before you drive.** A garage can accept a request for a later day and check the vehicle in when it arrives.
- **Buggies come on a trailer.** Quad bikes are banned from public roads in Abu Dhabi ([Khaleej Times](https://www.khaleejtimes.com/uae/abu-dhabi-dh50000-fine-quad-bikes-e-scooters-crackdown)), and a dune buggy isn't a road vehicle either. The app says so, and the garage gets directions to the place in the desert where you meet.
- **A taxi, both ways.** The request has a button that calls Abu Dhabi Taxi, for the way to the dunes and for the way back to the station.

**Also new for garages**

- **Mark done.** Once the garage has handed the vehicle over, in the desert, at a station or at its own gate, one tap finishes the job. It doesn't have to wait for the owner, who is asked on their own phone if everything is fine.
- **It knows when to collect.** When the owner says when they'll be back from the dunes, the garage that brought the vehicle sees where and when to collect it.
- **What can my yard earn?** Two sliders, vehicles and monthly price, show the sum for a full and a half-full yard. It says it's a sum, not a promise.
- **The garage hears from the owner:** live alerts when the owner wants the vehicle, changes the time or place, cancels, or has it back.
- **"Licence checked":** a mark in the price list that only our team can add, after seeing a business's trade licence. No business has it yet.

**Under the hood**

- **Stricter database rules.** Only the owner can change where their vehicle goes. Only the garage that has it can write its condition, and not after the owner has answered. Nobody can change what was booked once the price is agreed, and a garage can't touch another garage's jobs.
- **"Sent" means sent.** With no signal, a request says *Not sent yet*, and goes by itself as soon as there is one. If it's a call for help, the app shows right away who to call or text.
- **Two helpers, one job.** When two of them take the same call at the same moment, one gets it, and the other is told that somebody was faster.
- **A phone that was asleep catches up.** When a phone wakes up or changes network, the app hangs up and connects again, so both sides always say the same.
- **Fixed:** a weak signal at the start could sign you out, opening the page again on a booking form could leave it on "Loading", and sharing a location could fail without saying why. An offer changed to "until I turn it off" kept its old end date, and on small phones a long status could cut a title in the middle of a word.
- **News comes from the top,** like any message on a phone, so it never covers the button you need next. On a small phone the pictures give way to the buttons.
- **Easier to read:** every screen checked at seven widths, in both languages, for cut-off text, small buttons, weak contrast and screen readers.
- **Clearer terms in the live app,** with where the data is kept and who can see what.
- **Automated test: 84 checks,** up from 28, and all pass ([`tests/last_run.txt`](tests/last_run.txt)).

![The same list in three orders. By price: AED 300, AED 324 and AED 330. By distance: under 1 km, 55 km and 60 km. By reviews: 5.0 stars and 4.7 stars. Then the last look before sending: price, distance, reviews, and Confirm, Go back or Cancel request](docs/img/price-distance-reviews.png)

| Before the dunes | The poster | The page behind its code | What can my yard earn? |
|---|---|---|---|
| ![Going into the dunes? The visitor writes Tal Moreeb, today, before 17:30, and taps Tell Saeed](docs/img/before-the-dunes.png) | ![A poster in Arabic and English: Don't tow it home. Leave it here. With a QR code and the garage's name](docs/img/poster.png) | ![A garage's own page, with its prices for storage, tyres and recovery](docs/img/garage-page.png) | ![Ten vehicles at AED 300 a month: AED 3,000 if the yard is full, AED 1,500 if it is half full](docs/img/yard-calculator.png) |

*The garage on this poster is a sample. You can scan it: it opens that sample garage in the demo.*

| The garage writes it in Arabic | The owner reads it in English and agrees | Coming by train |
|---|---|---|
| ![A garage's phone in Arabic: no damage, fuel half, two keys](docs/img/check-in-arabic.png) | ![The owner's phone in English shows the same record, with Yes, I agree](docs/img/condition-record.png) | ![Get it ready, by train: from Liwa station the visitor takes a taxi, and writes where in the desert they meet and when](docs/img/get-ready-train.png) |

---

## Changes since Milestone 3

At Milestone 3 on 15 December, two outside testers had tried a full tyre booking on their own phones, one as the business and one as the customer, and we had already built the two things they asked for: the busy switch and a shared GPS location for off-road places. Since then:

| When | What changed | See it |
|---|---|---|
| 16 Dec | **Requests reach the business on WhatsApp.** After booking, one tap sends the request to the chosen business on WhatsApp, so they see it even when the app is closed | [Live app](https://robinheera.github.io/dhafra-dock/app/) |
| 16 Dec | **The busy switch works live.** Price lists update while a visitor fills in a form, and the visitor is told straight away if the business they chose has just switched to busy | [Live app](https://robinheera.github.io/dhafra-dock/app/) |
| 16 Dec | **The app's own record as proof:** the testers' booking, downloaded from the app's activity summary | [`proof/dhafra_dock_activity.csv`](proof/dhafra_dock_activity.csv) |
| 18 Dec | **A local partner.** BAGOMA Auto Repair Workshop in Madinat Zayed signed a letter to offer vehicle storage and recovery to visitors through the app, at its own prices, and to tell its customers about Dhafra Dock | [Signed letter](partnership/BAGOMA-partnership-letter.pdf) |
| Final | **Meet me at Liwa station.** In *Get it ready*, one tap asks the host to bring the vehicle to Liwa train station, for visitors arriving on the new Etihad Rail line | [Improved since](#what-we-improved-since-19-december) |
| Final | **A demo link for judges.** `app/?demo` runs in your browser with two sample businesses, so every step can be tried on one phone | [Try it](https://robinheera.github.io/dhafra-dock/app/?demo) |
| Final | **A new demo video with a voice-over**, slower and in full HD so every screen can be read | [YouTube](https://youtu.be/Xc5QMBtuNgc) |
| Final | **Tested and fixed.** An automated test runs every main flow and the demo link (28 checks on 18 December, all passed), and a booking made between 11 pm and midnight no longer suggests a time that has already passed | [`tests/last_run.txt`](tests/last_run.txt) |
| Final | **README rebuilt around the judging criteria**, with what already exists, each claim with its proof and status, sourced numbers, and who runs it and what it costs. Also new: screenshots, a demo video, a pitch deck and a handover guide | [Demo video](https://youtu.be/Xc5QMBtuNgc), [deck](docs/Dhafra-Dock-pitch.pdf), [handover guide](docs/HANDOVER.md) |

---

## 1. Working MVP: try it in 2 minutes

**The quick way, both sides at once:** open **https://robinheera.github.io/dhafra-dock/app/two-phones.html**. The line at the top tells you what to tap next. On a phone, switch between the two sides with one tap. The *Skip* button jumps ahead in the story: to the train, to the desert, and past the time Ahmed said he'd be back.

**The full way, with your own account.** Everything below works today on one phone or computer, with nothing saved in our shared database:

1. Open **https://robinheera.github.io/dhafra-dock/app/?demo** and choose English or العربية.
2. **Create account → Visiting Liwa.** Use any name, any 05 number and any password of 6 or more characters: in the demo, it all stays in your browser.
3. **Book a tyre air point.** Pick a place and *Pump air in*. The price list shows three sample businesses with their own prices, Khalfan's 20% offer and the smart pick's reasons. Sort it by price, distance or reviews. Tap one, check the details and **Confirm**.
4. **Profile → Log out**, then **I already have an account**: log in as the business you chose, Saeed (050 000 0001), Khalfan (050 000 0002) or Mariam (050 000 0003), with the password `demo123`. Accept the job and mark it done.
5. Log back in as yourself, open **My requests**, leave a review and see your 20 points.
6. **Store a vehicle** with Saeed. Log in as Saeed, tap **Check in vehicle** and record its condition. Back as yourself, tap **Yes, I agree**, then **Get it ready → I'm coming by train**. For a buggy or a quad bike, choose the taxi and write Tal Moreeb: Saeed now sees where you meet, the time and the agreed price.
7. **Drive into the dunes.** As Saeed, tap **Mark ready**, then **Mark done** once you have handed it over (and open **Profile → My poster** to scan it). Back as yourself, tap **Yes, all fine** and tell Saeed where you're going and until when.
8. Press **Stuck in the sand?** to send a recovery request with your location, or with the nearest place, then switch the whole app to **Arabic** with the language button.

*Start the demo again* on the welcome screen resets it. The [live app](https://robinheera.github.io/dhafra-dock/app/) works the same way in shared mode, between two phones, with an alert as each request arrives.

### What backs each claim

| Claim | Evidence | Status |
|---|---|---|
| The app works end to end: storage with a condition record, Get it ready (by taxi to the desert, or at either train station), tyre points, recovery, accept and decline, the busy switch, reviews, points, English and Arabic | The two links above; our [automated test](tests/last_run.txt) of every main flow, both links and the no-internet screen (84 of 84 checks passed, 0 errors, 24 December); the [demo video](https://youtu.be/Xc5QMBtuNgc) | ✅ Proven |
| Real people can use it without help | Two people outside our team, a tyre shop worker and a 4x4 owner from Al Ain, booked and did a tyre job on their own phones, both without help ([their answers](proof/testers/README.md), [video](https://www.youtube.com/watch?v=UH3eGjff3qE)) | ✅ Proven, small test |
| Prices are clear before booking | Both testers said yes; every form shows each business's price before booking | ✅ Proven |
| We change it for its users | Both testers' requests were built within a day: the *Taking new requests* switch, and a shared GPS location for off-road places ([what we changed](proof/testers/README.md#what-we-learned)) | ✅ Proven |
| The app keeps its own record | [`proof/dhafra_dock_activity.csv`](proof/dhafra_dock_activity.csv), downloaded from the app: the testers' booking on 14 December, AED 20 after the business's 20% offer, accepted and marked done | ✅ Proven, one job |
| Only the customer who booked can review | [`firebase/firestore.rules`](firebase/firestore.rules) accept a review only from the visitor on that job, only after it's finished, never from the business. Limit: phone numbers aren't checked by SMS yet, so one person could open two accounts | ✅ With a stated limit |
| Local businesses will offer their services through it | BAGOMA Auto Repair Workshop in Madinat Zayed signed a letter on 18 December to offer vehicle storage and recovery through the app ([letter](partnership/BAGOMA-partnership-letter.pdf)) | ✅ Signed. Its first jobs are still to come |
| People will store their vehicles through it | Nobody outside our team has stored a vehicle yet. The real job so far was a tyre booking | ❌ Not yet: this is what the pilot is for |
| Businesses in Liwa town will join | None yet. The prices and the three tyre points in the app are samples | ❌ Not yet: our first step after the hackathon |
| Train visitors will use it | Meeting a train visitor in the desert, or at the station, is built and tested, but no train visitor has used it yet | ⚠️ Built, not yet tried by a visitor |
| The garage notices when someone isn't back | "Back by" works between two phones, and [the rules](firebase/firestore.rules) let only the two people in it read the plan. We tested it ourselves; nobody has used it on a real trip yet | ⚠️ Built, not yet tried on a real trip |
| People will find a garage by its poster | Every business can make its poster, and the app counts the bookings that come from it. No poster is up at a gate yet | ⚠️ Built, not yet tried |

---

## 2. Problem and fit

### The problem

People who come to Liwa for dune driving and camping own buggies, quad bikes, 4x4s and caravans, but they keep them in Abu Dhabi, Dubai or Al Ain. Liwa is about 3 hours by car from Abu Dhabi and 4 to 4.5 hours from Dubai ([YallaMotor](https://www.yallamotor.com/en/news/the-liwa-international-festival-2025-54905)), and we couldn't find anywhere in Liwa that keeps a vehicle between trips, so buggies, quad bikes and caravans travel there and back on a trailer every time. Nothing they own stays behind for a Liwa business to look after.

Three things go wrong on these trips:

- **Towing.** With nowhere to leave a buggy or a caravan, it goes home on the trailer after every trip, 3 hours each way.
- **Tyres.** Tyres are let down before the dunes and pumped back up before the highway ([Khaleej Times](https://www.khaleejtimes.com/videos/kt-desert-drive-pay-extra-attention-to-the-tyres-before-cruising-up-the-dunes)). Our customer tester, a 4x4 owner who drives to Liwa for weekend dune trips, wanted a tyre service *"instead of driving slowly on low PSI tires searching for an open petrol station or waiting in long queues"*.
- **Getting stuck.** One volunteer rescue couple alone has helped more than 6,000 stranded vehicles in the UAE for free ([Gulf News](https://gulfnews.com/uae/people/the-uae-couple-rescuing-stranded-drivers-for-free-and-how-theyve-helped-more-than-6000-vehicles-1.500672635)).

The new train makes this sharper: since 30 November 2026, **Etihad Rail runs passenger trains to Madinat Zayed and Liwa** ([Arabian Business](https://www.arabianbusiness.com/business/transport/etihad-rail-new-uae-passenger-stations-november-30)), about 1 hour 20 minutes from Abu Dhabi to Liwa ([Khaleej Times](https://www.khaleejtimes.com/uae/transport/etihad-rail-8-daily-train-trips-liwa-festival-abu-dhabi)). There are four trains a day each way until 3 January, for the festival. It started with one a day ([DubiCars](https://www.dubicars.com/news/etihad-rail-madinat-zayed-liwa-passenger-stations.html)), and after 3 January Etihad Rail's live schedule shows one a day again (we checked 8 and 10 January, on 23 December). But a train can't carry your buggy, and from the station visitors need a taxi or a rental car ([Khaleej Times](https://www.khaleejtimes.com/transport/liwa-festival-tickets-train-taxi-fares-food-guide)).

### Who it's for

| Who | What they need | How they use Dhafra Dock |
|---|---|---|
| **Visitors** who bring their own buggy, quad bike, 4x4 or caravan to Liwa | No towing, safe tyre pressure, and help nearby when stuck | Store the vehicle in Liwa, book a tyre point, ask for recovery, and compare every business's price first |
| **Liwa and Madinat Zayed businesses**: garages with yards, tyre shops, recovery drivers, young locals with a pickup | Paid work from these regular visitors | Set their own prices and offers, accept or decline jobs, and build a rating |
| **Train visitors** on the new Etihad Rail line | Their own vehicle in Liwa without the 3-hour drive | *Get it ready*: it meets them in the desert after a taxi ride, or at Liwa or Madinat Zayed train station |

### Why it fits Track 2: Community

- **The money stays in Al Dhafra.** Local businesses set their own prices and keep all of it: we take no commission, and visitors pay them directly.
- **The work goes to locals.** Hosts and helpers are Liwa and Madinat Zayed people and businesses, and a new one gets a fair start: an opening offer, a "New" badge and the same starting rating as everyone else.
- **Visitors can come back more often**, outside festival season too, because their vehicle is already waiting in Liwa.
- **Safer trips, because someone local is looking out for you:** the garage that hands you your vehicle knows when to expect you back, tyres are done right before the highway, and a helper is nearby when you're stuck. The app says to call 999 or 998 first if anyone is hurt.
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
2. **Train + your own vehicle.** With the new rail line, a visitor can take the train to Liwa and a taxi to the dunes, and find their own buggy waiting there, brought by the garage at the time they chose. A 4x4 can wait at the station itself. No towing and no 3-hour drive. Without Dhafra Dock, coming by train means leaving your own vehicle at home.
3. **The garage is also the one who notices.** Phones can already tell a friend when you're late. Here it's the local garage that handed you the vehicle, on its own phone and in its own language, close enough to do something about it.
4. **Bookable tyre air points at the dune edge**, with each business's price shown before booking.
5. **Liwa locals are the providers, and they keep every dirham.** We take no commission. New businesses get a fair start: everyone starts with the same rating, offers up to 50% off help win first customers, and the smart pick never pushes a newcomer down.
6. **A handover both sides can trust.** The garage records the vehicle's condition when it arrives and the owner agrees, each in their own language, and the database keeps it from being changed afterwards.
7. **A suggestion that explains itself.** The smart pick shows its reasons ("Lowest price: AED 22", "Closest to Mezaira'a: under 1 km"), and only customers who booked a job can review it.

### What already exists, and how we're different

| Today's option | What it does well | What it misses |
|---|---|---|
| **Festival RV parking and camping**, booked through the festival's official app ([Khaleej Times](https://www.khaleejtimes.com/uae/uaes-liwa-festival-2027-guide-free-entry-6000-drone-shows-camping-fireworks)), including Liwa Sports Club's serviced parking with power, water and drainage ([Liwa Sports Club](https://lsc.ae/mec-category/liwa-activities)), which held 840 caravans in the 2024 season ([Nukta](https://nukta.com/liwa-sports-club-attempts-to-set-new-world-record)) | A serviced place for people **staying in** their caravan or camp during the festival | Only during the festival, and only while you're there. Your vehicle can't wait in Liwa between trips, and nobody prepares or delivers it |
| **Family or friends near the desert** | Free and trusted | Only for people who have them. No check-ins, no photos, no delivery, and nothing is recorded |
| **Free volunteer rescue**, such as the **[UAE Rescue Group app (إنقاذ الإمارات)](https://apps.apple.com/ae/app/id1455614366)** and **[BlueRex Offroad Rescue](https://gulfnews.com/uae/people/the-uae-couple-rescuing-stranded-drivers-for-free-and-how-theyve-helped-more-than-6000-vehicles-1.500672635)** | Free help anywhere in the UAE | Depends on a volunteer being free and nearby. We don't replace volunteers: Dhafra Dock adds paid local helpers with a price you see first, and towing to a garage |
| **Recovery companies**, such as **[Bada Zayed Recovery Service](https://carrecoverybadazayed.odoo.com)** and **[Desert Rescue UAE](https://desertrescueae.com/liwa-festival-2026.html)** | Paid 24/7 towing and desert recovery in the Western Region, including Liwa and the festival area | One company at a time, with the price on request: no storage between trips, and no way to compare helpers' prices |
| **Tyre checkpoints at organised drives**, such as the **[KT Desert Drive](https://www.khaleejtimes.com/videos/kt-desert-drive-pay-extra-attention-to-the-tyres-before-cruising-up-the-dunes)** | Safe tyre pressure for that event's drivers | Only during the event |
| **Telling a friend**, for example with [Check In on iPhone](https://support.apple.com/guide/personal-safety/ips56b5bc469/web) | A friend is told when you don't arrive | Both people need an iPhone, and the friend may be hours from Liwa. *Back by* tells the garage near you, on any phone |
| **Buggy rental companies**, mostly around Dubai | Vehicles ready to ride | You ride their vehicles, not your own |
| **City storage yards**, such as **[Dubai RTA's 335-space yard for caravans, boats and trailers](https://www.rta.ae/wps/portal/rta/ae/home/news-and-media/all-news/NewsDetails/launching-al-ruwayyah-yard-to-streamline-parking-for-caravans-boats-and-trailers)** | Organised parking in the city | Hours from the desert, with no preparation or delivery |
| **Train + taxi or rental car** ([Khaleej Times](https://www.khaleejtimes.com/transport/liwa-festival-tickets-train-taxi-fares-food-guide)) | Fast, no driving | You can't bring your own buggy or 4x4 |
| **Dhafra Dock** | Your own vehicle waits in Liwa all year, prepared and delivered to your camp, to the dunes or to either train station; a condition record both sides agree; a garage that notices if you're not back; bookable tyre points; nearby helpers; every business's own price side by side; verified reviews; English and Arabic | Starts small: a few hosts in Liwa and Madinat Zayed (see [Limits](#limits)) |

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

**How we measure it:** the app's **Activity summary** counts visitors, businesses, requests, finished jobs, the average rating, the bookings that came from a garage's poster and **the income earned by local businesses**, and downloads a CSV with no names or phone numbers. We plan to publish it in `proof/` every month of the pilot.

**Pilot goals for the first 3 months** (goals, not results): in January, 3 hosts in Liwa, each with a yard and a licence. In February, a poster at each garage's gate and 1 tyre point running on weekends. By the end of March, 20 vehicles stored. And every month, an activity report.

**The main risk** is that too few businesses join. The first has: BAGOMA Auto Repair Workshop in Madinat Zayed signed up to offer storage and recovery ([letter](partnership/BAGOMA-partnership-letter.pdf)), but no business in Liwa town has joined yet. Our first step after the hackathon is to sign up three there, starting with garages that already have a business licence and a yard, since storing vehicles for money needs one.

**If it grows:**

| When | What we change |
|---|---|
| More than a few hundred active users | Each phone loads only its own area's requests instead of everything, so it stays inside the free plan |
| More businesses join | Check phone numbers by SMS, and show a business's phone number only after a booking |
| Costs appear | Firebase's pay-as-you-go plan, covered by a small monthly fee for busy businesses or a local sponsor. Visitors always use it free |
| Businesses ask for it | Online payment through a licensed payment company. Until then visitors pay the business directly, and that stays possible |
| Trains change after the festival | Nothing: the app stores no timetable. The visitor types the time on their ticket, and a new station is one line in the settings |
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
| Vehicle storage for 2 days, 1 week, 1 month, the festival season or any number of days, and **Get it ready**: pick it up, have it brought to your camp, or **come by train**: take a taxi and meet it in the desert, or meet it at Liwa or Madinat Zayed station. The price for bringing it and collecting it is shown first | Visitor home |
| **Condition record**: damage, fuel and keys at check-in, agreed by the owner, then "I've got it back" or "There's a problem". Each trip starts a new record, and earlier ones are kept | Visitor home, Jobs, Vehicles |
| **"Back by"**: where you're driving and until when, for the business that handed you the vehicle or did your tyres. Its phone warns when you're late and says what to do. The plan also goes by WhatsApp, to a friend too, and into the garage's phone calendar | Visitor home, Jobs |
| **My poster**: an A4 poster with a QR code to the business's own page, in Arabic and English, to save, print or share | Profile, `app/poster.js` |
| **What can my yard earn?** Vehicles × the owner's own monthly price, full and half full | First screen, Profile |
| Tyre air points: let air out, pump air in, or both, each with every business's own price | Visitor home |
| **Stuck in the sand?**: shares the phone's location, or the nearest place chosen from a list, with two options (pull out, or pull out and tow to the nearest garage), sent to one helper or every available helper, and by SMS when there is no internet. Reminds people to call 999 or 998 first if anyone is hurt | Visitor home |
| **Price list** with each business's price, any offer, rating, distance and jobs done, sorted by price, distance or reviews, with that number shown large. One last look before anything is sent: confirm, go back or cancel. The request goes only to the business the visitor chooses, who accepts or declines | Every request form |
| **Smart pick** that suggests one business with up to three reasons, and never chooses | Every request form |
| **Busy switch**: a business turns *Taking new requests* off and leaves every price list until it turns it back on. Asked for by our business tester | Business home, Profile |
| **WhatsApp to the business**: one tap sends the request to the chosen business, with a link to open the app and accept | Request sent page, My requests |
| **Verified reviews** (1 to 5 stars and a few words) and **points** (20 per review; 80 points take AED 10 off one booking, given by the business) | My requests, Profile |
| Business jobs: accept, decline, "I'm on my way" with a Google Maps link, check-in with the condition record, photo check-ins, Mark ready, Mark done, an off-duty switch for recovery, and **My prices** | Jobs, Profile |
| Live alerts with a banner and vibration when a request or update arrives (shared mode, while the app is open) | `app/cloud.js` |
| **Activity summary** with a CSV download that has no names or phone numbers | Profile → Activity summary |
| English and Arabic with one button. It opens with a weak signal after the first visit, and with no internet it still shows the saved helpers' numbers | All screens, `app/i18n.js`, `app/sw.js` |
| Ways to run it: two phones on one screen (`two-phones.html`) and the demo link (`?demo`), both kept in this browser only, prototype (saved on one phone) and shared (free Firebase, live between phones) | `app/app.js`, `app/cloud.js`, `firebase/firestore.rules` |

| Handed over: is everything fine? | A business's home: the job in progress comes first | Booking in Arabic, with smart pick | Activity summary, with no names |
|---|---|---|---|
| ![The visitor's request: Saeed handed the buggy over, the question Is everything fine with it, and the agreed condition record](docs/img/hand-back.png) | ![A business's home: a buggy to bring to Tal Moreeb at 16:15 for a visitor who comes by taxi from Liwa station, with Mark ready](docs/img/business-home.png) | ![Booking a tyre air point in Arabic, with the smart pick suggestion and each business's price](docs/img/price-list-arabic.png) | ![Activity summary: visitors, hosts, requests, rating and income for local businesses, with no names or phone numbers](docs/img/activity-summary.png) |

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
- "Back by" is a reminder between two people, not a rescue service. The red alert needs the garage's app to be open. If it's closed, the plan is in its WhatsApp, and in its phone's calendar if the garage added it. In danger, call 999.
- The starting prices (for example AED 100 to pull a vehicle out of the sand) and the three tyre points are samples until real businesses set their own.
- The people, the businesses and the reviews in both demos are samples, everything there stays in that browser, and they never call or message anyone, since the sample numbers aren't real.
- The condition record is what the garage wrote and the owner answered. It helps two people settle a problem, but it isn't insurance: who pays is between them, and each garage works under its own licence.
- To bring a buggy or a quad bike, a garage needs a trailer. The app tells visitors this, but it doesn't check that a garage has one.
- We don't book the taxi. The app shows about what drivers at Liwa station asked in December, and calls Abu Dhabi Taxi. A shared ride with the garage is between the two of them: it isn't a taxi service.
- We haven't seen any business's trade licence yet, so no business has the *Licence checked* mark.
- Some checks run in the app, not on a server: the agreed price and a visitor's points. Businesses see every booking, price and discount before they accept.
- Phone numbers aren't checked by SMS yet.
- Storing vehicles for money needs a business licence, so the service starts with hosts that already have one, such as garages with yards.
- An SMS needs some phone signal. With none at all, stay with the vehicle, and call 999 or 998 from the first place that has one.
- Recovery is not an emergency service. If anyone is hurt, call 999 or 998 first.

## Privacy

- Sign-up asks only for a name (in English and Arabic), a UAE mobile number and a password.
- Passwords are never stored as plain text: salted SHA-256 hashes in prototype mode and the demo, and Firebase Authentication in shared mode.
- In shared mode, signed-in users can see each other's names and phone numbers so visitors and businesses can call each other. Apart from a business's own poster page, only signed-in users can read anything, and the security rules stop people from changing other people's requests.
- Where someone drives and when they'll be back can be read only by that person and the business they told. Their phone deletes it a week after they're back.
- A business's poster page shows its name, place, services and prices to anyone who opens it, but never its phone number. Nobody can list these pages.
- A visitor's location is shared only when they ask for recovery, or tap *Share my location* for a place somewhere else.
- For use with no internet, a visitor's phone keeps the names and numbers of up to 12 recovery helpers. Logging out deletes them.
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

To try it on a computer, run `python -m http.server` inside `app/` and open http://localhost:8000 (add `?demo` for the demo with three sample businesses).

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
app/                     the app (settings at the top of app.js; all text in i18n.js; all drawings in scene.js)
  two-phones.html        both sides on one screen, with samples (add ?stage for a projector)
404.html                 what a wrong address on our site shows: the way to the app
firebase/firestore.rules who can read and change what in shared mode
docs/
  HANDOVER.md            how to run the pilot week by week, and how to hand it over
  Dhafra-Dock-pitch.pdf  the pitch deck for demo day, 8 slides
  demo-23-december.mp4   the newest version in 56 seconds, without sound
  img/                   screens of the app
tests/                   the automated test of the main flows, both demos and the no-internet screen
proof/                   testers' answers and the app's record of their booking (no names)
partnership/             the signed letter from BAGOMA Auto Repair Workshop, our first partner
```

## Credits

- Fonts: **Changa** and **Rubik** (SIL Open Font License 1.1). They are stored in [`app/fonts/`](app/fonts/), so the app looks the same with no internet.
- The drawings in the app are our own code (`app/scene.js`).
- Shared mode: **Firebase** by Google.
- The QR codes are drawn by our own code (`app/poster.js`), written from the rules in the QR code standard, ISO/IEC 18004.
- Drawings in the pitch deck and beside the phones in the recording: **Canva**.

## Team

1. Robin Heera
2. Mohammed Nahyan Ashraf
3. Jeriah Daniel Stephenson

## License

MIT License, see `LICENSE`. Built for the Tatweer Hackathon, Edition 2.
