#!/usr/bin/env node
// Fails (exit 1) if any live race generates poor names or too few letter pages.
import { RACES, generateSet } from "../lib/generate.js";
const bad = [];
for (const key of Object.keys(RACES)) {
  const names = generateSet(key, "neutral", key + "gate", 60);
  if (names.length < 40) bad.push(`${key}: only ${names.length}/60 names generated`);
  const letters = new Set(names.map(n => n[0].toLowerCase()));
  if (letters.size < 4) bad.push(`${key}: only ${letters.size} distinct first letters`);
  const R = RACES[key];
  const maxLen = R.sep ? 24 : 14; // compound place names are two whole words
  for (const n of names) {
    if (n.length > maxLen || /(.)\1\1/.test(n.toLowerCase())) { bad.push(`${key}: suspect name "${n}"`); break; }
  }
  if (!R.lore || R.lore.length < 120) bad.push(`${key}: lore too thin`);
  if (!R.seeds || R.seeds.length < 4) bad.push(`${key}: needs >=4 seed examples`);
}
if (bad.length) { console.error("QUALITY GATE FAILED:\n" + bad.map(b => " - " + b).join("\n")); process.exit(1); }
console.log(`quality gate passed for ${Object.keys(RACES).length} races`);

// deploy plumbing must exist (ads.txt went missing once — never again)
import fs2 from "fs";
for (const req of ["dist/ads.txt", "dist/CNAME", "dist/sitemap.xml", "dist/robots.txt"]) {
  if (!fs2.existsSync(req)) { console.error("GATE: missing " + req); process.exit(1); }
}
if (!fs2.readFileSync("dist/ads.txt", "utf8").includes("pub-6956651563030013")) {
  console.error("GATE: ads.txt missing publisher id"); process.exit(1);
}
console.log("deploy plumbing present");

