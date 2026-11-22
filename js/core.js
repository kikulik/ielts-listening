/* IELTS Listening Practice: shared page helpers and saved settings. Every other script adds to window.IL. */
window.IL = window.IL || {};
(function (IL) {
  IL.$ = (s, root = document) => root.querySelector(s);
  IL.$$ = (s, root = document) => [...root.querySelectorAll(s)];
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  IL.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ESC[c]);
  IL.pad = n => String(n).padStart(2, '0');
  IL.clock = sec => {
    const s = Math.max(0, Math.round(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const NUMBER = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN'];
  IL.count = n => NUMBER[n] || String(n);
  IL.span = (a, b) => (a === b ? `${a}` : `${a}–${b}`);
  IL.audioUrl = (id, name) => `audio/${IL.pad(id)}/${name}.mp3`;

  IL.getJSON = async url => {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    return r.json();
  };

  IL.show = id => {
    IL.$$('.screen').forEach(s => { s.hidden = s.id !== id; });
    document.body.dataset.screen = id;
    window.scrollTo(0, 0);
  };

  /* Browser storage can be blocked (private windows); then nothing is remembered and nothing breaks. */
  IL.store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(`il-${key}`); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(`il-${key}`, JSON.stringify(value)); } catch (e) { /* not saved */ }
    }
  };

  IL.MODES = { exam: { name: 'Exam' }, practice: { name: 'Practice' } };
  /* The two papers. key(id) is the name a test's results are saved under; part is what its sections are called. */
  IL.SKILLS = {
    listening: {
      name: 'Listening', part: 'Part', title: id => `Test ${id}`, key: id => `${id}`, hash: 'test',
      catalog: 'data/catalog.json', file: id => `data/tests/${IL.pad(id)}.json`,
      modes: {
        exam: 'Like the real test: each recording plays once and cannot be paused or replayed.',
        practice: 'Pause, go back 10 seconds, or skip the reading pauses. Your score is still saved.'
      }
    },
    reading: {
      name: 'Reading', part: 'Passage', title: id => `Reading Test ${id}`, key: id => `r${id}`, hash: 'reading',
      catalog: 'data/reading-catalog.json', file: id => `data/reading/${IL.pad(id)}.json`,
      modes: {
        exam: 'Like the real test: 60 minutes for the three passages, and the test ends when the time is up.',
        practice: 'No time limit. The clock shows how long you have taken. Your score is still saved.'
      }
    }
  };
  IL.skillOf = test => (test.skill === 'reading' ? 'reading' : 'listening');
  IL.REVIEWS = {
    2: { name: '2 minutes', hint: 'As in the computer-delivered test: two minutes to check all your answers.' },
    10: { name: '10 minutes', hint: 'As in the paper test, where this is the time to copy answers onto the answer sheet. Use it to check spelling.' }
  };
  const valid = {
    mode: v => Object.hasOwn(IL.MODES, v),
    skill: v => Object.hasOwn(IL.SKILLS, v),
    review: v => Object.hasOwn(IL.REVIEWS, String(v)),
    volume: v => typeof v === 'number' && v >= 0 && v <= 1
  };
  const DEFAULTS = { skill: 'listening', mode: 'exam', review: 2, volume: 0.9 };
  IL.prefs = {
    get(k) { const v = IL.store.get(k, DEFAULTS[k]); return valid[k](v) ? v : DEFAULTS[k]; },
    set(k, v) { if (valid[k](v)) IL.store.set(k, v); }
  };

  /* Results per test: { "7": [{ at, raw, band, mode }], "r7": [...] }, newest last. A reading test is saved under r + its id. */
  IL.history = {
    all: () => IL.store.get('history', {}),
    of: id => (IL.store.get('history', {})[id] || []),
    add(id, entry) {
      const h = IL.store.get('history', {});
      h[id] = [...(h[id] || []), entry].slice(-20);
      IL.store.set('history', h);
    },
    best: id => IL.history.of(id).reduce((b, e) => (!b || e.raw > b.raw ? e : b), null)
  };
})(window.IL);
