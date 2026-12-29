// DnD Namer static API v1 builder — integrated into `node build.js`.
//
// Emits pre-generated JSON pools under <out>/api/v1/:
//   api/v1/index.json            discovery document
//   api/v1/cultures.json         culture catalogue
//   api/v1/names/{slug}.json     name pools per culture (one per generator)
//   api/v1/meanings/{slug}.json  curated names + meanings (SEO20 cultures)
//   api/v1/openapi.json          OpenAPI 3.1 description (data/openapi.json)
//
// Deterministic: same repo data + same pool size = byte-identical JSON.
// Also runnable standalone: node scripts/build-api.mjs [--pool 500] [--out dist]
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { RACES, generateSet } from "../lib/generate.js";
import { SEO20 } from "../data/seo20.js";
import { CHANGELOG } from "../data/changelog.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOMAIN = "dndnamer.com";
const BASE = `https://${DOMAIN}`;
const API_VERSION = "1.0.0";
const RELEASE_DATE = CHANGELOG[0].date; // stable per release, no rebuild churn

const slug = key => key.replace(/_/g, "-");
const attribution = cultureSlug => ({
  required: true,
  text: "Names by DnD Namer",
  url: cultureSlug ? `${BASE}/${cultureSlug}-name-generator/` : `${BASE}/`,
  note: "Visible credit with a link is required when you use the hosted API or embed. "
    + "Names you generate remain free to use in personal and commercial projects.",
});
const licence = {
  names: "Free to use in any project, personal or commercial, without payment.",
  hosted_service: "Attribution link required. No wholesale republishing of the pools as a competing generator.",
  terms_url: `${BASE}/terms/`,
};

function cultureMeta(key, R) {
  const s = slug(key);
  const kind = R.sep ? "place" : "character";
  return {
    slug: s,
    key,
    label: R.label,
    kind,
    gendered: !!R.gendered,
    genres: R.genre || [],
    generator_url: `${BASE}/${s}-name-generator/`,
    api_url: `${BASE}/api/v1/names/${s}.json`,
    meanings_url: SEO20[`${s}-name-generator`] ? `${BASE}/api/v1/meanings/${s}.json` : null,
  };
}

function poolsFor(key, R, poolTarget) {
  const genders = R.sep ? ["neutral"] : ["male", "female", "neutral"];
  const pools = {};
  for (const g of genders) {
    // generateSet is deterministic per seed, so pools are stable across builds.
    // Some traditions have a genuinely smaller combination space and return
    // fewer than the target (smallest today: half-orc female). The payload
    // reports the real count instead of padding with duplicates.
    pools[g] = generateSet(key, g, `api-v1:${key}:${g}`, poolTarget);
  }
  return pools;
}

export function buildApi(outDir = "dist", { pool = 500 } = {}) {
  const POOL_TARGET = Math.max(24, Math.min(1000, parseInt(pool, 10) || 500));
  const OUT = path.resolve(outDir);
  const writeJson = (rel, obj) => {
    const file = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(obj, null, 1) + "\n");
    return fs.statSync(file).size;
  };

  const cultures = [];
  let totalNames = 0, totalBytes = 0, smallest = null;

  for (const [key, R] of Object.entries(RACES)) {
    const meta = cultureMeta(key, R);
    const pools = poolsFor(key, R, POOL_TARGET);
    const poolCounts = Object.fromEntries(Object.entries(pools).map(([g, ns]) => [g, ns.length]));
    totalNames += Object.values(poolCounts).reduce((a, b) => a + b, 0);
    for (const [g, n] of Object.entries(poolCounts)) {
      if (!smallest || n < smallest.count) smallest = { culture: meta.slug, gender: g, count: n };
    }
    totalBytes += writeJson(`api/v1/names/${meta.slug}.json`, {
      api_version: API_VERSION,
      release_date: RELEASE_DATE,
      culture: meta,
      pool_target: POOL_TARGET,
      pool_counts: poolCounts,
      sampling: "Pick at random from the pool for the gender you need. "
        + "Places ship a neutral pool only. Cultures with gendered=false use one shared "
        + "ending system, so male, female and neutral pools differ by draw, not by rules.",
      pools,
      attribution: attribution(meta.slug),
      licence,
    });
    cultures.push({ ...meta, pool_counts: poolCounts });

    const seo = SEO20[`${meta.slug}-name-generator`];
    if (seo) {
      totalBytes += writeJson(`api/v1/meanings/${meta.slug}.json`, {
        api_version: API_VERSION,
        release_date: RELEASE_DATE,
        culture: meta,
        count: seo.names.length,
        names: seo.names.map(([name, meaning]) => ({ name, meaning })),
        attribution: attribution(meta.slug),
        licence,
      });
    }
  }

  totalBytes += writeJson("api/v1/cultures.json", {
    api_version: API_VERSION,
    release_date: RELEASE_DATE,
    count: cultures.length,
    cultures,
    attribution: attribution(null),
    licence,
  });

  totalBytes += writeJson("api/v1/index.json", {
    api: "DnD Namer API",
    api_version: API_VERSION,
    status: "static",
    release_date: RELEASE_DATE,
    description: "Free fantasy and RPG name pools from the documented phonetics of each "
      + "naming tradition. Pre-generated JSON, no key, no signup. Fetch a culture file "
      + "once, cache it, and sample names locally.",
    documentation_url: `${BASE}/api/`,
    openapi_url: `${BASE}/api/v1/openapi.json`,
    endpoints: {
      discovery: `${BASE}/api/v1/index.json`,
      cultures: `${BASE}/api/v1/cultures.json`,
      names: `${BASE}/api/v1/names/{culture}.json`,
      meanings: `${BASE}/api/v1/meanings/{culture}.json`,
    },
    culture_count: cultures.length,
    pool_target: POOL_TARGET,
    fair_use: "Cache responses and sample locally. Suggested ceiling 1,000 requests per "
      + "day per IP. Do not poll. Pools refresh with site releases, not per request.",
    attribution: attribution(null),
    licence,
  });

  // OpenAPI spec ships beside the endpoints it describes.
  const openapiSrc = path.join(HERE, "..", "data", "openapi.json");
  const openapiDst = path.join(OUT, "api/v1/openapi.json");
  fs.mkdirSync(path.dirname(openapiDst), { recursive: true });
  fs.copyFileSync(openapiSrc, openapiDst);
  totalBytes += fs.statSync(openapiDst).size;

  return {
    cultures: cultures.length,
    meanings_files: cultures.filter(c => c.meanings_url).length,
    total_pool_names: totalNames,
    pool_target: POOL_TARGET,
    smallest_pool: smallest,
    json_bytes: totalBytes,
    out: OUT,
  };
}

// Standalone CLI (build.js imports buildApi instead).
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (name, fallback) => {
    const i = args.indexOf("--" + name);
    return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
  };
  console.log(JSON.stringify(buildApi(opt("out", "dist"), { pool: opt("pool", "500") }), null, 1));
}
