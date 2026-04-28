# Generated assets

This project can auto-fill required art assets with `gpt-image-1.5` before development and build commands run.
It can also switch to the local ComfyUI pipeline when you want offline or non-OpenAI generation.

## How it works

- The required runtime assets are described in `scripts/generated-asset-manifest.mjs`.
- Shared style, color, forbidden, storage, and output rules are centralized in `scripts/generated-art-direction.mjs`.
- Human-readable art rules live in `docs/generated-art-style-guide.md`.
- The prompt baseline is intentionally strict so batch generation does not drift away from the OCKI UI world.
- `scripts/ensure-generated-assets.mjs` checks whether those files exist.
- If a required file is missing, the script calls `../tools/openai_image_gen.py`.
- Technical variants such as app icons are derived with `sharp` instead of re-generating every file from the model.

## Required environment

- `OPENAI_API_KEY`
- Optional: `OCKI_OPENAI_IMAGE_PYTHON`
  - Override the Python executable used to run `../tools/openai_image_gen.py`
- Optional: `OCKI_IMAGE_PROVIDER=comfyui`
  - Switch asset generation to `../tools/comfyui_image_gen.py`
- Optional: `OCKI_COMFYUI_SERVER`
  - Override the default local ComfyUI server address (`127.0.0.1:8188`)
- Optional: `OCKI_COMFYUI_CHECKPOINT`
  - Override the local checkpoint used by the ComfyUI generator
- Optional: `OCKI_SKIP_ASSET_GEN=1`
  - Skip auto-generation entirely

## Commands

- `npm run assets:ensure`
  - Only generate missing or stale assets
- `npm run assets:ensure:local`
  - Only generate missing or stale assets via local ComfyUI
- `npm run assets:refresh`
  - Rebuild all generated assets
- `npm run assets:refresh:local`
  - Rebuild all generated assets via local ComfyUI
- `npm run asset:npc -- --id mayor-luna --name "Mayor Luna" --role mayor --region town --prompt "Warm town mayor with explorer coat and friendly smile"`
  - Register a new NPC portrait spec
- `npm run assets:sync-registry`
  - Rebuild the TypeScript registry for generated runtime art
- `npm run assets:placeholders`
  - Create blank runtime placeholders plus PNG handoff templates for the current launch asset set
- `npm run assets:requirements-doc`
  - Export the current version's art requirement document for external illustration delivery

## NPC workflow

1. Register a portrait spec with `npm run asset:npc -- ...`
2. Run `npm run assets:ensure`
3. Use the generated runtime key from `lib/assets/generatedArtRegistry.ts`
4. Or, if you already work with `npc_id`, use `getNpcProfile()` / `NpcPortrait` directly

## Story cover workflow

- `assets/generated-asset-specs.json` now also carries:
  - `newsCoverArts`
  - `taskIllustrations`
  - `taskStepIllustrations`
- Runtime storage is split into:
  - shared assets: `assets/images/generated/common/...`
  - task-exclusive assets: `assets/images/generated/task-exclusive/<taskId>/...`
- Those specs are expanded into runtime IDs using the same sync pipeline as NPC portraits:
  - `news-<category>`
  - `task-<task_id>`
  - `step-<task_id>-<step_id>`
- Runtime helpers:
  - `resolveGeneratedNewsCoverId(category)`
  - `resolveGeneratedTaskIllustrationId(taskId)`
  - `resolveGeneratedTaskStepIllustrationId(taskId, stepId)`
- UI components:
  - `components/art/NewsCoverArt.tsx`
  - `components/art/TaskIllustration.tsx`
  - `components/art/TaskStepIllustration.tsx`

These components already include stable fallbacks, so pages can adopt them before the real generated files exist.

Example:

```ts
import { Image } from 'react-native';
import { getGeneratedArtSource } from '@/lib/assets/generatedArtRegistry';

<Image source={getGeneratedArtSource('npc-mayor-luna')} />
```

Example with `npc_id`:

```ts
import { NpcPortrait } from '@/components/art/NpcPortrait';
import { getNpcProfile } from '@/lib/npc/npcProfiles';

const npc = getNpcProfile('npc-mayor-luna');
<NpcPortrait npcId={npc.id} size={56} />
```

## Notes

- The script only requires `OPENAI_API_KEY` when at least one required asset is missing or stale.
- Generated source images are cached under `assets/.generated-cache/`.
- Runtime assets still live in `assets/images/`, so Expo and React Native continue to resolve them normally.
- Runtime fallback components are for development continuity only. They do not satisfy the release bar.
- Runtime NPC portraits are emitted under `assets/images/generated/common/npcs/`.
- Runtime NPC dialogue portraits are emitted under `assets/images/generated/common/npc-dialogue/<npcId>/<expression>.png`.
- Runtime news covers are emitted under `assets/images/generated/common/news/` and should prefer `.webp`.
- Runtime task illustrations are emitted under `assets/images/generated/task-exclusive/<taskId>/task-cover.webp`.
- Runtime key-step illustrations are emitted under `assets/images/generated/task-exclusive/<taskId>/steps/<stepId>.webp`.
- Runtime size budget: NPC portraits <= 420 KB each, NPC dialogue portraits <= 520 KB each, news/task covers <= 280 KB each, task-step illustrations <= 240 KB each.
- `assets:ensure` also regenerates `lib/assets/generatedArtRegistry.ts` and `lib/npc/generatedNpcProfiles.ts`.
- With `OCKI_IMAGE_PROVIDER=comfyui`, `assets:ensure` uses the local ComfyUI server instead of the OpenAI image API.
- Run `npm run validate:assets` to verify launch coverage, runtime file existence, required alpha transparency, and size-budget compliance.
- Placeholder blanks created by `assets:placeholders` do not satisfy release verification. They are intentionally blocked until replaced by final art.
- `npm run verify:release` now includes `validate:assets`, so release verification fails until these runtime files exist.
