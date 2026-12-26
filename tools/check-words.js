// Checks words.js and pictures.js:  node tools/check-words.js     Run it after every change to the words.
// Problems (exit code 1): missing or wrong fields, repeated words, words with no drawing,
// and text too long for the card, which never scrolls.
'use strict';
require('../words.js');
require('../pictures.js');
const words = globalThis.VOCAB_WORDS, pictures = globalThis.PICTURES;
const problems = [], KNOWN = ['id', 'word', 'sayIt', 'added', 'batch', 'meaning', 'example', 'find', 'alt'];
const text = v => typeof v === 'string' && v.trim() !== '';
const ids = new Map(), names = new Map(), svgIds = new Set();

words.forEach((w, n) => {
  const name = w.word || w.id || 'entry ' + (n + 1), bad = m => problems.push(name + ': ' + m);
  const long = (v, most, what) => { const size = String(v || '').replace(/\*/g, '').length; if (size > most) bad(what + ' is too long for the card: ' + size + ' letters, at most ' + most); };
  ['id', 'word', 'sayIt', 'added', 'meaning', 'example', 'alt'].forEach(f => { if (!text(w[f])) bad('no ' + f); });
  Object.keys(w).forEach(f => { if (!KNOWN.includes(f)) bad('"' + f + '" is not used by the app'); });
  if (text(w.id) && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(w.id)) bad('id should be small letters and hyphens');
  if (text(w.added) && !/^\d{4}-\d\d-\d\d$/.test(w.added)) bad('added should be a date like 2026-01-31');
  if (!Number.isInteger(w.batch) || w.batch < 1) bad('no batch number');
  if (ids.has(w.id)) bad('the id is used twice'); ids.set(w.id, name);
  const low = String(w.word).toLowerCase(); if (names.has(low)) bad('the word is in the app twice'); names.set(low, name);
  long(w.meaning, 60, 'the meaning'); long(w.example, 65, 'the example');
  if (text(w.example) && !/\*[^*]+\*/.test(w.example)) bad('the example does not mark the word with *stars*');
  if (w.find != null && !(Array.isArray(w.find) && w.find.every(text))) bad('find should be a list of words');

  if (typeof pictures[w.id] !== 'function') bad('no drawing in pictures.js');
  else try {
    const svg = pictures[w.id]();
    if (/NaN|undefined/.test(svg)) bad('the drawing has a broken number in it');
    if (/<filter|<image|<foreignObject/i.test(svg)) bad('the drawing uses a filter or an image');
    (svg.match(/ id="[^"]+"/g) || []).forEach(i => { if (svgIds.has(i)) bad('the drawing repeats' + i); svgIds.add(i); });
  } catch (e) { bad('the drawing fails: ' + e.message); }
});
Object.keys(pictures).forEach(k => { if (!ids.has(k)) problems.push(k + ': a drawing with no word'); });

console.log(words.length + ' words, ' + new Set(words.map(w => w.batch)).size + ' batch(es), ' + Object.keys(pictures).length + ' drawings');
if (problems.length) { console.log(problems.length + ' problem(s):\n  ' + problems.join('\n  ')); process.exitCode = 1; }
else console.log('All good.');
