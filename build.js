import fs from "fs";
import path from "path";
import { RACES as CORE, VARIANTS } from "./data/races.js";
import { RACES2 } from "./data/races2.js";
import { RACES3 } from "./data/races3.js";
import { PLACES } from "./data/places.js";
import { PLACES2 } from "./data/places2.js";
import { RACES4 } from "./data/races4.js";
const RACES = { ...CORE, ...RACES2, ...RACES3, ...RACES4, ...PLACES, ...PLACES2 };
import { generateSet } from "./lib/generate.js";
import { page, SITE } from "./lib/template.js";
import { EDITORIAL } from "./data/editorial.js";
import { GENRE_INTROS, ARTICLES } from "./data/articles.js";
import { CHANGELOG } from "./data/changelog.js";
import { SEO20 as SEO20_BASE } from "./data/seo20.js";
import { SEO_NEXT20 } from "./data/seo-next20.js";
import { ARTICLE_EXPANSIONS } from "./data/articles-expansion.js";
const SEO20={...SEO20_BASE,...SEO_NEXT20};
import { CLASSES, RACE_CLASS } from "./data/race-class.js";
import { buildApi } from "./scripts/build-api.mjs";
import { buildFoundry } from "./scripts/build-foundry.mjs";
import { computeDataReport, dataReportCsv } from "./scripts/data-report.js";

function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

// Data-derived anatomy: factual statements about how this race's names are built,
// computed from the actual phonotactic tables — genuinely different per race.
const art = w => /^[aeiou]/i.test(w) ? "an" : "a";
function anatomy(key, R) {
  const on = R.onset.slice(0, 8).join(", ");
  const male = R.gendered ? R.male.map(x => "-" + x.replace(/^-/, "")).slice(0, 5).join(", ") : null;
  const fem  = R.gendered ? R.female.map(x => "-" + x.replace(/^-/, "")).slice(0, 5).join(", ") : null;
  const codas = R.coda.slice(0, 6).map(x => "-" + x.replace(/^-/, "")).join(", ");
  const syl = [...new Set(R.syl)].join("–");
  if (R.sep) return `<h2>Anatomy of ${art(R.label)} ${R.label.toLowerCase()} name</h2>
<p>This generator builds names the way the tradition does: a first word such as <strong>${on}</strong>, joined to a second such as <strong>${R.coda.slice(0, 6).join(", ")}</strong>. Names run <strong>${syl} words</strong>; every first word pairs with every second, which is how a modest word list yields thousands of distinct results. ${R.anatomyNote || ""}</p>`;
  return `<h2>Anatomy of ${art(R.label)} ${R.label.toLowerCase()} name</h2>
<p>This generator assembles names the way the tradition does. Typical openings include <strong>${on}</strong>; names run <strong>${syl} syllables</strong> and resolve on endings such as <strong>${codas}</strong>.${R.gendered ? ` Gender lives mostly in the ending: feminine forms favour <strong>${fem}</strong>, masculine forms <strong>${male}</strong>, and neutral names simply pick from the wider pool.` : ` The tradition doesn't gender-code its names — any ending suits any character.`}</p>`;
}
function exampleTable(key, R) {
  const ns = generateSet(key, "neutral", key + "showcase", 8);
  return `<h3>Examples from this generator</h3><table><thead><tr><th>Name</th><th>Reads as</th></tr></thead><tbody>${
    ns.map((n, i) => {
      const tone = (R.sep ? R.tones
      : ["a classic, load-bearing form", "an everyday name in this register",
        "a formal or elder variant", "a short, familiar form", "a name with a martial edge",
        "a softer, lyrical variant", "a frontier or outsider form", "a name fit for a leader"])[i % 8];
      return `<tr><td><strong>${n}</strong></td><td>${tone}</td></tr>`; }).join("")}</tbody></table>`;
}
function letterAnalysis(key, R, L, pool) {
  const U = L.toUpperCase();
  const stems = [...new Set(pool.map(n => n.slice(0, 3)))];
  const ends = {};
  for (const n of pool) { const e = n.slice(-2).toLowerCase(); ends[e] = (ends[e] || 0) + 1; }
  const topEnds = Object.entries(ends).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([e]) => "-" + e);
  const lens = pool.map(n => n.length);
  const shortest = pool.reduce((a, b) => a.length <= b.length ? a : b);
  const longest = pool.reduce((a, b) => a.length >= b.length ? a : b);
  const openings = (R.onset || []).filter(o => o[0].toLowerCase() === L).slice(0, 4);
  const openLine = openings.length
    ? `In this tradition, ${U}-names grow from the ${openings.map(o => `<strong>${o}-</strong>`).join(", ")} opening${openings.length > 1 ? "s" : ""}`
    : `${U} isn't a native opening sound in this tradition, so these names reach it through joined syllables`;
  const variants = [
    `${openLine}, which is why the ${pool.length} names on this page cluster around ${stems.length} distinct stems. Endings here lean ${topEnds.join(", ")}, and lengths run from ${Math.min(...lens)} letters (<strong>${shortest}</strong>) to ${Math.max(...lens)} (<strong>${longest}</strong>).`,
    `${openLine}. Across the ${pool.length} names listed, ${stems.length} different stems appear, most resolving on ${topEnds.join(", ")} — the culture's usual codas. <strong>${shortest}</strong> is the shortest form here; <strong>${longest}</strong> the most elaborate.`,
    `${openLine} — the source of the ${stems.length} stems behind these ${pool.length} names. The commonest endings on this page are ${topEnds.join(", ")}, with everything from compact <strong>${shortest}</strong> to ceremonial-length <strong>${longest}</strong>.`,
  ];
  const v = variants[hash(key + L) % variants.length];
  const stemGroups = {};
  for (const n of pool) { const st = n.slice(0, 3); (stemGroups[st] = stemGroups[st] || []).push(n); }
  const families = Object.entries(stemGroups).sort((a,b)=>b[1].length-a[1].length).slice(0,4)
    .map(([st,ns])=>`<strong>${st}-</strong> (${ns.slice(0,3).join(", ")})`).join("; ");
  const endingLine = Object.entries(ends).sort((a,b)=>b[1]-a[1]).slice(0,4)
    .map(([e,c])=>`-${e} appears ${c} time${c===1?"":"s"}`).join(", ");
  const avg = (lens.reduce((a,b)=>a+b,0)/lens.length).toFixed(1);
  const compact = pool.filter(n=>n.length<=Math.min(...lens)+1).slice(0,3).join(", ");
  const elaborate = [...pool].sort((a,b)=>b.length-a.length).slice(0,3).join(", ");
  return `${v} If none of these lands, the generator above will forge fresh ${U}-names on demand, all following the same rules — and the <a href="/${key.replace(/_/g, "-")}-name-generator/">main ${R.label.toLowerCase()} generator</a> documents the full tradition: its history, anatomy and usage at the table.</p>
<p>The strongest stem families on this page are ${families}. Names sharing a stem read as relatives, house members or people from the same settlement, so choosing two from one family is a fast way to imply a connection without explaining it in dialogue. Choosing from different families does the opposite: it separates factions, regions or generations while keeping every name inside the same ${R.label.toLowerCase()} sound world. That contrast is useful when a party meets a whole household in one scene and needs to remember who belongs with whom after a single hearing.</p>
<p>Endings carry the second signal here: ${endingLine}. Repeated endings are not a flaw in the list; they are the tradition resolving names the way its speakers expect. A name that breaks the dominant ending pattern will stand out at the table, which suits a notable, an outsider or someone whose family came from elsewhere. Save the most regular forms for everyday folk and the irregular form for the person the party is meant to remember.</p>
<p>Length gives you a third dial. These ${pool.length} names average ${avg} letters. Compact choices such as ${compact} are easiest to say in fast combat and easiest for players to spell in their notes. Longer choices such as ${elaborate} carry more ceremony and suit elders, nobles, priests, villains and anyone introduced by title before they are introduced by name. Say your shortlist aloud once, at normal speaking speed, and keep the version you do not stumble over; a name that survives being shouted across a noisy table will survive the campaign.</p>
<p>A practical shortlist method: star one compact name for an everyday NPC, one regular name for a recurring contact, and one elaborate name for a person of consequence. That trio covers most scenes a game master improvises, and because all three begin with ${U}, they also work when an index, a family initial or a player's half-remembered clue needs the letter to matter.`;
}

function genderNotes(key, R, g) {
  const fem = R.gendered ? R.female.map(x => "-" + x.replace(/^-/, "")).join(", ") : "";
  const male = R.gendered ? R.male.map(x => "-" + x.replace(/^-/, "")).join(", ") : "";
  if (!R.gendered) {
    return `The ${R.label.toLowerCase()} tradition doesn't gender-code its names at all — identity in this register comes from deeds, sounds or images rather than a masculine or feminine ending. That makes every generated name below usable for any character, and it means the interesting choice is tone rather than gender: pick the name whose sound fits the character you're building.`;
  }
  if (g === "female") {
    return `In this tradition the feminine signal lives at the end of the name: the endings ${fem} mark a name as female, while the opening syllables stay shared across the whole culture. That's why a feminine ${R.label.toLowerCase()} name keeps the same recognisable front — the sounds listed on the main generator page — and resolves differently. Swap the ending of almost any masculine form for one of these and the name changes register completely.`;
  }
  if (g === "male") {
    return `Masculine ${R.label.toLowerCase()} names share their openings with the rest of the culture and declare themselves in the final syllable: ${male} are the traditional masculine endings. The result is that male names in this register tend to close ${male.includes("-o") || male.includes("-a") ? "on an open sound" : "hard, on a consonant"}, which gives them their characteristic weight when spoken aloud.`;
  }
  return `Neutral ${R.label.toLowerCase()} names sidestep the tradition's gendered endings (feminine ${fem}; masculine ${male}) and resolve on the culture's shared codas instead. In practice that produces names that read equally well on any character — useful for androgynous characters, and equally for GMs who want a name before they've decided anything else about an NPC.`;
}

function editorialBlock(key, R) {
  const ed = EDITORIAL[key];
  if (!ed) return "";
  return `<section class="prose"><h2>Where ${R.label.toLowerCase()} names come from</h2><p>${ed.history}</p>
<h2>How to build a good one</h2><p>${ed.craft}</p>
<h2>At the table</h2><p>${ed.dm}</p></section>`;
}

const OUT = "dist";
const GENDERS = ["male", "female", "neutral"];
const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
const urls = [];

fs.rmSync(OUT, { recursive: true, force: true });
const write = (route, html, { indexable = true } = {}) => {
  const dir = path.join(OUT, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
  // Templated variation tiers stay live and linked for humans, but are kept out
  // of the sitemap and marked noindex: they were 89% of the site and dominated
  // what AdSense reviewers sampled.
  if (indexable) urls.push(route.endsWith("/") ? route : route + "/");
};
const slug = k => k.replace(/_/g, "-");
const ogFor = file => fs.existsSync(path.join("public/og", file)) ? `/og/${file}` : "/og/default.jpg";
const nameList = (names, cls = "names") =>
  `<ul class="${cls}">${names.map(n => `<li>${n}</li>`).join("")}</ul>`;

// ---- generator widget: pre-rendered names for Google, re-roll button for humans ----
function widget(raceKey, gender, seed, letter = null) {
  const names = letter
    ? generateSet(raceKey, gender, seed, 400).filter(n => n[0].toLowerCase() === letter).slice(0, LETTER_PAGE_NAMES)
    : generateSet(raceKey, gender, seed, 24);
  const R=RACES[raceKey]; const raceData=JSON.stringify({[raceKey]:{onset:R.onset,mid:R.mid,coda:R.coda,syl:R.syl,gendered:!!R.gendered,female:R.female||[],male:R.male||[],...(R.sep?{sep:R.sep}:{}),...(R.fuse?{fuse:true}:{})}});
  const genderOpt = (R.gendered && !R.sep)
    ? `<label class="count-wrap">Gender <select class="opt-select opt-gender" aria-label="Filter by gender"><option value="neutral"${gender==="neutral"?" selected":""}>Any</option><option value="female"${gender==="female"?" selected":""}>Female</option><option value="male"${gender==="male"?" selected":""}>Male</option></select></label>`
    : "";
  const charOpts = !R.sep
    ? `<label class="count-wrap">Format <select class="opt-select opt-format" aria-label="Name format"><option value="first" selected>First only</option><option value="full">Full name</option></select></label><label class="count-wrap">Length <select class="opt-select opt-len" aria-label="Name length"><option value="any" selected>Any</option><option value="short">Short</option><option value="long">Long</option></select></label>`
    : "";
  return `<script>window.DNN_RACES=Object.assign(window.DNN_RACES||{},${raceData});</script><section class="gen card" data-race="${raceKey}" data-label="${R.label}" data-gender="${gender}"${letter ? ` data-letter="${letter}"` : ""}>
  <div class="controls">
    <button class="reroll" type="button"><span class="die">\ud83c\udfb2</span> Generate new names</button>
    <div class="controls-opts">
      ${genderOpt}${charOpts}
      <label class="count-wrap">Count
        <select class="count"><option>12</option><option selected>24</option><option>48</option><option>100</option></select>
      </label>
    </div>
  </div>
  <ul class="names">${names.map(n => `<li>${n}</li>`).join("")}</ul>
  <p class="hint">Tap a name to copy \u00b7 tap \u2606 to save to your <a href="/bank/">Name Bank</a> \u00b7 <span class="forged"><span class="forged-n">0</span> names forged</span></p>
</section>`;
}

function related(raceKey) {
  const mine = new Set(RACES[raceKey]?.genre || []);
  const ranked = Object.entries(RACES).filter(([k]) => k !== raceKey)
    .sort((a, b) => {
      const ov = ([, R]) => (R.genre || []).filter(g => mine.has(g)).length;
      return ov(b) - ov(a) || hash(raceKey + a[0]) - hash(raceKey + b[0]);
    });
  const pool = ranked.slice(0, 18), start = pool.length ? hash(raceKey) % pool.length : 0;
  const others = [...pool.slice(start), ...pool.slice(0, start)].slice(0, 6);
  return `<section class="related"><h2>More name forges</h2><ul class="cards">
  ${others.map(([k, R]) => `<li><a href="/${slug(k)}-name-generator/"><strong>${R.label}</strong><span>${R.seeds.slice(0, 3).join(", ")}</span></a></li>`).join("")}
  </ul></section>`;
}

// Which letter pages can each race actually support? Computed with the same
// generation + acceptance rules the writer uses, so navigation can never link
// to a page that was pruned (this previously produced 5,075 dead internal links).
// How many names a letter page shows. The widget, the meta description and the
// prose analysis MUST all use this one number: they previously disagreed (widget
// rendered 18, pool/description/prose claimed up to 30), so every letter page
// promised in search results more names than it actually displayed.
const LETTER_PAGE_NAMES = 30;
function letterPool(raceKey, L) {
  return generateSet(raceKey, "neutral", raceKey + L + "seed", 400)
    .filter(n => n[0].toLowerCase() === L).slice(0, LETTER_PAGE_NAMES);
}
function letterPageExists(pool) {
  if (pool.length < 6) return false;
  return new Set(pool.map(n => n.slice(0, 4).toLowerCase())).size >= 2;
}
const VALID_LETTERS = Object.fromEntries(Object.keys(RACES).map(k =>
  [k, LETTERS.filter(L => letterPageExists(letterPool(k, L)))]));

// Non-disruptive book funnel: inline AFTER the tool has delivered value, reserved
// height (no CLS), one quiet sticky mobile bar only after engagement/scroll and
// dismissible for the session, no exit popup. Buy buttons auto-show when an ASIN
// is set in lib/template.js; affiliate tag + required disclosure auto-show only
// when an Associates tag is set. A/B variant is sticky per visitor (localStorage),
// assigned without blocking render; both variants server-rendered in reserved box.
const amazonUrl = (asin, placement) => {
  const tag = SITE.amazonAssociateTagUS;
  return `https://www.amazon.com/dp/${asin}?utm_source=dndnamer&utm_medium=book_banner&utm_campaign=10000_fantasy_names&utm_content=${placement}${tag ? `&tag=${tag}` : ""}`;
};
const gumroadUrl = (placement) =>
  `https://judemfon.gumroad.com/l/dndnamer-printable-pack?utm_source=dndnamer&utm_medium=cta&utm_campaign=printable_pack&utm_content=${placement}`;
const gumroadPromoLine = `<p class="gm-promo" data-until="2027-01-02T07:59:59Z">New Year Sale: 35% off the 50-page Printable GM Pack ($5.85) with code <strong>NEWYEAR27</strong> through Jan 1.</p>`;
const bookDisclosure = () => SITE.amazonAssociateTagUS
  ? `<p class="book-disclosure">As an Amazon Associate I earn from qualifying purchases. This is our own book, so we also earn a royalty when you buy it.</p>`
  : `<p class="book-disclosure">This is our own book; buying it supports DnD Namer.</p>`;
const buyButtons = (placement) => {
  const btns = [];
  if (SITE.bookAsinPaperback) btns.push(`<a class="book-buy" href="${amazonUrl(SITE.bookAsinPaperback, placement)}" rel="nofollow sponsored noopener" target="_blank" onclick="dnnTrack('book_click',{placement:'${placement}',format:'paperback',variant:document.querySelector('[data-book-variant]')?.dataset.bookVariant||'a'})">Buy paperback on Amazon · ${SITE.bookPricePaperback}</a>`);
  if (SITE.bookAsinEbook) btns.push(`<a class="book-buy secondary" href="${amazonUrl(SITE.bookAsinEbook, placement)}" rel="nofollow sponsored noopener" target="_blank" onclick="dnnTrack('book_click',{placement:'${placement}',format:'ebook',variant:document.querySelector('[data-book-variant]')?.dataset.bookVariant||'a'})">Ebook · ${SITE.bookPriceEbook}</a>`);
  btns.push(`<a class="book-buy secondary" href="${gumroadUrl(placement)}" rel="noopener" target="_blank" onclick="dnnTrack('printable_click',{placement:'${placement}',product_slug:'gumroad_printable_pack',price:'9'})">50-Page Printable GM Pack · $9</a>`);
  return btns.length ? `<p class="book-actions">${btns.join(" ")}</p>${gumroadPromoLine}${bookDisclosure()}` : `<p class="book-actions"><a class="book-buy" href="/book/" onclick="dnnTrack('book_click',{placement:'${placement}',format:'coming_soon'})">See the book</a> <a class="book-buy secondary" href="/downloads/dndnamer-100-npc-names.pdf" onclick="dnnTrack('printable_click',{placement:'${placement}',product_slug:'npc100'})">Free 100 NPC Names PDF</a></p>`;
};
const bookBanner = (placement="after_tool") => `<aside class="book-banner" data-placement="${placement}" data-book-variant="a" aria-label="10,000 Fantasy Names book">
<div class="book-variant" data-variant="a"><p><strong>Keep naming at the table.</strong> <em>10,000 Fantasy Names</em> puts 40 chapters, naming rules and QR links to these generators in one book.</p>${buyButtons(placement)}</div>
<div class="book-variant" data-variant="b" hidden><p><strong>Names for the whole campaign.</strong> Peoples, callings, cultures, taverns, guilds and kingdoms — 10,000 counted names, ready in seconds.</p>${buyButtons(placement)}</div>
</aside>
<div class="book-sticky" data-book-sticky hidden><span><strong>10,000 Fantasy Names</strong> — the DnD Namer book</span>${SITE.bookAsinPaperback ? `<a href="${amazonUrl(SITE.bookAsinPaperback,"sticky_mobile")}" rel="nofollow sponsored noopener" target="_blank" onclick="dnnTrack('book_click',{placement:'sticky_mobile',format:'paperback'})">Buy on Amazon</a>` : `<a href="/book/" onclick="dnnTrack('book_click',{placement:'sticky_mobile',format:'coming_soon'})">See book</a>`}<button type="button" data-book-dismiss aria-label="Dismiss book banner">×</button></div>
<script>(function(){try{var v=localStorage.getItem("dnn_book_variant");if(!v){v=Math.random()<0.5?"a":"b";localStorage.setItem("dnn_book_variant",v);}document.querySelectorAll("[data-book-variant]").forEach(function(el){el.dataset.bookVariant=v;el.querySelectorAll(".book-variant").forEach(function(x){x.hidden=x.dataset.variant!==v;});});var bar=document.querySelector("[data-book-sticky]");if(!bar||sessionStorage.getItem("dnn_book_dismissed"))return;var shown=false;function show(){if(shown)return;shown=true;bar.hidden=false;document.body.classList.add("has-book-sticky");if(window.dnnTrack)dnnTrack("book_banner_view",{placement:"sticky_mobile",variant:v});}addEventListener("scroll",function(){if(scrollY>700)show();},{passive:true});addEventListener("dnn:engaged",show,{once:true});bar.querySelector("[data-book-dismiss]").addEventListener("click",function(){bar.hidden=true;document.body.classList.remove("has-book-sticky");sessionStorage.setItem("dnn_book_dismissed","1");});}catch(e){}})();</script>`;
const gumroadCTA = (placement) => `<section class="prose gumroad-cta" aria-label="DnDNamer Printable Pack on Gumroad"><h2>Go further: the 50-page Printable Pack</h2><p>120 ready-to-run NPCs with wants and secrets, taverns with menus and rumors, 20 quest hooks with d20 tables, a 200-name bank, and printable trackers — instant-download PDF, print tonight, play tonight.</p><p class="book-actions"><a class="book-buy" href="${gumroadUrl(placement)}" rel="noopener" target="_blank" onclick="dnnTrack('printable_click',{placement:'${placement}',product_slug:'gumroad_printable_pack',price:'9'})">Get the Printable Pack on Gumroad · $9</a></p>${gumroadPromoLine}<p class="book-disclosure">Sold and delivered by Gumroad. This is our own product; buying it supports DnD Namer.</p></section>`;
const emailCapture = SITE.mailerLiteFormId ? `<section class="prose email-capture" aria-label="DnD Namer email signup"><h2>Get the free 100 NPC Names pack by email</h2><p>Join the DnD Namer list for the free pack and occasional updates about new generators, guides, printables and books. Submitting the form gives express consent to receive those commercial electronic messages from DnD Namer. Please confirm the double opt-in email to complete signup. You can unsubscribe at any time using the link in every message. We never sell email addresses. See <a href="/privacy/">Privacy</a>.</p><div class="ml-embedded" data-form="${SITE.mailerLiteFormId}"></div><p>Prefer no email? Download the <a href="/downloads/dndnamer-100-npc-names.pdf">100 NPC Names PDF</a> directly.</p></section>` : `<section class="prose"><h2>Free pack, no email needed</h2><p>Download the <a href="/downloads/dndnamer-100-npc-names.pdf">100 NPC Names PDF</a> now.</p></section>`;
const premiumCapture = SITE.mailerLiteFormId ? `<section class="prose email-capture" aria-label="DnD Namer Premium waitlist signup"><h2>Join the Premium waitlist</h2><p>Join the DnD Namer list to hear when Premium opens, plus occasional updates about new generators, guides, printables and books. Submitting the form gives express consent to receive those commercial electronic messages from DnD Namer. Please confirm the double opt-in email to complete signup. You can unsubscribe at any time using the link in every message. We never sell email addresses. See <a href="/privacy/">Privacy</a>.</p><div class="ml-embedded" data-form="${SITE.mailerLiteFormId}"></div><p>Joining the waitlist is free and charges nothing. It is a vote for the features below, not a purchase and not a promise that every feature ships.</p></section>` : `<section class="prose"><h2>Waitlist opening soon</h2><p>Email <a href="mailto:hello@dndnamer.com">hello@dndnamer.com</a> to register interest in Premium.</p></section>`;
function seoBlock(slugKey, R) {
  const s = SEO20[slugKey + "-name-generator"]; if (!s) return "";
  return `<section class="prose seo-pack"><h2>${R.label} naming conventions</h2><p>${s.intro}</p>${s.conv}
<h2>50 ${R.label.toLowerCase()} example names with meanings</h2>
<ol class="example-names">${s.names.map(([n,m])=>`<li><strong>${n}</strong> — ${m}</li>`).join("")}</ol>
<h2>${R.label} name FAQ</h2>${s.faq.map(([q,a])=>`<h3>${q}</h3><p>${a}</p>`).join("")}</section>`;
}
function seoSchema(slugKey, R) {
  const s = SEO20[slugKey + "-name-generator"]; if (!s) return null;
  return {"@context":"https://schema.org","@graph":[
    {"@type":"WebApplication",name:`${R.label} Name Generator`,url:`https://${SITE.domain}/${slugKey}-name-generator/`,image:`https://${SITE.domain}/og/${slugKey}-name-generator.jpg`,applicationCategory:"GameApplication",operatingSystem:"Any",browserRequirements:"Requires JavaScript for re-rolls; names are pre-rendered",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"},isPartOf:{"@id":`https://${SITE.domain}/#website`}},
    {"@type":"FAQPage",mainEntity:s.faq.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))}]};
}
function letterLinks(raceKey) {
  if (!(VALID_LETTERS[raceKey] || []).length) return "";
  return `<section class="related"><h2>${RACES[raceKey].label} names by first letter</h2><ul class="links letters">
  ${(VALID_LETTERS[raceKey] || []).map(l => `<li><a href="/${slug(raceKey)}-names-starting-with-${l}/">${l.toUpperCase()}</a></li>`).join("")}
  </ul></section>`;
}

