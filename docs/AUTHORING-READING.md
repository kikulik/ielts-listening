# Writing a reading test

Each test is one file, `data/reading/NN.json`. It is an IELTS **Academic Reading** paper as in the
Cambridge IELTS books: three passages, 40 questions, 60 minutes. Every test must be original work:
never copy or closely paraphrase a Cambridge, IDP or British Council passage or question.


```bash
node tests/check-tests.cjs r7       # check reading test 07; fix every ERROR, and the warnings too
node tools/mechanics-reading.cjs 7   # no task repeats the passage or walks through it in order
node tools/variety-reading.cjs      # no two tests built alike, a picture in every test
node tools/figure.cjs 7             # the test's pictures as PNG in build/figures/, to look at
node tools/format-test.cjs r7       # tidy the file layout
node tools/catalog.cjs              # after adding a test or changing a title
```

## The level to aim for

A candidate at **band 6.5 should score about 27–29 of 40**, band 8 about 35–36. Passage 1 is the
easiest and Passage 3 the hardest. Within a passage: about 4 straightforward questions, 6 that
need careful reading, 3 hard ones.

| Passage | Questions | Kind of text | Usual tasks |
|---|---|---|---|
| 1 | 1–13 | Descriptive and factual: the history of an invention, a place, a material, a person’s work | True / False / Not Given, note, table or flow-chart completion, short answers |
| 2 | 14–26 | A topic in science, nature, health or society, often with lettered paragraphs A–G | Matching headings or matching information, matching features (researchers), sentence or summary completion |
| 3 | 27–40 | Argument and opinion: the writer weighs views and takes a position | Multiple choice, Yes / No / Not Given, summary with a box of words, sentence endings |

- **Length:** 750–950 words a passage; the checker warns under 700 or over 1,000, and outside
  2,150–2,950 in all. 6–9 paragraphs.
- **Style:** the register of a serious magazine, a popular-science book or a university
  publication. Formal, dense, exact; British spelling. No headings inside the passage, no bullet
  points, no “you”. A title, and sometimes one line of introduction under it.
- **Facts must be true.** Write about subjects where the facts are well established, and do not
  invent researchers, dates, statistics or quotations. If you are not sure of a detail, leave it out.
- **Each test uses at least six question types**, and no passage has only one.

## Variety

The first thirty tests once shared one mould, and the learner answered from it: Passage 1 the
history of an invention with True / False / Not Given first; Passage 2 a lettered passage that
opened with headings or “which paragraph”; Passage 3 a debate with multiple choice and Yes / No /
Not Given. The real tests (Cambridge IELTS 16–21) are not so regular. **Every test is built to its
own plan**, and the plan overrides the “Usual tasks” column above.

- **The whole range of tasks** over any few tests: True / False / Not Given, Yes / No / Not Given,
  multiple choice, choose TWO and choose THREE, matching headings, matching information, matching
  features (researchers, but also places, periods, theories, or three classes used several
  times), sentence endings, sentence, summary, note, table and flow-chart completion, a summary
  with a box of words, short answers, and labelling a diagram, map or plan.
- **Subjects** from every field, and in any passage: art and music, a life, archaeology, business
  and management, psychology, language, medicine, sport, transport, maps, astronomy, geology.
  Not three passages of one kind in a test, and no subject already used (`data/reading-catalog.json`).
- **Kinds of text:** a biography, a case study, an experiment and its later re-evaluation, rival
  explanations of one thing, a process, a problem and what was done about it. Passage 3 is still
  the hardest but need not be a debate; a demanding explanatory text with True / False is fine.
- **Lettered paragraphs** in any passage, Passage 1 included, and Passage 2 sometimes without.
- **Tasks in different places.** Passage 1 may open with headings, a diagram, a table, a
  flow-chart, short answers or multiple choice; Passage 3 may have no Yes / No.
- **Word limits** differ between the completion tasks of a test.
- **A picture in every test**: a diagram, map or plan to label in about half of them, and in the
  others an illustration inside a passage (see “Pictures”).
- `node tools/variety-reading.cjs` prints how each passage is built and fails if a passage is
  built like the old mould, if two tests build the same passage the same way, if a test opens
  with the same task as the one before it, or if a test has no picture.

## Mechanics: no question answered by matching words

The learner’s complaint about the first version of these tests: *the answers come step by step and
the sentences are easy to complete*. Each gap sat in a copy of the passage’s sentence (“an early
electronic ___” for “an early electronic computer”), the answers lay in one sentence after
another, and the tasks took the passage a third at a time. `node tools/mechanics-reading.cjs N`
fails a test that does this. The passage keeps its level; the questions must be earned.

