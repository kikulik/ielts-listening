#!/usr/bin/env node
/* How predictable reading tests are. Tests 1–30 share one mould: Passage 1 the history of an
   invention with True / False / Not Given first, Passage 2 a lettered passage that opens with
   headings or "which paragraph", Passage 3 a debate with multiple choice and Yes / No / Not Given.
   From test 31 on each test has its own plan (docs/AUTHORING-READING.md, "Variety"). This prints
   how each passage of the tests named is built and what repeats.
     node tools/variety-reading.cjs            all tests
     node tools/variety-reading.cjs 31-40      a range; exits 1 if a test in it breaks a rule */
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'data', 'reading');
const MOULD_END = 30;
const pad = n => String(n).padStart(2, '0');
const LIMIT = {
  'ONE WORD ONLY': '1W', 'ONE WORD AND/OR A NUMBER': '1W#', 'NO MORE THAN TWO WORDS': '2W',
  'NO MORE THAN TWO WORDS AND/OR A NUMBER': '2W#', 'NO MORE THAN THREE WORDS': '3W', 'NO MORE THAN THREE WORDS AND/OR A NUMBER': '3W#'
};

const kind = g => (g.type === 'gap' ? g.layout + (g.options ? '+box' : '') : g.type === 'match' ? g.style : g.type === 'tfng' ? (g.mode === 'YES' ? 'ynng' : 'tfng') : g.type);
const shape = p => `${p.letters ? 'A-Z ' : ''}${p.groups.map(kind).join(' + ')}`;
const detail = p => `${p.letters ? 'A-Z ' : ''}${p.groups.map(g => `${kind(g)}${g.limit ? `(${LIMIT[g.limit]})` : ''} ${g.to - g.from + 1}`).join(' + ')}`;
const key = p => `${p.n}: ${shape(p)}`;

/* The habits of tests 1–30 that a learner answers from. */
const HABIT = {
  1: p => !p.letters && kind(p.groups[0]) === 'tfng' && p.groups.slice(1).every(g => g.type === 'gap'),
  2: () => false,
  3: p => !p.letters && kind(p.groups[0]) === 'mcq' && kind(p.groups[1]) === 'ynng'
};

const allIds = () => fs.readdirSync(DIR).filter(f => /^\d\d\.json$/.test(f)).map(f => Number(f.slice(0, 2))).sort((a, b) => a - b);
const load = n => JSON.parse(fs.readFileSync(path.join(DIR, `${pad(n)}.json`), 'utf8'));
function named(arg) {
  if (!arg) return allIds();
  const [a, b = a] = arg.split('-').map(Number);
  return allIds().filter(n => n >= a && n <= b);
}

/* What is wrong with one new test: `seen` maps a passage's build to the test that used it first. */
function faultsOf(t, prev, seen) {
  const out = [];
  for (const p of t.parts) {
    const first = seen[key(p)];
    if (HABIT[p.n](p) || first <= MOULD_END) out.push(`test ${t.id} passage ${p.n}: built like tests 1-${MOULD_END} (${shape(p)})`);
    else if (first) out.push(`test ${t.id} passage ${p.n}: the same tasks in the same order as test ${first} (${shape(p)})`);
    else seen[key(p)] = t.id;
  }
  const limits = t.parts.flatMap(p => p.groups).filter(g => g.limit).map(g => g.limit);
  if (limits.length > 1 && new Set(limits).size < 2) out.push(`test ${t.id}: every completion task has the same word limit`);
  const opener = kind(t.parts[0].groups[0]);
  if (prev && prev.id > MOULD_END && kind(prev.parts[0].groups[0]) === opener) out.push(`test ${t.id}: opens with ${opener}, like test ${prev.id}`);
  return out;
}

function main() {
  const tests = named(process.argv[2]).map(load);
  const seen = {};
  for (const n of allIds().filter(n => n <= MOULD_END)) for (const p of load(n).parts) seen[key(p)] = seen[key(p)] || n;
  const faults = [];
  const count = {};
  tests.forEach((t, i) => {
    console.log(`Reading ${t.id}`);
    for (const p of t.parts) console.log(`  P${p.n}  ${p.topic}\n      ${detail(p)}`);
    for (const g of t.parts.flatMap(p => p.groups)) count[kind(g)] = (count[kind(g)] || 0) + 1;
    if (t.id > MOULD_END) faults.push(...faultsOf(t, tests[i - 1], seen));
  });
  console.log(`\nTasks in these ${tests.length} tests: ${Object.entries(count).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')}`);
  if (faults.length) {
    console.log(`\n${faults.map(f => `REPEAT  ${f}`).join('\n')}`);
    process.exit(1);
  }
  console.log('\nNo passage built like the old tests, and no two alike.');
}

main();