const GENRES = { dnd:"D&D", fantasy:"Fantasy", lotr:"Lord of the Rings", skyrim:"Skyrim", wow:"World of Warcraft", viking:"Viking", historical:"Historical", druid:"Druid", place:"Place" };

// Top 25 highest-volume gendered races get deep, unique Male & Female landing
// pages (>=550w + 16-name pronunciation/register table + 3 FAQs + JSON-LD)
// and are indexed cleanly in sitemap-generators.xml.
const INDEXED_GENDER_RACES = new Set([
  "elf","high_elf","wood_elf","drow","dwarf","orc","half_orc","half_elf",
  "tiefling","dragonborn","human","halfling","gnome","aasimar","goblin",
  "vampire","pirate","wizard","rogue","cleric","druid","bard","paladin","ranger","barbarian"
]);
function sylApprox(n) {
  const m = n.toLowerCase().match(/[aeiouy]+/g);
  return Math.max(1, m ? m.length : 1);
}
function genderShowcaseTable(key, R, g) {
  const ns = generateSet(key, g, key + g + "featured16", 16);
  const fits = [
    "classic player character", "noble or elder register", "tavern-friendly everyday pick",
    "short combat-ready handle", "scholar, mage or strategist", "frontier scout or wanderer",
    "commander or faction leader", "memorable recurring NPC"
  ];
  return `<table><thead><tr><th>Name</th><th>Syllables</th><th>Ending</th><th>Best Table Fit</th></tr></thead><tbody>${
    ns.map((n, i) => `<tr><td><strong>${n}</strong></td><td>${sylApprox(n)}</td><td>-${n.slice(-2).toLowerCase()}</td><td>${fits[i % fits.length]}</td></tr>`).join("")
  }</tbody></table>`;
}
function genderFaqItems(key, R, g) {
  const G = g[0].toUpperCase() + g.slice(1);
  const ends = (R.gendered ? (g === "female" ? R.female : R.male) : R.coda).slice(0, 5).map(x => "-" + x.replace(/^-/, "")).join(", ");
  const opens = (R.onset || []).slice(0, 5).join(", ");
  return [
    [`What makes a ${g} ${R.label.toLowerCase()} name sound authentic?`,
     `Authentic ${g} ${R.label.toLowerCase()} names pair the tradition's core openings (${opens}) with ${g} endings such as ${ends}. Keeping both syllable count and final cadence inside the culture's phonetic pattern ensures the name feels grounded at the table.`],
    [`How should I pair a ${g} ${R.label.toLowerCase()} given name with a surname or title?`,
     `Use the inline Format toggle above to switch to Full Name mode, or pair a short two-syllable ${g} given name with a longer clan name, trade surname, or earned epithet so the rhythm balances when spoken aloud in play.`],
    [`Can I use these ${g} ${R.label.toLowerCase()} names in streams or published fiction?`,
     `Yes. Every ${g} ${R.label.toLowerCase()} name forged by DnD Namer is built from original phonetic rules and is free to use in home campaigns, actual-play streams, novels, and commercial RPG projects with no attribution required.`],
  ];
}

// Race x class batch: only combos where the class changes the naming logic
// (epithet/title/deed-name/alias layer) — see data/race-class.js quality rule.
const rcSlug = e => `${slug(e.race)}-${e.cls}-name-generator`;
const rcLabel = e => `${RACES[e.race].label} ${CLASSES[e.cls].label}`;
const raceClassLinks = raceKey => RACE_CLASS.filter(e => e.race === raceKey)
  .map(e => `<li><a href="/${rcSlug(e)}/">${rcLabel(e)} names</a></li>`).join("");
// ---------------------------------------------------------------- race main pages
for (const [key, R] of Object.entries(RACES)) {
  const s = slug(key);
  const crumbs = [{ href: "/", label: "Home" }, { label: `${R.label} name generator` }];
  write(`/${s}-name-generator`, page({
    title: SEO20[s+"-name-generator"]?.title || `${R.label} Name Generator — Free ${R.label} Names | ${SITE.name}`,
    desc: R.sep
      ? `Free ${R.label.toLowerCase()} name generator with meanings and conventions. Create ${R.label.toLowerCase()} names like ${R.seeds.slice(0,3).join(", ")} for D&D, RPGs and fantasy worldbuilding. No signup.`
      : `Free ${R.label.toLowerCase()} name generator with male, female and neutral names like ${R.seeds.slice(0,3).join(", ")}. Built on real ${R.label.toLowerCase()} naming conventions for D&D and fantasy. No signup.`,
    canonical: `/${s}-name-generator/`, ogImage: ogFor(`${s}-name-generator.jpg`),
    h1: `${R.label} Name Generator`,
    crumbs,
    schema: seoSchema(s, R) || { "@context":"https://schema.org","@type":"WebApplication",
      name:`${R.label} Name Generator`, url:`https://${SITE.domain}/${s}-name-generator/`,
      image:`https://${SITE.domain}/og/default.jpg`, applicationCategory:"GameApplication",
      operatingSystem:"Any", browserRequirements:"Requires JavaScript for re-rolls; names are pre-rendered",
      offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}, isPartOf:{"@id":`https://${SITE.domain}/#website`} },
    body: `<p class="lede">Generate authentic ${R.label.toLowerCase()} names in one click. Every name is built from the tradition's real ${R.sep ? "naming conventions" : "phonetics"} — documented below — not random ${R.sep ? "words" : "letters"}.</p>
${widget(key, "neutral", key)}
${bookBanner("after_tool")}
${R.sep ? "" : `<section class="related"><ul class="links filter-chips">
${GENDERS.map(g => `<li><a href="/${s}-name-generator/${g}/">${g[0].toUpperCase()+g.slice(1)}</a></li>`).join("")}
</ul></section>`}
<section class="prose"><h2>How ${R.label.toLowerCase()} names work</h2><p>${R.lore}</p>
${anatomy(key, R)}
${exampleTable(key, R)}
<h3>Canonical examples</h3><p>${R.seeds.join(" · ")}</p></section>
${seoBlock(s, R)}
${editorialBlock(key, R)}
<section class="related cluster-links"><h2>Keep building</h2><ul class="links"><li><a href="/bank/">Saved Name Bank</a></li><li><a href="/guides/">Naming guides</a></li><li><a href="/tools/">DM tools</a></li><li><a href="/foundry/">Foundry VTT module</a></li><li><a href="/discord/">Discord bot</a></li><li><a href="/downloads/">Free printable packs</a></li><li><a href="/book/">10,000 Fantasy Names book</a></li><li><a href="/embed/">Embed this generator</a></li>${raceClassLinks(key)}${(R.genre||[]).filter(g=>GENRES[g]).map(g=>`<li><a href="/${g}-name-generator/">${GENRES[g]} name generator</a></li>`).join("")}</ul></section>
${related(key)}
${letterLinks(key)}`
  }));

  // ------------------------------------------------------------------ per gender
  // (places have no gender — a "male tavern name" page would be filler)
  for (const g of R.sep ? [] : GENDERS) {
    const G = g[0].toUpperCase() + g.slice(1);
    const isFlagship = (g === "male" || g === "female") && INDEXED_GENDER_RACES.has(key);
    const gFaq = isFlagship ? genderFaqItems(key, R, g) : [];
    const gEd = EDITORIAL[key];
    const gBody = isFlagship
      ? `<p class="lede">${G} ${R.label.toLowerCase()} names forged from real ${R.label.toLowerCase()} phonetics — roll unlimited names, toggle Full Name mode for instant surnames, or star favourites to your Name Bank.</p>
${widget(key, g, key + g)}
${bookBanner("gender_after_tool")}
<section class="prose"><h2>What makes ${art(R.label)} ${R.label.toLowerCase()} name ${g}</h2>
<p>${genderNotes(key, R, g)}</p>
${anatomy(key, R)}
<h2>16 Featured ${G} ${R.label} Names</h2>
<p>Every candidate below follows the ${g} ending patterns of the ${R.label.toLowerCase()} naming tradition and is ready for D&amp;D 5e characters, NPCs, or fantasy fiction:</p>
${genderShowcaseTable(key, R, g)}
${gEd ? `<h2>Using ${g} ${R.label.toLowerCase()} names at the table</h2><p>${gEd.craft}</p><p>${gEd.dm}</p>` : ""}
<h2>${G} ${R.label} Name FAQ</h2>
${gFaq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join("")}
<p>Need more options? Visit the <a href="/${s}-name-generator/">main ${R.label} Name Generator</a> for all genders, historical lore, and letter-by-letter tables, or compare with <a href="/${s}-name-generator/${g === "female" ? "male" : "female"}/">${g === "female" ? "male" : "female"} ${R.label.toLowerCase()} names</a>.</p></section>
${letterLinks(key)}
${related(key)}`
      : `<p class="lede">${G.toLowerCase() === "neutral" ? "Gender-neutral" : G} ${R.label.toLowerCase()} names, generated instantly — with notes on what marks a ${R.label.toLowerCase()} name as ${g} in this tradition.</p>
${widget(key, g, key + g)}
<section class="prose"><h2>What makes ${art(R.label)} ${R.label.toLowerCase()} name ${g}</h2>
<p>${genderNotes(key, R, g)}</p>
<h3>Sample ${g} names</h3><p>${generateSet(key, g, key + g + "samples", 10).join(" · ")}</p>
<p>Every one of these follows the same construction — see the <a href="/${s}-name-generator/">main ${R.label} generator</a> for the full anatomy of the tradition, its history, and table-ready usage notes.</p></section>
${letterLinks(key)}
${related(key)}`;
    write(`/${s}-name-generator/${g}`, page({
      title: isFlagship ? `${G} ${R.label} Names — Generator & Ideas | ${SITE.name}` : `${G} ${R.label} Names | ${SITE.name}`,
      desc: isFlagship
        ? `Free ${g} ${R.label.toLowerCase()} name generator built on real phonetics. Roll ${g} ${R.label.toLowerCase()} names, surnames, syllable guides & D&D character ideas.`
        : `Free generator for ${g} ${R.label.toLowerCase()} names. Perfect for D&D characters, fantasy novels and RPG campaigns.`,
      canonical: `/${s}-name-generator/${g}/`,
      ogImage: ogFor(`${s}-name-generator.jpg`),
      h1: `${G} ${R.label} Name Generator`,
      crumbs: [{href:"/",label:"Home"},{href:`/${s}-name-generator/`,label:`${R.label} names`},{label:G}],
      schema: isFlagship ? {"@context":"https://schema.org","@graph":[
        {"@type":"WebApplication",name:`${G} ${R.label} Name Generator`,url:`https://${SITE.domain}/${s}-name-generator/${g}/`,applicationCategory:"GameApplication",operatingSystem:"Any",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"},isPartOf:{"@id":`https://${SITE.domain}/#website`}},
        {"@type":"FAQPage",mainEntity:gFaq.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))}
      ]} : null,
      body: gBody,
      noindex: !isFlagship,
    }), { indexable: isFlagship });
  }

  // ---------------------------------------------------- per starting letter (x26)
  for (const L of VALID_LETTERS[key]) {
    const pool = letterPool(key, L);
    write(`/${s}-names-starting-with-${L}`, page({
      title: `${R.label} Names Starting With ${L.toUpperCase()} | ${SITE.name}`,
      desc: `${pool.length} ${R.label.toLowerCase()} names beginning with the letter ${L.toUpperCase()}, plus a free generator for more.`,
      canonical: `/${s}-names-starting-with-${L}/`,
      h1: `${R.label} Names Starting With ${L.toUpperCase()}`,
      crumbs: [{href:"/",label:"Home"},{href:`/${s}-name-generator/`,label:`${R.label} names`},{label:L.toUpperCase()}],
      noindex: pool.length < 18,
      body: `<p class="lede">${R.label} names beginning with <strong>${L.toUpperCase()}</strong> — tap to copy, or forge a fresh batch. Full tool: <a href="/${s}-name-generator/">${R.label} Name Generator</a>.</p>
${widget(key, "neutral", key + L + "seed", L)}
${gumroadCTA("letter_after_tool")}
<section class="prose"><h2>Reading the ${L.toUpperCase()}-names</h2><p>${letterAnalysis(key, R, L, pool)}</p></section>
<section class="related"><h2>Need something else?</h2><ul class="links">
<li><a href="/${s}-name-generator/">${R.label} Name Generator</a></li>
${R.sep ? "" : GENDERS.map(g=>`<li><a href="/${s}-name-generator/${g}/">${g} ${R.label.toLowerCase()} names</a></li>`).join("")}
</ul></section>
${letterLinks(key)}`
    }), { indexable: pool.length >= 18 });
  }
}

