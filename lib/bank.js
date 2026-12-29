// Saved Name Bank v1 — local-first collections, notes, tags, export and share.
//
// This module is deliberately dependency-free. build.js inlines it into the
// browser bundle (stripping `export`), while scripts/test-bank.mjs imports the
// same file in Node. Keep every top-level name bank-prefixed: the browser
// bundle shares one scope with lib/generate.js and the generator UI layer.

export const BANK_VERSION = 2;
export const BANK_MAX_ENTRIES = 500;
export const BANK_MAX_COLLECTIONS = 50;
export const BANK_MAX_SHARE_ENTRIES = 200;
export const BANK_DEFAULT_COLLECTIONS = ["Campaign", "NPCs", "Places", "Villains"];

export function bankCleanText(value, max = 240) {
  return String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, max);
}
export function bankCleanNote(value) {
  return String(value == null ? "" : value).replace(/\r\n?/g, "\n").trim().slice(0, 1000);
}
export function bankCleanTags(value) {
  const raw = Array.isArray(value) ? value : String(value || "").split(/[;,]/);
  const seen = new Set(), out = [];
  for (const item of raw) {
    const tag = bankCleanText(item, 40).replace(/^#/, "");
    const key = tag.toLowerCase();
    if (tag && !seen.has(key)) { seen.add(key); out.push(tag); }
    if (out.length >= 12) break;
  }
  return out;
}
export function bankNameKey(name) {
  return bankCleanText(name, 160).toLowerCase();
}
export function bankSlugify(value) {
  return bankCleanText(value, 80).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "collection";
}
export function bankHash(str) {
  let h = 2166136261;
  const s = String(str);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
export function bankEscapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function bankNow(opts) {
  return Number.isFinite(opts && opts.now) ? opts.now : Date.now();
}
function bankMakeId(prefix, seed, opts) {
  if (opts && typeof opts.idFactory === "function") return String(opts.idFactory(prefix, seed));
  return `${prefix}-${bankHash(seed)}-${bankNow(opts).toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
function bankDefaultCollections(opts) {
  const now = bankNow(opts);
  return BANK_DEFAULT_COLLECTIONS.map((name, i) => ({
    id: bankSlugify(name), name, createdAt: now + i,
  }));
}
function bankCleanCollection(raw, opts, index) {
  if (!raw || typeof raw !== "object") return null;
  const name = bankCleanText(raw.name, 60);
  if (!name) return null;
  return {
    id: bankCleanText(raw.id, 80) || bankMakeId("collection", name + index, opts),
    name,
    createdAt: Number.isFinite(raw.createdAt) ? raw.createdAt : bankNow(opts) + index,
  };
}
function bankCleanEntry(raw, collections, opts, index) {
  if (!raw || typeof raw !== "object") return null;
  const name = bankCleanText(raw.name, 160);
  if (!name) return null;
  const wanted = bankCleanText(raw.collectionId, 80);
  const byName = raw.collectionName
    ? collections.find(c => c.name.toLowerCase() === bankCleanText(raw.collectionName, 60).toLowerCase())
    : null;
  const collection = collections.find(c => c.id === wanted) || byName || collections[0];
  const createdAt = Number.isFinite(raw.createdAt) ? raw.createdAt : bankNow(opts) - index;
  return {
    id: bankCleanText(raw.id, 100) || bankMakeId("entry", name + collection.id + createdAt, opts),
    name,
    collectionId: collection.id,
    note: bankCleanNote(raw.note),
    tags: bankCleanTags(raw.tags),
    used: raw.used === true || raw.used === "true" || raw.used === "yes" || raw.used === 1,
    source: bankCleanText(raw.source, 120),
    sourceUrl: bankCleanText(raw.sourceUrl || raw.source_url, 300),
    createdAt,
    updatedAt: Number.isFinite(raw.updatedAt) ? raw.updatedAt : createdAt,
  };
}

export function bankSyncSaved(state) {
  state.saved = state.bank.entries.map(e => e.name);
  return state;
}

// Migrate the legacy { saved: ["Name", ...], forged: n } shape in place.
// Legacy names are never dropped: they land in the first collection.
export function bankNormalizeState(raw, opts = {}) {
  const state = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  state.forged = Number.isFinite(state.forged) && state.forged > 0 ? Math.floor(state.forged) : 0;
  const oldBank = state.bank && typeof state.bank === "object" ? state.bank : {};

  let collections = [];
  const seenCollectionIds = new Set(), seenCollectionNames = new Set();
  for (const [i, item] of (Array.isArray(oldBank.collections) ? oldBank.collections : []).entries()) {
    const c = bankCleanCollection(item, opts, i);
    if (!c) continue;
    if (seenCollectionIds.has(c.id)) c.id = bankMakeId("collection", c.name + i, opts);
    if (seenCollectionNames.has(c.name.toLowerCase())) continue;
    seenCollectionIds.add(c.id); seenCollectionNames.add(c.name.toLowerCase());
    collections.push(c);
    if (collections.length >= BANK_MAX_COLLECTIONS) break;
  }
  if (!collections.length) collections = bankDefaultCollections(opts);

  const entries = [], seenNames = new Set(), seenEntryIds = new Set();
  const push = (rawEntry, index) => {
    const entry = bankCleanEntry(rawEntry, collections, opts, index);
    if (!entry || seenNames.has(bankNameKey(entry.name))) return;
    if (seenEntryIds.has(entry.id)) entry.id = bankMakeId("entry", entry.name + index, opts);
    seenNames.add(bankNameKey(entry.name)); seenEntryIds.add(entry.id);
    entries.push(entry);
  };
  (Array.isArray(oldBank.entries) ? oldBank.entries : []).forEach(push);
  (Array.isArray(state.saved) ? state.saved : []).forEach((name, i) => {
    if (typeof name === "string") push({ name, collectionId: collections[0].id, source: "Saved before Name Bank v1" }, entries.length + i);
  });

  const active = collections.some(c => c.id === oldBank.activeCollectionId)
    ? oldBank.activeCollectionId : collections[0].id;
  const session = oldBank.sessionCollectionId === "all" || collections.some(c => c.id === oldBank.sessionCollectionId)
    ? oldBank.sessionCollectionId : "all";
  state.bank = {
    version: BANK_VERSION,
    collections,
    entries: entries.slice(0, BANK_MAX_ENTRIES),
    activeCollectionId: active,
    sessionCollectionId: session,
    lastDrawnId: bankCleanText(oldBank.lastDrawnId, 100),
  };
  state.version = BANK_VERSION;
  return bankSyncSaved(state);
}

export function bankCollectionById(state, id) {
  return state.bank.collections.find(c => c.id === id) || state.bank.collections[0];
}
export function bankFindEntryByName(state, name) {
  const key = bankNameKey(name);
  return state.bank.entries.find(e => bankNameKey(e.name) === key) || null;
}
export function bankAddEntry(state, input, opts = {}) {
  bankNormalizeState(state, opts);
  const name = bankCleanText(input && input.name, 160);
  if (!name) return { added: false, reason: "empty", entry: null };
  const existing = bankFindEntryByName(state, name);
  if (existing) return { added: false, reason: "duplicate", entry: existing };
  if (state.bank.entries.length >= BANK_MAX_ENTRIES) return { added: false, reason: "full", entry: null };

  let collectionId = input.collectionId || state.bank.activeCollectionId;
  if (input.collectionName && !input.collectionId) {
    const found = state.bank.collections.find(c => c.name.toLowerCase() === bankCleanText(input.collectionName, 60).toLowerCase());
    if (found) collectionId = found.id;
    else {
      const created = bankAddCollection(state, input.collectionName, opts);
      if (created.collection) collectionId = created.collection.id;
    }
  }
  const entry = bankCleanEntry({ ...input, name, collectionId, createdAt: bankNow(opts), updatedAt: bankNow(opts) },
    state.bank.collections, opts, 0);
  state.bank.entries.unshift(entry);
  bankSyncSaved(state);
  return { added: true, reason: "added", entry };
}
export function bankRemoveEntry(state, idOrName) {
  bankNormalizeState(state);
  const key = bankNameKey(idOrName);
  const index = state.bank.entries.findIndex(e => e.id === idOrName || bankNameKey(e.name) === key);
  if (index < 0) return null;
  const [removed] = state.bank.entries.splice(index, 1);
  if (state.bank.lastDrawnId === removed.id) state.bank.lastDrawnId = "";
  bankSyncSaved(state);
  return removed;
}
export function bankRestoreEntry(state, entry, index = 0) {
  bankNormalizeState(state);
  if (!entry || bankFindEntryByName(state, entry.name) || state.bank.entries.length >= BANK_MAX_ENTRIES) return false;
  const clean = bankCleanEntry(entry, state.bank.collections, {}, index);
  state.bank.entries.splice(Math.max(0, Math.min(index, state.bank.entries.length)), 0, clean);
  bankSyncSaved(state);
  return true;
}
export function bankUpdateEntry(state, id, patch, opts = {}) {
  bankNormalizeState(state, opts);
  const entry = state.bank.entries.find(e => e.id === id);
  if (!entry) return null;
  if (patch.name != null) {
    const name = bankCleanText(patch.name, 160);
    const clash = name && bankFindEntryByName(state, name);
    if (!name || (clash && clash.id !== id)) return null;
    entry.name = name;
  }
  if (patch.collectionId && state.bank.collections.some(c => c.id === patch.collectionId)) entry.collectionId = patch.collectionId;
  if (patch.note != null) entry.note = bankCleanNote(patch.note);
  if (patch.tags != null) entry.tags = bankCleanTags(patch.tags);
  if (patch.used != null) entry.used = !!patch.used;
  if (patch.source != null) entry.source = bankCleanText(patch.source, 120);
  if (patch.sourceUrl != null) entry.sourceUrl = bankCleanText(patch.sourceUrl, 300);
  entry.updatedAt = bankNow(opts);
  bankSyncSaved(state);
  return entry;
}
export function bankAddCollection(state, name, opts = {}) {
  bankNormalizeState(state, opts);
  const clean = bankCleanText(name, 60);
  if (!clean) return { added: false, reason: "empty", collection: null };
  const existing = state.bank.collections.find(c => c.name.toLowerCase() === clean.toLowerCase());
  if (existing) return { added: false, reason: "duplicate", collection: existing };
  if (state.bank.collections.length >= BANK_MAX_COLLECTIONS) return { added: false, reason: "full", collection: null };
  let id = bankSlugify(clean);
  if (state.bank.collections.some(c => c.id === id)) id = bankMakeId("collection", clean, opts);
  const collection = { id, name: clean, createdAt: bankNow(opts) };
  state.bank.collections.push(collection);
  return { added: true, reason: "added", collection };
}
export function bankRenameCollection(state, id, name) {
  bankNormalizeState(state);
  const collection = state.bank.collections.find(c => c.id === id);
  const clean = bankCleanText(name, 60);
  if (!collection || !clean) return null;
  if (state.bank.collections.some(c => c.id !== id && c.name.toLowerCase() === clean.toLowerCase())) return null;
  collection.name = clean;
  return collection;
}
export function bankDeleteCollection(state, id) {
  bankNormalizeState(state);
  if (state.bank.collections.length <= 1) return null;
  const index = state.bank.collections.findIndex(c => c.id === id);
  if (index < 0) return null;
  const [removed] = state.bank.collections.splice(index, 1);
  const fallback = state.bank.collections[0];
  for (const entry of state.bank.entries) if (entry.collectionId === id) entry.collectionId = fallback.id;
  if (state.bank.activeCollectionId === id) state.bank.activeCollectionId = fallback.id;
  if (state.bank.sessionCollectionId === id) state.bank.sessionCollectionId = "all";
  bankSyncSaved(state);
  return removed;
}
export function bankFilterEntries(state, filters = {}) {
  bankNormalizeState(state);
  const query = bankCleanText(filters.query, 120).toLowerCase();
  const collectionId = filters.collectionId || "all";
  const status = filters.status || "all";
  const sort = filters.sort || "newest";
  const collectionName = id => (bankCollectionById(state, id) || {}).name || "";
  const out = state.bank.entries.filter(entry => {
    if (collectionId !== "all" && entry.collectionId !== collectionId) return false;
    if (status === "used" && !entry.used) return false;
    if (status === "unused" && entry.used) return false;
    if (!query) return true;
    const haystack = [entry.name, entry.note, entry.source, collectionName(entry.collectionId), ...entry.tags].join(" ").toLowerCase();
    return query.split(/\s+/).every(word => haystack.includes(word));
  });
  if (sort === "name") out.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === "collection") out.sort((a, b) => collectionName(a.collectionId).localeCompare(collectionName(b.collectionId)) || a.name.localeCompare(b.name));
  else if (sort === "oldest") out.sort((a, b) => a.createdAt - b.createdAt);
  else out.sort((a, b) => b.createdAt - a.createdAt);
  return out;
}
export function bankDrawUnused(entries, random = Math.random) {
  const pool = entries.filter(e => !e.used);
  if (!pool.length) return null;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}
export function bankMergeEntries(state, inputs, opts = {}) {
  bankNormalizeState(state, opts);
  let added = 0, duplicates = 0, rejected = 0;
  // Preserve source order in the bank: add oldest-to-newest into the front.
  const list = Array.isArray(inputs) ? [...inputs].reverse() : [];
  for (const input of list) {
    const result = bankAddEntry(state, input, opts);
    if (result.added) added++;
    else if (result.reason === "duplicate") {
      duplicates++;
      const entry = result.entry;
      if (entry) {
        if (!entry.note && input.note) entry.note = bankCleanNote(input.note);
        if (!entry.tags.length && input.tags) entry.tags = bankCleanTags(input.tags);
        if (!entry.source && input.source) entry.source = bankCleanText(input.source, 120);
      }
    } else rejected++;
  }
  bankSyncSaved(state);
  return { added, duplicates, rejected };
}

// ------------------------------------------------------------------ export
function bankCsvCell(value) {
  let s = String(value == null ? "" : value);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // spreadsheet formula-injection guard
  return `"${s.replace(/"/g, '""')}"`;
}
export function bankToCsv(state, entries = state.bank.entries) {
  const rows = [["name", "collection", "note", "tags", "used", "source", "source_url", "created_at"]];
  for (const e of entries) rows.push([
    e.name, bankCollectionById(state, e.collectionId).name, e.note, e.tags.join("; "),
    e.used ? "yes" : "no", e.source, e.sourceUrl,
    e.createdAt ? new Date(e.createdAt).toISOString() : "",
  ]);
  return rows.map(row => row.map(bankCsvCell).join(",")).join("\r\n") + "\r\n";
}
function bankMdText(value) {
  return String(value || "").replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ").trim();
}
export function bankToMarkdown(state, entries = state.bank.entries, title = "DnD Namer — Saved Name Bank") {
  const lines = [`# ${bankMdText(title)}`, ""];
  const groups = new Map();
  for (const e of entries) {
    const name = bankCollectionById(state, e.collectionId).name;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(e);
  }
  if (!entries.length) lines.push("_No saved names yet._", "");
  for (const [collection, list] of groups) {
    lines.push(`## ${bankMdText(collection)}`, "");
    for (const e of list) {
      const bits = [];
      if (e.note) bits.push(bankMdText(e.note));
      if (e.tags.length) bits.push(e.tags.map(t => `#${bankMdText(t).replace(/\s+/g, "-")}`).join(" "));
      if (e.source) bits.push(`Source: ${bankMdText(e.source)}`);
      lines.push(`- [${e.used ? "x" : " "}] **${bankMdText(e.name)}**${bits.length ? ` — ${bits.join(" · ")}` : ""}`);
    }
    lines.push("");
  }
  lines.push("Generated with DnD Namer: https://dndnamer.com/bank/");
  return lines.join("\n") + "\n";
}
export function bankToJson(state, entries = state.bank.entries, opts = {}) {
  const usedCollectionIds = new Set(entries.map(e => e.collectionId));
  return JSON.stringify({
    app: "DnD Namer Saved Name Bank",
    version: BANK_VERSION,
    exportedAt: new Date(bankNow(opts)).toISOString(),
    collections: state.bank.collections.filter(c => usedCollectionIds.has(c.id)).map(c => ({ id: c.id, name: c.name })),
    entries: entries.map(e => ({
      name: e.name,
      collection: bankCollectionById(state, e.collectionId).name,
      note: e.note, tags: e.tags, used: e.used,
      source: e.source, sourceUrl: e.sourceUrl,
      createdAt: e.createdAt, updatedAt: e.updatedAt,
    })),
  }, null, 2) + "\n";
}
export function bankToText(entries) {
  return entries.map(e => e.name).join("\n");
}

