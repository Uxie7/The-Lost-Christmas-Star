# The Lost Christmas Star

A cozy, magical isometric pixel-art winter RPG set in the kingdom of **Everfrost**. Play as a young wanderer arriving in **Frostfall Village** on the night of the Winter Festival, uncover why the **Everlight** vanished, and restore its five ancient Christmas wishes across five interconnected regions—with zero combat, gentle exploration, environmental puzzles, and heartwarming village life.

---

## Story & Premise

Far beyond the ordinary world lies **Everfrost**, a secluded winter kingdom sustained by **The Everlight**, an ancient magical star forged from five wishes:

1. **Wonder** — discovering something new (*Whispering Woods*)
2. **Memories** — the people and moments we carry (*Glimmerglass Lake*)
3. **Hope** — believing things can get better (*Snowpeak Mountain*)
4. **Kindness** — helping others without expecting anything back (*The Old Workshop*)
5. **Togetherness** — finding warmth in the company of others (*Frostfall Village*)

When traditions began to fade, the Everlight weakened and scattered across the kingdom during a mysterious snowstorm. Only by helping the inhabitants of Everfrost and rekindling their forgotten traditions can you reassemble the star and restore warmth to Frostfall Square.

---

## Regions

| Region | Fragment | Key Highlights |
| --- | --- | --- |
| **Frostfall Village** | Togetherness | Starting hub featuring Mara's Bakery, Keeper's Hall, Frostfall Inn, market stalls, Wishing Well, cobblestone plaza, and the Everlight Tree |
| **Whispering Woods** | Wonder | Enchanted forest with Sylvan the Forest Spirit, Alder the Reindeer, singing mushroom ring puzzle, and hidden cottage |
| **Glimmerglass Lake** | Memories | Frozen skating ice, ice-fishing pier minigame, Pippin the Penguin, and Ice Mirror alignment puzzle |
| **Snowpeak Mountain** | Hope | High-altitude observatory, Professor Barnaby, Star Dial constellation puzzle, and aurora views |
| **The Old Workshop** | Kindness | Clockwork sanctuary unlocked via Niv's quest or recovering 2 fragments, featuring Pip and the Everlight Gear Hearth puzzle |

---

## Key Features

- **Isometric Pixel-Art World:** Rendered in Phaser with seamless `64×32` isometric tiles, multi-frame directional player walk animations, cozy twilight lighting, dynamic time-of-day (`dawn`, `day`, `dusk`, `night`), and weather (`snow`, `flurry`, `clear`, `aurora`).
- **Branching Dialogue & Relationships:** Meet villagers and woodland creatures, build friendship hearts by giving thoughtful gifts, and progress main and side quests.
- **Inventory, Bakery Shop & Crafting:** Gather ingredients, fish at Glimmerglass Lake, earn Starcoins, buy treats from Mara's Bakery, and craft festive items at the Crafting Bench.
- **Winter Wardrobe:** Customize hats, coats, scarves, and boots with live sprite palette updates on the map.
- **Journal & Fast Travel:** Track quests, lore entries, fish catches, keepsakes, NPC relationships, and fast-travel between discovered regions via the World Map.
- **Persistent Saves:** Multiple `localStorage` save slots alongside audio/display preferences.
- **Procedural Cozy Audio:** Web Audio / Howler-powered winter chime and ambient soundscape with volume and mute controls.

---

## Controls

| Action | Input |
| --- | --- |
| **Move** | `W A S D` or `Arrow Keys`, click/tap on the ground, or optional on-screen touch D-pad |
| **Interact / Talk** | `E`, `Space`, or click/tap directly on an NPC, building, chest, or puzzle |
| **HUD Shortcuts** | Top-right icons open **World Map**, **Inventory / Shop / Craft**, **Wardrobe**, **Journal**, and **Save / Settings** |

---

## Tech Stack

- **Game Engine:** Phaser (`^4.2.1`)
- **Frontend UI:** React 19, TypeScript, Vite (`^8.3.0`), Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons & Motion:** `lucide-react`, `motion`
- **Audio:** `howler`

---

## Project Structure

```text
├── public/assets/sprites/   # Pixel-art tiles, buildings, NPCs, props, player frames & FX
├── src/
│   ├── audio/
│   │   └── SoundManager.ts  # Winter music loop and interaction SFX
│   ├── components/          # HUD, DialogueBox, Inventory, Wardrobe, Journal, Map & Puzzles
│   ├── data/
│   │   ├── dialogues.ts     # Branching NPC conversations & quest triggers
│   │   ├── items.ts         # Items, crafting recipes & wardrobe sets
│   │   ├── quests.ts        # Main/side quests & journal lore entries
│   │   └── regions.ts       # Tilemaps, props, NPCs & region portal layouts
│   ├── game/
│   │   ├── GameEngine.ts    # Phaser game bootstrap & resize/render configuration
│   │   ├── assets/
│   │   │   └── PixelArtGenerator.ts  # Wardrobe palette swapping & fallback/effect textures
│   │   └── scenes/
│   │       └── WorldScene.ts         # Isometric rendering, movement, ice physics, weather & interactions
│   ├── state/
│   │   └── useGameStore.ts  # Save slots, inventory, quests, relationships & world state
│   ├── types/
│   │   └── game.ts          # Core TypeScript interfaces and types
│   └── App.tsx              # Root coordinator bridging React UI modals and Phaser WorldScene
├── index.html
├── metadata.json
└── package.json
```

---

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server** (runs on port `3000`)
   ```bash
   npm run dev
   ```

3. **Typecheck & build for production**
   ```bash
   npm run lint
   npm run build
   ```
