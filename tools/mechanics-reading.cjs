#!/usr/bin/env node
/* How mechanical the questions of a reading test are. A completion task is too easy when its
   sentences are the passage's sentences with a word taken out, when the answers lie in one
   sentence after another, and when the tasks walk through the passage a third at a time
   (docs/AUTHORING-READING.md, "Mechanics"). For every task this prints where its answers lie in
   the passage (0–100), whether they are in passage order (* = not), and for typed answers how many
   of the question's words are the passage's own.
   Tests 41 on are held to the exam's own figures instead (Cambridge IELTS 16–21, measured;
   "From test 41" in the guide): notes, summaries and flow-charts in passage order, and questions
   that keep about as many of the passage's words as the exam's do, neither more nor fewer.
     node tools/mechanics-reading.cjs 7        reading test 07; exits 1 if it breaks a rule
     node tools/mechanics-reading.cjs 1-40     a range
     node tools/mechanics-reading.cjs          all tests */
const fs = require('fs');
const path = require('path');
const M = require('../js/markup.js');

const DIR = path.join(__dirname, '..', 'data', 'reading');
const EXAM_FROM = 41;         // from this test on, the exam's own figures
/* overlap: most of a task's words that may be found in the sentences holding its answers
   beside:  most of a test's gaps that may have the passage's own word beside them
   stride:  most of a task's answers that may lie in the sentence after the one before
   span:    least share of the passage that a completion task of four or more answers covers
   floor:   least share of the words of a test's completion tasks that are the passage's own
   order:   notes, summaries and flow-charts take their answers in the order of the passage
   scatter: some such task is out of order, and the tasks do not take the passage a part at a time */
const OWN = { overlap: 0.3, beside: 0.15, stride: 0.5, span: 0.12, floor: 0, order: false, scatter: true };
const EXAM = { overlap: 0.4, beside: 0.15, stride: 0.67, span: 0.12, floor: 0.1, order: true, scatter: false };
const rulesFor = id => (id >= EXAM_FROM ? EXAM : OWN);
const STOP = new Set(('the a an of to in on at by for with from and or but as is are was were be been being it its this that these those ' +
  'which who whom whose he she they his her their not no than then so such had has have do did does can could would should may might will ' +
  'into over under about after before when while where also only more most very each one two there what how why if up out off them him we ' +
  'our you your i many much some any all both other another same own between through during against without within per').split(' '));
