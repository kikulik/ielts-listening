/* IELTS Practice: the clock of a reading test. It has the same face as the listening player
   (start, stop, ticks, an end), so the exam screen runs either. minutes: 0 means no time limit. */
(function (IL) {
  const TICK_MS = 250;

  function create({ minutes, on }) {
    const total = minutes * 60;
    let began = 0, beat = 0, done = false;
    const stop = () => { done = true; clearInterval(beat); };
    const tick = () => {
      if (done) return;
      const pos = (performance.now() - began) / 1000;
      if (total && pos >= total) { stop(); on.end(); return; }
      on.tick({ pos, total, left: total - pos, step: { kind: 'clock' }, paused: false });
    };
    return {
      total,
      start: () => { began = performance.now(); beat = setInterval(tick, TICK_MS); tick(); },
      stop,
      setVolume: () => {},
      isPaused: () => false
    };
  }

  IL.clock60 = { create };
})(window.IL);
