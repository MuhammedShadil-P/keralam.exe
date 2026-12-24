# KERALAM.EXE — The Last Local (`കേരളം.exe`)

An original 3D Kerala village slice-of-life adventure set in **Vellimala** (centered on **Kavala Junction**), built with **React**, **TypeScript**, **Three.js / React Three Fiber**, **procedural Web Audio synthesis**, and an optional **2–4 player authoritative WebSocket server**.

> For architecture details, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Features

- **3D Vellimala & Kavala Town World**: Chandran's Chaya Kada (tea shop), KSRTC bus stop, Vayanashala reading room & locked upper archive, Chanthapadi Market, Panchayat football ground, canal bridges, residential streets, and Utsava festival ground.
- **Six-Chapter Main Storyline, 5 Childhood Flashbacks & 4 Earned Endings**: Follow *The Last Local* (*Thirichuvaravu* → *Naattile Varthakal* → *Marannupoya Ormakal* → *Oru Naadu, Oru Prashnam* → *Sathyam* → *Nammude Naadu*) with skippable 2-shot chapter intros, 3-shot opening & ending cinematics, character-focused camera framing, 5 playable sepia childhood flashbacks, and 4 gameplay-earned endings (*The Village Legend*, *The Truth*, *The Homecoming*, *The Forgotten*) with distinct post-ending village states and NPC epilogues.
- **15 Original NPCs, Character Profiles & Relationships**: Daily schedules, Malayalam/English dialogue, per-NPC Trust/Friendship tiers (*Stranger* → *Acquaintance* → *Friend* → *Confidant*), shared memories, kept/broken promise reactions, and personal errands—highlighted by Uncle Kunjuettan, Shibu, Rasiya, Velayudhan, Narayanan Nair, and Raghavan.
- **Historical Archive, Rashomon Witnesses & Living Newspaper**: Recover 4 earned lore artifacts (1988 photo, ’98 monsoon letter, newspaper clipping, archive ledger), compare 6 conflicting 1998 villager accounts in the Story Journal Evidence Cross-Check, read Chandran's blackboard & *Vellimala Express* newspaper, eavesdrop on benches (`[H]`), and clear false rumors.
- **Unified Social Reputation & Kavala Titles**: Tracks `Respect`, `Fame`, and `Gossip` (`0–100`), unlocking wearable overhead titles (*Parcel King*, *Chaya Champion*, *Kavala Detective*, *Parambu Messi*, *Current Kambi*, *Panchayat Problem Solver*).
- **Dynamic Kerala Events & Weather**: Clear, Light Rain, and Monsoon modes with wet road puddle reflections, slippery *madakki-kuthal* laterite moss zones, scheduled/debug KSRTC bus splash events, and evening power-cut outages (NPC phone flashlights & tea-shop emergency lamp).
- **22-Quest Branching Framework & Economy (`Pattupetti` & `Kadam`)**: Main story, daily errands, gossip investigation, festival tasks, and choice-gated follow-up missions, plus shops (`chaya_kada`, `market_stall`), `Kadam` tea credit & repayment, and wearable cosmetics.
- **Retro Kavala 3310 Keypad Phone (`[P]`)**: Working Map, Messages, Contacts, Gossip updates, Wallet & Kadam credit, Reputation & Titles, Events monitor, Bag/Inventory, and live Camera Photo Album (`[9]`).
- **Playable Mini-Games & Town Travel**: Vayanashala Carrom (solo AI + multiplayer 2-seat server sync), Kavala Eleven 5-Kick Penalty Shootout, Festival Mic Check, Crow & Snack Defense, and ₹10 KSRTC Multi-Stop Town Shuttle.
- **Photo Mode (`[K]`) & Tharavadu Porch Decor**: Snap live WebGL postcards with retro filters into the 3310 Album, and decorate your 3D Kuttan Tharavadu veranda with brass Nilavilakku, Pookkalam rug, Mango-Leaf Toranam, Mural art, and Teak Swing.
- **Procedural Audio & Ambience**: Web Audio API footsteps, rain bed, monsoon thunder, tea-shop kettle & glass clinks, KSRTC twin-tone bus horn, carrom clacks, and UI feedback.
- **Local Save, JSON Backup, Cloud Save Sync & Settings**: Safe checkpoints, manual save, Export/Import `.json` save backup (with automatic v1/pre-Stage 5 migration), optional Node server Cloud Save (`☁ Save to Server` / `☁ Load from Server` via `/api/cloud-save` when `npm run server` is running), Continue, New Game confirmation, Guide & Completion celebration modals, plus Graphics, Audio, Camera, Rain, and Control settings.
- **Optional 2–4 Player Multiplayer**: Authoritative WebSocket server with 5-character room codes, synced movement/animations/cosmetics, emotes (`[1–4]`), Cooperative Large Wedding Crate delivery (shared carrying, velocity-based tilt, drop/recovery, anti-duplicate server rewards), and Shared Vayanashala Carrom.

---

## Installation & Running

### Prerequisites

- **Node.js** `>= 22` (tested on Node `v26.14.0`; uses `--experimental-strip-types` for running the TypeScript WebSocket server directly)
- **npm**

### Clone & Install