// ---------------------------------------------------------------- race x class
// Batch 1 of 20. Each page: tool above the fold (race phonetics), the class
// naming layer (epithets/titles), 24 worked full names, anatomy, table use,
// FAQ + schema, sibling cluster links. Sitemap: routes match -name-generator/
// so they land in sitemap-generators.xml automatically.
for (const e of RACE_CLASS) {
  const R = RACES[e.race], C = CLASSES[e.cls], label = rcLabel(e), s = rcSlug(e);
  const raceSlug = slug(e.race);
  const given = generateSet(e.race, "neutral", s + "examples", 24);
  const full = given.map((n, i) => `${n} ${e.epithets[i % e.epithets.length]}`);
  const siblings = RACE_CLASS.filter(x => x !== e && (x.race === e.race || x.cls === e.cls));
  const faq = [
    [`How is ${art(R.label)} ${label.toLowerCase()} name built`,
     `${e.angle.split(". ")[0]}. Generate a given name with the tool above, then add one epithet from the list on this page — ${e.epithets.slice(0, 3).join(", ")} are the register to aim for.`],
    [`Does a ${label.toLowerCase()} use a family name`,
     e.surname],
    [`How should the full name be used in play`,
     `${C.titleUse} ${e.table}`],
  ];
  write(`/${s}`, page({
    title: `${label} Name Generator — Names, Epithets and Titles | ${SITE.name}`,
    desc: `Free ${label.toLowerCase()} name generator with epithets like ${e.epithets[0]} and ${e.epithets[1]}. ${R.label} phonetics plus ${C.label.toLowerCase()} naming conventions for tabletop RPGs. No signup.`,
    canonical: `/${s}/`,
    h1: `${label} Name Generator`,
    crumbs: [{ href: "/", label: "Home" }, { href: "/race-class-name-generators/", label: "Race and class" }, { label }],
    schema: { "@context": "https://schema.org", "@graph": [
      { "@type": "WebApplication", name: `${label} Name Generator`, url: `https://${SITE.domain}/${s}/`,
        image: `https://${SITE.domain}/og/default.jpg`, applicationCategory: "GameApplication",
        operatingSystem: "Any", browserRequirements: "Requires JavaScript for re-rolls; names are pre-rendered",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, isPartOf: { "@id": `https://${SITE.domain}/#website` } },
      { "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q + "?", acceptedAnswer: { "@type": "Answer", text: a } })) } ] },
    body: `<p class="lede">${e.angle}</p>
${widget(e.race, "neutral", s)}
${bookBanner("after_tool")}
<section class="prose"><h2>How the ${C.label.toLowerCase()} layer changes a ${R.label.toLowerCase()} name</h2>
<p>${C.logic}</p>
<p>${e.surname}</p>
<h2>${label} epithets and titles</h2>
<p>Pair one of these with a generated given name. Each one is written for this combination specifically — the same epithet on a different people would say something different, which is why this page exists instead of a generic title list.</p>
<ul>${e.epithets.map(x => `<li><strong>${x}</strong></li>`).join("")}</ul>
<p>${C.titleUse}</p>
<h2>24 worked ${label.toLowerCase()} names</h2>
<ol class="example-names">${full.map(n => `<li><strong>${n}</strong></li>`).join("")}</ol>
<p>Read the list aloud and star the three you can say without stumbling. A name that survives being called across a noisy table will survive the campaign; a name you have to spell every session will quietly become a nickname, so choose the version you actually want to hear.</p>
${anatomy(e.race, R)}
<h2>At the table</h2>
<p>${e.table}</p>
<p>${e.avoid}</p>
<h2>${label} name FAQ</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join("")}
</section>
<section class="related"><h2>Keep building</h2><ul class="links">
<li><a href="/${raceSlug}-name-generator/">${R.label} Name Generator</a></li>
${RACES[e.cls] ? `<li><a href="/${e.cls}-name-generator/">${C.label} Name Generator</a></li>` : ""}
<li><a href="/race-class-name-generators/">All race and class generators</a></li>
<li><a href="/guides/">Naming guides</a></li>
<li><a href="/tools/">DM tools</a></li>
<li><a href="/book/">10,000 Fantasy Names book</a></li>
${siblings.map(x => `<li><a href="/${rcSlug(x)}/">${rcLabel(x)} names</a></li>`).join("")}
</ul></section>
${related(e.race)}`
  }));
}
write("/race-class-name-generators", page({
  title: `Race and Class Name Generators — Elf Ranger, Dwarf Paladin and More | ${SITE.name}`,
  desc: `Name generators for specific race and class combinations: elf ranger, dwarf paladin, tiefling warlock, halfling rogue and 16 more, each with epithets and conventions. No signup.`,
  canonical: "/race-class-name-generators/", h1: "Race and Class Name Generators",
  crumbs: [{ href: "/", label: "Home" }, { label: "Race and class" }],
  schema: { "@context": "https://schema.org", "@type": "ItemList", name: "Race and class name generators",
    numberOfItems: RACE_CLASS.length,
    itemListElement: RACE_CLASS.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: `${rcLabel(e)} Name Generator`, url: `https://${SITE.domain}/${rcSlug(e)}/` })) },
  body: `<p class="lede">A class changes a name. A ranger is renamed by terrain, a paladin by an oath, a rogue by an alias, a barbarian by a deed. These twenty generators pair a people's phonetics with the naming layer their class actually adds — epithets, titles, deed-names and stage names written for each combination.</p>
<ul class="cards">${RACE_CLASS.map(e => `<li><a href="/${rcSlug(e)}/"><strong>${rcLabel(e)}</strong><span>${e.epithets.slice(0, 2).join(", ")}</span></a></li>`).join("")}</ul>
<section class="prose"><h2>How these pages are built</h2>
<p>Each combination ships only where the class genuinely changes how the name is constructed. An elf ranger and an elf wizard share elven phonetics, but the ranger's second element maps terrain while the wizard's cites a tower or archive — different naming logic, different page. Combinations where the class would add nothing but a longer title are deliberately not published, because twenty honest pages serve players better than two hundred thin ones.</p>
<p>Every page carries the generator above the fold, the epithet and title list written for that combination, twenty-four worked full names, the anatomy of the people's naming tradition, guidance for using the full name in play, and answers to the questions players actually ask about that pairing. Generate a given name, add one epithet, say it aloud once, and star the version you want to hear across the table for the next year of sessions.</p>
<h2>Choosing a combination</h2>
<p>Start from the character, not the list. If the class is the loudest thing about them — the oath, the pact, the deed, the alias — the combination page is the right tool. If the people and culture matter more, start from the race generator and add an epithet later, the way the character themselves would earn one. Either route ends at the same place: a name with a given element from the tradition and a second element that records what the character has done, sworn, stolen or survived.</p></section>
<section class="related"><h2>More forges</h2><ul class="links">
<li><a href="/dnd-name-generator/">All races</a></li>
<li><a href="/guides/">Naming guides</a></li>
<li><a href="/tools/">DM tools</a></li>
<li><a href="/downloads/">Free printable packs</a></li>
<li><a href="/book/">10,000 Fantasy Names book</a></li>
</ul></section>`
}));

// --------------------------------------------------------------------- genre hubs
// Per-genre example overrides so a hub's cards speak that fandom's register.
const GENRE_SEEDS = {
  skyrim: {
    elf: ["Faendal", "Ancano", "Elenwen"],
    dwarf: ["Kagrenac", "Dumac", "Yagrum"],
    orc: ["Ghorbash", "Borgakh", "Yamarz"],
    human_nordic: ["Ulfric", "Ralof", "Lydia"],
  },
};
const PLACE_HUBS = new Set(["place"]); // hubs of establishments/locations, not races
for (const [gk, glabel] of Object.entries(GENRES)) {
  const members = Object.entries(RACES).filter(([, R]) => (R.genre||[]).includes(gk));
  if (!members.length) continue;
  const isPlace = PLACE_HUBS.has(gk);
  write(`/${gk}-name-generator`, page({
    title: gk==="dnd" ? `D&D Name Generator — Elf, Tiefling, Dragonborn and Every Race | ${SITE.name}` : gk==="fantasy" ? `Fantasy Name Generator — Characters, NPCs, Taverns and Kingdoms | ${SITE.name}` : isPlace ? `${glabel} Name Generator — Taverns, Inns & More | ${SITE.name}` : `${glabel} Name Generator — Every Race | ${SITE.name}`,
    desc: isPlace ? `Free fantasy ${glabel.toLowerCase()} name generators — taverns and inns. Name the locations of your campaign in seconds.`
                  : `Free ${glabel} name generators for every race. Create character names for your campaign in seconds.`,
    canonical: `/${gk}-name-generator/`,
    h1: `${glabel} Name Generator`,
    crumbs: [{href:"/",label:"Home"},{label:glabel}],
    schema: {"@context":"https://schema.org","@type":"ItemList",name:`${glabel} name generators`,numberOfItems:members.length,itemListElement:members.map(([k,R],i)=>({"@type":"ListItem",position:i+1,name:`${R.label} Name Generator`,url:`https://${SITE.domain}/${slug(k)}-name-generator/`}))},
    body: `<p class="lede">${GENRE_INTROS[gk] || `Pick a ${isPlace ? "type" : "race"} to generate ${glabel} names.`}</p>
${(gk==="dnd"||gk==="fantasy") ? widget("elf","neutral",gk+"hub") + bookBanner("hub_after_tool") : ""}
<ul class="cards">${members.map(([k,R])=>{
      const ex = (GENRE_SEEDS[gk] || {})[k] || R.seeds.slice(0,3);
      return `<li><a href="/${slug(k)}-name-generator/"><strong>${R.label}</strong><span>${ex.slice(0,3).join(", ")}</span></a></li>`;
    }).join("")}</ul>
<section class="prose"><h2>How the registers differ</h2>
${members.map(([k,R])=>`<p><strong><a href="/${slug(k)}-name-generator/">${R.label}</a>:</strong> ${R.lore.replace(/<[^>]+>/g,"").split(". ").slice(0,2).join(". ")}.</p>`).join("")}
</section>
<section class="prose"><h2>Choosing between these ${glabel} generators</h2>
<p>If you already know the race, go straight to its generator — each one documents that tradition's phonetics, history and table usage beneath the tool. If you're still deciding, read the register notes above and pick by sound: the name you'll enjoy saying every session matters more than the lore fit, because you will say it several hundred times before the character retires.</p>
<p>Every generator here works the same way. Tap a name to copy it, star the ones worth keeping — they stay in your browser between sessions, which makes a useful name bank for the next time you need an NPC on no notice — and use the count selector when you want a longer list to choose from. Nothing is stored on our servers and nothing needs an account.</p>
<h2>Naming a whole ${glabel} cast</h2>
<p>One name is easy; a consistent cast is the harder problem. The trick used by most worldbuilders is to fix a sound palette per culture and stay inside it: if one faction's names lean on soft l and r sounds, its rival's should not. Generate in bulk, shortlist the names that share a family resemblance, and keep the rejects — today's discarded name is next month's innkeeper. The <a href="/guides/using-name-generators-well/">worldbuilder's method guide</a> covers this in full.</p></section>
<section class="related"><h2>Naming guides</h2><ul class="links">
${ARTICLES.map(a=>`<li><a href="/guides/${a.slug}/">${a.title.split(":")[0].split("(")[0].trim()}</a></li>`).join("")}
</ul></section>`
  }));
}

// ---------------------------------------------------------------- guides
for (const a of ARTICLES) {
  write(`/guides/${a.slug}`, page({
    title: `${a.title} | ${SITE.name}`,
    desc: a.desc,
    canonical: `/guides/${a.slug}/`,
    h1: a.title,
    crumbs: [{ href: "/", label: "Home" }, { href: "/guides/", label: "Guides" }, { label: a.title.split(":")[0].split("(")[0].trim() }],
    schema: { "@context": "https://schema.org", "@type": "Article", headline: a.title,
      description: a.desc, image: `https://${SITE.domain}/og/default.jpg`,
      mainEntityOfPage: `https://${SITE.domain}/guides/${a.slug}/`, inLanguage: "en",
      author: { "@type": "Organization", name: SITE.name, url: `https://${SITE.domain}/about/` },
      publisher: { "@id": `https://${SITE.domain}/#organization` },
      dateModified: CHANGELOG[0].date },
    body: `<section class="prose">${ARTICLE_EXPANSIONS[a.slug] ? a.body.replace("<h2>"+ARTICLE_EXPANSIONS[a.slug].insertBefore, ARTICLE_EXPANSIONS[a.slug].html + "<h2>"+ARTICLE_EXPANSIONS[a.slug].insertBefore) : a.body}</section>
<section class="related"><h2>More guides</h2><ul class="links">
${ARTICLES.filter(x => x.slug !== a.slug).map(x => `<li><a href="/guides/${x.slug}/">${x.title.split(":")[0].split("(")[0].trim()}</a></li>`).join("")}
</ul></section>
<section class="related"><h2>Put it to work</h2><ul class="links">
<li><a href="/elf-name-generator/">Elf names</a></li><li><a href="/dwarf-name-generator/">Dwarf names</a></li>
<li><a href="/orc-name-generator/">Orc names</a></li><li><a href="/dnd-name-generator/">All D&D races</a></li>
</ul></section>`,
  }));
}
write("/guides", page({
  title: `Character Naming Guides — Conventions, Craft & Method | ${SITE.name}`,
  desc: `Twelve practical guides to fantasy naming: characters, villains, surnames, pronunciation, parties, taverns, tiefling virtue names, elf subraces and NPCs on the fly.`,
  canonical: "/guides/", h1: "Character Naming Guides",
  crumbs: [{ href: "/", label: "Home" }, { label: "Guides" }],
  body: `<p class="lede">The generators on this site produce the raw material; these guides cover the craft — where each naming tradition comes from, what its rules actually are, and how to turn generated candidates into names your table will still love at level 12.</p>
<ul class="cards">${ARTICLES.map(a => `<li><a href="/guides/${a.slug}/"><strong>${a.title.split(":")[0].split("(")[0].trim()}</strong><span>${a.desc.split(" — ")[0].split(". ")[0]}</span></a></li>`).join("")}</ul>
<section class="prose"><h2>Where to start</h2>
<p>The twelve guides above go deep on the questions players, game masters and writers actually ask. Start with the character-naming method if you're building a character tonight; read the elvish, orcish, tiefling or elf-subrace conventions if you want to understand a tradition well enough to invent names by hand; and read the villain, party, surname, tavern and NPC guides if you're naming a whole cast, house or settlement and want them to sound like they come from the same place. The pronunciation guide settles table arguments before they start, and the worldbuilder's method ties the whole system together.</p>
<h2>Why conventions matter</h2>
<p>Random syllables can sound fantasy-ish, but real naming traditions have internal logic — elvish flows because Tolkien built it from meaningful roots, dwarf names bite because they descend from a Norse catalogue of dwarves, orc names growl because their register was engineered to. Every generator here documents its tradition's rules on the page, so you can take the generated name or use the rules to build your own. These guides go deeper on the most-asked questions.</p></section>`,
}));

