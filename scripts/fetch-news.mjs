import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputPath = path.resolve(__dirname, "..", "news.json");

const GROUPS = [
  {
    id: "intl",
    provider: "BBC News",
    label: "WORLD",
    limit: 10,
    sources: [
      { url: "https://feeds.bbci.co.uk/news/world/rss.xml", source: "BBC WORLD" },
      { url: "https://feeds.bbci.co.uk/news/business/rss.xml", source: "BBC BUSINESS" },
      { url: "https://feeds.bbci.co.uk/news/technology/rss.xml", source: "BBC TECH" }
    ]
  },
  {
    id: "ro",
    provider: "DIGI24",
    label: "ROMÂNIA",
    limit: 10,
    sources: [
      { url: "https://www.digi24.ro/rss", source: "DIGI24" }
    ]
  }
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

function unique(items, limit) {
  const seen = new Set();
  return items
    .filter((item) => {
      const key = item.title.toLowerCase().replace(/\s+/g, " ").trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => new Date(b.published || 0) - new Date(a.published || 0))
    .slice(0, limit);
}

function readExisting() {
  try {
    return JSON.parse(fs.readFileSync(outputPath, "utf8"));
  } catch (error) {
    return null;
  }
}

async function main() {
  const existing = readExisting();
  const existingFeeds = existing && Array.isArray(existing.feeds) ? existing.feeds : [];
  const legacyItems = existing && Array.isArray(existing.items) ? existing.items : [];
  const feeds = [];
  let total = 0;

  for (const group of GROUPS) {
    const collected = [];
    for (const source of group.sources) {
      try {
        const items = await fetchFeed(source);
        console.log(`${source.source}: ${items.length} headlines`);
        collected.push(...items);
      } catch (error) {
        console.warn(`${source.source}: ${error.message}`);
      }
    }

    let items = unique(collected, group.limit);
    if (!items.length) {
      const previous = existingFeeds.find((feed) => feed.id === group.id);
      if (previous && Array.isArray(previous.items) && previous.items.length) {
        items = previous.items;
        console.warn(`${group.provider}: using the previous edition.`);
      } else if (group.id === "intl" && legacyItems.length) {
        items = legacyItems;
        console.warn(`${group.provider}: using the legacy items.`);
      }
    }

    total += items.length;
    feeds.push({
      id: group.id,
      provider: group.provider,
      label: group.label,
      items
    });
  }

  if (!total) {
    if (existing) {
      console.warn("No fresh headlines. Keeping existing news.json.");
      return;
    }
    throw new Error("No headlines and no existing news.json to fall back to.");
  }

  const payload = {
    provider: feeds.map((feed) => feed.provider).join(" + "),
    updated: new Date().toISOString(),
    standby: false,
    feeds
  };

  fs.writeFileSync(outputPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(`Wrote ${total} headlines across ${feeds.length} feeds to ${outputPath}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
