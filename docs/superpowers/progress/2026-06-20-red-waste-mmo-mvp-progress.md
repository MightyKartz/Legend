# 赤土荒原 MVP 进度追踪

日期：2026-06-20

关联文件：

- 概念文档：`docs/superpowers/specs/2026-06-20-red-waste-mmo-concept.md`
- 实施规范：`docs/superpowers/specs/2026-06-20-red-waste-mmo-mvp-implementation-spec.md`
- 实施计划：`docs/superpowers/plans/2026-06-20-red-waste-mmo-mvp.md`

## 当前状态

MVP 已实现为本地浏览器可玩原型。已完成 Vite + TypeScript + Phaser 脚手架、typed content data、确定性核心系统、世界模拟、AI/聊天、主城 HUD、背包/装备/交易 UI、三张地图背景、原创低保真精灵、浏览器 QA 和 Product Design design-qa。

## 里程碑

- [x] M0：概念方向确定
  - 日期：2026-06-20
  - 证据：`docs/superpowers/specs/2026-06-20-red-waste-mmo-concept.md`
  - 备注：原创东方魔幻废土、单人浏览器原型、AI 玩家生态边界已明确。

- [x] M1：MVP 实施规范完成
  - 日期：2026-06-20
  - 证据：`docs/superpowers/specs/2026-06-20-red-waste-mmo-mvp-implementation-spec.md`
  - 备注：范围、技术建议、功能要求、非目标和验收标准已整理。

- [x] M2：实施计划完成
  - 日期：2026-06-20
  - 证据：`docs/superpowers/plans/2026-06-20-red-waste-mmo-mvp.md`
  - 备注：计划拆为脚手架、数据、核心系统、世界模拟、渲染、UI、AI、QA 八个任务。

- [x] M3：项目脚手架创建
  - 目标：Vite + TypeScript + Phaser + Vitest 可构建。
  - 验收：`npm run build` 和 `npm test` 可执行。
  - 日期：2026-06-21
  - 证据：`package.json`、`src/main.ts`、`src/game/scenes/GameScene.ts`

- [x] M4：内容配置完成
  - 目标：三张地图、8 种怪物、装备、掉落、商店、NPC、AI 人设和话术模板进入 typed data。
  - 验收：数据完整性测试通过。
  - 日期：2026-06-21
  - 证据：`src/game/data/`、`tests/game/dataIntegrity.test.ts`

- [x] M5：确定性核心系统完成
  - 目标：战斗、掉落、背包、装备、经验、商店系统不依赖渲染和 LLM。
  - 验收：核心系统单元测试通过。
  - 日期：2026-06-21
  - 证据：`src/game/systems/`、`tests/game/*System.test.ts`

- [x] M6：世界模拟完成
  - 目标：实体、刷新、移动、碰撞、地图切换和地面掉落可运行。
  - 验收：玩家能在三张地图间移动并拾取怪物掉落。
  - 日期：2026-06-21
  - 证据：`src/game/world/`、`tests/game/worldSimulation.test.ts`

- [x] M7：可玩 Phaser 原型完成
  - 目标：浏览器中可移动、选怪、攻击、拾取、切图。
  - 验收：本地 `npm run dev` 可完成基础刷怪流程。
  - 日期：2026-06-21
  - 证据：Playwright 验证 `主城 -> 荒原 -> 黑铁矿洞 -> 锁定矿尸 -> 击败矿尸 -> 拾取金币`

- [x] M8：背包、装备和城镇服务完成
  - 目标：换装、对比、卖货、买药、修理、快捷栏可用。
  - 验收：玩家能回城补给并再次出发。
  - 日期：2026-06-21
  - 证据：`src/game/ui/domUi.ts`，Playwright 验证背包、交易、喝药。

- [x] M9：AI 玩家和聊天氛围完成
  - 目标：20 到 30 个 AI 玩家配置，主城可见 8 到 12 个 AI/NPC，世界频道限流。
  - 验收：关闭 LLM 后聊天模板仍完整工作。
  - 日期：2026-06-21
  - 证据：`src/game/data/aiProfiles.ts`、`src/game/ai/`、`tests/game/chatAtmosphere.test.ts`

- [x] M10：完整 MVP 验收
  - 目标：完成 15 到 30 分钟闭环测试。
  - 验收：玩家完成“主城 -> 荒原 -> 爆装 -> 回城 -> 矿洞”的闭环。
  - 日期：2026-06-21
  - 证据：`docs/qa/red-waste-mmo-mvp-checklist.md`、`design-qa.md`

## 当前风险

- 当前无真实多人、账号或服务器持久化，仍是单人本地 MVP。
- Phaser 打包 chunk 较大，后续可拆包优化。
- 精灵为低保真原创 MVP 资产，正式版本需要补动画和更细装备图标。

## 最新验证

- `npm test`：9 个测试文件，24 个测试通过。
- `npm run lint`：通过。
- `npm run build`：通过，存在 Phaser chunk size warning。
- Playwright：1440×1024 主城截图无控制台 error；验证进入荒原、进入矿洞、击败矿尸、掉落和拾取金币。

## 下一步

推送分支 `feat/red-waste-mmo-mvp` 到 GitHub，并继续第二阶段：更精细像素动画、正式装备图标、更多技能反馈和轻量存档。
