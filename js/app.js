/* IELTS Practice: start-up. Loads the lists of listening and reading tests, wires the buttons
   shared by several screens, and opens a test straight away when the address ends in #test-N
   (listening) or #reading-N. */
(async function (IL) {
  IL.$('#r-home').onclick = () => IL.home.show();
  IL.$('#intro-back').onclick = () => IL.home.show();
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-test]');
    if (b) IL.home.intro(Number(b.dataset.test), b.dataset.skill);
  });
  const m = /^#(test|reading)-(\d+)$/.exec(location.hash);
  /* One list failing to load must not hide the other. */
  const list = name => IL.getJSON(IL.SKILLS[name].catalog).catch(() => []);
  const [listening, reading] = await Promise.all([list('listening'), list('reading')]);
  IL.home.render({ listening, reading });
  if (m) IL.home.intro(Number(m[2]), m[1] === 'reading' ? 'reading' : 'listening');
})(window.IL);
