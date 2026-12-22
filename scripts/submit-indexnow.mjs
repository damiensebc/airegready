import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const config = JSON.parse(fs.readFileSync(path.join(ROOT, "config", "site.config.json"), "utf8"));
const xml = fs.readFileSync(path.join(ROOT, "dist", "sitemap.xml"), "utf8");
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const host = new URL(config.siteUrl).host;
const keyLocation = `${config.siteUrl.replace(/\/+$/, "")}/${config.indexNowKey}.txt`;
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key: config.indexNowKey, keyLocation, urlList }),
});
console.log(`IndexNow (${host}, ${urlList.length} URLs): HTTP ${res.status} ${res.statusText}`);
