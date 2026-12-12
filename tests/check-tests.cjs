#!/usr/bin/env node
/* Checks every listening test in data/tests/ and every reading test in data/reading/ (or the
   ones named) and stops the build on any error.
     node tests/check-tests.cjs          all tests
     node tests/check-tests.cjs 7 12     listening tests 07 and 12 only
     node tests/check-tests.cjs r3       reading test 03 only */
const fs = require('fs');
const path = require('path');
const S = require('../js/score.js');
const { checkTest } = require('./checks/structure.cjs');
const { checkGroups, checkKey } = require('./checks/groups.cjs');
const { checkPace } = require('./checks/pace.cjs');
const { checkReading } = require('./checks/reading.cjs');

const DATA = path.join(__dirname, '..', 'data');
const pad = n => String(n).padStart(2, '0');

function listening(test, id, r) {
  r.words = checkTest(test, id, r) || [];
  if (Array.isArray(test.parts)) test.parts.forEach(p => p && p.n && checkGroups(p, r));
  if (!r.errors.length) checkKey(test, r);
  if (!r.errors.length) checkPace(test, r);
}

function reading(test, id, r) {
  r.words = checkReading(test, id, r) || [];
  if (!r.errors.length) checkKey(S.prepare(test), r);
}

const KINDS = {
  listening: { dir: path.join(DATA, 'tests'), name: 'Test', check: listening },
  reading: { dir: path.join(DATA, 'reading'), name: 'Reading', check: reading }
};

function report(name) {
  const errors = [], warnings = [];
  return { name, errors, warnings, err: m => errors.push(m), warn: m => warnings.push(m) };
}

function checkFile({ kind, file }) {
  const id = Number(path.basename(file, '.json'));
  const r = report(`${KINDS[kind].name} ${pad(id)}`);
  let test;
  try {
    test = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    r.err(`not valid JSON: ${e.message}`);
    return r;
  }
  KINDS[kind].check(test, id, r);
  return r;
}

const all = kind => (fs.existsSync(KINDS[kind].dir) ? fs.readdirSync(KINDS[kind].dir) : [])
  .filter(f => /^\d\d\.json$/.test(f)).sort().map(f => ({ kind, file: path.join(KINDS[kind].dir, f) }));

/* "7" is listening test 07; "r7" is reading test 07. */
function files(args) {
  if (!args.length) return [...all('listening'), ...all('reading')];
  return args.map(a => {
    const kind = /^r/i.test(a) ? 'reading' : 'listening';
    return { kind, file: path.join(KINDS[kind].dir, `${pad(Number(a.replace(/^r/i, '')))}.json`) };
  });
}

function main() {
  const list = files(process.argv.slice(2));
  if (!list.length) { console.error('No tests found in data/'); process.exit(1); }
  let bad = 0;
  for (const item of list) {
    if (!fs.existsSync(item.file)) { console.log(`${path.relative(DATA, item.file)}  missing`); bad += 1; continue; }
    const r = checkFile(item);
    const words = (r.words || []).filter(Boolean).join('/');
    console.log(`${r.name}  ${r.errors.length ? `${r.errors.length} error(s)` : 'ok'}  words ${words}`);
    r.errors.forEach(e => console.log(`   ERROR ${e}`));
    r.warnings.forEach(w => console.log(`   warn  ${w}`));
    if (r.errors.length) bad += 1;
  }
  if (!process.argv[2]) {
    const why = require('../tools/catalog.cjs').stale();
    if (why) { console.log(`ERROR ${why}: run node tools/catalog.cjs`); bad += 1; }
    for (const f of require('./checks/figure.cjs').unused(KINDS.reading.dir)) { console.log(`ERROR img/reading/${f} is not used by any reading test`); bad += 1; }
  }
  console.log(bad ? `\n${bad} problem(s).` : `\nAll ${list.length} test(s) pass.`);
  process.exit(bad ? 1 : 0);
}

main();
