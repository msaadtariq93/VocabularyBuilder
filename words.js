/* The words. One entry per word; add new ones at the end with the next batch number. The rules are in CLAUDE.md.
   Everything here is on the card, except `find` (more words the search should match) and `alt` (the picture in words, for screen
   readers). `tr` is the word itself in other languages; the one
   the user picks is shown beside the English meaning. The card never scrolls, so keep every line short. In an example, *stars* mark the word.
   After any change: node tools/check-words.js */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;

  /* The languages at the top right of a card. To add one: a line here, and its word in `tr` for every entry below. */
  root.VOCAB_LANGUAGES = [
    { id: 'ur', name: 'Urdu', own: 'اردو', dir: 'rtl' },
    { id: 'hi', name: 'Hindi', own: 'हिन्दी' },
    { id: 'ar', name: 'Arabic', own: 'العربية', dir: 'rtl' },
    { id: 'es', name: 'Spanish', own: 'Español' },
    { id: 'fr', name: 'French', own: 'Français' }
  ];

  root.VOCAB_WORDS = [
    {
      id: 'satire', word: 'satire', type: 'noun', sayIt: 'SAT-eye-uh',
      added: '2026-12-26', batch: 1,
      meaning: 'Using humour to show what is wrong with people or ideas.',
      tr: { ur: 'طنز', hi: 'व्यंग्य', ar: 'سخرية', es: 'sátira', fr: 'satire' },
      context: 'Often about politicians, in cartoons, comedy shows and books. It is funny, but it makes a serious point.',
      examples: ['The play is a *satire* on politicians who break their promises.', 'Many readers did not see that the article was *satire*.'],
      forms: [['satires', 'plural'], ['satirical', 'adjective'], ['satirise', 'verb']],
      similar: ['mockery', 'irony'], opposite: [],
      find: ['satirist', 'satirize', 'satirically'],
      alt: 'A king tells people to save water. In the newspaper, a cartoon shows him in an overflowing bath, and the reader is laughing.'
    },
    {
      id: 'shied', word: 'shied', type: 'verb', typeNote: 'past of “shy”', sayIt: 'SHIDE',
      added: '2026-12-26', batch: 1,
      meaning: 'Moved back or kept away from something, out of fear.',
      tr: { ur: 'کترایا', hi: 'कतराया', ar: 'تجنّب', es: 'rehuyó', fr: 'a reculé' },
      context: 'Mostly “shied away from” something that makes you nervous. Also for a horse that jumps in fright.',
      examples: ['He *shied* away from speaking in front of the whole office.', 'The horse *shied* at a plastic bag.'],
      forms: [['shy', 'today'], ['shies', 'he, she'], ['shying', 'now']],
      similar: ['avoided', 'backed away'], opposite: ['faced'],
      find: ['shyness', 'shyly'],
      alt: 'A man holds out a microphone. A worried woman raises her hands and backs away from it.'
    },
    {
      id: 'stocky', word: 'stocky', type: 'adjective', sayIt: 'STOK-ee',
      added: '2026-12-26', batch: 1,
      meaning: 'Short, with a broad, strong body.',
      tr: { ur: 'گٹھیلا', hi: 'गठीला', ar: 'ممتلئ الجسم', es: 'fornido', fr: 'trapu' },
      context: 'For people, mostly men, and animals with a solid build. It means strong, not fat.',
      examples: ['My uncle is *stocky*, with wide shoulders and thick arms.', 'A *stocky* guard stood in the doorway.'],
      forms: [['stockier', 'more'], ['stockiest', 'most'], ['stockiness', 'noun']],
      similar: ['thickset', 'sturdy'], opposite: ['slender', 'thin'],
      find: ['stockily'],
      alt: 'A tall, thin man stands beside a short man with broad shoulders and thick arms.'
    }
  ];
})();
