# Phase 3 Acceptance Checklist

Use this checklist for `T3-5` smoke verification after `npm run verify:release` passes.

## 1. Automated gate

Run in `ocki-mobile`:

```bash
npm run verify:release
```

Expected outcome:

- Generated asset coverage passes.
- ESLint, TypeScript, and Vitest regression tests all pass.
- Structured task shape/schema validation passes.
- The fixed first-batch and followup immersive flows are still wired to the shipped capture modes and AI workbench stages.

## 2. Core product smoke

Verify these flows on device or emulator:

- Onboarding completes and lands in the real three-slot home rail.
- Home shows the fixed launch sequence in order: `task_main_lost_pet_basic`, `task_daily_farm_leaf_signal_sort`, `task_daily_forest_water_source_check`.
- Completing the two fixed dailies queues the followup mainlines: `task_main_orchard_ai_doctor`, `task_main_forest_water_ai_check`.
- Task completion still reaches the pager-style settlement, then feeds Growth, Communications, and Today Briefing followups.
- World map, task pack, result detail, and square feed all render against the current world/task data instead of legacy placeholders.

## 3. Immersive task smoke

Spot-check the launch chain against the latest immersive design:

- `task_main_lost_pet_basic`: `B01` incoming call, `B02` photo board, then AI generation and quality check.
- `task_daily_farm_leaf_signal_sort`: `C02` photo board for leaf evidence selection.
- `task_daily_forest_water_source_check`: `D02` photo board for field evidence selection.
- `task_main_orchard_ai_doctor`: `E02`, `E03`, and `E09` all use photo-board evidence stages around AI generation.
- `task_main_forest_water_ai_check`: `F02` broadcast feed, `F03` and `F09` photo-board cleanup/validation around AI generation.

## 4. Edge states and i18n

Manually verify:

- Switch language in `Settings -> Language` and confirm home, task, growth, and system state pages re-render correctly.
- Run one AI step with `EXPO_PUBLIC_AI_PROXY_URL` unset or unavailable and confirm offline/timeout fallback still allows task continuation.
- Standalone state routes still render correctly: `/offline-error`, `/home-empty`, `/refresh-blocked`, `/region-locked`, `/energy-low`, `/time-anomaly`.
- Critical pages remain usable with missing network and empty-data states instead of crashing or hanging.

## 5. Packaging validation

After the checklist above passes:

- Build Android debug APK with `.\scripts\build-android-apk.ps1`.
- If release signing is configured, build release APK with `.\scripts\build-android-apk.ps1 -Variant release`.
- Confirm output artifacts exist under `android\app\build\outputs\apk\...`.

## 6. Delivery handoff

Confirm these items before marking Phase 3 complete:

- Latest `npm run verify:release` run is green.
- Manual smoke notes for Sections 2-5 are recorded.
- Final generated runtime art is present and no placeholder asset is being shipped.
- The APK chosen for delivery is the one produced by the verified build run.
