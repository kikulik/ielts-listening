#!/usr/bin/env node
/* Turns the pictures of reading tests (img/reading/*.svg) into PNG files to look at, since a
   drawing written by hand as SVG has to be seen before it is trusted. Needs Google Chrome.
     node tools/figure.cjs 07-ice-sheet.svg     writes build/figures/07-ice-sheet.png
     node tools/figure.cjs 07                   every picture of reading test 07 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'img', 'reading'), OUT = path.join(ROOT, 'build', 'figures');
const CHROME = process.env.CHROME || 'google-chrome';
const SCALE = 1.5;

function render(file) {
  const svg = fs.readFileSync(path.join(SRC, file), 'utf8');
  const box = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
  if (!box) throw new Error(`${file}: no viewBox="0 0 W H"`);
  const out = path.join(OUT, file.replace(/\.svg$/, '.png'));
  const page = path.join(OUT, file.replace(/\.svg$/, '.html'));
  fs.writeFileSync(page, `<body style="margin:0"><img src="file://${path.join(SRC, file)}" style="display:block;width:${box[1] * SCALE}px">`);
  execFileSync(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', `--screenshot=${out}`,
    `--window-size=${Math.round(box[1] * SCALE)},${Math.round(box[2] * SCALE)}`, `file://${page}`], { stdio: 'ignore', timeout: 60000 });
  fs.unlinkSync(page);
  return out;
}

const arg = process.argv[2] || '';
const files = fs.existsSync(SRC) ? fs.readdirSync(SRC).filter(f => f.endsWith('.svg') && (f === arg || f.startsWith(`${arg.padStart(2, '0')}-`) || !arg)) : [];
if (!files.length) { console.error(`No picture matches "${arg}" in img/reading/`); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
for (const f of files) console.log(render(f));
