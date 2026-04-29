# OCKI Mobile

OCKI Mobile is an Expo / React Native app for the OCKI product experience. The app uses Expo Router, React Native, TypeScript, Vitest, and a generated asset pipeline for review and runtime assets.

## Project Structure

- `app/`: Expo Router screens and route layouts.
- `components/`: shared UI components.
- `constants/`: app constants and visual tokens.
- `lib/`: business logic, data models, task systems, storage, and tests.
- `assets/`: static app assets, generated art, sounds, config, and fonts.
- `scripts/`: local tooling for assets, builds, validation, and web preview.
- `docs/`: project documentation, asset requirements, release checks, and workflow guidance.

## Requirements

- Node.js and npm.
- Expo CLI through `npx expo`.
- For Android native builds: JDK 17+ and Android SDK.
- On Windows, keep the repository path ASCII-only. Expo prebuild can fail when the project root contains Chinese or other non-ASCII characters.

## Setup

```powershell
npm install
```

Optional environment variables can be copied from `.env.example` into a local `.env` file. Local `.env` files are intentionally ignored by Git.

## Common Commands

```powershell
npm run web
npm run lint
npm run typecheck
npm test
npm run verify:release
```

`npm run web` skips online image generation and starts Expo Web for day-to-day product testing. The default URL is usually printed by Expo, commonly `http://localhost:8081`.

For a static web preview:

```powershell
npm run web:preview
```

For Android prebuild:

```powershell
npm run prebuild:android
```

For a local debug APK on Windows:

```powershell
.\scripts\build-android-apk.ps1
```

The debug APK is generated under `android/app/build/outputs/apk/debug/app-debug.apk`.

## Generated Assets

Most generated art and voice workflows are documented under `docs/`. Use the normal web command for regular development. Only refresh or regenerate assets when the work specifically requires it:

```powershell
npm run web:with-generated-assets
npm run assets:refresh
npm run validate:assets
```

## Git Workflow

`main` is the stable trunk branch. New features and bug fixes should be developed on short-lived branches and merged back through pull requests after checks pass.

See `docs/git-workflow.md` for the full branch, review, and emergency fix process.
