# Writing a listening test

Each test is one file, `data/tests/NN.json` (`01.json` … `60.json`). The audio is made from
the transcript by a speech engine, so the transcript **is** the recording. Every test must be
original work: never copy or closely paraphrase a Cambridge, IDP or British Council test.

After writing or changing a file, run the checker and fix every ERROR:

```bash
node tests/check-tests.cjs 7        # one test
node tools/format-test.cjs 7        # tidy the file layout (one transcript line per row)
```

## The level to aim for

Match real IELTS Academic/General Listening (the four-part test in Cambridge IELTS 15–19):
a candidate at **band 6.5 should score about 26–29 of 40**, band 8 about 35–36. Within each
part: about 3 straightforward questions, 5 that need careful listening, 2 hard ones. Part 1 is
the easiest; Parts 3 and 4 the hardest.

What makes real IELTS hard, and must be in every part:

- **Distractors.** The wrong answer is said first, then corrected or rejected:
  “It’s £35 a night… oh no, sorry, that was last year’s price. It’s [[3|£38]] now.”
  “We thought about Tuesday, but the hall’s booked, so it’ll be [[4|Thursday]].”
  In multiple choice, **every option is mentioned**, but only one fits the question.
- **Paraphrase.** Question wording differs from the recording. The question says “cheapest”,
  the speaker says “it won’t cost you as much as the others”. Never copy the sentence around
  a gap word-for-word from the transcript into the question. Typed answers themselves are the
  exact words spoken.
- **Speakers change their minds, hedge, and disagree** (Part 3), and the answer is the final
  agreed view.
- **Natural speed and no signalling.** Do not make answers stand out (“the answer is…”).
  Information comes at normal conversational pace, often in the middle of a sentence.
- **Spelling and numbers** in Part 1: a surname or street name spelled letter by letter,
  a phone number, a postcode, a price, a date or a time. The recording spells them slowly with
  a pause after every letter, as in the Cambridge tests (see “Pace of the recordings”).
- **Answers come in question order** in the recording (except within a choose-two group).
  Leave 2–4 sentences between consecutive answers, more in Parts 3 and 4.

## Variety: no two tests alike

Tests 1–30 were written to one mould, and a learner who has done them can answer from the mould
instead of from listening. Every Part 1 is a phone call with a form and ONE WORD AND/OR A NUMBER;
question 1 is nearly always a surname spelled out; every Part 4 is notes with ONE WORD ONLY;
multiple choice always has three options; and half of all typed answers come straight after
“but”, “instead”, “now” or “used to”, so “write down whatever is said after the correction” works.
Real tests (Cambridge, and the Longman *Practice Tests Plus* books) are far less regular. From
test 31 on, each test is built to a different plan:

- **Settings.** Part 1 is not always a phone call: someone at a counter or desk, a street
  survey, two friends planning something, three people (a couple and an agent). Part 2 can be a
  radio interview (two speakers), a guided walk, a museum talk, a briefing, a podcast. Part 3 can
  be three people (two students and a tutor), and the student is not always “her”. Part 4 is
  usually a lecture, but can be a student’s presentation or a talk to a society.
- **Tasks.** Use the whole range in every part: short-answer questions, sentence and summary
  completion, flow-charts, tables, classification (three options for five items), matching,
  choose two or three, map, plan and diagram labelling. Multiple choice sometimes has four
  options (A–D). Vary the section splits (1–4/5–10, 1–7/8–10, 11–16/17–20).
- **Word limits.** At least three different limits in a test, NO MORE THAN TWO or THREE WORDS
  (AND/OR A NUMBER) among them, also in Part 4.
- **Spelling and numbers.** Spell something at a different question each time, not always the
  caller’s surname at question 1: a street, a company, a dog’s name, a code.
