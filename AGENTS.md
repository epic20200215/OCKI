# OCKI Agent Development Guide

This file is the project-level operating guide for AI agents, automation scripts, and human collaborators working in `ocki-mobile`.
It is not a replacement for product planning documents. Before changing product experience, task content, growth rules, economy, assets, or UI structure, check the authoritative documents listed below.

## 1. Product Positioning

OCKI is an AI literacy education mobile app for children aged 6-15.
The core user experience is not a quiz app, a generic learning dashboard, or a normal child community. It is a game-like world where children complete commissions from NPCs and learn the AI workflow through action:

`define goal -> collect data -> clean/label data -> generate AI tool/model -> verify quality -> iterate -> publish result`

Current product priority:

1. Immersive commission/task experience.
2. Clear single-screen interaction for children.
3. Game-like motivation using streaks, rank points, achievements, weekly leaderboard, and light social feedback.
4. Consistent bright cartoon hand-drawn UI style.
5. Stable first mainline task sample: `task_main_lost_pet_basic`.

If feature completeness conflicts with immersive learning experience, preserve immersion first.

## 2. Authoritative Documents

Use these documents as the current source of truth:

1. `F:\cursor\OCKI\项目开发文档\OCKI-产品核心体验重构方案-段位积分与游戏化首页.md`
2. `F:\cursor\OCKI\项目开发文档\首页UI风格定稿图.png`
3. `F:\cursor\OCKI\项目开发文档\OCKI-完整产品设计策划案-开发级V2.md`
4. `F:\cursor\OCKI\项目开发文档\OCKI-首批固定委托任务开发文档-开发级V2.md`
5. `F:\cursor\OCKI\项目开发文档\开发准则与文档权威.md`

Priority rules:

1. The reconstruction plan and finalized home UI image define the current UI/product direction.
2. The full product plan defines long-term product logic, world rules, economy boundaries, and learning intent.
3. The first fixed task document defines task story, steps, teaching goals, and content details.
4. Code can lag behind documents. Do not assume existing implementation is correct when it conflicts with current product rules.

## 3. Current Navigation Model

Bottom tabs are fixed to five modules:

`首页` / `成长` / `活动` / `广场` / `创作`

Rules:

1. Remove or hide old `任务` and `通讯` module entrances.
2. NPC feedback must be delivered through homepage messages, task dialogue, settlement NPC letters, or mail-like overlays, not a standalone communications tab.
3. The tab bar must remain spacious and readable. Do not add extra bottom tab entries.
4. `广场` keeps its core function, but visual style should gradually align with the new hand-drawn game UI.
5. `创作` is currently a placeholder for future UGC task creation. Do not build a full AI task editor/generator unless explicitly requested.

## 4. Home Page Rules

The home page is the product's task entry point. It must not become a dashboard.

Home page rules:

1. Show one large mission card per screen.
2. The user switches mission cards by vertical swipe.
3. Card switching must feel like turning a commission paper/page, not instant replacement.
4. Refresh/load up to 3 mission cards at a time.
5. Prefer one mainline task plus daily/activity tasks.
6. Do not show old home modules such as news blocks, quick entries, task lists, or activity strips.
7. The mission card should fit within one mobile screen as much as possible.

Top bar fixed order:

1. Avatar.
2. Streak with flame icon.
3. Gem currency.
4. Energy.

Top bar rules:

1. Do not show rank information in the home top bar.
2. The top bar should be flat and stable, not skewed.
3. Resource pills may keep a green plus entry.
4. Energy should show current/max when space allows.

Mission card required fields:

1. Task type: `主线任务` / `日常任务` / `活动任务`.
2. Publisher NPC avatar from `assets/images/generated/common/npcs`.
3. Publisher info in two fixed rows: `发布人 <name>` and `职务 <role>`.
4. Region/scene.
5. Task title.
6. Objective text that explains how to complete the task.
7. Countdown.
8. Reward as `积分`.
9. Energy cost.
10. Primary CTA.

Mission card rules:

