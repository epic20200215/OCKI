# Task Dialogue Voice Assets

This folder is reserved for task dialogue voice files.

Folder structure:

- `mainline/<task_id>/`: one folder per mainline task.
- Each task folder contains:
  - `dialogue-voice-manifest.json`: machine-readable dialogue list and required audio filenames.
  - `README.md`: human-readable checklist for voice generation.
  - `01.wav`, `02.wav`, etc. after the voice files are generated.

Naming rule:

- Use simple per-task sequence names: `01.wav`, `02.wav`, `03.wav`.
- Do not include Chinese text, speaker names, or long dialogue snippets in audio filenames.
- Keep numbering stable once a task enters production. If dialogue changes, update the manifest and review downstream references.

