// Builds a deterministic Fantasy Grounds Unity extension (fantasygrounds/DnDNamer.ext)
// synced to all 89+ naming traditions in lib/generate.js.
// Forge-compliant: only .xml, .lua, .txt, .md files inside a standard zip archive (.ext).
// Usage: node scripts/build-fantasygrounds.mjs
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { RACES } from "../lib/generate.js";

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (b) => {
  let c = 0xffffffff;
  for (const x of b) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

function luaStr(s) {
  return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n") + '"';
}
function luaArr(arr) {
  return "{" + (arr || []).map(luaStr).join(",") + "}";
}
function luaNumArr(arr) {
  return "{" + (arr || []).join(",") + "}";
}

function buildLuaScript() {
  const entries = Object.entries(RACES).map(([k, R]) => {
    const parts = [
      `label=${luaStr(R.label)}`,
      `onset=${luaArr(R.onset)}`,
      `mid=${luaArr(R.mid)}`,
      `coda=${luaArr(R.coda)}`,
      `syl=${luaNumArr(R.syl)}`,
      `gendered=${R.gendered ? "true" : "false"}`,
    ];
    if (R.female) parts.push(`female=${luaArr(R.female)}`);
    if (R.male) parts.push(`male=${luaArr(R.male)}`);
    if (R.sep) parts.push(`sep=${luaStr(R.sep)}`);
    if (R.fuse) parts.push(`fuse=true`);
    return `  [${luaStr(k)}]={${parts.join(",")}}`;
  });

  const keys = Object.keys(RACES);
  const charKeys = keys.filter((k) => !RACES[k].sep);
  const placeKeys = keys.filter((k) => !!RACES[k].sep);

  return `-- DnD Namer for Fantasy Grounds Unity (CoreRPG / 5E / PF2E) — v1.0.0
-- Auto-synced from https://dndnamer.com (${keys.length} traditions: ${charKeys.length} cultures, ${placeKeys.length} places)
-- MIT License — Copyright (c) 2026 Jude Akpan (https://dndnamer.com)

local RACES = {
${entries.join(",\n")}
}

local CHAR_KEYS = ${luaArr(charKeys)}
local PLACE_KEYS = ${luaArr(placeKeys)}
local ALL_KEYS = ${luaArr(keys)}

local function pick(tbl)
  if not tbl or #tbl == 0 then return "" end
  return tbl[math.random(1, #tbl)]
end

local function isVowel(c)
  c = string.lower(c or "")
  return c == "a" or c == "e" or c == "i" or c == "o" or c == "u" or c == "y"
end

local function joinParts(a, b)
  if a == "" then return b end
  if b == "" then return a end
  local al = string.lower(string.sub(a, -1))
  local bf = string.lower(string.sub(b, 1, 1))
  if al == bf then return a .. string.sub(b, 2) end
  if isVowel(al) and isVowel(bf) and #a > 2 then
    return string.sub(a, 1, -2) .. b
  end
  return a .. b
end

local function titleCase(w)
  if not w or #w == 0 then return "" end
  return string.upper(string.sub(w, 1, 1)) .. string.lower(string.sub(w, 2))
end

local function pronounceable(n)
  local s = string.lower(n)
  -- No triple repeated chars
  for i = 1, #s - 2 do
    local c = string.sub(s, i, i)
    if c == string.sub(s, i + 1, i + 1) and c == string.sub(s, i + 2, i + 2) then
      return false
    end
  end
  -- Must contain a vowel
  if not string.find(s, "[aeiouy]") then return false end
  -- At least one vowel in first 4 characters
  if not string.find(string.sub(s, 1, 4), "[aeiouy]") then return false end
  -- No 4+ consonants in a row
  if string.find(s, "[bcdfghjklmnpqrstvwxz][bcdfghjklmnpqrstvwxz][bcdfghjklmnpqrstvwxz][bcdfghjklmnpqrstvwxz]") then
    return false
  end
  -- No 3+ pure vowels in a row
  if string.find(s, "[aeiou][aeiou][aeiou]") then return false end
  -- No immediate 2-char repeat (e.g. "thethe")
  for i = 1, #s - 3 do
    if string.sub(s, i, i + 1) == string.sub(s, i + 2, i + 3) then return false end
  end
  -- No stem echo
  if #s > 6 and string.sub(s, 1, 4) == string.sub(s, -4) then return false end
  return true
end

local function generateCompound(R)
  for _ = 1, 60 do
    local syl = pick(R.syl)
    local words = { titleCase(pick(R.onset)) }
    for _ = 1, syl - 2 do
      table.insert(words, titleCase(pick(R.mid)))
    end
    table.insert(words, titleCase(pick(R.coda)))
    if string.lower(words[1]) ~= string.lower(words[#words]) then
      local ok = true
      for _, w in ipairs(words) do
        if #w < 3 or #w > 11 or not pronounceable(w) then ok = false break end
      end
      if ok then
        if R.fuse then
          local seamBad = false
          for i = 2, #words do
            if string.lower(string.sub(words[i - 1], -1)) == string.lower(string.sub(words[i], 1, 1)) then
              seamBad = true
              break
            end
          end
          if not seamBad then
            local f = words[1]
            for i = 2, #words do f = f .. string.lower(words[i]) end
            if #f <= 14 then return f end
          end
        else
          local joined = table.concat(words, R.sep)
          if #joined <= 24 then return joined end
        end
      end
    end
  end
  return nil
end

function generateOne(raceKey, gender)
  local R = RACES[raceKey]
  if not R then return nil end
  if R.sep then return generateCompound(R) end
  for _ = 1, 60 do
    local syl = pick(R.syl)
    local n = pick(R.onset)
    for _ = 1, syl - 2 do
      n = joinParts(n, pick(R.mid))
    end
    local tail
    if R.gendered and gender == "female" then tail = pick(R.female)
    elseif R.gendered and gender == "male" then tail = pick(R.male)
    else tail = pick(R.coda) end
    n = titleCase(joinParts(n, tail))
    if #n >= 4 and #n <= 12 and pronounceable(n) then return n end
  end
  return nil
end

function generateSet(raceKey, gender, count)
  local out = {}
  local seen = {}
  local tries = 0
  local limit = count * 80
  while #out < count and tries < limit do
    tries = tries + 1
    local n = generateOne(raceKey, gender)
    if n and not seen[n] then
      seen[n] = true
      table.insert(out, n)
    end
  end
  return out
end

local function resolveKey(raw)
  if not raw or raw == "" then return "elf" end
  local low = string.lower(raw)
  if RACES[low] then return low end
  local k = low:gsub("%-", "_")
  if RACES[k] then return k end
  local k2 = low:gsub("_", "-")
  if RACES[k2] then return k2 end
  for _, key in ipairs(ALL_KEYS) do
    if string.lower(RACES[key].label) == low then return key end
  end
  return nil
end

local function sendPrivate(text)
  if ChatManager and ChatManager.SystemMessage then
    ChatManager.SystemMessage(text)
  else
    Comm.addChatMessage({ font = "systemfont", text = text })
  end
end

local function parseAndRun(sParams, broadcast)
  local tokens = {}
  for w in string.gmatch(sParams or "", "%S+") do
    table.insert(tokens, w)
  end
  if #tokens == 0 then
    onHelpCommand()
    return
  end
  local first = string.lower(tokens[1])
  if first == "help" then onHelpCommand() return end
  if first == "list" or first == "cultures" then onListCommand() return end

  local key = resolveKey(first)
  if not key then
    sendPrivate("DnD Namer: unknown tradition '" .. tokens[1] .. "'. Type /dndlist to see all " .. #ALL_KEYS .. " traditions.")
    return
  end

  local gender = nil
  local count = 6
  for i = 2, #tokens do
    local t = string.lower(tokens[i])
    local num = tonumber(t)
    if num then
      count = math.max(1, math.min(20, math.floor(num)))
    elseif t == "female" or t == "f" then
      gender = "female"
    elseif t == "male" or t == "m" then
      gender = "male"
    end
  end

  local names = generateSet(key, gender, count)
  local heading = RACES[key].label .. (gender and (" (" .. gender .. ")") or "") .. " names: "
  local msg = heading .. table.concat(names, ", ")
  if broadcast then
    Comm.deliverChatMessage({ font = "narratorfont", text = "[DnD Namer] " .. msg })
  else
    sendPrivate("[DnD Namer] " .. msg)
  end
end

function onNameCommand(sCommand, sParams)
  parseAndRun(sParams, false)
end

function onPostCommand(sCommand, sParams)
  parseAndRun(sParams, true)
end

function onListCommand()
  sendPrivate("DnD Namer (" .. #CHAR_KEYS .. " cultures): " .. table.concat(CHAR_KEYS, ", "))
  sendPrivate("DnD Namer (" .. #PLACE_KEYS .. " places/items): " .. table.concat(PLACE_KEYS, ", "))
end

function onHelpCommand()
  sendPrivate("DnD Namer v1.0.0 (" .. #ALL_KEYS .. " traditions — https://dndnamer.com)")
  sendPrivate("  /dndname <tradition> [male|female] [count] — generate privately (e.g. /dndname tiefling female 8)")
  sendPrivate("  /dndpost <tradition> [male|female] [count] — post names to table chat")
  sendPrivate("  /dndlist — list all " .. #ALL_KEYS .. " character & place traditions")
end

function onInit()
  math.randomseed(os.time())
  Comm.registerSlashHandler("dndname", onNameCommand)
  Comm.registerSlashHandler("dndpost", onPostCommand)
  Comm.registerSlashHandler("dndlist", onListCommand)
  Comm.registerSlashHandler("dndhelp", onHelpCommand)
end
`;
}

function buildExtensionXml() {
  const n = Object.keys(RACES).length;
  return `<?xml version="1.0" encoding="iso-8859-1"?>
<root version="3.3" release="1">
  <properties>
    <name>Feature: DnD Namer — Fantasy Name Generator</name>
    <version>1.0.0</version>
    <author>Jude Akpan (DnD Namer)</author>
    <description>Generate authentic fantasy and RPG names across ${n} documented traditions directly in chat (/dndname, /dndpost, /dndlist). 100% offline, CoreRPG compatible.</description>
    <ruleset>
      <name>CoreRPG</name>
    </ruleset>
  </properties>
  <announcement text="DnD Namer v1.0.0 loaded (${n} traditions) — type /dndname elf or /dndhelp in chat." font="emotefont" />
  <base>
    <script name="DnDNamer" file="scripts/dndnamer.lua" />
  </base>
</root>
`;
}

function makeZip(fileMap) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  const entries = Object.entries(fileMap).sort(([a], [b]) => a.localeCompare(b));
  for (const [name, content] of entries) {
    const data = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");
    const comp = zlib.deflateRawSync(data, { level: 9 });
    const crc = crc32(data);
    const nb = Buffer.from(name);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0x0800, 6);
    lh.writeUInt16LE(8, 8);
    lh.writeUInt16LE(0, 10);
    lh.writeUInt16LE(0x21, 12);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(comp.length, 18);
    lh.writeUInt32LE(data.length, 22);
    lh.writeUInt16LE(nb.length, 26);
    locals.push(lh, nb, comp);

    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt16LE(8, 10);
    ch.writeUInt16LE(0, 12);
    ch.writeUInt16LE(0x21, 14);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(comp.length, 20);
    ch.writeUInt32LE(data.length, 24);
    ch.writeUInt16LE(nb.length, 28);
    ch.writeUInt32LE(offset, 42);
    centrals.push(ch, nb);
    offset += 30 + nb.length + comp.length;
  }
  const cd = Buffer.concat(centrals);
  const eo = Buffer.alloc(22);
  eo.writeUInt32LE(0x06054b50, 0);
  eo.writeUInt16LE(entries.length, 8);
  eo.writeUInt16LE(entries.length, 10);
  eo.writeUInt32LE(cd.length, 12);
  eo.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, eo]);
}

