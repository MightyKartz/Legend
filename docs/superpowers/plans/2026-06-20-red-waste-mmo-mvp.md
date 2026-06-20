# 赤土荒原 MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-playable single-player 2D nostalgic MMO prototype where the player completes the “leave town, kill monsters, loot gear, equip upgrades, return to town, enter mine” loop.

**Architecture:** Use Phaser for rendering and input, with deterministic TypeScript systems for combat, loot, inventory, progression, shops, world state, and AI behavior. Keep all game content in typed configuration files so rules can be tested without rendering.

**Tech Stack:** TypeScript, Vite, Phaser 3, Vitest, ESLint, Prettier.

---

## File Structure

- Create `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `eslint.config.js`, `index.html`.
- Create `src/main.ts` and `src/styles/global.css` for app boot and layout.
- Create `src/game/data/` for maps, monsters, equipment, drops, shops, NPCs, AI profiles, and dialogue templates.
- Create `src/game/systems/` for deterministic combat, loot, inventory, equipment, progression, shops, events, and chat rate limiting.
- Create `src/game/world/` for entity types, world state, spawning, movement, collision, map transitions, and item drops.
- Create `src/game/ai/` for AI player state machines and optional text generation providers.
- Create `src/game/scenes/GameScene.ts` for Phaser rendering and player input.
- Create `src/game/ui/` for HUD, inventory, equipment, chat, vendor, repair, and tooltip views.
- Create `tests/game/` for unit tests of deterministic systems.

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `eslint.config.js`
- Create: `index.html`
- Create: `src/main.ts`
- Create: `src/styles/global.css`

- [ ] **Step 1: Add project dependencies**

Create `package.json` with scripts:

```json
{
  "name": "legend-red-waste-mmo",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "eslint .",
    "format": "prettier --write ."
  },
  "dependencies": {
    "phaser": "^3.90.0"
  },
  "devDependencies": {
    "@eslint/js": "^9.0.0",
    "eslint": "^9.0.0",
    "prettier": "^3.0.0",
    "typescript": "^5.0.0",
    "vite": "^7.0.0",
    "vitest": "^3.0.0"
  }
}
```

- [ ] **Step 2: Install and verify scaffold**

Run: `npm install`

Expected: `package-lock.json` is created and dependencies install successfully.

Run: `npm run build`

Expected: TypeScript and Vite complete after `src/main.ts` exists.

- [ ] **Step 3: Create minimal Phaser boot**

Create `src/main.ts`:

```ts
import Phaser from 'phaser';
import './styles/global.css';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 1280,
  height: 720,
  backgroundColor: '#2a211e',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: []
};

