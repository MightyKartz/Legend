# Repository Guidelines

## Project Structure & Module Organization

`src/main.ts` boots the Phaser app. Game code lives under `src/game/`: `data/` for typed content, `systems/` for deterministic rules, `world/` for entity simulation, `ai/` for AI/chat behavior, `scenes/` for Phaser runtime, and `ui/` for DOM HUD panels. Tests live in `tests/game/`. Original raster assets are in `public/assets/`. Planning, QA, and progress docs live under `docs/`.

## Build, Test, and Development Commands

```bash
npm install     # install dependencies
npm run dev     # start Vite at http://localhost:5173/
npm test        # run Vitest
npm run lint    # run ESLint
npm run build   # type-check and build production assets
```

Run `npm test`, `npm run lint`, and `npm run build` before pushing.

## Coding Style & Naming Conventions

Use TypeScript with 2-space indentation. Keep gameplay rules in `systems/` pure and testable; Phaser rendering should call those systems rather than duplicating combat, loot, inventory, or progression logic. Use `camelCase` for variables/functions, `PascalCase` for classes/types, and descriptive module names such as `combatSystem.ts` or `chatAtmosphere.ts`.

## Testing Guidelines

Vitest covers deterministic gameplay, data integrity, world simulation, AI state transitions, and chat cooldowns. Add tests next to the existing `tests/game/*.test.ts` files. Tests should prove rules are deterministic and independent from LLM/chat text.

## Commit & Pull Request Guidelines

Use short imperative commit messages, for example `feat: add deterministic loot system` or `docs: update mvp qa checklist`. Pull requests should include a summary, affected paths, validation commands, screenshots for visual changes, and known limitations.

## Security & Originality

Do not commit API keys, secrets, proprietary assets, or copied commercial game material. LLM integrations must be optional and must never decide combat, drops, trading, attributes, map movement, or character progress.
