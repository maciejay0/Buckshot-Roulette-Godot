# 🔫 Buckshot Reborn · 恶魔轮盘

[中文](README.md) | **English** | [日本語](README.ja.md)

> **"High Risk, High Reward."**
>
> A strategic web remake of *Buckshot Roulette*. It adds Roguelite builds, seven demons with their own mechanics (plus a hidden one), a hand-made 3D renderer and a full collection system. It ships as a single HTML file that runs in a mobile browser.

<p align="center"><img src="docs/demo.gif" width="280" alt="Buckshot Reborn gameplay"></p>

**▶ Play online:** https://maciejay0.github.io/Buckshot-Roulette-Godot/web/
(To play offline, download [`web/index.html`](web/index.html) and open it in a browser.)

Current version: **v41** (see [CHANGELOG.md](CHANGELOG.md), in Chinese). The game is available in Chinese, English and Japanese. It follows your device language, and you can switch it in Settings.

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
- **Soul chips:** Items left at the end of a duel turn into chips, with a bonus for finishing at full HP. Spend them in 10 kinds of encounters, such as the Merchant, Underground Table, Smithy, Blind Seer, Gambler's Ghost and Cursed Altar.

### 2. Seven demons + a hidden one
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
| 🏺 Collector | Copies one item from your hand every load; hates spending items | Takes 2 items from your hand |
| 🃏 Dealer (final) | Copies one of your relics every load | At 70% HP: two events every load and a rule is announced; at 35% HP the rule takes effect (live first / armor feed / no mercy / special deck) |
| 🪞 The Mirror (final, 50/50 with the Dealer) | Copies your relics (1 Easy / 2 Normal / 3 Hard·Twisted); every load its items are copied from the ones you just got | Heals 1 and copies 1 more relic |
| 👁 The Pale One (hidden) | When it fires, every live shell is random special ammo; immune to freeze and poison; never misplays | Heals 2, then its live shells deal +1 |

Stages 1–4 draw 4 of the first six demons at random. Stage 5 is the Dealer or the Mirror (50% each). Clear stage 5 while cursed and you are called back to a sixth table to face the Pale One (true ending). Every demon has a short backstory in the codex.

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
- **12 load events:** For example Golden Shell, Overheat, Blood Debt, Fog, Misfire, Blind Swap and Special Rounds. Each has its own icon.
- **Special ammo:** Burst (+2), Piercing (ignores armor), Freeze (no items next turn), Poison (−1 on each of the next 2 turns), Hex (both sides get 1 fewer item next load). The effect lands on whoever takes the shot.

### 5. Collection
- **Codex:** Items, relics, demons (with 3D portraits and kill counts), events and fates. Entries unlock once you have met them.
- **Achievements:** 43 in total. They unlock gun skins, table felts, muzzle-flash colors and item effects.
- **Rules screen:** The in-game Rules screen is generated from the game's data, so it always matches the current version.

### 6. More
- **Difficulty:** Easy, Normal and Hard, plus a Twisted mode. Hard aims to be "hard, not hopeless".
- **Gentle start:** Until you clear the campaign once, stages 1–2 only use simple events and the Tactician stays out of them.
- **Every screen:** layouts for phones (portrait and landscape), tablets and desktops; keyboard play on desktop (Q / E to shoot, number keys for items, Space and arrows for QTEs); installable to the home screen or desktop and playable offline.
- **Power saving mode:** Caps at about 30 FPS and turns off some lighting effects for low-end phones.
- Chinese / English / Japanese UI, autosave, and Continue from the main menu.

### 7. Routes, memory and long-term modes (v29)
- **Route map:** After each stage pick the next step from 3 nodes: Hard fight (no heal; winning gives +1 relic pick and +3💠), Merchant, Clinic, Elite (stronger demon; winning adds a legendary pick) or Unknown. At least one option is never a fight.
- **Demon memory:** Your most obvious habit in a duel (self-shots, peeking, the saw, healing, deals) gets countered by the next demon (70% chance).
- **Curses:** Accept curses at the Cursed Altar in exchange for upsides — for example the Blood curse (+1 damage, but max HP −2 and every HP loss costs 1 more). A shrine can wash them off.
- **Gun mods:** Pick one at the start: Long barrel, Scope, Big magazine, Hair trigger or Lucky charm. Each has a cost.
- **Daily challenge:** One fixed setup per day (by your device's date).
- **Rule challenges:** 6 campaigns with fixed rules, such as No Healing, Glass Heart and Born Cursed.
- **Stats screen:** Win rate, streaks, favorite talents, causes of death, and step-by-step replays of your last 30 duels.
- **QTE (v30):** Table events sometimes pop up on your turn (catch a shell, chase a rat, dodge a lamp…), and demons sometimes attack you on theirs (the Butcher's knife, the Dealer's cards…). Four inputs: tap a shrinking ring, mash, follow arrows, or charge and release. Success earns items or blocks the attack; failure costs you, but a QTE never takes you to 0 HP. Settings can make QTEs relaxed or automatic.

## 🛠️ Tech
- Vanilla JavaScript, HTML and CSS. No external dependencies or asset files.
- **Hand-made Canvas 2D 3D renderer:**
  - Flat shading, point lights, fog and depth sorting, with a low-res pixel look.
  - The demons, table, gun and items are all built in code.
- **Procedural Web Audio:** Gunshots, item sounds and the demons' "voices" are all synthesized live. Device text-to-speech is available as an option.
- **Build:** Source modules live in `web/src/`. `web/build.sh` joins them into the single file `web/index.html`.
- **Rules and tests:** Damage resolution is a pure module, `web/src/rules.js`, with unit tests (`node web/tools/test_rules.js`).
- **Balance testing:** Large bot simulations, with a baseline bot plus firepower, control and luck build bots, across three modes (campaign, daily, challenges; endless was removed in v38). About 2,300 runs over several tuning rounds for v29. Baseline bot campaign clear rates (random route choices): Easy ~91%, Normal ~50%, Hard ~21%. `dmg_enum.js` enumerates damage stacking with the real damage function. Scripts are in `web/tools/`.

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
| `web/` | **Current web edition v33**: playable `index.html`, `src/` source code, build script |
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
