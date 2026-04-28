# UI 音效

以下运行时 UI 音效由仓库内 `scripts/gen-ui-sounds.mjs` 程序合成生成，可自由分发：

- `ui_tap.wav`
- `ui_reveal.wav`
- `ui_call_incoming.wav`
- `ui_photo_board_open.wav`
- `ui_broadcast_open.wav`
- `ui_voice_inbox_open.wav`
- `ui_ai_start.wav`
- `ui_ai_tick.wav`
- `ui_ai_done.wav`
- `ui_quality_pass.wav`
- `ui_quality_retry.wav`
- `ui_success.wav`

若需要替换为外部设计稿或采购素材：

- 保持同名文件即可无缝替换；或
- 更新 `lib/audio/sfx.ts` 中的资源路径与音量配置。

音效策划清单与 prompt 见 `docs/ui-sfx-design-prompts.md`。