// ------------------------------------------------------------------- legal + home
const LEGAL = {
  about: ["About", `<p>${SITE.name} is a free suite of fantasy name generators for tabletop players, game masters and fiction writers. It exists because most name generators shuffle syllables at random — and randomly shuffled syllables don't sound like a culture. Every generator here is built on the actual phonetic rules of its naming tradition: the openings, syllable structures and endings that make an elvish name sound elvish and a dwarven name sound like it was shouted across a forge.</p>
<h2>How the generators work</h2>
<p>Each race has a documented phonotactic profile — which sounds can begin a name, how syllables join, and which endings mark gender where the tradition uses gendered endings at all. Names are assembled from those rules and then filtered for pronounceability, so what reaches the page reads as language rather than noise. Alongside every tool you'll find the tradition's history (most trace to a real source: Tolkien's constructed languages, the Old Norse Dvergatal, Shakespeare's fairies), an anatomy of the name structure, and notes on using the names at an actual table.</p>
<h2>Using the names</h2>
<p>Everything generated here is free to use in any project — home campaigns, streamed games, self-published fiction, commercial work — with no attribution required. Tap a name to copy it; star names to keep them in your browser-local name bank between sessions. Nothing you generate or save ever leaves your device.</p>
<h2>Who makes this</h2>
<p>${SITE.name} is an independent project by Jude Akpan, supported by advertising rather than signups or subscriptions, and it grows on a schedule: new race generators are added regularly, and the <a href="/guides/">guides section</a> covers the craft of naming itself. If a generated name doesn't fit its tradition, tell us — the phonetic rules get tuned based on exactly that feedback.</p>`],
  contact: ["Contact", `<p>Questions, corrections, or a race you'd like added? Email <a href="mailto:hello@${SITE.domain}"><strong>hello@${SITE.domain}</strong></a>.</p>
<h2>Reporting a bad name</h2>
<p>If a generator produces something unpronounceable, out of register, or accidentally a real word it shouldn't be, include the race, the name itself, and roughly when you generated it. The generators are rule-based, so one bad output usually points at a fixable rule — most reports are resolved with a tuning change within a day or two.</p>
<h2>Requesting a generator</h2>
<p>New races and cultures are added on a regular schedule, and requests genuinely shape the queue. The most useful requests name the tradition and a couple of example names in the register you're imagining — that's enough to build a phonetic profile from.</p>
<h2>Everything else</h2>
<p>Advertising questions, licensing questions (short answer: the names are free to use, see <a href="/terms/">Terms</a>), accessibility problems and broken links all go to the same address. Short messages get answered fastest.</p>
<h2>What we can't help with</h2>
<p>We can't tell you whether a name is trademarked in your country, and we can't grant permission for names belonging to published settings — the generators here produce fresh names built from phonetic rules, which is a different thing from clearing an existing name for commercial use. If you're naming something commercial, check it the way you would any brand name.</p>
<h2>Response times</h2>
<p>This is a small independent project rather than a company, so replies come from one person and usually land within a day or two. Bug reports and wrong-sounding names get priority because they make the tool better for everyone; requests for new races go into a queue that's worked through in the order it arrives, with the most-requested traditions jumping ahead.</p>`],
  privacy: ["Privacy Policy", `<p>This policy covers what ${SITE.name} does — and deliberately doesn't do — with information when you use the site.</p>
<h2>What stays on your device</h2>
<p>Names you generate, and names you star into the Saved Name Bank — including collections, notes, tags and used markers — are stored only in your browser's local storage. They are not transmitted to us, never linked to you, and disappear if you clear your browser data, which is why the bank offers CSV, Markdown and JSON export as your backup. There are no accounts. If you create a bank share link, the selected names, collections, notes and tags are encoded inside that link itself: anyone who has the link can read them, and opening it may leave the URL in browser history and standard hosting logs, so treat share links like documents rather than secrets. Our email signup form is provided by MailerLite. When you submit it, MailerLite collects your email address and related signup records on our behalf so we can send the free name pack and occasional DnD Namer updates you expressly consented to receive. Signup uses double opt-in: you must confirm from your inbox before regular messages begin. Every commercial message identifies DnD Namer and includes an unsubscribe link. We use the list only for DnD Namer messages, do not sell email addresses, and retain consent and unsubscribe records as required for Canadian anti-spam compliance. MailerLite processes and stores subscriber data under its own privacy and security terms.</p>
<h2>Cookies and advertising</h2>
<p>This site is supported by advertising. Google, as a third-party vendor, uses cookies to serve ads on this site; Google's advertising cookies enable it and its partners to serve ads based on your visit to this site and other sites on the internet. You may opt out of personalised advertising by visiting <a href="https://www.google.com/settings/ads" rel="nofollow">Google Ads Settings</a>, or opt out of a range of third-party vendor cookies at <a href="https://www.aboutads.info" rel="nofollow">aboutads.info</a>.</p>
<h2>Analytics</h2>
<p>We use Google Analytics 4 to understand which generators, guides and tools are used and whether the book, downloads and printables are found. Google Analytics sets first-party cookies (such as <code>_ga</code>) containing a pseudonymous identifier and collects page views, referring site, approximate country-level location, browser and device type, and on-site events such as copying or starring a name, exporting or sharing a bank, and clicking book, printable or download links. Event data includes counts and placements only: the names you generate or save, your collections, notes and tags, and your email address are not sent to Google Analytics, and bank share-link contents are stripped from the page address before any analytics hit is sent. We use the reports in aggregate and do not use analytics to identify individual visitors. Google processes this data under its own privacy terms; how Google uses information from sites that use its services is explained at <a href="https://policies.google.com/technologies/partner-sites" rel="nofollow">Google Privacy &amp; Terms: partner sites</a>. You can block or delete analytics cookies in your browser settings, or opt out of Google Analytics across sites with the <a href="https://tools.google.com/dlpage/gaoptout" rel="nofollow">Google Analytics opt-out browser add-on</a>. Where consent is required, including in the European Economic Area, the United Kingdom and Switzerland, analytics and advertising choices are presented through Google's consent tools when they are served.</p>
<h2>Affiliate and support links</h2><p>Some pages may contain affiliate links (for example to Amazon or tabletop retailers) or voluntary tip links. If you buy through an affiliate link we may earn a commission at no extra cost to you; the retailer processes payment and its privacy policy applies. Affiliate relationships are disclosed on the page where the links appear.</p>
<h2>Discord bot and integrations</h2><p>Our optional Discord bot operates exclusively through Discord's signed slash-command Interactions API without Message Content intent and never reads channel messages. If your server explicitly uses <code>/bank save</code>, only the saved names, optional notes and server scope are stored in Cloudflare KV so your table can retrieve or remove them via <code>/bank remove</code>. Our offline Foundry VTT module runs locally inside your browser/world and makes zero network calls.</p>
<h2>Hosting, logs and service providers</h2><p>Our hosting and edge security providers (including Cloudflare Pages and GitHub) may process standard technical information needed to deliver and protect the site, such as IP address, browser and device type, requested page, date and time, and referring page. We use service providers only to operate, secure, measure and monetise the site — including hosting, email delivery, advertising and analytics. We do not sell personal information.</p>
<h2>Third-party advertising cookies and consent</h2><p>Third-party vendors, including Google, may place and read cookies, use web beacons or IP addresses, and collect or receive information from this site and elsewhere on the internet to provide measurement services and target ads. How Google uses information from sites that use its services is explained at <a href="https://policies.google.com/technologies/partner-sites" rel="nofollow">Google Privacy &amp; Terms: partner sites</a>. Where consent is required, including in the European Economic Area, the United Kingdom and Switzerland, advertising choices are presented through Google's consent tools when ads are served, and you can change or withdraw consent through the controls provided there and in Google Ads Settings.</p>
<h2>Children</h2><p>DnD Namer is a general-audience reference and entertainment site. We do not knowingly collect personal information from children, and the email list is intended for adults. If you believe a child has submitted an email address, contact us and we will delete it.</p>
<h2>Retention and changes</h2><p>Email subscriber records are kept while you remain subscribed and for as long as needed afterwards to prove consent, honour unsubscribes and meet legal obligations. Technical logs are retained by our providers under their own schedules. If this policy changes materially, the updated version will be posted on this page with the site's last-updated date in the footer.</p>
<h2>Your rights</h2><p>For any email address you submit, you may withdraw consent and unsubscribe at any time using the link in any message, and request access, correction or deletion by contacting <a href="mailto:hello@${SITE.domain}">hello@${SITE.domain}</a>. Withdrawal stops future marketing messages, subject to records we must retain to prove consent and honour suppression. Advertising cookies are controlled through the Google opt-out links above.</p>`],
  terms: ["Terms of Use", `<p>By using ${SITE.name} you agree to these terms. The short version: the generators are free, the names are yours to use, and the referenced games belong to their owners.</p>
<h2>Your licence to the names</h2>
<p>Names generated on this site may be used in any project, personal or commercial — campaigns, streams, novels, games — without attribution or payment. Because names are produced algorithmically from phonetic rules, we make no guarantee that any given name is unique, unused, or free of trademark in your jurisdiction; for commercial use of a specific name, check it the way you would any name.</p>
<h2>Acceptable use</h2>
<p>You're welcome to link to any page. Wholesale scraping of the site, republishing its editorial content as your own, or embedding it in a way that misrepresents its origin is not permitted.</p>
<h2>Trademarks</h2>
<p>Dungeons &amp; Dragons, Skyrim, World of Warcraft, The Lord of the Rings and other titles referenced are trademarks of their respective owners. This site is not affiliated with, endorsed by or sponsored by any of them; references are descriptive, of the kind any guide to those games' naming conventions would make.</p>
<h2>Advertising and external links</h2><p>The site may show third-party advertising and links to retailers, marketplaces and other external sites. External sites are responsible for their own content, prices, availability and privacy practices. Sponsored or affiliate relationships are disclosed where they appear, and advertising does not change generated names, guide conclusions or generator rankings.</p>
<h2>Changes to the service</h2><p>Generators, guides, downloads and prices may be added, revised or removed as the site is maintained. The changelog records material additions and revisions. Continued use after a change means the current terms apply to that use.</p>
<h2>No warranty</h2>
<p>The service is provided as-is, without warranty of any kind. Content on this site is entertainment and worldbuilding reference, and the editorial describes fictional naming traditions as published in their source material.</p>`],
};
const LEGAL_DESCS = {
  about: `About ${SITE.name} — independent fantasy and RPG name generator built by Jude Akpan using documented naming traditions, phonetic rules and local save tools.`,
  contact: `Contact ${SITE.name}: report phonetic errors, request new fantasy naming traditions, or reach out about integrations, licensing and sponsorships.`,
  privacy: `Privacy Policy for ${SITE.name}: local-first browser storage, Google AdSense advertising cookies, GA4 analytics opt-outs, Discord bot privacy and email consent.`,
  terms: `Terms of Use for ${SITE.name}: free personal and commercial rights to generated fantasy names, acceptable use, trademarks and external links.`,
};
for (const [k, [t, b]] of Object.entries(LEGAL)) {
  write(`/${k}`, page({ title:`${t} | ${SITE.name}`, desc:LEGAL_DESCS[k] || `${t} for ${SITE.name}.`,
    canonical:`/${k}/`, h1:t, crumbs:[{href:"/",label:"Home"},{label:t}], body:`<section class="prose">${b}</section>` }));
}

