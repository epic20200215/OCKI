# Generated Voice Style Guide

This guide defines the release-facing voice direction for OCKI NPC dialogue clips. It exists so short-form TTS batches stay consistent instead of drifting into generic adult narration.

## Core direction

- Style: cartoonized, child-safe, warm, playful, and trustworthy.
- Delivery: short, lively, and emotionally readable within the first 300 ms.
- Tone age: young helper / young companion, not adult commercial announcer, not radio host, not customer-service script voice.
- Emotional range: gentle delight, curious thinking, supportive encouragement, soft surprise, and calm reassurance.
- Naturalness: allow light breath, tiny smile feeling, and natural spoken fillers such as `嗯`, `啊`, `哇`, `诶`.
- Clarity: words must stay intelligible on phone speakers and in noisy mobile environments.

## Anthropomorphic character rule

- Anthropomorphic characters must not sound exactly the same as human child characters.
- The audience should hear a subtle non-human flavor in the timbre or mouth feel, while still clearly understanding every word.
- The target is the common animation pattern of "animals speaking human language": intelligible speech first, species flavor second.
- Prefer small differences in resonance, attack, rhythm, and tone color over extreme pitch gimmicks.
- The result can feel a little unusual or creature-like, but never broken, distorted, or hard to understand.

## Hard bans

- No sexy, sultry, sarcastic, cynical, or passive-aggressive delivery.
- No hard sell, broadcast-news, AI-assistant lecturing, or robotic instruction tone.
- No exaggerated anime screaming, no horror acting, no villain energy, and no harsh scolding.
- No long trailing laughs, oversized gasps, or realism-heavy mouth noise.
- No obvious adult workplace wording such as official speeches, training-video cadence, or客服腔.
- No full animal-noise imitation that overrides speech intelligibility.
- No comedy chipmunk pitch-shift parody unless a scene explicitly requires gag audio.

## Asset scope

Phase 1 scope is intentionally narrow and reusable. It only covers dialogue-facing reaction clips:

- Greeting reactions
- Thinking reactions
- Celebrate reactions
- Sad reactions for Yaya only in Phase 1

Do not use this pack for long narration, world exposition, or pure UI sound effects.

## Production boundary

- UI and system sound effects do not use TTS for now.
- Celebration jingles, taps, chimes, and non-verbal feedback stay on the procedural SFX path.
- TTS is only for character-spoken reaction clips.

## Prompt model

For Doubao TTS V3, the real synthesis controls are primarily:

- `speaker`
- spoken `text`
- punctuation and filler shaping inside the text
- optional SSML in flows that support it

There is not a separate free-form image-model-style prompt field in the request body. The prompt guidelines below are therefore production briefs for humans and future automation rules, not text that should be spoken aloud by the model.

## Global prompt template

Use this as the stable base brief before adding a character-specific brief and the exact spoken line:

```text
Cartoonized child-safe NPC voice for a warm exploration game. Delivery should feel playful, friendly, and emotionally clear within a very short clip. Keep the voice light, rounded, and companion-like, with a small smile in the tone, clean articulation, and no adult broadcaster feel. Prioritize warmth, trust, clarity, and a little童趣. Suitable for reaction fillers, short greetings, thanks, praise, and encouragement in mobile dialogue interactions.
```

## Text shaping rules

- Prefer short, speakable Chinese or short bilingual cues, not stage directions.
- Use punctuation deliberately:
  - `~` for light playful tailing
  - `——` for held thinking or sustained sound
  - `！` for bright celebration
  - `？` for soft confusion or discovery
- Use repeated vowels sparingly: `嗯——`, `哇哦`, `Hi~`
- Avoid writing bracketed instructions into spoken text, for example `【开心地说】谢谢你`
- Avoid overlong sentences that split into two emotions at once

## Recording-equivalent acceptance rules

- Attack must be clean; avoid clipped first syllables.
- Do not force clips into a hard duration ceiling if that would cut off a natural ending.
- Let the spoken content and tail finish naturally before the clip stops.
- Avoid long dead air, but prefer a complete natural release over an aggressively tight trim.
- Emotion should be obvious without becoming noisy.
- Repeated batch assets for one character should share the same perceived age, mouth shape habit, and energy baseline.
- A user should be able to identify the clip type quickly: greeting, thinking, praise, thanks, or completion.
- If a character has a `sad` reaction, it should read as soft disappointment, worry, or subdued hurt, not meltdown-level crying.