```bash
git clone https://github.com/MuhammedShadil-P/keralam.exe.git
cd keralam.exe
npm install
```

### Run Single-Player (Client Only)

Single-player runs 100% locally without starting the multiplayer server:

```bash
npm run dev
```

Open **http://localhost:5173/** in a desktop browser.

### Run With 2–4 Player Multiplayer & Cloud Save Server

Start the authoritative WebSocket & Cloud Save HTTP server (default port `8787`) in one terminal:

```bash
npm run server
```

Start the frontend client in a second terminal:

```bash
npm run dev
```

Optionally override the server WebSocket endpoint on the client using `VITE_MULTIPLAYER_URL` (e.g. `ws://192.168.1.12:8787`), or edit it directly inside the in-game **Multiplayer Lobby (`[M]`)**.

### Lint, Automated Tests & Production Build

```bash
npm run lint
npm test
npm run build
npm run preview
```

---

## Controls Guide

| Input | Action |
| --- | --- |
| `W A S D` / `Arrow Keys` | Move player |
| `Shift` | Sprint (*Madakki-Kuthal* mundu tuck; Hold or Toggle in Settings) |
| `Space` | Jump (or stand up when sitting at Tea Bench) |
| `Mouse Move` / `Left Drag` | Orbit camera (click canvas to lock pointer) |
| `E` | Interact (Talk to NPCs, pick up parcels/collectibles, read blackboard, sit, shop, Co-op Crate) |
| `H` (Hold at Tea Bench) | Eavesdrop on nearby Kavala conversations |
| `P` | Open / close Kavala 3310 Keypad Phone |
| `I` | Open Phone Inventory / Bag directly |
| `K` | Open / close Kavala Camera Photo Mode (snap shots to Phone Album) |
| `B` | Ride / dismount Kunjuettan's vintage brass-bell Vellimala Bicycle (once gifted) |
| `F` (While Riding Cycle) | Ring vintage brass bicycle bell |
| `Q` | Open / close Quests & Mission Tracker |
| `M` | Open / close 2–4 Player Multiplayer Lobby |
| `1` – `4` (In Multiplayer Room) | Trigger emotes (`👋 Wave`, `🙏 Namaskaram`, `☕ Chaya Cheers`, `⚽ Mass Goal`) |
| `T` | Cycle Time of Day (Morning → Evening → Night) |
| `R` | Cycle Weather (Clear → Light Rain → Monsoon) |
| `Esc` | Close active overlay or toggle Pause Menu |

---

## Screenshots

### Monsoon Evening Retro Phone & Wet Road Reflections (`1920x1080`)
![Kavala 3310 Phone and Wet Road Reflections](docs/screenshots/kavala-phone-monsoon.png)

### Pause Menu & Local Save / Settings UI
![Pause Menu and Settings](docs/screenshots/pause-settings-kavala.png)

### Shared Vayanashala Carrom (Server-Synchronized 2-Player Table)
![Shared Vayanashala Carrom](docs/screenshots/shared-carrom-multiplayer.png)

---

## Known Limitations

- **Self-Hosted Cloud Save vs Static Hosting**: Game progress always saves locally in browser `localStorage` (`keralam_exe_save`, `keralam_exe_settings`) plus **Export/Import `.json` Backup**; `☁ Save/Load Server` (`/api/cloud-save`) persists saves on the game's optional Node server (`npm run server`, stored in `server/.cloud_saves.json`) and falls back gracefully when only static client files are running.
- **No Proximity Voice Chat**: Multiplayer includes synced movement, animations, cosmetics, emotes (`1–4`), Co-op Crate delivery, and Shared Carrom, without voice chat.
- **Multiplayer Client Persistence**: Coop Crate and Shared Carrom room state live in server memory while players are connected and reset when all players leave the room; player wallets/reputation earned via validated server rewards persist locally per client.
- **Touch Controls Support**: Desktop keyboard + mouse controls remain primary, with automatic / toggleable **Virtual Joystick, Camera Swipe & Action Touch Buttons** (`Settings → Touch UI`) for smaller or touchscreens.
- **Bundled `three` Chunk Size**: Production splitting isolates `three-core` and `r3f`, while `three` itself remains ~753 kB minified (~193 kB gzipped) due to Three.js core WebGL modules.

---

## Credits & Asset Licenses

- **Codebase, World, Dialogue, Quests & UI**: Original fictional characters, locations, Malayalam / Kerala folklore touches, and React/TypeScript source (`KERALAM.EXE`).
- **3D Meshes & Textures**: 100% procedurally generated in-browser using Three.js geometry primitives and HTML5 `<canvas>` `CanvasTexture` generators (zero external `.glb`, `.png`, or third-party texture dependencies).
- **Audio & Ambience**: 100% procedurally synthesized at runtime via the browser **Web Audio API** (`AudioContext` oscillators & filtered noise buffers — zero external copyright-restricted `.mp3`/`.wav` assets).
- **Open-Source Dependencies**:
  - `react` & `react-dom` (MIT License)
  - `three` (MIT License)
  - `@react-three/fiber` & `@react-three/drei` (MIT License)
  - `ws` (MIT License)
  - `vite`, `typescript`, `@vitejs/plugin-react` (MIT / Apache-2.0 Licenses)
