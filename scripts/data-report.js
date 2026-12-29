#!/usr/bin/env node
// Data report v1 stats: reproducible phonetics analysis of every generator pool.
// Deterministic seeds, same generateSet the site ships. Output: JSON to stdout.
// Usage: node scripts/data-report.js > /tmp/dndnamer-data-report.json
import { RACES, generateSet } from "../lib/generate.js";

export const DATA_REPORT_SAMPLE = 400;
const N = DATA_REPORT_SAMPLE;
const vowelGroups = n => (n.toLowerCase().match(/[aeiouy]+/g) || []).length;
export function computeDataReport() {
const rows = [];
for (const [key, R] of Object.entries(RACES)) {
  const names = generateSet(key, "neutral", key + "datareport", N);
  const lens = names.map(n => n.length);
  const ends = {}, firsts = {};
  for (const n of names) {
    const e = n.slice(-2).toLowerCase(); ends[e] = (ends[e] || 0) + 1;
    const f = n[0].toLowerCase(); firsts[f] = (firsts[f] || 0) + 1;
  }
  const topEnd = Object.entries(ends).sort((a, b) => b[1] - a[1])[0];
  const letters = names.join("").toLowerCase().replace(/[^a-z]/g, "");
  const vowels = (letters.match(/[aeiou]/g) || []).length;
  rows.push({
    key, label: R.label, genre: R.genre || [], compound: !!R.sep,
    gendered: !!R.gendered, sample: names.length,
    avgLen: +(lens.reduce((a, b) => a + b, 0) / lens.length).toFixed(2),
    minLen: Math.min(...lens), maxLen: Math.max(...lens),
    avgSyllables: +(names.reduce((a, n) => a + vowelGroups(n), 0) / names.length).toFixed(2),
    vowelPct: +(100 * vowels / letters.length).toFixed(1),
    firstLetters: Object.keys(firsts).length,
    topEnding: "-" + topEnd[0], topEndingPct: +(100 * topEnd[1] / names.length).toFixed(1),
    distinctEndings: Object.keys(ends).length,
    examples: names.slice(0, 5),
  });
}
const avg = f => +(rows.reduce((a, r) => a + f(r), 0) / rows.length).toFixed(2);
return {
  generated: "2026-12-29", samplePerGenerator: N, generators: rows.length,
  totals: {
    namesAnalysed: rows.reduce((a, r) => a + r.sample, 0),
    avgLen: avg(r => r.avgLen), avgSyllables: avg(r => r.avgSyllables),
    avgVowelPct: avg(r => r.vowelPct),
    gendered: rows.filter(r => r.gendered).length,
    compound: rows.filter(r => r.compound).length,
  },
  rows: rows.sort((a, b) => b.avgLen - a.avgLen),
};
}

export function dataReportCsv(report) {
  const head = "generator,label,compound,gendered,sample,avg_length,avg_syllables,vowel_pct,first_letters,top_ending,top_ending_pct";
  const lines = report.rows.map(r => [r.key, r.label, r.compound, r.gendered, r.sample, r.avgLen, r.avgSyllables, r.vowelPct, r.firstLetters, r.topEnding, r.topEndingPct].join(","));
  return [head, ...lines].join("\n") + "\n";
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(computeDataReport(), null, 1));
}
