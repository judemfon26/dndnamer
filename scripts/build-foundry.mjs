// Deterministic Foundry module packaging: dist/foundry/module.json + dndnamer.zip
// Zip contains top-level dndnamer/ folder (Foundry install convention).
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib";
const SRC="foundry/dndnamer";
const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc32=b=>{let c=0xffffffff;for(const x of b)c=crcTable[(c^x)&0xff]^(c>>>8);return (c^0xffffffff)>>>0};
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)])}
export function buildFoundry(outDir){
  const files=walk(SRC); const locals=[],centrals=[]; let offset=0;
  for(const f of files){
    const name="dndnamer/"+path.relative(SRC,f).split(path.sep).join("/");
    const data=fs.readFileSync(f), comp=zlib.deflateRawSync(data,{level:9}), crc=crc32(data), nb=Buffer.from(name);
    const lh=Buffer.alloc(30); lh.writeUInt32LE(0x04034b50,0); lh.writeUInt16LE(20,4); lh.writeUInt16LE(0x0800,6);
    lh.writeUInt16LE(8,8); lh.writeUInt16LE(0,10); lh.writeUInt16LE(0x21,12); // 1980-01-01 deterministic
    lh.writeUInt32LE(crc,14); lh.writeUInt32LE(comp.length,18); lh.writeUInt32LE(data.length,22); lh.writeUInt16LE(nb.length,26);
    locals.push(lh,nb,comp);
    const ch=Buffer.alloc(46); ch.writeUInt32LE(0x02014b50,0); ch.writeUInt16LE(20,4); ch.writeUInt16LE(20,6);
    ch.writeUInt16LE(0x0800,8); ch.writeUInt16LE(8,10); ch.writeUInt16LE(0,12); ch.writeUInt16LE(0x21,14);
    ch.writeUInt32LE(crc,16); ch.writeUInt32LE(comp.length,20); ch.writeUInt32LE(data.length,24);
    ch.writeUInt16LE(nb.length,28); ch.writeUInt32LE(offset,42); centrals.push(ch,nb);
    offset+=30+nb.length+comp.length;
  }
  const cd=Buffer.concat(centrals), eo=Buffer.alloc(22);
  eo.writeUInt32LE(0x06054b50,0); eo.writeUInt16LE(files.length,8); eo.writeUInt16LE(files.length,10);
  eo.writeUInt32LE(cd.length,12); eo.writeUInt32LE(offset,16);
  const zip=Buffer.concat([...locals,cd,eo]);
  const dir=path.join(outDir,"foundry"); fs.mkdirSync(dir,{recursive:true});
  fs.copyFileSync(path.join(SRC,"module.json"),path.join(dir,"module.json"));
  fs.writeFileSync(path.join(dir,"dndnamer.zip"),zip);
  const manifest=JSON.parse(fs.readFileSync(path.join(SRC,"module.json"),"utf8"));
  return {files:files.length,zip_bytes:zip.length,version:manifest.version};
}
if(import.meta.url===`file://${process.argv[1]}`) console.log(buildFoundry(process.argv[2]||"dist"));
