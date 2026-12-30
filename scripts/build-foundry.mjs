// Deterministic Foundry module packaging: syncs engine.js from lib/generate.js
// then packages dist/foundry/module.json + dndnamer.zip (top-level dndnamer/ folder).
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { RACES } from "../lib/generate.js";

const SRC = "foundry/dndnamer";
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
function walk(d) {
  return fs
    .readdirSync(d, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
}

export function buildCompactRacesObject() {
  const out = {};
  for (const [k, R] of Object.entries(RACES)) {
    out[k] = {
      label: R.label,
      onset: R.onset,
      mid: R.mid,
      coda: R.coda,
      syl: R.syl,
      gendered: !!R.gendered,
      ...(R.female ? { female: R.female } : {}),
      ...(R.male ? { male: R.male } : {}),
      ...(R.sep ? { sep: R.sep } : {}),
      ...(R.fuse ? { fuse: true } : {}),
    };
  }
  return out;
}

export function buildEngineSource() {
  const genSrc = fs
    .readFileSync(path.resolve("lib/generate.js"), "utf8")
    .replace(/^import .*$/gm, "")
    .replace(/^export const RACES = .*$/m, "")
    .trim();
  const compact = JSON.stringify(buildCompactRacesObject());
  return (
    `// DnD Namer naming engine — auto-synced from lib/generate.js (${Object.keys(RACES).length} traditions).\n` +
    `// Do not edit by hand; updated automatically on build.\n` +
    `export const RACES = ${compact};\n\n` +
    genSrc +
    "\n"
  );
}

export function buildFoundry(outDir) {
  // Always keep foundry/dndnamer/scripts/engine.js synced with the live site's traditions.
  fs.writeFileSync(path.join(SRC, "scripts", "engine.js"), buildEngineSource());

  const files = walk(SRC);
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const f of files) {
    const name = "dndnamer/" + path.relative(SRC, f).split(path.sep).join("/");
    const data = fs.readFileSync(f);
    const comp = zlib.deflateRawSync(data, { level: 9 });
    const crc = crc32(data);
    const nb = Buffer.from(name);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0x0800, 6);
    lh.writeUInt16LE(8, 8);
    lh.writeUInt16LE(0, 10);
    lh.writeUInt16LE(0x21, 12); // 1980-01-01 deterministic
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
  eo.writeUInt16LE(files.length, 8);
  eo.writeUInt16LE(files.length, 10);
  eo.writeUInt32LE(cd.length, 12);
  eo.writeUInt32LE(offset, 16);
  const zip = Buffer.concat([...locals, cd, eo]);
  const dir = path.join(outDir, "foundry");
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(SRC, "module.json"), path.join(dir, "module.json"));
  fs.writeFileSync(path.join(dir, "dndnamer.zip"), zip);
  const manifest = JSON.parse(fs.readFileSync(path.join(SRC, "module.json"), "utf8"));
  return { files: files.length, zip_bytes: zip.length, version: manifest.version, traditions: Object.keys(RACES).length };
}
if (import.meta.url === `file://${process.argv[1]}`) console.log(buildFoundry(process.argv[2] || "dist"));
