# Automated test

`smoke_test.py` checks the app's main flows in a phone-sized browser, in prototype mode (everything is saved in that browser, so no Firebase account is touched). It signs up two businesses and a visitor, then checks:

- the price list, the 20% offer and the smart pick
- booking at the agreed price, the WhatsApp button to the chosen business, accept, done, a 5-star review and the 20 points
- storage for a month, check-in, **Get it ready with delivery to Liwa train station**, and Mark ready
- the busy switch, declining a request, and a recovery request with the phone's location
- switching the whole app to Arabic, and the activity summary
- the judges' demo link (`app/?demo`) on the real app folder: it opens with two sample businesses, a visitor can book, a sample business can log in and finish the job, "Start the demo again" resets it, and it never contacts the shared database

The latest result is in [`last_run.txt`](last_run.txt).

**Run it yourself:**

```
pip install playwright
python -m playwright install chromium
python tests/smoke_test.py
```
