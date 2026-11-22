/* IELTS Practice: the home screen (Listening or Reading, settings, progress, the list of tests)
   and the screen before a test starts (what is in it, how long it takes, sound check). */
(function (IL) {
  const $ = IL.$;
  const catalogs = { listening: [], reading: [] };
  let pickersReady = false;
  const band = b => Number(b).toFixed(1);
  const day = iso => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const check = new Audio();
  check.preload = 'none';
  const LEAD = {
    listening: n => `${n} full tests in the real exam format: four parts, 40 questions, about 30–33 minutes. Each recording plays once, with time to read the questions first and to check your answers after.`,
    reading: n => `${n} full Academic Reading tests in the real exam format: three long passages, 40 questions, 60 minutes. The passage stays beside its questions, as in the computer-delivered test.`
  };

  function hints() {
    $('#mode-hint').textContent = IL.SKILLS[IL.prefs.get('skill')].modes[IL.prefs.get('mode')];
    $('#review-hint').textContent = IL.REVIEWS[IL.prefs.get('review')].hint;
  }

  function pickers() {
    if (pickersReady) return;
    pickersReady = true;
    const pick = (key, options, after) => IL.picker({
      el: `#${key}-pick`, name: key, selected: IL.prefs.get(key),
      options: Object.entries(options).map(([k, m]) => [k, m.name]),
      onChange: v => { IL.prefs.set(key, key === 'review' ? Number(v) : v); after(); }
    });
    pick('skill', IL.SKILLS, show);
    pick('mode', IL.MODES, hints);
    pick('review', IL.REVIEWS, hints);
  }

  function stats(name, catalog) {
    const key = IL.SKILLS[name].key;
    const done = catalog.filter(t => IL.history.of(key(t.id)).length);
    if (!done.length) { $('#stats').innerHTML = ''; return; }
    const latest = done.map(t => IL.history.of(key(t.id)).slice(-1)[0].band);
    const avg = Math.round((latest.reduce((a, b) => a + b, 0) / latest.length) * 2) / 2;
    const best = Math.max(...done.map(t => IL.history.best(key(t.id)).band));
    $('#stats').innerHTML = [[`${done.length} of ${catalog.length}`, `${name} tests taken`], [band(avg), 'average band, latest tries'], [band(best), 'best band']]
      .map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('');
  }

  function card(t, name) {
    const skill = IL.SKILLS[name];
    const best = IL.history.best(skill.key(t.id));
    const badge = best ? `<span class="badge done">Band ${band(best.band)} · ${best.raw}/40</span>` : `<span class="badge">${t.minutes} min</span>`;
    const topics = t.topics.map((tp, i) => `<li><i>${i + 1}</i>${IL.esc(tp)}</li>`).join('');
    return `<li><button class="test" type="button" data-test="${t.id}" data-skill="${name}"><span class="test-head"><b>Test ${t.id}</b>${badge}</span><ol>${topics}</ol></button></li>`;
  }

  function show() {
    check.pause();
    pickers();
    hints();
    const name = IL.prefs.get('skill'), catalog = catalogs[name];
    stats(name, catalog);
    $('#home-eyebrow').textContent = name === 'reading' ? 'Academic · Reading' : 'Academic and General Training · Listening';
    $('#home-lead').textContent = LEAD[name](catalog.length);
    $('#list-title').textContent = `Choose a ${name} test`;
    IL.$$('#home [data-for]').forEach(el => { el.hidden = el.dataset.for !== name; });
    $('#test-list').innerHTML = catalog.map(t => card(t, name)).join('') || '<li class="hint">These tests could not be loaded. Reload the page to try again.</li>';
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    IL.show('home');
  }

  function render(lists) { Object.assign(catalogs, lists); show(); }

  /* Length of the whole test as the candidate experiences it, check time included. */
  function minutes(test, durations) {
    const sec = IL.timeline.steps(test).reduce((t, s) => t + (s.kind === 'audio' ? ((durations[s.name] || {}).sec || 0) : s.sec), 0);
    return Math.round(sec / 60 + IL.prefs.get('review'));
  }

  function timeText(test, durations, name) {
    if (name === 'listening') return `About ${minutes(test, durations)} minutes, including ${IL.REVIEWS[IL.prefs.get('review')].name} to check your answers at the end.`;
    return IL.prefs.get('mode') === 'exam'
      ? '60 minutes for 40 questions. There is no extra time at the end, so answer as you go.'
      : '40 questions, no time limit. In the exam you have 60 minutes: about 20 for each passage.';
  }

  function fillIntro(test, durations, name) {
    const skill = IL.SKILLS[name];
    $('#intro-parts').innerHTML = test.parts.map(p => {
      const [a, b] = IL.questions.partRange(p);
      return `<li><b>${skill.part} ${p.n}</b><span>${IL.esc(p.topic)} <span class="hint">· questions ${IL.span(a, b)}</span></span></li>`;
    }).join('');
    $('#intro-time').textContent = timeText(test, durations, name);
    $('#intro-mode').textContent = `${IL.MODES[IL.prefs.get('mode')].name} mode. ${skill.modes[IL.prefs.get('mode')]}`;
    const last = IL.history.of(skill.key(test.id)).slice(-1)[0];
    $('#intro-best').textContent = last ? `Last time: band ${band(last.band)} (${last.raw}/40) on ${day(last.at)}.` : '';
    $('#start').disabled = false;
    $('#start').onclick = () => { check.pause(); IL.exam.start(test, durations); };
    if (name === 'listening') new Audio(IL.audioUrl(test.id, 'p1-0')).preload = 'auto';
  }

  /* A reading test has no recordings, so nothing to load beside the test itself. */
  async function load(id, name) {
    const skill = IL.SKILLS[name];
    if (name === 'listening') return Promise.all([IL.getJSON(skill.file(id)), IL.getJSON(`audio/${IL.pad(id)}/index.json`)]);
    const test = IL.score.prepare(await IL.getJSON(skill.file(id)));
    test.skill = 'reading';
    return [test, {}];
  }

  async function intro(id, name = IL.prefs.get('skill')) {
    const skill = IL.SKILLS[name];
    check.pause();
    IL.prefs.set('skill', name);
    IL.show('intro');
    history.replaceState(null, '', `#${skill.hash}-${id}`);
    $('#intro-title').textContent = skill.title(id);
    $('#intro-parts').innerHTML = '';
    $('#intro-time').textContent = 'Loading…';
    $('#intro-best').textContent = '';
    $('#intro-sound').hidden = name !== 'listening';
    $('#start').disabled = true;
    try {
      const [test, durations] = await load(id, name);
      fillIntro(test, durations, name);
    } catch (e) {
      $('#intro-time').textContent = 'This test could not be loaded. Check the internet connection and try again.';
    }
  }

  $('#intro-volume').value = IL.prefs.get('volume');
  $('#intro-volume').oninput = e => { const v = Number(e.target.value); check.volume = v; IL.prefs.set('volume', v); };
  $('#sound-check').onclick = () => {
    check.src = IL.audioUrl(0, 'check');
    check.volume = IL.prefs.get('volume');
    check.currentTime = 0;
    check.play().catch(() => {});
  };

  IL.home = { render, show, intro };
})(window.IL);
