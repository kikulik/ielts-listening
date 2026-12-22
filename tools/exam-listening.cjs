/* The exam's own frame for listening tests 51 on, as measured on the 24 tests of Cambridge IELTS
   16–21 (docs/AUTHORING.md, "From test 51"). The real tests are far more regular than tests 31–50:
   Part 1 is ten gaps of notes, a form or a table, Part 4 ten gaps of notes with ONE WORD ONLY, Parts
   2 and 3 multiple choice, choose two, matching and now and then a map or a flow-chart; the parts
   are shorter, the note rows short, and the answers plain words. examFaults(test, cue) lists where
   a test leaves those figures; measures(test) is the line tools/variety.cjs prints for it. */
const M = require('../js/markup.js');
const { EXAM_FROM, EXAM_WORDS, wordCount, partWords } = require('../tests/checks/structure.cjs');

const FRAME = {
  test: [2600, 3150],                                                 // words spoken in the four parts
  kinds: [3, 5],                                                      // kinds of task in a test
  paper: { 1: [55, 130], 2: [85, 255], 3: [110, 285], 4: [115, 210] }, // words on the question paper
  sentence: { 1: 11.6, 2: 17.8, 3: 12.8, 4: 20.4 },                   // most words a sentence, on average
  cue: [0.05, 0.35],                                                  // typed answers straight after a correction word
  oneWord: 0.9,                                                       // least share of typed answers of one word or a number
  letters: 7.6, long: 0.4,                                            // answer words: most letters on average, most of 9+ letters
  heard: [0.28, 0.62],                                                // a note row's words that are heard near its answer
  between: 15                                                         // least words from one typed answer to the next
};
const COMPLETION = ['notes', 'form', 'table'];
const PLAIN_LIMITS = ['ONE WORD ONLY', 'ONE WORD AND/OR A NUMBER'];
const STOP = new Set(('a an the of to in on at for and or but with by from as is are was were be been it its this that these those there their they you your ' +
  'we our i he she his her not no do does did have has had will would can could should may might about into than then so if when which who what where how ' +
  'all some any more most very also just each per up out over them him me my us').split(' '));