- **How the answer is reached.** Use many ways, none more than three times in a test:
  1. the right answer first, the wrong one after it: “We’ll take the 14th; the 21st is too late.”
     “It’s in the small hall, not the main one.”;
  2. a query, and the first answer stands: “Wasn’t that moved to Friday?” “No, it’s still on
     Thursday.”;
  3. a mishearing put right by the other speaker: “Fifteen?” “Fifty. Five, oh.”;
  4. two values for different things, and the question asks for one: adults and children,
     weekdays and weekends, this branch and the other;
  5. a list in which only one item fits the question’s condition, said in other words;
  6. no distractor: said once, in the middle of a sentence, in words that paraphrase the
     question;
  7. the answer from the other speaker (in Part 1 the customer gives it, the agent repeats a
     wrong version, the customer corrects);
  8. the familiar correction (“It used to be X, but now it’s Y”), at most three times.
- **Where the answer sits.** Not always at the end of the turn, nor straight after a correction
  word.

`node tools/variety.cjs 31-40` prints these habits for each test and the parts that two tests
build the same way. Keep the share of typed answers right after a correction word (but, instead,
now, actually, changed, used to, originally, last year, was going to, sorry, in the end) **at 30%
or less**; tests 1–30 average 49%.

## From test 41: about 10% harder, more academic language

The learner found tests 31–40 good and asked for the next ones a step harder: harder sentences and
more academic language. Tests 41 on keep everything in “Variety” and add this. The pace of the
recordings does **not** change (never faster); the difficulty is in the language and the questions.

- **Target.** Band 6.5 scores about 24–27 of 40 (31–40: 26–29). In each part about 2
  straightforward questions, 5 that need careful listening, 3 hard ones.
- **Sentences.** Longer, with subordinate and relative clauses, concessions (“while the first
  survey was encouraging, it was the follow-up that …”), passives, conditionals and hedging
  (“it would appear that”, “to some extent”, “by no means”). The information that answers a
  question often sits inside such a sentence, not in a short one of its own.
- **Vocabulary.** Parts 3 and 4 use the register of a seminar and a lecture: words of the Academic
  Word List and beyond (hypothesis, constraint, proportion, derive, subsequent, prevalent,
  ambiguous, offset, incentive, erode), nominal style (“the gradual abandonment of …”), the terms of
  the subject explained once and then used. Parts 1 and 2 stay everyday in subject, but the speakers
  are articulate adults: idiom and less common words (“a nominal fee”, “waive”, “by and large”,
  “prior to”, “subject to availability”), fewer repetitions and fewer summing-up sentences.
- **Paraphrase further from the recording.** Questions and options use more abstract words than the
  speaker (“we couldn’t get anyone to fill them in” → “a low response rate”). Several multiple-choice
  and matching questions per test ask for an attitude, a reason or an implication that is never
  stated in one phrase.
- **Closer distractors.** Around most typed answers a second word of the same kind (another
  material, another date, another figure) is said and fits the gap grammatically but not in meaning.
  Numbers are less round (1,850; 17.5%; three-quarters; the 1670s).
- **Typed answers** are still ordinary words a band 6.5 candidate can spell, and each must be heard
  clearly (the Whisper check must find it): harder to *catch*, not harder to *spell*. More answers of
  two words.
- **Length.** The upper half of each part’s range (Part 3: 950–1,050 words; Part 4: 900–1,000).

## From test 51: the exam's own frame

The learner asked for ten listening tests “from the same reference” as reading tests 41–50: the real
Cambridge tests. The 24 tests of Cambridge IELTS 16–21 were measured (task types, limits, breaks,
transcripts with timings, answers and where each is said) with the same code that measures ours.
The real tests are much more regular than tests 31–50, shorter, and their answers are plainer words.
Tests 51 on keep to these figures; tests 1–50 stay as they are. `node tools/variety.cjs 51-60`
prints each test's measures beside the exam's and fails if one leaves the frame
(`tools/exam-listening.cjs`).

