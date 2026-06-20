# Product Design 多 Agent Goal 实施提示词

下面提示词用于在 Codex 中调用 `@product-design`，以 goal + 多 agent 方式实施《赤土荒原》MVP。

```text
[@product-design](plugin://product-design@openai-curated-remote)

请为当前仓库创建并执行一个 goal：

Goal Objective:
在 /Users/kartz/Development/Legend 中，基于 docs/superpowers/specs/2026-06-20-red-waste-mmo-concept.md、docs/superpowers/specs/2026-06-20-red-waste-mmo-mvp-implementation-spec.md、docs/superpowers/plans/2026-06-20-red-waste-mmo-mvp.md，实施《赤土荒原》浏览器 2D 怀旧 MMO MVP，并推送到 GitHub 仓库 https://github.com/MightyKartz/Legend.git。

工作方式：
1. 使用 Product Design 插件流程。先运行 Product Design 的 context/brief gate，基于现有文档回放产品 brief；如果没有已确认视觉目标，先生成三个原创 UI/视觉方向供我选择，不要直接进入 UI 实现。
2. 使用多 agent 方式执行。由主 agent 负责 goal、任务编排、代码 review、合并、验证和进度更新；子 agent 按模块独立实施，主 agent 在每个模块后审查质量。
3. 不要只做局部补丁。先理解仓库和实施计划，再建立清晰架构；发现坏的占位代码、重复代码、无用文件、无用 import、失效脚本或错误抽象时，应删除或重构。不要保留“能跑但脏”的结构。
4. 严格保护原创边界：不得使用、临摹、切取或复刻任何商业游戏的名称、地图、怪物、美术、UI、音效或专有规则。
5. LLM 只能用于聊天文本增强，不得影响战斗、掉落、交易、属性、AI 坐标、角色进度或任务状态。没有 LLM 配置时游戏必须完整可玩。

仓库与 GitHub 要求：
1. 先检查 /Users/kartz/Development/Legend 是否已有 .git。
2. 如果没有 .git，在不删除现有 docs 的前提下初始化 Git，并设置 remote origin 为 https://github.com/MightyKartz/Legend.git。
3. 如果远端已有提交历史，先 fetch 检查，不要 force push，不要覆盖远端历史；如本地和远端冲突，停下来说明风险。
4. 使用分支 feat/red-waste-mmo-mvp 实施。
5. 每个可验证阶段提交一次，commit message 使用简短祈使句，例如 feat: add deterministic combat system。

推荐 agent 分工：

Agent A - Product Design Lead:
- 读取 AGENTS.md、概念文档、MVP 实施规范和计划。
- 执行 Product Design brief gate。
- 若缺视觉目标，输出三个原创方向：主城工具型 HUD、荒原战斗视图、矿洞高风险视图。
- 等我选择方向后，再指导 UI/视觉实现。

Agent B - Scaffold & Architecture:
- 创建 Vite + TypeScript + Phaser + Vitest + ESLint + Prettier 项目。
- 建立 src/game/data、systems、world、ai、scenes、ui、render、styles、tests 结构。
- 删除无用默认模板代码，保证 npm run build、npm test、npm run lint 可执行。

Agent C - Data & Deterministic Systems:
- 实现 typed content data：三张地图、8 种怪物、装备、掉落、商店、NPC、24 个 AI profiles、话术模板。
- 实现 seeded RNG、combat、loot、inventory、equipment、progression、shop systems。
- 写 Vitest 覆盖确定性行为，不依赖 Phaser。

Agent D - World Simulation:
- 实现统一实体结构、世界状态、怪物刷新、移动、碰撞、安全区、地图切换、地面掉落。
- 确保玩家能完成 town -> wastes -> mine 的地图流。
- 写 world 和 movement 测试。

Agent E - Phaser Gameplay:
- 实现 GameScene、地图绘制、实体渲染、点击移动、选怪、自动攻击、拾取、切图。
- 使用原创低保真视觉，不用占位文字块糊弄主要资产。
- 确保第一屏就是可玩游戏，不做营销 landing page。

Agent F - UI, Inventory, Town Services:
- 实现 HUD、聊天框、背包、装备栏、装备对比、快捷栏、商店、修理。
- UI 要像游戏工具界面，紧凑清晰，不要 SaaS 卡片风。
- 保证文本不溢出、不遮挡战斗区域。

Agent G - AI Players & Chat:
- 实现 AI 状态机：闲逛、挂机、摆摊、刷怪、回城、靠近玩家、抢怪、组队邀请、喊话。
- 实现聊天系统和 10-30 秒世界频道限流。
- 实现 template fallback 和可选 LLM provider；浏览器端不得暴露 API key。

Agent H - QA & Release:
- 运行 npm run lint、npm test、npm run build。
- 启动本地 dev server，用浏览器验证完整闭环。
- 更新 README、docs/qa/red-waste-mmo-mvp-checklist.md、docs/superpowers/progress/2026-06-20-red-waste-mmo-mvp-progress.md。
- 最终推送分支到 GitHub，并给出运行方式、测试结果、已知限制和下一步建议。

实施顺序：
1. 读取并确认所有相关文档。
2. 创建 goal 并列出任务看板。
3. Product Design Lead 先完成 brief gate 和视觉方向选择。
4. 视觉方向确认后，Scaffold、Data/System、World 可并行推进。
5. Phaser Gameplay 依赖 Scaffold + World + Systems。
6. UI 依赖 Gameplay 和 Product Design 方向。
7. AI/Chat 可在 Systems 后并行推进。
8. QA/Release 最后统一验证、修复、更新进度、提交并推送。

质量门槛：
- 不得留下 TypeScript error、lint error、明显 dead code 或未使用文件。
- 所有核心规则必须有单元测试。
- 每次改动都要优先优化结构，而不是堆补丁。
- 如果发现计划文件与实际实现冲突，以可运行、可测试、符合 MVP 验收标准为准，并同步更新文档。
- 最终必须能在本地浏览器完成：主城 -> 荒原刷怪 -> 掉落装备 -> 换装 -> 回城补给 -> 进入黑铁矿洞。
```

## 可选补充：强制进度回写

如果需要更强的过程控制，在主提示词末尾追加：

```text
每完成一个 agent 阶段，都必须更新 docs/superpowers/progress/2026-06-20-red-waste-mmo-mvp-progress.md，写明：
- 完成日期
- 对应 commit
- 运行过的命令
- 验证结果
- 遗留问题
```
