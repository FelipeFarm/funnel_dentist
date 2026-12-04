// Makes dark.html (the original dark version) from index.html (the light main page)
// by leaving out the light theme. Run after editing index.html:  node build-dark.js
const fs = require("fs");
const path = require("path");
const dir = __dirname;
let html = fs.readFileSync(path.join(dir, "index.html"), "utf8");

const light = /\n  <!-- Light theme \(theideafarm\.net look\) -->\n  <link [^\n]*Archivo[^\n]*>\n  <link rel="stylesheet" href="light\.css">/;
if (!light.test(html)) throw new Error("light theme links not found in index.html");
html = html.replace(light, "");
html = html.replace("<!doctype html>", "<!doctype html>\n<!-- GENERATED from index.html by build-dark.js. Edit index.html, then run: node build-dark.js -->");
// Keep search engines on the main (light) page
html = html.replace('<meta name="robots" content="index,follow,max-image-preview:large">', '<meta name="robots" content="noindex,follow">');

fs.writeFileSync(path.join(dir, "dark.html"), html);
console.log("dark.html written");