const within = (n, [lo, hi]) => n >= lo && n <= hi;
const words = s => s.match(/[A-Za-z0-9£$€'’-]+/g) || [];
const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const stem = w => w.replace(/(ing|ed|es|s)$/, '');
const kindOf = g => (g.type === 'gap' ? (COMPLETION.includes(g.layout) ? 'completion' : g.layout) : g.type);
const isTyped = g => g.type === 'gap' && !g.options;

/* The sentences of a part in order, and for each question the sentence that holds its marker and
   the number of words spoken before the marked words. */
function spoken(part) {
  const sentences = [], at = {};
  let count = 0;
  for (const [, line] of part.sections.flatMap(s => s.lines)) {
    const plain = M.plain(line), starts = [], base = sentences.length;
    let pos = 0;
    for (const sent of plain.split(/(?<=[.?!])\s+(?=[A-Z"'£$0-9])/).filter(s => s.trim())) {
      const i = plain.indexOf(sent, pos);
      starts.push(i);
      pos = i + sent.length;
      sentences.push(sent);
    }
    for (const m of M.marks(line)) {
      const c = M.plain(line.slice(0, m.at)).length;
      let k = 0;
      while (k + 1 < starts.length && starts[k + 1] <= c) k += 1;
      at[m.q] = { s: base + k, word: count + wordCount(plain.slice(0, c)) };
    }
    count += wordCount(plain);
  }
  return { sentences, at };
}

/* Everything a candidate reads for a group, without the answer boxes and the row markup. */
function paper(g) {
  const texts = g.type === 'gap' ? [g.title || '', ...(g.rows || []), ...(g.table || []).flat()]
    : g.type === 'mcq' ? g.items.flatMap(i => [i.stem, ...i.options])
      : g.type === 'multi' ? [g.stem, ...g.options]
        : g.type === 'match' ? [g.lead || '', ...g.options, ...g.items.map(i => i.text)] : g.items.map(i => i.text);
  return texts.map(t => String(t).replace(/\{\d+\}/g, ' ').replace(/^[#-]+\s*/gm, ''));
}

/* The row or table cell that holds a gap: how many of its content words are heard in the two
   sentences before the answer, its own sentence or the one after. */
function rowHeard(g, q, talk) {
  const row = [...(g.rows || []), ...(g.table || []).flat()].map(String).find(t => M.gaps(t).includes(q)) || '';
  const content = words(row.replace(/\{\d+\}/g, ' ').toLowerCase()).filter(w => !STOP.has(w) && w.length > 2);
  const here = talk.at[q].s;
  const near = new Set(words(talk.sentences.slice(Math.max(0, here - 2), here + 2).join(' ').toLowerCase()).flatMap(w => [w, stem(w)]));
  return { row: content.length, heard: content.filter(w => near.has(w) || near.has(stem(w))).length };
}

/* Every typed answer of a part: its words, where it is said, and its row on the paper. */
function typedAnswers(part, talk) {
  return part.groups.filter(isTyped).flatMap(g => Object.keys(g.answers).map(Number).sort((a, b) => a - b).map(q => {
    const text = g.answers[q][0];
    return { q, text, words: words(text).length, number: /\d/.test(text), at: talk.at[q].word, ...rowHeard(g, q, talk) };
  }));
}

function measure(test) {
  const parts = test.parts.map(p => {
    const talk = spoken(p);
    return {
      n: p.n, words: partWords(p), sentence: mean(talk.sentences.map(wordCount).filter(Boolean)),
      paper: p.groups.flatMap(paper).reduce((n, t) => n + wordCount(t), 0), typed: typedAnswers(p, talk)
    };
  });
  const typed = parts.flatMap(p => p.typed), spelt = typed.filter(t => !t.number).map(t => t.text.replace(/[^A-Za-z]/g, '').length);
  const rows = typed.filter(t => t.row);
  return {
    parts, typed, total: parts.reduce((n, p) => n + p.words, 0),
    kinds: new Set(test.parts.flatMap(p => p.groups).map(kindOf)).size,
    oneWord: typed.filter(t => t.words === 1).length / (typed.length || 1),
    letters: mean(spelt), long: spelt.filter(n => n >= 9).length / (spelt.length || 1),
    heard: rows.reduce((n, t) => n + t.heard, 0) / (rows.reduce((n, t) => n + t.row, 0) || 1)
  };
}

/* What each part may hold: Part 1 and Part 4 only completion, Parts 2 and 3 the choosing tasks. */
function partFaults(part, where) {
  const out = [], gs = part.groups, speakers = Object.keys(part.speakers).length;
  const bad = allowed => gs.filter(g => !allowed(g)).map(g => `${kindOf(g)} ${g.from}-${g.to}`);
  if (part.n === 1) {
    if (speakers !== 2) out.push(`${where}: ${speakers} speakers (the exam: two)`);
    if (gs.length > 2) out.push(`${where}: ${gs.length} tasks (the exam: one, sometimes two)`);
    const wrong = bad(g => isTyped(g) && COMPLETION.includes(g.layout) && [...PLAIN_LIMITS, 'NO MORE THAN TWO WORDS'].includes(g.limit));
    if (wrong.length) out.push(`${where}: ${wrong.join(', ')} (the exam: only notes, a form or a table, ONE WORD AND/OR A NUMBER or ONE WORD ONLY)`);
  } else if (part.n === 4) {
    const g = gs[0];
    if (gs.length !== 1 || !isTyped(g) || g.layout !== 'notes' || !PLAIN_LIMITS.includes(g.limit)) out.push(`${where}: the exam has one set of notes for 31-40, ONE WORD ONLY`);
  } else {
    if (gs.length < 2 || gs.length > 4) out.push(`${where}: ${gs.length} tasks (the exam: two to four)`);
    const flow = g => part.n === 3 && g.type === 'gap' && g.layout === 'flow' && (g.options || g.limit === 'ONE WORD ONLY');
    const wrong = bad(g => ['mcq', 'multi', 'match'].includes(g.type) || (part.n === 2 && g.type === 'map' && g.kind !== 'diagram') || flow(g));
    if (wrong.length) out.push(`${where}: ${wrong.join(', ')} (the exam: multiple choice, choose two, matching, a map in Part 2, a flow-chart in Part 3)`);
  }
  for (const g of gs) {
    if (g.type === 'mcq' && g.items.some(i => i.options.length !== 3)) out.push(`${where}: multiple choice ${g.from}-${g.to} must have three options`);
    if (g.type === 'multi' && (g.options.length !== 5 || g.answer.length !== 2)) out.push(`${where}: choose two of five in ${g.from}-${g.to}`);
    if (g.type === 'match' && g.options.length === g.items.length) out.push(`${where}: matching ${g.from}-${g.to} has as many options as items (the exam: more, or three used again)`);
  }
  return out;
}

/* Where a test leaves the exam's figures. cue: the share of its typed answers after a correction word. */
function examFaults(test, cue) {
  const m = measure(test), out = [], t = `test ${test.id}`, pc = v => `${Math.round(v * 100)}%`;
  test.parts.forEach(p => out.push(...partFaults(p, `${t} part ${p.n}`)));
  for (const p of m.parts) {
    if (!within(p.words, EXAM_WORDS[p.n])) out.push(`${t} part ${p.n}: ${p.words} words (the exam ${EXAM_WORDS[p.n].join('-')})`);
    if (!within(p.paper, FRAME.paper[p.n])) out.push(`${t} part ${p.n}: ${p.paper} words on the question paper (the exam ${FRAME.paper[p.n].join('-')})`);
    if (p.sentence > FRAME.sentence[p.n]) out.push(`${t} part ${p.n}: ${p.sentence.toFixed(1)} words a sentence (the exam at most ${FRAME.sentence[p.n]})`);
    p.typed.forEach((a, i) => {
      if (i && a.at - p.typed[i - 1].at < FRAME.between) out.push(`${t}: question ${a.q} comes ${a.at - p.typed[i - 1].at} words after question ${p.typed[i - 1].q} (at least ${FRAME.between})`);
    });
  }
  if (!within(m.total, FRAME.test)) out.push(`${t}: ${m.total} words in all (the exam ${FRAME.test.join('-')})`);
  if (!within(m.kinds, FRAME.kinds)) out.push(`${t}: ${m.kinds} kinds of task (the exam ${FRAME.kinds.join('-')})`);
  if (m.oneWord < FRAME.oneWord) out.push(`${t}: ${pc(m.oneWord)} of typed answers are one word or a number (the exam: nearly all)`);
  if (m.letters > FRAME.letters || m.long > FRAME.long) out.push(`${t}: answer words of ${m.letters.toFixed(1)} letters, ${pc(m.long)} of nine or more (the exam: 6.6 letters, 21%)`);
  if (!within(m.heard, FRAME.heard)) out.push(`${t}: ${pc(m.heard)} of the words in the note rows are heard near the answer (the exam: about 45%)`);
  if (!within(cue, FRAME.cue)) out.push(`${t}: ${pc(cue)} of typed answers after a correction word (the exam: about 20%, from ${pc(FRAME.cue[0])} to ${pc(FRAME.cue[1])})`);
  return out;
}

/* One line for a test: its measures beside the exam's. */
function measures(test) {
  const m = measure(test), pc = v => `${Math.round(v * 100)}%`;
  return `words ${m.parts.map(p => p.words).join('/')} = ${m.total} (exam about 2,770); words a sentence ${m.parts.map(p => p.sentence.toFixed(1)).join('/')} (8.9/15.4/10.7/16.5); ` +
    `on the paper ${m.parts.map(p => p.paper).join('/')} (88/151/189/158); answer words ${m.letters.toFixed(1)} letters (6.6); note rows heard ${pc(m.heard)} (45%)`;
}

/* What writers working apart repeat from test to test, and a learner who sits the tests in order
   learns: one answer word in three or more tests, one pair of letters right in more than a quarter
   of the choose-two tasks, one speaker's name in three or more tests. */
const ROLES = /^(Lecturer|Tutor|Manager|Receptionist|Customer|Caller|Guide|Adviser|Mechanic|Assistant|Librarian|Officer)$/;
function repeats(tests) {
  const answers = {}, names = {}, pairs = {}, out = [];
  const add = (o, k, id) => { (o[k] = o[k] || new Set()).add(id); };
  let sets = 0;
  for (const t of tests) for (const p of t.parts) {
    for (const s of Object.values(p.speakers)) if (!ROLES.test(s.name)) add(names, s.name, t.id);
    for (const g of p.groups) {
      if (isTyped(g)) for (const a of Object.values(g.answers)) add(answers, String([].concat(a)[0]).toLowerCase().replace(/s$/, ''), t.id);
      if (g.type === 'multi') { sets += 1; pairs[g.answer.join('')] = (pairs[g.answer.join('')] || 0) + 1; }
    }
  }
  const list = s => [...s].join(', ');
  for (const [k, v] of Object.entries(answers)) if (v.size >= 3) out.push(`"${k}" is an answer in tests ${list(v)}`);
  for (const [k, v] of Object.entries(names)) if (v.size >= 3) out.push(`a speaker is called ${k} in tests ${list(v)}`);
  for (const [k, n] of Object.entries(pairs)) if (sets >= 8 && n / sets > 0.25) out.push(`${k} is the right pair in ${n} of ${sets} choose-two tasks`);
  return out;
}

module.exports = { EXAM_FROM, FRAME, examFaults, measures, measure, repeats };
