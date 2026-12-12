/* Checks a reading test: three passages, questions 1–13, 14–26 and 27–40, every answer marked in
   its passage, typed answers taken word for word from the passage, and the question types valid. */
const M = require('../../js/markup.js');
const S = require('../../js/score.js');
const G = require('./groups.cjs');
const { wordCount } = require('./structure.cjs');
const { checkFigure } = require('./figure.cjs');

const RANGE = { 1: [1, 13], 2: [14, 26], 3: [27, 40] };
const WORDS = [700, 1000], HARD_WORDS = [550, 1200], TOTAL_WORDS = [2150, 2950];
const STYLES = ['headings', 'paragraphs', 'features', 'endings'];
const MODES = ['TRUE', 'YES'];
/* Tasks whose questions follow the order of the passage. */
const ORDERED = g => g.type === 'tfng' || g.type === 'mcq' || g.style === 'endings' || (g.type === 'gap' && ['sentences', 'short'].includes(g.layout));
const PARA = /^Paragraph ([A-Z])$/;
const text = v => typeof v === 'string' && v.trim() !== '';

/* q -> [{ text, pos, para }] for every marker in the passage. */
function passageMarks(part) {
  const out = {};
  part.paras.forEach((p, i) => {
    for (const m of M.marks(p)) (out[m.q] = out[m.q] || []).push({ text: m.text, pos: i * 100000 + m.at, para: i });
  });
  return out;
}

function checkParas(part, r) {
  const where = `passage ${part.n}`;
  const [start, end] = RANGE[part.n];
  if (!Array.isArray(part.paras) || part.paras.length < 4 || part.paras.length > 12 || !part.paras.every(text)) {
    r.err(`${where}: "paras" must be 4-12 paragraphs of text`);
    return false;
  }
  part.paras.forEach((p, i) => {
    const bare = p.replace(M.MARK, ' ');
    if (/\[\[|\]\]/.test(bare)) r.err(`${where} paragraph ${i + 1}: broken [[n|words]] marker`);
    if (/[{}<>|\\]/.test(bare)) r.err(`${where} paragraph ${i + 1}: contains brackets or symbols`);
    for (const m of M.marks(p)) if (m.q < start || m.q > end) r.err(`${where} paragraph ${i + 1}: marker for question ${m.q} is outside questions ${start}-${end}`);
  });
  return true;
}

function checkTfng(g, where, r) {
  if (!MODES.includes(g.mode)) r.err(`${where}: "mode" must be "TRUE" (True/False/Not Given) or "YES" (Yes/No/Not Given)`);
  const labels = S.labels(g);
  G.checkItems(g, where, r, (it, w) => {
    if (!text(it.text)) r.err(`${w}: needs "text"`);
    if (!labels.includes(it.answer)) r.err(`${w}: "answer" must be one of ${labels.join(', ')}`);
  });
  const given = (g.items || []).map(it => it && it.answer);
  if (given.length >= 4 && !given.includes('NOT GIVEN')) r.warn(`${where}: no NOT GIVEN answer`);
  if (given.length >= 4 && new Set(given).size < 3) r.warn(`${where}: use all three answers (${given.join(', ')})`);
}

/* Headings and "which paragraph" tasks: the marked words must be in the paragraph the key names. */
function checkPlace(g, it, w, marks, r) {
  const named = g.style === 'headings' ? (PARA.exec(it.text || '') || [])[1] : it.answer;
  if (g.style === 'headings' && !named) return r.err(`${w}: "text" must be "Paragraph A", "Paragraph B" …`);
  const para = String(named).charCodeAt(0) - 65;
  if (marks[it.q] && !marks[it.q].some(m => m.para === para)) r.err(`${w}: the [[${it.q}|...]] marker is not in paragraph ${named}`);
}

function checkMatch(g, part, marks, where, r) {
  if (!STYLES.includes(g.style)) return r.err(`${where}: "style" must be one of ${STYLES.join(', ')}`);
  const places = g.style === 'headings' || g.style === 'paragraphs';
  if (places && part.letters !== true) r.err(`${where}: the passage needs "letters": true`);
  if (g.style === 'features' && !text(g.lead)) r.err(`${where}: needs "lead" (Look at the following … Match each … with …)`);
  if (g.style === 'paragraphs') { if (g.options) r.err(`${where}: no "options"; the paragraphs are the options`); } else G.checkOptions(g.options, 3, 12, where, r);
  const labels = g.style === 'paragraphs' ? S.labels(g, part.paras.length) : S.labels(g);
  G.checkItems(g, where, r, (it, w) => {
    if (!text(it.text)) r.err(`${w}: needs "text"`);
    if (!labels.includes(it.answer)) r.err(`${w}: "answer" must be one of ${labels.join(', ')}`);
    else if (places) checkPlace(g, it, w, marks, r);
  });
  const used = (g.items || []).map(it => it && it.answer);
  const repeats = new Set(used).size !== used.length;
  const once = g.style === 'headings' || g.style === 'endings';
  if (repeats && once) r.err(`${where}: an option is the answer twice`);
  if (repeats && !once && !g.reuse) r.err(`${where}: a letter is the answer twice; add "reuse": true`);
  if (once && (g.options || []).length <= used.length) r.err(`${where}: needs more options than questions`);
}

/* Within these tasks the answers are found in the order of the questions. */
function checkOrder(g, marks, where, r) {
  if (!ORDERED(g)) return;
  let last = -1, lastQ = 0;
  for (const q of S.range(g.from, g.to)) {
    if (!marks[q]) continue;
    const pos = Math.min(...marks[q].map(m => m.pos));
    if (pos < last) r.warn(`${where}: question ${q} is answered before question ${lastQ} in the passage`);
    last = pos; lastQ = q;
  }
}

