# THE CARKOS CODEX — Handoff

This file is the live status board and the exchange layer between Google AI Studio sessions and the engineering team. Architecture detail lives in [PROJECT_MANUAL.md](./PROJECT_MANUAL.md). Edit rules live in [AGENTS.md](./AGENTS.md). Shipped lore lives in [src/lore.js](./src/lore.js).

When work lands, update the **Session Log** and **Current State** here, and update the date and change log in [PROJECT_MANUAL.md](./PROJECT_MANUAL.md).

## Project Snapshot

THE CARKOS CODEX is a no-build ES-module JavaScript dark-fantasy browser game. It rasterizes low-resolution WebGL and 2D into dithered ASCII with a CRT terminal-grimoire aesthetic. `index.html` loads `src/main.js` as a module. There is no package manifest and no build step.

- Repository: [https://github.com/horogorn/carkos-codex](https://github.com/horogorn/carkos-codex)
- Architecture and changelog: [PROJECT_MANUAL.md](./PROJECT_MANUAL.md)
- Repository rules: [AGENTS.md](./AGENTS.md)
- Static lore and catalogs: [src/lore.js](./src/lore.js)

Visible build label on `main`: v9.2 Modular Build. Local-storage save key: `carkos_codex_save_v9`.

## Architecture & File Map

Verified against `main` at `11c384e` (merge of pull request `#4`).

### Root

| Path | Responsibility |
| --- | --- |
| [index.html](./index.html) | DOM: toolbar, `#main-canvas`, CRT overlay, title, flesh-forge, game HUD, Codex archive. Loads `./style.css` and `./src/main.js` (`type="module"`). Inline empty icon so a static server does not request `favicon.ico`. |
| [style.css](./style.css) | Terminal-grimoire layout. Self-hosted Cousine via `@font-face`. |
| [fonts/](./fonts/) | `Cousine-Regular.woff2`, `Cousine-Bold.woff2`, `Cousine-Italic.woff2`, and `OFL.txt`. |
| [PROJECT_MANUAL.md](./PROJECT_MANUAL.md) | Architecture, frozen contracts, verification checklist, change log. |
| [AGENTS.md](./AGENTS.md) | Rules for every edit. |
| [README.md](./README.md) | Short overview and quick start. |
| [HANDOFF.md](./HANDOFF.md) | This file. |
| `.gitattributes` | LF normalization. `*.woff2` and `*.ttf` are binary. |

`scripts/` is not on `main`. Pull request `#5` adds `scripts/check-miracle-gods.mjs`. Pull request `#6` adds `scripts/check-save-load.mjs`.

### `src/`

| Module | Responsibility on `main` | Exports |
| --- | --- | --- |
| [src/main.js](./src/main.js) | Application entry. Canvas setup, `renderPixelsToAscii`, animation loop, screen routing, DOM, audio, PNG export, 8s WebM record, `?shot=` stills. Registers dungeon and combat callbacks. No exports. | — |
| [src/lore.js](./src/lore.js) | Static catalogs. Zero imports. | `TIME_PHASES`, `CLASSES`, `OMENS`, `PANTHEON`, `ITEM_CATALOG`, `GALLERY_LORE`, `MAP_LOCATIONS`, `QUESTS`, `ENEMY_TEMPLATES` |
| [src/state.js](./src/state.js) | Mutable runtime state, inventory, progression, `localStorage`. Imports only `lore.js`. | `dungeonFloorKey`, `mulberry32`, `generateFaceParams`, `fallingDice`, `floatingTexts`, `spawnFloatText`, `state`, `addItem`, `removeItem`, `getItemQty`, `advanceTime`, `getComputedStats`, `syncPeddlerPosition`, `mapLocationPosition`, `grantXP`, `saveGame`, `hasSavedGame`, `loadGame`, `clearSave` |
| [src/typography.js](./src/typography.js) | Cousine canvas stack and shade-ramp presets. No imports. | `FONT_STACK`, `canvasFont`, `RAMP_LEGACY`, `RAMP_DENSITY`, `RAMP_PUNCT`, `RAMP_BLOCKS`, `RAMP_PRESETS`, `DEFAULT_RAMP_ID`, `HOTSPOT_LUM` (`0.97`), `RAMP_SEPARATION` |
| [src/shaders.js](./src/shaders.js) | WebGL raymarcher. Environments only. Imports `lore.js` and `state.js`. | `resizeWebGL`, `renderWebGLFrame`, `getLastWebGLPixels`, `isWebGLReady` |
| [src/compositor25d.js](./src/compositor25d.js) | Blits the environment framebuffer and stamps woodcut plates. Imports `state.js`, `art2d.js`, `typography.js`, and `assets/{vessels,npcs,monsters}.js`. Does not import `shaders.js`. | `cameraPose`, `fenPlateFractions`, `referenceEntityZ`, `blitWebGLTo2D`, `heroTorchWorld`, `setHitFlashHold`, `composite25DEntities` |
| [src/art2d.js](./src/art2d.js) | Public 2D woodcuts: cover, world map, portrait, vessel, and the detailed-plate dispatcher. | `drawDetailedArtwork`, `drawWorldMap`, `drawExpressivePortrait`, `drawCoverArt`, `vesselPalette`, `drawFullBodyVessel` |
| [src/dungeon.js](./src/dungeon.js) | Floor cache, room graph, minimap, room actions. Imports `state.js` and `typography.js`. Callbacks come from `configureDungeon`. | `configureDungeon`, `dungeonFloorSeed`, `clearDungeonFloorCache`, `getDungeonFloor`, `buildDungeonFloor`, `generateDungeon`, `moveToDungeonRoom`, `getDungeonRenderParams`, `revealSecretInCurrentRoom`, `renderDungeonRoom`, `drawDungeonMinimapHUD`, `getDungeonHotspots`, `handleDungeonAction` |
| [src/combat.js](./src/combat.js) | Turn-based encounters and the physical d20. Imports `lore.js`, `state.js`, and `typography.js`. Callbacks come from `configureCombat`. | `configureCombat`, `launchPhysicalDice`, `updateAndDrawPhysicalDice`, `hideEncounterHUD`, `updateEncounterHUD`, `startEncounter`, `renderEncounterChoices`, `handleCombatAction` |

### `src/assets/`

Asset modules have no imports. Callers pass lore-derived and state-derived values in.

| Module | Responsibility | Export |
| --- | --- | --- |
| [src/assets/npcs.js](./src/assets/npcs.js) | Sentinel, priest, frogknight, nighthag, fenwarden, peddler, hermit. | `drawNpcPlate(ctx, artId, t, godRgb)` |
| [src/assets/monsters.js](./src/assets/monsters.js) | Exile, mirevisage, marionette. | `drawMonsterPlate(ctx, artId, t, godRgb)` |
| [src/assets/items.js](./src/assets/items.js) | Censer, shard, moss, reedbone, ration, torch. | `drawItemPlate(ctx, artId, t, godRgb)` |
| [src/assets/vessels.js](./src/assets/vessels.js) | Class bodies: penitent, fendiver, flagellant, scavenger, cantor, and rootwalker (the final `else`). | `drawVesselClassBody(ctx, clsKey, palette, t, wpnTier)` |

`drawDetailedArtwork` tries NPC, then monster, then item. `drawFullBodyVessel` keeps the Pantheon backdrop and portrait inset and delegates the class body to `drawVesselClassBody`. `vesselPalette(godKey)` is the shared cloth / parchment / god-glow palette.

### Dependency direction

```text
index.html
  -> src/main.js
       -> src/lore.js
       -> src/state.js -> src/lore.js
       -> src/typography.js
       -> src/shaders.js -> src/lore.js, src/state.js
       -> src/compositor25d.js -> src/state.js, src/art2d.js, src/typography.js, src/assets/{vessels,npcs,monsters}.js
       -> src/art2d.js -> src/lore.js, src/state.js, src/typography.js, src/assets/*.js
       -> src/dungeon.js -> src/state.js, src/typography.js
       -> src/combat.js -> src/lore.js, src/state.js, src/typography.js

src/typography.js -> no imports
src/assets/*.js   -> no imports
```

`dungeon.js` and `combat.js` do not import `main.js`. `main.js` registers hooks once through `configureDungeon` and `configureCombat`.

### Rendering pipeline

`renderPixelsToAscii` in [src/main.js](./src/main.js) turns a low-resolution pixel buffer into Cousine glyphs on `#main-canvas` (`CELL_W` 6, `CELL_H` 8; landscape `132×80`, 9:16 `76×102`).

Per cell it computes luminance. With Sobel edges on, a gradient magnitude above `0.44` draws `|`, `-`, `/`, or `\`. Other cells dither with the 4×4 Bayer matrix (`BAYER4`) into the active ramp from [src/typography.js](./src/typography.js). On `density`, `punct`, and `blocks`, a non-edge cell draws `█` when source luminance is at least `HOTSPOT_LUM` (`0.97`). Default ramp id is `density` (`" .:;*+=#%@"`). `?ramp=` and the `[` / `]` keys cycle `legacy`, `density`, `punct`, and `blocks`.

3D screens go through `renderWebGL3D`:

1. [src/shaders.js](./src/shaders.js) raymarches an environment into a framebuffer. `u_env` codes: `0` Miregate town, `1` dungeon room, `2` dungeon well, `3` Quicksilver Fen, `4` surface camp, `5` dungeon camp, `6` cinematic combat. Alpha is front transmittance up to `u_entZ`. Vessels, NPCs, and monsters are not in the distance field.
2. `blitWebGLTo2D` copies that frame into the low-resolution 2D buffer.
3. `composite25DEntities` in [src/compositor25d.js](./src/compositor25d.js) stamps woodcut plates (camp vessel, encounter hero and monster, Fen-Warden, Mire-Leviathan, dungeon Frog-Knight or the tier monster) with parallax, contact shadow, keyline, rim, fog, hit flash, and the hero torch.
4. `renderPixelsToAscii` rasterizes that buffer with `flipY` false.

2D screens (title cover, forge vessel, world map, gallery plates) draw straight into the low-resolution buffer and rasterize. `?shot=` freezes `state.time` and `state.combatPulse` and does not write the save. Names in `applyShotQuery`: `camp`, `fen`, `town`, `enc0` (exile), `enc1` (leviathan), `enc2` (pit-beast), `enc0hit`, `dung`, `dungboss`, `dungfrog`. `t` defaults to `0.4`.

### Save key

`SAVE_KEY` in [src/state.js](./src/state.js) is `carkos_codex_save_v9`. `saveGame` writes an explicit field list, including `shield` and `dungeonFloors`. `peddlerPos` is recomputed and is not saved. On `main`, `clearSave` is exported and has no callers. `getLastWebGLPixels` and `isWebGLReady` are exported from [src/shaders.js](./src/shaders.js) and have no callers.

## Hard Constraints & Conventions

- Explicit relative ES module imports with `.js`. No build step. No circular imports. Asset modules do not import.
- Preserve public APIs and frozen file contracts unless the owner explicitly approves the change. Protected files (`index.html`, `style.css`, `src/main.js`, `src/shaders.js`, `src/combat.js`, `src/dungeon.js`, `src/lore.js`, `src/state.js`) can change only with a full caller review and a manual update. [src/shaders.js](./src/shaders.js) and [src/main.js](./src/main.js) stay protected for the miasma follow-up until the owner opens that work.
- The dithered glyph-pixel look stays. Pixel-changing edits need the owner's approval for that pull request. The default is to preserve coordinates, colors, and formulas. An approved art pass keeps the dithered glyph-pixel raster unless the owner asks for literal ASCII.
- Human-authorship firewall: the owner writes all shipped lore, captions, and art direction. Never invent shipped prose. If a string is required and the copy is missing, use clearly flagged `[PLACEHOLDER]` text.
- Never merge to `main`, force-push, or delete branches or files without the owner's explicit approval.
- When work lands, update [PROJECT_MANUAL.md](./PROJECT_MANUAL.md) (date and change log) and this file (Session Log and Current State).

## How to Run & Verify

Syntax check (bash expands the globs):

```bash
node --check src/*.js src/assets/*.js
```

Local HTTP server. Any static server works. ES modules require HTTP, not `file://`.

```bash
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

Browser verification:

- Zero console errors.
- Zero uncaught page errors.
- No `NaN` or `undefined` in HUD or body text.
- Play the path the change touches (forge, world map, one town / camp / fen route, one dungeon room, one encounter, gallery or export when relevant).
- Still-frame capture hook: `?shot=<name>&t=0.4` (names listed under Rendering pipeline). It does not write the save.

## Current State (2026-12-17)

`main` is at pull request `#4` (`11c384e`).

### Merged

- `#1` — Approved art pass (Cousine, measured ramp, tighter plates).
- `#2` — Persist shield and visited dungeon floors without mutating lore.
- `#3` — Composite 2.5D woodcut plates over environment-only scenes.
- `#4` — Fix 2.5D plate scale, pillar occlusion, and hero torch. Merge commit `11c384e`.

### Open, awaiting owner review

Each branch is based on current `main` (`11c384e`) and is not behind it. None is merged. This handoff is `#9` (`docs/handoff`), also unmerged.

- `#5` ([`cursor/combat-miracle-text-ed15`](https://github.com/horogorn/carkos-codex/pull/5)) — Patron miracle success lines keyed on `PANTHEON[].effect`. Flagged placeholders for owner copy: `"Shield +5 and 3 DMG."` (Arbor-Kahn / Earthen Palisade) and `"Counter."` (Veneratus / Aegis of the Crown; counter mechanic unbuilt). Adds `scripts/check-miracle-gods.mjs`. Touches `src/combat.js`, `PROJECT_MANUAL.md`.
- `#6` ([`cursor/bug-audit-ed15`](https://github.com/horogorn/carkos-codex/pull/6)) — Blocks `openWorldMap` mid-roll, hardens `loadGame` against corrupt and partial saves, fixes the `grantXP` loop when `nextXp === 0`. Adds `scripts/check-save-load.mjs`. Lists "Found, not fixed" items that need owner decisions or copy. Touches `src/main.js`, `src/state.js`, `src/dungeon.js`, `src/combat.js`, `PROJECT_MANUAL.md`.
- `#7` ([`cursor/ascii-cpu-ed15`](https://github.com/horogorn/carkos-codex/pull/7)) — Caches unchanged ASCII plates and reuses luminance and color buffers in `renderPixelsToAscii`. Identical frame hashes. Adds `?bench=1`. Touches `src/main.js`, `PROJECT_MANUAL.md`.
- `#8` ([`cursor/dead-code-cleanup-ed15`](https://github.com/horogorn/carkos-codex/pull/8)) — Removes unused `clearSave`, unexports internal helpers, folds duplicate `fillBlack` / `patronChannels` helpers. Identical hashes. Leaves unused `getLastWebGLPixels` / `isWebGLReady` in `src/shaders.js` out of scope. Touches `src/state.js`, `src/art2d.js`, `src/typography.js`, `PROJECT_MANUAL.md`.

`#5` and `#6` both edit `src/combat.js`. `#6` and `#7` both edit `src/main.js`. `#6` and `#8` both edit `src/state.js`. All four edit the `PROJECT_MANUAL.md` change log.

## What Still Needs To Be Done

### P0 — Owner review and decisions on open pull requests `#5`–`#8`

- Review and merge `#5`–`#8`. All four edit `PROJECT_MANUAL.md`, so changelog order follows merge order.
- Provide replacement copy for the Arbor-Kahn and Veneratus miracle lines in `#5`. Decide whether a successful Veneratus roll stays a no-effect success until counter is built.
- Decide on the `#6` found-not-fixed items:
  - (a) World Map clearing a fen encounter after the dice land (`src/main.js`).
  - (b) Make Camp and Codex Archive staying clickable mid-roll.
  - (c) Copy for 9 silent insufficient-cost no-ops (shop, smith, shrine, camp, well).
  - (d) Confirm the HP floor at 1 and the absence of a defeat screen are intentional.

### P1 — 3D miasma effects

Waiting on the owner's answers to the open design and performance questions. Do not start this until those answers land.

- Floor-bound miasma fog.
- Glyph hysteresis on the live 3D path (dead-band about `0.04`).
- Ember sparks reaching `*`.

Follow-up, still behind those answers: Crowned-Skull totem, Fen-Warden figure, optional CPU fluid. [src/shaders.js](./src/shaders.js) and [src/main.js](./src/main.js) are protected. Measure performance on a real GPU.

### P2 — Small cleanups and parked visual items

- Remove or wire the unused `getLastWebGLPixels` and `isWebGLReady` exports in [src/shaders.js](./src/shaders.js). Deferred from `#8` because that file was out of scope.
- Seated camp vessel plate. Parked: the owner chose to keep the vessel drawn standing for now. Camp copy still says the figure sits.

### On hold

Do not start these until the owner unpauses them.

- Social export capture mode: HUD-free ASCII canvas capture, 9:16 `1080×1920` crisp glyph scaling, 8-second seamless loop MP4/WebM, dark-background PNGs, URL seed/share param, scene presets.
- Weapon art and weapon mechanics.
- Unresolved design and lore tracks: Veneratus counter mechanic spec, permadeath and direction calls, Pilgrim Seeds choices. The owner writes any shipped copy.

## Repo Exchange Protocol

The repository is the single source of truth. A chat transcript is not a substitute for an updated `HANDOFF.md` and `PROJECT_MANUAL.md`.

### Starting a Google AI Studio session

Attach or paste:

1. This file, [HANDOFF.md](./HANDOFF.md).
2. [AGENTS.md](./AGENTS.md).
3. [PROJECT_MANUAL.md](./PROJECT_MANUAL.md), or the sections that match the task.
4. Only the `src/` files the task needs.

Before editing a file, check which open pull requests (`#5`–`#8`) already touch it, using the list in **Current State**, so the session does not repeat that work.

### Handing work back from Google AI Studio

Return one task per handoff:

- A clean unified diff, or full replacement file(s), scoped to that task.
- Every placeholder string that still needs owner copy, each marked `[PLACEHOLDER]`.
- What verification is needed (syntax check, played path, `?shot=` names).
- A short **Session Log** entry with: Date, Author/Tool, Branch/PR or Patch, Summary, Verification, Next Step.

Do not invent shipped lore, captions, or art direction. Do not merge to `main`.

### Picking the work up on the repository side

1. Apply the patch on a fresh feature branch off current `main`.
2. Run `node --check` on the touched JavaScript, then a local HTTP browser check: zero console errors, zero uncaught page errors, no `NaN` or `undefined` in HUD or body text, plus a hash or visual check when pixels can change.
3. Append the Session Log entry in this file and a change-log entry in [PROJECT_MANUAL.md](./PROJECT_MANUAL.md). Update **Current State** if merged or open pull requests changed.
4. Open a pull request for the owner to review. Leave it unmerged until the owner says to merge.

## Session Log

| Date | Author/Tool | Branch/PR or Patch | Summary | Verification | Next Step |
| --- | --- | --- | --- | --- | --- |
| 2026-12-17 | Docs handoff | `docs/handoff` (`#9`) | Created `HANDOFF.md` and `README.md`. Pointed `AGENTS.md` at this file and added the human-authorship firewall and the rule against merging to `main`, force-pushing, or deleting branches without the owner's approval. Dated the `PROJECT_MANUAL.md` change log. | `node --check` on every `src/*.js` and `src/assets/*.js`. Diff limited to `HANDOFF.md`, `AGENTS.md`, `README.md`, and `PROJECT_MANUAL.md`. Relative links resolve. Privacy scan of the diff. | Owner review of `#9`. Open pull requests `#5`–`#8` still await owner decisions. |
