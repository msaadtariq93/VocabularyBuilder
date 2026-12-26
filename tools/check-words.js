// Checks words.js and pictures.js:  node tools/check-words.js     Run it after every change to the words.
// Problems (exit code 1): missing or wrong fields, repeated words, words with no drawing,
// and text too long for the card, which never scrolls.
'use strict';
require('../words.js');
require('../pictures.js');
const words = globalThis.VOCAB_WORDS, languages = globalThis.VOCAB_LANGUAGES, pictures = globalThis.PICTURES;
const problems = [], TYPES = ['noun', 'verb', 'adjective', 'adverb', 'phrase', 'idiom', 'phrasal verb'],
  KNOWN = ['id', 'family', 'word', 'type', 'typeNote', 'sayIt', 'added', 'batch', 'meaning', 'tr', 'context', 'examples', 'root', 'forms', 'similar', 'opposite', 'find', 'alt'];
const text = v => typeof v === 'string' && v.trim() !== '';
const ARABIC = /^[\u0600-\u06ff\s]+$/, SCRIPTS = { ur: ARABIC, ar: ARABIC, hi: /^[\u0900-\u097f\s]+$/, es: /^[a-záéíóúüñ\s]+$/i, fr: /^[a-zàâäçéèêëîïôöùûüœ’'\s-]+$/i };
const ids = new Map(), names = new Map(), svgIds = new Set();

words.forEach((w, n) => {
  const name = w.word || w.id || 'entry ' + (n + 1), bad = m => problems.push(name + ': ' + m);
  const long = (v, most, what) => { const size = String(v || '').replace(/\*/g, '').length; if (size > most) bad(what + ' is too long for the card: ' + size + ' letters, at most ' + most); };
  ['id', 'word', 'type', 'sayIt', 'added', 'meaning', 'context', 'alt'].forEach(f => { if (!text(w[f])) bad('no ' + f); });
  Object.keys(w).forEach(f => { if (!KNOWN.includes(f)) bad('"' + f + '" is not used by the app'); });
  if (text(w.id) && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(w.id)) bad('id should be small letters and hyphens');
  if (text(w.type) && !TYPES.includes(w.type)) bad('unknown type "' + w.type + '"');
  if (text(w.added) && !/^\d{4}-\d\d-\d\d$/.test(w.added)) bad('added should be a date like 2026-01-31');
  if (!Number.isInteger(w.batch) || w.batch < 1) bad('no batch number');
  if (w.family != null && w.family !== true) bad('family should be true, or left out');
  if (w.family && !words.some(m => !m.family && (m.forms || []).some(f => String(f[0]).toLowerCase() === String(w.word).toLowerCase()))) bad('a family word, but no main word has it in its forms, so nobody can open it');
  if (ids.has(w.id)) bad('the id is used twice'); ids.set(w.id, name);
  const low = String(w.word).toLowerCase(); if (names.has(low)) bad('the word is in the app twice'); names.set(low, name);
  long(w.meaning, 60, 'the meaning'); long(w.context, 105, 'the context'); long(w.root, 70, 'the root');
  languages.forEach(l => {
    const v = (w.tr || {})[l.id];
    if (!text(v)) return bad('no word in ' + l.name);
    long(v, 20, 'the word in ' + l.name);
    if (SCRIPTS[l.id] && !SCRIPTS[l.id].test(v)) bad('the word in ' + l.name + ' has letters from another script: ' + v);
  });
  Object.keys(w.tr || {}).forEach(k => { if (!languages.some(l => l.id === k)) bad('tr has "' + k + '", which is not in VOCAB_LANGUAGES'); });
  if (!Array.isArray(w.examples) || w.examples.length !== 2) bad('needs two examples');
  (w.examples || []).forEach((e, k) => { long(e, k ? 58 : 65, 'example ' + (k + 1)); if (!/\*[^*]+\*/.test(e)) bad('example ' + (k + 1) + ' does not mark the word with *stars*'); });
  (w.forms || []).forEach(f => { if (!Array.isArray(f) || f.length !== 2 || !f.every(text)) bad('a form should be [form, label]'); });
  if ((w.forms || []).length > 3) bad('at most three other forms');
  ['similar', 'opposite'].forEach(f => { if (w[f] != null && !(Array.isArray(w[f]) && w[f].every(text))) bad(f + ' should be a list of words'); else long((w[f] || []).join(', '), 26, f); });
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

console.log(words.filter(w => !w.family).length + ' words, ' + words.filter(w => w.family).length + ' family words, ' + new Set(words.map(w => w.batch)).size + ' batch(es), ' + Object.keys(pictures).length + ' drawings');
if (problems.length) { console.log(problems.length + ' problem(s):\n  ' + problems.join('\n  ')); process.exitCode = 1; }
else console.log('All good.');