// ------------------------------------------------------------- changelog
const escT = v => String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const fmtDate = d => new Date(d + "T12:00:00Z").toLocaleDateString("en-GB",
  { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

write("/changelog", page({
  title: `What's New | ${SITE.name}`,
  desc: `Release history for ${SITE.name} — every generator added, every table rewritten, with the date it shipped and what actually changed.`,
  canonical: "/changelog/", h1: "What's New",
  crumbs: [{ href: "/", label: "Home" }, { label: "What's New" }],
  body: `<p class="lede">This site is maintained on a schedule rather than published once and left alone. New naming traditions are added most weeks, and existing tables get rewritten when the output stops sounding right. Everything below shipped on the date shown.</p>
<section class="prose">
${CHANGELOG.map(e => `<article class="release">
<h2>${escT(e.title)}</h2>
<p class="release-date"><time datetime="${e.date}">${fmtDate(e.date)}</time></p>
${e.body.split("\n\n").map(par => `<p>${par}</p>`).join("")}
</article>`).join("")}
</section>
<section class="prose"><h2>How changes get made</h2>
<p>Each generator is a hand-written phonotactic table: the consonant clusters a name in that tradition may open on, how many syllables it may run to, and the endings it is allowed to resolve on. Adding a race means researching where its naming convention actually comes from and writing that table by hand, which is why three races is a normal week rather than thirty.</p>
<p>Every deploy runs a quality gate before it ships. The gate fails the build if any page falls below its word floor, if any internal link on the site points at a page that doesn't exist, if a race is missing its written editorial, or if the generated names for a race collide with each other too often. A failing gate blocks the release outright, which is the only reason the weekly cadence above has gaps in it.</p></section>
<section class="related"><h2>Start here</h2><ul class="links">
<li><a href="/">All name generators</a></li>
<li><a href="/guides/">Naming guides</a></li>
<li><a href="/about/">About this site</a></li>
</ul></section>`,
}));

const CLASS_KEYS = new Set(["wizard","monk","barbarian","warlock","necromancer","bard","paladin","ranger","witch","knight","pirate","samurai","rogue","cleric","druid"]);
const CULTURE_KEYS = new Set(["human_nordic","human_celtic","roman","egyptian","japanese","greek","slavic","aztec","persian","mongol","chinese","indian","angel","demon","deity","genie","vampire","dragon","giant"]);
const homeCat = (k, R) => R.sep ? "places" : CLASS_KEYS.has(k) ? "classes" : CULTURE_KEYS.has(k) ? "cultures" : "races";
const totalGenCount = Object.keys(RACES).length;

write("", page({
  title: `Fantasy Name Generator — D&D & RPG Names | ${SITE.name}`,
  desc: `Free fantasy name generator for D&D and RPGs: ${totalGenCount} generators (elf, human, dwarf, tiefling, tavern, magic items) with phonetic rules & save bank.`,
  canonical: "/", h1: "Fantasy & RPG Name Generators",
  body: `<p class="lede">Free name generators built on the real phonetics of ${totalGenCount} naming traditions — with the conventions documented, inline gender and full-name controls, and a browser-local save bank. No signup, no limits.</p>
<div class="home-filter" role="search">
  <input id="home-search" type="search" placeholder="Search ${totalGenCount} generators (elf, human, tiefling, tavern, rogue, magic item…)" aria-label="Search fantasy name generators" autocomplete="off">
  <div class="filter-tabs" role="tablist" aria-label="Filter generators by category">
    <button type="button" class="ftab active" data-cat="all">All (${totalGenCount})</button>
    <button type="button" class="ftab" data-cat="races">D&amp;D Races</button>
    <button type="button" class="ftab" data-cat="classes">Classes</button>
    <button type="button" class="ftab" data-cat="cultures">Cultures &amp; Myth</button>
    <button type="button" class="ftab" data-cat="places">Places &amp; Items</button>
  </div>
  <p class="filter-empty" id="home-filter-empty" hidden>No matching generators — try another race, class, or place keyword.</p>
</div>
<ul class="cards" id="home-cards">${Object.entries(RACES).map(([k,R])=>`<li data-cat="${homeCat(k,R)}" data-q="${(R.label+" "+k.replace(/_/g," ")+" "+R.seeds.slice(0,4).join(" ")+" "+(R.genre||[]).join(" ")).toLowerCase()}"><a href="/${slug(k)}-name-generator/"><strong>${R.label}</strong><span>${R.seeds.slice(0,3).join(", ")}</span></a></li>`).join("")}</ul>
<section class="related"><h2>By setting</h2><ul class="links">${Object.entries(GENRES).map(([g,l])=>`<li><a href="/${g}-name-generator/">${l} names</a></li>`).join("")}</ul></section>
<section class="prose"><h2>Not random letters — real conventions</h2>
<p>Every fantasy race you can name has a naming tradition behind it, usually with a traceable source: elf names descend from Tolkien's constructed languages, dwarf names from the Old Norse catalogue that gave us Thorin and Balin, orc names from a language deliberately engineered to sound harsh, tabaxi names from Mesoamerican-style image-naming. Each generator on this site is built from its tradition's actual phonetic rules — the openings, syllable counts and endings that make an elvish name read elvish — and each page documents those rules alongside the tool.</p>
<h2>Built for players, GMs and writers</h2>
<p>Tap any generated name to copy it, star the ones worth keeping (they persist in your browser — your private name bank for the next session), and use the letter pages when you need a name starting with a specific sound. Game masters naming a dozen NPCs before Thursday and novelists naming a culture's worth of characters both get the same thing: names that sound like they belong together, because they follow the same rules.</p></section>
<section class="related"><h2>Name Bank, DM tools, VTT, Discord &amp; book</h2><ul class="links">
<li><a href="/bank/">Saved Name Bank — collections, notes, export and share</a></li>
<li><a href="/tools/">NPC, tavern, loot, quest and town generators</a></li>
<li><a href="/foundry/">Foundry VTT module — roll names inside your virtual tabletop</a></li>
<li><a href="/discord/">Discord bot — slash commands for instant session names</a></li>
<li><a href="/race-class-name-generators/">Race and class name generators</a></li>
<li><a href="/book/">10,000 Fantasy Names — the book, now on Amazon</a></li>
<li><a href="/downloads/">Free printable name packs (PDF)</a></li>
<li><a href="/data-report/">The Sound of Fantasy Names — our data report</a></li><li><a href="/premium/">DnD Namer Premium — join the waitlist</a></li></ul></section>
<section class="related"><h2>Naming guides</h2><ul class="links">${ARTICLES.map(a=>`<li><a href="/guides/${a.slug}/">${a.title.split(":")[0].split("(")[0].trim()}</a></li>`).join("")}</ul></section>`
}));


// ---------------------------------------------------------------- book + downloads
write("/book", page({mailerLite:true,
  title: `10,000 Fantasy Names — The DnD Namer Book | ${SITE.name}`,
  desc: `10,000 fantasy names for tabletop RPG characters, NPCs, taverns, guilds, cities and kingdoms — 40 chapters with naming rules and QR links to free generators. Now on Amazon as a Kindle ebook, with a paperback edition.`,
  canonical: "/book/", h1: "10,000 Fantasy Names",
  crumbs: [{href:"/",label:"Home"},{label:"The Book"}],
  schema: {"@context":"https://schema.org","@type":"Book",name:"10,000 Fantasy Names",alternateName:"The Name Generator Book for Tabletop RPG Characters, NPCs, Taverns, Guilds, Cities and Kingdoms",isbn:"9798158679759",inLanguage:"en",author:{"@type":"Organization",name:SITE.name},publisher:{"@id":`https://${SITE.domain}/#organization`},bookFormat:"https://schema.org/Paperback",numberOfPages:270,offers:[{"@type":"Offer",price:"19.99",priceCurrency:"USD",url:`https://www.amazon.com/dp/${SITE.bookAsinPaperback}`},{"@type":"Offer",price:"9.99",priceCurrency:"USD",url:`https://www.amazon.com/dp/${SITE.bookAsinEbook}`}]},
  body: `<p class="lede"><strong>Now on Amazon</strong> — Kindle ebook, with a paperback edition. The name generator book for tabletop RPG characters, NPCs, taverns, guilds, cities and kingdoms.</p>
<section class="prose"><h2>What is inside</h2>
<p>Exactly 10,000 counted names across 40 chapters of 250: peoples, callings, cultures, and places and powers. Every chapter carries a naming-rules box, pronunciation and meaning glosses, and a QR code linking back to the matching free generator on this site, so the book and the tools work as one system at the table.</p>
<p>Bonus back matter, excluded from the count: 300 epithets, a family-name combiner, a d100 index and a session tracker.</p>
<h2>Formats</h2><p>Paperback 7×10, 270 pages, $19.99. Kindle ebook $9.99. Prices shown on Amazon at checkout may vary by region.</p>
${(SITE.bookAsinPaperback||SITE.bookAsinEbook) ? buyButtons("book_page") : `<p><em>Amazon buy buttons appear here the day the listing goes live.</em></p>`}
${gumroadCTA("book_page")}
<h2>Start free</h2><p>Download the free <a href="/downloads/dndnamer-100-npc-names.pdf">100 NPC Names PDF</a>, or use the <a href="/dnd-name-generator/">generators</a> and <a href="/tools/">DM tools</a> now — no signup.</p>
<h2>How to use it at the table</h2><p>Open the chapter that matches the character in front of you, scan the numbered names until one sounds right, and say it aloud once before you commit. The naming-rules box at the top of each chapter explains why the names sound the way they do, so when a player asks where a name came from you have an answer that builds the world instead of breaking it. Family names and ready-to-use full names are separated from given names, which means a whole household, guild roster or tavern staff can be named from a single chapter in under a minute. Star the rejects in the margin: today's discarded name is next month's innkeeper, and a book that keeps its rejects is a book that keeps working.</p>
<p>The QR code in every chapter opens the matching free generator on this site, where fresh names in the same tradition are one tap away and your saved bank persists between sessions. Print for the shelf and the screen, digital for search and speed — either way the system is the same: documented conventions, original combinations, and names built to be spoken aloud by real people at a real table.</p>
<p>Unofficial fan work. Not affiliated with Wizards of the Coast.</p></section>${emailCapture}`
}));
write("/downloads", page({mailerLite:true,
  title: `Free Printable Name Packs — PDF Downloads | ${SITE.name}`,
  desc: `Free printable PDFs for game masters: 100 NPC names, NPC tracker, session name bank, character name worksheet and tavern menu with rumors. No signup.`,
  canonical: "/downloads/", h1: "Free Downloads",
  crumbs: [{href:"/",label:"Home"},{label:"Free Downloads"}],
  body: `<p class="lede">Free printable packs for your next session. No signup, no email required — download and play.</p>
<ul class="cards">
${[["dndnamer-100-npc-names.pdf","100 NPC Names","100 names with playable hooks, by role"],
["dndnamer-printables-pack.pdf","Printables Pack","The full printable bundle"],
["dndnamer-printable-npc-tracker.pdf","NPC Tracker","Track the cast your party meets"],
["dndnamer-printable-session-name-bank.pdf","Session Name Bank","Names ready before the session starts"],
["dndnamer-printable-character-name-worksheet.pdf","Character Name Worksheet","Build a name with meaning"],
["dndnamer-printable-tavern-menu-rumors.pdf","Tavern Menu and Rumors","Menu, prices and overheard hooks"]]
.map(([f,n,d])=>`<li><a href="/downloads/${f}" onclick="dnnTrack('printable_click',{placement:'downloads_page',product_slug:'${f}'})"><strong>${n}</strong><span>${d} (PDF)</span></a></li>`).join("")}
</ul>
${gumroadCTA("downloads_page")}
${bookBanner("downloads_page")}
<section class="prose"><h2>How game masters use these packs</h2><p>Print the session name bank before game night and keep it behind the screen: when the party asks the name of a guard, a horse or a harbourmaster you never planned, the answer is already on paper and sounds like it belongs in the world. The NPC tracker turns those improvised names into a cast you can reuse, with space for the want, secret and mannerism that made each person memorable. The 100 NPC Names pack is organised by role, so an innkeeper, a smuggler and a gravedigger each arrive with a playable hook instead of a bare label.</p>
<p>Everything here is free, with no signup and no email required, and the names are yours to use in home campaigns, streamed games and published fiction. Pair the printables with the <a href="/tools/">DM generators</a> for fresh material on demand, and with the <a href="/book/">10,000 Fantasy Names book</a> when you want the full library on the shelf beside your rulebooks.</p></section>
<section class="related"><h2>More tools</h2><ul class="links"><li><a href="/tools/">DM generators</a></li><li><a href="/book/">The book</a></li><li><a href="/">All name generators</a></li></ul></section>${emailCapture}`
}));


// ---------------------------------------------------------------- monetization wave3
write("/advertise", page({mailerLite:true,title:`Advertise on DnD Namer | ${SITE.name}`,desc:`Reach tabletop players, game masters and fantasy writers on DnD Namer. Sponsorships, resource listings and partnerships.`,canonical:"/advertise/",h1:"Advertise on DnD Namer",crumbs:[{href:"/",label:"Home"},{label:"Advertise"}],body:`<p class="lede">DnD Namer reaches tabletop players, game masters and fantasy writers at the exact moment they are building characters and worlds.</p><section class="prose"><h2>Options</h2><p>Site sponsorship, clearly labelled resource listings, newsletter sponsorship, and product partnerships for dice, books, VTT tools, maps and campaign software. Ads never interrupt the generator output and sponsored material is always labelled.</p><h2>Audience fit</h2><p>Visitors arrive from search and Pinterest looking for elf, tiefling, dragon, tavern and NPC names, then use DM tools and free printables. If your product helps a table play better, it belongs here.</p><h2>What works here</h2><p>Useful placements sit beside tools, guides and downloads where readers are already planning a session: a dice set beside the loot generator, a campaign notebook beside the NPC tracker, a map pack beside the town generator. We will not place advertising inside generated name lists, imitate download buttons, or sell undisclosed editorial mentions. Rates stay simple while traffic grows, and founding sponsors keep their agreed placement for the term booked.</p><h2>Contact</h2><p>Email <strong>${SITE.advertiseEmail}</strong> with your product, target page and budget range. We reply with current traffic, placements and rates. No paid links that pass ranking credit, no undisclosed sponsorships.</p>${emailCapture}</section>`}));
write("/support", page({mailerLite:true,title:`Support DnD Namer | ${SITE.name}`,desc:`Keep DnD Namer free for tabletop players and game masters: pick up the companion book, embed the widget, or send phonetic feedback.`,canonical:"/support/",h1:"Support DnD Namer",crumbs:[{href:"/",label:"Home"},{label:"Support"}],body:`<p class="lede">Every generator, guide, DM tool, API endpoint and printable pack on DnD Namer stays free with no signup. Community support keeps new naming traditions, tables and integrations shipping.</p><section class="prose"><h2>Best ways to help</h2><p>Pick up <a href="/book/">10,000 Fantasy Names</a> on Amazon (paperback or Kindle) for an offline library beside your GM screen, share a generator with your campaign group, drop the <a href="/embed/">ad-free embed widget</a> onto your worldbuilding blog, install the <a href="/discord/">Discord bot</a> or <a href="/foundry/">Foundry VTT module</a>, or print the <a href="/downloads/">free PDF packs</a> for a new game master.</p>${SITE.tipUrl?`<p><a class="book-buy" href="${SITE.tipUrl}" rel="nofollow noopener" target="_blank" onclick="dnnTrack('tip_click',{placement:'support_page'})">Leave a voluntary tip</a></p><p>Tips are voluntary, do not buy rankings, names or editorial coverage, and are processed by the payment provider.</p>`:`<p>Sharing one useful generator with a game master who improvises twelve NPCs a week does more than any social metric ever will: it puts the tool into a real session, where saved names, printables and naming guides keep helping long after the first click. Embedding a generator on a campaign wiki, citing our <a href="/data-report/">open phonetics data report</a> in a worldbuilding article, or linking a naming guide when someone asks for naming help all support the project at zero cost.</p>`}<h2>Help improve the phonetic rules</h2><p>Because every DnD Namer generator is built from hand-crafted onset, syllable and ending tables rather than scraped lists, real table feedback directly improves the tool for thousands of players. If you notice a generated name that clashes with its tradition, feels awkward to pronounce aloud, or misses an iconic ending from a historical or fantasy register, email <a href="mailto:hello@${SITE.domain}">hello@${SITE.domain}</a> with the tradition and example. Most tuning fixes ship in the next scheduled release and are recorded in the <a href="/changelog/">public changelog</a>.</p><h2>Request a new tradition</h2><p>Looking for a specific ancestry, character class, historical culture or settlement style we do not cover yet? Send the tradition name along with five example names that capture the sound you want. Reader requests shape our expansion roadmap every month.</p>${emailCapture}</section>`}));
write("/gear", page({mailerLite:true,title:`Tabletop GM Kit & Gear Guide | ${SITE.name}`,desc:`Practical tabletop RPG gear checklist for game masters and players: readable dice, lay-flat campaign notebooks, pocket GM screens, initiative trackers and storage.`,canonical:"/gear/",h1:"Tabletop GM Kit & Gear Guide",crumbs:[{href:"/",label:"Home"},{label:"Gear"}],body:`<p class="lede">A practical equipment checklist for the table that names built: readable dice, notebooks that survive multi-year campaigns, and low-friction prep tools that keep sessions moving.</p><section class="prose"><h2>Five essentials that actually fix session friction</h2><p>Most tabletop accessories look great on a shelf and stay in the bag during play. Start instead with the five physical failures that genuinely slow down a live session: dice nobody can read across dim lighting, a spiral notebook that snags or refuses to lie flat behind the screen, loose NPC notes with no home, forgotten turn order, and miniatures rattling loose in transit. Solving those five problems covers ninety percent of real table needs — and pairs directly with the free <a href="/downloads/">printable trackers</a>, <a href="/tools/">DM tools</a> and <a href="/book/">10,000 Fantasy Names book</a>.</p><h2>1. High-contrast polyhedral dice</h2><p>Skip translucent glitter resin with low-contrast ink for your primary GM set. Look for solid opaque dice with crisp white, gold or black inked numerals you can read at arm's length in warm room lighting — especially on the d20 and d100 percentiles. Keeping two colour-coded sets (for example, dark slate for attack rolls and amber for damage) cuts combat math in half.</p><h2>2. Lay-flat dot-grid campaign notebooks</h2><p>A stitched A5 or B5 dot-grid notebook with 100–120 gsm paper lets you sketch quick dungeon rooms on the left page and log improvised NPC names, factions and tavern rumours on the right without ink bleeding through. Number the first two pages as a cast index so every name you star in your <a href="/bank/">Saved Name Bank</a> stays searchable months later.</p><h2>3. Customizable pocket GM screens</h2><p>Landscape four-panel screens with clear PVC sleeves beat static system-locked cardboard because you can slip in our printed <a href="/downloads/dndnamer-printable-session-name-bank.pdf">Session Name Bank PDF</a>, condition references, and your party's passive scores on one panel — and still see your players over the top edge of the screen.</p><h2>4. Dry-erase initiative tents and index cards</h2><p>Folded cardstock tents hung over the top of the GM screen show turn order to both sides of the table simultaneously. Blank 3×5 index cards work double duty as improvised magic item handouts, faction trackers and secret notes passed to individual players.</p><h2>5. Compact miniature and token storage</h2><p>A divided hardware organiser or magnetic tray keeps numbered creature tokens, status rings and pencils sorted so setup takes two minutes instead of fifteen. Flat numbered acrylic or wooden tokens often outperform fragile minis for large encounters because players can call targets cleanly by number.</p>${SITE.affiliateGear.length?`<h2>Featured picks</h2><ul class="cards">${SITE.affiliateGear.map(g=>`<li><a href="${g.url}" rel="nofollow sponsored noopener" target="_blank" onclick="dnnTrack('affiliate_click',{placement:'gear_page',product_slug:'${g.name}'})"><strong>${g.name}</strong><span>${g.blurb} · ${g.retailer}</span></a></li>`).join("")}</ul>`:""}<h2>Editorial independence</h2><p>Every recommendation on this guide is chosen for practical table durability first. If sponsored or affiliate links appear in future updates, they are clearly labelled beside the link and never influence our generators, guides or naming conventions.</p>${emailCapture}</section>`}));


// ---------------------------------------------------------------- premium waitlist
// Demand test only: no checkout, no charge, free generators stay free. Signup
// reuses the existing MailerLite double opt-in list; premium interest is
// measured by waitlist conversion before any paid build (pinnacle gate).
write("/premium", page({mailerLite:true,
  title: `DnD Namer Premium — Waitlist | ${SITE.name}`,
  desc: `Join the DnD Namer Premium waitlist: synced Name Bank collections, campaign workspaces, bulk generation, API keys and commercial licensing. Free generators stay free. No charge to join.`,
  canonical: "/premium/", h1: "DnD Namer Premium",
  crumbs: [{href:"/",label:"Home"},{label:"Premium"}],
  schema: {"@context":"https://schema.org","@type":"WebPage",name:"DnD Namer Premium waitlist",url:`https://${SITE.domain}/premium/`,description:"Waitlist for planned DnD Namer Premium features. Joining is free and charges nothing.",isPartOf:{"@id":`https://${SITE.domain}/#website`}},
  body: `<p class="lede"><strong>The generators stay free.</strong> Premium is the planned layer for game masters and writers who name whole campaigns: your <a href="/bank/">Saved Name Bank</a> synced across devices, shared campaign workspaces, bulk tools and a commercial licence. Join the waitlist to vote for it — joining is free and charges nothing.</p>
<section class="prose"><h2>What Premium would add</h2>
<ul>
<li><strong>Synced Name Bank.</strong> Collections, notes, tags and used marks backed up and available on phone, laptop and the table tablet, instead of living in one browser.</li>
<li><strong>Campaign workspaces.</strong> One bank per campaign, shared with a co-game-master or writing partner, with the session draw your table already uses.</li>
<li><strong>Bulk generation.</strong> Hundreds of names at once with filters for length, first letter, ending and tone, exported straight to CSV, Markdown or your notes app.</li>
<li><strong>API keys and higher limits.</strong> The <a href="/api/">free API</a> stays free with attribution; Premium adds keys, higher rate limits and commercial terms for products.</li>
<li><strong>Commercial licence.</strong> Clear terms for published games, books and streams, beyond the free personal and commercial name use already granted.</li>
<li><strong>Early generators.</strong> New traditions and place generators first, with a vote on what gets built next.</li>
</ul>
<h2>What stays free</h2>
<p>Every generator on this site, the <a href="/bank/">Saved Name Bank</a> in your browser, the <a href="/tools/">DM tools</a>, the <a href="/downloads/">free printables</a>, the <a href="/embed/">embed widget</a> and the <a href="/api/">static API</a> stay free, with no signup and no generation limits. Premium would charge for sync, sharing, bulk work and licensing — never for names themselves. Names you generate remain free to use in your games, stories and projects.</p>
<h2>Planned pricing and early access</h2>
<p>DnD Namer Premium is an upcoming optional workspace tier shaped directly by campaign GMs and writers on our early-access list. The planned founding rate is in the range of five to nine US dollars a month with an annual discount, and joining the waitlist commits you to nothing. Early-access members hear first when workspace sync opens, receive founding pricing, and help prioritize which bulk and campaign features launch in the first release — while every core web generator remains free forever.</p>
<h2>Who it is for</h2>
<p>Game masters running long campaigns who name dozens of NPCs, villages, dungeons and factions a month. Writers building consistent cultures across a novel series. Streamers and publishers who need licensing clarity. If you name one character a year, the free site already has everything you need, and we would rather you kept your money and told a friend instead.</p>
${premiumCapture}
<h2>Questions</h2>
<p><strong>Does joining cost anything.</strong> No. The waitlist is an email signup with double opt-in, and you can unsubscribe in one click from any message.</p>
<p><strong>Will free generators get worse.</strong> No. Premium is planned as sync, sharing, bulk and licensing on top of the free tools, not as a lock on names that are free today.</p>
<p><strong>When does it launch.</strong> Only if waitlist demand clears our gate. Members hear first either way, including if the answer is not yet.</p>
</section>
<section class="related"><h2>Use the free tools now</h2><ul class="links">
<li><a href="/bank/">Saved Name Bank</a></li>
<li><a href="/place-name-generator/">Place name generators</a></li>
<li><a href="/tools/">DM tools</a></li>
<li><a href="/book/">10,000 Fantasy Names book</a></li>
<li><a href="/downloads/">Free printable packs</a></li>
</ul></section>`
}));

// ---------------------------------------------------------------- Saved Name Bank v1
write("/bank", page({
  title: `Saved Name Bank — Collections, Notes, Export and Share | ${SITE.name}`,
  desc: `Your private DnD Namer bank: organise starred fantasy names into campaign collections, add notes and tags, draw unused NPC names in session, then export or share. No signup.`,
  canonical: "/bank/", h1: "Saved Name Bank",
  crumbs: [{href:"/",label:"Home"},{label:"Name Bank"}],
  schema: {"@context":"https://schema.org","@type":"WebApplication",name:"DnD Namer Saved Name Bank",
    url:`https://${SITE.domain}/bank/`,image:`https://${SITE.domain}/og/default.jpg`,
    applicationCategory:"GameApplication",operatingSystem:"Any",
    browserRequirements:"Requires JavaScript and browser local storage; no account",
    offers:{"@type":"Offer",price:"0",priceCurrency:"USD"},isPartOf:{"@id":`https://${SITE.domain}/#website`}},
  body: `<p class="lede">Every name you star, organised for the campaign it belongs to. Collections, notes, tags and a session draw — stored only in this browser, with export and share links when you need them elsewhere.</p>
<section id="bank-app" class="bank-app" aria-label="Saved Name Bank">
  <div id="bank-shared" class="bank-shared" hidden></div>
  <div id="bank-stats" class="bank-stats" aria-label="Bank summary"></div>
  <p id="bank-status" class="bank-status" role="status" aria-live="polite"></p>

  <section class="bank-card" aria-labelledby="bank-session-title">
    <h2 id="bank-session-title">Session mode</h2>
    <p>Draw an unused name the moment the party asks for someone you never planned. Mark it used and draw the next without breaking the scene.</p>
    <div id="bank-draw-result" class="bank-draw-result"></div>
    <div class="bank-controls">
      <label>Draw from<select id="bank-session-collection"></select></label>
      <button type="button" class="bank-btn primary" data-bank-action="draw">Draw unused name</button>
      <button type="button" class="bank-btn" data-bank-action="copy-draw">Copy draw</button>
      <button type="button" class="bank-btn" data-bank-action="draw-used-next">Mark used and draw next</button>
      <button type="button" class="bank-btn" data-bank-action="reset-used">Reset used</button>
    </div>
  </section>

  <section class="bank-card" aria-labelledby="bank-add-title">
    <h2 id="bank-add-title">Add a name</h2>
    <form id="bank-add-form" class="bank-form">
      <label>Name<input name="name" required maxlength="160" placeholder="Aelar Moonwhisper" autocomplete="off"></label>
      <label>Collection<select name="collectionId" id="bank-add-collection"></select></label>
      <label>Tags<input name="tags" placeholder="ally, innkeeper, session-4" autocomplete="off"></label>
      <label class="bank-form-wide">Note<textarea name="note" rows="2" placeholder="Who they are, where the party met them, what they want"></textarea></label>
      <button type="submit" class="bank-btn primary">Save to bank</button>
    </form>
  </section>

  <section class="bank-card" aria-labelledby="bank-collections-title">
    <h2 id="bank-collections-title">Collections</h2>
    <p>Keep one collection per campaign, or split by job: NPCs, Places and Villains are ready to use. Choose where new stars land, then star names in any generator without sorting them later.</p>
    <ul id="bank-collections" class="bank-collections"></ul>
    <form id="bank-collection-form" class="bank-inline-form">
      <label>New collection<input name="name" required maxlength="60" placeholder="Waterdeep campaign" autocomplete="off"></label>
      <button type="submit" class="bank-btn">Create collection</button>
    </form>
  </section>

  <section class="bank-card" aria-labelledby="bank-names-title">
    <h2 id="bank-names-title">Your names</h2>
    <div class="bank-controls bank-filters">
      <label>Search<input id="bank-search" type="search" placeholder="Name, note, tag, source" autocomplete="off"></label>
      <label>Collection<select id="bank-filter-collection"></select></label>
      <label>Status<select id="bank-filter-status"><option value="all">All</option><option value="unused">Unused</option><option value="used">Used</option></select></label>
      <label>Sort<select id="bank-sort"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name A to Z</option><option value="collection">Collection</option></select></label>
    </div>
    <ul id="bank-list" class="bank-list"></ul>
  </section>

  <section class="bank-card" aria-labelledby="bank-export-title">
    <h2 id="bank-export-title">Export, share and import</h2>
    <p>Exports and share links use the current view, so filter to one collection first when you only want that campaign. JSON is the full backup and re-imports cleanly. CSV suits spreadsheets. Markdown drops into campaign notes. Print makes a screen-ready sheet.</p>
    <div class="bank-actions">
      <button type="button" class="bank-btn primary" data-bank-action="share-view">Share current view</button>
      <button type="button" class="bank-btn" data-bank-action="copy-view">Copy names</button>
      <button type="button" class="bank-btn" data-bank-action="export-json">Download JSON</button>
      <button type="button" class="bank-btn" data-bank-action="export-csv">Download CSV</button>
      <button type="button" class="bank-btn" data-bank-action="export-markdown">Download Markdown</button>
      <button type="button" class="bank-btn" data-bank-action="print-view">Print sheet</button>
    </div>
    <p class="bank-note">A share link carries the selected names, collections, notes and tags inside the link itself. Anyone with the link can read them. It is built for sending to your table, not for secrets.</p>
    <div class="bank-controls">
      <label>Import JSON, CSV, Markdown or text<input id="bank-import-file" type="file" accept=".json,.csv,.md,.txt,application/json,text/csv,text/markdown,text/plain"></label>
      <button type="button" class="bank-btn" data-bank-action="import-tools">Import saved DM tool cards</button>
      <button type="button" class="bank-btn danger" data-bank-action="clear-bank">Clear bank</button>
    </div>
  </section>
  <div id="bank-print-area" aria-hidden="true"></div>
</section>
${bookBanner("bank_page")}
<section class="prose"><h2>How the bank fits a real campaign</h2>
<p>Generate in bulk before the session, star generously, then sort once. A practical setup is one collection for the campaign, with tags for the jobs names will do at the table: innkeeper, guard, merchant, rival, villain, place. Notes should capture the one detail that makes the name playable — a want, a secret, a mannerism, or the scene where the party first heard it. When a name is spent in play, mark it used rather than deleting it. The used list becomes a cast index, and the unused pool stays clean for improvisation.</p>
<h2>Private by design, portable by export</h2>
<p>There is no account and no server copy. Your bank lives in this browser's local storage, which makes it fast and private, and also means clearing browser data clears the bank. Export JSON after a big prep session and keep the file with your campaign notes. That single habit turns a browser tool into a durable asset you can move between devices, restore after a browser change, or hand to a co-game-master. CSV and Markdown exports serve the same names to spreadsheets and note apps without locking them into DnD Namer.</p>
<h2>Sharing with your table</h2>
<p>Share links are made for co-game-masters, writing partners and players building a shared cast. Filter to the campaign collection, create the link, and send it through whatever channel your table already uses. The recipient previews the names and adds copies to their own browser bank; your originals never change. Because notes travel with the names, keep private plot secrets out of shared collections or export a filtered view with only the material meant for other eyes.</p>
<h2>Start filling it</h2>
<p>Star names from the <a href="/elf-name-generator/">elf</a>, <a href="/tiefling-name-generator/">tiefling</a>, <a href="/dwarf-name-generator/">dwarf</a> and <a href="/tavern-name-generator/">tavern</a> generators, generate full NPC and town cards in the <a href="/tools/">DM tools</a>, or download the free <a href="/downloads/">printable name packs</a> and import the keepers. The <a href="/guides/npc-names-on-the-fly/">NPC names on the fly guide</a> shows the prep rhythm that keeps a bank useful instead of becoming a pile.</p></section>
${emailCapture}`
}));


// ---------------------------------------------------------------- methodology (E-E-A-T)
write("/methodology", page({
  title: `How DnD Namer Works — Naming Methodology | ${SITE.name}`,
  desc: `How DnD Namer generators are built: documented phonetics, morpheme banks, pronounceability filters, original combinations and human curation. No signup.`,
  canonical: "/methodology/", h1: "How DnD Namer Works",
  crumbs: [{href:"/",label:"Home"},{label:"Methodology"}],
  schema: {"@type":"Article",headline:"How DnD Namer Works",author:{"@type":"Organization",name:SITE.name},dateModified:new Date().toISOString().slice(0,10)},
  body: `<p class="lede">DnD Namer is a free fantasy and RPG name generator with documented naming conventions, meanings, and a save bank — no signup. This page explains how the names are made, so you can judge them rather than trust them.</p>
<section class="prose"><h2>Method</h2><p>Each generator starts from the naming tradition itself: Tolkien's constructed languages for elves, the Old Norse Dvergatal for dwarves, virtue-name practice for tieflings, hedgerow storybook register for harengon, celestial elven roots for astral elves. We document the openings, syllable structures and endings that make a name sound like it belongs to that people, then build morpheme banks from those rules. Generated candidates pass pronounceability filters that reject consonant pileups, vowel floods and repeated fragments, because a name nobody can say aloud fails at the table no matter how it looks on screen.</p>
<h2>Curation and originality</h2><p>Example names and meanings on priority pages are curated and checked for duplicates. Generated combinations are original; canonical examples from published fiction are labelled as examples of the tradition, not claimed as ours. We do not scrape competitor lists, fake reviews or ratings, or publish a page for every wording variation of a query. Thin variation pages are kept out of search indexes until they carry unique value.</p>
<h2>Who makes this</h2><p>DnD Namer is an independent project by Jude Akpan, built for players, game masters and writers. Unofficial fan work; not affiliated with Wizards of the Coast. Corrections and tradition notes are welcome via the <a href="/contact/">contact page</a> — if a name does not fit its tradition, that feedback tunes the rules. See the <a href="/changelog/">changelog</a> for what shipped and when, the <a href="/guides/">guides</a> for the craft, and the <a href="/book/">book</a> for the print library.</p>
<p>Last reviewed <time datetime="${new Date().toISOString().slice(0,10)}">${new Date().toISOString().slice(0,10)}</time>.</p></section>`
}));
fs.writeFileSync(path.join(OUT,"404.html"), page({
  title: `Page Not Found | ${SITE.name}`, desc: `That page wandered off the map. Find fantasy name generators, DM tools, guides and free downloads on DnD Namer.`,
  canonical: "/404.html", h1: "This name has not been forged yet", noindex: true, ads: false,
  body: `<p class="lede">The page you asked for does not exist — but the forges are lit.</p><ul class="cards"><li><a href="/dnd-name-generator/"><strong>D&D Name Generator</strong><span>Every race, one hub</span></a></li><li><a href="/elf-name-generator/"><strong>Elf Name Generator</strong><span>Meanings and conventions</span></a></li><li><a href="/tiefling-name-generator/"><strong>Tiefling Name Generator</strong><span>Virtue and infernal names</span></a></li><li><a href="/tools/"><strong>DM Tools</strong><span>NPC, tavern, loot, quest, town</span></a></li><li><a href="/guides/"><strong>Naming Guides</strong><span>Conventions and craft</span></a></li><li><a href="/downloads/"><strong>Free Downloads</strong><span>Printable name packs</span></a></li></ul>`
}));

// ---------------------------------------------------------------- embed widget + API docs (v2)
// Embed v2 loader is public/embed.js; the widget is a standalone document
// (lib/embed-widget.html: noindex, no ads, no site chrome) that fetches the
// requested culture pool from the static API, so a dwarf embed shows dwarf
// names. V1 always rendered elf names regardless of data-race.
write("/embed", page({
  title: `Embed a Free Fantasy Name Generator | ${SITE.name}`,
  desc: `Add a free DnD Namer fantasy name generator to your blog, campaign site or forum with one script tag. Culture, gender, count, theme and picker options. Attribution link included.`,
  canonical: "/embed/", ogImage: ogFor("embed.jpg"), h1: "Embed a Name Generator",
  crumbs: [{href:"/",label:"Home"},{label:"Embed"}],
  schema: {"@type":"WebApplication",name:"DnD Namer Embed Widget",url:`https://${SITE.domain}/embed/`,applicationCategory:"GameApplication",operatingSystem:"Any",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}},
  body: `<p class="lede">Put a free fantasy name generator on your campaign blog, worldbuilding site or forum. One script tag, no signup, names from the documented phonetics of each tradition, with an attribution link back to the full generator. Developers who want the raw pools instead can use the free <a href="/api/">DnD Namer API</a>.</p>
<section class="prose"><h2>Copy this snippet</h2><pre><code>&lt;script src="https://${SITE.domain}/embed.js"
        data-culture="elf" data-gender="female" data-count="12" async&gt;&lt;/script&gt;
&lt;noscript&gt;&lt;a href="https://${SITE.domain}/elf-name-generator/"&gt;Elf Name Generator by DnD Namer&lt;/a&gt;&lt;/noscript&gt;</code></pre>
<p>Older snippets using <code>data-race</code> keep working unchanged, and now show the culture they asked for. The widget lazy-loads near the viewport, reserves its height so your page does not shift, auto-resizes, sets no cookies and shows no ads. Readers can re-roll, tap a name to copy it, and star names to keep them in their browser. Multiple embeds on one page each keep their own culture and settings.</p>
<h2>Options</h2>
<table><thead><tr><th>Attribute</th><th>Values</th><th>Default</th></tr></thead><tbody>
<tr><td><code>data-culture</code></td><td>Any generator slug: elf, dwarf, orc, tiefling, dragonborn, tabaxi, tavern, guild, city and more. <code>data-race</code> still works.</td><td><code>elf</code></td></tr>
<tr><td><code>data-gender</code></td><td><code>male</code>, <code>female</code>, <code>neutral</code></td><td><code>neutral</code></td></tr>
<tr><td><code>data-count</code></td><td>4 to 24 names</td><td><code>12</code></td></tr>
<tr><td><code>data-theme</code></td><td><code>auto</code>, <code>light</code>, <code>dark</code></td><td><code>auto</code></td></tr>
<tr><td><code>data-accent</code></td><td>Hex colour such as <code>#7c3aed</code></td><td>DnD Namer amber</td></tr>
<tr><td><code>data-picker</code></td><td><code>true</code> adds a culture picker</td><td><code>false</code></td></tr>
</tbody></table>
<h2>Why embed it</h2><p>Readers name a character without leaving your article, and every name follows the documented phonetics of its tradition rather than random syllables. Game masters can drop the tavern or guild generators into session notes; writers can give readers the same naming rules used in the story. Pair it with the free <a href="/downloads/">printable packs</a>, the <a href="/tools/">DM tools</a>, the <a href="/api/">name API</a>, or the <a href="/book/">10,000 Fantasy Names book</a> for the full library.</p>
<h2>Choosing a generator to embed</h2><p>Match the widget to the article it sits in: elf or dwarf for character creation, tavern and guild for game-master prep, dragon for villain and hoard features, vampire and warlock for dark-fantasy pieces. One widget per article keeps the page fast and the reader focused; link the other traditions in text instead of stacking iframes. Because the full tool opens on DnD Namer, readers get meanings, conventions and the save bank in one tap, and your page keeps its own layout, fonts and advertising exactly as designed.</p>
<h2>Fair use</h2><p>Keep the attribution link visible and unmodified. Do not wrap the widget in ads, scrape its output at scale, or present the names as your own generator. Names you generate remain free to use in home campaigns, streamed games, self-published fiction and commercial work. Unofficial fan tool; not affiliated with Wizards of the Coast. Full terms live at <a href="/terms/">/terms/</a>.</p></section>`
}));
write("/embed/widget", fs.readFileSync("lib/embed-widget.html", "utf8"), { indexable: false });

// ---------------------------------------------------------------- API docs
write("/api", page({
  title: `DnD Namer API — Free Fantasy Name JSON | ${SITE.name}`,
  desc: `Free static JSON name pools for every DnD Namer culture, plus an embeddable generator widget. No key, no signup, attribution link required.`,
  canonical: "/api/", ogImage: ogFor("api.jpg"), h1: "DnD Namer API and Embed",
  crumbs: [{href:"/",label:"Home"},{label:"API"}],
  schema: {"@type":"TechArticle",headline:"DnD Namer API and Embed",author:{"@type":"Organization",name:SITE.name},dateModified:CHANGELOG[0].date},
  body: `<p class="lede">Free fantasy and RPG name pools as static JSON, plus an embeddable generator widget for blogs, campaign sites, forums and tools. Names follow the documented phonetics of each naming tradition, from elf and tiefling to tavern and guild. API v1 is static JSON with no key and no signup; a visible attribution link is required.</p>
<section class="prose"><h2>Try it</h2>
<div class="try">
  <label>Culture <select id="try-culture"></select></label>
  <label>Gender <select id="try-gender">
    <option value="neutral">Neutral</option><option value="female">Female</option>
    <option value="male">Male</option></select></label>
  <button id="try-go" type="button">Fetch 5 names</button>
  <p id="try-out" role="status" aria-live="polite">Pick a culture and fetch a sample.</p>
</div>
<h2>Endpoints</h2>
<table><thead><tr><th>Endpoint</th><th>Returns</th></tr></thead><tbody>
<tr><td><code>GET /api/v1/index.json</code></td><td>Discovery document: endpoints, fair-use guidance, attribution, licence.</td></tr>
<tr><td><code>GET /api/v1/cultures.json</code></td><td>Every culture with slug, label, kind, gendered flag, genres, pool sizes and URLs.</td></tr>
<tr><td><code>GET /api/v1/names/{culture}.json</code></td><td>Pre-generated name pools. Character cultures ship male, female and neutral pools targeting 500 names each. Places ship a neutral pool. Small traditions report their real count rather than padding with duplicates.</td></tr>
<tr><td><code>GET /api/v1/meanings/{culture}.json</code></td><td>50 curated example names with meaning glosses, for cultures whose <code>meanings_url</code> is set in the catalogue.</td></tr>
<tr><td><code>GET /api/v1/openapi.json</code></td><td>OpenAPI 3.1 description of the endpoints above.</td></tr>
</tbody></table>
<p>There are no query parameters in v1. Fetch a culture file once, cache it, and sample names locally. Unknown slugs return the host 404 page, so check the response status before parsing JSON.</p>
<h2>Quick start</h2>
<pre><code>curl https://${SITE.domain}/api/v1/names/elf.json</code></pre>
<pre><code>const res = await fetch("https://${SITE.domain}/api/v1/names/elf.json");
if (!res.ok) throw new Error("culture not found");
const data = await res.json();
const pool = data.pools.female;
const name = pool[Math.floor(Math.random() * pool.length)];</code></pre>
<pre><code>import random, requests
data = requests.get("https://${SITE.domain}/api/v1/names/tiefling.json", timeout=10).json()
print(random.choice(data["pools"]["neutral"]))</code></pre>
<h2>Embed the generator</h2>
<p>One script tag drops a working generator into an article or campaign page. Readers re-roll, copy and star names without leaving your site, and the credit line links back to the full generator. Full options live on the <a href="/embed/">embed page</a>.</p>
<pre><code>&lt;script src="https://${SITE.domain}/embed.js"
        data-culture="elf" data-gender="female" data-count="12" async&gt;&lt;/script&gt;
&lt;noscript&gt;&lt;a href="https://${SITE.domain}/elf-name-generator/"&gt;Elf Name Generator by DnD Namer&lt;/a&gt;&lt;/noscript&gt;</code></pre>
<table><thead><tr><th>Attribute</th><th>Values</th><th>Default</th></tr></thead><tbody>
<tr><td><code>data-culture</code></td><td>Any catalogue slug. <code>data-race</code> still works.</td><td><code>elf</code></td></tr>
<tr><td><code>data-gender</code></td><td><code>male</code>, <code>female</code>, <code>neutral</code></td><td><code>neutral</code></td></tr>
<tr><td><code>data-count</code></td><td>4 to 24 names</td><td><code>12</code></td></tr>
<tr><td><code>data-theme</code></td><td><code>auto</code>, <code>light</code>, <code>dark</code></td><td><code>auto</code></td></tr>
<tr><td><code>data-accent</code></td><td>Hex colour such as <code>#7c3aed</code></td><td>DnD Namer amber</td></tr>
<tr><td><code>data-picker</code></td><td><code>true</code> adds a culture picker</td><td><code>false</code></td></tr>
</tbody></table>
<p>The widget lazy-loads near the viewport, reserves its height so your page does not shift, auto-resizes, sets no cookies and shows no ads. Multiple embeds on one page each keep their own culture and settings.</p>
<h2>Attribution and licence</h2>
<p>Visible credit with a link is required when you use the hosted API or embed: <strong>Names by <a href="/">DnD Namer</a></strong>, linking to the matching generator where practical. Names you generate remain free to use in home campaigns, streamed games, self-published fiction and commercial work. Do not republish the pools wholesale as a competing generator, wrap the widget in ads, or present the names as your own generator. Unofficial fan tool, not affiliated with Wizards of the Coast. Full terms live at <a href="/terms/">/terms/</a>.</p>
<h2>Fair use and versioning</h2>
<p>Cache responses and sample locally. Suggested ceiling: 1,000 requests per day per IP, and no polling, since pools refresh with site releases rather than per request. The <code>/api/v1/</code> shape is stable: fields may be added, never removed or renamed inside v1, and pool contents may refresh with a release date stamped in every payload. Breaking changes ship as a new version path with notice on this page. Corrections and integration questions: <a href="mailto:hello@dndnamer.com">hello@dndnamer.com</a>.</p>
</section>
<script>
(function () {
  var select = document.getElementById("try-culture");
  var out = document.getElementById("try-out");
  fetch("v1/cultures.json")
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      data.cultures.forEach(function (c) {
        var o = document.createElement("option");
        o.value = c.slug; o.textContent = c.label;
        select.appendChild(o);
      });
    })
    .catch(function () { out.textContent = "Culture list could not load."; });
  document.getElementById("try-go").addEventListener("click", function () {
    var gender = document.getElementById("try-gender").value;
    fetch("v1/names/" + select.value + ".json")
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        var pool = data.pools[gender] || data.pools.neutral;
        var picks = [];
        while (picks.length < Math.min(5, pool.length)) {
          var n = pool[Math.floor(Math.random() * pool.length)];
          if (picks.indexOf(n) < 0) picks.push(n);
        }
        out.textContent = picks.join(" \\u00b7 ");
      })
      .catch(function () { out.textContent = "Names could not load for that culture."; });
  });
})();
</script>`
}));


// Foundry module landing (manifest + zip generated below into dist/foundry/)
const foundryCharCount = Object.values(RACES).filter(r => !r.sep).length;
const foundryPlaceCount = Object.values(RACES).filter(r => !!r.sep).length;
const foundryTotalCount = foundryCharCount + foundryPlaceCount;
write("/foundry", page({
  title:`DnD Namer for Foundry VTT | ${SITE.name}`,
  desc:`Free Foundry VTT module: generate fantasy names for ${foundryCharCount} character traditions and ${foundryPlaceCount} place generators inside your world. 100% offline, no signup.`,
  canonical:"/foundry/", ogImage: ogFor("foundry.jpg"), h1:"DnD Namer for Foundry VTT",
  crumbs:[{href:"/",label:"Home"},{label:"Foundry module"}],
  schema:{"@type":"WebApplication",name:"DnD Namer Foundry Module",url:`https://${SITE.domain}/foundry/`,applicationCategory:"GameApplication",operatingSystem:"Foundry VTT",softwareVersion:"0.3.0",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}},
  body:`<p class="lede">Generate names inside Foundry VTT from each tradition's documented phonetics: <strong>${foundryCharCount} character traditions and ${foundryPlaceCount} place generators (${foundryTotalCount} total)</strong>. Save names to a world campaign bank (GMs) or personal bank (players), or drop them straight into Actors, Journals and chat. Built on native ApplicationV2 for Foundry V12–V14, free, no signup, and 100% offline with zero network calls.</p>
<section class="prose"><h2>Install by manifest URL</h2><p>In Foundry VTT (v12, v13, or v14), open <strong>Add-on Modules</strong>, choose <strong>Install Module</strong>, and paste this manifest URL:</p><pre><code>https://${SITE.domain}/foundry/module.json</code></pre><p>Prefer a manual install? Download <a href="/foundry/dndnamer.zip">dndnamer.zip</a> (v0.3.0), unzip it into your Foundry <code>Data/modules</code> folder so the folder is named <code>dndnamer</code>, then enable DnD Namer in your world module settings.</p></section>
<section class="prose"><h2>Using it at the table</h2><p>Open the generator from <strong>Settings &rarr; DnD Namer</strong>, pick any of the ${foundryCharCount} character traditions or ${foundryPlaceCount} place and item generators (taverns, guilds, cities, ships, kingdoms, villages, dungeons, castles, forests, mountains, islands, temples, rivers, magic items, fantasy worlds and shops), choose gender and count, and generate. Each name can be copied, saved to the world campaign bank, turned into an Actor, added to a Journal, or posted to chat for the whole table. Macros can call <code>game.dndnamer.generate("tiefling", "female", 5)</code>, <code>game.dndnamer.open()</code> and <code>game.dndnamer.bank</code>, so a hotbar button can name the next innkeeper mid-scene without breaking flow.</p><p>The module is system-agnostic (D&amp;D 5e, Pathfinder 2e, and any other system), MIT-licensed, stores only names you explicitly save in your world settings, and collects no data. Names follow the same phonetic rules as the generators on this site, so a tiefling generated in Foundry sounds like a tiefling from the <a href="/tiefling-name-generator/">tiefling generator</a>, and the full meanings, conventions and guides stay one click away.</p></section>
<section class="prose"><h2>More tools for game masters</h2><p>Pair the module with the <a href="/discord/">DnD Namer Discord Bot</a> for online servers, the <a href="/bank/">Saved Name Bank</a> for session prep, the <a href="/tools/">DM tools</a> for NPCs, taverns, loot and quest hooks, the <a href="/api/">name API and embed widget</a> for your campaign site, and the <a href="/book/">10,000 Fantasy Names book</a> for an offline library at the table. Unofficial fan tool, not affiliated with any game publisher. Source and issues: <a href="https://github.com/judemfon26/dndnamer/tree/main/foundry/dndnamer" rel="noopener">GitHub</a> · Corrections: <a href="mailto:hello@dndnamer.com">hello@dndnamer.com</a>.</p></section>`
}));

