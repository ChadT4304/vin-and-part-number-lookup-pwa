# vin-and-part-number-lookup-pwa

Part Trace: a phone web page that reads a VIN or car part number with the camera and traces it to openly listed dealer pages, parts stores and places near a ZIP code.

## What it does

- Scans live. VIN barcodes are read on the phone; printed numbers are read by Claude from a still frame.
- Checks a VIN's check digit, then works out the maker and model year from the VIN itself.
- Searches the public web for dealer listings, store replacements and nearby sellers, and shows only links the search returned.
- Uses only the first 11 characters of a VIN in searches. The link to the government (NHTSA) decoder carries the full VIN.
- Keeps the ZIP code and past scans in the phone's browser.

## Where it runs

Everything is in `index.html`, built to run as a Claude artifact with these capabilities declared:

```json
{"sample": {"images": true, "webSearch": true}, "camera": {}}
```

Reading printed numbers and all searches use `window.claude`, which exists only there. Hosted elsewhere, such as GitHub Pages, the page can read VIN barcodes and check VINs, but lookups will not work without a replacement backend. It has no web app manifest or service worker, so it does not work offline.

The live camera works in a phone browser such as Safari or Chrome, not inside the Claude app.

## Limits

- It cannot see live store stock. Prices and fit come from web search and can be out of date.
- The parts store search links have not been checked.
- It has been tested with a simulated camera only, not with a real phone or live searches.

## Tests

```
npm install
npx playwright install chromium
npm run test:lookup
npm run test:scanner
```

These drive the page in a browser with Claude stubbed out and print what it shows. They have no pass or fail assertions, so read the output.
