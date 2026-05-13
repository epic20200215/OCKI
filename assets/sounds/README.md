# UI Sound Assets

Runtime task-flow SFX are centralized in:

- `assets/sounds/task-flow/`

Mainline task dialogue voice assets are centralized in:

- `assets/sounds/task-dialogue-voice/mainline/<task_id>/`

Each task folder should contain a `dialogue-voice-manifest.json` and a human-readable `README.md`. Generate or import voice files using the `audio_file` names from that manifest, for example `01.wav`, `02.wav`, etc.

Replace any WAV in that folder with the same filename to update the app without code changes. The runtime registry is `lib/audio/sfx.ts`.

Legacy root-level `ui_*.wav` files are kept only for compatibility while older references are phased out.
