# vin-and-part-number-lookup-pwa

Part Trace: a phone web page that reads a VIN or car part number with the camera and traces it to openly listed dealer pages, parts stores and places near a ZIP code.

## What it does

- Scans live. Barcodes are read on the phone (Code 39, Code 93, Code 128, Codabar, ITF, UPC, EAN, Data Matrix, QR, PDF417, Aztec); printed numbers are read by Claude from a still frame.
- Picks the part number out of shipping labels that mark their fields, and asks which one when a label has several barcodes.
- Checks a VIN's check digit, then works out the maker and model year from the VIN itself.
- Searches the public web for dealer listings and nearby sellers, and shows only links the search returned.
- Searches AutoZone, O'Reilly, Advance, NAPA and a group of online stores one by one. They list parts by car rather than by the car maker's number, so each is searched by car and part name, and a result from any other site is dropped.
- Gives each result a picture link, which opens an image search for that part number. Pictures cannot load inside the page because the artifact host blocks remote images.
- Uses only the first 11 characters of a VIN in searches. The link to the government (NHTSA) decoder carries the full VIN.
- Diagnose tab: takes a trouble code, optionally with the car, mileage, symptoms or a photo, and lists the most common fixes with checks, then searches for service bulletins (TSBs) and recalls. Descriptions of brake loss, overheating, fuel smells and similar always show a stop-driving warning.
- Keeps recent cars, parts, diagnoses and the ZIP code in a private part of the viewer's own Claude account, with the browser as a fallback. A scan is listed at once, even if its lookup fails.

## Where it runs

The page is `index.html` plus `barcode-engine.js`, the barcode reader built from [zxing-wasm](https://github.com/Sec-ant/zxing-wasm) by `npm run build:engine`. It is built to run as a Claude artifact with these capabilities declared:

```json
{"sample": {"images": true, "webSearch": true}, "camera": {}}
```

Reading printed numbers and all searches use `window.claude`, which exists only there. Hosted elsewhere, such as GitHub Pages, the page can read barcodes and check VINs, but lookups will not work without a replacement backend. It has no web app manifest or service worker, so it does not work offline.

The live camera works in a phone browser such as Safari or Chrome, not inside the Claude app.

## Limits

- Diagnose finds only bulletins that are free and show up in web search. It has no access to paid dealer service systems.
- It cannot see live store stock. Prices and fit come from web search and can be out of date.
- The "See all" store links have not been opened. The AutoZone, Advance and NAPA formats match links published elsewhere; O'Reilly uses a Google search of its site.
- It has been tested with a simulated camera only, not with a real phone or live searches.

## Tests

```
npm install
npx playwright install chromium
npm run test:lookup
npm run test:updates
npm run test:diagnose
npm run test:recents
npm run test:scanner
```

All five drive the page in a browser with Claude stubbed out. `test:scanner` shows the live scanner simulated labels and fails if one is misread. `test:lookup` checks part, VIN, store and nearby results. `test:updates` checks that results follow the part on screen and that slow or failed searches can be retried. `test:diagnose` covers the Diagnose tab. `test:recents` checks that the list survives reopening where the browser blocks saving.
