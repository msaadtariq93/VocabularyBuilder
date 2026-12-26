# My Word Cards: how to work on this project

A vocabulary app for one adult learner. `README.md` lists the files.

## The most important rule: keep it simple

The owner wants the simplest possible screens and content that is easy to learn. **The open card shows only a picture, the word, a short meaning and one example, and it never scrolls, on any screen.** Do not add sections, tabs, "more" buttons or extra text to it. If something does not fit, shorten the words.

## Always

- Never deploy, publish or push until the owner asks. Commit here.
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
3. Check the facts, write the card in English and Urdu, and draw the picture. The whole message gets one new batch number.
4. Run `node tools/check-words.js`. Then look at each new card at phone size (375 x 812), before and after the tap, in English and Urdu.
5. Reply with a short list: each word, its meaning in one line, and anything you are unsure of. Commit.

With many words, work in groups of about 10. Do not lower the quality of the drawings to go faster.

## What each word needs

British English, in plain words that are easier than the word itself. **Accuracy matters most, because the owner will learn whatever the card says.**

- Check the meaning, pronunciation, forms and origin in a trusted dictionary (Cambridge, Oxford Learner's, Merriam-Webster), not from memory. Those sites may refuse to open directly; do not work around that. Search results limited to those sites usually show enough. Longman and Wiktionary are useful second sources, and Rekhta for Urdu.
- Write the meanings and examples yourself. Do not copy them.
- Never invent a form, a relative or an origin. Leave it out. If a memory trick is not the real origin, call it a memory trick.
- If something could not be checked, tell the owner which word and what.

```js
{
  id: 'procrastinate', word: 'procrastinate', type: 'verb',   // noun, verb, adjective, adverb, phrase, idiom, phrasal verb
  typeNote: 'past of “shy”',           // only when the headword is not the basic form
  ipa: '/prəˈkræstɪneɪt/', sayIt: 'pruh-KRAS-ti-nayt',
  added: '2026-01-31', batch: 1,
  meaning: 'One short sentence, at most 60 letters.',
  examples: ['One everyday sentence with the word in *stars*, at most 65 letters.'],   // it should match the picture
  forms: [['Today I', 'procrastinate'], ...],                 // [label, form]: only for the search, not shown
  alt: 'What the picture shows, without the word itself.',
  tr: { ur: { meaning: 'The same meaning in Urdu, at most 60 letters.' } }
}
```

- **Forms.** They let the search find *shied* from "shy". Verb: present, he/she, past, past participle, -ing (take care with irregular verbs). Noun: singular and plural. Adjective and adverb: the more/most forms, if people really use them. Copy the labels from words already in the app.
- **Urdu.** Write natural, everyday Urdu, not word for word.
- The first three words also have a word family, similar words, notes and more examples, from an earlier and fuller card. They are kept in `words.js` but not shown. New words do not need them.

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
- Simple shapes, plain fills, clean navy outlines. No SVG filters or blur.
- People are whole-body adults with arms joined at the shoulder and simple round hands.
- A few short labels are fine if they can be read on a phone. Never write the answer in the picture.
- Look at every drawing at phone size before showing it. Fix anything unclear, cut off or overlapping.

Helpers: `fkPerson(x, groundY, look)` draws a person and `who('sara', { mouth: 'laugh' })` gives the look of one of the cast (`PEOPLE`: sara, ali, maya, sam, ruth, omar). `fkRoom`, `fkTable`, `fkSofa`, `fkDoor`, `fkTree`, `fkCar`, `fkBook`, `fkSpeech` and others draw things; `fkArrow`, `sizeArrow` and `label` explain. Read the comments above each helper and the drawings already there first.

## When the app itself changes

Check a phone (375 x 812), a phone sideways (812 x 375) and a tablet (768 x 1024), in both languages: nothing cut off, and the whole open card visible with no scrolling. Check a small phone (360 x 560) too. Walk through Home, a card, the tap, sliding, both answers, Done, Back and search. After one visit, the app must open and show every word with the server off. No console errors.
