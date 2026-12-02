# runesmith

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ahmadzul/runesmith/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ahmadzul/runesmith/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**RUNESMITH** — forge words, slay monsters. You are the last runesmith: your weapon is a rack of eight letter runes. Click runes (or type) to stack them into English words of three or more letters, then forge the word to strike the monster in front of you. Letter values and word length become damage; long words can crit for double; rare letters (Q, Z, X, J) hit hardest. Forge words back to back to build a combo multiplier up to ×2.2 — but every monster strikes on its own timer, a strike costs you HP and breaks your combo, and if your HP reaches zero the run ends. Clear all six waves — Mire Slime, Cinder Imp, Gloom Bat, Stone Golem, Night Wraith, and the Ember Dragon — to win. Words are validated against a built-in dictionary of ~3,700 common English words, and a fresh rack is always guaranteed to hold at least one playable word, so the fight is about speed and vocabulary, never a dead rack.

How to play: click runes or type letters to build a word · Enter (or the FORGE WORD button) casts it · Backspace removes the last rune · Esc clears · Shuffle trades the whole rack for fresh runes · P pauses. Score is damage dealt plus wave and victory bonuses; your best score is kept between visits.

The game is a dependency-free static web app (canvas 2D, ES modules, no network loads of any kind) under `game/`. The hand-in program `main.ts` (Node 22, standard library only) copies the game and the screenshots into an output folder and writes the entry dossier with the vendored make.fun library, unmodified. `game/src/` is split one responsibility per module: `config` (tuning), `random` (seeded draws), `letters` (the rune bag and letter values), `dictionary` (the word list), `words` (validation and damage), `monsters` (the six waves), `world` (the fight as rules and state), `input` (keyboard and pointer), `render` (all drawing, plus the layout clicks are tested against), `audio` (synthesized WebAudio effects), `shots` (screenshot staging), and `main` (boot and the game loop).

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. (Any static file server pointed at `game/` works just as well.)

---

<sub>Entered on [make.fun](https://make.fun/?ref=0sf96130&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
