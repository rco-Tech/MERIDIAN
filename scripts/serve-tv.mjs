import http from "http";
import fs from "fs";
import path from "path";
import os from "os";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const port = Number(process.env.PORT || 8090);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon"
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    send(res, 400, "Bad request");
    return;
  }

  if (urlPath === "/") {
    res.writeHead(302, { Location: "/TV/" });
    res.end();
    return;
  }
  if (urlPath.endsWith("/")) urlPath += "index.html";

  let filePath = path.resolve(root, "." + urlPath);
  if (filePath !== root && !filePath.startsWith(root + path.sep)) {
    send(res, 403, "Forbidden");
    return;
  }

  // The TV page always reads the live edition at the repository root, even
  // when it is served from /TV/. The packaged app gets a snapshot instead.
  if (urlPath === "/TV/news.json") {
    filePath = path.join(root, "news.json");
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      send(res, error.code === "ENOENT" ? 404 : 500, "Not found");
      return;
    }
    const extension = path.extname(filePath).toLowerCase();
    const cacheable = [".png", ".jpg", ".jpeg", ".svg", ".ttf", ".woff", ".woff2"].includes(extension);
    send(res, 200, data, {
      "Content-Type": MIME[extension] || "application/octet-stream",
      "Cache-Control": cacheable ? "public, max-age=86400" : "no-store",
      "X-Content-Type-Options": "nosniff"
    });
  });
});

function networkAddresses() {
  const addresses = [];
  const interfaces = os.networkInterfaces();
  for (const [name, entries] of Object.entries(interfaces)) {
    for (const entry of entries || []) {
      if (entry.family === "IPv4" && !entry.internal) addresses.push({ name, address: entry.address });
    }
  }
  return addresses;
}

server.listen(port, "0.0.0.0", () => {
  console.log("");
  console.log("  MERIDIAN // TV launcher");
  console.log("  serving " + root);
  console.log("");
  console.log("  Local:   http://localhost:" + port + "/TV/");
  for (const entry of networkAddresses()) {
    console.log("  TV/LAN:  http://" + entry.address + ":" + port + "/TV/   (" + entry.name + ")");
  }
  console.log("");
  console.log("  Open the TV/LAN address in the LG webOS browser.");
  console.log("  Keep this window open while the TV uses the page.");
  console.log("");
});
