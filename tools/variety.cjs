#!/usr/bin/env node
/* How predictable listening tests are. After many tests a learner notices habits and answers from
   them instead of from listening: every Part 1 a phone call with a form, the answer always the last
   thing said and always straight after "but", Part 4 always notes with ONE WORD ONLY. This prints
   those habits for each test named (docs/AUTHORING.md, "Variety") and the parts that two tests in
   the list build the same way.
   Tests 51 on are built like the exam itself, which does repeat its frame (Cambridge IELTS 16–21,
   measured; "From test 51" in the guide). For them this prints their measures beside the exam's
   and fails if one leaves the frame (tools/exam-listening.cjs), if two of them build both Part 2
   and Part 3 the same way, or if the tests listed repeat an answer word, a speaker's name or a
   right pair of letters too often.
     node tools/variety.cjs            all tests
     node tools/variety.cjs 31-40      a range: each test, and how they differ from each other */
const fs = require('fs');
const path = require('path');
const M = require('../js/markup.js');
const { EXAM_FROM, examFaults, measures, repeats } = require('./exam-listening.cjs');

const DIR = path.join(__dirname, '..', 'data', 'tests');
const pad = n => String(n).padStart(2, '0');
/* Words that announce "the first thing was wrong, here is the right one". */
const CUE = /\b(but|instead|now|actually|changed|used to|originally|last year|was going to|sorry|in the end)\b/i;
const WINDOW = 120;
/* Most a test may have: the first thirty tests averaged 0.49 (none under 0.25). */
const TARGET = { cue: 0.3 };
const SPELLED = /\b[A-Z](-[A-Z]){2,}\b/;
const LIMIT = {
  'ONE WORD ONLY': '1W', 'ONE WORD AND/OR A NUMBER': '1W#', 'NO MORE THAN TWO WORDS': '2W',
  'NO MORE THAN TWO WORDS AND/OR A NUMBER': '2W#', 'NO MORE THAN THREE WORDS': '3W', 'NO MORE THAN THREE WORDS AND/OR A NUMBER': '3W#'
};

const typedQs = part => new Set(part.groups.filter(g => g.type === 'gap' && !g.options).flatMap(g => {
  const qs = [];
  for (let q = g.from; q <= g.to; q++) qs.push(q);
  return qs;
}));

/* Every typed answer as { cue, end }: a correction word just before it; nothing but a few words after it in the turn. */
function answers(part) {
  const typed = typedQs(part), out = [];
  for (const sec of part.sections) {
    for (const [, line] of sec.lines) {
      for (const m of M.marks(line)) {
        if (!typed.has(m.q)) continue;
        const before = M.plain(line.slice(Math.max(0, m.at - WINDOW), m.at));
        const after = M.plain(line.slice(m.at + m.text.length + String(m.q).length + 5));
        out.push({ q: m.q, cue: CUE.test(before), end: (after.match(/[A-Za-z0-9]+/g) || []).length <= 3 });
      }
    }
  }
  return out;
}

const groupSign = g => {
  const what = g.type === 'gap' ? g.layout + (g.options ? '+box' : '') : g.type === 'map' ? g.kind : g.type;
  return `${what}${g.limit ? `(${LIMIT[g.limit]})` : ''}`;
};
const setting = ctx => (/phon|call/.test(ctx) ? 'phone' : /^part of a lecture/.test(ctx) ? 'lecture' : ctx.split(' ').slice(0, 4).join(' '));
const partSign = p => `${Object.keys(p.speakers).length}sp ${p.groups.map(groupSign).join(' + ')}`;

function report(test) {
  const all = test.parts.flatMap(answers);
  const share = k => (all.length ? all.filter(a => a[k]).length / all.length : 0);
  const mcq = test.parts.flatMap(p => p.groups.filter(g => g.type === 'mcq').flatMap(g => g.items));
  const letters = mcq.map(it => it.answer).sort().join('');
  const four = mcq.filter(it => it.options.length > 3).length;
  const q1 = test.parts[0].sections[0].lines.map(l => l[1]).find(t => t.includes('[[1|')) || '';
  return { id: test.id, cue: share('cue'), end: share('end'), typed: all.length, letters, four, spelledQ1: SPELLED.test(q1), parts: test.parts, test };
}