// ------------------------------------------------------------------- share
function bankBytesToBase64Url(bytes) {
  let binary = "";
  bytes.forEach(b => { binary += String.fromCharCode(b); });
  const base64 = typeof btoa === "function" ? btoa(binary) : Buffer.from(bytes).toString("base64");
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function bankBase64UrlToBytes(value) {
  const base64 = String(value).replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - String(value).length % 4) % 4);
  if (typeof atob === "function") {
    const binary = atob(base64);
    return Uint8Array.from(binary, ch => ch.charCodeAt(0));
  }
  return new Uint8Array(Buffer.from(base64, "base64"));
}
export function bankEncodeShare(state, entries, title = "Shared name bank") {
  const payload = {
    v: 1,
    t: bankCleanText(title, 80),
    e: entries.slice(0, BANK_MAX_SHARE_ENTRIES).map(e => ({
      n: e.name,
      c: bankCollectionById(state, e.collectionId).name,
      ...(e.note ? { o: e.note } : {}),
      ...(e.tags.length ? { g: e.tags } : {}),
      ...(e.used ? { u: 1 } : {}),
      ...(e.source ? { s: e.source } : {}),
    })),
  };
  return bankBytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
}
export function bankDecodeShare(value) {
  if (!value || String(value).length > 30000) throw new Error("Share link is too large.");
  const payload = JSON.parse(new TextDecoder().decode(bankBase64UrlToBytes(value)));
  if (!payload || payload.v !== 1 || !Array.isArray(payload.e)) throw new Error("Share link is not a Name Bank link.");
  const entries = payload.e.slice(0, BANK_MAX_ENTRIES).map(item => ({
    name: bankCleanText(item && item.n, 160),
    collectionName: bankCleanText(item && item.c, 60) || "Shared",
    note: bankCleanNote(item && item.o),
    tags: bankCleanTags(item && item.g),
    used: !!(item && item.u),
    source: bankCleanText(item && item.s, 120) || "Shared Name Bank link",
  })).filter(e => e.name);
  return { title: bankCleanText(payload.t, 80) || "Shared name bank", entries };
}

