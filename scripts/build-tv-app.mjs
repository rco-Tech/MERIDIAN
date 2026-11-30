import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const source = path.join(root, "TV");
const output = path.join(root, "dist", "meridian-tv");

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
fs.cpSync(source, output, { recursive: true });

const newsPath = path.join(root, "news.json");
if (fs.existsSync(newsPath)) {
  fs.copyFileSync(newsPath, path.join(output, "news.json"));
  const news = JSON.parse(fs.readFileSync(newsPath, "utf8"));
  const escaped = JSON.stringify(news).replace(/[\u007f-\uffff]/g, (character) => {
    return "\\u" + character.charCodeAt(0).toString(16).padStart(4, "0");
  });
  fs.writeFileSync(path.join(output, "news-data.js"), "window.MERIDIAN_NEWS = " + escaped + ";\n");
}

const required = ["index.html", "appinfo.json", "icon.png", "largeIcon.png", "webOSTV.js", "news.json", "news-data.js"];
const missing = required.filter((name) => !fs.existsSync(path.join(output, name)));
if (missing.length) {
  console.error("TV app build is missing: " + missing.join(", "));
  process.exit(1);
}

console.log("Prepared webOS app at " + output);
console.log("Package it with: npx --yes --package @webos-tools/cli ares-package dist/meridian-tv -o dist");
console.log("Or run: npm run tv:ipk");