new Phaser.Game(config);
```

- [ ] **Step 4: Commit scaffold**

Run:

```bash
git add package.json package-lock.json tsconfig.json vite.config.ts vitest.config.ts eslint.config.js index.html src/main.ts src/styles/global.css
git commit -m "feat: scaffold red waste mmo prototype"
```

Expected: commit succeeds when repository Git metadata is available.

## Task 2: Typed Content Data

**Files:**
- Create: `src/game/data/types.ts`
- Create: `src/game/data/maps.ts`
- Create: `src/game/data/monsters.ts`
- Create: `src/game/data/equipment.ts`
- Create: `src/game/data/drops.ts`
- Create: `src/game/data/shops.ts`
- Create: `src/game/data/aiProfiles.ts`
- Create: `src/game/data/dialogueTemplates.ts`
- Test: `tests/game/dataIntegrity.test.ts`

- [ ] **Step 1: Define shared content types**

Create types for `MapConfig`, `MonsterConfig`, `EquipmentTemplate`, `DropTable`, `ShopConfig`, `AiProfile`, and `DialogueTemplate`. Use string union types for map ids, equipment slots, item quality, and AI states.

- [ ] **Step 2: Add MVP content configs**

Add three maps: `red-soil-town`, `outer-wastes`, `black-iron-mine`. Add 8 monsters, 5 equipment slots, 4 qualities, basic potions, return scrolls, town vendors, and 24 AI profiles with distinct names and speech tones.

- [ ] **Step 3: Write integrity tests**

Create tests that assert each monster references an existing drop table, each equipment item has a valid slot and quality, each shop item exists, each map transition points to an existing map, and at least 20 AI profiles exist.

- [ ] **Step 4: Run data tests**

Run: `npm test -- tests/game/dataIntegrity.test.ts`

Expected: all integrity tests pass.

- [ ] **Step 5: Commit content data**

Run:

```bash
git add src/game/data tests/game/dataIntegrity.test.ts
git commit -m "feat: add mvp content configuration"
```

## Task 3: Deterministic Core Systems

**Files:**
- Create: `src/game/systems/combatSystem.ts`
- Create: `src/game/systems/lootSystem.ts`
- Create: `src/game/systems/inventorySystem.ts`
- Create: `src/game/systems/equipmentSystem.ts`
- Create: `src/game/systems/progressionSystem.ts`
- Create: `src/game/systems/shopSystem.ts`
- Create: `src/game/systems/rng.ts`
- Test: `tests/game/combatSystem.test.ts`
- Test: `tests/game/lootSystem.test.ts`
- Test: `tests/game/inventoryEquipment.test.ts`
- Test: `tests/game/progressionShop.test.ts`

- [ ] **Step 1: Implement seeded RNG**

Expose `createSeededRng(seed: number)` returning `nextFloat()` and `nextInt(min, max)`. Tests must verify the same seed produces the same sequence.

- [ ] **Step 2: Implement combat resolution**

Add `resolveAttack(attacker, defender, rng)` with hit roll, critical roll, damage floor of 1, defense reduction, and returned event fields: `hit`, `critical`, `damage`, `defenderHpAfter`.

- [ ] **Step 3: Implement loot resolution**

Add `rollLoot(monsterId, rng)` that reads drop tables and returns gold, equipment ids, consumables, and vendor trash. Tests must verify elite monsters can drop higher-quality items and LLM is not referenced.

- [ ] **Step 4: Implement inventory and equipment rules**

Add stackable consumables, fixed equipment slots, equip/unequip, stat aggregation, item comparison by slot, and sell value calculation.

- [ ] **Step 5: Implement progression and shops**

Add experience gain, level-up stat growth through level 10, buy potion, sell trash, and repair durability.

- [ ] **Step 6: Run system tests**

Run: `npm test -- tests/game`

Expected: all deterministic system tests pass without Phaser.

- [ ] **Step 7: Commit systems**

Run:

```bash
git add src/game/systems tests/game
git commit -m "feat: add deterministic gameplay systems"
```

## Task 4: World Simulation

**Files:**
- Create: `src/game/world/entities.ts`
- Create: `src/game/world/worldState.ts`
- Create: `src/game/world/spawnSystem.ts`
- Create: `src/game/world/movementSystem.ts`
- Create: `src/game/world/mapTransitions.ts`
- Create: `src/game/world/dropEntities.ts`
- Test: `tests/game/worldState.test.ts`
- Test: `tests/game/movementSystem.test.ts`

- [ ] **Step 1: Define entities**

Create unified entity shapes for player, monster, AI player, NPC, and ground drop with fields: `id`, `type`, `mapId`, `position`, `faction`, `stats`, `state`, `displayName`.

- [ ] **Step 2: Implement map-local world state**

Create functions to initialize the player in town, spawn monsters by map, spawn visible NPCs and AI players, and keep non-rendered AI available for chat events.

- [ ] **Step 3: Implement movement and collisions**

Support click target movement, blocked rectangles, safe zones, attack range checks, and map transition triggers.

- [ ] **Step 4: Implement ground drops**

Convert `rollLoot` output into timed ground drop entities that can be picked up by the player.

- [ ] **Step 5: Run world tests**

Run: `npm test -- tests/game/worldState.test.ts tests/game/movementSystem.test.ts`

Expected: player cannot cross blocked areas, map transitions resolve correctly, and drops are pickable once.

- [ ] **Step 6: Commit world simulation**

Run:

```bash
git add src/game/world tests/game/worldState.test.ts tests/game/movementSystem.test.ts
git commit -m "feat: add local world simulation"
```

## Task 5: Phaser Scene and Game Loop

**Files:**
- Create: `src/game/scenes/GameScene.ts`
- Modify: `src/main.ts`
- Create: `src/game/render/renderEntities.ts`
- Create: `src/game/render/renderMaps.ts`

- [ ] **Step 1: Register GameScene**

Import `GameScene` in `src/main.ts` and set `scene: [GameScene]`.

- [ ] **Step 2: Render original low-fidelity maps**

Draw three map palettes with Phaser graphics: red soil town, outer wastes, and black iron mine. Use original colored tiles and simple silhouettes until custom art assets exist.

- [ ] **Step 3: Render entities and labels**

Draw player, monsters, AI players, NPCs, drops, names, target rings, and health bars. Use distinct shapes and colors for each entity type.

- [ ] **Step 4: Wire input**

Clicking ground sets movement target. Clicking monster selects target and starts auto-attack when in range. Clicking drops picks them up when close.

- [ ] **Step 5: Run local prototype**

Run: `npm run dev`

Expected: browser shows the town, player can move, and entity labels render.

- [ ] **Step 6: Commit scene**

Run:

```bash
git add src/main.ts src/game/scenes src/game/render
git commit -m "feat: render playable world scene"
```

## Task 6: Player UI and Town Services

**Files:**
- Create: `src/game/ui/hud.ts`
- Create: `src/game/ui/inventoryPanel.ts`
- Create: `src/game/ui/equipmentPanel.ts`
- Create: `src/game/ui/tooltip.ts`
- Create: `src/game/ui/chatPanel.ts`
- Create: `src/game/ui/vendorPanel.ts`
- Create: `src/game/ui/repairPanel.ts`
- Modify: `src/game/scenes/GameScene.ts`

- [ ] **Step 1: Add HUD**

Show level, HP, XP, gold, current map, selected target, and quick slots for potion and return scroll.

- [ ] **Step 2: Add inventory and equipment panels**

Use keyboard shortcuts `I` for inventory and `C` for equipment. Show item name, quality, slot, stats, sell value, and equip action.

- [ ] **Step 3: Add equipment comparison tooltip**

When hovering equipment, show current item in the same slot and stat deltas using positive and negative styling.

- [ ] **Step 4: Add town services**

When near town NPCs, show vendor and repair panels. Enable buying potions, selling vendor trash, selling unwanted equipment, and repairing durability.

- [ ] **Step 5: Commit UI**

Run:

```bash
git add src/game/ui src/game/scenes/GameScene.ts
git commit -m "feat: add inventory equipment and town services"
```

## Task 7: AI Players and Chat Atmosphere

**Files:**
- Create: `src/game/ai/aiStateMachine.ts`
- Create: `src/game/ai/templateTextProvider.ts`
- Create: `src/game/ai/llmTextProvider.ts`
- Create: `src/game/systems/chatSystem.ts`
- Modify: `src/game/world/worldState.ts`
- Modify: `src/game/ui/chatPanel.ts`
- Test: `tests/game/aiStateMachine.test.ts`
- Test: `tests/game/chatSystem.test.ts`

- [ ] **Step 1: Implement AI state transitions**

Support town wandering, idle standing, stall shouting, field farming, return supply, approach player, contest monster, party invite, and world chat. Transitions use timers, current map, and nearby player events.

- [ ] **Step 2: Implement template chat**

Generate world, nearby, system, stall, party, and loot messages from templates with variables for AI name, item name, map name, and monster name.

- [ ] **Step 3: Add chat rate limiting**

World chat emits one natural message every 10 to 30 seconds. Nearby and system messages have separate cooldowns so combat feedback is visible.

- [ ] **Step 4: Add optional LLM provider**

Read `VITE_LLM_PROXY_URL` only when configured. On missing URL, failed request, timeout, or malformed response, return template text. Never expose API keys in the browser.

- [ ] **Step 5: Run AI and chat tests**

Run: `npm test -- tests/game/aiStateMachine.test.ts tests/game/chatSystem.test.ts`

Expected: AI transitions are deterministic under seeded RNG, chat cooldowns hold, and template fallback works.

- [ ] **Step 6: Commit AI and chat**

Run:

```bash
git add src/game/ai src/game/systems/chatSystem.ts src/game/world/worldState.ts src/game/ui/chatPanel.ts tests/game/aiStateMachine.test.ts tests/game/chatSystem.test.ts
git commit -m "feat: add ai player atmosphere"
```

## Task 8: End-to-End Loop and QA

**Files:**
- Create: `docs/qa/red-waste-mmo-mvp-checklist.md`
- Modify: `README.md`
- Modify: `docs/superpowers/progress/2026-06-20-red-waste-mmo-mvp-progress.md`

- [ ] **Step 1: Write QA checklist**

Create a checklist covering town spawn, visible AI count, movement, combat, drops, first equipment timing, inventory, equip comparison, selling, repair, potion use, return scroll, mine entry, mine danger increase, chat rate, and LLM-off playability.

- [ ] **Step 2: Run full validation**

Run:

```bash
npm run lint
npm test
npm run build
npm run dev
```

Expected: lint passes, tests pass, production build succeeds, and local browser playthrough completes the MVP loop.

- [ ] **Step 3: Update README**

Document setup, local run, test commands, architecture summary, LLM configuration, and originality/copyright boundaries.

- [ ] **Step 4: Update progress file**

Mark each completed milestone in `docs/superpowers/progress/2026-06-20-red-waste-mmo-mvp-progress.md` with date, evidence, and known issues.

- [ ] **Step 5: Commit QA and docs**

Run:

```bash
git add README.md docs/qa docs/superpowers/progress/2026-06-20-red-waste-mmo-mvp-progress.md
git commit -m "docs: add mvp validation notes"
```

## Self-Review Notes

- Spec coverage: The plan covers map movement, combat, loot, inventory, equipment, shops, experience, AI players, chat, LLM fallback, originality boundaries, and final playthrough validation.
- Scope control: Real multiplayer, accounts, persistence, trade house, large-scale siege, and multi-class systems are excluded from this MVP.
- Dependency rule: Deterministic systems are implemented and tested before Phaser UI wiring, so gameplay rules remain independent from rendering.
