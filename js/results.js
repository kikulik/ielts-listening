/* IELTS Listening Practice: the result screen. Band, marks by part and question type, a tip for
   the weakest type, every answer against the key, and the transcripts. */
(function (IL) {
  const $ = IL.$;
  const MESSAGES = [
    [8, 'Excellent. That is expert-level listening.'],
    [7, 'Very good. You are catching nearly everything, distractors included.'],
    [6, 'Good. A few more marks in Parts 3 and 4 will lift your band.'],
    [5, 'A fair start. Listen again to the sections where you lost marks and read along.'],
    [0, 'Keep going. Try practice mode, pause after each answer, and read the transcript afterwards.']
  ];
  const TIPS = {
    form: 'Form completion: before each section, decide what each gap needs: a number, a name, a day? Names are spelled out, so write each letter as you hear it.',
    notes: 'Note completion: read the notes ahead of the speaker and listen for the words around each gap, which are often paraphrased. Check spelling and plurals.',
    table: 'Table completion: read across the rows and down the columns first, so you know what is missing in each cell.',
    flow: 'Flow-charts follow the order of a process. Listen for sequence words: first, then, after that, finally.',
    sentences: 'Sentence completion: the answer must fit the grammar of the sentence and keep to the word limit.',
    summary: 'Summary completion: read the whole summary first and predict the kind of word for each gap.',
    short: 'Short-answer questions: underline the question word (what, where, how many) and listen for that kind of answer. Keep to the word limit.',
    diagram: 'Diagram labelling: look at the drawing first and name to yourself what each part might be. The speaker goes round the drawing in order: top, bottom, inside, next to.',
    mcq: 'Multiple choice: usually every option is mentioned. Listen for the one that answers the exact question, and for words like “but”, “actually” and “in the end”.',
    multi: 'Choose two: cross out options as the speakers reject them. Each right letter is a mark, so always choose two.',
    match: 'Matching: read the box first and think of other ways to say each option. The speakers rarely use the same words.',
    map: 'Maps and plans: find the entrance or “You are here” first, then follow the speaker’s route: left, right, opposite, past, next to.'
  };
  const READING_MESSAGES = [
    [8, 'Excellent. That is expert-level reading.'],
    [7, 'Very good. You are finding nearly every answer, the Not Given ones included.'],
    [6, 'Good. A few more marks in Passage 3 will lift your band.'],
    [5, 'A fair start. Look at where each answer is in the passages and see how the question rewords it.'],
    [0, 'Keep going. Try practice mode with no time limit, then check every answer against the passage.']
  ];
  Object.assign(TIPS, {
    short: 'Short answers: take the words straight from the passage, unchanged, and count them against the limit.',
    tfng: 'True / False / Not Given: FALSE means the passage says the opposite; NOT GIVEN means it does not say. Do not use what you know about the subject.',
    ynng: 'Yes / No / Not Given is about the writer’s opinion. Look for the sentence where the writer judges or claims something; NOT GIVEN means the writer gives no view on it.',
    headings: 'Matching headings: a heading sums up the whole paragraph, not one detail in it. Read the first and last sentences, then check the middle.',
    paragraphs: 'Matching information: these do not follow the order of the passage. Underline the key idea in each statement and scan for it in other words.',
    features: 'Matching features: find each name in the passage first, then read what is said about that person or thing; the statements reword it.',
    endings: 'Sentence endings: the questions follow the order of the passage. Find the part about the first half of the sentence, then choose the ending that says the same thing.'
  });
  const READING_TEXT = ['Passages', 'Highlighted words are where each answer is found. Press Where? beside an answer to jump to it.'];
  const LISTENING_TEXT = ['Transcripts', 'Highlighted words are where each answer is heard. Play any section again to listen for what you missed.'];
  const share = t => (t.total ? t.right / t.total : 0);

  const barHtml = (label, t) => `<div class="bar"><span>${IL.esc(label)}</span>` +
    `<div class="track"><i class="${share(t) < 0.5 ? 'low' : ''}" style="width:${share(t) * 100}%"></i></div><b>${t.right}/${t.total}</b></div>`;

  /* The question type with the lowest mark, if it had at least three questions. */
  const weakest = byKind => Object.entries(byKind)
    .filter(([, t]) => t.total >= 3 && t.right < t.total)
    .sort((a, b) => share(a[1]) - share(b[1]))[0];

  /* "C" -> "C · making and repairing sails", so a letter answer makes sense on its own. Map letters stay letters. */
  function optionText(r, letter) {
    const g = r.group;
    if (!letter || g.type === 'map' || g.type === 'tfng' || g.style === 'paragraphs' || (g.type === 'gap' && !g.options)) return letter;
    const opts = g.type === 'mcq' ? g.items.find(it => it.q === r.q).options : g.options;
    const text = opts[IL.score.labels(g, opts.length).indexOf(letter)];
    return text ? `${letter} · ${text}` : letter;
  }

  function answerRow(r) {
    const cls = r.right ? 'right' : r.given ? 'wrong' : 'wrong blank';
    let note = '';
    if (r.also && r.also.length) note = `<div class="also">also accepted: ${r.also.map(IL.esc).join(', ')}</div>`;
    else if (r.any) note = `<div class="also">in either order: ${IL.esc(r.any)}</div>`;
    return `<tr class="${cls}"><td>${r.q}</td><td class="given">${r.given ? IL.esc(optionText(r, r.given)) : 'no answer'}</td>` +
      `<td>${IL.esc(optionText(r, r.expected))}${note}</td><td class="mark">${r.right ? '✓' : '✗'}<span class="sr">${r.right ? 'right' : 'wrong'}</span></td>` +
      `<td class="where"><button class="link" type="button" data-where="${r.q}">Where?</button></td></tr>`;
  }

  function answersHtml(test, res) {
    const head = '<thead><tr><th scope="col">Q</th><th scope="col">Your answer</th><th scope="col">Answer</th>' +
      '<th scope="col"><span class="sr">Mark</span></th><th scope="col"><span class="sr">In the transcript</span></th></tr></thead>';
    return test.parts.map(p => {
      const rows = res.rows.filter(r => r.part === p.n);
      const right = rows.filter(r => r.right).length;
      return `<table class="answers"><caption>${IL.SKILLS[IL.skillOf(test)].part} ${p.n}: ${IL.esc(p.topic)} · ${right}/${rows.length}</caption>${head}<tbody>${rows.map(answerRow).join('')}</tbody></table>`;
    }).join('');
  }

  function show(test, res) {
    const name = IL.skillOf(test), skill = IL.SKILLS[name], reading = name === 'reading';
    $('#r-test').textContent = skill.title(test.id);
    $('#r-band').textContent = res.band.toFixed(1);
    $('#r-raw').textContent = `${res.raw} / 40 correct`;
    $('#r-msg').textContent = (reading ? READING_MESSAGES : MESSAGES).find(([b]) => res.band >= b)[1];
    $('#r-by-part').textContent = `By ${skill.part.toLowerCase()}`;
    [$('#r-text-title').textContent, $('#r-text-hint').textContent] = reading ? READING_TEXT : LISTENING_TEXT;
    $('#r-parts').innerHTML = test.parts.map(p => barHtml(`${skill.part} ${p.n}`, res.byPart[p.n])).join('');
    $('#r-kinds').innerHTML = Object.entries(res.byKind).map(([k, t]) => barHtml(IL.score.KINDS[k], t)).join('');
    const weak = weakest(res.byKind);
    $('#r-tip').textContent = weak ? TIPS[weak[0]] : '';
    $('#r-answers').innerHTML = answersHtml(test, res);
    $('#r-transcripts').innerHTML = IL.transcript.html(test);
    $('#r-again').onclick = () => IL.home.intro(test.id, name);
    IL.show('result');
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-where]');
    if (b) IL.transcript.reveal(Number(b.dataset.where));
  });

  IL.results = { show };
})(window.IL);
