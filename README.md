# Yiyo Resibo

A browser prototype for tracking shop and personal expenses, attaching receipt photos, and reviewing spending in Philippine pesos.

## Install on a phone

Open [Yiyo Resibo](https://t9-14.github.io/Yiyo-Resibo/). On Android, use Chrome's **Install app** or **Add to Home screen** option. On iPhone, use Safari's **Share → Add to Home Screen**. Open the app online first so its offline files can download. Receipts are stored in the browser on the device, not on GitHub or shared with other phones.

## Build and try the prototype

Install Node.js and npm, then run:

    npm ci
    npm run build

Open `public/Resibo_Preview.html` directly for the sample and manual workflows. To try photo scanning, serve the build over HTTP (for example, run `python -m http.server 4173 --directory public` and open `http://localhost:4173/Resibo_Preview.html`). Keep the generated `ocr` folder with the preview when hosting it.

To test installation and offline launch on your development machine, open `http://localhost:4173/` instead. GitHub Actions publishes the generated site on pushes to `main`.

Select **Scan receipt → Take photo** or **Upload Photo**, then **Read receipt**. On supported phones, **Take photo** opens the phone camera. Text recognition runs in the browser. Review the suggested merchant, date, total, and line items against the photo; unreadable or ambiguous values may be left blank. **Enter manually** is available without scanning.

The project includes sample data, not your saved expenses. Records entered in the app are stored in the browser. Do not commit personal backups or receipt photos.