For every completion task (sentences, summary, notes, table, flow-chart, diagram, short answers):

- **Rebuild the sentence, do not trim it.** Change the construction as well as the words: active
  to passive, cause before effect to effect before cause, a verb to a noun, two passage sentences
  to one, the answer at the end of the passage’s sentence but early in the question’s. Passage:
  “Working by hand, he calculated how the pressure ought to have changed in six hours.” Weak: “did
  the sums for a six-hour forecast by ___”. Better: “No machine was involved in his trial
  forecast: every figure was produced by ___.”
- **The words beside the gap are not the words beside the answer.** “an early electronic ___” gives
  the answer to anyone who finds “electronic” in the passage. At most three gaps in twenty may
  keep the passage’s own word next to the gap, and a task may share at most 30% of its words with
  the sentences that hold its answers (names and figures do not count).
- **A second candidate nearby.** Near each answer the passage has another word of the same kind
  that fits the grammar of the gap and is wrong: the material that was tried first and given up,
  the other researcher’s figure, the part beside the one meant. Add a clause to the passage if it
  has none, keeping the facts true.
- **Answers from further apart.** At most half the answers of a task lie in the sentence after the
  previous answer, and a task of four or more covers at least an eighth of the passage. Notes,
  tables, flow-charts, summaries and diagrams are arranged by their own logic (by theme, by
  cause, by part) so that **some answers are out of passage order**; every test has at least one
  such task. Sentence completion and short answers stay in passage order, as in the exam.
- **Reference and inference.** In about a third of the gaps the answer’s sentence does not say
  what the question asks about: “this device”, “the latter”, “the same fate” have to be traced
  back to an earlier sentence.
- **Grammar decides.** A gap that needs a plural, or a noun after “a”, must be filled by the
  passage’s word unchanged; use that to make a nearby wrong word fit less obviously or more.
- **Summaries** condense: a five-gap summary covers three or four paragraphs or the whole passage,
  leaves out most of what they say, and may begin with the passage’s conclusion.
- **Tasks overlap.** The tasks of a passage do not take it a third each in turn: at least one
  ranges over the whole passage, and a completion task may return to a part already tested.
  But no task’s wording may hand over the answer to another task’s question.

The same holds for the other tasks: a True / False statement or a multiple-choice option that
shares a rare word with the passage should be the wrong one about as often as the right one.

## Pictures

Pictures are SVG files in `img/reading/`, named `NN-what.svg` (test number first). Two uses:

**A diagram, map or plan to label** (`"layout": "diagram"`, see below): for a passage that
describes a thing with parts or places: a machine, a section through a building or a landscape,
an instrument, an animal or plant, a route. The passage must say where each part is or what it
does, in different words from the labels. Three to five answers.

**An illustration in a passage**: `"figure": { "src": "17-palace.svg", "caption": "The Crystal
Palace in Hyde Park, 1851", "after": 3 }` on the passage puts the picture after its third
paragraph, as a book would print one. It shows what the text describes. It may carry three or four labels, but neither a label nor the
caption may give away any answer, True / False and multiple choice included. A long or large
thing may be shown in part, the caption saying so.

Drawing rules (the checker enforces the ones it can):

- `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 H">`, H between 360 and 520; first
  a white `<rect>` over the whole picture. Nothing from outside: no `<image>`, links, scripts or
  web fonts. `font-family="Helvetica, Arial, sans-serif"`. Under 60 KB.
- **A real drawing, not boxes with words in them**: the object in section or in side view, with
  its true proportions and recognisable shapes, drawn with paths and curves; a few flat colours
  (stone `#E8E5DE`, sand `#F5E7BF`, water `#C4E0F4`, leaf `#D5EBC0`, wood `#D9B98A`, brick
  `#D9A58C`, metal `#C9CED6`, sky `#EEF5FB`, and a further tint or two where two things must be
  told apart), outlines `#1B1F2A` at 1.5–2.5, hatching or a
  `<pattern>` fill where it helps. Textbook-figure style: clear, calm, no gradients for decoration.
- Labels already given: 14 px, `fill="#1B1F2A"`, with a thin leader line (1.2) to the part.
- **A pointer for each question**: `<g data-q="8"><circle cx=".." cy=".." r="14" fill="#fff"
  stroke="#1B1F2A" stroke-width="2.2"/><text x=".." y=".." text-anchor="middle"
  dominant-baseline="central" font-size="15" font-weight="700">8</text></g>`, with a leader
  line ending in a small dot on the part. Pointers sit in clear space, never on top of the
  drawing’s detail, and at least 34 apart. Give two to four parts their labels and number the rest. A word
  printed on the picture is no longer a wrong candidate for a gap, so do not print the best one.