| | Cambridge 16–21 | tests 41–50 |
|---|---|---|
| Words spoken: Part 1 / 2 / 3 / 4 | 626 / 696 / 735 / 712 (a test 2,770; 2,600–3,130) | 947 / 943 / 1,048 / 996 (3,905) |
| Words a sentence: Part 1 / 2 / 3 / 4 | 8.9 / 15.4 / 10.7 / 16.5 | 11.0 / 19.7 / 12.0 / 21.3 |
| Part 1 | ten gaps of notes, a form or a table and nothing else, in every test; one task in 71%, two in 29% | two tasks, one of them not completion |
| Part 4 | one set of notes, 31–40, ONE WORD ONLY in 23 of 24 | two tasks, never notes alone |
| Kinds of task in a test | 4 (3–5) | 5–7 |
| Limits | ONE WORD ONLY 59%, ONE WORD AND/OR A NUMBER 39% | six different limits |
| Typed answers of one word or a number | 98% | 66% |
| Answer words | 6.6 letters, 21% of nine letters or more (egg, tower, soil, fuel, oxygen) | 9.1 letters, 47% |
| Typed answers straight after a correction word | 19% (5–35%) | 1% |
| Typed answers with a wrong candidate said near them | 25%; with letters to choose, 42% | — |
| Words from one answer to the next | 51–70 (never under 19 in Part 1, 23 in Part 4) | 79–91 |
| A note row round a gap | Part 1: 3.5 content words, Part 4: 5.6; 45% of them heard near the answer | Part 4: 13 words, 34% |
| Words on the question paper: Part 1 / 2 / 3 / 4 | 88 / 151 / 189 / 158 | 121 / 151 / 202 / 184 |
| Multiple choice | always three options; half the stems are questions, half the start of a sentence; an option 5.5 words | three or four options |
| Choose TWO of five | 2.4 sets a test | 1.1 |
| Matching | 1.3 sets a test: 6 items / 8 options, 5 / 7 or 4 / 6; now and then three options used again | 5 / 7 |
| Map or plan | one test in four, in Part 2 | four in ten |
| Spelling in Part 1 | a name spelled out in one test of five; about one number and one or two names among the ten answers | spelling in most tests |

So, for tests 51 on:

- **Part 1** (540–760 words, about 650; two speakers): ten gaps, as notes, a form or a table, or two
  of these (1–6 notes and 7–10 a table). ONE WORD AND/OR A NUMBER, sometimes ONE WORD ONLY. The
  rows are short labels (“Cost of hire: £{3} a day”, “Bring: a {7}”). The break is after question
  4, 5 or 6. About one answer is a number (a price, a date, a time), one or two are names (a day, a
  month, a street), and in two or three tests of ten a name or a code is spelled out, at a different
  question each time.
- **Part 2** (610–800, about 700; one speaker, a host only now and then): two or three tasks from
  multiple choice (three options), choose TWO of five (two sets, one after the other), matching,
  and in one test of four a map or plan to label. The break is after 14, 15 or 16.
- **Part 3** (610–890, about 740; two speakers, students or a student and a tutor): two or three
  tasks from the same list. The commonest build is two sets of choose TWO and then six items to
  match to eight options; multiple choice with matching is next. In one test of eight a flow-chart
  (ONE WORD ONLY, or a box of words). The break is after 24, or after 25 or 26.
- **Part 4** (590–800, about 710; one speaker, no break): one set of notes for 31–40, ONE WORD
  ONLY: three or four headings, 13–18 bullets, ten of them with a gap, about 160 words on the paper.
  A bullet with a gap has five or six content words and keeps about half of them from the
  recording; the gap itself is a plain noun, verb or adjective said once.
- **Answers** are words every band 6 candidate knows and can spell. The difficulty is in catching
  them: the speaker says a second word of the same kind near one answer in four (“170 acres, that's
  69 hectares”), corrects themselves or the other speaker before one answer in five, and goes
  straight on. Do not use the rarer vocabulary of tests 41–50 for answers.
