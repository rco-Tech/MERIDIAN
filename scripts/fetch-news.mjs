import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputPath = path.resolve(__dirname, "..", "news.json");

const FEEDS = [
  { url: "https://feeds.bbci.co.uk/news/world/rss.xml", source: "BBC WORLD" },
  { url: "https://feeds.bbci.co.uk/news/business/rss.xml", source: "BBC BUSINESS" },
  { url: "https://feeds.bbci.co.uk/news/technology/rss.xml", source: "BBC TECH" }
];

function stripCdata(value) {
  const trimmed = value.trim();
  const match = trimmed.match(/^<!\[CDATA\[([\s\S]*)\]\]>$/);
  return (match ? match[1] : trimmed).trim();
}

function decodeEntities(value) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function getTag(block, tag) {
  const re = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = block.match(re);
  if (!match) return "";
  return decodeEntities(stripCdata(match[1]).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function parseItems(xml, source) {
  const items = [];
  const re = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match;
  while ((match = re.exec(xml)) !== null) {
    const block = match[1];
    const title = getTag(block, "title");
    const link = getTag(block, "link") || getTag(block, "guid");
    const pubDate = getTag(block, "pubDate");
    if (!title || !link) continue;
    const published = pubDate && !isNaN(new Date(pubDate).getTime())
      ? new Date(pubDate).toISOString()
      : null;
    items.push({ title, link, source, published });
  }
  return items;
}

async function fetchFeed(feed) {
  const response = await fetch(feed.url, {
    headers: {
      "User-Agent": "Meridian-Newswire/1.0 (+https://github.com/rco-Tech/MERIDIAN)",
      "Accept": "application/rss+xml, application/xml, text/xml, */*"
    },
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error(`${feed.source} returned HTTP ${response.status}`);
  return parseItems(await response.text(), feed.source);
}

async function main() {
  const all = [];
  for (const feed of FEEDS) {
    try {
      const items = await fetchFeed(feed);
      console.log(`${feed.source}: ${items.length} headlines`);
      all.push(...items);
    } catch (error) {
      console.warn(`${feed.source}: ${error.message}`);
    }
  }

  const seen = new Set();
  const items = all
    .filter((item) => {
      const key = item.title.toLowerCase().replace(/\s+/g, " ").trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => new Date(b.published || 0) - new Date(a.published || 0))
    .slice(0, 12);

  if (!items.length) {
    if (fs.existsSync(outputPath)) {
      console.warn("No fresh headlines. Keeping existing news.json.");
      return;
    }
    throw new Error("No headlines and no existing news.json to fall back to.");
  }

  const payload = {
    provider: "BBC News",
    updated: new Date().toISOString(),
    standby: false,
    items
  };

  fs.writeFileSync(outputPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(`Wrote ${items.length} headlines to ${outputPath}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