## Character-specific prompts

The launch roster for reusable NPC voice clips currently targets four runtime NPCs.

## Casting dimensions

For voice casting and prompt calibration, each character package must explicitly carry:

- gender presentation
- species / race
- perceived age band
- energy baseline
- speech rhythm
- emotional ceiling

Most launch characters are youthful human characters. Guoguo is different: she is an anthropomorphic squirrel guide, so her voice should still be fully intelligible speech, but with a lighter, quicker, more nimble animal-inspired texture. Do not turn her into a literal animal sound effect.

### Yaya (`npc_yaya`)

- Gender: female
- Species: human
- Age band: older child, about 10-12
- Energy baseline: bright and quick
- Emotional ceiling: cheerful and sparkling, but not shrill

```text
Yaya is a cheerful town helper girl. Her voice should feel bright, curious, welcoming, and gently energetic, like an older child guide who likes helping people notice clues. Keep the tone sunny and quick to respond, with a soft smile and friendly lift at sentence endings. Celebration should feel sparkling rather than loud. Thinking clips should feel curious and focused, not worried or sad.
```

For Yaya's `sad` reaction:

```text
Yaya's sad reaction should sound like a gentle child-sized disappointment or worry, not crying. Keep it soft, small, and emotionally clear, as if she is briefly discouraged, concerned, or feeling a little sorry. Do not use sobbing, shaking breath, or heavy grief acting.
```

### A-He (`npc_ahe`)

- Gender: male
- Species: human
- Age band: older child, about 11-13
- Energy baseline: steady and warm
- Emotional ceiling: wholesome and reassuring, not explosive

```text
A-He is a reliable farm keeper boy. His voice should feel steady, kind, sun-warmed, and dependable, with a grounded rhythm and a practical helper vibe. Keep him gentle and reassuring rather than overly excited. Celebration should feel satisfied and wholesome. Thinking clips should sound careful and attentive, like checking samples or sorting clues, not stiff or academic.
```

### Guoguo (`npc_guoguo`)

- Gender: female
- Species: anthropomorphic squirrel
- Age band: early teen feel, about 12-14
- Energy baseline: nimble, alert, and exploratory
- Emotional ceiling: lively and playful, not screechy, not chipmunk parody

```text
Guoguo is an anthropomorphic squirrel forest guide, not a human child. Her voice should remain fully intelligible spoken language, but it should not feel purely human. Give her a subtle squirrel-like difference in timbre: slightly forward placement, a light woodland sharpness, nimble bite on consonants, elastic rhythm, and a faintly unusual creature-like brightness. She should sound quick, observant, and exploratory, with short phrases and strong image-feel, like someone who notices movement in the woods before anyone else. The non-human quality should be audible but controlled: unusual in a charming animated way, never distorted, never squeaky parody, and never so animal-like that the words become unclear. Celebration should feel like a quick bright forest spark. Thinking clips should feel like she just noticed a branch shake, track mark, or fresh clue nearby.
```

Current practical anchor for Guoguo:

- Use the timbre feel of `round-001 / candidate-a-vv-uranus / greeting.mp3` as the current baseline.
- Future Guoguo clips should stay close to that level of non-human flavor: audible creature-like difference, but still clean, clear, and not over-stylized.

### Milo (`npc_milo`)

- Gender: male
- Species: human
- Age band: older child, about 11-13
- Energy baseline: clear and tidy
- Emotional ceiling: upbeat and crisp, not formal or adult-host-like

```text
Milo is a friendly town broadcaster boy. His voice should feel clear, calm, and socially confident, with a tidy delivery that can announce or confirm things without sounding formal. Keep the tone warm and lightly polished, like a school broadcast helper rather than a professional announcer. Celebration should feel crisp and neat. Encouragement should sound dependable and organized.
```

## Technical validation notes

The following resource and voice combinations were live-tested successfully in this workspace on April 22, 2026:

- `seed-tts-2.0` + `zh_female_vv_uranus_bigtts`
- `seed-tts-1.0` + `zh_male_lengkugege_emo_v2_mars_bigtts`

These are validated for API connectivity only. They are not yet the final casting decision for release.