- **Sentences** are the exam's: short turns in Part 1, a talk in Part 2 at about 15 words a
  sentence, a lecture in Part 4 at about 16. Not the long, clause-heavy sentences of tests 41–50.
- **What still varies**, as in the exam: the setting (Part 1 is a phone call in about half, else a
  desk, a survey, two friends or neighbours, a first day at work), the tasks of Parts 2 and 3 and
  their order, where the breaks fall, form or notes or table in Part 1, the subject of the lecture.
  No two tests of 51 on build both Part 2 and Part 3 the same way. The habits of tests 1–30 that
  the exam does not have stay out: question 1 is not always a spelled surname, and not half of the
  answers come after “but”.
- **From test to test.** Ten tests written apart came back with the same stock: “Thursday” the
  answer in seven of them, “library” and “text” in three, a Helen Marsh in two, B and D the right
  pair in eight of twenty choose-two tasks, two pairs of students whose café recordings were too
  noisy. A learner who sits the tests in order learns such habits faster than any vocabulary. So
  when a batch is written, read the answers, the names and the right letters of all its tests
  side by side: an answer word in at most two tests of a batch, people and places named
  differently, the right pairs and the first multiple-choice letter spread evenly, no two
  discussions that turn on the same incident. `node tools/variety.cjs 51-60` marks with `REPEAT`
  an answer word or a speaker's name in three or more tests and a pair of letters that is right
  in more than a quarter of the choose-two tasks.
- The pace of the recordings does not change. The real recordings run at about 150–175 words a
  minute while someone speaks; ours stay at the rules in “Pace of the recordings”.

## Blueprint per part

| Part | Who | Length (words) | Usual tasks |
|---|---|---|---|
| 1 | Two (or three) people, everyday transaction: a phone call, at a counter, a survey, friends planning | 750–950 | Form / note / table completion, sometimes with multiple choice, matching, sentence completion or short answers; ONE WORD AND/OR A NUMBER or up to TWO/THREE WORDS |
| 2 | One speaker (sometimes introduced by a host), everyday social context: tour, talk, radio item | 750–950 | Multiple choice, map/plan labelling, matching, choose two, notes |
| 3 | Two or three people, education or training: students and/or a tutor discussing an assignment | 850–1050 | Multiple choice, matching opinions, choose two, flow-chart, sentence completion |
| 4 | One speaker, academic subject (a lecture, a student’s presentation, a talk to a society), **no break** | 800–1000 | Note completion, ONE WORD ONLY, or a table, flow-chart, sentences, summary, diagram, matching, multiple choice, short answers, with other limits |

These lengths and tasks are for tests 1–50. Tests 51 on have the exam's own, in “From test 51”.

Parts 1–3 have **two sections** (a break where the candidate reads the next questions);
Part 4 has **one**. Section splits are usually 1–5/6–10 (or 1–6/7–10), 11–15/16–20,
21–25/26–30.

## File format

```json
{
  "id": 7,
  "parts": [
    {
      "n": 1,
      "topic": "Booking a holiday cottage",
      "context": "a woman phoning a holiday cottage agency",
      "speakers": {
        "A": { "name": "Agent", "g": "m", "accent": "gb" },
        "B": { "name": "Mrs Okafor", "g": "f", "accent": "gb" }
      },
      "sections": [
        { "from": 1, "to": 5, "lines": [
          ["A", "Good morning, Seaview Cottages. Daniel speaking. How can I help?"],
          ["B", "Hello. I'd like to book a cottage for the first week of June, if there's anything left."],
          ["A", "Let me have a look. Can I take your surname first?"],
          ["B", "Yes, it's [[1|Okafor]]. That's O-K-A-F-O-R."]
        ] },
        { "from": 6, "to": 10, "lines": [ ["A", "..."] ] }
      ],
      "groups": [
        { "type": "gap", "from": 1, "to": 10, "layout": "form", "title": "COTTAGE BOOKING FORM",
          "limit": "ONE WORD AND/OR A NUMBER",
          "rows": ["Surname: {1}", "Number of guests: {2}", "# Requirements", "Price per night: £{3}", "..."],
          "answers": { "1": ["Okafor"], "2": ["5", "five"], "3": ["38"] } }
      ]
    }
  ]
}
```

