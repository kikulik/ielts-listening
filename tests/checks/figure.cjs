/* Checks a picture of a reading test (img/reading/NN-name.svg): a plain SVG drawing with nothing
   loaded from outside, a numbered pointer for every question it asks, and none of the answers
   written on it. */
const fs = require('fs');
const path = require('path');
const A = require('../../js/answers.js');

const DIR = path.join(__dirname, '..', '..', 'img', 'reading');
const NAME = /^\d\d-[a-z0-9-]+\.svg$/;
const MAX_BYTES = 60000;
const BANNED = [/<script/i, /<image/i, /<foreignObject/i, /\bhref\s*=/i, /url\(\s*['"]?(?!#)/i, /@import/i, /\bon[a-z]+\s*=/i];
const UNESCAPE = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };

/* The words printed on the drawing, one string per <text> element. */
const texts = svg => [...svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)]
  .map(m => m[1].replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, e => UNESCAPE[e] || ' ').replace(/\s+/g, ' ').trim());

function readFigure(file, where, r) {
  if (typeof file !== 'string' || !NAME.test(file)) { r.err(`${where}: a picture is named like "07-tower.svg" (test number first)`); return null; }
  const full = path.join(DIR, file);
  if (!fs.existsSync(full)) { r.err(`${where}: img/reading/${file} does not exist`); return null; }
  const svg = fs.readFileSync(full, 'utf8');
  if (svg.length > MAX_BYTES) r.err(`${where}: ${file} is ${svg.length} bytes (max ${MAX_BYTES})`);
  if (!/^\s*<svg\b[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]*>/.test(svg) || !/\bviewBox="0 0 \d+ \d+"/.test(svg)) r.err(`${where}: ${file} must start with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 W H">`);
  BANNED.forEach(re => { if (re.test(svg)) r.err(`${where}: ${file} may not contain ${re.source} (no scripts, links or outside files)`); });
  return svg;
}

/* pins: the question numbers the drawing must point to (none for an illustration).
   banned: answers that must not be printed on it. */
function checkFigure(file, where, r, { pins = [], banned = [] } = {}) {
  const svg = readFigure(file, where, r);
  if (!svg) return;
  const found = [...svg.matchAll(/data-q="(\d+)"/g)].map(m => Number(m[1])).sort((a, b) => a - b);
  if (found.join() !== [...pins].sort((a, b) => a - b).join()) r.err(`${where}: ${file} should have one data-q pointer for each of ${pins.join(', ') || 'no questions'} (found ${found.join(', ') || 'none'})`);
  const printed = ` ${texts(svg).map(A.normalize).join(' | ')} `;
  for (const b of banned) {
    const words = A.normalize(b);
    if (words && new RegExp(`[^a-z0-9]${words.replace(/[^a-z0-9 ]/g, '.')}s?[^a-z0-9]`).test(printed)) r.err(`${where}: ${file} prints the answer "${b}"`);
  }
}

/* Pictures in img/reading/ that no reading test uses. */
function unused(readingDir) {
  if (!fs.existsSync(DIR)) return [];
  const used = fs.readdirSync(readingDir).filter(f => f.endsWith('.json')).map(f => fs.readFileSync(path.join(readingDir, f), 'utf8')).join('\n');
  return fs.readdirSync(DIR).filter(f => !used.includes(`"${f}"`));
}

module.exports = { checkFigure, unused, DIR };