- No answer of the passage is printed on a picture. A diagram is numbered by position (top to
  bottom, or clockwise), and the passage mentions the parts in another order.
- `img/reading/17-crystal-palace.svg` (an illustration) shows the style to keep to.
- **Look at it**: `node tools/figure.cjs NN` writes `build/figures/NN-what.png`. Open the PNG and
  check that nothing overlaps, no text is cut off at the edge, every leader line ends on the
  right part, and the thing is recognisable without its labels. Redraw until it is.

What makes IELTS reading hard, and must be in every passage:

- **Paraphrase.** A question never repeats the passage’s wording. The passage says “no wreck had
  been recorded”; the question says “no ships are known to have been lost”. Only the typed answer
  itself is taken word for word from the passage.
- **Distractors.** For a gap, another word of the right kind stands near the answer. In multiple
  choice, every wrong option is about something the passage mentions, and is wrong for a reason
  that can be pointed to.
- **NOT GIVEN is strict.** The passage talks about the subject of the statement but does not say
  the thing claimed (and does not contradict it). Never a statement on a subject the passage
  ignores, and never one that general knowledge makes true or false.
- **FALSE / NO contradicts**: the passage says something that cannot be true if the statement is.
- **One answer only.** Read every question against the whole passage as a candidate would: exactly
  one word, letter or heading fits. This is the most common fault; check it for every question.

## File format

```json
{
  "id": 7,
  "skill": "reading",
  "parts": [
    {
      "n": 1,
      "topic": "The lighthouses of the Eddystone",
      "intro": "optional: one line under the title",
      "letters": true,
      "paras": [
        "First paragraph … pinned together with pegs of [[9|marble]] …",
        "Second paragraph …"
      ],
      "groups": [ … ]
    }
  ]
}
```

- `topic` is the title of the passage (shown on the test list too).
- `letters: true` labels the paragraphs A, B, C …; needed for matching headings and matching
  information, and left out otherwise.
- `paras`: one string per paragraph. Plain text; `'single quotes'` for quotations and titles.
- `groups`: the question groups in order. Passage 1 covers 1–13, Passage 2 14–26, Passage 3 27–40.

### Answer markers in the passage

Wrap the words that give each answer in `[[q|words]]`. The candidate never sees the markers; the
result screen highlights the words, and “Where?” beside an answer jumps to them.

- **Typed answers:** wrap exactly the answer, nothing more: `pegs of [[9|marble]]`. The first
  entry in `answers` must equal the marked words.
- **Everything else:** wrap the phrase or sentence that proves the answer. For NOT GIVEN, wrap the
  nearest thing the passage does say on that subject.
- **Matching headings and matching information:** the marker must be inside the paragraph that is
  the answer (the checker verifies this).
- Every question needs a marker. A marker cannot contain `[`, `]` or `|`.

## Question groups

The page writes the standard instructions itself, so give only the content.

### `tfng`: True / False / Not Given, or Yes / No / Not Given

```json
{ "type": "tfng", "from": 1, "to": 7, "mode": "TRUE", "items": [
  { "q": 1, "text": "Fear of the reef led to shipwrecks in other places.", "answer": "TRUE" },
  { "q": 2, "text": "The first lighthouse was paid for by the government.", "answer": "FALSE" },
  { "q": 3, "text": "Winstanley spent several months as a prisoner.", "answer": "NOT GIVEN" } ] }
```

`"mode": "TRUE"` for facts (TRUE, FALSE, NOT GIVEN); `"mode": "YES"` for the writer’s views and
claims (YES, NO, NOT GIVEN), used in Passage 3. Statements follow the order of the passage. Use
all three answers in a group, in no pattern, with at least one NOT GIVEN.

### `match`: four kinds of matching, chosen by `style`

```json
{ "type": "match", "style": "headings", "from": 14, "to": 20,
  "options": ["A compass unlike a human one", "The dangers migrating birds face", "Feats that call for an explanation"],
  "items": [ { "q": 14, "text": "Paragraph A", "answer": "iii" } ] }
```

- `headings`: `options` are the headings, shown as i, ii, iii …; answers are those numerals. Give
  2–3 more headings than paragraphs. `text` is exactly `Paragraph A`. A heading sums up the whole
  paragraph; a wrong heading often matches one detail of it. Usually every paragraph is asked;
  with fewer questions than paragraphs, leave one or two unasked (not always the last).
- `paragraphs` (“Which paragraph contains the following information?”): no `options`; each item is
  a description (“a reference to …”, “an explanation of why …”) and its answer is a paragraph
  letter. Not in passage order. Add `"reuse": true` if a paragraph is the answer twice.
