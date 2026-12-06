# KERALAM.EXE — Project Architecture

## 1. Tech Stack & Configuration
- **Build & Tooling:** Vite (`^6.3.5`), TypeScript (`^5.8.3` with `strict`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`), React (`^19.1.0`).
- **3D Rendering:** Three.js (`^0.187.0`), `@react-three/fiber` (`^9.8.2`), `@react-three/drei` (`^10.7.9`).
- **Assets:** 100% procedural 3D meshes and `CanvasTexture` signage (no local binary/model asset dependencies).

## 2. Directory Structure & Responsibilities
- `src/types/game.ts` — Shared TypeScript interfaces for central state, missions, dialogue nodes, colliders, and interactables.
- `src/state/gameStore.tsx` — Single central React Context + `useReducer` store (`GameStoreProvider`, `useGameStore`). Owns `money`, `reputation`, `inventory`, `missionStage`, `activeDialogueNodeId`, `isPaused`, `isPointerLocked`, `timeOfDay`, `mouseSensitivity`, `nearbyInteractable`, `notifications`, and `playerResetTick`.
- `src/data/` — Data-driven world & narrative definitions:
  - `worldData.ts` — Village dimensions, landmark coordinates, coconut tree placements, street lamps, and static `BOX_COLLIDERS` / `CYLINDER_COLLIDERS`.
  - `missions.ts` — `FIRST_MISSION` (`Chaya Kada Express`) rewards and per-stage objective strings.
  - `dialogue.ts` — Branching `DIALOGUE_NODES` and `DIALOGUE_ENTRY_POINTS` for Kunjuettan and Saraswathi Teacher.
- `src/systems/` — Pure, reusable gameplay systems:
  - `collision.ts` — `resolvePlayerMovement` (2-pass circle-vs-AABB/cylinder wall sliding + bounds clamping) and `resolveCameraObstruction` (3D ray-vs-AABB spring-arm clipping prevention).
  - `lighting.ts` — `LIGHTING_PRESETS` for `'day'` and `'evening'` (sky, fog, sun, hemisphere/ambient, and street lamp intensities).
- `src/components/canvas/` — R3F 3D scene graph:
  - `GameScene.tsx` — Root `<Canvas>` (`shadows`, `dpr={[1, 2]}`, `fov: 55`).
  - `LightingRig.tsx` — Dynamic `<Sky>`, fog, directional sun shadows, and evening street `<pointLight>`s.
  - `VillageWorld.tsx` — Laterite roads, junction milestone, `TeaShop` (Chaya Kada), `BusStop` (KSRTC), 3 `KeralaHouse`s (`MENON HOUSE`, `KUTTAN THARAVADU`, `PANCHAYAT HALL`), and swaying `CoconutTree`s.
  - `SignBoard.tsx` — Reusable procedural `CanvasTexture` sign generator.
  - `PlayerController.tsx` — Third-person animated character, camera-relative `WASD` + `Shift` sprint + `Space` jump, pointer-lock + drag-fallback mouse orbit camera, and `[E]` proximity target selection.
  - `NpcCharacter.tsx` — Procedural Kunjuettan NPC with idle breathing and quest status indicator.
  - `InteractableMarkers.tsx` — Tea counter parcel mesh and Menon House doorstep delivery beacon.
- `src/components/ui/` — Screen-space overlays:
  - `HudOverlay.tsx` — Mission objective, bag inventory, Cash/Respect, Day/Evening toggle, Pause button, notifications, and `[E]` prompt.
  - `DialogueModal.tsx` — Keyboard (`1`–`9`, `Enter`, `Esc`) and click-driven dialogue modal.
  - `PauseMenu.tsx` — Resume, lighting switch, mouse sensitivity slider, Return to Junction, and Restart Mission.

## 3. Data & Control Flow
1. `PlayerController` reads keyboard/mouse inputs inside `useFrame`, resolves XZ movement via `resolvePlayerMovement`, resolves camera arm via `resolveCameraObstruction`, and updates `nearbyInteractable` in `gameStore`.
2. Pressing `E` invokes `interactWith(nearbyInteractable)` in `gameStore`, which opens `DialogueModal` or picks up the parcel and updates central `missionStage`, `inventory`, `money`, and `reputation`.
3. UI overlays (`HudOverlay`, `DialogueModal`, `PauseMenu`) and 3D scene components (`LightingRig`, `NpcCharacter`, `InteractableMarkers`) subscribe reactively to `useGameStore()`.

## 4. Reusable Systems for Future Stages
- `GameStoreProvider` / `useGameStore` — Extensible central reducer for additional missions, items, NPCs, and reputation/economy rules.
- `resolvePlayerMovement` & `resolveCameraObstruction` — Ready for any new `BoxCollider` / `CylinderCollider` buildings, props, or NPCs added to `worldData.ts`.
- `DIALOGUE_NODES` & `DialogueModal` — Supports multi-node branching dialogue with typed `DialogueAction` hooks.
- `LIGHTING_PRESETS` & `LightingRig` — Supports additional time-of-day/weather presets.
- `SignBoard`, `KeralaHouse`, and `CoconutTree` — Parameterized procedural builders for expanding village neighborhoods.
