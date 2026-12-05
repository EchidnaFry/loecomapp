# Lands of Evershade – Companion App

**Your digital companion to the world of Evershade.**

A fan-made digital companion designed to make exploring, reading and playing *Lands of Evershade* easier and more enjoyable. It works on phones, tablets and desktop browsers, fully in **Slovak and English**, and can be used offline.

**[OPEN THE COMPANION APP](https://echidnafry.github.io/loecomapp/)**

---

## Features

### Interactive Story Library
- Explore the available storybooks and adventures: *Into the Whitewell*, *Ashes of Heavens* and *Song of Luada*, grouped by level (Starter, Advanced, Expert).
- Every passage is available in both Slovak and English; switch the language at any time, even in the middle of a story.
- Navigate through numbered story passages.
- Make choices and follow branching story paths.
- Start a new adventure or continue where you left off.
- Load previously saved story progress.

### Character Creator
- Create your own character.
- Explore races, backgrounds, classes and character options.
- **Lore (flavor text)**: under every race, origin, profession and Companion there is a collapsible "Lore · Read more" section (SK/EN) with the world background from the Player's Handbook. The Summary also shows a "Your Character's lore" block. Texts live in `js/data/cc-lore.js`, keyed by the English name, so they are easy to edit.
- **Parties (folders)**: on the Character Creator start screen create a Party; it works like a folder that records its Characters. Open a Party to see members, add a new Character straight into it, add an existing one, remove one, rename or delete the Party (Characters are kept, just unassigned). A Character can also be assigned to a Party in step 1 or in the Summary / saved view (Party selector). Hints and analysis use the members of the Character's Party (used origins/professions, missing areas, Party table). Party page has a Characters tab and an Analysis tab (overview tiles, average attribute radar with every member, area coverage, attribute heatmap table, Party check for repeated origins/professions, missing secrets and solo/Partner problems, and who to add next). Data: `S.parties` and `pid` on each Character (js/cc-advice.js).
- No emoji: all icons, stars and markers are inline SVG. Radar charts use a true 0-4 scale on the four attributes; Divinum is shown as a die gauge.
- **Hints (on/off)**: in steps 2–5 a "HINT" panel explains what the step decides and recommends options based on your earlier choices (paths that suit the race, origins/professions already used by saved characters, keyword overlaps, companions that fill a gap). Cards get small labels (★ fit, ⚠ used, = repeated keyword, + area covered). Turn hints off/on in Settings ("Character creator hints") or with the button in the panel. Logic: `js/cc-advice.js`.
- **Analysis tab**: the Summary and every saved character have a "Summary | Analysis" tab bar. Analysis shows a radar chart of attributes (race only vs. result), stat tiles, an attribute-origin table, comparison bars (HP/MOB/brill), strengths and weaknesses cards, keyword chips, area coverage (profession / companion / missing), a Party table with attribute heatmap, and recommendation cards for the next Character. It is a rough guide computed from handbook numbers, not official rules.
- Build your character using references to the Player's Handbook.
- **7 steps**: character type → race → origin → profession and path → companions → **Personal Secret** → summary.
- **Solo play with a Partner**: in the Companions step choose "Playing solo". You then must pick a humanoid Companion (pets cannot be Partners), confirm who the Partner is, and choose the Companion's highest Attribute from their physical card (the handbook has no card values). The summary tells you which Partner card (STR/AGI/INT/CHA) to attach (Handbook ch. 7, step g). The step stays locked and saving is blocked until this is complete.
- **Personal Secret is a mandatory step** (Handbook ch. 2, step c): draw a random token 1–8 in the app, or enter the token you drew from the physical bag. The next step stays locked until it is set (it is skipped automatically for Expert Adventures, as the Handbook says). The secret can be hidden/shown, you can add your own notes, and a saved character without a secret is flagged with a warning and can be fixed in its detail. The story text itself is not in the app (it is a spoiler) – the app points to Handbook ch. 10, pp. 148–149.

### Rules Reference
- Browse the game's rulebook.
- Search for specific rules and terminology.
- Read the rulebook page by page (40 pages), with quick links to its main sections.
- Quickly find information during gameplay.

### Illustrated Comic
- Read the 27-page *Initiation* comic.
- Navigate between pages using the built-in reader (buttons, swipe, or arrow keys on a keyboard).

### What's new (Settings → What's new)
- The Settings panel lists the last 5 releases (SK/EN). Add a new entry at the top of `RELEASES` in `js/settings.js` with each release (and bump `APP_VERSION` in `js/version.js`).

### Story Tracker automation
- Under every tracker instruction in a story there is a button (Mark / Unmark / Remove), and the Tracker panel shows all 26 slots.
- **Auto Story Tracker** (Settings, on by default): a plain instruction at the start of a paragraph ("Mark B in the Story Tracker") is applied when you enter the paragraph, and an instruction inside a choice ("Mark I … Go to 587") is applied when you pick that choice. A small notice with an UNDO button appears.
- Never applied automatically: going back, re-showing the same paragraph (language switch, Continue), and conditional instructions (icon or colon in front, "If…", "(Requires…) Title – …"). Those keep their manual button. Going back does not undo marks – unmark by hand if you entered a paragraph by mistake.
- Logic: `js/tracker.js`.

### Story history and bookmarks
- Every entry you read is logged per book (newest first), and going back never erases it.
- Tapping an old entry opens a read-only preview. Your current position does not change; use "Back to entry N" to return, or "Go to this entry" to really jump.
- Star next to the entry number adds a bookmark; bookmarks have their own tab.

### Player's Handbook · Entries
- Home screen card with all P entries (P1–P503) from Chapter 15 of the Player's Handbook: type a number and read, with previous/next, back and recently opened.
- During play, the book button in the bottom bar opens a quick panel: type a number, read, close, and you are back in the game (story position is not changed).
- References like "go to P9 in the Player's Handbook" inside stories are tappable and open the panel.
- All entries are available in both Slovak (`js/data/phb-translations.js`) and English (`js/data/phb-data.js`) and follow the selected language. Not every number exists in the handbook (e.g. P80–P100 are missing).

### Icon glossary
- Small button in the top-right corner of the home screen (next to the settings gear), and a button in the bottom bar during play.  
- Opens a quick bottom panel with the meaning of the icons used in the stories (rolls, character, story marks, items, abbreviations). Look, close, and you are back in the game; story position is not changed.
- Sections can be jumped to with the chips at the top. The button "Rulebook · p. 40" opens the original icon legend page in the zoom viewer.
- Content: js/glossary.js (SK/EN), styles: css/glossary.css. Meanings come from the rulebook (Appendix p. 40, Items p. 14).

### Zoom
- Comic pages and rulebook pages open in a zoom viewer (tap or click the page, or use the magnifier button): pinch, double-tap, drag, mouse wheel, swipe or arrow keys to turn pages.

### Phone and desktop layout
- One app for every screen. On phones it uses a compact single-column layout; on wide screens (from 1000 px) it switches to a wider layout (`css/desktop.css`): large banner, 2×2 menu cards, a comfortable reading column, and comic/rulebook pages that fit the window.

### Settings (gear button)
- One gear button in the top-right corner of **every** screen (home screen, library, reading, character creator, comic, rules, handbook entries) opens a small window right under the icon. It has no dark backdrop, so theme and font-size changes are visible live in the text behind it. Close it with the X, a tap outside, or Escape.
- **Language**: Slovenčina / English.
- **Theme**: four swatches side by side (Auto, Dark, Sepia, Light).
- **Text size**: A− / A+ with the current size in per cent; tap the percentage to reset.
- **Button sounds**: on/off switch (on by default). Short, soft fantasy "chink" (a tiny glass chime with a light wooden tap) on buttons, cards and links on every screen; a slightly fuller two-note chime for story choices. Tuned to the same scale as the music.
- **Background music**: on/off switch (off by default) plus a volume slider. Calm, gentle fantasy music in D minor: soft harp arpeggios, a warm pad, a quiet bass note and a simple bell-like melody (8-bar loop, 66 bpm, with a light echo). No noise or wind. It plays across all screens, pauses when the tab is hidden, and starts after the first tap (browsers do not allow sound before that).
- Sounds and music are generated in the browser (Web Audio, js/audio.js), so there are no audio files and everything works offline. Note: `S` in app.js is declared with `let`, so it is not `window.S`; audio.js reads it directly (this was why button sounds only worked inside the settings window before).
- **Offline and install**: download the whole app for offline use (progress bar; the gear pulses while downloading and shows a green dot when ready), install to the home screen where the browser supports it, or a short hint on iPhone/iPad (Share → Add to Home Screen). Nothing is downloaded automatically.
- **Clear saved progress**: removes progress, history, bookmarks and tracker marks in every book (asks first; language, theme and font size stay).
- **About**: what the app is, the unofficial/fan-made notice, and how data is stored.
- The icon glossary and the Story Tracker stay as their own buttons, because they are not settings.
- Content: js/settings.js (texts SK/EN, window logic), js/install.js (offline/install logic), styles: css/settings.css.

### Personalization
- Slovak and English language support. Fonts (Alegreya, Cinzel) are bundled in assets/fonts, so no internet is needed.
- Adjustable reading font size.
- Multiple visual themes (Auto, Dark, Sepia, Light), all in the settings window.
- Automatic local saving of reading progress and preferences.

---

## Getting Started

No installation required.

1. Open the companion using the link below.
2. Choose a story or one of the available tools.
3. Start exploring Evershade.

**[LAUNCH LANDS OF EVERSHADE COMPANION](https://echidnafry.github.io/loecomapp/)**

---

## Add to Home Screen (iOS and Android)

The companion can be installed like a regular app, so it opens fullscreen from your home screen with its own icon.

### iPhone / iPad (Safari)

1. Open **https://echidnafry.github.io/loecomapp/** in **Safari**.
2. Tap the **Share** button (square with an arrow pointing up).
3. Scroll down and tap **Add to Home Screen**.
4. Keep or edit the name and tap **Add**.
5. Launch the app from the new icon on your home screen.

> Note: the home screen app on iOS has its own storage, separate from Safari. Progress saved in Safari will not appear in the installed app, so it is best to install first and then start playing.

### Android (Chrome)

1. Open **https://echidnafry.github.io/loecomapp/** in **Chrome**.
2. Tap the **menu** button (three dots in the top right corner).
3. Tap **Install app** (or **Add to Home screen** on some devices).
4. Confirm with **Install** / **Add**.
5. Launch the app from your home screen or app drawer.

### Removing the app

Press and hold the icon and choose **Remove App** / **Delete Bookmark** (iOS) or **Uninstall** (Android). Saved progress may be erased together with it.

---

## Data and Progress

The application uses your browser's local storage to remember your reading progress, settings and other saved data.

- No account or registration required.
- No server-side account needed.
- Saved progress stays in your browser.
- Clearing browser data may erase your saved progress.
- Progress is not automatically synchronized between different devices or browsers.

---

## Technology

- HTML5
- CSS3
- JavaScript
- Browser Local Storage
- GitHub Pages

The application is delivered as a static web application and can be accessed directly through a web browser.

---

## Compatibility

Designed to work with modern desktop and mobile browsers (Chrome, Edge, Firefox, Safari). Installing to the home screen and offline download require the app to be opened from a web address (https), not as a local file.

---

## Project Structure

```
index.html              page markup + script/style includes
manifest.webmanifest    PWA manifest (icons in the root folder)
sw.js                   service worker (offline cache)
css/
  base.css              base layout and components
  theme.css             themes, ambient effects, refinements
  art.css               background illustrations (CSS variables)
  glossary.css          icon glossary panel
  settings.css          settings window (gear)
  phb.css               Player's Handbook entries
  fonts.css             bundled fonts
  desktop.css           wide-screen (desktop) layout
js/
  app.js                core: state, library, reading passages, language, theme
  charcreator.js        character creator
  rules.js              rules search + rulebook reader
  comic.js              "Initiation" comic reader
  tracker.js            Story Tracker
  history.js            entry history + bookmarks
  zoom.js               page zoom viewer (comic, rulebook)
  phb.js                Player's Handbook entries (screen + quick panel)
  glossary.js           icon glossary (quick panel)
  audio.js              button sounds + generated ambient music (Web Audio)
  settings.js           settings window (language, theme, text size, clear progress, about)
  install.js            offline/install logic (shown in the settings window), service worker registration
  main.js               start-up (applies saved settings)
  data/
    books.js            story books (EN passages)
    translations.js     Slovak translation of passages (all books)
    icons.js            icon hash -> file map used inside passage text
    cc-data.js          character creator data
    cc-images.js        character creator image paths
    rules-data.js       rules search entries
    phb-data.js         Player's Handbook entries, EN (P1–P503)
    phb-translations.js Player's Handbook entries, SK
assets/
  art/  cc/  rulebook/  comic/  icons/  phb/  fonts/     images and fonts
```

Scripts are plain (non-module) files that share globals, so the load order in `index.html` matters: `data/*` first, then `app.js`, `charcreator.js`, `rules.js`, `zoom.js`, `comic.js`, `main.js`, `tracker.js`, `history.js`, `phb.js`, `glossary.js`, `audio.js`, `settings.js`, `install.js`. Stylesheets: `desktop.css` is loaded last so it can override the mobile rules.

**Offline cache:** `sw.js` lists the files to store (`CORE` and `ASSETS`). Code files are loaded network-first, so updates arrive by themselves. When you add new images or files, add them to those lists and bump `VERSION` in `sw.js`.

The app must be served over HTTP (e.g. GitHub Pages or `python3 -m http.server`).

---

## Disclaimer

This is an unofficial, fan-made companion project created for personal and community use.

It is not affiliated with, endorsed by, or officially connected to the creators or publishers of *Lands of Evershade*.

All original game materials, artwork, names and intellectual property belong to their respective owners.

---

**Made for the world of Evershade.**
