import { CHANGELOG } from "../data/changelog.js";

export const SITE = {
  name: "DnD Namer",
  tagline: "Forge legendary names",
  domain: "dndnamer.com",
  adsenseClient: "ca-pub-6956651563030013",
  // Analytics — GA4 live; Pinterest tag still gated (empty = no tag loaded).
  ga4Id: "G-YF7ZH51WHC",
  pinterestTagId: "", // Pinterest tag id
  bookAsinPaperback: "B0HY9LRC8C", // set when KDP paperback is live
  bookAsinEbook: "B0HY9P2WFQ",
  amazonAssociateTagUS: "", // set only after Associates approval; empty = direct KDP link, no affiliate disclosure needed beyond own-book note
  amazonAssociateTagCA: "",
  bookPricePaperback: "$19.99",
  bookPriceEbook: "$9.99",
  // Monetization wave 3 — all gated: empty = feature hidden / no form, no tip link, no affiliate links.
  emailCaptureAction: "", // legacy provider form POST URL; MailerLite embed below is the active capture route
  emailCaptureProvider: "MailerLite",
  mailerLiteAccountId: "2893675",
  mailerLiteFormId: "jRaYWU",
  tipUrl: "", // Ko-fi / Buy Me a Coffee / Stripe payment link, set when account ready
  affiliateGear: [], // [{name, blurb, url, retailer}] set only after affiliate approval; disclosure renders automatically
  advertiseEmail: "hello@dndnamer.com",
};

