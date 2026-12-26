// Checks words.js and pictures.js:  node tools/check-words.js     Run it after every change to the words.
// Problems (exit code 1): missing or wrong fields, repeated words, words with no drawing, missing translations,
// and text too long for the card, which never scrolls.
'use strict';
require('../words.js');
require('../pictures.js');
const words = globalThis.VOCAB_WORDS, languages = globalThis.VOCAB_LANGUAGES.filter(l => l.id !== 'en'), pictures = globalThis.PICTURES;
const problems = [], TYPES = ['noun', 'verb', 'adjective', 'adverb', 'phrase', 'idiom', 'phrasal verb'];
const text = v => typeof v === 'string' && v.trim() !== '';
const ids = new Map(), names = new Map(), svgIds = new Set();

words.forEach((w, n) => {
  const name = w.word || w.id || 'entry ' + (n + 1), bad = m => problems.push(name + ': ' + m);
  ['id', 'word', 'type', 'ipa', 'sayIt', 'added', 'meaning', 'alt'].forEach(f => { if (!text(w[f])) bad('no ' + f); });
  if (text(w.id) && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(w.id)) bad('id should be small letters and hyphens');
  if (text(w.type) && !TYPES.includes(w.type)) bad('unknown type "' + w.type + '"');
  if (text(w.ipa) && !/^\/.+\/$/.test(w.ipa)) bad('ipa should be written /like this/');
  if (text(w.added) && !/^\d{4}-\d\d-\d\d$/.test(w.added)) bad('added should be a date like 2026-01-31');
  if (!Number.isInteger(w.batch) || w.batch < 1) bad('no batch number');

  if (ids.has(w.id)) bad('the id is used twice'); ids.set(w.id, name);
  const low = String(w.word).toLowerCase(); if (names.has(low)) bad('the word is in the app twice'); names.set(low, name);

  if (!Array.isArray(w.examples) || !w.examples.length) bad('needs an example');
  const long = (v, most, what) => { if (text(v) && v.replace(/\*/g, '').length > most) bad(what + ' is too long for the card: ' + v.replace(/\*/g, '').length + ' letters, at most ' + most); };
  long(w.meaning, 60, 'the meaning'); long((w.examples || [])[0], 65, 'the first example');
  (w.examples || []).forEach((x, k) => { if (!/\*[^*]+\*/.test(x)) bad('example ' + (k + 1) + ' does not mark the word with *stars*'); });
  if (!['phrase', 'idiom'].includes(w.type) && !(w.forms || []).length) bad('no forms');
  (w.forms || []).forEach(f => { if (!Array.isArray(f) || f.length !== 2 || !f.every(text)) bad('a form should be [label, form]'); });
  if (w.type === 'verb' && (w.forms || []).length !== 5) bad('a verb needs five forms');
  (w.family || []).forEach(f => {
    if (!text(f.word) || !text(f.type) || !text(f.meaning)) bad('family: ' + (f.word || '?') + ' needs a word, type and meaning');
    if (f.type === 'noun' && f.plural === undefined) bad('family: ' + f.word + ' needs its plural (or null for no plural)');
  });
  ['similar', 'opposite', 'usedWith'].forEach(f => { if (w[f] != null && !Array.isArray(w[f])) bad(f + ' should be a list'); });

  languages.forEach(l => {
    const t = (w.tr || {})[l.id], no = m => bad(l.name + ': no ' + m);
    if (!t) return no('translation at all');
    if (!text(t.meaning)) no('meaning');
    long(t.meaning, 60, 'the ' + l.name + ' meaning');
    Object.keys(t.family || {}).forEach(k => { if (!(w.family || []).some(f => f.word === k)) bad(l.name + ': family has "' + k + '", which is not in the word family'); });
  });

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
