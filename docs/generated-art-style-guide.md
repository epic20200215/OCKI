# Generated Art Style Guide

This guide defines the release-facing image rules for OCKI generated art. It exists so batch generation stays on-model instead of drifting over time.

## Core direction

- Style: hand-drawn + childlike + clean outline. Use hand-drawn line art plus flat fill shapes.
- Line quality: lines should feel soft and slightly hand-drawn, with a tiny natural wobble. Outlines must be clear and visibly a bit chunky so they match the app's bold bordered UI, but not excessively thick or comic-heavy.
- Tone: simple, childlike, warm, trustworthy, calm, and easy to understand.
- Complexity: low complexity, low clutter, and high readability. Do not overload the frame with props or environment detail.
- White space: preserve generous empty space so the image can safely sit under UI overlays.
- Rendering: allow only light gradients and soft shadows. Do not use heavy painting, realistic shading, or thick texture treatment.
- UI alignment: characters and key foreground props should keep a stable dark outline so they do not disappear against the app's cream, lilac, mint, and peach surfaces.
- Transparent cleanup: transparent character art must not leave detached corner flecks, floating color specks, or leftover background fragments after cutout.

## Color rules

- Keep the main palette inside roughly 4 to 6 dominant colors.
- Match the real OCKI UI palette: cream and soft lilac surfaces first, then sky blue, lavender purple, lemon yellow, mint green, and warm peach as supporting tones.
- Do not force blue to dominate every image. The product is visually multi-surface and pastel, not monochrome blue-led.
- Keep most colors low to medium saturation, then use small local bright accents instead of making the whole frame loud.
- Keep the overall scene bright and readable on mobile cards.
- Avoid neon palettes, muddy grayscale, and overly dark value ranges.

## Hard bans

- No complex texture, no realistic light/shadow modeling, no realistic anatomy proportion, and no excessive micro-detail.
- No photorealism, anime glamour rendering, cyberpunk lighting, gothic horror, military styling, or toy-like plastic 3D shading.
- No text, watermark, logos, UI chrome, speech bubbles, frames, labels, or QR-like patterns inside the image.
- No scary faces, threatening poses, weapons, body horror, or overcrowded scenes.

## Global prompt template

Use this as the stable base for all providers before inserting the concrete subject brief:

```text
Hand-drawn children illustration, soft sketch-like line art, slightly organic line wobble, flat color fills,
clear slightly chunky outlines that match bold bordered UI cards and sticker-like icons, simple warm trustworthy mood, low complexity, high negative space,
light gradients and soft shadows only, no heavy rendering, 4-6 main colors, cream and soft-lilac surface feeling,
balanced sky blue, lavender purple, lemon yellow, mint green, and warm peach accents, clean background or
UI-overlay-friendly composition, no text, no UI components.
```

Then add the concrete subject brief:

- NPC: role, costume cue, expression cue, region cue, transparent isolated portrait requirement.
- News cover: one event beat, 16:9 composition, overlay-friendly empty space.
- Task cover: one mission moment, simplified environment, one clear foreground action.
- Task step: one concrete player action, one mission phase, minimal background clutter.

## Output rules

- NPC portraits:
  Transparent background with real alpha channel, centered bust or half-body composition, tightly cropped with only a small breathing margin, readable at avatar size.
  Avatar portraits should be front-facing or near-front-facing, with neutral eye direction and centered visual weight.
  Do not use a circular or badge-like rounded base shape inside the artwork; keep the lower crop natural so the same source still behaves well outside circle masks.
- NPC dialogue portraits:
  Transparent half-body dialogue art for mission conversations, larger than avatar art, with readable face and upper-body acting. Keep three core expressions in mind for the current release scope: default friendly, concerned/thinking, and celebrate/happy.
  Dialogue portraits may use a slight three-quarter angle or a small acting gesture, but should still support horizontal mirroring if the runtime layout places the character on the opposite side.
  Dialogue portraits should not end in a rounded badge base; the lower crop should feel natural in a rectangular story layout.
- News covers:
  Horizontal 16:9 scene with enough calm space for overlay copy.
- Task illustrations:
  Horizontal 16:9 mission cover focused on one readable story moment.
- Task step illustrations:
  Horizontal 16:9 compact scene focused on one concrete mission action.
- Standalone props or future background-free assets:
  Must use transparent alpha output and should not keep large empty transparent padding around the useful shape.

## Consistency rules

- Same-character assets must be generated as one bundled request set, not as isolated single-image jobs.
- For launch NPCs, one bundle means: 1 default avatar portrait + 3 dialogue portraits for the same character.
- Lock the same face shape, hair silhouette, accessories, scarf shape, costume structure, and palette across all expressions.
- Only expression, hand gesture, and small acting changes should vary between states.

## Transparency note

- Current Seedream 4.5 testing in this repo produced opaque RGB output rather than real alpha PNG output.
- Treat transparent NPC delivery as a two-stage pipeline: generate the character image first, then remove the background and export a real transparent PNG before replacing runtime assets.

## Doubao model policy

- Default provider path: Ark Seedream.
- Primary generation model for ordinary release assets: `doubao-seedream-4.5`.
- Fallback model when 4.5 quota is exhausted or temporarily unavailable: `doubao-seedream-4.0`.
- Premium model reserved for brand-critical assets only: `doubao-seedream-5.0-lite`.
- Normal batch assets in the current release should not consume 5.0-lite by default. This includes routine NPC portraits, NPC dialogue portraits, news covers, task covers, and task-step illustrations.
- Use 5.0-lite only for explicitly approved premium assets such as the OCKI mascot, future hero/key visuals, or other brand-level centerpiece art.

## Storage rules

- Shared runtime assets go under `assets/images/generated/common/`.
- Task-exclusive runtime assets go under `assets/images/generated/task-exclusive/<taskId>/`.
- Task-exclusive step assets go under `assets/images/generated/task-exclusive/<taskId>/steps/`.
- Source renders stay under `assets/.generated-cache/sources/`.

## Compression rules

- Keep transparent runtime assets as PNG.
- Narrative runtime assets should prefer WebP at runtime when transparency is not required, to control packaged app size.
- Runtime size budget:
  NPC transparent portraits should stay at or below about 420 KB each.
  NPC dialogue portraits should stay at or below about 520 KB each.
  News covers and task covers should stay at or below about 280 KB each.
  Task-step illustrations should stay at or below about 240 KB each.
- ComfyUI or provider-side review images may be large, but source-cache files are not the release payload. The package should be judged by the compressed runtime outputs under `assets/images/generated/...`.
- Do not increase runtime dimensions unless a real UI requirement changes.
- Release verification requires the actual runtime files to exist, meet the size budget, and preserve required alpha transparency where applicable.

## Source of truth

- Prompt and path rules: `scripts/generated-art-direction.mjs`
- Runtime expansion and defaults: `scripts/generated-art-specs.mjs`
- Release gate: `scripts/validate-generated-art-coverage.mjs`