1. Role defaults to `居民` if no specific role is configured.
2. Mainline tasks cost 20 energy.
3. Daily and activity tasks cost 10 energy.
4. Reward label must use `积分`.
5. Tapping the reward area may show a short tip explaining that points upgrade stars and ranks.
6. Task-specific symbols in reusable UI must be configurable. Do not hard-code paw prints, water drops, or similar task symbols inside generic components.
7. The first mainline objective should read like: `制作宠物定位AI模型，找到走失的宠物！`

## 5. Growth Rules

The growth page only contains:

1. Rank.
2. Streak.
3. Achievements.

Rank rules:

1. Task rewards are rank points, not six abilities.
2. Points fill the current star.
3. Full star points upgrade the star.
4. Full stars upgrade the rank.
5. Six abilities are hidden from UI and do not participate in rank/star progression in the current reconstruction.
6. Current rank icon must be prominent.
7. Other rank icons must be viewable by horizontal swipe or an equivalent direct interaction. Do not present all ranks as a cramped linear row.

Streak rules:

1. Use a flame icon.
2. Show current streak count.
3. Show a two-week calendar-style streak view.
4. Avoid punitive copy. If streak is broken, use restorative language.

Achievement rules:

1. Growth home shows only a subset of active/in-progress achievements.
2. Achievement cards show icon plus progress under the icon.
3. Clicking achievements enters the achievement exhibition page.
4. The exhibition page shows all achievements and may use tips/popovers for explanations.
5. Do not crowd the growth page with full achievement descriptions.

## 6. Activity Rules

Activity page priority is the weekly leaderboard.

Weekly leaderboard rules:

1. Each weekly leaderboard has 10 users: current user plus 9 preset users.
2. Preset users must appear as normal players. Do not label them as fake users, system partners, training users, or town companions in UI.
3. Ranking is based on weekly rank points.
4. Top 3 receive gem rewards.
5. Preset users may use designed daily point curves so an active real user can reach top 3.
6. The list should not become a long scroll. Use podium for top 3 and compact list/paging for ranks 4-10.

Week transition rules:

1. A completed previous week does not auto-activate the new week.
2. If the user has a reward, they must tap `领取奖励`.
3. If the user has no reward, they must tap `继续参加`.
4. Only after this action should the previous week close and the new week activate.

## 7. Immersive Task System

The task system is the core selling point. Implement task experiences like RPG story missions, not forms or chat logs.

Current sample task:

`task_main_lost_pet_basic`

Required B01-B11 flow:

1. B01 Yaya help call.
2. B02 Collect valid clues.
3. B03 Clean interference data.
4. B04 Label pet habits and places.
5. B05 Choose modeling strategy.
6. B06 Generate the pet hiding-place prediction assistant.
7. B07 Quality check.
8. B08 If not excellent, rework cleaning and flow back.
9. B09 Test location validation.
10. B10 Error attribution and optimization.
11. B11 Find the pet, publish result, enter settlement.

Task stage rules:

1. Keep the existing task engine, progress snapshots, and completion feedback system.
2. Do not create a second task flow engine.
3. Use a full-screen scene stage.
4. Show scene background, current NPC half-body/portrait, RPG dialogue box, current toolbench, progress, phase, and exit.
5. Top area only shows progress, phase name, and exit.
6. Current dialogue should emphasize one turn. Do not stack full dialogue history on one screen.
7. Each screen should explain one goal, one action, and one feedback.
8. One dialogue turn should be no more than 2 sentences.
9. Primary CTA should stay easy to find, preferably at the bottom.
10. Card-heavy steps must use paging or small group switching instead of long vertical stacking.
11. Failure/rework copy must not feel punitive. Use language such as `再清一遍，让工具更可靠`.

Toolbench examples:

1. Clue photo wall.
2. Evidence basket.
3. Cleaning table.
4. Label board.
5. Strategy table.
6. AI training cabin.
7. Quality detector.
8. Validation table.
9. Result publishing page.

`TaskStep.presentation` may include:

1. `shell`
2. `scene_key`
3. `focus_npc_id`
4. `sfx_cue`
5. `motion_cue`
6. `cta_label`
7. `single_screen_hint`
8. `toolbench_key`
9. `cta_icon_key`

