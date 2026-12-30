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

// Indexable surface guard — thin templated tiers stay noindexed and out of
// sitemaps, while the 50 upgraded flagship male/female pages (>=500w + FAQ +
// WebApplication schema) are explicitly allowed and audited below.
import path5 from "path";
const INDEXED_GENDER_RACES = new Set([
  "elf","high-elf","wood-elf","drow","dwarf","orc","half-orc","half-elf",
  "tiefling","dragonborn","human","halfling","gnome","aasimar","goblin",
  "vampire","pirate","wizard","rogue","cleric","druid","bard","paladin","ranger","barbarian"
]);
const isAllowedGenderRoute = r => {
  const m = r.match(/^\/([a-z0-9-]+)-name-generator\/(male|female)\/$/);
  return !!(m && INDEXED_GENDER_RACES.has(m[1]));
};
const sitemapXml = ["generators","letters","guides","tools","pages"].map(n=>fs2.readFileSync(`dist/sitemap-${n}.xml`,"utf8")).join("\n");
for (const m of sitemapXml.matchAll(/https:\/\/dndnamer\.com(\/[a-z0-9-]+-name-generator\/(?:male|female|neutral)\/)/g)) {
  if (!isAllowedGenderRoute(m[1])) {
    console.error(`GATE: non-flagship gender URL found in sitemap: ${m[1]}`);
    process.exit(1);
  }
}
const thinIndexable = [];
let indexableCount = 0;
let indexedGenderCount = 0;
(function sweep2(d) {
  for (const e of fs2.readdirSync(d, { withFileTypes: true })) {
    const p = path5.join(d, e.name);
    if (e.isDirectory()) { sweep2(p); continue; }
    if (e.name !== "index.html") continue;
    const html = fs2.readFileSync(p, "utf8");
    const route = ("/" + path5.relative("dist", d).split(path5.sep).join("/") + "/").replace(/^\/\.?\/$/, "/");
    const isGenderRoute = /\/(male|female|neutral)\/$/.test(route);
    const allowedGender = isAllowedGenderRoute(route);
    const hasNoindex = /content="noindex/.test(html);
    if (isGenderRoute && !allowedGender && !hasNoindex) { console.error(`GATE: ${route} is a thin gender variation but is indexable`); process.exit(1); }
    if (allowedGender && hasNoindex) { console.error(`GATE: flagship gender page ${route} is noindexed`); process.exit(1); }
    if (hasNoindex) continue;
    indexableCount++;
    const w = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    if (allowedGender) {
      indexedGenderCount++;
      if (w < 500) thinIndexable.push(`${route}: ${w}w < 500 (flagship gender)`);
      if (!html.includes('"FAQPage"') || !html.includes('"WebApplication"')) {
        console.error(`GATE: flagship gender page ${route} missing FAQPage/WebApplication schema`);
        process.exit(1);
      }
      continue;
    }
    const floor = /-names-starting-with-/.test(route) ? 400
      : /^\/(privacy|terms|about|contact)\//.test(route) ? 300 : 300;
    if (w < floor) thinIndexable.push(`${route}: ${w}w < ${floor}`);
  }
})("dist");
if (indexedGenderCount !== INDEXED_GENDER_RACES.size * 2) {
  console.error(`GATE: expected ${INDEXED_GENDER_RACES.size * 2} indexed flagship gender pages, got ${indexedGenderCount}`);
  process.exit(1);
}
if (thinIndexable.length) {
  console.error("GATE: thin INDEXABLE pages:\n" + thinIndexable.map(x => " - " + x).join("\n"));
  process.exit(1);
}
console.log(`indexable surface: ${indexableCount} pages (${indexedGenderCount} flagship gender pages >=500w), all above floor; thin tiers noindexed`);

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

