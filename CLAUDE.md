# IELTS Listening and Reading Practice

Fifty IELTS Listening practice tests with recordings, and thirty Academic Reading tests, made for one
learner preparing for the exam. Both must be like the Cambridge IELTS tests. README.md describes
the files and commands; docs/AUTHORING.md is the guide to writing listening tests and the speech
rules; docs/AUTHORING-READING.md is the guide to writing reading tests.

## Reading tests

- `data/reading/NN.json`: three passages, questions 1–13, 14–26, 27–40, 60 minutes. No audio.
- The same marking and question code as listening (`js/score.js`, `js/render-*.js`); the paper is
  `js/reading.js`. A test with `"skill": "reading"` is a reading test.
- Passages are original and their facts must be true. Each question has exactly one answer, and a
  `[[q|words]]` marker in the passage where it is found.
- After changing one: `node tests/check-tests.cjs rN && node tools/format-test.cjs rN && node tools/catalog.cjs`.
- Reading tests 1–30 share one mould (invention history with True/False first, lettered nature
  passage with headings, debate with Yes/No) and the learner knows it. From test 31 on, every test
  has its own plan: subjects from every field, lettered paragraphs in any passage, tasks in
  different places (docs/AUTHORING-READING.md, "Variety"). `node tools/variety-reading.cjs 31-40`.

## Variety (listening)

- Tests 1–30 share one mould and the learner knows it. From test 31 on, every test is built to a
  different plan: settings, speakers, tasks, word limits, and how each answer is reached
  (docs/AUTHORING.md, "Variety"). `node tools/variety.cjs N`: at most 30% of typed answers straight
  after a correction word, and no part built like the old tests.
- Tests 41 on are about 10% harder than 31–40 (docs/AUTHORING.md, "From test 41"): longer
  sentences, more academic language, closer distractors. Never by speaking faster.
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
