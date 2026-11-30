FSMI PRO ANDROID WEB APP
========================

This is the first mobile-first Progressive Web App (PWA) build.

IMPORTANT DATA STATUS
- All prices, chart candles, strength values and signals in this build are DEMO / illustrative.
- It does not connect to CME, Barchart, a broker, TradingView or MT5.
- It does not execute trades.
- The displayed SMC labels are simplified demo estimates, not verified institutional order flow.
- Do not use demo values to make live trading decisions.

HOW TO INSTALL ON ANDROID
1. Upload the contents of this folder to an HTTPS web host (for example, your own website).
2. Open the hosted address in Google Chrome on your Android phone.
3. Open Chrome menu (three dots).
4. Choose "Install app" or "Add to Home screen".
5. Confirm. FSMI PRO will appear on your home screen.

PWA INSTALLATION REQUIRES HTTPS
Opening index.html directly from a file manager is useful for previewing, but service workers and full installation generally require HTTPS or localhost.

FILES
- index.html: app layout
- styles.css: black-and-gold responsive design
- app.js: demo chart, sample signals and controls
- manifest.webmanifest: installable app metadata
- sw.js: offline caching service worker
- icon.svg: app icon

NEXT INTEGRATION STAGE
To display live prices, connect a permitted data provider/API and configure its symbols, authentication and licensing. Never place API keys in browser-side JavaScript. A secure backend is required. CME website login alone does not automatically provide API access or full-depth order-book entitlements.
