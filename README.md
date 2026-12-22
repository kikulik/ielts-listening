# IELTS Listening and Reading Practice

The home screen has two papers to choose from: **Listening** and **Reading**.

## Reading

Full IELTS Academic Reading practice tests in the real exam format: three passages, 40 questions,
60 minutes. The passage stays beside its questions, as in the computer-delivered test. Afterwards
you get the band score, marks by passage and by question type, every answer against the key, and
the passages with each answer highlighted where it is found.

- **Exam mode**: 60 minutes on the clock; the test ends when the time is up.
- **Practice mode**: no time limit; the clock shows the time taken.
- Question types: True / False / Not Given, Yes / No / Not Given, matching headings, matching
  information, matching features, sentence endings, note, table, flow-chart, sentence and summary
  completion (typed, or from a box of words), short answers, multiple choice, choose two or
  three, and labelling a diagram, map or plan.
- Tests 1–40 are each built to their own plan and have a picture: a drawing to label, or an
  illustration in a passage. Completion tasks are written so that no gap can be filled by
  matching words.
- Tests 41–50 are built like the exam itself, as measured on Cambridge IELTS 16–21: shorter
  passages, Passage 1 mostly notes with True / False / Not Given, mostly ONE WORD ONLY, and notes
  and summaries whose answers come in the order of the passage.
- Marking follows the exam: typed answers are words from the passage, spelling counts, capitals
  don’t, word limits apply. The band uses the usual Academic Reading conversion.

