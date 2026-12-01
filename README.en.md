# 🔫 Buckshot Reborn · 恶魔轮盘

[中文](README.md) | **English** | [日本語](README.ja.md)

> **"High Risk, High Reward."**
>
> A strategic web remake of *Buckshot Roulette*. It adds Roguelite builds, six demons with their own mechanics, a hand-made 3D renderer and a full collection system. It ships as a single HTML file that runs in a mobile browser.

<p align="center"><img src="docs/demo.gif" width="280" alt="Buckshot Reborn gameplay"></p>

**▶ Play online:** https://maciejay0.github.io/Buckshot-Roulette-Godot/web/
(To play offline, download [`web/index.html`](web/index.html) and open it in a browser.)

Current version: **v28** (see [CHANGELOG.md](CHANGELOG.md), in Chinese). The game is available in Chinese, English and Japanese. It follows your device language, and you can switch in the main menu.

---

## 📖 Overview

You and a demon take turns firing the same shotgun. Each load shows how many live and blank shells it holds, but not their order. On your turn you can use items, then fire at the demon or at yourself:
- A blank into yourself keeps your turn.
- A live shell costs its target HP.

The first side to reach 0 HP loses.

**Buckshot Reborn** turns this into a Roguelite campaign:
- Five duels in a row, with your HP carried between them.
- Relics and encounters after each duel, so every run builds into its own playstyle.

## ✨ Key Features

### 1. Roguelite builds
- **Talent + Fate:** Pick 1 talent at the start, then 1 fate out of 3 random ones.
  - Talents include Eagle Eye, Hoarder and Gambling Saint.
  - Fates include Blood Moon, Glass Cannon, Russian Roulette and Night of Chaos.
- **Relics and schools:** Relics belong to 5 schools: Firepower, Intel, Luck, Survival and Control.
  - Collecting **2 or 4** relics of one school activates a set bonus.
  - **Hybrid relics** count for two schools.
- **Forge:** Melt two unwanted items into one random item.
- **Soul chips:** Items left at the end of a duel turn into chips, with a bonus for finishing at full HP. Spend them in 9 kinds of encounters, such as the Merchant, Underground Table, Smithy, Blind Seer and Gambler's Ghost.

### 2. Six demons
Each demon has:
- Its own 3D model.
- A passive ability, and an **enrage** at half HP.
- Its own AI style.
- Voiced lines.
- A falling animation when beaten.

| Demon | Passive | Enrage |
| :--- | :--- | :--- |
| 🔪 Butcher | Gets an extra saw every load | Live damage +1, plus another saw |
| 🎲 Gambler | The last shell is always live, and both sides can see it | Steals one of your items, shuffles the chamber, and opens a shared devil's deal |
| 🩺 Plague Doctor | 20% chance each turn to heal 1 HP | Heals 2 HP at once |
| ♟️ Tactician | The first item you use each load fails; may invert a shell you just checked with the magnifier | Gets cuffs and jams your next item |
| ⚰️ Gravedigger | Gains 1 armor for every 2 blanks fired | +2 armor at once; afterwards every blank gives +1 armor |
| 🃏 Dealer (final) | Copies one of your relics every load | Rewrites the rules: every load now has two events at once |

Stages 1–4 draw 4 of the first five demons at random. Stage 5 is always the Dealer.

### 3. Items by tier
Items come in 4 tiers by strength. The stronger the item, the rarer it is: white → blue → purple → gold.

| Tier | Items | Chance per item |
| :--- | :--- | :--- |
| 🟨 Epic | 🪚 Saw (damage ×2), 🔗 Cuffs (opponent skips a turn) | 5% |
| 🟪 Rare | 🔍 Magnifier (see the current shell), 🔄 Inverter (swap live ↔ blank) | 7% |
| 🟦 Fine | 📱 Phone (see a random later shell), 🚫 Jammer (opponent's next item fails), 🔮 Mirror (steal one of the opponent's items) | 10% |
| ⬜ Common | 🍺 Beer (eject the current shell), 🚬 Cigarette (+1 HP), 💊 Expired pills (50% +2 HP / 50% −1 HP) | 16% |

Use an item 12 times to unlock its own **skin and activation effect**, such as the Obsidian Saw, Golden Cuffs or Yin-Yang Inverter.