// Discord bot landing page — uses full site chrome, GA4, AdSense, Terms & Privacy links
write("/discord", page({
  title: `DnD Namer Discord Bot — Free RPG Name Bot`,
  desc: `Add the free DnD Namer Discord bot to your server. Roll authentic fantasy names across ${foundryTotalCount} traditions, instant NPCs, taverns, and a shared server name bank.`,
  canonical: "/discord/", ogImage: ogFor("discord.jpg"), h1: "DnD Namer Discord Bot",
  crumbs: [{href:"/",label:"Home"},{label:"Discord bot"}],
  schema: {"@type":"WebApplication",name:"DnD Namer Discord Bot",url:`https://${SITE.domain}/discord/`,applicationCategory:"GameApplication",operatingSystem:"Discord",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}},
  body: `<p class="lede">Bring all <strong>${foundryTotalCount} DnD Namer naming traditions</strong> (${foundryCharCount} character cultures and ${foundryPlaceCount} place and item generators) straight into your Discord campaign server. Roll names, improvise NPCs with story hooks, and save keepers to your server's shared campaign bank with slash commands — free, no signup, and zero message reading.</p>
<div class="discord-cta card">
  <a class="reroll" href="https://discord.com/oauth2/authorize?client_id=1587605022500458519&amp;permissions=2147503104&amp;integration_type=0&amp;scope=bot+applications.commands" rel="noopener">Add DnD Namer to Discord</a>
  <p class="hint">Slash commands only · No admin permission required · Works in servers &amp; threads</p>
</div>
<section class="prose"><h2>Slash commands</h2>
<table><thead><tr><th>Command</th><th>What it does</th></tr></thead><tbody>
<tr><td><code>/name</code></td><td>Roll 1–20 names for any of the ${foundryTotalCount} traditions with live autocomplete and optional gender filter.</td></tr>
<tr><td><code>/npc</code></td><td>Generate an instant table-ready NPC with a phonetically accurate name, race, role, and story hook.</td></tr>
<tr><td><code>/tavern</code>, <code>/guild</code>, <code>/city</code>, <code>/ship</code>, <code>/kingdom</code></td><td>Roll compound place names built from historical signage, trade charter, and toponym grammar.</td></tr>
<tr><td><code>/bank save | list | remove | export</code></td><td>Save favourite names with optional campaign notes to your server's shared name bank, or export as Markdown.</td></tr>
<tr><td><code>/cultures</code></td><td>View every supported character culture and place tradition.</td></tr>
<tr><td><code>/about</code></td><td>Quick command help and links to the full generators, privacy policy, and terms.</td></tr>
</tbody></table>
<h2>Built for live online tabletop sessions</h2>
<p>Every command runs the same deterministic phonetic engine that powers DnD Namer's ${foundryTotalCount} web generators. Elf names keep their flowing liquid vowels, dwarf names stay blunt and forge-ready, tiefling names balance infernal cadence against virtue names, and places like taverns, guilds, cities, dungeons and fantasy shops read like real locations on a campaign map. Each reply links straight to the full tradition page when you want meanings, pronunciation notes, or deeper inspiration.</p>
<p>Use <code>/npc</code> when your party walks into an unplanned shop and asks the clerk's name, <code>/tavern</code> when they need an inn sign in five seconds, and <code>/bank save</code> so nobody forgets who the suspicious dockmaster was three sessions later.</p>
<h2>Privacy, permissions and terms</h2>
<p>DnD Namer operates strictly via Discord's signed slash-command Interactions API. It requests no Administrator permissions, has no Message Content intent, and <strong>never reads channel messages</strong>. The only data stored is what your table explicitly saves using <code>/bank save</code> (which you can remove any time with <code>/bank remove</code>). Full details live in our <a href="/privacy/">Privacy Policy</a> and <a href="/terms/">Terms of Service</a>. Support and bug reports: <a href="mailto:hello@dndnamer.com">hello@dndnamer.com</a>.</p>
<h2>More tabletop integrations</h2>
<p>Running Foundry VTT? Install our offline <a href="/foundry/">Foundry VTT module</a>. Building a campaign wiki or custom bot? Use our <a href="/embed/">embeddable widget</a> or <a href="/api/">free static JSON API</a>, or keep the <a href="/book/">10,000 Fantasy Names book</a> beside your GM screen. Unofficial fan tool, not affiliated with Wizards of the Coast or Discord.</p></section>`
}));


