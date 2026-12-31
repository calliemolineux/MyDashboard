// Fetches headlines from RSS feeds and saves them to data/news.json

const fs = require("fs");
const path = require("path");

const MAX_PER_SOURCE = 5;
const MAX_PER_TAB = 8;

const tabs = {
  general: [
    { source: "NPR", url: "https://feeds.npr.org/1001/rss.xml" },
    { source: "BBC News", url: "https://feeds.bbci.co.uk/news/rss.xml" },
  ],
  local: [
    { source: "KBTX", url: "https://www.kbtx.com/arc/outboundfeeds/rss/?outputType=xml" },
    { source: "The Battalion", url: "https://thebatt.com/feed/" },
  ],
  tech: [
    { source: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index" },
    { source: "Hacker News", url: "https://news.ycombinator.com/rss" },
  ],
};

// Removes the CDATA wrapper and turns codes like &#038; into real characters
function cleanText(text) {
  return text
    .replace("<![CDATA[", "")
    .replace("]]>", "")
    .replace(/&#x([0-9a-f]+);/gi, (match, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (match, code) => String.fromCodePoint(Number(code)))
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .trim();
}

// Returns the text between <name> and </name>, or "" if the tag is missing
function getTag(xml, name) {
  const match = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  return match ? cleanText(match[1]) : "";
}

// Sorting rule: later dates come first
function newestFirst(a, b) {
  return new Date(b.publishedAt) - new Date(a.publishedAt);
}

// Downloads one feed and returns its newest articles, or an empty list if it fails
async function fetchFeed(feed) {
  try {
    const response = await fetch(feed.url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const xml = await response.text();
    const items = xml.match(/<item[\s>][\s\S]*?<\/item>/g) || [];
    const articles = [];

    for (const item of items) {
      const title = getTag(item, "title");
      const link = getTag(item, "link");
      const date = new Date(getTag(item, "pubDate"));

      // Skip anything without a headline, a web link, or a readable date
      if (!title || !link.startsWith("http") || isNaN(date)) continue;

      articles.push({ title, link, source: feed.source, publishedAt: date.toISOString() });
    }

    console.log(`${feed.source}: ${articles.length} articles`);
    return articles.sort(newestFirst).slice(0, MAX_PER_SOURCE);
  } catch (error) {
    console.log(`${feed.source}: failed (${error.message})`);
    return [];
  }
}

async function main() {
  const news = { fetchedAt: new Date().toISOString() };

  for (const [tab, feeds] of Object.entries(tabs)) {
    const articles = [];
    for (const feed of feeds) {
      articles.push(...(await fetchFeed(feed)));
    }
    news[tab] = articles.sort(newestFirst).slice(0, MAX_PER_TAB);
  }

  const dataFolder = path.join(__dirname, "..", "data");
  fs.mkdirSync(dataFolder, { recursive: true });
  fs.writeFileSync(path.join(dataFolder, "news.json"), JSON.stringify(news, null, 2));
  console.log("Saved data/news.json");
}

main();
