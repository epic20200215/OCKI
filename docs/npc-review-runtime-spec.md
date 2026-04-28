# NPC Review -> Runtime Spec

This document defines how OCKI NPC review source renders become release-facing runtime portrait assets.
It is the operational spec for turning `assets/.generated-cache/review/*_source.png` into review outputs and then into final files under `assets/images/generated/...`.

## Scope

- NPC avatar portraits
- NPC dialogue half-body portraits
- Current focus: dialogue review crops built from approved source renders

## Source And Output Paths

- Review source cache: `assets/.generated-cache/review/*_source.png`
- Review output cache: `assets/.generated-cache/review/*_review.png`
- Runtime avatar output: `assets/images/generated/common/npcs/npc_<id>.png`
- Runtime dialogue output: `assets/images/generated/common/npc-dialogue/npc_<id>/<expression>.png`

## Runtime Targets

- Avatar portrait:
  `512x512`, transparent PNG, centered visual weight, natural lower crop, readable at small size
- Dialogue portrait:
  `768x1152`, transparent PNG, half-body, rectangular layout, straight lower crop, horizontally mirror-safe

## Review Pipeline

For dialogue portraits, the review image is not a raw resize of the source render.
The pipeline is:

1. Use the white-background source render from review cache.
2. Remove the background to produce a real transparent subject.
3. Remove tiny detached foreground islands and residue.
4. Apply a straight lower cutoff to avoid rounded badge-like bottoms.
5. Trim transparent bounds with a small breathing margin.
6. Resize and place the cleaned subject into a `768x1152` transparent canvas.
7. Export the deterministic review PNG used for approval.

The implementation lives in:

- `scripts/generated-art-cutout.mjs`
- `scripts/generate-review-art.mjs`

## Dialogue Crop Rules

- Framing must read as mid-torso half-body, not giant-head close-up and not waist-up/full-body.
- The full head silhouette, both outer ear or hair edges, shoulders, and key accessories must remain fully inside frame.
- Important contours must not touch the left, right, or top edge.
- The bottom edge must read as a clean straight horizontal crop suitable for dialogue UI.
- Different expressions for the same NPC must keep the same head size, shoulder scale, crop depth, and bottom line.
- Review output must preserve enough torso to show the costume cue that identifies the NPC.
- The portrait must still support horizontal mirroring in runtime layouts.

## Review Tuning Fields

Dialogue review placement is controlled by fields already supported in `assets/generated-asset-specs.json`:

- `reviewFrameWidthRatio`
  Caps usable width inside the `768x1152` canvas.
- `reviewMaxHeightRatio`
  Legacy max-height ratio for older specs.
- `reviewBottomPaddingRatio`
  Legacy bottom padding ratio for older specs.
- `reviewOffsetX`
  Horizontal placement adjustment after centering.
- `reviewStraightBottomRatio`
  Controls where the source cutout is flattened into a straight lower crop.
- `reviewTargetContentHeight`
  Preferred absolute subject height inside the runtime canvas.
- `reviewTargetBottomGap`
  Preferred absolute transparent gap between subject bottom and canvas bottom.

## Recommended Standard For New Dialogue NPCs

Prefer the absolute-height placement path over the older ratio-only path because it is easier to stabilize across expressions.

Recommended baseline for new dialogue half-body NPCs:

- `reviewFrameWidthRatio`: start near `0.84`
- `reviewStraightBottomRatio`: start near `0.90`
- `reviewTargetContentHeight`: start near `840` to `864`
- `reviewTargetBottomGap`: start near `53` to `56`
- `reviewOffsetX`: default `0`, then adjust only if the silhouette consistently leans

Use this as a starting point only.
If the source already has stable framing and the review crop still looks wrong, fix these fields instead of regenerating the source.

## Acceptance Checklist

- Species and identity read correctly at a glance.
- Expression matches the spec and does not drift into sadness or overacting.
- Head size and torso depth match the rest of the same NPC set.
- No clipping on ears, hair, hands, tail, scarf, cape, or notebook.
- Bottom edge is straight and sits cleanly on rectangular dialogue UI.
- Transparent edges are clean with no white residue, floating specks, or corner fragments.
- Runtime canvas remains mostly centered and mirror-safe.
- PNG size remains within release budget after final install.

## Decision Rules

- Good source, bad review crop:
  adjust review fields and regenerate review only.
- Source silhouette is already clipped or too close to the edge:
  regenerate the source; do not try to rescue it with scaling alone.
- One expression is approved and stable:
  use it as a reference image for the next expression of the same NPC.
- Review approved:
  copy the approved result into `assets/images/generated/...` and persist any accepted review fields into `assets/generated-asset-specs.json`.

## Local Review Command

When a source render already exists in review cache, reuse it locally without calling Ark again:

```powershell
node scripts/generate-review-art.mjs --source-id npc-dialogue-npc_maimai-default --use-existing-source
```

This is the preferred path for crop-tuning review work because it isolates framing from generation drift.