// Data report v1: citable phonetics analysis, computed at build time from the
// same deterministic engine the generators ship, so the page can never drift
// from the downloadable datasets.
const DR = computeDataReport();
const drRows = DR.rows;
const drChar = drRows.filter(r => !r.compound);
const drPlaces = drRows.filter(r => r.compound);
const drBy = k => drRows.find(r => r.key === k);
const drLink = r => `<a href="/${slug(r.key)}-name-generator/">${r.label}</a>`;
const drTop = (list, n) => [...list].slice(0, n);
const drVowelHi = drTop([...drRows].sort((a,b)=>b.vowelPct-a.vowelPct), 5);
const drVowelLo = drTop([...drRows].sort((a,b)=>a.vowelPct-b.vowelPct), 5);
const drLong = drTop([...drChar].sort((a,b)=>b.avgLen-a.avgLen), 5);
const drShort = drTop([...drChar].sort((a,b)=>a.avgLen-b.avgLen), 5);
const drLongPlace = drTop([...drPlaces].sort((a,b)=>b.avgLen-a.avgLen), 5);
const drEndings = drTop([...drRows].sort((a,b)=>b.topEndingPct-a.topEndingPct), 8);
const drNarrow = drTop([...drRows].sort((a,b)=>a.firstLetters-b.firstLetters), 5);
const drCharAvgLen = (drChar.reduce((s, r) => s + r.avgLen, 0) / drChar.length).toFixed(1);
const drParty = ["elf","dwarf","orc","tiefling","dragonborn","halfling"].map(drBy);
const drPairTable = (left, right, lHead, rHead, val) => `<table><thead><tr><th>${lHead}</th><th>${val}</th><th>${rHead}</th><th>${val}</th></tr></thead><tbody>${left.map((r,i)=>`<tr><td>${drLink(r)}</td><td>${r._v}</td><td>${drLink(right[i])}</td><td>${right[i]._v}</td></tr>`).join("")}</tbody></table>`;
drVowelHi.forEach(r=>r._v=r.vowelPct.toFixed(1)+"%"); drVowelLo.forEach(r=>r._v=r.vowelPct.toFixed(1)+"%");
const drVowelTable = drPairTable(drVowelHi, drVowelLo, "Most vowels", "Fewest vowels", "Vowel share");
drLong.forEach(r=>r._v=r.avgLen.toFixed(2)); drShort.forEach(r=>r._v=r.avgLen.toFixed(2));
const drLenTable = drPairTable(drLong, drShort, "Longest", "Shortest", "Avg letters");

