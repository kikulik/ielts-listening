# IELTS Listening and Reading Practice

Sixty IELTS Listening practice tests with recordings, and fifty Academic Reading tests, made for one
learner preparing for the exam. Both must be like the Cambridge IELTS tests. README.md describes
the files and commands; docs/AUTHORING.md is the guide to writing listening tests and the speech
rules; docs/AUTHORING-READING.md is the guide to writing reading tests.

## Reading tests

- `data/reading/NN.json`: three passages, questions 1–13, 14–26, 27–40, 60 minutes. No audio.
- The same marking and question code as listening (`js/score.js`, `js/render-*.js`); the paper is
  `js/reading.js`. A test with `"skill": "reading"` is a reading test.
- Passages are original and their facts must be true. Each question has exactly one answer, and a
  `[[q|words]]` marker in the passage where it is found.
- After changing one: `node tests/check-tests.cjs rN && node tools/mechanics-reading.cjs N &&
  node tools/variety-reading.cjs && node tools/format-test.cjs rN && node tools/catalog.cjs`.
- The learner found the passages right and the mechanics bad: tests built alike, no pictures,
  gaps that copy the passage's sentence, answers one sentence after another. So every test has its
  own plan over the whole range of tasks (docs/AUTHORING-READING.md, "Variety",
  `tools/variety-reading.cjs`), and no completion task may repeat the passage or walk through it
  ("Mechanics", `tools/mechanics-reading.cjs`).
- Every test from 1 to 40 has a picture in `img/reading/NN-what.svg`: a diagram, map or plan to
  label, or an illustration in a passage ("Pictures"). A drawing is looked at before it is kept:
  `node tools/figure.cjs N` writes it as PNG to `build/figures/`.
- **Tests 41 on are built like the exam itself**, as measured on Cambridge IELTS 16–21
  (docs/AUTHORING-READING.md, "From test 41"): passages of about 870 words, Passage 1 mostly notes
  with True / False / Not Given, mostly ONE WORD ONLY, notes and summaries in passage order,
  questions that keep a word or two of the passage, no picture unless there is a diagram. The
  same two tools check them against those figures. Tests 1–40 stay more varied than the exam.

## Variety (listening)

- Tests 1–30 share one mould and the learner knows it. Tests 31–50 are each built to a
  different plan: settings, speakers, tasks, word limits, and how each answer is reached
  (docs/AUTHORING.md, "Variety"). `node tools/variety.cjs N`: at most 30% of typed answers straight
  after a correction word, and no part built like the old tests.
- Tests 41–50 are about 10% harder than 31–40 (docs/AUTHORING.md, "From test 41"): longer
  sentences, more academic language, closer distractors. Never by speaking faster.
- **Tests 51 on are built like the exam itself**, as measured on Cambridge IELTS 16–21
  (docs/AUTHORING.md, "From test 51"): about 2,770 words a test, Part 1 only notes, a form or a
  table, Part 4 ten gaps of notes with ONE WORD ONLY, Parts 2 and 3 three-option multiple choice,
  choose two, matching and now and then a map or a flow-chart, plain one-word answers, about one
  typed answer in five after a correction word. `node tools/variety.cjs N` checks them against
  those figures (`tools/exam-listening.cjs`). Tests 1–50 stay as they are.
- Tests written as a batch are read side by side before they are kept: writers working apart reuse
  the same answers ("Thursday", "library"), names and right letters. `node tools/variety.cjs 51-60`
  marks those with `REPEAT`.
- Reading tests keep the difficulty of 1–10; the learner found it right.

## Rules for the recordings (always)

- **Cambridge pace**: 150–170 words a minute with the pauses. Every voice at 0.9 of its own speed
  or slower; map and plan talks at 0.8 or slower with longer pauses.
- **Spelling must be easy to write down**, like the Cambridge tests. A name spelled out
  (N … I … K … O … L … O … Z), a code or a phone number: the sentence at 0.8 or slower, at least
  0.45 s of pause after every letter (about 0.75 s a letter), at least 0.4 s before and after,
  0.7 s between the groups of a phone number or a postcode.
- Never make these faster. They live in `SPEED`, `SLOW` and `SPELL_GAP` in `tools/speech.cjs`;
  `tests/checks/pace.cjs` stops the build if a plan breaks them.
- Never record letters one by one: the voices add a stray sound before a single letter said alone.
  The whole sentence is said in one recording and `tools/audio/synth.py` widens the gap after each
  letter (it needs the timed model it makes, `tools/audio/models/kokoro-v1.0-timed.onnx`).

## After changing tests or the speech tools

```bash
node tests/check-tests.cjs && node tests/lint.cjs
node tools/speech.cjs && .venv/bin/python tools/audio/synth.py   # re-records only changed files
node tools/catalog.cjs                                           # test lengths on the home screen
.venv/bin/python tools/audio/hear_check.py N                     # Whisper: every answer audible
```

The site is GitHub Pages from `main` (https://kikulik.github.io/ielts-listening/). A deploy can
time out on GitHub's side while syncing files; pushing an empty commit starts a new one.