### 4. Every shot is a decision
- **Damage preview:** The fire buttons show how much HP a live shell would take, with every bonus, multiplier and armor already applied. Hold a button to see the full formula, e.g. `base 1 ×saw 2 +overtime 1 −armor 1 = 2`.
- **Hold to peek:** Press and hold (or hover) an item, event, fate or the demon card to see a floating explanation; release to close it.
- **Multiplier cap:** A shot uses at most two ×2 multipliers. Each extra one only adds +1, so there are no instant kills.
- **Overtime:** From the 3rd load of a duel, live damage gains +1 per load. This breaks stalemates and resets when the demon falls.
- **Courage gauge:** Blanks fired into yourself fill the gauge. When it is full, your next self-shot becomes a "mini deal".
- **Devil's deal:** Appears at random. During a deal, a blank into yourself gives you 2 items, and a live one deals double damage.
- **Spent-shell tray:** Shows the shells already fired in the current load.
- **11 load events:** For example Golden Shell, Overheat, Blood Debt, Fog, Misfire and Blind Swap. Each has its own icon.

### 5. Collection
- **Codex:** Items, relics, demons (with 3D portraits and kill counts), events and fates. Entries unlock once you have met them.
- **Achievements:** 32 in total. They unlock gun skins, table felts, muzzle-flash colors and item effects.
- **Rules screen:** The in-game Rules screen is generated from the game's data, so it always matches the current version.

### 6. More
- **Difficulty:** Easy, Normal and Hard, plus a Twisted mode. Hard aims to be "hard, not hopeless".
- **Gentle start:** Until you clear the campaign once, stages 1–2 only use simple events and the Tactician stays out of them.
- **Power saving mode:** Caps at about 30 FPS and turns off some lighting effects for low-end phones.
- **Local versus mode:** Two players share one device. A hand-off screen between turns keeps each player's intel private.
- Chinese / English / Japanese UI, autosave, and Continue from the main menu.

## 🛠️ Tech
- Vanilla JavaScript, HTML and CSS. No external dependencies or asset files.
- **Hand-made Canvas 2D 3D renderer:**
  - Flat shading, point lights, fog and depth sorting, with a low-res pixel look.
  - The demons, table, gun and items are all built in code.
- **Procedural Web Audio:** Gunshots, item sounds and the demons' "voices" are all synthesized live. Device text-to-speech is available as an option.
- **Build:** Source modules live in `web/src/`. `web/build.sh` joins them into the single file `web/index.html`.
- **Rules and tests:** Damage resolution is a pure module, `web/src/rules.js`, with unit tests (`node web/tools/test_rules.js`).
- **Balance testing:** Large bot simulations, with a baseline bot plus firepower, control and luck build bots. About 4,400 runs for v28. Baseline bot clear rates: Easy ~93%, Normal ~50%, Hard ~22%. Scripts are in `web/tools/`.

## 🚀 How to run
```bash
git clone https://github.com/maciejay0/Buckshot-Roulette-Godot.git
# open web/index.html in a browser
```
To rebuild after editing the source:
```bash
cd web && ./build.sh
```
See [web/README.md](web/README.md) for details (in Chinese).

## 📁 Repository layout
| Path | Contents |
| :--- | :--- |
| `web/` | **Current web edition v28**: playable `index.html`, `src/` source code, build script |
| `恶魔轮盘/buckshot-roguelike/` | Godot prototype |
| `恶魔轮盘日志/` | Earlier web versions, design notes, icons and sound files |

## 💡 Design notes

### From "luck" to "risk management"
In the original, a bad streak of luck is almost impossible to recover from. Reborn turns each risk into a choice you can reason about:
- The **damage preview** puts the cost in plain sight.
- The **courage gauge** and the **devil's deal** reward shooting yourself.
- The **Gravedigger** punishes players who only fire blanks.
- **Overtime** keeps duels from dragging on forever.

### Information warfare
- Magnifier, phone, Prophet, reveals: whoever knows more shells plays with more confidence.
- The **Tactician** may invert a shell right after you checked it.
- The **Dealer** copies your own relics and uses them against you.
- **Fog** and **Blind Shot** take your counting tools away.

### The joy of building
- Five schools, set bonuses, hybrid relics, talents and fates combine differently every run.
- Chips and encounters make holding on to items a strategy of its own.

---

*Based on the game "Buckshot Roulette" by Mike Klubnika. This is a non-commercial fan remake.*

License: [MIT](LICENSE)