function print(r) {
  const pc = v => `${Math.round(v * 100)}%`;
  console.log(`Test ${pad(r.id)}  typed answers ${r.typed}: after a correction word ${pc(r.cue)}${r.id < EXAM_FROM && r.cue > TARGET.cue ? ' (too many)' : ''}, ` +
    `ending the turn ${pc(r.end)}; multiple-choice answers ${r.letters || 'none'}${r.four ? `, ${r.four} with four options` : ''}${r.spelledQ1 ? '; question 1 is a spelled name' : ''}`);
  for (const p of r.parts) console.log(`   ${p.n}  ${setting(p.context).padEnd(28)} ${partSign(p)}`);
  if (r.id >= EXAM_FROM) console.log(`   ${measures(r.test)}`);
}

/* Parts that two tests in the list build the same way, and Part 1 / Part 4 in the old mould. Tests
   in the exam's frame share their Part 1 and Part 4: of those, only two with the same Part 2 and
   the same Part 3 are built alike. */
function overlaps(all) {
  const out = [], reports = all.filter(r => r.id < EXAM_FROM), middle = {};
  for (const r of all.filter(x => x.id >= EXAM_FROM)) {
    const sign = `${partSign(r.parts[1])} / ${partSign(r.parts[2])}`;
    if (middle[sign]) out.push(`Parts 2 and 3 of tests ${middle[sign]} and ${r.id}: ${sign}`);
    else middle[sign] = r.id;
  }
  for (let n = 1; n <= 4; n++) {
    const seen = {};
    for (const r of reports) {
      const sign = partSign(r.parts[n - 1]);
      if (seen[sign]) out.push(`Part ${n} of tests ${seen[sign]} and ${r.id}: ${sign}`);
      else seen[sign] = r.id;
    }
  }
  for (const r of reports) {
    const [p1, , , p4] = r.parts;
    if (setting(p1.context) === 'phone' && p1.groups.every(g => g.type === 'gap')) out.push(`Test ${r.id} Part 1: a phone call with only gap-filling, like the old tests`);
    if (p4.groups.length === 1 && p4.groups[0].layout === 'notes') out.push(`Test ${r.id} Part 4: one set of notes, like the old tests`);
  }
  return out;
}

function ids(args) {
  if (!args.length) return fs.readdirSync(DIR).filter(f => /^\d\d\.json$/.test(f)).map(f => Number(f.slice(0, 2)));
  return args.flatMap(a => {
    const [from, to = from] = a.split('-').map(Number);
    return Array.from({ length: to - from + 1 }, (_, i) => from + i);
  });
}

if (require.main === module) {
  const reports = ids(process.argv.slice(2)).map(id => report(JSON.parse(fs.readFileSync(path.join(DIR, `${pad(id)}.json`), 'utf8'))));
  reports.forEach(print);
  const same = overlaps(reports);
  console.log(same.length ? `\nBuilt alike:\n${same.map(s => `   ${s}`).join('\n')}` : '\nNo two tests build a part the same way.');
  const frame = reports.filter(r => r.id >= EXAM_FROM).flatMap(r => examFaults(r.test, r.cue));
  if (frame.length) console.log(`\nOutside the exam's frame:\n${frame.map(f => `   FRAME  ${f}`).join('\n')}`);
  else if (reports.some(r => r.id >= EXAM_FROM)) console.log('Tests 51 on: within the exam\'s frame.');
  const again = repeats(reports.filter(r => r.id >= EXAM_FROM).map(r => r.test));
  if (again.length) console.log(`\nRepeated from test to test:\n${again.map(s => `   REPEAT  ${s}`).join('\n')}`);
  if (frame.length || again.length || same.some(x => x.startsWith('Parts 2 and 3'))) process.exit(1);
}

module.exports = { report, overlaps, TARGET };