// Newest shipped change — stamped into every page footer so the site's
// maintenance cadence is visible, not just claimed.
export const UPDATED = CHANGELOG[0].date;
const UPDATED_HUMAN = new Date(UPDATED + "T12:00:00Z").toLocaleDateString("en-GB",
  { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// cache-buster: changes every build so browsers/CDNs pick up new assets
export const BUILD = UPDATED.replace(/-/g, "") + "-seo2027"; // stable per release: repeat visits keep cached CSS/JS (CWV), release suffix busts it

const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const fitTitle = t => {
  const s = String(t).trim();
  if (s.length <= 60) return s;
  const noBrand = s.replace(/\s*\|\s*DnD Namer$/i, "");
  if (noBrand.length <= 60) return noBrand;
  return noBrand.slice(0, 59).replace(/\s+\S*$/, "");
};
const fitDesc = d => {
  const s = String(d).replace(/\s+/g, " ").trim();
  if (s.length <= 160) return s;
  const cut = s.slice(0, 158).replace(/\s+\S*$/, "").replace(/[,;:\s-]+$/, "");
  return /[.!?]$/.test(cut) ? cut : cut + ".";
};

// d20 die logo — inline SVG so it costs zero requests and inherits theme colors.
export const LOGO = `<svg class="logo-die" viewBox="0 0 64 64" width="34" height="34" aria-hidden="true">
<defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="var(--acc)"/><stop offset="1" stop-color="var(--acc-deep)"/></linearGradient></defs>
<polygon points="32,2 58,17 58,47 32,62 6,47 6,17" fill="url(#lg)"/>
<polygon points="32,12 49,42 15,42" fill="rgba(255,255,255,.22)"/>
<polygon points="32,2 58,17 49,42 32,12" fill="rgba(255,255,255,.10)"/>
<polygon points="32,2 6,17 15,42 32,12" fill="rgba(0,0,0,.10)"/>
<polygon points="15,42 49,42 58,47 32,62 6,47" fill="rgba(0,0,0,.18)"/>
<text x="32" y="36" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="17" fill="#fff">20</text>
</svg>`;

const FAVICON = "data:image/svg+xml," + encodeURIComponent(
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><polygon points="32,2 58,17 58,47 32,62 6,47 6,17" fill="#e0651f"/><polygon points="32,12 49,42 15,42" fill="rgba(255,255,255,.25)"/><text x="32" y="37" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="18" fill="#fff">20</text></svg>`);

export function page({ title, desc, canonical, h1, body, crumbs = [], schema = null, noindex = false, ogImage = "/og/default.jpg", mailerLite = false, ads: showAds = true }) {
  const baseSchema = {"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":`https://${SITE.domain}/#organization`,name:SITE.name,url:`https://${SITE.domain}/`,description:"DnD Namer is a free fantasy and RPG name generator with documented naming conventions, meanings, and a save bank — no signup.",sameAs:["https://github.com/judemfon26/dndnamer"]},{"@type":"WebSite","@id":`https://${SITE.domain}/#website`,name:SITE.name,url:`https://${SITE.domain}/`,publisher:{"@id":`https://${SITE.domain}/#organization`},inLanguage:"en"}]};
  const crumbSchema = crumbs.length ? {"@type":"BreadcrumbList",itemListElement:crumbs.map((c,i)=>({"@type":"ListItem",position:i+1,name:c.label,...(c.href?{item:`https://${SITE.domain}${c.href}`}:{})}))} : null;
  const pageGraph = schema ? (schema["@graph"]||[schema]) : [];
  const fullSchema = {"@context":"https://schema.org","@graph":[...baseSchema["@graph"],...pageGraph.map(x=>{const y={...x};delete y["@context"];return y;}),...(crumbSchema?[crumbSchema]:[])]};
  const ads = showAds && !SITE.adsenseClient.includes("REPLACE");
  const fullTitle = fitTitle(title);
  const fullDesc = fitDesc(desc);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(fullDesc)}">
<link rel="canonical" href="https://${SITE.domain}${canonical}">
${noindex ? '<meta name="robots" content="noindex,follow">' : ""}
<link rel="icon" href="${FAVICON}">
<meta name="theme-color" content="#F7F3EC">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(fullDesc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://${SITE.domain}${canonical}">
<meta property="og:image" content="https://${SITE.domain}${ogImage}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(fullTitle)}"><meta name="twitter:description" content="${esc(fullDesc)}"><meta name="twitter:image" content="https://${SITE.domain}${ogImage}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Nunito+Sans:opsz,wght@6..12,400;6..12,700;6..12,800&display=swap">
${ads ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsenseClient}" crossorigin="anonymous"></script>` : ""}
<script>window.dataLayer=window.dataLayer||[];window.dnnTrack=function(n,p){window.dataLayer.push(Object.assign({event:n},p||{}));if(window.gtag)gtag("event",n,p||{});if(window.pintrk&&["name_copy","book_click"].includes(n))pintrk("track","custom",{event_name:n});};</script>
${SITE.ga4Id ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${SITE.ga4Id}"></script><script>window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());(function(){var clean=function(u){try{var x=new URL(u),q=new URLSearchParams();x.searchParams.forEach(function(v,k){if(k.indexOf("utm_")===0)q.set(k,v)});var s=q.toString();return x.origin+x.pathname+(s?"?"+s:"")}catch(e){return location.origin+location.pathname}};gtag("config","${SITE.ga4Id}",{page_location:clean(location.href),page_referrer:document.referrer?clean(document.referrer):""});})();</script>` : ""}
${SITE.pinterestTagId ? `<script>!function(e){if(!window.pintrk){window.pintrk=function(){window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var n=window.pintrk;n.queue=[],n.version="3.0";var t=document.createElement("script");t.async=!0,t.src=e;var r=document.getElementsByTagName("script")[0];r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");pintrk("load","${SITE.pinterestTagId}");pintrk("page");</script>` : ""}
<script type="application/ld+json">${JSON.stringify(fullSchema)}</script>
<link rel="stylesheet" href="/s.css?v=${BUILD}">
${mailerLite && SITE.mailerLiteAccountId ? `<!-- MailerLite Universal -->
<script>
(function(w,d,e,u,f,l,n){w[f]=w[f]||function(){(w[f].q=w[f].q||[]).push(arguments);},l=d.createElement(e),l.async=1,l.src=u,n=d.getElementsByTagName(e)[0],n.parentNode.insertBefore(l,n);})(window,document,'script','https://assets.mailerlite.com/js/universal.js','ml');
ml('account', '${SITE.mailerLiteAccountId}');
</script>
<!-- End MailerLite Universal -->` : ""}
</head>
<body>
<header>
<a class="logo" href="/">${LOGO}<span class="wordmark">DnD<b>Namer</b></span></a>
<span class="tag">${SITE.tagline}</span>
<a class="header-bank" href="/bank/">★ Name Bank <span data-bank-count></span></a>
</header>
${crumbs.length ? `<nav class="crumbs">${crumbs.map((c,i)=>i<crumbs.length-1?`<a href="${c.href}">${esc(c.label)}</a>`:`<span>${esc(c.label)}</span>`).join(" › ")}</nav>` : ""}
<main>
<h1>${esc(h1)}</h1>
${body}
</main>
<footer>
<nav><a href="/">Home</a><a href="/bank/">Name Bank</a><a href="/premium/">Premium</a><a href="/tools/">DM Tools</a><a href="/foundry/">Foundry VTT</a><a href="/discord/">Discord Bot</a><a href="/book/">The Book</a><a href="/downloads/">Free Downloads</a><a href="/guides/">Guides</a><a href="/api/">API</a><a href="/data-report/">Data Report</a><a href="/embed/">Embed</a><a href="/changelog/">Changelog</a><a href="/methodology/">Methodology</a><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/advertise/">Advertise</a><a href="/support/">Support</a><a href="/gear/">Gear</a></nav>
<p class="updated">Last updated <time datetime="${UPDATED}">${UPDATED_HUMAN}</time> — <a href="/changelog/">see what changed</a>.</p>
<p>&copy; ${new Date().getFullYear()} ${SITE.name}. Names are free to use in your games, stories and projects.</p>
</footer>
<div id="savedbar">
  <button class="saved-toggle" aria-haspopup="true">★ <span class="saved-count">0</span> saved</button>
  <div class="saved-panel">
  <label class="saved-collection-label">Stars land in
    <select id="saved-collection" aria-label="Collection for newly starred names"></select>
  </label>
  <ul id="savedlist" class="names"></ul>
  <div class="saved-actions">
    <a class="saved-open" href="/bank/">Open Name Bank</a>
    <button class="copy-all" type="button">Copy all</button>
    <button class="bank-share-all" type="button" data-bank-action="share-all">Share</button>
  </div></div>
</div>
<button id="fab" aria-label="Generate names">🎲 Generate</button>
<script src="/g.js?v=${BUILD}" defer></script>
</body>
</html>`;
}