## 8. Settlement Rules

Task settlement should focus on learning outcome and rank growth.

Settlement must show:

1. Task five-star rating.
2. Rank point gain.
3. Star/rank progress.
4. Result card.
5. Knowledge cards.
6. NPC letter/reply.

Settlement must not emphasize:

1. Six ability rewards.
2. Today briefing.
3. Gem rewards for normal task completion.

If there is too much information, split settlement into multiple screens:

1. Rating.
2. Rank point/star progress.
3. Result card.
4. Knowledge card.
5. NPC reply.

## 9. World Map Rules

All regions are unlocked by default.

World map can be used for:

1. Showing where tasks happen.
2. Mission card scene context.
3. Task category entry.
4. Story atmosphere.

World map must not block access through region unlock rules in the current reconstruction.

## 10. UI Style Rules

The finalized style reference is:

`F:\cursor\OCKI\项目开发文档\首页UI风格定稿图.png`

Global UI direction:

1. Bright cartoon hand-drawn game UI.
2. Paper texture, stitched lines, stickers, tape, thick outline, toy-like depth.
3. Clear and readable for 8-12 core users while not feeling too babyish for 13-15 users.
4. Do not use dark, realistic, sci-fi, corporate SaaS, or low-age picture-book-only style.
5. Backgrounds may be gently blurred to emphasize the task card/stage.
6. Grass, signs, balloons, town elements, and other cute scene details may be used when they do not block readability.
7. Avoid clutter. One screen should not release too much information.

Single-screen rules:

1. Each screen should show one main action.
2. Instructions must be short enough for a child to scan.
3. Prefer 3-6 visible options.
4. For 8-10 data sources, use paging/group switching.
5. Text must not overflow buttons or cards.
6. UI elements must not overlap incoherently on mobile viewports.
7. Test with real mobile resolutions using the GM tool/device presets when available.

Development UI rule:

1. GM/UI editor tools may be enabled in development for device resolution testing.
2. GM/debug/editor UI must not be treated as product UI.
3. User-facing product screens must not show development notes such as `TODO`, `debug`, `mock`, `demo`, field names, or implementation explanations.

## 11. Art Asset Rules

Check existing assets first:

1. `assets/images`
2. `assets/images/generated`
3. `assets/images/generated/common/npcs`
4. `assets/images/generated/task-exclusive`
5. `assets/images/second-batch`
6. `assets/.generated-cache/review`

Asset usage rules:

1. Use existing assets if they match the finalized style.
2. Crop or adapt assets when style is suitable but composition needs adjustment.
3. Do not force mismatched assets into the new style.
4. If an asset is missing, use a temporary placeholder only when needed and record the requirement.
5. New art requirements go into `docs/generated-art-requirements-v3.md`.
6. Runtime mission publisher avatars should use `assets/images/generated/common/npcs`.
7. Rank icons should use the second-batch rank icon assets when available.

If generated assets are added, keep generated asset registry and validation scripts in sync.

## 12. Code Rules

General rules:

1. Read relevant files and docs before editing.
2. Prefer existing architecture and local helpers.
3. Keep Expo Router, React Native, Zustand, and SQLite structure unless a task explicitly requires a deeper refactor.
4. Do not rewrite unrelated working code for style reasons.
5. Do not revert user changes or unrelated dirty worktree changes.
6. Do not use destructive git commands unless explicitly requested.
7. Use `apply_patch` for manual edits.
8. Use `rg` or `rg --files` for search.
9. Keep edits scoped to the current request.
10. Avoid introducing new abstractions unless they remove real complexity or match existing project patterns.

Task/data rules:

1. If task data changes, update schema and task tests when needed.
2. Do not bypass task schema validation.
3. Do not hard-code task-specific behavior in generic components.
4. Use task config/presentation fields for scene, NPC, CTA label, icons, motion, and sound cues.
5. Preserve progress snapshot/resume behavior.
6. B07 cannot jump to B09/B10/B11 if quality is not excellent.
7. B08 rework must be able to flow back to B06/B07.

