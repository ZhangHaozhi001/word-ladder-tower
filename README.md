# Word Ladder Tower 🗼

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ZhangHaozhi001/word-ladder-tower/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ZhangHaozhi001/word-ladder-tower/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete word game that runs in desktop Chrome with no install and
no network: climb a 10-floor tower, one word ladder at a time.

## How to play

Start from the floor's start word and climb to its target word. Every step
changes **exactly one letter** and must be a real word in the built-in
dictionary (1,291 four-letter words, 1,218 five-letter words).

The twist — three of them, all visible on screen:

1. **Chained tower:** each floor's target word is the next floor's start
   word, so the climb is one long chain from the ground to the roof.
2. **Locked letter:** every floor freezes one letter position (marked 🔒).
   That letter cannot change on that floor — plan your route around it.
3. **Words grow as you climb:** floors 1–5 use 4-letter words, floors 6–10
   use 5-letter words.

## Modes

- **Daily Tower** — the same 10-floor tower for everyone, seeded by the date.
- **Endless Climb** — random floors that keep chaining upward; see how high
  you get.

## Scoring

Each floor shows its **par** (the fewest steps, found by BFS). Finish in par
steps for 3 stars, par + 1 for 2 stars, more for 1 star. Hints reveal the
next optimal step (3 per tower) but count as a step. Undo, restart-the-floor,
a running timer, a streak counter, and a copyable emoji record are built in.

## Controls

- Type with your physical keyboard (letters, Backspace, Enter) or tap the
  on-screen keyboard — it works on mobile too.
- Buttons: Hint 💡, Undo ↩, Restart floor ⟳, Copy record 📋, How to play.

## Play it

Serve `game/` with any static server and open `index.html`:

```sh
node --experimental-strip-types serve.ts
# open http://localhost:8123/
```

No build step, no network requests, no external files — everything the game
needs lives under `game/`.

## Files

- `game/index.html` — page skeleton
- `game/styles.css` — all styling (warm paper + brick tower theme)
- `game/words.js` — word lists + tower/pair picking (seeded)
- `game/ladder.js` — ladder engine: neighbours, BFS solving, par, validation
- `game/ui.js` — rendering, keyboards, feedback, overlays
- `game/game.js` — state, daily/endless modes, scoring, hints, sharing
- `main.ts` — copies `game/` + `screenshots/` to the output and writes
  `dossier.json`
- `serve.ts` — minimal static server for local play
- `shots.json` — the three screenshot setups (`?shot=howto|mid|end`)

MIT licensed. Built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
