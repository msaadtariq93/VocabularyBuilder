/* The words. One entry per word; add new ones at the end with the next batch number. The rules are in CLAUDE.md.
   Everything here is on the card, except `find` (other forms, for the search) and `alt` (the picture in words, for screen readers).
   The card never scrolls, so keep it short. In an example, *stars* mark the word. After any change: node tools/check-words.js */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;

  root.VOCAB_WORDS = [
    {
      id: 'satire', word: 'satire', sayIt: 'SAT-eye-uh',
      added: '2026-12-26', batch: 1,
      meaning: 'Using humour to show what is wrong with people or ideas.',
      example: 'The play is a *satire* on politicians who break their promises.',
      find: ['satires', 'satirical', 'satirist', 'satirise', 'satirize', 'satirically'],
      alt: 'A king tells people to save water. In the newspaper, a cartoon shows him in an overflowing bath, and the reader is laughing.'
    },
    {
      id: 'shied', word: 'shied', sayIt: 'SHIDE',
      added: '2026-12-26', batch: 1,
      meaning: 'Moved back or kept away from something, out of fear.',
      example: 'He *shied* away from speaking in front of the whole office.',
      find: ['shy', 'shies', 'shying', 'shyness', 'shyly'],
      alt: 'A man holds out a microphone. A worried woman raises her hands and backs away from it.'
    },
    {
      id: 'stocky', word: 'stocky', sayIt: 'STOK-ee',
      added: '2026-12-26', batch: 1,
      meaning: 'Short, with a broad, strong body.',
      example: 'My uncle is *stocky*, with wide shoulders and thick arms.',
      find: ['stockier', 'stockiest', 'stockiness', 'stockily'],
      alt: 'A tall, thin man stands beside a short man with broad shoulders and thick arms.'
    }
  ];
})();
