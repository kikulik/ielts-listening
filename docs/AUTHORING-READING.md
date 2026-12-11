# Writing a reading test

Each test is one file, `data/reading/NN.json`. It is an IELTS **Academic Reading** paper as in the
Cambridge IELTS books: three passages, 40 questions, 60 minutes. Every test must be original work:
never copy or closely paraphrase a Cambridge, IDP or British Council passage or question.
`data/reading/01.json` is the model to follow.

```bash
node tests/check-tests.cjs r7       # check reading test 07; fix every ERROR, and the warnings too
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

- **Length:** 750–950 words a passage, 2,300–2,800 in all. 6–9 paragraphs.
- **Style:** the register of a serious magazine, a popular-science book or a university
  publication. Formal, dense, exact; British spelling. No headings inside the passage, no bullet
  points, no “you”. A title, and sometimes one line of introduction under it.
- **Facts must be true.** Write about subjects where the facts are well established, and do not
  invent researchers, dates, statistics or quotations. If you are not sure of a detail, leave it out.
- **Each test uses at least six question types**, and no passage has only one.

## Variety (from test 31)

Tests 1–30 share one mould and the learner knows it: Passage 1 the history of an invention with
True / False / Not Given first; Passage 2 a lettered passage about nature that opens with headings
or “which paragraph”; Passage 3 a debate with multiple choice and Yes / No / Not Given. The real
tests (Cambridge IELTS 16–21) are not so regular, so from test 31 on **every test is built to its
own plan**, and the plan overrides the “Usual tasks” column above.

- **Subjects** from every field, and in any passage: art and music, a life, archaeology, business
  and management, psychology, language, medicine, sport, transport, maps, astronomy, geology.
  Not three passages of one kind in a test, and no subject already used (`data/reading-catalog.json`).
- **Kinds of text:** a biography, a case study, an experiment and its later re-evaluation, rival
  explanations of one thing, a process, a problem and what was done about it. Passage 3 is still
  the hardest but need not be a debate; a demanding explanatory text with True / False is fine.
- **Lettered paragraphs** in any passage, Passage 1 included, and Passage 2 sometimes without.
- **Tasks in different places.** Passage 1 may open with headings, a table, a flow-chart, short
  answers or multiple choice. Use two separate choose-TWO questions sometimes, matching features
  with places, theories or kinds of thing as well as researchers, and a Passage 3 with no Yes / No.
- **Word limits** differ between the completion tasks of a test.
- `node tools/variety-reading.cjs 31-40` prints how each passage is built and fails if a passage
  is built like the old tests, if two tests build the same passage the same way, or if a test
  opens with the same task as the one before it.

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
  paragraph; a wrong heading often matches one detail of it. Usually every paragraph is asked.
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
  row), `summary` (each row a paragraph) or `short` (each row a question ending in its box:
  `"What material were the pegs made of? {9}"`).
- Row markup: `# Heading`, `- bullet`, `-- sub-bullet`; `{n}` is the answer box. A `table` layout
  uses `"table": [["Tower", "Built of", "Fate"], ["Rudyerd's", "{5} and stone", "destroyed by {6}"]]`.
- `limit`: `ONE WORD ONLY`, `ONE WORD AND/OR A NUMBER`, `NO MORE THAN TWO WORDS`,
  `NO MORE THAN TWO WORDS AND/OR A NUMBER`, `NO MORE THAN THREE WORDS`,
  `NO MORE THAN THREE WORDS AND/OR A NUMBER`.
- `answers`: for each question a list. The first is the words marked in the passage, unchanged;
  add only other forms an examiner accepts (`["1759"]`, `["colour", "color"]`). The answer must fit
  the grammar of the gap without changing the word, and no other word from the passage may fit.
- **Summary with a box of words:** give `"options": ["penalty", "authorities", …]` (more words than
  gaps, all the same part of speech where possible, and **not** the passage’s own words) and
  letters as answers: `"answers": { "37": "C" }`. No `limit`. `"listOf": "phrases"` changes the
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
not write letters in the options. A stem may be a question or the start of a sentence.

## Checklist before you finish a test

1. `node tests/check-tests.cjs rN` passes with no ERROR and no warning.
2. Answer every question from the passage alone, as a candidate. Exactly one answer fits; each
   NOT GIVEN really is not given; each FALSE is contradicted.
3. No question repeats the passage’s wording around its answer.
4. The facts in the passages are true.
5. `node tools/format-test.cjs rN`.
