# My Word Cards

Difficult English words as picture cards. See a word, say what it means, tap to check. It works offline and can be installed on a phone. Plain HTML, CSS and JavaScript: no framework and no build step.

| File | What it is |
| --- | --- |
| `index.html` | the whole app: styles, screens and script |
| `words.js` | the words, with everything the cards show |
| `pictures.js` | the drawing kit, and one drawing per word |
| `sw.js` | the service worker: offline use |
| `manifest.webmanifest`, `icon.svg`, `icons/`, `screenshots/` | installing the app |
| `share.png` | the picture shown when the link is shared; made by `tools/share-picture.html` |
| `fonts/` | the three fonts, with their licences |
| `vercel.json`, `.vercelignore` | address and cache rules, and what stays off the website, on Vercel |
| `tools/` | the word checker and a local preview server |

How to write a word and draw its picture is in `CLAUDE.md`.

## Try it and check it

    node tools/serve.js          then open http://localhost:8790/vocabularybuilder/
    node tools/check-words.js    after every change to the words or drawings

## Publishing

Pushing `main` to GitHub puts it live at `https://www.msaadtariq.com/vocabularybuilder/` within about a minute, so push only when the owner asks.
Vercel project `vocabularybuilder` serves it, and the rewrites in `vercel.json` of the owner's `myprofile` repository connect the address.

## Good to know

- **Address.** Its home is `msaadtariq.com/vocabularybuilder/`. Every path is relative, so any other folder works too, except the link preview tags at the top of `index.html`, which need the full address. The host should send the address without the last slash to the one with it. The app copes if it does not, but the browser console then shows a few failed early requests.
- **Updates.** The page, `words.js` and `pictures.js` are fetched fresh at each launch, or taken from the saved copy after 3 seconds. After changing a font, an icon or the manifest, raise the number in `CACHE` at the top of `sw.js`.
- **Name.** "My Word Cards" is a working name. To change it, search for it in `index.html`, `manifest.webmanifest`, `tools/share-picture.html` and this file, and make `share.png` again.
- **On the device.** Everything is kept under `vb.` (chosen language, your marks, tips already seen). Nothing is sent anywhere except the visit counts below.
- **Analytics.** Google Analytics `G-99PCLQTB0Q`, made for this app only. It loads only on `msaadtariq.com`, never on a local preview, and the app does not need it. The Privacy note on Home says what is counted: change it when that changes.
- **Know and Learning.** Home has one tile, and it opens the cards where you left off. "Know" puts a tick beside the word in the Search list, "Learning" an arrow going round. Nothing else happens: no days, no rounds.

## Credits

The design, app shell and drawing kit come from the author's own Learning-Cards project. Fonts: Fredoka, Nunito and Noto Nastaliq Urdu, all under the SIL Open Font License (see `fonts/`).
