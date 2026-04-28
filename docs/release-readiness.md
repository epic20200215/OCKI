# Release readiness

Use this project-level check before packaging, demo delivery, or acceptance review.

## Command

```bash
npm run verify:release
```

## What it verifies

1. Required generated-asset and packaging files exist.
2. Runtime asset registries are refreshed.
   With `OPENAI_API_KEY`, this runs full `assets:ensure`.
   Without `OPENAI_API_KEY`, it falls back to `assets:sync-registry`.
3. Generated art coverage is complete for the current launch scope.
   This step fails if any required NPC portrait, news cover, task illustration, or key-step illustration file is missing from `assets/images/generated/`.
4. ESLint passes.
5. TypeScript passes `tsc --noEmit`.
6. Vitest regression tests pass.
7. Task shape and task schema validation both pass.

## Current scope

This command is intended for local acceptance and release-prep checks in Phase 3.

- It does not build APK/IPA by itself.
- Full generated-asset refresh still requires `OPENAI_API_KEY`.
- Fallback UI art is acceptable during development, but it is not release-ready.
- Release verification now requires the real generated runtime image files to already exist, even when `OPENAI_API_KEY` is not present in the current shell.
- For Android packaging, run the existing `scripts/build-android-apk.ps1` flow after this check passes.
- Manual smoke, immersive-flow spot checks, and delivery handoff are tracked in `docs/phase3-acceptance-checklist.md`.