const outDir = path.resolve("fantasygrounds");
fs.mkdirSync(outDir, { recursive: true });
const files = {
  "extension.xml": buildExtensionXml(),
  "scripts/dndnamer.lua": buildLuaScript(),
  "README.md": `# DnD Namer for Fantasy Grounds Unity (v1.0.0)\n\nGenerate authentic fantasy & RPG names across ${Object.keys(RACES).length} documented traditions right in Fantasy Grounds chat (CoreRPG, D&D 5E, Pathfinder 2E, and any CoreRPG-based ruleset).\n\n## Slash Commands\n- \`/dndname <tradition> [male|female] [count]\` — generate privately (only you see the result)\n- \`/dndpost <tradition> [male|female] [count]\` — broadcast generated names to the whole table\n- \`/dndlist\` — list all ${Object.keys(RACES).length} supported character & place traditions\n- \`/dndhelp\` — quick command reference\n\n## Privacy & License\n100% offline — zero network requests, zero tracking. MIT License.\nFull web generators, name meanings, and guides: https://dndnamer.com\n`,
  "LICENSE.txt": fs.readFileSync(path.resolve("foundry/dndnamer/LICENSE"), "utf8"),
};

const extBuf = makeZip(files);
const extPath = path.join(outDir, "DnDNamer.ext");
fs.writeFileSync(extPath, extBuf);
fs.writeFileSync(path.join(outDir, "extension.xml"), files["extension.xml"]);
fs.mkdirSync(path.join(outDir, "scripts"), { recursive: true });
fs.writeFileSync(path.join(outDir, "scripts", "dndnamer.lua"), files["scripts/dndnamer.lua"]);
console.log(`Built ${extPath} (${extBuf.length} bytes, ${Object.keys(RACES).length} traditions)`);