/* Every answer a candidate types in this passage: none may be printed on one of its pictures. */
const typedAnswers = part => (part.groups || []).filter(g => g.type === 'gap' && !g.options).flatMap(g => Object.values(g.answers || {}).flat());

/* A labelled drawing: a numbered pointer for each question; "kind" may call it a map or a plan. */
function checkDiagram(g, part, where, r) {
  if (g.kind !== undefined && !['diagram', 'map', 'plan'].includes(g.kind)) r.err(`${where}: "kind" must be "diagram", "map" or "plan"`);
  if (!g.figure) return r.err(`${where}: a reading diagram needs "figure", a drawing in img/reading/`);
  checkFigure(g.figure, where, r, { pins: S.range(g.from, g.to), banned: g.options ? g.options : typedAnswers(part) });
}

/* An illustration inside the passage: { src, caption, after } where "after" counts paragraphs. */
function checkIllustration(part, r) {
  const f = part.figure, where = `passage ${part.n} figure`;
  if (f === undefined) return;
  if (!f || !text(f.caption) || f.caption.length > 160) return r.err(`${where}: needs "src", a "caption" of up to 160 letters, and "after"`);
  if (!Number.isInteger(f.after) || f.after < 1 || f.after > part.paras.length) r.err(`${where}: "after" is the number of the paragraph it follows (1-${part.paras.length})`);
  checkFigure(f.src, where, r, { banned: typedAnswers(part) });
}

function checkGapGroup(g, part, marks, where, r) {
  G.checkGap(g, marks, where, r);
  if (g.layout === 'diagram') checkDiagram(g, part, where, r);
  if (g.layout === 'form') r.err(`${where}: a reading test has no form to complete`);
}

function checkGroup(g, part, marks, where, r) {
  if (g.type === 'gap') checkGapGroup(g, part, marks, where, r);
  else if (g.type === 'mcq' || g.type === 'multi') G.CHECKS[g.type](g, where, r);
  else if (g.type === 'tfng') checkTfng(g, where, r);
  else if (g.type === 'match') checkMatch(g, part, marks, where, r);
  else return r.err(`${where}: "type" must be one of gap, mcq, multi, match, tfng`);
  if (g.type === 'mcq') (g.items || []).forEach(it => { if (it && Array.isArray(it.options) && it.options.length !== 4) r.warn(`${where} q${it.q}: reading multiple choice has four options`); });
  checkOrder(g, marks, where, r);
}

function checkGroups(part, r) {
  const [start, end] = RANGE[part.n];
  if (!Array.isArray(part.groups) || !part.groups.length) return r.err(`passage ${part.n}: needs "groups"`);
  const marks = passageMarks(part);
  let next = start;
  for (const g of part.groups) {
    const where = `passage ${part.n} ${g.type || '?'} ${g.from}-${g.to}`;
    if (g.from !== next || !(g.to >= g.from)) r.err(`${where}: groups must run on from question ${next}`);
    next = g.to + 1;
    checkGroup(g, part, marks, where, r);
  }
  if (next !== end + 1) r.err(`passage ${part.n}: groups should end at question ${end}`);
  for (let q = start; q <= end; q++) if (!marks[q]) r.err(`passage ${part.n}: no [[${q}|...]] marker in the passage`);
  if (part.groups.length < 2 || part.groups.length > 4) r.warn(`passage ${part.n}: ${part.groups.length} question groups, usually 2-4`);
}

function checkPassage(part, r) {
  if (!text(part.topic) || part.topic.length > 90) r.err(`passage ${part.n}: "topic" is the title of the passage`);
  if (part.intro !== undefined && !text(part.intro)) r.err(`passage ${part.n}: "intro" must be text`);
  if (!checkParas(part, r)) return 0;
  const words = part.paras.reduce((n, p) => n + wordCount(M.plain(p)), 0);
  if (words < HARD_WORDS[0] || words > HARD_WORDS[1]) r.err(`passage ${part.n}: ${words} words, far outside ${WORDS[0]}-${WORDS[1]}`);
  else if (words < WORDS[0] || words > WORDS[1]) r.warn(`passage ${part.n}: ${words} words, aim for ${WORDS[0]}-${WORDS[1]}`);
  checkGroups(part, r);
  checkIllustration(part, r);
  return words;
}

/* Returns the word count of each passage. */
function checkReading(test, id, r) {
  if (test.id !== id) r.err(`"id" is ${test.id}, file name says ${id}`);
  if (test.skill !== 'reading') r.err('needs "skill": "reading"');
  if (!Array.isArray(test.parts) || test.parts.length !== 3) return r.err('needs exactly 3 passages in "parts"');
  if (test.parts.some((p, i) => !p || p.n !== i + 1)) return r.err('passages need "n": 1, 2, 3 in order');
  const words = test.parts.map(p => checkPassage(p, r));
  const total = words.reduce((a, b) => a + b, 0);
  if (!r.errors.length && (total < TOTAL_WORDS[0] || total > TOTAL_WORDS[1])) r.warn(`${total} words in all, aim for ${TOTAL_WORDS[0]}-${TOTAL_WORDS[1]}`);
  const kinds = new Set(test.parts.flatMap(p => p.groups || []).map(S.kindOf));
  if (!r.errors.length && kinds.size < 5) r.warn(`only ${kinds.size} question types; a test usually has 6 or more`);
  return words;
}

module.exports = { RANGE, checkReading };
