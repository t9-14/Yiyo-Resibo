const fs = require("node:fs");
const path = require("node:path");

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