const pad = n => String(n).padStart(2, '0');
const stem = w => w.replace(/(ations?|ments?|ing|ed|es|s|ly)$/, '');
const tokens = s => s.toLowerCase().replace(/[^a-z' -]/g, ' ').split(/[\s-]+/).filter(w => w.length > 2 && !STOP.has(w)).map(stem);
/* Names cannot be paraphrased, so they do not count as copied words. */
const names = s => new Set([...s.matchAll(/(?<=[a-z,;:'’] )[A-Z][A-Za-z]+/g)].map(m => stem(m[0].toLowerCase())));
const kindOf = g => (g.type === 'gap' ? g.layout + (g.options ? '+box' : '') : g.type === 'match' ? g.style : g.type === 'tfng' ? (g.mode === 'YES' ? 'ynng' : 'tfng') : g.type);
const typed = g => g.type === 'gap' && !g.options;
const inOrder = g => g.type === 'tfng' || g.type === 'mcq' || g.style === 'endings' || (g.type === 'gap' && ['sentences', 'short'].includes(g.layout));
/* In the exam these too follow the passage; a table is read row by row and a diagram by position. */
const examOrder = g => g.type === 'gap' && ['notes', 'summary', 'flow'].includes(g.layout);

/* q -> { sentence, index, at, text, pos } for the first marker of each question; pos is 0–1 through the passage. */
function locate(part) {
  const out = {}, total = part.paras.reduce((n, p) => n + M.plain(p).length, 0);
  let before = 0, index = 0;
  for (const para of part.paras) {
    let plain = '';
    const marks = [];
    for (const piece of M.split(para, M.MARK)) {
      if (typeof piece !== 'string') marks.push({ q: piece.n, text: piece.text, start: plain.length });
      plain += typeof piece === 'string' ? piece : piece.text;
    }
    for (const m of plain.matchAll(/[^.!?]+(?:[.!?]+['’)]*\s*|$)/g)) {
      for (const k of marks) {
        if (k.start >= m.index && k.start < m.index + m[0].length && !out[k.q]) out[k.q] = { sentence: m[0], index, at: k.start - m.index, text: k.text, pos: (before + k.start) / total };
      }
      index += 1;
    }
    before += plain.length;
  }
  return out;
}

/* Every gap of a completion task with the words of its row: [{ q, before, after }]. */
function gapRows(g) {
  const rows = g.layout === 'table' ? g.table.slice(1).map(r => r.join(' ; ')) : g.rows;
  return rows.flatMap(row => M.gaps(row).map(q => {
    const [before, after] = row.split(`{${q}}`).map(s => s.replace(M.GAP, ' '));
    return { q, before, after };
  }));
}

/* One gap against the sentence that holds its answer: the share of the row's words that are the
   sentence's, and whether the word just before or just after the gap is the same as in the passage. */
function compare(gap, where) {
  const skip = names(where.sentence);
  const have = new Set(tokens(where.sentence));
  const before = tokens(gap.before).filter(w => !skip.has(w)), after = tokens(gap.after).filter(w => !skip.has(w));
  const words = before.concat(after);
  const pBefore = tokens(where.sentence.slice(0, where.at)), pAfter = tokens(where.sentence.slice(where.at + where.text.length));
  const beside = (before.length && before[before.length - 1] === pBefore[pBefore.length - 1]) || (after.length && after[0] === pAfter[0]);
  return { q: gap.q, shared: words.filter(w => have.has(w)).length, words: words.length, beside: Boolean(beside) };
}

/* What one task looks like under the rules R: { label, faults, gaps, beside, shared, words, lo, hi, mixed }. */
function describe(g, where, R) {
  const qs = Array.from({ length: g.to - g.from + 1 }, (_, i) => g.from + i).filter(q => where[q]);
  const pos = qs.map(q => where[q].pos), lo = Math.min(...pos), hi = Math.max(...pos);
  const ordered = pos.every((x, i) => i === 0 || x >= pos[i - 1]);
  const name = `${kindOf(g)} ${g.from}-${g.to}`, faults = [];
  let note = '', beside = [], shared = 0, words = 0;
  if (typed(g)) {
    const rows = gapRows(g).filter(x => where[x.q]).map(x => compare(x, where[x.q]));
    shared = rows.reduce((n, x) => n + x.shared, 0);
    words = rows.reduce((n, x) => n + x.words, 0);
    const share = shared / Math.max(1, words);
    beside = rows.filter(x => x.beside).map(x => x.q);
    const sents = qs.map(q => where[q].index).sort((a, b) => a - b);
    const stride = sents.filter((s, i) => i > 0 && s - sents[i - 1] <= 1).length / Math.max(1, sents.length - 1);
    note = `  words shared ${Math.round(share * 100)}%${beside.length ? `, same word beside gap ${beside.join(', ')}` : ''}`;
    if (share > R.overlap) faults.push(`${name}: ${Math.round(share * 100)}% of its words are the passage's own (at most ${R.overlap * 100}%); say it in other words`);
    if (qs.length >= 4 && stride > R.stride) faults.push(`${name}: its answers lie in one sentence after another; take them from further apart`);
    if (qs.length >= 4 && hi - lo < R.span) faults.push(`${name}: all its answers are in ${Math.round((hi - lo) * 100)}% of the passage (at least ${R.span * 100}%)`);
  }
  if (R.order && examOrder(g) && !ordered) faults.push(`${name}: its answers are not in the order of the passage, as they are in the exam`);
  const label = `${name} [${Math.round(lo * 100)}-${Math.round(hi * 100)}${ordered ? '' : '*'}]${note}`;
  return { label, faults, gaps: typed(g) ? qs.length : 0, beside, shared, words, lo, hi, mixed: !ordered && g.type === 'gap' && !inOrder(g) };
}

function faultsOf(test, print) {
  const faults = [], all = [], R = rulesFor(test.id);
  for (const p of test.parts) {
    const where = locate(p);
    const tasks = p.groups.map(g => describe(g, where, R));
    print(`  P${p.n}  ${tasks.map(t => t.label).join('\n      ')}`);
    faults.push(...tasks.flatMap(t => t.faults));
    if (R.scatter && tasks.every((t, i) => i === 0 || tasks[i - 1].hi <= t.lo + 0.03)) faults.push(`passage ${p.n}: the tasks walk through the passage one part at a time; let at least one range over all of it`);
    all.push(...tasks);
  }
  const gaps = all.reduce((n, t) => n + t.gaps, 0), beside = all.flatMap(t => t.beside);
  const kept = all.reduce((n, t) => n + t.shared, 0) / Math.max(1, all.reduce((n, t) => n + t.words, 0));
  if (gaps && beside.length / gaps > R.beside) faults.push(`questions ${beside.join(', ')}: the word beside the gap is the word beside the answer in the passage (at most ${R.beside * 100}% of gaps)`);
  if (gaps && R.scatter && !all.some(t => t.mixed)) faults.push('no notes, table, flow-chart, summary or diagram has its answers out of passage order');
  if (gaps && kept < R.floor) faults.push(`its completion tasks keep only ${Math.round(kept * 100)}% of the passage's words (the exam about 18%, at least ${R.floor * 100}%); leave a word or two to find the place by`);
  if (R.floor) print(`  completion tasks keep ${Math.round(kept * 100)}% of the passage's words (the exam: about 18%)`);
  return faults.map(f => `test ${test.id} ${f}`);
}

function main() {
  const ids = fs.readdirSync(DIR).filter(f => /^\d\d\.json$/.test(f)).map(f => Number(f.slice(0, 2))).sort((a, b) => a - b);
  const [a, b = a] = (process.argv[2] || `${ids[0]}-${ids[ids.length - 1]}`).split('-').map(Number);
  const faults = [];
  for (const n of ids.filter(i => i >= a && i <= b)) {
    console.log(`Reading ${n}`);
    faults.push(...faultsOf(JSON.parse(fs.readFileSync(path.join(DIR, `${pad(n)}.json`), 'utf8')), console.log));
  }
  if (faults.length) {
    console.log(`\n${faults.map(f => `MECHANICAL  ${f}`).join('\n')}`);
    process.exit(1);
  }
  console.log('\nNo task repeats the passage or walks through it sentence by sentence; tests 41 on keep to the exam\'s figures.');
}

main();
