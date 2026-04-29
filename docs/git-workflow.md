# Git Workflow

This repository uses `main` as the stable trunk branch. Product work should happen on short-lived feature or fix branches, then merge back through a reviewed pull request.

## Branch Roles

- `main`: stable trunk. It should always build, pass checks, and be safe to release from.
- `feature/<short-name>`: new product functionality, UI work, content systems, or experiments intended to merge.
- `fix/<short-name>`: bug fixes.
- `chore/<short-name>`: dependency, tooling, documentation, or maintenance changes.
- `hotfix/<short-name>`: urgent production fix. Keep this very small and merge as soon as checks pass.

## Daily Flow

1. Start from a fresh trunk:

```powershell
git switch main
git pull --ff-only origin main
```

2. Create a focused branch:

```powershell
git switch -c feature/task-pack-unlock-flow
```

3. Commit small, reviewable changes:

```powershell
git status
git add -A
git commit -m "feat: add task pack unlock flow"
```

4. Verify before pushing:

```powershell
npm run lint
npm run typecheck
npm test
```

5. Push the branch and open a pull request:

```powershell
git push -u origin feature/task-pack-unlock-flow
```

6. Merge only after review and checks pass. Prefer squash merge for small feature branches so `main` stays easy to read.

## Keeping Branches Safe

- Keep branches short-lived, ideally one feature or one bug fix per branch.
- Pull from `main` before starting work and before final verification.
- Do not commit generated build output, local logs, temporary images, credentials, or machine-specific SDK files.
- If a feature is risky or incomplete, hide it behind a feature flag or keep it out of `main`.
- If `main` breaks, stop new merges until it is fixed. The fix should be the next PR unless it is truly urgent enough for a hotfix.

## Recommended GitHub Branch Protection

Enable branch protection for `main` in GitHub:

- Require pull request before merging.
- Require at least one approval.
- Require status checks to pass before merging.
- Require branches to be up to date before merging.
- Block force pushes.
- Block branch deletion.
- Restrict who can push directly to `main` if multiple people work on the repository.

## Emergency Fix Flow

Use this only when the trunk needs a small urgent repair:

```powershell
git switch main
git pull --ff-only origin main
git switch -c hotfix/fix-startup-crash
# make the smallest safe change
npm run lint
npm run typecheck
npm test
git push -u origin hotfix/fix-startup-crash
```

Open a pull request, merge after checks pass, then immediately update any active feature branches from `main`.