// ------------------------------------------------------------------ import
function bankParseCsvRows(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  const src = String(text).replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i], next = src[i + 1];
    if (quoted) {
      if (ch === '"' && next === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => String(c).trim()));
}
function bankInputFromObject(item, collectionsById = {}) {
  if (typeof item === "string") return { name: item };
  if (!item || typeof item !== "object") return null;
  return {
    name: item.name || item.n || item.title,
    collectionName: item.collection || item.collectionName || item.c || collectionsById[item.collectionId] || "Imported",
    note: item.note || item.o || "",
    tags: item.tags || item.g || [],
    used: item.used === true || item.used === "yes" || item.used === "true" || item.u === 1,
    source: item.source || item.s || "Imported file",
    sourceUrl: item.sourceUrl || item.source_url || "",
    createdAt: Number.isFinite(item.createdAt) ? item.createdAt : undefined,
  };
}
export function bankParseImport(text, filename = "") {
  const src = String(text || "").trim();
  if (!src) return [];
  if (src.startsWith("{") || src.startsWith("[")) {
    const data = JSON.parse(src);
    const collections = data && data.collections ? data.collections : (data && data.bank && data.bank.collections) || [];
    const byId = Object.fromEntries(collections.map(c => [c.id, c.name]));
    const list = Array.isArray(data) ? data
      : Array.isArray(data.entries) ? data.entries
      : Array.isArray(data.e) ? data.e
      : data.bank && Array.isArray(data.bank.entries) ? data.bank.entries : [];
    return list.map(item => bankInputFromObject(item, byId)).filter(e => e && bankCleanText(e.name, 160));
  }
  const rows = bankParseCsvRows(src);
  const header = rows[0] ? rows[0].map(c => String(c).trim().toLowerCase()) : [];
  if (header.includes("name") && (header.includes("collection") || header.includes("note") || header.includes("tags"))) {
    const at = key => header.indexOf(key);
    const unguard = value => String(value || "").replace(/^'(?=[=+\-@\t\r])/, "");
    return rows.slice(1).map(row => ({
      name: unguard(row[at("name")]),
      collectionName: at("collection") >= 0 ? row[at("collection")] : "Imported",
      note: at("note") >= 0 ? unguard(row[at("note")]) : "",
      tags: at("tags") >= 0 ? row[at("tags")] : [],
      used: at("used") >= 0 && /^(yes|true|1|x)$/i.test(String(row[at("used")] || "").trim()),
      source: at("source") >= 0 && row[at("source")] ? row[at("source")] : "Imported CSV",
      sourceUrl: at("source_url") >= 0 ? row[at("source_url")] : "",
    })).filter(e => bankCleanText(e.name, 160));
  }
  // Plain text / Markdown: one name per line, optional "Name — note".
  let collectionName = "Imported";
  const out = [];
  for (const rawLine of src.split(/\r?\n/)) {
    let line = rawLine.trim();
    if (!line) continue;
    const heading = line.match(/^#{2,6}\s+(.+)$/);
    if (heading) { collectionName = bankCleanText(heading[1], 60) || collectionName; continue; }
    if (/^#\s+/.test(line) || /^generated with dnd namer/i.test(line)) continue;
    line = line.replace(/^[-*+]\s+/, "").replace(/^\[[ xX]\]\s+/, "").replace(/\*\*/g, "").trim();
    const [namePart, ...noteParts] = line.split(/\s+[—–-]\s+/);
    const name = bankCleanText(namePart, 160);
    if (name) out.push({ name, collectionName, note: bankCleanNote(noteParts.join(" — ")), source: filename ? `Imported ${bankCleanText(filename, 80)}` : "Imported text" });
  }
  return out;
}

// ---------------------------------------------------------------------- UI
// The generator bundle sets window.DNN_BANK_HOOKS = { state, persist, toast,
// track, syncSavedUI } before calling bankInitUI(). Everything below only runs
// in a browser and only touches elements that exist on the current page.
let bankUiReady = false;
let bankUiFilters = { query: "", collectionId: "all", status: "all", sort: "newest" };
let bankUiShared = null;
let bankUiLastDeleted = null;

function bankHooks() { return (typeof window !== "undefined" && window.DNN_BANK_HOOKS) || {}; }
function bankState() { return bankHooks().state; }
function bankPersist() { if (bankHooks().persist) bankHooks().persist(); }
function bankToast(message) { if (bankHooks().toast) bankHooks().toast(message); }
function bankTrack(name, params) { if (bankHooks().track) bankHooks().track(name, params || {}); }
function bankSyncExternal() { if (bankHooks().syncSavedUI) bankHooks().syncSavedUI(); }
function bankEl(selector, root) { return (root || document).querySelector(selector); }
function bankEls(selector, root) { return [...(root || document).querySelectorAll(selector)]; }
function bankStatus(message, withUndo) {
  const el = bankEl("#bank-status");
  if (!el) { bankToast(message); return; }
  el.innerHTML = `${bankEscapeHtml(message)}${withUndo && bankUiLastDeleted ? ' <button type="button" class="bank-link-btn" data-bank-action="undo-delete">Undo</button>' : ""}`;
}
async function bankCopyText(text) {
  if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return; }
  const ta = document.createElement("textarea");
  ta.value = text; ta.setAttribute("readonly", "");
  ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  const ok = document.execCommand("copy");
  ta.remove();
  if (!ok) throw new Error("copy failed");
}
function bankDownload(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function bankCurrentEntries() {
  return bankFilterEntries(bankState(), bankUiFilters);
}
function bankShareUrl(entries, title) {
  const encoded = bankEncodeShare(bankState(), entries, title);
  return `${location.origin}/bank/?share=${encoded}`;
}
async function bankShareEntries(entries, title, placement) {
  if (!entries.length) { bankStatus("Save a name first, then share the bank."); return; }
  const url = bankShareUrl(entries, title);
  const capped = entries.length > BANK_MAX_SHARE_ENTRIES;
  try {
    if (navigator.share) {
      await navigator.share({ title: `DnD Namer — ${title}`, text: `${Math.min(entries.length, BANK_MAX_SHARE_ENTRIES)} saved fantasy names from DnD Namer`, url });
      bankTrack("bank_share", { placement, method: "native", count: Math.min(entries.length, BANK_MAX_SHARE_ENTRIES) });
      bankStatus(capped ? `Shared the first ${BANK_MAX_SHARE_ENTRIES} names. Export JSON for the full bank.` : "Share sheet opened.");
      return;
    }
    throw new Error("native share unavailable");
  } catch (err) {
    if (err && err.name === "AbortError") return;
    try {
      await bankCopyText(url);
      bankTrack("bank_share", { placement, method: "copy_link", count: Math.min(entries.length, BANK_MAX_SHARE_ENTRIES) });
      bankStatus(capped ? `Share link copied for the first ${BANK_MAX_SHARE_ENTRIES} names. Anyone with the link can read them.` : "Share link copied. Anyone with the link can read these names and notes.");
    } catch (copyErr) {
      bankStatus("Copy failed. Export JSON or Markdown instead.");
    }
  }
}
function bankCollectionOptions(selected, includeAll) {
  const state = bankState();
  const all = includeAll ? `<option value="all"${selected === "all" ? " selected" : ""}>All collections</option>` : "";
  return all + state.bank.collections.map(c =>
    `<option value="${bankEscapeHtml(c.id)}"${selected === c.id ? " selected" : ""}>${bankEscapeHtml(c.name)}</option>`).join("");
}
function bankRenderSavedBarExtras() {
  const state = bankState();
  if (!state) return;
  const select = bankEl("#saved-collection");
  if (select) select.innerHTML = bankCollectionOptions(state.bank.activeCollectionId, false);
  bankEls("[data-bank-count]").forEach(el => {
    const n = state.bank.entries.length;
    el.textContent = n ? `(${n})` : "";
  });
}
function bankRenderPage() {
  const root = bankEl("#bank-app");
  if (!root || !bankState()) return;
  const state = bankState();
  bankNormalizeState(state);
  const entries = bankCurrentEntries();
  const total = state.bank.entries.length;
  const unused = state.bank.entries.filter(e => !e.used).length;

  const stats = bankEl("#bank-stats");
  if (stats) stats.innerHTML = `
    <div><strong>${total}</strong><span>saved names</span></div>
    <div><strong>${unused}</strong><span>ready to use</span></div>
    <div><strong>${state.bank.collections.length}</strong><span>collections</span></div>
    <div><strong>${entries.length}</strong><span>in current view</span></div>`;

  const filterCollection = bankEl("#bank-filter-collection");
  if (filterCollection) filterCollection.innerHTML = bankCollectionOptions(bankUiFilters.collectionId, true);
  const addCollection = bankEl("#bank-add-collection");
  if (addCollection) addCollection.innerHTML = bankCollectionOptions(state.bank.activeCollectionId, false);
  const sessionCollection = bankEl("#bank-session-collection");
  if (sessionCollection) sessionCollection.innerHTML = bankCollectionOptions(state.bank.sessionCollectionId, true);

  const collectionList = bankEl("#bank-collections");
  if (collectionList) {
    collectionList.innerHTML = state.bank.collections.map(c => {
      const count = state.bank.entries.filter(e => e.collectionId === c.id).length;
      const active = bankUiFilters.collectionId === c.id;
      return `<li class="bank-collection${active ? " active" : ""}">
        <button type="button" class="bank-collection-main" data-bank-action="filter-collection" data-id="${bankEscapeHtml(c.id)}">
          <strong>${bankEscapeHtml(c.name)}</strong><span>${count} name${count === 1 ? "" : "s"}${state.bank.activeCollectionId === c.id ? " · stars land here" : ""}</span>
        </button>
        <button type="button" class="bank-mini" data-bank-action="make-active" data-id="${bankEscapeHtml(c.id)}">Star here</button>
        <button type="button" class="bank-mini" data-bank-action="rename-collection" data-id="${bankEscapeHtml(c.id)}">Rename</button>
        <button type="button" class="bank-mini danger" data-bank-action="delete-collection" data-id="${bankEscapeHtml(c.id)}" ${state.bank.collections.length <= 1 ? "disabled" : ""}>Delete</button>
      </li>`;
    }).join("");
  }

  const sharedBox = bankEl("#bank-shared");
  if (sharedBox) {
    if (bankUiShared) {
      sharedBox.hidden = false;
      sharedBox.innerHTML = `<h2>${bankEscapeHtml(bankUiShared.title)}</h2>
        <p>${bankUiShared.entries.length} shared name${bankUiShared.entries.length === 1 ? "" : "s"} arrived in this link. Preview: <strong>${bankEscapeHtml(bankUiShared.entries.slice(0, 8).map(e => e.name).join(", "))}</strong>${bankUiShared.entries.length > 8 ? "…" : ""}</p>
        <p class="bank-note">Adding copies them into this browser only. Duplicates already in your bank are skipped.</p>
        <div class="bank-actions"><button type="button" class="bank-btn primary" data-bank-action="import-shared">Add to my bank</button>
        <button type="button" class="bank-btn" data-bank-action="dismiss-shared">Dismiss</button></div>`;
    } else { sharedBox.hidden = true; sharedBox.innerHTML = ""; }
  }

  const list = bankEl("#bank-list");
  if (list) {
    if (!total) {
      list.innerHTML = `<li class="bank-empty"><strong>Your bank is empty.</strong>
        <span>Star names in any generator, add one manually above, or import a CSV, JSON, Markdown or text list. Start with <a href="/elf-name-generator/">elf names</a>, <a href="/tavern-name-generator/">tavern names</a> or the <a href="/tools/">DM tools</a>.</span></li>`;
    } else if (!entries.length) {
      list.innerHTML = `<li class="bank-empty"><strong>No names match this view.</strong><span>Clear the search or choose another collection/status.</span></li>`;
    } else {
      list.innerHTML = entries.map(e => {
        const collection = bankCollectionById(state, e.collectionId);
        return `<li class="bank-entry${e.used ? " used" : ""}" data-id="${bankEscapeHtml(e.id)}">
          <div class="bank-entry-head">
            <strong class="bank-entry-name">${bankEscapeHtml(e.name)}</strong>
            <span class="bank-pill">${bankEscapeHtml(collection.name)}</span>
            ${e.used ? '<span class="bank-pill muted">Used</span>' : ""}
          </div>
          <div class="bank-entry-grid">
            <label>Collection<select data-bank-field="collectionId">${bankCollectionOptions(e.collectionId, false)}</select></label>
            <label>Tags<input data-bank-field="tags" value="${bankEscapeHtml(e.tags.join(", "))}" placeholder="innkeeper, ally, session-4"></label>
            <label class="bank-note-field">Note<textarea data-bank-field="note" rows="2" placeholder="Who they are, where the party met them, what they want">${bankEscapeHtml(e.note)}</textarea></label>
          </div>
          <div class="bank-entry-meta">
            ${e.source ? `<span>${e.sourceUrl ? `<a href="${bankEscapeHtml(e.sourceUrl)}">${bankEscapeHtml(e.source)}</a>` : bankEscapeHtml(e.source)}</span>` : ""}
            <span>Saved ${new Date(e.createdAt).toLocaleDateString()}</span>
          </div>
          <div class="bank-actions">
            <button type="button" class="bank-btn small" data-bank-action="copy-entry" data-id="${bankEscapeHtml(e.id)}">Copy</button>
            <button type="button" class="bank-btn small" data-bank-action="toggle-used" data-id="${bankEscapeHtml(e.id)}">${e.used ? "Mark unused" : "Mark used"}</button>
            <button type="button" class="bank-btn small danger" data-bank-action="delete-entry" data-id="${bankEscapeHtml(e.id)}">Delete</button>
          </div>
        </li>`;
      }).join("");
    }
  }

  const drawn = state.bank.entries.find(e => e.id === state.bank.lastDrawnId);
  const drawBox = bankEl("#bank-draw-result");
  if (drawBox) {
    drawBox.innerHTML = drawn
      ? `<span class="bank-draw-label">Tonight's draw</span><strong>${bankEscapeHtml(drawn.name)}</strong>
         <span>${bankEscapeHtml(bankCollectionById(state, drawn.collectionId).name)}${drawn.note ? ` · ${bankEscapeHtml(drawn.note)}` : ""}</span>`
      : `<span class="bank-draw-label">Session mode</span><strong>Draw an unused name</strong><span>Perfect when the party asks for a guard, innkeeper or harbourmaster you never planned.</span>`;
  }

  const toolButton = bankEl('[data-bank-action="import-tools"]');
  if (toolButton) {
    let count = 0;
    try { const cards = JSON.parse(localStorage.getItem("dndnamer.tools.saved.v1") || "[]"); count = Array.isArray(cards) ? cards.length : 0; } catch (err) { count = 0; }
    toolButton.disabled = !count;
    toolButton.textContent = count ? `Import ${count} saved DM tool card${count === 1 ? "" : "s"}` : "No saved DM tool cards found";
  }
  bankRenderSavedBarExtras();
}
function bankAfterChange(message, withUndo) {
  bankPersist();
  bankSyncExternal();
  bankRenderPage();
  if (message) bankStatus(message, withUndo);
}
function bankPrint(entries) {
  const area = bankEl("#bank-print-area");
  if (!area) return;
  const state = bankState();
  const groups = new Map();
  for (const e of entries) {
    const name = bankCollectionById(state, e.collectionId).name;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(e);
  }
  area.innerHTML = `<h1>DnD Namer — Saved Name Bank</h1><p>${entries.length} names · printed ${new Date().toLocaleDateString()}</p>` +
    [...groups.entries()].map(([collection, list]) => `<h2>${bankEscapeHtml(collection)}</h2><ul>${
      list.map(e => `<li><strong>${bankEscapeHtml(e.name)}</strong>${e.used ? " (used)" : ""}${e.note ? ` — ${bankEscapeHtml(e.note)}` : ""}${e.tags.length ? ` · ${bankEscapeHtml(e.tags.map(t => "#" + t).join(" "))}` : ""}</li>`).join("")
    }</ul>`).join("");
  document.body.classList.add("bank-printing");
  window.print();
  setTimeout(() => document.body.classList.remove("bank-printing"), 500);
  bankTrack("bank_export", { format: "print", count: entries.length });
}

export function bankInitUI() {
  if (bankUiReady || typeof document === "undefined") return;
  bankUiReady = true;
  const state = bankState();
  if (state) bankNormalizeState(state);

  // Shared collection arriving by URL.
  try {
    const shared = new URLSearchParams(location.search).get("share");
    if (shared) bankUiShared = bankDecodeShare(shared);
  } catch (err) {
    bankUiShared = null;
    setTimeout(() => bankStatus("That share link could not be read. Ask for a fresh link or a JSON export."), 0);
  }

  document.addEventListener("click", async e => {
    const button = e.target.closest("[data-bank-action]");
    if (!button || button.disabled) return;
    const action = button.dataset.bankAction, id = button.dataset.id;
    const currentState = bankState();
    if (!currentState) return;

    if (action === "share-all") {
      await bankShareEntries(currentState.bank.entries, "Saved name bank", "saved_bar");
    } else if (action === "share-view") {
      const title = bankUiFilters.collectionId === "all" ? "Saved name bank"
        : `${bankCollectionById(currentState, bankUiFilters.collectionId).name} names`;
      await bankShareEntries(bankCurrentEntries(), title, "bank_page");
    } else if (action === "copy-view") {
      const entries = bankCurrentEntries();
      if (!entries.length) bankStatus("Nothing in this view to copy.");
      else { await bankCopyText(bankToText(entries)); bankStatus(`Copied ${entries.length} names.`); bankTrack("bank_export", { format: "copy", count: entries.length }); }
    } else if (action === "export-csv" || action === "export-markdown" || action === "export-json") {
      const entries = bankCurrentEntries();
      if (!entries.length) { bankStatus("Nothing in this view to export."); return; }
      const stamp = new Date().toISOString().slice(0, 10);
      if (action === "export-csv") bankDownload(`dndnamer-name-bank-${stamp}.csv`, bankToCsv(currentState, entries), "text/csv;charset=utf-8");
      if (action === "export-markdown") bankDownload(`dndnamer-name-bank-${stamp}.md`, bankToMarkdown(currentState, entries), "text/markdown;charset=utf-8");
      if (action === "export-json") bankDownload(`dndnamer-name-bank-${stamp}.json`, bankToJson(currentState, entries), "application/json;charset=utf-8");
      bankTrack("bank_export", { format: action.replace("export-", ""), count: entries.length });
      bankStatus(`Exported ${entries.length} names. Keep the file somewhere safe — it is your backup.`);
    } else if (action === "print-view") {
      const entries = bankCurrentEntries();
      if (!entries.length) bankStatus("Nothing in this view to print."); else bankPrint(entries);
    } else if (action === "filter-collection") {
      bankUiFilters.collectionId = bankUiFilters.collectionId === id ? "all" : id;
      const select = bankEl("#bank-filter-collection"); if (select) select.value = bankUiFilters.collectionId;
      bankRenderPage();
    } else if (action === "make-active") {
      currentState.bank.activeCollectionId = id;
      bankAfterChange(`Stars will now land in ${bankCollectionById(currentState, id).name}.`);
    } else if (action === "rename-collection") {
      const collection = bankCollectionById(currentState, id);
      const name = window.prompt("Rename collection", collection.name);
      if (name == null) return;
      if (bankRenameCollection(currentState, id, name)) bankAfterChange(`Collection renamed to ${bankCleanText(name, 60)}.`);
      else bankStatus("That name is empty or already used by another collection.");
    } else if (action === "delete-collection") {
      const collection = bankCollectionById(currentState, id);
      const count = currentState.bank.entries.filter(entry => entry.collectionId === id).length;
      if (!window.confirm(`Delete the ${collection.name} collection? Its ${count} names move to ${currentState.bank.collections.find(c => c.id !== id).name}; no names are deleted.`)) return;
      bankDeleteCollection(currentState, id);
      if (bankUiFilters.collectionId === id) bankUiFilters.collectionId = "all";
      bankAfterChange(`Deleted ${collection.name}; its names were moved, not deleted.`);
    } else if (action === "copy-entry") {
      const entry = currentState.bank.entries.find(item => item.id === id);
      if (entry) { await bankCopyText(entry.name); bankStatus(`Copied “${entry.name}”.`); }
    } else if (action === "toggle-used") {
      const entry = currentState.bank.entries.find(item => item.id === id);
      if (entry) { bankUpdateEntry(currentState, id, { used: !entry.used }); bankAfterChange(entry.used ? `“${entry.name}” is ready to use again.` : `“${entry.name}” marked used.`); }
    } else if (action === "delete-entry") {
      const index = currentState.bank.entries.findIndex(item => item.id === id);
      const removed = bankRemoveEntry(currentState, id);
      if (removed) {
        bankUiLastDeleted = { entry: removed, index };
        bankAfterChange(`Deleted “${removed.name}”.`, true);
      }
    } else if (action === "undo-delete") {
      if (bankUiLastDeleted && bankRestoreEntry(currentState, bankUiLastDeleted.entry, bankUiLastDeleted.index)) {
        const name = bankUiLastDeleted.entry.name;
        bankUiLastDeleted = null;
        bankAfterChange(`Restored “${name}”.`);
      }
    } else if (action === "draw") {
      const pool = bankFilterEntries(currentState, { collectionId: currentState.bank.sessionCollectionId, status: "unused", sort: "newest" });
      const drawn = bankDrawUnused(pool);
      if (!drawn) { bankStatus("No unused names in that collection. Add more or reset used names."); return; }
      currentState.bank.lastDrawnId = drawn.id;
      bankPersist(); bankRenderPage();
      bankStatus(`Drew “${drawn.name}”. Copy it, or mark it used and draw the next.`);
      bankTrack("bank_draw", { collection: currentState.bank.sessionCollectionId === "all" ? "all" : "collection", pool_size: pool.length });
    } else if (action === "draw-used-next") {
      const drawn = currentState.bank.entries.find(item => item.id === currentState.bank.lastDrawnId);
      if (drawn) bankUpdateEntry(currentState, drawn.id, { used: true });
      const pool = bankFilterEntries(currentState, { collectionId: currentState.bank.sessionCollectionId, status: "unused", sort: "newest" });
      const next = bankDrawUnused(pool);
      currentState.bank.lastDrawnId = next ? next.id : "";
      bankAfterChange(next ? `Marked used. Next draw: “${next.name}”.` : "Marked used. No unused names remain in that collection.");
    } else if (action === "copy-draw") {
      const drawn = currentState.bank.entries.find(item => item.id === currentState.bank.lastDrawnId);
      if (drawn) { await bankCopyText(drawn.name); bankStatus(`Copied “${drawn.name}”.`); }
      else bankStatus("Draw a name first.");
    } else if (action === "reset-used") {
      const entries = bankFilterEntries(currentState, { collectionId: currentState.bank.sessionCollectionId, status: "all" });
      entries.forEach(entry => { entry.used = false; });
      bankAfterChange(`Reset ${entries.length} names to unused.`);
    } else if (action === "import-shared") {
      if (!bankUiShared) return;
      const result = bankMergeEntries(currentState, bankUiShared.entries);
      bankUiShared = null;
      history.replaceState(null, "", location.pathname);
      bankTrack("bank_import", { source: "share_link", added: result.added, duplicates: result.duplicates });
      bankAfterChange(`Added ${result.added} shared names${result.duplicates ? `; skipped ${result.duplicates} duplicates` : ""}.`);
    } else if (action === "dismiss-shared") {
      bankUiShared = null;
      history.replaceState(null, "", location.pathname);
      bankRenderPage();
    } else if (action === "import-tools") {
      let cards = [];
      try { cards = JSON.parse(localStorage.getItem("dndnamer.tools.saved.v1") || "[]"); } catch (err) { cards = []; }
      const inputs = (Array.isArray(cards) ? cards : []).map(card => ({
        name: card.title, collectionName: "DM Tools", note: card.text,
        tags: [bankCleanText(card.tool, 30).toLowerCase()].filter(Boolean),
        source: `${bankCleanText(card.tool, 40) || "DM"} tool card`, sourceUrl: "/tools/",
      }));
      const result = bankMergeEntries(currentState, inputs);
      bankTrack("bank_import", { source: "dm_tools", added: result.added, duplicates: result.duplicates });
      bankAfterChange(`Imported ${result.added} DM tool cards${result.duplicates ? `; skipped ${result.duplicates} duplicates` : ""}. Original cards remain in the tools.`);
    } else if (action === "clear-bank") {
      if (!currentState.bank.entries.length) { bankStatus("The bank is already empty."); return; }
      if (!window.confirm(`Delete all ${currentState.bank.entries.length} saved names from this browser? Export JSON first if you may want them back.`)) return;
      currentState.bank.entries = [];
      currentState.bank.lastDrawnId = "";
      bankUiLastDeleted = null;
      bankSyncSaved(currentState);
      bankTrack("bank_clear", {});
      bankAfterChange("Bank cleared from this browser. Collections were kept.");
    }
  });

  document.addEventListener("change", async e => {
    const currentState = bankState();
    if (!currentState) return;
    if (e.target.id === "saved-collection") {
      currentState.bank.activeCollectionId = e.target.value;
      bankAfterChange(`Stars will now land in ${bankCollectionById(currentState, e.target.value).name}.`);
      return;
    }
    if (e.target.id === "bank-filter-collection") { bankUiFilters.collectionId = e.target.value; bankRenderPage(); return; }
    if (e.target.id === "bank-filter-status") { bankUiFilters.status = e.target.value; bankRenderPage(); return; }
    if (e.target.id === "bank-sort") { bankUiFilters.sort = e.target.value; bankRenderPage(); return; }
    if (e.target.id === "bank-session-collection") {
      currentState.bank.sessionCollectionId = e.target.value;
      bankPersist(); bankRenderPage(); return;
    }
    if (e.target.id === "bank-import-file") {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const inputs = bankParseImport(await file.text(), file.name);
        if (!inputs.length) { bankStatus("No names found in that file. Use a Name Bank JSON/CSV export or one name per line."); return; }
        const result = bankMergeEntries(currentState, inputs);
        bankTrack("bank_import", { source: "file", added: result.added, duplicates: result.duplicates });
        bankAfterChange(`Imported ${result.added} names from ${file.name}${result.duplicates ? `; skipped ${result.duplicates} duplicates` : ""}.`);
      } catch (err) {
        bankStatus("That file could not be read as JSON, CSV, Markdown or plain text.");
      } finally { e.target.value = ""; }
      return;
    }
    const field = e.target.closest("[data-bank-field]");
    if (field) {
      const item = field.closest(".bank-entry");
      if (!item) return;
      const patch = { [field.dataset.bankField]: field.value };
      if (bankUpdateEntry(currentState, item.dataset.id, patch)) bankAfterChange("Saved.");
      else bankStatus("That change could not be saved.");
    }
  });

  document.addEventListener("input", e => {
    if (e.target.id === "bank-search") {
      bankUiFilters.query = e.target.value;
      bankRenderPage();
      const search = bankEl("#bank-search");
      if (search && document.activeElement !== search) search.focus();
    }
  });

  document.addEventListener("submit", e => {
    const currentState = bankState();
    if (!currentState) return;
    if (e.target.id === "bank-add-form") {
      e.preventDefault();
      const data = new FormData(e.target);
      const result = bankAddEntry(currentState, {
        name: data.get("name"), collectionId: data.get("collectionId"),
        note: data.get("note"), tags: data.get("tags"), source: "Added manually",
      });
      if (result.added) {
        currentState.bank.activeCollectionId = result.entry.collectionId;
        e.target.reset();
        bankTrack("bank_add", { source: "manual", bank_size_after: currentState.bank.entries.length });
        bankAfterChange(`Saved “${result.entry.name}” to ${bankCollectionById(currentState, result.entry.collectionId).name}.`);
      } else if (result.reason === "duplicate") bankStatus(`“${result.entry.name}” is already in ${bankCollectionById(currentState, result.entry.collectionId).name}.`);
      else if (result.reason === "full") bankStatus(`The bank holds ${BANK_MAX_ENTRIES} names. Export and clear old names before adding more.`);
      else bankStatus("Enter a name first.");
    }
    if (e.target.id === "bank-collection-form") {
      e.preventDefault();
      const data = new FormData(e.target);
      const result = bankAddCollection(currentState, data.get("name"));
      if (result.collection) {
        currentState.bank.activeCollectionId = result.collection.id;
        bankUiFilters.collectionId = result.collection.id;
        e.target.reset();
        bankTrack("bank_collection_create", { collections_after: currentState.bank.collections.length });
        bankAfterChange(result.added ? `Created ${result.collection.name}. Stars will land there.` : `${result.collection.name} already exists; stars will land there.`);
      } else bankStatus("Enter a collection name first.");
    }
  });

  bankRenderPage();
  bankRenderSavedBarExtras();
}
