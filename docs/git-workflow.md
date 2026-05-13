# Git Workflow

This repository continues to be the home for the OCKI new product. V1 is archived for reference only and will not be maintained.

## Repository Policy

- Remote repository: `https://github.com/epic20200215/OCKI.git`
- `main` represents the current new-product trunk.
- V1 is preserved by the Git tag `v1-archive-20260513`.
- Do not commit a full copied legacy project into this repository.
- Do not rewrite published history with force pushes.
- Do not delete the remote archive tag.

## Current Branch Roles

- `main`: new product trunk. It should keep the reusable Expo, Web preview, and packaging foundation in a buildable state.
- `v2/new-product-foundation`: first V2 reconstruction branch for removing old product layers and rebuilding the new foundation.
- `fix/<short-name>`: small fixes for the current new-product trunk.
- `chore/<short-name>`: tooling, documentation, dependency, or cleanup work.
- `hotfix/<short-name>`: urgent repair only.

The previous branch `codex/clean-release-20260513` is the cleaned V1 baseline that should be advanced into `main` before V2 deletion work begins.

## V1 Archive Point

Before old pages, old tasks, old planning documents, or old resources are removed from trunk, preserve this tag:

```powershell
git tag -a v1-archive-20260513 -m "OCKI V1 archived before new product reconstruction"
git push origin v1-archive-20260513
```

Use this tag or the local backup to inspect old implementation details. Do not restore old product code to `main` unless explicitly needed for the new product.

## V2 Reconstruction Flow

1. Advance the cleaned baseline to `main`:

```powershell
git switch main
git merge --ff-only codex/clean-release-20260513
git push origin main
```

2. Create the V1 archive tag if it does not already exist:

```powershell
git tag -a v1-archive-20260513 -m "OCKI V1 archived before new product reconstruction"
git push origin v1-archive-20260513
```

3. Start the new product foundation branch:

```powershell
git switch -c v2/new-product-foundation
git push -u origin v2/new-product-foundation
```

4. On the V2 branch, remove or disconnect old product layers and keep reusable infrastructure:

- Keep Expo / React Native / Expo Router.
- Keep Web PC preview scripts.
- Keep Android / EAS packaging configuration.
- Keep TypeScript, lint, test, and release-readiness tooling.
- Remove old product screens, old task flows, old planning documents, and old assets when they are no longer needed.

## Verification

Before pushing meaningful V2 changes, run the checks that match the change:

```powershell
npm run typecheck
npm run lint
npm test
```

For packaging or release-flow changes:

```powershell
npm run verify:release
```

For browser preview changes:

```powershell
npm run web
npm run web:gm
```

## Local Archive

A full local backup may exist outside the Git worktree, for example:

```text
F:\cursor\OCKI\archives\ocki-v1-20260513\
```

If an archive directory is ever placed inside the Git worktree, keep it ignored. The repository history and `v1-archive-20260513` tag are the source of truth for archived code inside Git.