State/economy rules:

1. Normal task reward is rank points.
2. Mainline task energy cost is 20.
3. Daily/activity task energy cost is 10.
4. Gems are mainly emphasized for weekly leaderboard, creation likes, and special activity rewards.
5. Six abilities may remain in old data for compatibility, but should not be shown as current reward/progression UI.

UI implementation rules:

1. Use stable dimensions for fixed-format elements such as cards, boards, toolbars, counters, and icon buttons.
2. Do not rely on long scrolling for core child task interactions.
3. Use paging, horizontal groups, or staged screens for dense content.
4. Keep primary actions easy to find.
5. Verify on mobile-sized web/device presets after significant UI changes.
6. For web preview testing, always switch the GM tool/browser preview to a real mobile device resolution before judging product layout. Do not shrink, reposition, or redesign product UI to fit an arbitrary desktop browser viewport. Also verify a pad/tablet resolution when the task affects responsive layout.

## 13. Common Paths

1. `app/`: Expo Router pages and route groups.
2. `components/`: shared UI, task widgets, art components.
3. `components/tasks/`: immersive task stage and task toolbenches.
4. `components/ui/`: reusable UI primitives, top bar, tab bar, scaffold, icons.
5. `lib/data/tasks/`: structured task data, registry, and task tests.
6. `lib/course/`: task execution, completion, result generation.
7. `lib/tasks/`: task distribution and runtime task logic.
8. `lib/stores/`: Zustand stores for user, growth, energy, etc.
9. `lib/assets/`: generated art registry and runtime asset mapping.
10. `assets/config/`: product configs and task JSON.
11. `assets/schemas/`: validation schemas.
12. `docs/`: generated art and development docs.
13. `scripts/`: asset generation, registry, validation, release tooling.

## 14. Validation Commands

For most code changes:

```powershell
npm.cmd run typecheck
npm.cmd run lint
```

For task data/schema/flow changes:

```powershell
npm.cmd test -- lib/data/tasks/immersiveFlows.test.ts
npm.cmd test -- lib/data/tasks/taskShape.test.ts
npm.cmd test -- lib/data/tasks/taskSchemaAjv.test.ts
```

For release or asset-heavy changes:

```powershell
npm.cmd run validate:assets
npm.cmd run verify:release
```

If Vitest fails on Windows with `spawn EPERM` from esbuild, rerun the same command with the required permission path rather than ignoring the test.

## 15. Manual Acceptance Checklist

Home:

1. Only one large mission card is visible.
2. Vertical swipe changes mission card.
3. Page-flip/commission-paper transition is visible.
4. Top bar order is avatar, flame streak, gems, energy.
5. Bottom tabs are only home, growth, activity, square, creation.
6. Mission card includes task type, publisher avatar, two-row publisher info, region, title, objective, countdown, points, energy cost, CTA.

Growth:

1. Only rank, streak, and achievements are shown.
2. Rank icon is prominent.
3. Other ranks are accessible by swipe/click.
4. Streak uses flame and two-week calendar.
5. Achievements show icon plus progress.

Activity:

1. Weekly leaderboard is the priority.
2. Preset users appear as players.
3. Week transition requires `领取奖励` or `继续参加`.

Task:

1. `task_main_lost_pet_basic` B01-B11 can be completed.
2. Each step has one goal and one core action.
3. Dialogue does not stack full history.
4. Mobile first screen is not crowded or overlapping.
5. B07/B08 quality loop works.
6. Exiting and returning restores current step.

Settlement:

1. Shows five-star rating.
2. Shows rank point/star progress.
3. Shows result card, knowledge card, and NPC reply.
4. Does not show six ability reward or today briefing.

## 16. Collaboration Rules

1. The worktree may contain user or generated changes. Do not revert them unless explicitly asked.
2. If uncommitted changes conflict with the current reconstruction plan, follow the reconstruction plan and work with the existing changes.
3. Be explicit about what was tested and what was not tested.
4. Do not claim an experience is complete without checking it in browser/device preview when practical.
5. If a product conflict is unclear, cite the relevant rule or document and make a conservative decision.