- `topic`: a short title shown on the test list.
- `context`: finishes the narrator’s sentence “You will hear …”, lower case, no full stop:
  “a woman phoning a holiday cottage agency”, “a guide talking to visitors at a restored mill”,
  “two students discussing a presentation on urban beekeeping”, “part of a lecture on the history of glass”.
- `speakers`: ids are 1–3 capital letters. `name` is shown in the transcript (use a role like
  “Receptionist” or a first name). `g` is `"m"` or `"f"`; `accent` is `"gb"` or `"us"`.
  Mostly British; include at least one American speaker somewhere in each test. Speakers
  in one part must be distinguishable (different gender or accent where possible).
- Optional `"kind"` on a part (`"conversation"`, `"talk"`, `"interview"`, `"discussion"`) changes the narrator’s
  “Before the … continues” line. Defaults: conversation for Parts 1 and 3, talk for Part 2.
- `sections[].lines`: `["SPEAKER_ID", "what they say"]`, one turn per line. Monologue
  paragraphs of 2–5 sentences per line.

### Answer markers in the transcript

Wrap the words that give the answer in `[[q|words]]`. The audio says only the words; the
review screen highlights them so the learner can see where each answer was.

- **Typed answers:** wrap exactly the answer words, at the place where the correct answer is
  stated (not the distractor). The first entry in `answers` must equal the marked words
  (capitals, `£ $ €`, `9:30`/`9.30`, `1,500`/`1500` and hyphens do not matter).
- **Letter answers** (multiple choice, matching, map): wrap the phrase (a few words to a clause)
  that proves the right option. Never wrap a distractor.
- Every question needs at least one marker, inside the section that covers it.
- For a spelled name, put the marker on the word, not the letters: `It's [[1|Okafor]]. That's O-K-A-F-O-R.`

## Question groups

Each part’s `groups` cover its ten questions in order (1–10, 11–20, 21–30, 31–40).
The page writes the standard IELTS instructions itself (“Complete the notes below. Write ONE
WORD ONLY for each answer.”, “Choose the correct letter, A, B or C.” …), so give only the
content.

### `gap`: form, notes, table, flow-chart, sentence or summary completion

```json
{ "type": "gap", "from": 31, "to": 40, "layout": "notes", "title": "The history of glass",
  "limit": "ONE WORD ONLY",
  "rows": [
    "# Early glass",
    "- first made in Mesopotamia, probably by accident",
    "- early objects were mainly {31} and small containers",
    "-- coloured with metal {32}",
    "# Roman developments"
  ],
  "answers": { "31": ["beads"], "32": ["oxides"] } }
```

- `layout`: `form` (rows like `"Label: value {n}"`), `notes`, `table`, `flow` (each row is a
  box, arrows between), `sentences` (one gap per row), `summary` (each row a paragraph).
- Row markup: `# Heading`, `- bullet`, `-- sub-bullet`. `{n}` is the answer box for question n.
  Put the unit next to the box when the answer is a number: `£{3}`, `{4} minutes`.
- `table` layout uses `"table"` instead of `rows`: the first row is the headings;
  `\n` breaks a line inside a cell; `""` is an empty cell.
  `"table": [["Day", "Activity", "Cost"], ["Monday", "{11} tour", "£{12}"], ["Tuesday", "boat trip\n- bring a {13}", "free"]]`
