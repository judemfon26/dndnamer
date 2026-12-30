// Builds the standalone Cloudflare Worker bundle for DnD Namer Discord bot
// directly from lib/generate.js so all 89+ traditions stay permanently in sync.
// Usage: node scripts/build-discord-worker.mjs [outFile]
import fs from "node:fs";
import path from "node:path";
import { RACES } from "../lib/generate.js";
import { buildCompactRacesObject } from "./build-foundry.mjs";

export function buildDiscordWorkerSource() {
  const genSrc = fs
    .readFileSync(path.resolve("lib/generate.js"), "utf8")
    .replace(/^import .*$/gm, "")
    .replace(/^export const RACES = .*$/m, "")
    .replace(/^export /gm, "")
    .trim();

  const compactRaces = JSON.stringify(buildCompactRacesObject());
  const totalCount = Object.keys(RACES).length;

  return `// DnD Namer Discord Interactions Worker — auto-generated (${totalCount} traditions)
// Do not edit by hand; regenerate via: node scripts/build-discord-worker.mjs
const RACES = ${compactRaces};

${genSrc}

const SITE = "https://dndnamer.com";
const utm = (campaign) =>
  \`\${SITE}/?utm_source=discord&utm_medium=bot&utm_campaign=\${campaign}\`;
const cultureUrl = (key) =>
  \`\${SITE}/\${key.replaceAll("_", "-")}-name-generator/?utm_source=discord&utm_medium=bot&utm_campaign=name\`;

const ALL_KEYS = Object.keys(RACES);
const PLACE_KEYS = ALL_KEYS.filter((k) => !!RACES[k]?.sep);
const CULTURES = ALL_KEYS.filter((k) => !RACES[k]?.sep);
const label = (key) => RACES[key]?.label ?? key;
const clampCount = (n) => Math.min(20, Math.max(1, Math.floor(n) || 5));
const seed = (opts) => opts.seed ?? \`\${Date.now()}-\${Math.random()}\`;

function nameList(key, gender, count, opts) {
  const g = gender === "any" ? null : (gender ?? null);
  const names = generateSet(key, g, seed(opts), count);
  const title = \`\${label(key)}\${g ? \` (\${g})\` : ""} names\`;
  return {
    embeds: [{
      title,
      description: names.map((n, i) => \`\${i + 1}. **\${n}**\`).join("\\n"),
      color: 0xd4a017,
      footer: { text: "DnD Namer — real phonetics across " + ALL_KEYS.length + " traditions" },
      url: cultureUrl(key),
    }],
    names,
  };
}

const NPC_ROLES = [
  "innkeeper", "blacksmith", "guard captain", "merchant", "priest",
  "thief", "bard", "farmer", "noble", "hermit", "sailor", "scholar",
  "apothecary", "cartographer", "mercenary", "courier"
];
const NPC_HOOKS = [
  "owes a debt to the wrong guild",
  "collects maps of places that do not exist",
  "never removes their left glove",
  "quietly funds the local orphanage with smuggled coin",
  "recognizes one party member from a dream",
  "is hiding a stolen signet ring in their boot",
  "refuses to speak after sunset",
  "keeps a ledger of every lie told in this tavern",
  "was once an adventurer who left their party behind",
  "has an urgent letter meant for someone who died yesterday",
  "sells rumours that always turn out half-true",
  "is secretly reporting to a rival faction"
];

function handle(input) {
  const { command, subcommand, options = {}, guildId = "dm", userId = "user", bank } = input;
  switch (command) {
    case "name": {
      const raw = String(options.culture ?? "elf").toLowerCase().trim().replaceAll("-", "_");
      const culture = RACES[raw] ? raw : ALL_KEYS.find((k) => label(k).toLowerCase() === raw);
      if (!culture) return { content: "Unknown tradition. Start typing in the culture field or run \`/cultures\`.", ephemeral: true };
      return nameList(culture, options.gender, clampCount(options.count), options);
    }
    case "tavern":
    case "guild":
    case "city":
    case "ship":
    case "kingdom":
      return nameList(command, null, clampCount(options.count), options);
    case "npc": {
      const raw = options.culture ? String(options.culture).toLowerCase().trim().replaceAll("-", "_") : null;
      const culture = raw && RACES[raw] && !RACES[raw].sep
        ? raw
        : CULTURES[Math.floor(Math.random() * CULTURES.length)];
      const g = options.gender === "any" ? null : (options.gender ?? null);
      const [name] = generateSet(culture, g, seed(options), 1);
      const role = options.role ?? NPC_ROLES[Math.floor(Math.random() * NPC_ROLES.length)];
      const hook = NPC_HOOKS[Math.floor(Math.random() * NPC_HOOKS.length)];
      return {
        embeds: [{
          title: \`\${name} — \${label(culture)} \${role}\`,
          description: \`Hook: \${hook}.\`,
          color: 0xd4a017,
          footer: { text: "DnD Namer NPC — save it with /bank save" },
          url: cultureUrl(culture),
        }],
        names: [name],
      };
    }
    case "cultures": {
      const cList = CULTURES.map((k) => \`\\\`\${k}\\\`\`).join(", ");
      const pList = PLACE_KEYS.map((k) => \`\\\`\${k}\\\`\`).join(", ");
      return {
        content: \`**\${CULTURES.length} character traditions:** \${cList}\\n\\n**\${PLACE_KEYS.length} place & item traditions (also usable in /name):** \${pList}\`,
        ephemeral: true,
      };
    }
    case "bank": {
      if (!bank) return { content: "Bank unavailable right now — try again in a moment.", ephemeral: true };
      const scope = guildId === "dm" ? \`user:\${userId}\` : \`guild:\${guildId}\`;
      if (subcommand === "save") {
        const name = String(options.name ?? "").trim().slice(0, 80);
        if (!name) return { content: "Give me a name to save.", ephemeral: true };
        const added = bank.save(scope, { name, note: String(options.note ?? "").slice(0, 200), by: userId });
        return { content: added ? \`Saved **\${name}** to this server's name bank.\` : \`**\${name}** is already in the bank.\`, ephemeral: true };
      }
      if (subcommand === "list") {
        const rows = bank.list(scope);
        return {
          content: rows.length
            ? \`**Name bank (\${rows.length})**\\n\` + rows.slice(0, 40).map((r, i) => \`\${i + 1}. **\${r.name}**\${r.note ? \` — \${r.note}\` : ""}\`).join("\\n")
            : "Bank is empty. Save one with \`/bank save\`.",
          ephemeral: true,
        };
      }
      if (subcommand === "remove") {
        const ok = bank.remove(scope, String(options.name ?? ""));
        return { content: ok ? "Removed from the bank." : "Not found in the bank.", ephemeral: true };
      }
      if (subcommand === "export") {
        const rows = bank.list(scope);
        const md = rows.map((r) => \`- \${r.name}\${r.note ? \` — \${r.note}\` : ""}\`).join("\\n");
        return { content: rows.length ? "\`\`\`md\\n" + md.slice(0, 1900) + "\\n\`\`\`" : "Bank is empty.", ephemeral: true };
      }
      return { content: "Use \`/bank save\`, \`/bank list\`, \`/bank remove\`, or \`/bank export\`.", ephemeral: true };
    }
    case "about":
      return {
        embeds: [{
          title: "DnD Namer — Fantasy Name Generator Bot",
          description:
            \`Generate authentic fantasy names from documented phonetics across **\${ALL_KEYS.length} traditions** (\${CULTURES.length} character cultures + \${PLACE_KEYS.length} place & item generators).\\n\\n\` +
            \`**Commands:**\\n\` +
            \`• \\\`/name\\\` — roll names for any of the \${ALL_KEYS.length} traditions (autocomplete supported)\\n\` +
            \`• \\\`/npc\\\` — instant NPC with race, role & story hook\\n\` +
            \`• \\\`/tavern\\\`, \\\`/guild\\\`, \\\`/city\\\`, \\\`/ship\\\`, \\\`/kingdom\\\` — instant worldbuilding names\\n\` +
            \`• \\\`/bank save | list | remove | export\\\` — shared server campaign name bank\\n\` +
            \`• \\\`/cultures\\\` — list every supported tradition\\n\\n\` +
            \`[Full Generators](\${utm("about")}) · [Privacy](\${SITE}/privacy/) · [Terms](\${SITE}/terms/)\`,
          color: 0xd4a017,
          footer: { text: "Free, no signup, slash commands only — never reads channel messages." },
        }],
        ephemeral: true,
      };
    default:
      return { content: "Unknown command. Try \`/about\` or \`/name\`.", ephemeral: true };
  }
}

function cultureChoices(query = "") {
  const q = query.toLowerCase().trim();
  const ordered = [...CULTURES, ...PLACE_KEYS];
  return ordered
    .filter((k) => !q || k.includes(q) || k.replaceAll("_", " ").includes(q) || label(k).toLowerCase().includes(q))
    .slice(0, 25)
    .map((k) => ({ name: label(k), value: k }));
}

const hexToBytes = (hex) => {
  const clean = String(hex || "").trim();
  if (!/^[0-9a-fA-F]+$/.test(clean) || clean.length % 2) return null;
  return Uint8Array.from(clean.match(/../g).map((b) => parseInt(b, 16)));
};

async function verifySignature(publicKeyHex, signatureHex, timestamp, bodyText) {
  const keyBytes = hexToBytes(publicKeyHex);
  const sigBytes = hexToBytes(signatureHex);
  if (!keyBytes || keyBytes.length !== 32 || !sigBytes || sigBytes.length !== 64 || !timestamp) return false;
  try {
    const key = await crypto.subtle.importKey("raw", keyBytes, { name: "Ed25519" }, false, ["verify"]);
    const data = new TextEncoder().encode(timestamp + bodyText);
    return await crypto.subtle.verify("Ed25519", key, sigBytes, data);
  } catch { return false; }
}

function parseOptions(options = []) {
  const out = {}; let subcommand = null;
  for (const o of options) {
    if (o.type === 1) { subcommand = o.name; Object.assign(out, parseOptions(o.options).options); }
    else out[o.name] = o.value;
  }
  return { subcommand, options: out };
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });
const reply = (r) => json({
  type: 4,
  data: {
    ...(r.content ? { content: r.content.slice(0, 2000) } : {}),
    ...(r.embeds ? { embeds: r.embeds } : {}),
    ...(r.ephemeral ? { flags: 64 } : {}),
  },
});

async function withBank(env, scope, fn) {
  if (!env.BANK) return null;
  let rows = [];
  try { rows = JSON.parse((await env.BANK.get(scope)) || "[]"); } catch { rows = []; }
  const before = JSON.stringify(rows);
  const bank = {
    save: (_s, entry) => {
      if (rows.some((r) => r.name.toLowerCase() === entry.name.toLowerCase())) return false;
      if (rows.length >= 500) return false;
      rows.push({ ...entry, at: new Date().toISOString() });
      return true;
    },
    list: () => [...rows],
    remove: (_s, name) => {
      const i = rows.findIndex((r) => r.name.toLowerCase() === name.toLowerCase());
      if (i < 0) return false;
      rows.splice(i, 1);
      return true;
    },
  };
  const result = fn(bank);
  if (JSON.stringify(rows) !== before) await env.BANK.put(scope, JSON.stringify(rows));
  return result;
}

async function handleInteraction(interaction, env) {
  if (interaction.type === 1) return json({ type: 1 });
  const data = interaction.data || {};
  if (interaction.type === 4) {
    const focused = (data.options || []).find((o) => o.focused);
    return json({ type: 8, data: { choices: cultureChoices(focused?.value || "") } });
  }
  if (interaction.type !== 2) return json({ error: "unsupported interaction type" }, 400);
  const { subcommand, options } = parseOptions(data.options);
  const guildId = interaction.guild_id || "dm";
  const userId = interaction.member?.user?.id || interaction.user?.id || "user";
  const input = { command: data.name, subcommand, options, guildId, userId };
  if (data.name === "bank") {
    const scope = guildId === "dm" ? \`user:\${userId}\` : \`guild:\${guildId}\`;
    const result = await withBank(env, scope, (bank) => handle({ ...input, bank }));
    if (!result) return reply({ content: "Name bank storage is temporarily unavailable. Generators all work — try /name.", ephemeral: true });
    return reply(result);
  }
  return reply(handle(input));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/") {
      return json({
        service: "DnD Namer Discord interactions",
        site: SITE,
        traditions: ALL_KEYS.length,
        cultures: CULTURES.length,
        places: PLACE_KEYS.length,
        bank_enabled: !!env.BANK,
        commands: ["/name", "/npc", "/tavern", "/guild", "/city", "/ship", "/kingdom", "/cultures", "/bank", "/about"],
      });
    }
    if (request.method !== "POST") return json({ error: "method not allowed" }, 405);
    const body = await request.text();
    const ok = await verifySignature(
      env.DISCORD_PUBLIC_KEY,
      request.headers.get("x-signature-ed25519"),
      request.headers.get("x-signature-timestamp"),
      body,
    );
    if (!ok) return new Response("invalid request signature", { status: 401 });
    let interaction;
    try { interaction = JSON.parse(body); } catch { return json({ error: "bad json" }, 400); }
    return handleInteraction(interaction, env);
  },
};
`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = process.argv[2] || "/tmp/dndnamer-discord-worker.js";
  const src = buildDiscordWorkerSource();
  fs.writeFileSync(out, src);
  console.log(`wrote ${out} (${src.length} bytes, ${Object.keys(RACES).length} traditions)`);
}
