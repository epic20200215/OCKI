# Runtime Voice Assets

Runtime voice assets live here and are organized by character first, then by clip intent.

Structure:

```text
assets/sounds/voices/characters/<npcId>/
  reactions/
```

Rules:

- Approved Phase 1 clips should be installed directly as:
  - `assets/sounds/voices/characters/<npcId>/reactions/greeting.mp3`
  - `assets/sounds/voices/characters/<npcId>/reactions/thinking.mp3`
  - `assets/sounds/voices/characters/<npcId>/reactions/celebrate.mp3`
  - `assets/sounds/voices/characters/<npcId>/reactions/sad.mp3` for characters that need it
- Keep filenames stable and semantic
- Do not store API metadata or dated trial outputs here
- Replace files in place when a clip is approved for release
- Keep rejected and experimental files in `assets/.generated-cache/audio/tts-review/`