- `limit`: one of `ONE WORD ONLY`, `ONE WORD AND/OR A NUMBER`, `NO MORE THAN TWO WORDS`,
  `NO MORE THAN TWO WORDS AND/OR A NUMBER`, `NO MORE THAN THREE WORDS`,
  `NO MORE THAN THREE WORDS AND/OR A NUMBER`. Every accepted answer must keep to it
  (“9.30” and “£45” count as one number; a hyphenated word is one word).
- `answers`: for each question, a list. The first is the marked words; add only other forms a
  real examiner accepts: `["5", "five"]`, `["colour", "color"]`, `["9.30", "9.30am"]`. The answer
  must fit the gap grammatically, and only one word or phrase from the recording may fit.
- With a box of words instead of typing (“Choose FOUR answers from the box”), give
  `"options": ["noise", "cost", ...]` (5–12 options, more than the gaps) and letters as answers:
  `"answers": { "27": "C", "28": "A" }`. No `limit` then.

### `mcq`: one correct letter

```json
{ "type": "mcq", "from": 11, "to": 14, "items": [
  { "q": 11, "stem": "Why was the mill closed in 1962?",
    "options": ["The river had become too shallow.", "Cheaper flour came from abroad.", "The building was unsafe."],
    "answer": "B" } ] }
```

Three options (four is rare). Do not write letters in the options; the page adds A, B, C.
All options must be plausible and mentioned in the recording. Spread right answers across A/B/C.

### `multi`: choose TWO (or THREE) letters

```json
{ "type": "multi", "from": 15, "to": 16, "stem": "Which TWO facilities are new this year?",
  "options": ["a café", "a gift shop", "a children's playground", "an electric bus", "free lockers"],
  "answer": ["A", "D"] }
```

Five options for two answers (seven for three). Each right letter is one mark, any order.
At least two of the wrong options should be mentioned and ruled out.

### `match`: matching to a box of options

```json
{ "type": "match", "from": 17, "to": 20, "lead": "What does the speaker say about each of the following rides?",
  "boxTitle": "Comments",
  "options": ["It is closed for repairs.", "It is suitable for young children.", "It has a height limit.", "It is the most popular.", "It is free on weekdays."],
  "items": [ { "q": 17, "text": "The Big Wheel", "answer": "D" } ] }
```

Usually more options than items (one or two are never used). If there are fewer options than
items (for example three opinions A–C for five items), letters may be used more than once;
the page says so. Items follow the recording order; options do not.

### `map`: map or plan labelling

```json
{ "type": "map", "from": 15, "to": 20, "kind": "map", "title": "Hartley Mill site",
  "map": { "shapes": [
    { "k": "zone", "x": 0, "y": 0, "w": 600, "h": 400, "fill": "grass" },
    { "k": "path", "pts": [[0, 330], [600, 330]], "w": 26, "fill": "road", "label": "Mill Lane" },
    { "k": "path", "pts": [[90, 0], [90, 400]], "w": 30, "fill": "water", "label": "River Wey" },
    { "k": "zone", "x": 150, "y": 60, "w": 140, "h": 90, "fill": "building", "label": "Mill" },
    { "k": "round", "x": 450, "y": 150, "rx": 70, "ry": 40, "fill": "water", "label": "Mill pond" },
    { "k": "gate", "x": 300, "y": 318, "text": "Entrance" },
    { "k": "spot", "x": 220, "y": 220, "letter": "A" },
    { "k": "spot", "x": 380, "y": 250, "letter": "B" }
  ] },
  "items": [ { "q": 15, "text": "Café", "answer": "B" } ] }
```

- Canvas is 600 wide × 400 high, origin top-left, **north is up** (a compass is drawn in the
  top-right corner; keep x > 540, y < 60 free). Shapes draw in order: background first.
- `zone` (rectangle): `x y w h`, `fill` one of grass, field, wood, water, sand, paving,
  building, room, parking, plain; optional `label`.
