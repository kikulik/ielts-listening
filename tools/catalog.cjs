#!/usr/bin/env node
/* Writes the lists on the home screen:
   data/catalog.json          each listening test's id, its four topics, and its length in minutes
                              (from the recorded audio, plus the pauses and 2 minutes to check)
   data/reading-catalog.json  each reading test's id and the titles of its three passages (60 minutes)
     node tools/catalog.cjs */
const fs = require('fs');
const path = require('path');
const { steps } = require('../js/timeline.js');
const { partWords } = require('../tests/checks/structure.cjs');

const ROOT = path.join(__dirname, '..');
const CHECK_MIN = 2;
const READING_MIN = 60;
const WPM = 150;
const pad = n => String(n).padStart(2, '0');

function durations(id) {
  const p = path.join(ROOT, 'audio', pad(id), 'index.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
}

/* Recorded length when the audio exists, otherwise an estimate from the word count. */
function minutes(test) {
  const d = durations(test.id);
  const waits = steps(test).filter(s => s.kind === 'wait').reduce((t, s) => t + s.sec, 0);
  const audio = d
    ? Object.values(d).reduce((t, f) => t + f.sec, 0)
    : test.parts.reduce((t, p) => t + (partWords(p) / WPM) * 60 + 40, 0);
  return Math.round((audio + waits) / 60 + CHECK_MIN);
}

const LISTS = [
  { dir: path.join(ROOT, 'data', 'tests'), out: path.join(ROOT, 'data', 'catalog.json'), minutes },
  { dir: path.join(ROOT, 'data', 'reading'), out: path.join(ROOT, 'data', 'reading-catalog.json'), minutes: () => READING_MIN }
];

const tests = list => (fs.existsSync(list.dir) ? fs.readdirSync(list.dir) : []).filter(f => /^\d\d\.json$/.test(f)).sort()
  .map(f => JSON.parse(fs.readFileSync(path.join(list.dir, f), 'utf8')));
const build = list => tests(list).map(t => ({ id: t.id, topics: t.parts.map(p => p.topic), minutes: list.minutes(t) }));
const sign = t => `${t.id}:${t.topics.join('|')}`;

/* For the checker: each list must hold every test with its current topics. */
function stale() {
  for (const list of LISTS) {
    const name = path.relative(ROOT, list.out);
    if (!fs.existsSync(list.out)) return `${name} is missing`;
    const have = JSON.parse(fs.readFileSync(list.out, 'utf8')).map(sign).join('\n');
    const want = tests(list).map(t => sign({ id: t.id, topics: t.parts.map(p => p.topic) })).join('\n');
    if (have !== want) return `${name} is out of date`;
  }
  return '';
}

if (require.main === module) {
  for (const list of LISTS) {
    const rows = build(list);
    fs.writeFileSync(list.out, `${JSON.stringify(rows, null, 1)}\n`);
    console.log(`${path.relative(ROOT, list.out)}: ${rows.length} tests, ${rows.reduce((t, x) => t + x.minutes, 0)} minutes in all`);
  }
}

module.exports = { stale };
