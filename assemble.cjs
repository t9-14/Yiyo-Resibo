const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");

const fontRoot = path.dirname(require.resolve("@fontsource-variable/inter/package.json"));
const inter = fs.readFileSync(path.join(fontRoot, "files", "inter-latin-wght-normal.woff2")).toString("base64");
const license = fs.readFileSync(path.join(fontRoot, "LICENSE"), "utf8");
const fontFace = '@font-face{font-family:Inter;src:url(data:font/woff2;base64,' + inter + ') format("woff2");font-style:normal;font-weight:100 900;font-display:swap}';
const css = fontFace + "\n/*\n" + license + "\n*/\n" + fs.readFileSync(path.join(__dirname, "preview.css"), "utf8");
const js = fs.readFileSync(path.join(__dirname, "preview.js"), "utf8");
const html = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Yiyo Resibo</title>\n<style>' + css + '</style>\n</head>\n<body>\n<div id="root"></div>\n<script>' + js.replace(/<\/script/gi, "<\\/script") + '</script>\n</body>\n</html>\n';
const outputDirectory = path.join(__dirname, "public");
fs.mkdirSync(outputDirectory, { recursive: true });
fs.writeFileSync(path.join(outputDirectory, "Resibo_Preview.html"), html);

const site = html
  .replace("</head>", [
    '<link rel="manifest" href="./manifest.webmanifest">',
    '<link rel="apple-touch-icon" href="./icon-192.png">',
    '<meta name="theme-color" content="#115E59">',
    "</head>"
  ].join("\n"))
  .replace("</body>", [
    "<script>",
    "if (isSecureContext && 'serviceWorker' in navigator) {",
    "  navigator.serviceWorker.register('./service-worker.js').catch(error => console.warn('Offline setup failed:', error));",
    "}",
    "</script>",
    "</body>"
  ].join("\n"));
fs.writeFileSync(path.join(outputDirectory, "index.html"), site);

const ocrDirectory = path.join(outputDirectory, "ocr");
fs.mkdirSync(ocrDirectory, { recursive: true });
const ocrAssets = [
  ["tesseract.js", "dist/worker.min.js"],
  ["tesseract.js", "dist/worker.min.js.LICENSE.txt"],
  ["tesseract.js-core", "tesseract-core-lstm.wasm.js"],
  ["tesseract.js-core", "LICENSE"],
  ["@tesseract.js-data/eng", "4.0.0_best_int/eng.traineddata.gz"]
];
for (const [packageName, asset] of ocrAssets) {
  const root = path.dirname(require.resolve(packageName + "/package.json"));
  fs.copyFileSync(path.join(root, asset), path.join(ocrDirectory, path.basename(asset)));
}

const pwaDirectory = path.join(__dirname, "pwa");
const version = createHash("sha256").update(site);
for (const asset of ["manifest.webmanifest", "icon-192.png", "icon-512.png"]) {
  const contents = fs.readFileSync(path.join(pwaDirectory, asset));
  version.update(contents);
  fs.writeFileSync(path.join(outputDirectory, asset), contents);
}
for (const [, asset] of ocrAssets) {
  version.update(fs.readFileSync(path.join(ocrDirectory, path.basename(asset))));
}
const worker = fs.readFileSync(path.join(pwaDirectory, "service-worker.js"), "utf8");
version.update(worker);
fs.writeFileSync(path.join(outputDirectory, "service-worker.js"), worker.replace("__BUILD_VERSION__", version.digest("hex").slice(0, 16)));