- `round` (ellipse): centre `x y`, radii `rx ry`, same fills, optional `label`.
- `path` (road, river, footpath): `pts` [[x, y], …], width `w` (8–40), `fill` one of road,
  path, water, rail, corridor; optional `label`.
- `spot`: a lettered circle for the answer letters, A, B, C… in any order on the map,
  at least 30 apart. Use 1–3 more letters than questions.
- `gate` (entrance marker), `you` (“You are here”), `label` (free text) with `x y text`.
- Labelled landmarks (entrance, roads, the river, two or three named buildings) are what the
  speaker uses for directions. The lettered spots are the places asked about, unlabelled.
- **The directions in the transcript must match the drawing exactly**: “as you come in through
  the entrance, the café is on your right, just past the mill pond” must be true of the
  coordinates. Use north/south/east/west, left/right from the entrance, opposite, next to,
  between, at the far end, in the corner. A plan of a building uses `room` zones and
  `corridor` paths.

### Diagrams: a machine, a building in cross-section, a piece of equipment

Two forms, both drawn with the same shapes as a map but **without a compass** (keep the top-right
corner free anyway, it reads better):

- **Letters on the drawing** (“Label the diagram below. Choose the correct letter, A–H”): a `map`
  group with `"kind": "diagram"`. The items are the parts named in the recording (`"text": "Filter"`).
- **Typed labels** (“Label the diagram below. Write ONE WORD ONLY for each answer”): a `gap` group
  with `"layout": "diagram"`, a `map` drawing, and `rows`. Each `spot` carries a question number
  instead of a letter (`{ "k": "spot", "x": 300, "y": 110, "letter": "35" }`), one per question in
  the group. The rows are the answer boxes, with any words that go with them:
  `"rows": ["{35}", "{36} made of brick", "a layer of {37} on the floor"]`.

```json
{ "type": "gap", "from": 35, "to": 38, "layout": "diagram", "title": "An eighteenth-century ice house",
  "limit": "ONE WORD ONLY",
  "map": { "shapes": [
    { "k": "zone", "x": 0, "y": 300, "w": 600, "h": 100, "fill": "field" },
    { "k": "round", "x": 300, "y": 230, "rx": 230, "ry": 140, "fill": "grass" },
    { "k": "round", "x": 300, "y": 250, "rx": 110, "ry": 120, "fill": "plain" },
    { "k": "path", "pts": [[410, 240], [590, 240]], "w": 26, "fill": "corridor" },
    { "k": "label", "x": 120, "y": 60, "text": "earth mound" },
    { "k": "spot", "x": 300, "y": 110, "letter": "35" }, { "k": "spot", "x": 200, "y": 250, "letter": "36" },
    { "k": "spot", "x": 500, "y": 240, "letter": "37" }, { "k": "spot", "x": 300, "y": 385, "letter": "38" }
  ] },
  "rows": ["{35}", "{36} walls", "{37} with several doors", "{38} at the bottom"],
  "answers": { "35": ["dome"], "36": ["brick"], "37": ["passage"], "38": ["drain"] } }
```

The speaker goes round the drawing in question order (“at the very top… below that… on the right
side…”), and what they say must be true of the coordinates, as for a map. Diagram sections are
spoken at the slower map pace. To look at a drawing: serve the folder and open
`tools/map-preview.html?t=N`, or render `IL.map.svg(map, title, false)` from `js/render-map.js` in
Node into an HTML file and screenshot it with headless Chrome.

## Writing speech the voices can say

The recording is made by a speech engine. Write exactly what the speaker says, with these
conventions so it is read correctly:

