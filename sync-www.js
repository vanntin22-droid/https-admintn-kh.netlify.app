const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const wwwDir = path.join(rootDir, "www");

const filesToCopy = [
  "index.html",
  "style.css",
  "app.js",
  "movies.js",
  "logo-192.png",
  "logo-512.png",
  "qr-aba.jpg",
  "qr-acleda.jpg",
  "manifest.json",
  "sw.js"
];

fs.mkdirSync(wwwDir, { recursive: true });

for (const file of filesToCopy) {
  const src = path.join(rootDir, file);
  const dest = path.join(wwwDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
  }
}

console.log(`Synced ${filesToCopy.length} web files to www/`);