// Build-time inline SVG charts (zero JS, dark-mode safe via CSS variables)
function drVowelSvg() {
  const hi = drTop([...drRows].sort((a,b)=>b.vowelPct-a.vowelPct), 7);
  const lo = drTop([...drRows].sort((a,b)=>a.vowelPct-b.vowelPct), 7).reverse();
  const items = [...hi.map(r=>({...r, grp:"hi"})), null, ...lo.map(r=>({...r, grp:"lo"}))];
  const W = 760, x0 = 148, x1 = 695, cw = x1 - x0, rowH = 26, topPad = 30;
  const H = topPad + items.length * rowH + 28;
  const mx = x0 + (cw * (DR.totals.avgVowelPct / 60));
  let body = `<line x1="${mx.toFixed(1)}" y1="18" x2="${mx.toFixed(1)}" y2="${H-22}" stroke="var(--acc-text)" stroke-dasharray="4 4" stroke-width="1.5" opacity=".75"/>`
    + `<text x="${(mx+5).toFixed(1)}" y="15" font-size="11" font-weight="700" fill="var(--acc-text)">Mean ${DR.totals.avgVowelPct.toFixed(1)}%</text>`;
  items.forEach((it, idx) => {
    const y = topPad + idx * rowH;
    if (!it) {
      body += `<line x1="12" y1="${y+11}" x2="${W-12}" y2="${y+11}" stroke="var(--border)" stroke-width="1"/>`;
      return;
    }
    const bw = Math.max(8, cw * (it.vowelPct / 60));
    const fill = it.grp === "hi" ? "var(--acc-deep)" : "var(--acc2)";
    body += `<text x="${x0-10}" y="${y+15}" text-anchor="end" font-size="12" font-weight="700" fill="var(--text)">${it.label}</text>`
      + `<rect x="${x0}" y="${y+3}" width="${bw.toFixed(1)}" height="16" rx="4" fill="${fill}" opacity=".9"/>`
      + `<text x="${(x0+bw+7).toFixed(1)}" y="${y+15}" font-size="12" font-weight="700" fill="var(--text-2)">${it.vowelPct.toFixed(1)}%</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Vowel share spectrum across the most and least vowel-heavy fantasy naming traditions">${body}</svg>`;
}

function drScatterSvg() {
  const W = 760, H = 330, padL = 56, padR = 26, padT = 24, padB = 42;
  const minX = 4.5, maxX = 10.0, minY = 1.6, maxY = 4.8;
  const sx = v => padL + ((v - minX) / (maxX - minX)) * (W - padL - padR);
  const sy = v => H - padB - ((v - minY) / (maxY - minY)) * (H - padT - padB);
  const callouts = new Set(["samurai","bugbear","tabaxi","rogue","elf","dwarf","orc","aarakocra","wood_elf","gnome"]);
  let grid = "";
  for (const gx of [5,6,7,8,9,10]) {
    const x = sx(gx).toFixed(1);
    grid += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${H-padB}" stroke="var(--border)" stroke-width="1"/>`
      + `<text x="${x}" y="${H-padB+18}" text-anchor="middle" font-size="11" fill="var(--text-3)">${gx}</text>`;
  }
  for (const gy of [2,2.5,3,3.5,4,4.5]) {
    const y = sy(gy).toFixed(1);
    grid += `<line x1="${padL}" y1="${y}" x2="${W-padR}" y2="${y}" stroke="var(--border)" stroke-width="1"/>`
      + `<text x="${padL-8}" y="${(+y+4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--text-3)">${gy.toFixed(1)}</text>`;
  }
  grid += `<text x="${(padL+W-padR)/2}" y="${H-6}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text-2)">Average letters per name (73 character traditions)</text>`
    + `<text x="16" y="${(padT+H-padB)/2}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text-2)" transform="rotate(-90 16 ${(padT+H-padB)/2})">Avg syllables</text>`;
  const dots = drChar.map(r => {
    const x = sx(r.avgLen), y = sy(r.avgSyllables);
    const hi = callouts.has(r.key);
    const fill = r.vowelPct >= 42 ? "var(--acc-deep)" : (r.vowelPct <= 35 ? "var(--acc2)" : "var(--text-3)");
    const dx = r.key === "gnome" ? -8 : (r.key === "tabaxi" ? -8 : 8);
    const anchor = (r.key === "gnome" || r.key === "tabaxi") ? "end" : "start";
    const dy = r.key === "dwarf" ? 13 : (r.key === "orc" ? -7 : 4);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${hi?5.2:3.6}" fill="${fill}" opacity="${hi?.95:.55}"><title>${r.label}: ${r.avgLen} letters, ${r.avgSyllables} syllables, ${r.vowelPct}% vowels</title></circle>`
      + (hi ? `<text x="${(x+dx).toFixed(1)}" y="${(y+dy).toFixed(1)}" text-anchor="${anchor}" font-size="11" font-weight="700" fill="var(--text)">${r.label}</text>` : "");
  }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Scatter plot comparing average name length to average syllables across 73 fantasy character naming traditions">${grid}${dots}</svg>`;
}

function drEndingsSvg() {
  const top8 = drEndings.slice(0, 8);
  const W = 760, x0 = 178, x1 = 695, cw = x1 - x0, rowH = 29, topPad = 14;
  const H = topPad + top8.length * rowH + 14;
  const bars = top8.map((r, i) => {
    const y = topPad + i * rowH;
    const bw = Math.max(10, cw * (r.topEndingPct / 70));
    return `<text x="${x0-10}" y="${y+16}" text-anchor="end" font-size="12" font-weight="700" fill="var(--text)">${r.label} (${r.topEnding})</text>`
      + `<rect x="${x0}" y="${y+4}" width="${bw.toFixed(1)}" height="17" rx="4" fill="#0D9488" opacity=".9"/>`
      + `<text x="${(x0+bw+8).toFixed(1)}" y="${y+16}" font-size="12" font-weight="700" fill="var(--text-2)">${r.topEndingPct.toFixed(1)}%</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Top 8 fantasy naming traditions with the most concentrated signature endings">${bars}</svg>`;
}

const drAara = drBy("aarakocra"), drBug = drBy("bugbear"), drElf = drBy("elf"), drOrc = drBy("orc");
const drAngel = drBy("angel"), drRoman = drBy("roman"), drChinese = drBy("chinese"), drAztec = drBy("aztec");
const drSam = drBy("samurai"), drYuan = drBy("yuan_ti") || drBy("yuan-ti"), drDwarf = drBy("dwarf");
write("/data-report", page({
  title: `The Sound of Fantasy Names — ${DR.totals.namesAnalysed.toLocaleString("en-US")} Names Measured | ${SITE.name}`,
  desc: `We measured ${DR.totals.namesAnalysed.toLocaleString("en-US")} generated fantasy names across ${DR.generators} traditions: average length, syllables, vowel share and signature endings. Elf names are ${drElf.vowelPct.toFixed(1)}% vowels, orc names ${drOrc.vowelPct.toFixed(1)}%. Full dataset free to download and cite.`,
  canonical: "/data-report/", ogImage: ogFor("data-report.jpg"), h1: "The Sound of Fantasy Names",
  crumbs: [{href:"/",label:"Home"},{label:"Data report"}],
  schema: {"@graph":[
    {"@type":"Article",headline:"The Sound of Fantasy Names — DnD Namer Data Report",description:`Phonetics analysis of ${DR.totals.namesAnalysed.toLocaleString("en-US")} generated fantasy names across ${DR.generators} naming traditions.`,datePublished:"2026-12-29",dateModified:CHANGELOG[0].date,author:{"@id":`https://${SITE.domain}/#organization`},publisher:{"@id":`https://${SITE.domain}/#organization`},mainEntityOfPage:`https://${SITE.domain}/data-report/`,image:`https://${SITE.domain}/og/data-report.jpg`},
    {"@type":"Dataset",name:"DnD Namer fantasy name phonetics dataset",description:`Per-tradition length, syllable, vowel-share, first-letter and ending statistics for ${DR.generators} fantasy naming traditions, from ${DR.totals.namesAnalysed.toLocaleString("en-US")} deterministically generated names.`,url:`https://${SITE.domain}/data-report/`,license:"https://creativecommons.org/licenses/by/4.0/",creator:{"@id":`https://${SITE.domain}/#organization`},distribution:[
      {"@type":"DataDownload",encodingFormat:"text/csv",contentUrl:`https://${SITE.domain}/data-report/stats.csv`},
      {"@type":"DataDownload",encodingFormat:"application/json",contentUrl:`https://${SITE.domain}/data-report/stats.json`}]}
  ]},
  body: `<p class="lede">We analysed the output of all ${DR.generators} DnD Namer generators — <strong>${DR.totals.namesAnalysed.toLocaleString("en-US")} generated names</strong>, up to ${DR.samplePerGenerator} per tradition, produced with the same deterministic engine and pronounceability filters the live site ships. The average fantasy name is <strong>${DR.totals.avgLen.toFixed(1)} letters and ${DR.totals.avgSyllables.toFixed(1)} syllables</strong>. Vowel share is the fingerprint: ${drLink(drAara)} names are ${drAara.vowelPct.toFixed(1)}% vowels, ${drLink(drBug)} names ${drBug.vowelPct.toFixed(1)}%, ${drLink(drElf)} names ${drElf.vowelPct.toFixed(1)}% and ${drLink(drOrc)} names ${drOrc.vowelPct.toFixed(1)}%.</p>
<div class="dr-kpi-row">
  <div><strong>${DR.totals.namesAnalysed.toLocaleString("en-US")}</strong><span>Names measured</span></div>
  <div><strong>${DR.generators}</strong><span>Traditions</span></div>
  <div><strong>${DR.totals.avgLen.toFixed(1)}</strong><span>Avg letters</span></div>
  <div><strong>${DR.totals.avgSyllables.toFixed(1)}</strong><span>Avg syllables</span></div>
  <div><strong>${DR.totals.avgVowelPct.toFixed(1)}%</strong><span>Mean vowel share</span></div>
</div>
<figure class="dr-fig">
  <figcaption><strong>Chart 1 — Vowel Share Spectrum:</strong> Top 7 lyrical vs. bottom 7 consonant-heavy traditions (dashed line = ${DR.totals.avgVowelPct.toFixed(1)}% mean).</figcaption>
  ${drVowelSvg()}
</figure>
<section class="prose"><h2>Headline findings</h2>
<p><strong>Names built to be shouted across a table converge on two to three syllables.</strong> Across the ${drChar.length} character traditions, excluding compound place names like taverns and guilds, the average name runs ${drCharAvgLen} letters. Almost every tradition lands in the same speakable band, whatever its source language.</p>
<p><strong>Vowel share explains the music.</strong> A tradition above 42% vowels reads lyrical or ceremonial; below 35% it reads hard, martial or monstrous. Most naming disappointment is a vowel-share mismatch, not a bad name: the player wanted an elf and picked a name with an orc's consonant load.</p>
<p><strong>Endings carry identity.</strong> ${drAngel.topEndingPct.toFixed(0)}% of ${drLink(drAngel)} names end in ${drAngel.topEnding}, the theophoric suffix behind Ariel and Gabriel. ${drLink(drChinese)} names end in ${drChinese.topEnding} ${drChinese.topEndingPct.toFixed(0)}% of the time, ${drLink(drRoman)} names in ${drRoman.topEnding} ${drRoman.topEndingPct.toFixed(0)}%, and ${drLink(drAztec)} names in the Nahuatl ${drAztec.topEnding} ${drAztec.topEndingPct.toFixed(0)}%. A tradition is often recognisable from its last two letters alone, which is why the ending matters more than the opening when you build a name by hand.</p>
<p><strong>Some traditions barely use the alphabet.</strong> ${drLink(drNarrow[0])} names open with only ${drNarrow[0].firstLetters} different first letters; ${drLink(drDwarf)} names with ${drDwarf.firstLetters}. Place generators use 21 to 25. Narrow openings are a feature: a people whose names all start with the same handful of sounds reads as one culture instantly, with no exposition required.</p>
<p><strong>Length follows lifestyle, and syllables are not length.</strong> The longest character names belong to ${drLink(drLong[0])} (${drLong[0].avgLen.toFixed(1)} letters, descriptive compounds), ${drLink(drLong[1])} (${drLong[1].avgLen.toFixed(1)}, sound-words) and ${drLink(drLong[2])} (${drLong[2].avgLen.toFixed(1)}, inventive compounds). The shortest belong to ${drLink(drShort[0])} (${drShort[0].avgLen.toFixed(1)}), ${drLink(drShort[1])} (${drShort[1].avgLen.toFixed(1)}) and ${drLink(drShort[2])} (${drShort[2].avgLen.toFixed(1)}) — clipped names built for speed, aliases and whispers. ${drLink(drSam)} names average ${drSam.avgSyllables.toFixed(1)} syllables in ${drSam.avgLen.toFixed(1)} letters because Japanese open syllables are short; ${drLink(drBug)} names average ${drBug.avgSyllables.toFixed(1)} syllables in ${drBug.avgLen.toFixed(1)} letters because the consonants do the work. Two names the same length can take twice as long to say.</p>
<p><strong>${DR.totals.gendered} of ${DR.generators} traditions gender their names</strong>, almost always in the ending rather than the opening. The other ${DR.generators - DR.totals.gendered} — tabaxi, kenku, <a href="/warforged-name-generator/">warforged</a>, and all ${drPlaces.length} place and item generators — do not gender-code at all, which makes every generated name usable for any character.</p></section>
<figure class="dr-fig">
  <figcaption><strong>Chart 2 — Syllables vs. Length:</strong> All ${drChar.length} character traditions plotted by average letters vs. average syllables (amber = high vowel share, purple = consonant-heavy).</figcaption>
  ${drScatterSvg()}
</figure>
<section class="prose"><h2>Longest and shortest character traditions</h2>${drLenTable}
<p>Compound place and item names run longer by design: ${drLink(drLongPlace[0])} names average ${drLongPlace[0].avgLen.toFixed(1)} letters, ${drLink(drLongPlace[1])} ${drLongPlace[1].avgLen.toFixed(1)}, ${drLink(drLongPlace[2])} ${drLongPlace[2].avgLen.toFixed(1)} and ${drLink(drLongPlace[3])} ${drLongPlace[3].avgLen.toFixed(1)} — two or three whole words, because a signboard or map legend has room a birth certificate does not.</p>
<h2>Most and least vowel-heavy</h2>${drVowelTable}
<h2>Most concentrated endings</h2>
<figure class="dr-fig">
  <figcaption><strong>Chart 3 — Signature Endings:</strong> Traditions where one 2-letter ending dominates the whole pool.</figcaption>
  ${drEndingsSvg()}
</figure>
<table><thead><tr><th>Tradition</th><th>Ending</th><th>Share of names</th></tr></thead><tbody>${drEndings.slice(0, 6).map(r=>`<tr><td>${drLink(r)}</td><td>${r.topEnding}</td><td>${r.topEndingPct.toFixed(1)}%</td></tr>`).join("")}</tbody></table>
<h2>The classic party, measured</h2><table><thead><tr><th>Tradition</th><th>Avg letters</th><th>Vowel share</th><th>Signature ending</th></tr></thead><tbody>${drParty.map(r=>`<tr><td>${drLink(r)}</td><td>${r.avgLen.toFixed(2)}</td><td>${r.vowelPct.toFixed(1)}%</td><td>${r.topEnding} (${r.topEndingPct.toFixed(1)}%)</td></tr>`).join("")}</tbody></table>
<h2>Every tradition in the dataset</h2><table><thead><tr><th>Tradition</th><th>Sample</th><th>Avg letters</th><th>Avg syllables</th><th>Vowel share</th><th>First letters</th><th>Top ending</th></tr></thead><tbody>${drRows.map(r=>`<tr><td>${drLink(r)}</td><td>${r.sample}</td><td>${r.avgLen.toFixed(2)}</td><td>${r.avgSyllables.toFixed(2)}</td><td>${r.vowelPct.toFixed(1)}%</td><td>${r.firstLetters}</td><td>${r.topEnding} (${r.topEndingPct.toFixed(1)}%)</td></tr>`).join("")}</tbody></table></section>
<section class="prose"><h2>What it means for naming a character</h2>
<p>Pick by vowel share first, check the ending before the opening, and keep table names under three syllables unless the length is the joke or the title. Use narrow-opening traditions such as dwarf, yuan-ti and kenku for whole factions: shared first sounds make a cast read as one people. Star the names that survive being said aloud once at normal speed into your <a href="/bank/">Saved Name Bank</a>, and pair the shortlist with the <a href="/tools/">DM tools</a> when the party meets someone you never planned.</p>
<h2>Download, share and cite the data</h2>
<p>The full per-tradition dataset and summary chart are free to reuse under CC BY 4.0: <a href="/data-report/stats.csv">stats.csv</a>, <a href="/data-report/stats.json">stats.json</a>, and the high-resolution summary graphic <a href="/data-report/sound-of-fantasy-names-chart.png">sound-of-fantasy-names-chart.png</a> (1800&times;1200 PNG). Suggested citation: DnD Namer, <em>The Sound of Fantasy Names</em> (2026), https://${SITE.domain}/data-report/. Bloggers and resource pages may also <a href="/embed/">embed a generator</a> or use the <a href="/api/">free name API</a> with a visible attribution link.</p>
<h2>Methodology and limitations</h2>
<p>Sample: up to ${DR.samplePerGenerator} unique names per generator from a deterministic seed, using the same generation engine as the live site. Small pools, such as kenku and half-orc, reflect genuinely narrower phonotactics rather than sampling failure and are reported as-is. Syllables are a vowel-group proxy, not a linguistic transcription: it ranks traditions correctly, it does not pronounce them.</p>
<p>Honest scope: this measures the naming traditions as documented and modelled on DnD Namer, not player behaviour. It does not claim which names players save or use; that report comes later, once saved-name instrumentation has a quarter of real data, in aggregate only. Traditions are documented models built from published naming conventions noted on each generator page, and the names are original combinations, not scraped lists. No user data is included. Corrections: <a href="mailto:hello@dndnamer.com">hello@dndnamer.com</a>. See also <a href="/methodology/">how DnD Namer works</a> and the <a href="/guides/">naming guides</a>.</p></section>`
}));

// ------------------------------------------------------------- sitemap + robots
const lastmod = CHANGELOG[0].date;
const segments = {
  generators: urls.filter(u => u.includes("-name-generator/")),
  letters: urls.filter(u => u.includes("-names-starting-with-")),
  guides: urls.filter(u => u.startsWith("/guides/")),
  tools: ["/tools/","/tools/npc.html","/tools/tavern.html","/tools/loot.html","/tools/quest.html","/tools/town.html", ...urls.filter(u => u.startsWith("/downloads/") || u.startsWith("/book/") || u.startsWith("/embed/"))],
  pages: urls.filter(u => !u.includes("-name-generator/") && !u.includes("-names-starting-with-") && !u.startsWith("/guides/") && !u.startsWith("/tools/") && !u.startsWith("/downloads/") && !u.startsWith("/book/") && !u.startsWith("/embed/")),
};
const segNames = Object.entries(segments).filter(([,v])=>v.length).map(([name,list])=>{
  fs.writeFileSync(path.join(OUT, `sitemap-${name}.xml`),
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${list.map(u=>`<url><loc>https://${SITE.domain}${u}</loc><lastmod>${lastmod}</lastmod></url>`).join("")}</urlset>`);
  return name;
});
fs.writeFileSync(path.join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${segNames.map(n=>`<sitemap><loc>https://${SITE.domain}/sitemap-${n}.xml</loc><lastmod>${lastmod}</lastmod></sitemap>`).join("")}</sitemapindex>`);
fs.writeFileSync(path.join(OUT, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: https://${SITE.domain}/sitemap.xml\n`);
fs.cpSync("public", OUT, { recursive: true });
fs.mkdirSync(path.join(OUT, "data-report"), { recursive: true });
fs.writeFileSync(path.join(OUT, "data-report", "stats.json"), JSON.stringify(DR, null, 1));
fs.writeFileSync(path.join(OUT, "data-report", "stats.csv"), dataReportCsv(DR));
console.log(`data report: ${DR.totals.namesAnalysed} names, ${DR.generators} traditions, stats.csv/json written`);

// Static API v1 JSON pools, generated from the same tables as the pages.
const apiStats = buildApi(OUT);
const foundryStats = buildFoundry(OUT);
console.log(`foundry module: v${foundryStats.version}, ${foundryStats.files} files, zip ${foundryStats.zip_bytes} bytes`);
console.log(`api v1: ${apiStats.cultures} cultures, ${apiStats.meanings_files} meanings files, ${apiStats.total_pool_names} pool names, ${apiStats.json_bytes} json bytes`);

console.log(`built ${urls.length} pages -> ${OUT}/`);

// ---- client bundle: same phonotactics as the build, so re-rolls match the pages ----
const clientJs = `
const RACES=window.DNN_RACES||{};
${fs.readFileSync("lib/generate.js","utf8").replace(/^import .*$/gm,"").replace(/^export const RACES.*$/m,"").replace(/export /g,"")}
${fs.readFileSync("lib/bank.js","utf8").replace(/export /g,"")}
// ============ UI layer v2: game-feel interactions ============
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get k(){try{return JSON.parse(localStorage.getItem("dnn")||"{}")}catch(e){return{}}},
  set(o){try{localStorage.setItem("dnn",JSON.stringify(o));return true}catch(e){return false}}};
let state=bankNormalizeState(store.k);
function persistState(){if(!store.set(state))toast("Browser storage is full — export your Name Bank as JSON.");}

function toast(msg){
  let t=$("#toast"); if(!t){t=document.createElement("div");t.id="toast";document.body.appendChild(t);}
  t.textContent=msg; t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),1400);
}
function updateForged(n){
  state.forged+=n; persistState();
  $$(".forged-n").forEach(e=>e.textContent=state.forged.toLocaleString());
}
function chip(name){
  const saved=!!bankFindEntryByName(state,name);
  const safe=bankEscapeHtml(name);
  return \`<li class="chip\${saved?" saved":""}" data-n="\${safe}"><span class="nm">\${safe}</span><button class="star" aria-label="\${saved?"remove from":"save to"} Name Bank">\${saved?"★":"☆"}</button></li>\`;
}
function renderNames(list,names){
  list.innerHTML=names.map(chip).join("");
  $$(".chip",list).forEach((c,i)=>{c.style.animationDelay=(i*28)+"ms";c.classList.add("pop");});
}
function renderSavedBar(){
  bankNormalizeState(state);
  const bar=$("#savedbar");
  const n=state.bank.entries.length;
  if(bar){
    bar.classList.toggle("has",n>0);
    $(".saved-count",bar).textContent=n;
    const listEl=$("#savedlist");
    if(listEl) listEl.innerHTML=state.bank.entries.map(x=>chip(x.name)).join("");
  }
  bankRenderSavedBarExtras();
}
const DNN_SURNAMES={
  elf:["Starbreeze","Moonwhisper","Silverleaf","Dawnstrider","Sunweaver","Nightbloom","Windrunner","Mistralis","Galanodel","Amastacia","Sylvaris","Briarstep","Fernwatch","Willowbough"],
  dwarf:["Ironforge","Stonehelm","Hammerfall","Deepdelver","Frostbeard","Goldvein","Copperhand","Anvilborn","Cragbrow","Firebeard","Oakhilt","Boulderfist"],
  orc:["Bloodaxe","Skullcleaver","Ironjaw","Grimfang","Bonebreaker","Ashfist","Stormtusk","Blackmaw","Wolfbane","Redscar"],
  tiefling:["Nightveil","Emberborn","Ashcroft","Duskwalker","Shadowmend","Cinderheart","Thornblood","Ravencrest","Sablehorn","Brimstone"],
  dragonborn:["Flamecrest","Scaleborn","Stormclaw","Goldfang","Ashwing","Ironscale","Frostmaw","Cindercrest","Skyrend","Suncall"],
  small:["Goodbarrel","Thorngage","Tealeaf","Brushgather","Bramblefoot","Sparklegem","Copperkettle","Tossscobble","Hilltopple","Greenbottle"],
  dark:["Ravenshade","Grimhollow","Duskborne","Vespera","Blackthorn","Mournveil","Crowley","Nightshade","Ashford","Holloway"],
  human:["Ashbrook","Blackwood","Crestfall","Dunmore","Fairchild","Galloway","Hawthorne","Mercer","Ravenscroft","Sterling","Thorne","Vance","Westbrook","Whitmore"]
};
function surnamePoolFor(race){
  if(/elf|drow|fairy|satyr|druid/.test(race)) return DNN_SURNAMES.elf;
  if(/dwarf|duergar|giant|svirfneblin/.test(race)) return DNN_SURNAMES.dwarf;
  if(/orc|goblin|hobgoblin|bugbear|kobold|barbarian/.test(race)) return DNN_SURNAMES.orc;
  if(/tiefling|demon|warlock/.test(race)) return DNN_SURNAMES.tiefling;
  if(/dragon/.test(race)) return DNN_SURNAMES.dragonborn;
  if(/halfling|gnome|harengon/.test(race)) return DNN_SURNAMES.small;
  if(/vampire|necromancer|witch|rogue/.test(race)) return DNN_SURNAMES.dark;
  return DNN_SURNAMES.human;
}
function doGenerate(g,scrollAfter){
  const btn=$(".reroll",g), list=$(".names",g);
  const n=+($(".count",g)?.value||12);
  const gSel=$(".opt-gender",g);
  if(gSel) g.dataset.gender=gSel.value;
  const fmt=$(".opt-format",g)?.value||"first";
  const lenOpt=$(".opt-len",g)?.value||"any";
  btn.classList.add("rolling"); g.classList.add("shaking");
  setTimeout(()=>{
    const mult=g.dataset.letter?8:(lenOpt!=="any"?4:1);
    let names=generateSet(g.dataset.race,g.dataset.gender,"u"+Math.random(),n*mult);
    if(g.dataset.letter) names=names.filter(x=>x[0].toLowerCase()===g.dataset.letter);
    if(lenOpt==="short"){const sh=names.filter(x=>x.length<=6); if(sh.length>=Math.min(4,n)) names=sh;}
    else if(lenOpt==="long"){const lg=names.filter(x=>x.length>=7); if(lg.length>=Math.min(4,n)) names=lg;}
    names=names.slice(0,n);
    if(fmt==="full"){
      const sp=surnamePoolFor(g.dataset.race||"human");
      names=names.map(x=>x+" "+sp[Math.floor(Math.random()*sp.length)]);
    }
    // append-at-top: the hoard grows, clearing feels like a loss (cap DOM at 160)
    const old=list.innerHTML;
    list.innerHTML=names.map(chip).join("")+old;
    $$(".chip",list).slice(0,names.length).forEach((c,i)=>{c.style.animationDelay=(i*28)+"ms";c.classList.add("pop");});
    while(list.children.length>160)list.removeChild(list.lastChild);
    updateForged(names.length);
    btn.classList.remove("rolling"); g.classList.remove("shaking");
    if(scrollAfter){ // instant jump AFTER layout settles — smooth scroll loses to chip insertion
      requestAnimationFrame(()=>window.scrollTo({top:Math.max(0,g.getBoundingClientRect().top+scrollY-80),behavior:"instant"}));
    }
  },420);
}
document.addEventListener("click",e=>{
  const star=e.target.closest(".star");
  if(star){
    const li=star.closest(".chip"), name=li.dataset.n;
    const existing=bankFindEntryByName(state,name);
    if(existing){bankRemoveEntry(state,existing.id); toast("Removed from Name Bank");}
    else{
      const gen=li.closest(".gen");
      const label=gen&&gen.dataset.label?gen.dataset.label+" generator":document.title.split("|")[0].trim();
      const result=bankAddEntry(state,{name,source:label,sourceUrl:location.pathname});
      if(!result.added){toast(result.reason==="full"?"Name Bank is full — export and clear old names":"Could not save that name");return;}
      li.classList.add("saved"); star.textContent="★"; star.classList.add("burst");
      setTimeout(()=>star.classList.remove("burst"),500);
      toast("★ Saved to "+bankCollectionById(state,result.entry.collectionId).name);
      if(window.dnnTrack)dnnTrack("name_star",{bank_size_after:state.bank.entries.length});
      dispatchEvent(new Event("dnn:engaged"));
    }
    persistState();
    $$(".chip").forEach(c=>{if(bankNameKey(c.dataset.n)===bankNameKey(name)){const on=!!bankFindEntryByName(state,name);
      c.classList.toggle("saved",on); const st2=$(".star",c); if(st2){st2.textContent=on?"\u2605":"\u2606";st2.setAttribute("aria-label",on?"remove from Name Bank":"save to Name Bank");}}});
    renderSavedBar(); if(window.bankRenderPage)bankRenderPage(); return;
  }
  const li=e.target.closest(".chip,.names li");
  if(li){
    const name=li.dataset.n||li.textContent;
    if(navigator.clipboard)navigator.clipboard.writeText(name);
    li.classList.add("copied"); setTimeout(()=>li.classList.remove("copied"),600);
    toast("Copied \u201C"+name+"\u201D"); if(window.dnnTrack)dnnTrack("name_copy",{copy_method:"tap"});dispatchEvent(new Event("dnn:engaged")); return;
  }
  const b=e.target.closest(".reroll");
  if(b){doGenerate(b.closest(".gen")); return;}
  const fab=e.target.closest("#fab");
  if(fab){const g=$(".gen"); if(g){window.scrollTo({top:Math.max(0,g.getBoundingClientRect().top+scrollY-80),behavior:"instant"}); doGenerate(g,true);} return;}
  const st=e.target.closest("#savedbar .saved-toggle");
  if(st){$("#savedbar").classList.toggle("open"); return;}
  const sb=$("#savedbar");
  if(sb&&sb.classList.contains("open")&&!e.target.closest("#savedbar")){sb.classList.remove("open");}
  const cp=e.target.closest("#savedbar .copy-all");
  if(cp&&state.bank.entries.length){bankCopyText(bankToText(state.bank.entries)).then(()=>toast("Copied "+state.bank.entries.length+" names")).catch(()=>toast("Copy failed"));if(window.dnnTrack)dnnTrack("bank_export",{format:"copy",count:state.bank.entries.length});return;}
});
// convert legacy static name lists into interactive chips
$$(".names").forEach(l=>{const names=$$("li",l).map(x=>x.textContent.trim()).filter(Boolean);
  if(names.length&&!$(".chip",l)) renderNames(l,names);});
document.addEventListener("keydown",e=>{
  if((e.key===" "||e.key==="Enter")&&!e.target.closest("input,select,textarea,button,a")){
    const g=$(".gen"); if(g){e.preventDefault(); doGenerate(g);}
  }
});
persistState(); // persist the v1->v2 bank migration on first load
window.DNN_BANK_HOOKS={state,persist:persistState,toast,track:(n,p)=>{if(window.dnnTrack)dnnTrack(n,p)},syncSavedUI:renderSavedBar};
renderSavedBar();
bankInitUI();
$$(".forged-n").forEach(e=>e.textContent=state.forged.toLocaleString());
// mobile FAB: show when generator is off-screen
const rollBtn=$(".gen .reroll"), fabEl=$("#fab");
if(rollBtn&&fabEl){
  const updFab=()=>{const r=rollBtn.getBoundingClientRect();
    fabEl.classList.toggle("show",r.bottom<0);};
  addEventListener("scroll",updFab,{passive:true});
  addEventListener("resize",updFab,{passive:true});
  updFab();
}
// auto-hide time-limited promo notice once expired
$$(".gm-promo[data-until]").forEach(el=>{
  const end=Date.parse(el.dataset.until);
  if(!isNaN(end)&&Date.now()>end) el.remove();
});
// inline generator option changes trigger instant re-roll (zero page reload)
document.addEventListener("change",e=>{
  if(e.target.matches(".opt-gender,.opt-format,.opt-len")){
    const g=e.target.closest(".gen");
    if(g) doGenerate(g);
  }
});
// homepage instant search + category tabs
const homeSearch=$("#home-search"), homeCards=$("#home-cards");
if(homeSearch&&homeCards){
  let activeCat="all";
  const applyHomeFilter=()=>{
    const q=homeSearch.value.trim().toLowerCase();
    let shown=0;
    $$("li",homeCards).forEach(li=>{
      const catOk=activeCat==="all"||li.dataset.cat===activeCat;
      const qOk=!q||(li.dataset.q||"").includes(q);
      const vis=catOk&&qOk;
      li.classList.toggle("is-hidden",!vis);
      if(vis) shown++;
    });
    const emp=$("#home-filter-empty");
    if(emp) emp.hidden=shown>0;
  };
  homeSearch.addEventListener("input",applyHomeFilter);
  $$(".ftab").forEach(btn=>btn.addEventListener("click",()=>{
    activeCat=btn.dataset.cat||"all";
    $$(".ftab").forEach(b=>b.classList.toggle("active",b===btn));
    applyHomeFilter();
  }));
}
`;
fs.writeFileSync(path.join(OUT, "g.js"), clientJs);

// ---- deploy plumbing (restored — a client-bundle rewrite once truncated this) ----
fs.writeFileSync(path.join(OUT, "ads.txt"),
  `google.com, ${SITE.adsenseClient.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`);
fs.writeFileSync(path.join(OUT, "CNAME"), SITE.domain + "\n");
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
