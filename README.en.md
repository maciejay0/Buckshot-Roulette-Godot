# 🔫 Last Shell · 最后一发

[中文](README.md) | **English** | [日本語](README.ja.md)

> **One shotgun. One demon. Your life on the table.**
>
> A turn-based, bet-your-life roguelite for the browser: you and nine demons, each with its own mechanic, take turns firing the same shotgun — and you survive on items, relics and nerve until the last shell. One HTML file, playable in a mobile browser.

<p align="center"><img src="docs/shots_en.png" width="860" alt="Last Shell screenshots: main menu, duel, manga intro, route"></p>

**▶ Play online:** https://maciejay0.github.io/last-shell/web/
(Offline: download [`web/index.html`](web/index.html) together with the `vo/` folder next to it and open `index.html` in a browser)

Current version: **v48** · see [CHANGELOG.md](CHANGELOG.md)

---

## 📖 How it plays

You and a demon take turns with one shotgun. Each load tells everyone how many live and blank shells there are, but not their order. On your turn you may use items, then shoot the demon or yourself:
- shoot yourself with a blank and you keep the turn;
- a live shell costs the target HP.

Whoever drops the other to 0 HP wins. Around that, a run is a roguelite campaign:
- five duels in a row, with your HP carried over;
- between duels you pick a route, take relics and meet encounters, building your own style;
- clear stage 5 while cursed and a hidden sixth stage (the true ending) opens.

## ✨ Features

### Nine demons, nine ways to play
Every demon has its own 3D model, a passive, a half-HP **rage**, a **signature mechanic** that changes how you play, its own manga intro, voiced lines and QTE attack.

| Demon | Signature mechanic |
| :--- | :--- |
| 🔪 Butcher | Chopping block: the first live shell of every load does +1, whoever it hits |
| 🎲 Gambler | Side bet: bet on the first shell before each load — win items and soul chips, or lose an item |
| 🩺 Doctor | Plague shell: one live shell per load is poisoned; cigarettes or pills cure it |
| ♟️ Tactician | Battle plan: announces the item it will use next turn, and pulls it from its sleeve if needed |
| ⚰️ Gravedigger | Grave bell: when the countdown ends, the earth caves in on whoever acts next |
| 🏺 The Collector | Display case: hit the curio with a live shell to take it, or it keeps it |
| 🃏 Dealer (stage 5) | Copies your relics; in rage it fires two events at once and announces a new rule |
| 🪞 The Mirror (stage 5, instead of the Dealer) | Copies your relics and gets every item you get |
| 👁 The Pale One (hidden stage 6) | Every live shell it fires is a random special shell; it never misses |

### Roguelite building
- **Talents, fates and gun mods:** pick one of each at the start; every one has a cost.
- **48 relics in 5 schools:** firepower, intel, luck, survival, control — 2- and 4-piece set bonuses.
- **Routes:** hard fight, merchant, clinic, elite, unknown — always at least one option without a fight.
- **Soul chips and encounters:** leftovers become chips to spend at the merchant, the back-room table, the smith, the curse altar and more.
- **Demon memory:** your most obvious habit gets punished by the next demon.

### Every shot is a decision
- **Damage preview:** the fire buttons show how much a live shell will do; hold for the full formula.
- **10 items in 4 tiers:** saw, cuffs, magnifier, inverter, phone, jammer, mirror, beer, cigarettes, expired pills.
- **One event per stage:** golden shell, overheat, time bomb, thieves, payback and more — it changes when the stage does.
- **Special shells:** explosive, piercing, freezing, poison, cursed.
- **Courage meter and demon pacts** reward shooting yourself.

### QTE mini-games
Table events on your turn, demon attacks on theirs: 15 short mini-games, from shell catching and lock picking to knife hopping, shell games, tug of war, card memory and mirror tracking. Failing costs you, but a QTE never takes you to 0 HP. You can make them lenient or automatic in Settings, or practise them in Collection → Mini-game Arcade.

### Presentation and voice
- Each demon enters with its own Japanese-style manga page; during duels demons gesture, handle items and flinch when hit.
- Demon lines are voiced in Chinese, English and Japanese, one voice per demon with its own effects (the Butcher's growl, the Doctor whispering through the mask, the Tactician's machine edge, the Pale One's thin choir…). The voices were generated with Gemini TTS.
- A door cinematic on victory, short scenes on the route and in the clinic.

### Collection and modes
- Codex, 45 achievements, gun skins, table cloths, item effects.
- Daily run, 6 rule challenges, stats and replays of recent duels.
- Easy, Normal, Hard and a Twisted mode; new players can switch systems on one by one.

### Any screen
Portrait and landscape phone, tablet and desktop layouts; keyboard play on desktop; installable to the home screen and playable offline; a power-saving mode. Interface in 中文, English and 日本語.

## 🛠️ Tech
- **Plain JavaScript, HTML and CSS, no dependencies.** Art, sound effects and music are generated in code; the voice lines are pre-generated audio (`web/vo/`).
- **A home-made Canvas 2D 3D renderer:** flat shading, point lights, fog, depth sorting; demons have two-bone arms that gesture and hold props.
- **Web Audio:** procedural sound effects, a synthesized demon voice (used where there is no recording), and a live effect chain on the recordings.
- **Workflow:** sources in `web/src/`, `web/build.sh` joins them into the single file `web/index.html`.
- **Tests:** damage resolution is a pure module (`web/src/rules.js`) with unit tests; balance is checked with large bot simulations (currently about 47% wins on Normal and 18% on Hard — for bots, not people).
- **Voice tools:** `web/tools/vo/` exports the lines, generates them with Gemini TTS, cuts them by pauses and syllables, and packs them.

## 🚀 Run it
```bash
git clone https://github.com/maciejay0/last-shell.git
# open web/index.html in a browser (voices need http, e.g. python3 -m http.server)
```
Rebuild after editing sources:
```bash
cd web && ./build.sh
```


## 📁 Layout
| Path | Contents |
| :--- | :--- |
| `web/` | **Current web version v48**: `index.html`, `src/` sources, `vo/` voices, `tools/` |
| `archive/godot-prototype/` | Early Godot prototype |
| `archive/early-web-devlog/` | Early web builds, design notes, assets |

---

*Gameplay inspired by Mike Klubnika's "Buckshot Roulette". This project is not affiliated with the original game or its publisher.*

License: [MIT](LICENSE)
