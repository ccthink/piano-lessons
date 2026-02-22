# piano-lessons 🎹

A tiny, vibey browser game that turns this blank repo into a **call-and-response piano dojo**.

## What it does

- Generates a note pattern each round.
- Plays it back using the Web Audio API.
- Lets you repeat it with either:
  - your **computer keyboard** (`A W S E D F T G Y H U J K`), or
  - mouse/touch on a virtual piano.
- Tracks level, streak, and score while difficulty increases.

## Run locally

Because browsers restrict audio/file access, run a local server:

```bash
python3 -m http.server 4173
```

Then open: <http://localhost:4173>

## Files

- `index.html` — app structure and controls
- `styles.css` — neon/night keyboard styling
- `app.js` — lesson engine, pattern generation, keyboard + audio logic
