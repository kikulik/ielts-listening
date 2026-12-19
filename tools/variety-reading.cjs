#!/usr/bin/env node
/* How predictable reading tests are. The first version of tests 1–30 shared one mould: Passage 1
   the history of an invention with True / False / Not Given first, Passage 3 a debate with
   multiple choice and Yes / No / Not Given. Every test now has its own plan
   (docs/AUTHORING-READING.md, "Variety"). This prints how each passage of the tests named is
   built, and fails if one is built like the old mould or like another test, if a test opens with
   the same task as the one before it, or has no picture or fewer than six kinds of task.
   Tests 41 on follow the exam's own frame instead (Cambridge IELTS 16–21, measured; "From test
   41" in the guide), which does repeat itself: they fail if they leave its lengths, its number
   of tasks or its kinds of task, or if two of them are built alike in all three passages.
     node tools/variety-reading.cjs            all tests
     node tools/variety-reading.cjs 31-40      a range */
const fs = require('fs');
const path = require('path');
const M = require('../js/markup.js');
const { wordCount } = require('../tests/checks/structure.cjs');

const DIR = path.join(__dirname, '..', 'data', 'reading');
const MIN_KINDS = 6;
const EXAM_FROM = 41;
/* The exam's frame: words in a passage and in a test, kinds of task in a test, tasks in Passage 1. */
const EXAM = { passage: [750, 960], test: [2440, 2760], kinds: [5, 8], first: [2, 3] };
const within = (n, [lo, hi]) => n >= lo && n <= hi;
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

const hasPicture = t => t.parts.some(p => p.figure || p.groups.some(g => g.layout === 'diagram'));

/* A test in the exam's frame: its measures, and no earlier such test built the same throughout. */
function examFaults(t, earlier) {
  const out = [], words = t.parts.map(p => p.paras.reduce((n, x) => n + wordCount(M.plain(x)), 0));
  const total = words.reduce((a, b) => a + b, 0), kinds = new Set(t.parts.flatMap(p => p.groups).map(kind)).size;
  const build = x => x.parts.map(key).join(' / ');
  words.forEach((n, i) => { if (!within(n, EXAM.passage)) out.push(`test ${t.id} passage ${i + 1}: ${n} words (the exam ${EXAM.passage.join('-')}, usually about 870)`); });
  if (!within(total, EXAM.test)) out.push(`test ${t.id}: ${total} words in all (the exam ${EXAM.test.join('-')})`);
  if (!within(kinds, EXAM.kinds)) out.push(`test ${t.id}: ${kinds} kinds of task (the exam ${EXAM.kinds.join('-')})`);
  if (!within(t.parts[0].groups.length, EXAM.first)) out.push(`test ${t.id} passage 1: ${t.parts[0].groups.length} tasks (the exam two, sometimes three)`);
  const twin = earlier.find(x => build(x) === build(t));
  if (twin) out.push(`test ${t.id}: all three passages built as in test ${twin.id}`);
  return out;
}

/* What is wrong with one test: `seen` maps a passage's build to the first test that uses it. */
function faultsOf(t, prev, seen) {
  const out = [];
  for (const p of t.parts) {
    const first = seen[key(p)];
    if (HABIT[p.n](p)) out.push(`test ${t.id} passage ${p.n}: built like the old mould (${shape(p)})`);
    else if (first !== t.id) out.push(`test ${t.id} passage ${p.n}: the same tasks in the same order as test ${first} (${shape(p)})`);
  }
  const groups = t.parts.flatMap(p => p.groups);
  const limits = groups.filter(g => g.limit).map(g => g.limit);
  if (limits.length > 1 && new Set(limits).size < 2) out.push(`test ${t.id}: every completion task has the same word limit`);
  if (new Set(groups.map(kind)).size < MIN_KINDS) out.push(`test ${t.id}: fewer than ${MIN_KINDS} kinds of task`);
  if (!hasPicture(t)) out.push(`test ${t.id}: no picture (a diagram to label, or an illustration in a passage)`);
  const opener = kind(t.parts[0].groups[0]);
  if (prev && kind(prev.parts[0].groups[0]) === opener) out.push(`test ${t.id}: opens with ${opener}, like test ${prev.id}`);
  return out;
}

function main() {
  const ids = allIds(), tests = named(process.argv[2]).map(load);
  const seen = {};
  for (const n of ids) for (const p of load(n).parts) seen[key(p)] = seen[key(p)] || n;
  const faults = [];
  const count = {};
  for (const t of tests) {
    console.log(`Reading ${t.id}${hasPicture(t) ? '' : '   (no picture)'}`);
    for (const p of t.parts) console.log(`  P${p.n}  ${p.topic}\n      ${detail(p)}${p.figure ? ' + illustration' : ''}`);
    for (const g of t.parts.flatMap(p => p.groups)) count[kind(g)] = (count[kind(g)] || 0) + 1;
    if (t.id >= EXAM_FROM) faults.push(...examFaults(t, ids.filter(n => n >= EXAM_FROM && n < t.id).map(load)));
    else faults.push(...faultsOf(t, ids.includes(t.id - 1) ? load(t.id - 1) : null, seen));
  }
  console.log(`\nTasks in these ${tests.length} tests: ${Object.entries(count).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')}`);
  if (faults.length) {
    console.log(`\n${faults.map(f => `REPEAT  ${f}`).join('\n')}`);
    process.exit(1);
  }
  console.log('\nTests 1-40: no passage built like the old mould, no two alike, a picture in every test. Tests 41 on: within the exam\'s frame.');
}

main();
