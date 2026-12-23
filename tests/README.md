# Automated test

`smoke_test.py` checks the app's main flows in a phone-sized browser, in prototype mode (everything is saved in that browser, so no Firebase account is touched). It signs up two businesses and a visitor, then makes 84 checks:

- the price list, the 20% offer and the smart pick; sorted by price it shows prices, by distance the kilometres, by reviews the stars
- the last look before anything is sent, with its price, distance and reviews: confirm, go back or cancel
- booking at the agreed price, the WhatsApp button to the chosen business, accept, done, a 5-star review and the 20 points
- storage for a month: the business says yes, checks the vehicle in with its condition, and the owner agrees
- **Get it ready for someone who comes by train**: by taxi to a place in the desert, or with the business from Liwa or Madinat Zayed station, with the price for bringing it and collecting it, a change of plan, Mark ready, **Mark done** when it is handed over, a problem reported by the owner, the check-in for the next trip, and **"Same as last time"** with things to bring
- **"Back by"**: the owner tells the business where they are going and until when, the clock passes that time, both phones ask, and "I'm back" ends it
- the busy switch, declining a request, a recovery request with the phone's location, the same request by SMS, and one with the nearest place when the phone can't find itself
- a call for help that nobody answers for five minutes: who else to call, and "Ask every helper"
- a business's **poster** and the page behind its QR code: the prices without an account, never the phone number, and a booking that starts from it
- **What can my yard earn?** and its price carried on to the sign-up
- switching the whole app to Arabic, and the activity summary
- the judges' demo link (`app/?demo`) on the real app folder: it opens with three sample businesses, a visitor can book, a sample business can log in and finish the job, "Start the demo again" resets it, the poster page works there too, and it never contacts the shared database
- [`app/two-phones.html`](../app/two-phones.html): the whole trip into the dunes and back, with each update on one phone showing on the other, both in English and with one tap in Arabic, and the *Skip* button moving the clock on both phones
- the live app with Firebase blocked, as with no internet: the emergency numbers and the saved helpers, with an SMS that carries the location

The latest result is in [`last_run.txt`](last_run.txt).

**Run it yourself:**

```
pip install playwright
python -m playwright install chromium
python tests/smoke_test.py
```