The tests are in `data/reading/NN.json` and their pictures in `img/reading/`;
[docs/AUTHORING-READING.md](docs/AUTHORING-READING.md) is the guide to writing one.
`tools/variety-reading.cjs` (no two tests built alike; from test 41, the exam's frame),
`tools/mechanics-reading.cjs` (no question answered by matching words; from test 41, the exam's
figures) and `tools/figure.cjs` (a picture as PNG, to look at) go with it.

## Listening

Sixty full IELTS Listening practice tests in the real exam format: four parts, 40 questions,
30–38 minutes each (tests 51–60: 26–30, like the exam's own recordings). Tests 31–50 are each
built to a different plan (who is speaking, where, which tasks, which word limits), so they
cannot be answered from habits learned on tests 1–30.
Tests 41–50 are about 10% harder than 31–40: longer sentences and more academic language, at the
same speed. Tests 51–60 are built like the exam itself, as measured on Cambridge IELTS 16–21:
shorter parts, Part 1 all gap-filling, Part 4 ten one-word notes, and plain answer words. The
recording plays once, with the narrator’s instructions, 30 seconds to read before each section
(45 before Part 4), 30 seconds to check after each part, and 2 or 10 minutes to check everything
at the end. Afterwards you get the band score, marks by part and by
question type, every answer against the key, and the transcript with each answer highlighted.

- **Exam mode**: like the real test, no pausing.
- **Practice mode**: pause, back 10 seconds, skip the reading pauses.
- Question types: form, note, table, flow-chart, sentence and summary completion, short
  answers, multiple choice (three or four options), choose two or three, matching and
  classification, and map, plan and diagram labelling.
- Marking follows the exam: spelling counts, capitals don’t, word limits apply.
  The band uses the usual Listening conversion of the mark out of 40.

The tests are original practice material in the IELTS format; they are not official IELTS
tests. The recordings are made from the transcripts with the Kokoro speech model
(Apache-2.0), run locally.

**Online:** https://kikulik.github.io/ielts-listening/ (GitHub Pages, updates on every push to `main`).

## Run it

```bash
./deploy.sh                 # builds the image and starts it
# open http://localhost:10370
docker compose down         # stop it
```

Use another port with `IELTS_PORT=8080 ./deploy.sh`.

The Docker build runs `tests/lint.cjs` (no file over 400 lines, no function over 60, no copied
functions) and `tests/check-tests.cjs` (every test, see below) first, and stops if either fails.

## Files

| Path | What it does |
|---|---|
| `index.html` | The page: home, test intro, exam, result screens |
| `css/base.css`, `css/exam.css`, `css/results.css` | Styles, light and dark |
| `js/core.js` | Helpers, saved settings and results (browser storage only) |
| `js/markup.js` | The `[[7\|words]]` answer markers and `{7}` answer boxes (shared with the tools) |
| `js/answers.js` | Comparing a typed answer with the key, word limits (shared with the checker) |
| `js/score.js` | The 40 questions of a test, marking, raw score to band (shared with the checker) |
| `js/timeline.js` | Running order: narrator, sections, reading and checking pauses (shared with the audio tools) |
| `js/render-gap.js`, `js/render-choice.js`, `js/render-map.js` | Drawing each question type; maps as SVG |
| `js/questions.js` | The question paper, instructions, collecting answers |
| `js/player.js` | Plays the recordings and times the pauses |
| `js/console.js`, `js/exam.js` | The exam screen: status bar, navigator, final check, submit |
| `js/results.js`, `js/transcript.js` | The result screen |
| `js/home.js`, `js/picker.js`, `js/app.js` | Home (Listening or Reading) and intro screens, start-up |
| `js/reading.js`, `css/reading.css` | The reading paper: passage beside its questions, instructions, the passages on the result screen |
| `js/clock.js` | The 60-minute clock of a reading test |
| `data/tests/NN.json` | The listening tests: transcripts, questions, answer keys ([format](docs/AUTHORING.md)) |
| `data/reading/NN.json` | The reading tests: passages, questions, answer keys ([format](docs/AUTHORING-READING.md)) |
| `data/catalog.json`, `data/reading-catalog.json` | The test lists (made by `tools/catalog.cjs`) |
| `audio/NN/*.mp3` | The recordings; `audio/NN/index.json` holds their lengths |
| `tests/check-tests.cjs`, `tests/checks/` | Checks every test, listening and reading, and the pictures (`checks/figure.cjs`) |
| `tests/lint.cjs` | Code-size and duplication gate |
| `tools/say.cjs`, `tools/speech.cjs`, `tools/audio/synth.py` | Making the recordings |
| `tools/format-test.cjs` | Tidies a test file’s layout |
| `tools/variety.cjs` | How predictable tests are: answers straight after “but”, the build of each part, parts two tests build alike; from test 51, each test's measures beside the exam's, failing on leaving its frame or on answers, names and right letters repeated from test to test |
| `tools/exam-listening.cjs` | The exam's frame for listening tests 51 on (lengths, tasks, answer words, note rows) and what a batch of tests repeats, used by `tools/variety.cjs` |
| `tools/variety-reading.cjs` | The same for reading tests: how each passage is built; fails on the old mould, two tests alike, or a test with no picture; from test 41, on leaving the exam's frame |
| `tools/mechanics-reading.cjs` | Reading: fails a completion task that repeats the passage's words or takes its answers from one sentence after another; from test 41, one that strays from the exam's figures |
| `tools/figure.cjs` | Renders the pictures of reading tests (`img/reading/*.svg`) as PNG in `build/figures/` |
| `img/reading/NN-what.svg` | Pictures of the reading tests: diagrams to label and illustrations |
| `tools/map-preview.html` | Every map with its answer key, for checking drawings |
| `tools/share-card.html` | Source of `img/share.png`, the link preview picture |

## What the checker enforces

`node tests/check-tests.cjs` (or `node tests/check-tests.cjs 7` for one test):

- 4 parts, questions 1–10, 11–20, 21–30, 31–40; two sections in Parts 1–3, one in Part 4
- every question has a marker in the transcript, inside its own section, and answers are heard
  in question order
- every typed answer is exactly the words marked in the transcript and keeps to the word limit
- letters, options, matching boxes and map letters are valid; maps, plans and diagrams stay on
  the canvas, and a diagram’s numbered points match its questions
- the answer key scores 40/40 through the same marking code the page uses
- part lengths, and nothing in the transcript the voices can’t say
- the pace rules: every voice at 0.9 of its speed or slower, map talks and spelling at 0.8 or
  slower, and at least 0.45 s after every spelled letter

For a reading test (`node tests/check-tests.cjs r3` for one):

- 3 passages, questions 1–13, 14–26, 27–40; passage lengths
- every question has a marker in its passage; for matching headings and matching information the
  marker is in the paragraph the key names
- every typed answer is exactly the words marked in the passage and keeps to the word limit
- letters, headings and True / False / Not Given answers are valid
- the answer key scores 40/40 through the same marking code the page uses
- every picture is a plain SVG file with nothing loaded from outside, a diagram has a numbered
  pointer for each of its questions, and no answer is printed on a picture

## Making the recordings

One-off setup (about 350 MB):

```bash
python3 -m venv .venv
.venv/bin/pip install kokoro-onnx soundfile lameenc onnx
mkdir -p tools/audio/models && cd tools/audio/models
gh release download model-files-v1.0 -R thewh1teagle/kokoro-onnx -p kokoro-v1.0.onnx -p voices-v1.0.bin
```

After adding or changing tests:

```bash
node tests/check-tests.cjs 7                       # fix every error first
node tools/speech.cjs 7                            # speech plan -> build/speech/07.json
.venv/bin/python tools/audio/synth.py 0 7          # record -> audio/07/*.mp3 (0 = sound check)
node tools/catalog.cjs                             # update the test list
.venv/bin/python tools/audio/hear_check.py 7       # Whisper listens: is every typed answer audible?
```

`hear_check.py` needs `.venv/bin/pip install faster-whisper` once (its model downloads on first use).

The pace follows the Cambridge recordings, about 150–170 words a minute: the voices speak 10%
slower than their own speed, map and plan talks 20% slower with longer pauses, and spelling
(names, codes, phone numbers) 20% slower with a clear pause after every letter so each one can be
written down. These are rules, written out in
[docs/AUTHORING.md](docs/AUTHORING.md#pace-of-the-recordings) and enforced by the checker.
`synth.py` makes `tools/audio/models/kokoro-v1.0-timed.onnx` from the model the first time it
runs (the same model, also reporting when each sound is spoken, to place the pauses in spelling).

Only files whose text changed are recorded again. All 40 tests take about two hours on a
24-core CPU (`--workers 6 --threads 4`). `tools/say.cjs` turns prices, times, years, phone
numbers, codes and spelled names into words the voices read correctly. Words spelled one way
but said two ways (*lead* the metal, *read* in the past) go in a test’s `"say"` list; see
[docs/AUTHORING.md](docs/AUTHORING.md).

## Share picture

```bash
google-chrome --headless=new --hide-scrollbars --window-size=1200,630 --virtual-time-budget=8000 \
  --screenshot="$PWD/img/share.png" "file://$PWD/tools/share-card.html"
```

After pushing, refresh Facebook’s copy at
https://developers.facebook.com/tools/debug/?q=https://kikulik.github.io/ielts-listening/ (Scrape Again).
