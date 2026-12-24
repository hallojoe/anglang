# Anglang

[Open the language studio](https://hallojoe.github.io/anglang/)

A browser-based TypeScript prototype for creating a language by choosing examples.

1. In Discover, heart a word to save it or dismiss it with the cross. Click again to clear a rating. Skip any you are unsure about.
2. Choose Next generation to make twelve new suggestions. Tune sounds lets you adjust softness, word length and exploration.
3. In Lexicon, select meanings for favorites or enter your own.
4. In Grammar, compare word orders and plural rules. The example uses the first two defined favorites in like order as nouns, plus a fixed sample verb. It is a sentence template, not a general translator.

The generator uses a small fixed sound inventory. It samples syllables from bounded weights learned from votes for onsets, vowels, onsets paired with vowels, endings and syllable counts. Stress falls on the penultimate syllable. Pronunciations are broad IPA approximations.

Use the language menu to rename, create or switch projects and export a JSON snapshot. State lives in localStorage for this browser and origin. Clearing site data removes it. Undo covers the last 40 changes within a project until reload or switching. JSON import and cloud sync are outside this prototype.

## Development

Use Node.js 24. Run `npm ci`, then `npm run dev`. Run `npm test` for the engine tests and `npm run build` for type checking and the static Vite build. Use `npm run preview` to serve the production output locally.

The Pages workflow tests and builds on pushes to main that change app files, then deploys dist. Fonts ship with the app via Fontsource. No API credentials or server are required.
