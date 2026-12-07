# Dime Dock

A money tracker that works on your phone and keeps everything there. Log expenses in a tap, track cards, loans and EMIs, set budgets and see where your money goes. No account, no sign-in, nothing uploaded.

Live app: https://romit92.github.io/dimedock/

This repo is the app itself (HTML, CSS, JavaScript, local storage). The Android app is built from [dimedock-android](https://github.com/Romit92/dimedock-android).

## Run locally

```
python3 -m http.server 8000
```

Open http://localhost:8000.

## What is inside

- `index.html`, `styles.css`: layout and look
- `app.js`: screens and logic
- `db.js`: on-device storage (IndexedDB)
- `sw.js`, `manifest.webmanifest`: offline use and install as an app
