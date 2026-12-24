# Anglang

[Open the language studio](https://hallojoe.github.io/anglang/)

A browser-based TypeScript prototype for creating a language by choosing examples.

1. In Discover, heart a word to save it or dismiss it with the cross. Click again to clear a rating. Skip any you are unsure about.
2. Choose Next generation to make twelve new suggestions. Tune sounds lets you adjust softness, word length and exploration.
3. In Lexicon, select meanings for favorites or enter your own.
4. In Grammar, compare word orders and plural rules. The example uses the first two defined favorites in like order as nouns, plus a fixed sample verb. It is a sentence template, not a general translator.

## Exploring the IPA

Discover starts with all 28 vowel symbols and 94 consonant choices, including clicks, implosives, ejectives, affricates and double articulations. Choose **Tune sounds** to narrow the inventory. Select **Only** to isolate a group or toggle individual symbols. The **Marks** panel includes voicing, tongue position, release, vowel quality, duration, syllabicity and tone options. A subset is enabled by default. Some combinations require compatible sounds. Grammar provides phrase boundaries, linking and global intonation.

Each generation samples syllables using your preferences for onsets, nuclei, pairings, endings, marks and lengths. Stress falls on the penultimate syllable of multisyllabic words. The generator is exploratory and can mix sound patterns that rarely occur together. Toggle **IPA** to emphasize approximate Latin spellings. Different pronunciations can share a spelling. Search the lexicon with either form or a meaning.

New word keys start with `@` and encode syllables as `onset|nucleus|coda+tone`, separated by periods. The engine also understands the original spelling-based keys so older projects keep their words and definitions.

The sound inventory follows the [International Phonetic Association chart](https://www.internationalphoneticassociation.org/content/chart). The symbols are organized here for generation. The app displays IPA using Doulos SIL, copyright 1994–2025 SIL Global, under the [SIL Open Font License](public/Doulos-OFL.txt).

Use the language menu to rename, create or switch projects and export a JSON snapshot. State lives in localStorage for this browser and origin. Clearing site data removes it. Undo covers the last 40 changes within a project until reload or switching. JSON import and cloud sync are outside this prototype.

## Development

Use Node.js 24. Run `npm ci`, then `npm run dev`. Run `npm test` for the engine tests and `npm run build` for type checking and the static Vite build. Use `npm run preview` to serve the production output locally.

The Pages workflow tests and builds on pushes to main that change app files, then deploys dist. Fonts ship with the app via Fontsource. No API credentials or server are required.
