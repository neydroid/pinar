# Pinar

A Chrome side panel with spaces, nested groups and pinned tabs that stay when closed.

## Install
1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose the `extension` folder. Keep the folder where it is.

To update, pull the changes and click the reload arrow on the extension's card.

## Files
In `extension/`:

- `core.js`: the saved tree of spaces, groups and pins. No browser calls.
- `art.js`: the gradients and the classic scenes, drawn in code. `pinar.js`: the pine forest. `scenes.js`: tech, sports and countries. `draw.js`: shapes they share.
- `search.*`, `searchpage.js`: the quick search, in the sidebar and in the shortcut's popup.
- `ai.js`: asks Chrome's on-device AI model. Nothing is sent to a server.
- `organize.js`, `organizer.js`: suggests groups with that AI, or by site without it, and the sheet to review them.
- `ask.js`: questions about a space, catching up and page summaries. `names.js`: shorter tab names.
- `sort.js`: where a new tab belongs. `commands.js`: commands in plain words in the search.
- `sync.js`: turns spaces into small pieces for Chrome's sync storage and merges what other computers changed.
- `helper.js`: runs the names, sorting and summaries while the sidebar is open.
- `icons.js`: icons for groups and pins, from Lucide, licensed in `LICENSE-lucide.txt`.
- `ui.js`, `favicon.js`: small shared helpers.
- `panel.js`, `panel.css`: draws the sidebar.
- `settings.js`: the settings sheet. `welcome.*`: the page shown once after installing.
- `_locales/`: the name and the short store text in English and Spanish. `lang.js`, `es.js`: the sidebar in Spanish. The English text in the code is the key; a text without Spanish shows in English.
- `consent.*`: what the sidebar uses and the button that lets it start. Nothing is read or saved before that. `privacy.html`: the privacy policy.
- `sidepanel.*`: connects the panel to the extension.
- `background.js`: keeps the tree and Chrome's tabs in step.

Everything is stored in Chrome on this computer, and in the Google account's Chrome sync if that is turned on in the settings. Removing the extension deletes it, so save a backup first (••• next to the space's name).
For a new version, change it in `manifest.json` and in `BUILD` in `background.js`.
The store refuses the `key` line in `manifest.json` on a first upload. `store/build.sh` makes the store's zip without it. The line stays here because it keeps the id, and so the data, of a copy loaded by hand.
The consent text, `privacy.html`, its copy in `docs/index.html` (published with GitHub Pages) and the store's privacy answers have to say the same thing. Change them together.

## Tests
`npm install`, `npx playwright install chromium`, then `npm test`. They open a real Chromium window and use the extension in English and in Spanish. The Spanish test needs Chromium in Spanish: on Linux, run it with `LANGUAGE=es`.

## Release
`npm run build` makes the zip for the Chrome Web Store in `dist/`. The store's images are in `store/images/`.

## License
Pinar is free software under the [GNU General Public License, version 3](LICENSE). The icons in `extension/icons.js` are from [Lucide](https://lucide.dev), under the license in `extension/LICENSE-lucide.txt`.
