# My Word Cards: how to work on this project

A vocabulary app for one adult learner. `README.md` lists the files.

## The most important rule: a small learning page, in one view

Before the tap, the card is a small guessing game: the picture shown large, the word, how to say it, the first example as a clue, and **Reveal on the card itself**. Never an empty card with only a word, and never the meaning.

After the tap, the card teaches the word like a good dictionary page, but **it never scrolls, on any screen**. In this order: a small picture beside the word, how to say it, and the kind of word (noun, verb...); the meaning in English; when to use it; two examples; other forms; similar and opposite words.

- Keep every line short and easy. If something does not fit, shorten the words; do not add "more" buttons, tabs or scrolling. On small screens the app first makes the text smaller, then leaves out the least important parts (`fitCard` in `index.html`).
- On the open card the picture helps, but it is small: learning details matter more.
- The app is for anyone, so a card is in English only until the user picks a language from the three small, faint dots at its top right (same as Learning-Cards; keep them quiet, never a prominent button). Then **the word itself in that language** (one word, two at most) appears beside the English meaning, and the choice is remembered. Nothing else is ever translated: no sentences, no buttons.
- The languages are in `VOCAB_LANGUAGES` in `words.js`: Urdu, Hindi, Arabic, Spanish, French. A new language needs a line there and its word in `tr` for every entry.
- No pronunciation symbols; `sayIt` is enough.
- **Every action button is one word:** Reveal, Again, Know, Install, Later, Skip, OK. Never two.
- Nothing pops up by itself.

## Always

- Never deploy, publish or push until the owner asks. Commit here. The app is live: pushing `main` publishes it (see `README.md`).
- The design came from the owner's Learning-Cards project. Only read that project; never change, commit or push anything there. Never bring over its name, links, analytics IDs, kids' cards, photos or recordings.
- Analytics: only `G-99PCLQTB0Q`. The app must work without it.
- One category for now: no themes on Home, in `words.js` or in the checker. Categories come later.
- Device storage keys start with `vb.`, caches with `vocab-`. Keep every path relative.
- No scores, streaks or timers.
- If something is unclear, choose the simplest option and say what you chose.

## When the owner sends words

A message that is only words or phrases means "add these". Do not ask for confirmation.

1. Fix obvious spelling mistakes and say so. If a word is already in the app, say so and do not add it twice.
2. If the sentence where the word was found is included, use that meaning. Otherwise use the most common one.
3. Check the facts, write the card, and draw the picture. The whole message gets one new batch number.
4. Run `node tools/check-words.js`. Then look at each new card at phone size (375 x 812), before and after the tap, and with each language chosen.
5. Reply with a short list: each word, its meaning in one line, and anything you are unsure of. Commit.

With many words, work in groups of about 10. Do not lower the quality of the drawings to go faster.

## What each word needs

British English, in plain words that are easier than the word itself. **Accuracy matters most, because the owner will learn whatever the card says.**

- Check the meaning, pronunciation, forms and use in a trusted dictionary (Cambridge, Oxford Learner's, Merriam-Webster), not from memory. Those sites may refuse to open directly; do not work around that. Search results limited to those sites usually show enough. Longman, Wiktionary and vocabulary.com are useful second sources, Rekhta for Urdu, and Reverso, Cambridge, WordReference, SpanishDict and Shabdkosh for the other languages. Match the form: *shied* is past, so its translations are past too.
- Write the meanings and examples yourself. Do not copy them.
- Never invent a form. Leave it out.
- If something could not be checked, tell the owner which word and what.

```js
{
  id: 'procrastinate', word: 'procrastinate', type: 'verb',   // noun, verb, adjective, adverb, phrase, idiom, phrasal verb
  typeNote: 'past of “shy”',           // only when the word is not the basic form
  sayIt: 'pruh-KRAS-ti-nayt',
  added: '2026-01-31', batch: 1,
  meaning: 'One short sentence, at most 60 letters.',
  tr: { ur: 'ٹال مٹول کرنا', hi: '...', ar: '...', es: '...', fr: '...' },   // only the word, at most 20 letters each
  context: 'When to use it: who or what it is about, where you meet it, what it does not mean. At most 105 letters.',
  examples: ['Matches the picture, with the word in *stars*. Also the clue before the tap, so it hints but does not define. At most 65 letters.', 'A second one, at most 58 letters.'],
  forms: [['procrastinates', 'he, she'], ...],   // [form, label], at most three. Labels: plural, today, he, she, now, past, more, most, noun, verb, adjective
  similar: ['delay'], opposite: ['act'],         // one or two each, or leave it out
  find: ['procrastinator'],                      // more words the search should match
  alt: 'What the picture shows, without the word itself.'
}
```

## Pictures

Every word gets its own drawing in `pictures.js`: one function in `PICTURES`, named by the word's id, that returns SVG for a 320 x 240 box. No stock photos, AI images or emoji.

**The test: with the meaning covered, would the picture still point to this word and not another?** If not, draw another idea.

| Kind | Good for | Example |
| --- | --- | --- |
| Scene | an action, a feeling, a type of person | *procrastinate*: on the sofa while the papers pile up |
| Side by side (`pair`) | a word understood by its opposite | *frugal* and *wasteful* |
| Steps (`steps`) | change over time, cause and effect | *deteriorate*: a house in three stages |
| Scale | how strong a word is | *warm, hot, scorching*, with the word marked |
| Labelled diagram | a thing with parts, an abstract idea | *hierarchy* |

- Use a familiar everyday situation. For an abstract word, show a person living it.
- It is shown large before the tap and small after it (about 140 px wide on a phone), so draw one clear idea with big shapes, and no labels that must be read.
- Simple shapes, plain fills, clean navy outlines. No SVG filters or blur.
- People are whole-body adults with arms joined at the shoulder and simple round hands.
- Never write the answer in the picture.
- Look at every drawing at phone size before showing it. Fix anything unclear, cut off or overlapping.

Helpers: `fkPerson(x, groundY, look)` draws a person and `who('sara', { mouth: 'laugh' })` gives the look of one of the cast (`PEOPLE`: sara, ali, maya, sam, ruth, omar). `fkRoom`, `fkTable`, `fkSofa`, `fkDoor`, `fkTree`, `fkCar`, `fkBook`, `fkSpeech` and others draw things; `fkArrow`, `sizeArrow` and `label` explain. Read the comments above each helper and the drawings already there first.

## When the app itself changes

Check a phone (375 x 812), a phone sideways (812 x 375) and a tablet (768 x 1024): nothing cut off, and the whole open card visible with no scrolling. Check a small phone (360 x 560) too. Walk through Home, a card, the tap, sliding, both answers, Done, Back and search. After one visit, the app must open and show every word with the server off. No console errors.
