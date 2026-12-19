/* IELTS Practice: the reading paper. Each passage sits beside its questions, with the instructions
   worded as in the Cambridge tests. Also draws the passages on the result screen, with the words
   that give each answer highlighted. */
(function (IL) {
  const L = IL.answers.letter;
  const { plain } = IL.markup;
  const qn = q => `<b class="qn">${q}</b>`;
  const count = n => IL.count(n).toLowerCase();
  const NB = '<b>NB</b> You may use any letter more than once.';
  const TFNG = {
    TRUE: {
      ask: 'information given in',
      key: [['TRUE', 'if the statement agrees with the information'], ['FALSE', 'if the statement contradicts the information'], ['NOT GIVEN', 'if there is no information on this']]
    },
    YES: {
      ask: 'claims of the writer in',
      key: [['YES', 'if the statement agrees with the claims of the writer'], ['NO', 'if the statement contradicts the claims of the writer'], ['NOT GIVEN', 'if it is impossible to say what the writer thinks about this']]
    }
  };

  const paragraphs = p => `Reading Passage ${p.n} has ${count(p.paras.length)} paragraphs, <b>A–${L(p.paras.length - 1)}</b>.`;

  function matchLines(g, p) {
    const last = L(g.options.length - 1);
    if (g.style === 'headings') return [paragraphs(p), 'Choose the correct heading for each paragraph from the list of headings below.'];
    if (g.style === 'paragraphs') return [paragraphs(p), 'Which paragraph contains the following information?'].concat(g.reuse ? [NB] : []);
    if (g.style === 'endings') return [`Complete each sentence with the correct ending, <b>A–${last}</b>, below.`];
    return [IL.esc(g.lead)].concat(g.reuse ? [NB] : []);
  }

  /* The instruction lines above a group of questions. */
  function instruction(g, p) {
    if (g.type === 'gap') {
      const task = g.layout === 'diagram' ? `Label the ${g.kind || 'diagram'} below` : `Complete the ${g.layout}`;
      if (g.options) return [`${task} using the list of ${IL.esc(g.listOf || 'words')}, <b>A–${L(g.options.length - 1)}</b>, below.`];
      return [IL.questions.gapTask(g), `Choose <b>${IL.esc(g.limit)}</b> from the passage for each answer.`];
    }
    if (g.type === 'mcq') return [`Choose the correct letter, <b>${IL.questions.letterList(Math.max(...g.items.map(i => i.options.length)))}</b>.`];
    if (g.type === 'multi') return [`Choose <b>${IL.count(g.to - g.from + 1)}</b> letters, <b>A–${L(g.options.length - 1)}</b>.`];
    if (g.type === 'tfng') return [`Do the following statements agree with the ${TFNG[g.mode].ask} Reading Passage ${p.n}?`];
    return matchLines(g, p);
  }

  /* TRUE / FALSE / NOT GIVEN (or YES / NO / NOT GIVEN): the meaning of each answer, then one row of buttons per statement. */
  function tfng(g) {
    const labels = IL.score.labels(g);
    const key = TFNG[g.mode].key.map(([k, v]) => `<p><b>${k}</b><span>${v}</span></p>`).join('');
    const rows = g.items.map(it => `<div class="item" id="q-${it.q}"><p class="item-q">${qn(it.q)}<span>${IL.esc(it.text)}</span></p>` +
      `<div class="tf" role="radiogroup" aria-label="Question ${it.q}">` +
      `${labels.map(l => `<label><input type="radio" name="q${it.q}" value="${l}" data-q="${it.q}"><span>${l}</span></label>`).join('')}</div></div>`).join('');
    return `<div class="tf-key">${key}</div>${rows}`;
  }

  /* Matching: the box of headings, endings or names, then each question with a list to choose from. */
  function match(g) {
    const labels = IL.score.labels(g);
    const box = g.style === 'paragraphs' ? '' : IL.renderGap.optionBox(g.options, g.boxTitle || (g.style === 'headings' ? 'List of Headings' : ''), labels, 'long');
    const rows = g.items.map(it => `<p class="mrow">${IL.renderGap.select(it.q, labels)}<span>${IL.esc(it.text)}</span></p>`).join('');
    return `${box}<div class="mrows">${rows}</div>`;
  }

  const BODY = { gap: g => IL.renderGap.render(g), mcq: g => IL.renderChoice.mcq(g), multi: g => IL.renderChoice.multi(g), tfng, match };

  function group(g, p) {
    const lines = instruction(g, p).map(l => `<p>${l}</p>`).join('');
    const head = g.from === g.to ? `Question ${g.from}` : `Questions ${IL.span(g.from, g.to)}`;
    return `<section class="group"><div class="group-head"><h3>${head}</h3>${lines}</div>${BODY[g.type](g)}</section>`;
  }

  /* The passage. text(paragraph) gives the words: plain in the exam, with the answers highlighted afterwards.
     An illustration, if the passage has one, follows the paragraph its "after" names. */
  function passage(p, text) {
    const f = p.figure;
    const pic = f ? `<figure class="rfig">${IL.renderGap.figure(f.src, f.caption)}<figcaption>${IL.esc(f.caption)}</figcaption></figure>` : '';
    const paras = p.paras.map((t, i) => `<p>${p.letters ? `<b class="pl">${L(i)}</b>` : ''}${text(t)}</p>${f && f.after === i + 1 ? pic : ''}`).join('');
    return `<h3 class="rtitle">${IL.esc(p.topic)}</h3>${p.intro ? `<p class="rintro">${IL.esc(p.intro)}</p>` : ''}<div class="rtext">${paras}</div>`;
  }

  function part(p) {
    const [a, b] = IL.questions.partRange(p);
    return `<section class="part rsplit" data-part="${p.n}" hidden>` +
      `<article class="rpassage" tabindex="0" aria-label="Reading Passage ${p.n}"><p class="eyebrow">Reading Passage ${p.n}</p>${passage(p, t => IL.esc(plain(t)))}</article>` +
      `<div class="rquestions"><header class="part-head"><h2>Passage ${p.n}</h2><p>Questions ${IL.span(a, b)}</p></header>` +
      `<p class="hint">You should spend about 20 minutes on Questions ${IL.span(a, b)}, which are based on Reading Passage ${p.n}.</p>` +
      `${p.groups.map(g => group(g, p)).join('')}</div></section>`;
  }

  const render = test => test.parts.map(part).join('');

  /* Result screen: every passage, each answer highlighted where it is found. */
  function review(test) {
    const seen = new Set();
    return test.parts.map(p => `<details class="transcript rreview" data-part="${p.n}"><summary>Passage ${p.n}: ${IL.esc(p.topic)}</summary>` +
      `${passage(p, t => IL.transcript.lineHtml(t, seen))}</details>`).join('');
  }

  IL.reading = { render, review, instruction };
})(window.IL);
