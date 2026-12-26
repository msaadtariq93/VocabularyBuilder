/* The words. One entry per word; add new ones at the end with the next batch number.
   The shape of an entry, and the rules for writing one, are in CLAUDE.md. After any change: node tools/check-words.js
   The card shows only: word, ipa, sayIt, type, typeNote, meaning (English and `tr`) and the FIRST example. It never scrolls, so keep
   those short. The search also looks in forms and family. The rest is kept here but not shown.
   In examples, *stars* mark the word to highlight. `tr` holds the explanations in each native language. */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;

  /* The languages an explanation can be shown in. English is always there; each of the others needs a `tr` entry on every word.
     dir and font are used for its text (see .lang-<id> in index.html). */
  root.VOCAB_LANGUAGES = [
    { id: 'en', name: 'English only', short: 'EN', dir: 'ltr' },
    { id: 'ur', name: 'Urdu', own: 'اردو', short: 'اردو', dir: 'rtl' }
  ];

  root.VOCAB_WORDS = [
    {
      id: 'satire', word: 'satire', type: 'noun',
      ipa: '/ˈsætaɪə/', sayIt: 'SAT-eye-uh',
      added: '2026-12-26', batch: 1,
      meaning: 'Using humour to show what is wrong with people or ideas.',
      also: 'A book, play, show or cartoon that does this.',
      forms: [['One', 'satire'], ['More than one', 'satires']],
      formsNote: 'It usually has no plural when it means this kind of humour in general.',
      family: [
        { word: 'satirical', type: 'adjective', meaning: 'using humour to criticise' },
        { word: 'satirist', type: 'noun', meaning: 'a person who writes or performs satire', plural: 'satirists' },
        { word: 'satirise', type: 'verb', meaning: 'to make fun of someone or something in this way (also spelled satirize)' },
        { word: 'satirically', type: 'adverb', meaning: 'in a way that uses satire' }
      ],
      examples: [
        'The play is a *satire* on politicians who break their promises.',
        'She uses *satire* to show how silly office rules can be.',
        'Some readers did not see that the article was *satire* and believed every word.'
      ],
      similar: ['mockery', 'ridicule', 'parody'], opposite: [],
      usedWith: ['political satire', 'social satire', 'a satire on something'],
      remember: 'From Latin satura, a poem that mixed many subjects. Memory trick: satire is a mix too, of a joke and a serious point.',
      watchOut: 'It is not the same as sarcasm. Sarcasm is one sharp remark that often says the opposite of what it means. Satire is a whole style or work that uses jokes to criticise.',
      alt: 'A king tells people to save water. In the newspaper, a cartoon shows him in an overflowing bath, and the reader is laughing.',
      tr: {
        ur: {
          meaning: 'طنز: مزاح کے ذریعے لوگوں یا خیالات کی خرابی دکھانا۔',
          also: 'ایسی کتاب، ڈراما، پروگرام یا کارٹون جس میں یہ طنز ہو۔',
          formsNote: 'جب عام طور پر اس قسم کے مزاح کی بات ہو تو اس کی جمع عموماً استعمال نہیں ہوتی۔',
          family: {
            satirical: 'طنزیہ',
            satirist: 'طنز نگار',
            satirise: 'کسی پر طنز کرنا (satirize بھی لکھا جاتا ہے)',
            satirically: 'طنزیہ انداز میں'
          },
          examples: [
            'یہ ڈراما اُن سیاست دانوں پر طنز ہے جو اپنے وعدے توڑتے ہیں۔',
            'وہ طنز کے ذریعے دکھاتی ہے کہ دفتر کے اصول کتنے بے تکے ہو سکتے ہیں۔',
            'کچھ پڑھنے والے سمجھ نہ سکے کہ یہ مضمون طنز ہے اور انہوں نے ہر بات سچ مان لی۔'
          ],
          remember: 'یہ لفظ لاطینی satura سے آیا ہے، یعنی ایسی نظم جس میں کئی موضوع ملے ہوں۔ یاد رکھنے کا طریقہ: طنز بھی ایک ملاوٹ ہے، مذاق اور سنجیدہ بات کی۔',
          watchOut: 'یہ sarcasm نہیں ہے۔ sarcasm ایک چبھتا ہوا جملہ ہوتا ہے جس میں اکثر الٹی بات کہی جاتی ہے، جبکہ satire ایک پورا انداز یا تحریر ہے جو مذاق کے ذریعے تنقید کرتی ہے۔'
        }
      }
    },
    {
      id: 'shied', word: 'shied', type: 'verb', typeNote: 'past of “shy”',
      ipa: '/ʃaɪd/', sayIt: 'SHIDE',
      added: '2026-12-26', batch: 1,
      meaning: 'Moved back or kept away from something, out of fear.',
      also: 'Of a horse: jumped aside suddenly in fright.',
      forms: [['Today I', 'shy'], ['He or she', 'shies'], ['Yesterday I', 'shied'], ['I have', 'shied'], ['I am', 'shying']],
      family: [
        { word: 'shy', type: 'adjective', meaning: 'nervous about meeting or talking to people' },
        { word: 'shyness', type: 'noun', meaning: 'the feeling of being shy', plural: null },
        { word: 'shyly', type: 'adverb', meaning: 'in a shy way' }
      ],
      examples: [
        'He *shied* away from speaking in front of the whole office.',
        'Our manager never *shied* away from telling us bad news.',
        'The horse *shied* at a plastic bag and nearly threw its rider.'
      ],
      similar: ['avoided', 'backed away', 'drew back'], opposite: ['faced', 'approached'],
      usedWith: ['shied away from the question', 'shied away from doing something', 'shied at a noise'],
      remember: 'From the adjective shy. In Old English it described a horse that was easily frightened. Picture a nervous horse jumping back.',
      watchOut: 'Do not say “he was shied”. Say “he was shy” for how he felt, and “he shied away from it” for what he did.',
      alt: 'A man holds out a microphone. A worried woman raises her hands and backs away from it.',
      tr: {
        ur: {
          typeNote: '“shy” کا ماضی',
          meaning: 'ڈر کی وجہ سے کسی چیز سے پیچھے ہٹا یا کترایا۔',
          also: 'گھوڑے کے لیے: ڈر کر اچانک بدک گیا۔',
          family: {
            shy: 'شرمیلا، لوگوں سے ملنے یا بات کرنے میں جھجکنے والا',
            shyness: 'شرمیلا پن',
            shyly: 'شرماتے ہوئے'
          },
          examples: [
            'وہ پورے دفتر کے سامنے بولنے سے کترا گیا۔',
            'ہمارے مینیجر ہمیں بری خبر سنانے سے کبھی نہیں کترائے۔',
            'گھوڑا پلاسٹک کے تھیلے سے بدک گیا اور سوار گرتے گرتے بچا۔'
          ],
          remember: 'یہ shy سے بنا ہے۔ پرانی انگریزی میں یہ لفظ ایسے گھوڑے کے لیے تھا جو آسانی سے ڈر جائے۔ ایک گھبرائے ہوئے گھوڑے کا سوچیں جو بدک کر پیچھے ہٹ جائے۔',
          watchOut: '“he was shied” نہ کہیں۔ کیفیت بتانے کے لیے “he was shy” کہیں، اور عمل بتانے کے لیے “he shied away from it” کہیں۔'
        }
      }
    },
    {
      id: 'stocky', word: 'stocky', type: 'adjective',
      ipa: '/ˈstɒki/', sayIt: 'STOK-ee',
      added: '2026-12-26', batch: 1,
      meaning: 'Short, with a broad, strong body.',
      also: null,
      forms: [['Basic form', 'stocky'], ['Comparing two', 'stockier'], ['Comparing them all', 'stockiest']],
      family: [
        { word: 'stockiness', type: 'noun', meaning: 'the quality of being short and solid', plural: null },
        { word: 'stockily', type: 'adverb', meaning: 'in a stocky way, as in “stockily built”' }
      ],
      examples: [
        'My uncle is *stocky*, with wide shoulders and thick arms.',
        'A *stocky* guard stood in the doorway and blocked our way.',
        'His brother is tall and thin, but he is much *stockier*.'
      ],
      similar: ['thickset', 'sturdy', 'solid'], opposite: ['slender', 'thin', 'lean'],
      usedWith: ['a stocky man', 'a stocky build', 'short and stocky'],
      remember: 'From stock, an old word for a tree trunk. Picture a body as short and solid as a tree trunk.',
      watchOut: 'It does not mean fat. A stocky person looks strong and solid. The word is used mostly for men.',
      alt: 'A tall, thin man stands beside a short man with broad shoulders and thick arms.',
      tr: {
        ur: {
          meaning: 'چھوٹے قد کا، مگر چوڑے اور مضبوط جسم والا۔',
          family: {
            stockiness: 'جسم کا چھوٹا اور گٹھا ہوا ہونا',
            stockily: 'گٹھے ہوئے انداز میں، جیسے “stockily built” یعنی گٹھے ہوئے جسم والا'
          },
          examples: [
            'میرے چچا گٹھے ہوئے جسم کے ہیں، اُن کے کندھے چوڑے اور بازو موٹے ہیں۔',
            'ایک گٹھے ہوئے جسم کا گارڈ دروازے میں کھڑا تھا اور اُس نے ہمارا راستہ روک رکھا تھا۔',
            'اُس کا بھائی لمبا اور دبلا ہے، مگر وہ خود کہیں زیادہ گٹھے ہوئے جسم کا ہے۔'
          ],
          remember: 'یہ stock سے بنا ہے، جو درخت کے تنے کے لیے ایک پرانا لفظ ہے۔ ایسے جسم کا سوچیں جو درخت کے تنے کی طرح چھوٹا اور مضبوط ہو۔',
          watchOut: 'اس کا مطلب موٹا نہیں ہے۔ stocky شخص مضبوط اور ٹھوس لگتا ہے۔ یہ لفظ زیادہ تر مردوں کے لیے استعمال ہوتا ہے۔'
        }
      }
    }
  ];
})();