| Write | Heard as |
|---|---|
| `O-K-A-F-O-R` (capitals joined by hyphens) | “O … K … A … F … O … R”, slowly, a pause after every letter (double letters are said “double R”) |
| `0798 445 2210` (phone numbers, starting with 0, in groups) | “oh seven nine eight … double four five … double two one oh”, a pause after each group |
| `BS7 4QN`, `JX472` (codes: capitals and digits) | character by character, a pause after each, a longer one between the halves |
| `£38`, `£12.50`, `$45`, `€20` | “thirty-eight pounds”, “twelve pounds fifty” |
| `9.30`, `10.15 am`, `7 pm`, `6 o'clock` | “nine thirty”, “ten fifteen a.m.” |
| `1998`, `2024` | “nineteen ninety-eight”, “twenty twenty-four” |
| `2,500` (commas in numbers of 1,000 and more) | “two thousand five hundred” |
| `15%`, `21st March`, `the 3rd of May` | as expected |

- Words spelled one way but said two ways are often said wrongly: *lead* the metal, *read* in
  the past, thread *wound* round, foxes *live* for, gates *close* at, my daughter *lives* there.
  Add them to the test’s optional top-level `"say"` object, from the exact words in the
  transcript to a spelling the engine reads right:
  `"say": { "but lead": "but led", "She read it out": "She red it out", "gates close at": "gates cloze at" }`.
  Only the recording changes; the transcript and the answers stay as written, and the checker
  makes sure every phrase is in the transcript. *use* as a verb is handled for you.
  To see how the engine will say something:
  `.venv/bin/python -c "from kokoro_onnx.tokenizer import Tokenizer; print(Tokenizer().phonemize('but lead', 'en-gb'))"`.
- No ellipses, brackets, stage directions, `um`, `er`, emails or web addresses.
  Hesitation is fine as words: “Well,” “Oh,” “Right,” “Let me see,” “Hmm,” “Actually,”.
- Use British spelling everywhere (colour, centre, programme), also for American speakers.
- Numbers of 1,000 and more need the comma, otherwise they are read digit by digit.

## Pace of the recordings

These are rules for every recording. `tests/checks/pace.cjs` checks them on each test’s speech
plan and stops the build if one is broken, so they cannot be undone by accident. The numbers live in
`SPEED`, `SLOW` and `SPELL_GAP` in `tools/speech.cjs`; never make them faster.

- **Cambridge pace.** About 150–170 words a minute with the pauses, like the Cambridge IELTS
  recordings: every voice speaks 10% slower than its own speed (0.9 or slower).
- **Spelling like the Cambridge tests.** A listener must be able to write down every letter of a
  name spelled out (N … I … K … O … L … O … Z). A sentence with spelling is spoken 20% slower (0.8
  or slower), and the letters get a pause of at least 0.45 s after each one, about three-quarters
  of a second per letter. There is a pause of at least 0.4 s before the first letter and after the
  last. Phone numbers and codes are read the same way: a pause after each character of a code, and
  after each group of a phone number (0.7 s).
- **Maps and plans** are spoken 20% slower (0.8 or slower), with 25% longer pauses between
  sentences, so there is time to follow the directions on the map.

How the spelling is recorded: `tools/say.cjs` marks everything read character by character,
`tools/speech.cjs` turns the sentence into a list (“It’s, N, I, K, O, L, O, Z.”) with the pause
wanted after each comma, and `tools/audio/synth.py` says the whole sentence in one recording and
widens the gap after each letter to that pause. Do not record the letters one by one: the voices
add a stray sound before a single letter said alone.

## Checklist before you finish a test

1. `node tests/check-tests.cjs N` passes with no ERROR (fix warnings about length too).
2. Read each question against the transcript as a candidate would: exactly one option or word
   fits, the distractor is clearly rejected, and the answer is heard after the previous one.
3. Every typed answer is in the recording, spelled as the key spells it, and keeps to the limit.
4. Maps and diagrams: walk the directions on the coordinates.
5. `node tools/variety.cjs N`: no more than 30% of typed answers after a correction word, and
   nothing in Part 1 or Part 4 flagged as built like the old tests. From test 51: no line marked
   `FRAME`, and for the whole batch (`node tools/variety.cjs 51-60`) no line marked `REPEAT`.
6. `node tools/format-test.cjs N`.