// No internal link may point at a page that doesn't exist. (Pruning thin letter
// pages once left 5,075 dead links pointing at removed URLs — never again.)
import path3 from "path";
const routes = new Set();
(function walk(d) {
  for (const e of fs2.readdirSync(d, { withFileTypes: true })) {
    const p = path3.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name === "index.html") {
      const r = "/" + path3.relative("dist", d).split(path3.sep).join("/") + "/";
      routes.add(r === "/./" ? "/" : r);
    }
  }
})("dist");
let deadLinks = 0; const deadExamples = new Set();
(function scan(d) {
  for (const e of fs2.readdirSync(d, { withFileTypes: true })) {
    const p = path3.join(d, e.name);
    if (e.isDirectory()) scan(p);
    else if (e.name === "index.html") {
      const html = fs2.readFileSync(p, "utf8");
      for (const m of html.matchAll(/href="(\/[^"#?]*\/)"/g)) {
        if (!routes.has(m[1])) { deadLinks++; deadExamples.add(m[1]); }
      }
    }
  }
})("dist");
if (deadLinks) {
  console.error(`GATE: ${deadLinks} internal links point at non-existent pages, e.g. ` +
    [...deadExamples].slice(0, 5).join(", "));
  process.exit(1);
}
console.log("internal links: all resolve");

// Content-depth floors — direct countermeasure to the "Low value content" verdict.
import path4 from "path";
const floors = [
  [/-names-starting-with-/, 400, "letter"],
  [/\/guides\/.+\//, 450, "article"],
  [/^\/(about|contact|privacy|terms)\/$/, 300, "legal"],
  [/-name-generator\/(male|female|neutral)\/$/, 240, "gender"],
  [/-name-generator\/$/, 200, "hub/race"],  // genre hubs are the low end
];
let thin = [];
(function sweep(d) {
  for (const e of fs2.readdirSync(d, { withFileTypes: true })) {
    const p = path4.join(d, e.name);
    if (e.isDirectory()) sweep(p);
    else if (e.name === "index.html") {
      const route = "/" + path4.relative("dist", d).split(path4.sep).join("/") + "/";
      const clean = route === "/./" ? "/" : route;
      const txt = fs2.readFileSync(p, "utf8")
        .replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
      const w = txt.split(/\s+/).filter(Boolean).length;
      for (const [re, floor, label] of floors) {
        if (re.test(clean)) { if (w < floor) thin.push(`${clean}: ${w}w < ${floor} (${label})`); break; }
      }
    }
  }
})("dist");
if (thin.length) {
  console.error("GATE: thin pages:\n" + thin.slice(0, 12).map(x => " - " + x).join("\n"));
  process.exit(1);
}
console.log("content depth floors met on all pages");

// Every live race must ship with hand-written editorial (history/craft/dm).
// The weekly drop once shipped 12 races without it — pages at half depth mid-review.
const { EDITORIAL } = await import("../data/editorial.js");
const { RACES: ALL_RACES } = await import("../lib/generate.js");
const noEd = Object.keys(ALL_RACES).filter(k => {
  const e = EDITORIAL[k];
  return !e || !e.history || !e.craft || !e.dm || (e.history + e.craft + e.dm).split(/\s+/).length < 150;
});
if (noEd.length) { console.error("GATE: races missing editorial (data/editorial.js): " + noEd.join(", ")); process.exit(1); }
console.log(`editorial present for all ${Object.keys(ALL_RACES).length} races`);

// Indexable surface guard — the site was rejected twice for "low value content"
// while 89% of pages were templated variations. Thin tiers must stay noindexed
// and out of the sitemap; everything Google IS asked to judge must be deep.
import path5 from "path";
const sitemapXml = ["generators","guides","tools","pages"].map(n=>fs2.readFileSync(`dist/sitemap-${n}.xml`,"utf8")).join("\n");
if (/\/(male|female|neutral)\//.test(sitemapXml)) {
  console.error("GATE: gender variation URLs found in sitemap — they must be excluded");
  process.exit(1);
}
const thinIndexable = [];
let indexableCount = 0;
(function sweep2(d) {
  for (const e of fs2.readdirSync(d, { withFileTypes: true })) {
    const p = path5.join(d, e.name);
    if (e.isDirectory()) { sweep2(p); continue; }
    if (e.name !== "index.html") continue;
    const html = fs2.readFileSync(p, "utf8");
    const route = ("/" + path5.relative("dist", d).split(path5.sep).join("/") + "/").replace(/^\/\.?\/$/, "/");
    const isThinTier = /\/(male|female|neutral)\/$/.test(route);
    const hasNoindex = /content="noindex/.test(html);
    if (isThinTier && !hasNoindex) { console.error(`GATE: ${route} is a templated variation but is indexable`); process.exit(1); }
    if (hasNoindex) continue;
    indexableCount++;
    const w = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    const floor = /-names-starting-with-/.test(route) ? 400
      : /^\/(privacy|terms|about|contact)\//.test(route) ? 300 : 300;
    if (w < floor) thinIndexable.push(`${route}: ${w}w < ${floor}`);
  }
})("dist");
if (thinIndexable.length) {
  console.error("GATE: thin INDEXABLE pages:\n" + thinIndexable.map(x => " - " + x).join("\n"));
  process.exit(1);
}
console.log(`indexable surface: ${indexableCount} pages, all above floor; thin tiers noindexed`);

// ---------------------------------------------------------------- changelog
// The footer stamps "Last updated <date>" on every page from CHANGELOG[0].
// A stale stamp is worse than no stamp — it advertises an abandoned site to
// exactly the reviewers we want to convince — so block the deploy if the newest
// entry has gone stale, or if the page stopped shipping.
{
  const { CHANGELOG } = await import("../data/changelog.js");
  const newest = CHANGELOG[0]?.date;
  if (!newest) { console.error("GATE: changelog is empty"); process.exit(1); }
  const ageDays = Math.floor((Date.now() - Date.parse(newest + "T12:00:00Z")) / 86400000);
  if (ageDays > 45) {
    console.error(`GATE: newest changelog entry is ${ageDays} days old (${newest}).`);
    console.error("      Every weekly drop must add an entry to data/changelog.js —");
    console.error("      the footer's 'Last updated' stamp is generated from it.");
    process.exit(1);
  }
  if (!fs2.existsSync("dist/changelog/index.html")) {
    console.error("GATE: /changelog/ did not build"); process.exit(1);
  }
  console.log(`changelog: ${CHANGELOG.length} entries, newest ${newest} (${ageDays}d old)`);
}

// ---- letter pages: what the page promises must equal what it shows ----------
// These pages are this site's traffic engine (every top-clicked page in GSC is
// one). They previously rendered 18 names while the meta description and the
// prose analysis both claimed up to 30, so every search result over-promised.
{
  const letterFiles = [];
  (function sweep(d) {
    for (const e of fs2.readdirSync(d, { withFileTypes: true })) {
      const p3 = path5.join(d, e.name);
      if (e.isDirectory()) sweep(p3);
      else if (e.name === "index.html" && /-names-starting-with-/.test(p3)) letterFiles.push(p3);
    }
  })("dist");
  let checked = 0;
  for (const f of letterFiles) {
    const h = fs2.readFileSync(f, "utf8");
    const listM = h.match(/<ul class="names"[\s\S]*?<\/ul>/);
    const descM = h.match(/name="description" content="(\d+) /);
    if (!listM || !descM) continue;
    const shown = (listM[0].match(/<li>/g) || []).length;
    const claimed = +descM[1];
    if (shown !== claimed) {
      console.error(`GATE: ${f} shows ${shown} names but its description claims ${claimed}`);
      process.exit(1);
    }
    const proseM = h.match(/(?:the|Across the|behind these) (\d+) names/);
    if (proseM && +proseM[1] !== shown) {
      console.error(`GATE: ${f} shows ${shown} names but its prose says ${proseM[1]}`);
      process.exit(1);
    }
    checked++;
  }
  console.log(`letter pages: ${checked} checked, shown count matches description and prose`);
}

// ---- AdSense approval surface ---------------------------------------------
// Custom domain + ads.txt + required pages + standard ad code must survive
// every build. GitHub Pages hosting is fine; a github.io URL, missing legal
// pages, placeholder copy or idle-deferred ad code are not.
{
  const must = {
    "dist/CNAME": "dndnamer.com",
    "dist/ads.txt": "google.com, pub-6956651563030013, DIRECT, f08c47fec0942fa0",
    "dist/privacy/index.html": "Third-party advertising cookies",
    "dist/about/index.html": "Jude Akpan",
    "dist/contact/index.html": "mailto:hello@dndnamer.com",
    "dist/terms/index.html": "Advertising and external links",
  };
  for (const [f, needle] of Object.entries(must)) {
    if (!fs2.existsSync(f) || !fs2.readFileSync(f, "utf8").includes(needle)) {
      console.error(`GATE: AdSense surface missing ${needle} in ${f}`); process.exit(1);
    }
  }
  const badCopy = /coming soon|open soon|under construction|lorem ipsum|GA4 placeholder|Pinterest tag placeholder/i;
  let adsPages = 0, toolPages = 0;
  (function sweep3(d) {
    for (const e of fs2.readdirSync(d, { withFileTypes: true })) {
      const p6 = path5.join(d, e.name);
      if (e.isDirectory()) { sweep3(p6); continue; }
      if (!e.name.endsWith(".html")) continue;
      const html = fs2.readFileSync(p6, "utf8");
      if (badCopy.test(html)) { console.error(`GATE: placeholder/under-construction copy in ${p6}`); process.exit(1); }
      if (html.includes("pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6956651563030013")) adsPages++;
      if (p6.includes(`${path5.sep}tools${path5.sep}`)) {
        toolPages++;
        const w = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
        if (w < 300) { console.error(`GATE: thin tool page ${p6}: ${w}w < 300`); process.exit(1); }
        for (const href of ["/about/", "/contact/", "/privacy/", "/terms/"]) {
          if (!html.includes(`href="${href}"`)) { console.error(`GATE: tool page ${p6} missing ${href}`); process.exit(1); }
        }
      }
    }
  })("dist");
  console.log(`adsense surface: custom domain, ads.txt, legal pages, standard ad code on ${adsPages} pages, ${toolPages} tool pages above floor`);
}