// ---- race x class batch -----------------------------------------------------
// Batch ships only where class changes naming logic. Gate: every combo page
// exists, is indexable, in sitemap-generators, >=600w, FAQ schema present,
// titles/descriptions unique within the batch, hub lists all combos.
{
  const { RACE_CLASS, CLASSES } = await import("../data/race-class.js");
  const { RACES: RC_RACES } = await import("../lib/generate.js");
  const genSitemap = fs2.readFileSync("dist/sitemap-generators.xml", "utf8");
  const titles = new Set(), descs = new Set();
  for (const e of RACE_CLASS) {
    const route = `/${e.race.replace(/_/g, "-")}-${e.cls}-name-generator/`;
    const f = `dist${route}index.html`;
    if (!RC_RACES[e.race] || !CLASSES[e.cls]) { console.error(`GATE: race-class ${route} unknown race/class`); process.exit(1); }
    if (!e.angle || e.epithets.length < 6 || !e.surname || !e.table || !e.avoid) {
      console.error(`GATE: race-class ${route} missing unique guidance fields`); process.exit(1);
    }
    if (!fs2.existsSync(f)) { console.error(`GATE: race-class page missing ${route}`); process.exit(1); }
    const html = fs2.readFileSync(f, "utf8");
    if (/content="noindex/.test(html)) { console.error(`GATE: race-class ${route} is noindexed`); process.exit(1); }
    if (!genSitemap.includes(`https://dndnamer.com${route}`)) { console.error(`GATE: race-class ${route} not in sitemap-generators`); process.exit(1); }
    if (!html.includes('"FAQPage"') || !html.includes('"WebApplication"')) { console.error(`GATE: race-class ${route} missing schema`); process.exit(1); }
    const w = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    if (w < 600) { console.error(`GATE: race-class ${route} thin: ${w}w < 600`); process.exit(1); }
    const t = (html.match(/<title>([^<]+)<\/title>/) || [])[1];
    const d = (html.match(/name="description" content="([^"]+)"/) || [])[1];
    if (titles.has(t) || descs.has(d)) { console.error(`GATE: race-class ${route} duplicate title/description in batch`); process.exit(1); }
    titles.add(t); descs.add(d);
  }
  const hub = fs2.readFileSync("dist/race-class-name-generators/index.html", "utf8");
  for (const e of RACE_CLASS) {
    const route = `/${e.race.replace(/_/g, "-")}-${e.cls}-name-generator/`;
    if (!hub.includes(`href="${route}"`)) { console.error(`GATE: race-class hub missing link ${route}`); process.exit(1); }
  }
  console.log(`race-class batch: ${RACE_CLASS.length} pages, all >=600w, indexed, in sitemap, unique titles/descriptions, hub complete`);
}

// ---- Saved Name Bank v1 surface -------------------------------------------
// The bank is the retention layer: page, nav, share/export wiring and the
// privacy disclosure for share links must survive every build.
{
  const bankPage = "dist/bank/index.html";
  if (!fs2.existsSync(bankPage)) { console.error("GATE: /bank/ did not build"); process.exit(1); }
  const bankHtml = fs2.readFileSync(bankPage, "utf8");
  for (const needle of ["Saved Name Bank", "Session mode", "Export, share and import",
    'data-bank-action="share-view"', 'data-bank-action="export-json"', 'id="bank-import-file"']) {
    if (!bankHtml.includes(needle)) { console.error(`GATE: bank page missing ${needle}`); process.exit(1); }
  }
  const bundle = fs2.readFileSync("dist/g.js", "utf8");
  for (const needle of ["bankNormalizeState", "bankEncodeShare", "bankParseImport", "bankInitUI", "DNN_BANK_HOOKS"]) {
    if (!bundle.includes(needle)) { console.error(`GATE: client bundle missing ${needle}`); process.exit(1); }
  }
  const pagesSitemap = fs2.readFileSync("dist/sitemap-pages.xml", "utf8");
  if (!pagesSitemap.includes("https://dndnamer.com/bank/")) {
    console.error("GATE: /bank/ missing from sitemap-pages.xml"); process.exit(1);
  }
  const home = fs2.readFileSync("dist/index.html", "utf8");
  if (!home.includes('href="/bank/"')) { console.error("GATE: homepage does not link the Name Bank"); process.exit(1); }
  const privacy = fs2.readFileSync("dist/privacy/index.html", "utf8");
  if (!privacy.includes("anyone who has the link can read them")) {
    console.error("GATE: privacy page missing bank share-link disclosure"); process.exit(1);
  }
  console.log("saved name bank: page, bundle, sitemap, nav and privacy disclosure present");
}

// ---- API v1 + Embed v2 surface --------------------------------------------
// Static JSON pools and the culture-correct widget are the developer funnel:
// every generator must have a pool file, pools must be honest (non-empty,
// duplicate-free, counts matching payloads), meanings files must match the
// catalogue, docs must be indexable and in the sitemap, and the widget must
// stay noindex with no ad code.
{
  const { RACES: API_RACES } = await import("../lib/generate.js");
  const { SEO20: API_SEO20 } = await import("../data/seo20.js");
  const apiSlug = k => k.replace(/_/g, "-");
  const readJson = f => {
    if (!fs2.existsSync(f)) { console.error(`GATE: api file missing ${f}`); process.exit(1); }
    try { return JSON.parse(fs2.readFileSync(f, "utf8")); }
    catch (e) { console.error(`GATE: api file invalid JSON ${f}: ${e.message}`); process.exit(1); }
  };
  const index = readJson("dist/api/v1/index.json");
  const catalogue = readJson("dist/api/v1/cultures.json");
  const openapi = readJson("dist/api/v1/openapi.json");
  const raceKeys = Object.keys(API_RACES);
  if (catalogue.count !== raceKeys.length || catalogue.cultures.length !== raceKeys.length) {
    console.error(`GATE: api cultures count ${catalogue.count} != generators ${raceKeys.length}`); process.exit(1);
  }
  if (index.culture_count !== raceKeys.length) {
    console.error(`GATE: api index culture_count ${index.culture_count} != ${raceKeys.length}`); process.exit(1);
  }
  if (!openapi.openapi || !openapi.paths || !Object.keys(openapi.paths).length) {
    console.error("GATE: api openapi.json missing openapi/paths"); process.exit(1);
  }
  let poolNames = 0, meaningsFiles = 0;
  for (const key of raceKeys) {
    const s = apiSlug(key), R = API_RACES[key];
    const data = readJson(`dist/api/v1/names/${s}.json`);
    if (data.culture?.slug !== s) { console.error(`GATE: api names/${s}.json culture slug mismatch`); process.exit(1); }
    const genders = R.sep ? ["neutral"] : ["male", "female", "neutral"];
    for (const g of genders) {
      const pool = data.pools?.[g];
      if (!Array.isArray(pool) || !pool.length) { console.error(`GATE: api ${s} ${g} pool empty/missing`); process.exit(1); }
      if (new Set(pool).size !== pool.length) { console.error(`GATE: api ${s} ${g} pool has duplicates`); process.exit(1); }
      if (data.pool_counts?.[g] !== pool.length) { console.error(`GATE: api ${s} ${g} pool_counts mismatch`); process.exit(1); }
      poolNames += pool.length;
    }
    if (R.sep && (data.pools.male || data.pools.female)) {
      console.error(`GATE: api place ${s} must ship neutral pool only`); process.exit(1);
    }
    const cat = catalogue.cultures.find(c => c.slug === s);
    if (!cat) { console.error(`GATE: api catalogue missing ${s}`); process.exit(1); }
    const hasMeanings = !!API_SEO20[`${s}-name-generator`];
    if (hasMeanings !== !!cat.meanings_url) {
      console.error(`GATE: api catalogue meanings_url mismatch for ${s}`); process.exit(1);
    }
    if (hasMeanings) {
      const m = readJson(`dist/api/v1/meanings/${s}.json`);
      if (!Array.isArray(m.names) || m.count !== m.names.length || !m.names.length
        || m.names.some(n => !n.name || !n.meaning)) {
        console.error(`GATE: api meanings/${s}.json malformed`); process.exit(1);
      }
      meaningsFiles++;
    }
  }
  const nameFiles = fs2.readdirSync("dist/api/v1/names").filter(f => f.endsWith(".json")).length;
  const meaningFilesOnDisk = fs2.readdirSync("dist/api/v1/meanings").filter(f => f.endsWith(".json")).length;
  if (nameFiles !== raceKeys.length || meaningFilesOnDisk !== meaningsFiles) {
    console.error(`GATE: api files on disk names=${nameFiles} meanings=${meaningFilesOnDisk}, expected ${raceKeys.length}/${meaningsFiles}`); process.exit(1);
  }
  // Docs page: indexable, deep, in sitemap-pages; JSON endpoints out of sitemaps.
  const docs = fs2.readFileSync("dist/api/index.html", "utf8");
  if (/content="noindex/.test(docs)) { console.error("GATE: /api/ docs page is noindexed"); process.exit(1); }
  const docsWords = docs.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  if (docsWords < 300) { console.error(`GATE: /api/ docs thin: ${docsWords}w < 300`); process.exit(1); }
  for (const needle of ["/api/v1/names/{culture}.json", "data-culture", "Attribution and licence", 'id="try-culture"']) {
    if (!docs.includes(needle)) { console.error(`GATE: /api/ docs missing ${needle}`); process.exit(1); }
  }
  const pagesSitemap2 = fs2.readFileSync("dist/sitemap-pages.xml", "utf8");
  if (!pagesSitemap2.includes("https://dndnamer.com/api/")) {
    console.error("GATE: /api/ missing from sitemap-pages.xml"); process.exit(1);
  }
  if (/api\/v1\/[^<]*\.json/.test(sitemapXml)) {
    console.error("GATE: api JSON endpoints must stay out of sitemaps"); process.exit(1);
  }
  // Embed v2: loader options, widget standalone/noindex/no-ads, headers file.
  const loader = fs2.readFileSync("dist/embed.js", "utf8");
  for (const needle of ["data-culture", "data-race", "dndnamer:embed-height", "/embed/widget/"]) {
    if (!loader.includes(needle)) { console.error(`GATE: embed.js v2 missing ${needle}`); process.exit(1); }
  }
  const widget = fs2.readFileSync("dist/embed/widget/index.html", "utf8");
  if (!/content="noindex/.test(widget)) { console.error("GATE: embed widget must be noindex"); process.exit(1); }
  if (widget.includes("adsbygoogle")) { console.error("GATE: embed widget must contain no AdSense code"); process.exit(1); }
  if (!widget.includes("api/v1/")) { console.error("GATE: embed widget does not fetch the API pools"); process.exit(1); }
  const embedPage = fs2.readFileSync("dist/embed/index.html", "utf8");
  for (const needle of ["data-culture", 'href="/api/"']) {
    if (!embedPage.includes(needle)) { console.error(`GATE: /embed/ page missing ${needle}`); process.exit(1); }
  }
  if (!fs2.existsSync("dist/_headers") || !fs2.readFileSync("dist/_headers", "utf8").includes("Access-Control-Allow-Origin")) {
    console.error("GATE: dist/_headers missing CORS rules for the API"); process.exit(1);
  }
  console.log(`api v1 + embed v2: ${nameFiles} name pools (${poolNames} names), ${meaningsFiles} meanings files, docs ${docsWords}w in sitemap, widget noindex/no-ads, loader v2, headers present`);
}

// Foundry module hosting: manifest + zip + landing page.
{
  const man = JSON.parse(fs2.readFileSync("dist/foundry/module.json", "utf8"));
  if (man.id !== "dndnamer" || man.manifest !== "https://dndnamer.com/foundry/module.json" || man.download !== "https://dndnamer.com/foundry/dndnamer.zip") { console.error("GATE: foundry manifest id/urls wrong"); process.exit(1); }
  const zip = fs2.readFileSync("dist/foundry/dndnamer.zip");
  if (zip.readUInt32LE(0) !== 0x04034b50 || !zip.includes(Buffer.from("dndnamer/module.json")) || !zip.includes(Buffer.from("dndnamer/scripts/main.js")) || !zip.includes(Buffer.from("dndnamer/styles/dndnamer.css")) || !zip.includes(Buffer.from("dndnamer/LICENSE"))) { console.error("GATE: foundry zip missing required module files"); process.exit(1); }
  const landing = fs2.readFileSync("dist/foundry/index.html", "utf8");
  if (!landing.includes("https://dndnamer.com/foundry/module.json")) { console.error("GATE: /foundry/ landing missing manifest URL"); process.exit(1); }
  console.log(`foundry module: manifest v${man.version}, zip ${zip.length} bytes, landing present`);
}

// Data report page + downloadable datasets.
{
  const stats = JSON.parse(fs2.readFileSync("dist/data-report/stats.json", "utf8"));
  const report = fs2.readFileSync("dist/data-report/index.html", "utf8");
  const totalFmt = stats.totals.namesAnalysed.toLocaleString("en-US");
  for (const needle of [totalFmt, "42.2%", "35.6%", "/data-report/stats.csv", "/data-report/stats.json", '"@type":"Dataset"', '"@type":"Article"']) {
    if (!report.includes(needle)) { console.error(`GATE: data report page missing ${needle}`); process.exit(1); }
  }
  if (stats.generators !== Object.keys(ALL_RACES).length || stats.rows.length !== stats.generators
      || stats.totals.namesAnalysed !== stats.rows.reduce((a, r) => a + r.sample, 0)) {
    console.error("GATE: data report stats.json totals wrong"); process.exit(1);
  }
  const csvLines = fs2.readFileSync("dist/data-report/stats.csv", "utf8").trim().split("\n");
  if (csvLines.length !== stats.generators + 1 || !csvLines[0].startsWith("generator,label,")) {
    console.error("GATE: data report stats.csv shape wrong"); process.exit(1);
  }
  const pagesSitemap2 = fs2.readFileSync("dist/sitemap-pages.xml", "utf8");
  if (!pagesSitemap2.includes("https://dndnamer.com/data-report/")) {
    console.error("GATE: /data-report/ missing from sitemap-pages.xml"); process.exit(1);
  }
  const home2 = fs2.readFileSync("dist/index.html", "utf8");
  if (!home2.includes('href="/data-report/"')) { console.error("GATE: homepage does not link the data report"); process.exit(1); }
  console.log(`data report: page + stats.csv/json (${stats.totals.namesAnalysed} names, ${stats.generators} traditions) in sitemap, homepage linked`);
}

// GA4 measurement: tag on template + tool pages, sanitized page_location
// (bank ?share= contents must never reach GA), privacy disclosure, and the
// embed widget stays analytics-free.
{
  const GA = "G-YF7ZH51WHC";
  let gaPages = 0, gaTools = 0;
  (function sweepGa(d) {
    for (const e of fs2.readdirSync(d, { withFileTypes: true })) {
      const p7 = path5.join(d, e.name);
      if (e.isDirectory()) { sweepGa(p7); continue; }
      if (!e.name.endsWith(".html")) continue;
      const html = fs2.readFileSync(p7, "utf8");
      const isWidget = p7.includes(`${path5.sep}embed${path5.sep}widget${path5.sep}`);
      if (isWidget && html.includes("googletagmanager")) { console.error("GATE: embed widget must contain no GA4 code"); process.exit(1); }
      if (html.includes(`gtag/js?id=${GA}`)) {
        gaPages++;
        if (!html.includes(`gtag("config","${GA}",{page_location:clean(location.href)`)) { console.error(`GATE: GA4 config unsanitized in ${p7}`); process.exit(1); }
        if (p7.includes(`${path5.sep}tools${path5.sep}`)) gaTools++;
      }
    }
  })("dist");
  if (gaTools !== 6) { console.error(`GATE: GA4 on ${gaTools}/6 tool pages`); process.exit(1); }
  if (gaPages < 1000) { console.error(`GATE: GA4 only on ${gaPages} pages`); process.exit(1); }
  const priv = fs2.readFileSync("dist/privacy/index.html", "utf8");
  for (const needle of ["Google Analytics 4", "gaoptout", "share-link contents are stripped"]) {
    if (!priv.includes(needle)) { console.error(`GATE: privacy missing GA4 disclosure: ${needle}`); process.exit(1); }
  }
  console.log(`ga4: ${GA} on ${gaPages} pages (${gaTools} tool pages), sanitized page_location, privacy disclosed, widget clean`);
}

// SEO batch 2 place generators + premium waitlist.
{
  const batch2 = ["village","dungeon","castle","forest","mountain","island","temple","river"];
  const genSitemap = fs2.readFileSync("dist/sitemap-generators.xml", "utf8");
  const placeHub = fs2.readFileSync("dist/place-name-generator/index.html", "utf8");
  for (const k of batch2) {
    const html = fs2.readFileSync(`dist/${k}-name-generator/index.html`, "utf8");
    if (/content="noindex/.test(html)) { console.error(`GATE: /${k}-name-generator/ is noindexed`); process.exit(1); }
    if (!genSitemap.includes(`https://dndnamer.com/${k}-name-generator/`)) { console.error(`GATE: /${k}-name-generator/ missing from sitemap-generators.xml`); process.exit(1); }
    if (!placeHub.includes(`href="/${k}-name-generator/"`)) { console.error(`GATE: place hub does not link ${k}`); process.exit(1); }
    const words = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    if (words < 600) { console.error(`GATE: /${k}-name-generator/ thin: ${words}w < 600`); process.exit(1); }
    if (!fs2.existsSync(`dist/api/v1/names/${k}.json`)) { console.error(`GATE: api pool missing for ${k}`); process.exit(1); }
  }
  const premium = fs2.readFileSync("dist/premium/index.html", "utf8");
  if (/content="noindex/.test(premium)) { console.error("GATE: /premium/ is noindexed"); process.exit(1); }
  for (const needle of ["Join the Premium waitlist", "charges nothing", "generators stay free", 'data-form="jRaYWU"', "express consent", "double opt-in", 'href="/bank/"']) {
    if (!premium.includes(needle)) { console.error(`GATE: /premium/ missing ${needle}`); process.exit(1); }
  }
  const pWords = premium.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  if (pWords < 450) { console.error(`GATE: /premium/ thin: ${pWords}w < 450`); process.exit(1); }
  const pagesSitemap3 = fs2.readFileSync("dist/sitemap-pages.xml", "utf8");
  if (!pagesSitemap3.includes("https://dndnamer.com/premium/")) { console.error("GATE: /premium/ missing from sitemap-pages.xml"); process.exit(1); }
  const home3 = fs2.readFileSync("dist/index.html", "utf8");
  if (!home3.includes('href="/premium/"')) { console.error("GATE: homepage does not link premium waitlist"); process.exit(1); }
  console.log(`seo batch2 places: ${batch2.length} generators indexable, in sitemap + place hub + api; premium waitlist ${pWords}w, form + consent present, in sitemap`);
}