- `features`: `options` are people, places, periods or theories (A, B, C …), `boxTitle` their title
  (“List of Researchers”), and `lead` the instruction: “Look at the following statements (Questions
  21–24) and the list of researchers below. Match each statement with the correct researcher, A–E.”
  Add `"reuse": true` if a letter is used twice. One or two options may be unused.
- `endings`: “Complete each sentence with the correct ending.” `text` is the first half of a
  sentence, `options` are endings (2–3 more than the sentences). Every ending must fit the grammar
  of every beginning; only the meaning decides. In passage order.

### `gap`: completion and short answers

```json
{ "type": "gap", "from": 8, "to": 13, "layout": "notes", "title": "Smeaton's tower", "limit": "ONE WORD ONLY",
  "rows": ["# Design", "- shape copied from an {8} tree", "-- layers held together by pieces of {9}"],
  "answers": { "8": ["oak"], "9": ["marble"] } }
```

- `layout`: `notes`, `table`, `flow` (each row a box, arrows between), `sentences` (one gap per
  row), `summary` (each row a paragraph), `short` (each row a question ending in its box:
  `"What material were the pegs made of? {9}"`) or `diagram`.
- **`diagram`**: `"figure": "01-tower.svg"` is the drawing, with a numbered pointer for every
  question (see “Pictures”); `rows` are the labels under it, in note markup, each with its box:
  `"{4} : keeps the lowest courses from sliding"` or just `"{4}"`. `"kind": "map"` or `"plan"`
  changes “Label the diagram below”. With `options` the labels are chosen from a box of words.
  Word each label so that only the passage’s name for the part fits, not a description of it
  (“the name for the half-formed ice …”), and accept the answer with its adjective if the passage
  gives one (`["cable", "steel cable"]`).
- Row markup: `# Heading`, `- bullet`, `-- sub-bullet`; `{n}` is the answer box. A `table` layout
  uses `"table": [["Tower", "Built of", "Fate"], ["Rudyerd's", "{5} and stone", "destroyed by {6}"]]`.
  Gaps are numbered as the task is read (a table row by row), whatever their order in the passage.
- `limit`: `ONE WORD ONLY`, `ONE WORD AND/OR A NUMBER`, `NO MORE THAN TWO WORDS`,
  `NO MORE THAN TWO WORDS AND/OR A NUMBER`, `NO MORE THAN THREE WORDS`,
  `NO MORE THAN THREE WORDS AND/OR A NUMBER`.
- `answers`: for each question a list. The first is the words marked in the passage, unchanged;
  add only other forms an examiner accepts (`["1759"]`, `["colour", "color"]`). The answer must fit
  the grammar of the gap without changing the word, and no other word from the passage may fit.
  A hyphenated number (“twenty-four”) counts as one word.
- **Summary with a box of words:** give `"options": ["penalty", "authorities", …]` (more words than
  gaps, all the same part of speech where possible, and **not** the passage’s own words) and
  letters as answers: `"answers": { "37": "C" }`. No `limit`. No word of the box appears in the
  passage. `"listOf": "phrases"` changes the
  instruction’s “list of words”.

### `mcq` and `multi`

```json
{ "type": "mcq", "from": 27, "to": 31, "items": [
  { "q": 27, "stem": "What does the writer say about Hardin's essay in the first paragraph?",
    "options": ["…", "…", "…", "…"], "answer": "B" } ] }
{ "type": "multi", "from": 39, "to": 40, "stem": "Which TWO of the following claims does the writer make about zoos?",
  "options": ["…", "…", "…", "…", "…"], "answer": ["B", "E"] }
```

Multiple choice has **four** options, in passage order, the right letters spread across A–D. Do
not write letters in the options. A stem may be a question or the start of a sentence. The last
question of a group may ask about the whole passage (the writer’s purpose, the best title).
`multi` covers two questions (choose TWO of five) or three (choose THREE of six or seven); the
passage has one marker for each of its question numbers, each on the proof of one right option.

## Checklist before you finish a test

1. `node tests/check-tests.cjs rN` passes with no ERROR and no warning, and
   `node tools/mechanics-reading.cjs N` and `node tools/variety-reading.cjs` find no fault.
2. Answer every question from the passage alone, as a candidate. Exactly one answer fits; each
   NOT GIVEN really is not given; each FALSE is contradicted.
3. No question repeats the passage’s wording around its answer.
4. The facts in the passages are true.
5. No question, label or caption gives away the answer to another question.
6. The test has a picture, and you have looked at it (`node tools/figure.cjs N`).
7. `node tools/format-test.cjs rN`.
