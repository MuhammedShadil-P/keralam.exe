# KERALAM.EXE — The Last Local (`കേരളം.exe`)

An original 3D Kerala village slice-of-life adventure set in **Kavala Junction**, built with **React**, **TypeScript**, **Three.js / React Three Fiber**, **procedural Web Audio synthesis**, and an optional **2–4 player authoritative WebSocket server**.

> For architecture details, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Features

- **3D Kavala Town World**: Chandran's Chaya Kada (tea shop), KSRTC bus stop, Vayanashala reading room, Chanthapadi Market, Panchayat football ground, canal bridges, residential streets, and Utsava festival ground.
- **10 Original NPCs & Bilingual Dialogue**: Daily schedules (walking routes, evening gatherings, monsoon shelter-seeking, night spots), Malayalam dialogues with English subtitles, reputation-sensitive replies, and multi-choice dialogue.
- **Chaya-Kada Rumor & Eavesdropping Engine**: Live morning rumor blackboard reacting only to real player events, bench tea-sipping + eavesdropping (`[H]` hold) for clues, and the Panchayat Loudspeaker *Damage Control* quest.
- **Unified Social Reputation & Kavala Titles**: Tracks `Respect`, `Fame`, and `Gossip` (`0–100`), unlocking wearable overhead titles (*Parcel King*, *Chaya Champion*, *Kavala Detective*, *Parambu Messi*, *Current Kambi*, *Panchayat Problem Solver*).
- **Dynamic Kerala Events & Weather**: Clear, Light Rain, and Monsoon modes with wet road puddle reflections, slippery *madakki-kuthal* laterite moss zones, scheduled/debug KSRTC bus splash events, and evening power-cut outages (NPC phone flashlights & tea-shop emergency lamp).
- **10-Quest Framework & Economy (`Pattupetti` & `Kadam`)**: Main story, daily errands, gossip investigation, festival tasks, and hidden collectibles, plus shops (`chaya_kada`, `market_stall`), `Kadam` tea credit & repayment, and wearable cosmetics.
- **Retro Kavala 3310 Keypad Phone (`[P]`)**: Working Map, Messages, Contacts, Gossip updates, Wallet & Kadam credit, Reputation & Titles, Events monitor, and Bag/Inventory.
- **Playable Mini-Games**: Vayanashala Carrom (solo AI + multiplayer 2-seat server sync), Festival Mic Check, and Crow & Snack Defense.
- **Procedural Audio & Ambience**: Web Audio API footsteps, rain bed, monsoon thunder, tea-shop kettle & glass clinks, KSRTC twin-tone bus horn, carrom clacks, and UI feedback.
- **Local Save & Settings (`localStorage`)**: Versioned (`v2` with `v1` migration) safe checkpoints, manual save, Continue, New Game confirmation, corruption recovery, plus Graphics Quality, Sound/Music volumes, Camera Sensitivity, Rain toggle, Invert Y, and Shift Sprint toggle.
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

### Run With 2–4 Player Multiplayer

Start the authoritative WebSocket server (default port `8787`) in one terminal:

```bash
npm run server
```

Start the frontend client in a second terminal:

```bash
npm run dev
```

Optionally override the server WebSocket endpoint on the client using `VITE_MULTIPLAYER_URL` (e.g. `ws://192.168.1.12:8787`), or edit it directly inside the in-game **Multiplayer Lobby (`[M]`)**.

### Typecheck & Production Build

```bash
npm run typecheck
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

- **Browser Local Saves Only**: Progress and settings are stored strictly in browser `localStorage` (`keralam_exe_save`, `keralam_exe_settings`); clearing site data erases saves, and no cloud save backend is implemented.
- **Football & Bus Scope**: The Panchayat football ground features an interactive `[E]` penalty shootout activity rather than a full multi-player team match, and the KSRTC bus operates as a scheduled junction road/splash event rather than multi-destination fast travel.
- **No Photo Mode or Room Decoration**: Photo mode, photo album, and home room decoration are not implemented (wearable character cosmetics are supported via shops).
- **No Proximity Voice Chat**: Multiplayer includes synced movement, animations, cosmetics, emotes (`1–4`), Co-op Crate delivery, and Shared Carrom, without voice chat.
- **Multiplayer Client Persistence**: Coop Crate and Shared Carrom room state live in server memory while players are connected and reset when all players leave the room; player wallets/reputation earned via validated server rewards persist locally per client.
- **Desktop Viewport Target**: Keyboard + mouse controls target desktop viewports (`>= 1280x720`); touch virtual joysticks are not implemented.
- **Bundled `three` Chunk Size**: Production splitting isolates `three-core`, `r3f`, and `react-vendor`, while `three` itself remains ~753 kB minified (~193 kB gzipped) due to Three.js core WebGL modules.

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
