import path from "path";
import sharp from "sharp";

import { buildTransparentCutout } from "./generated-art-cutout.mjs";
import {
  expandGeneratedAssetSpecs,
  loadGeneratedAssetSpecs,
} from "./generated-art-specs.mjs";

const PROJECT_ROOT = path.resolve(import.meta.dirname, "..");
const REVIEW_DIR = path.join(PROJECT_ROOT, "assets", ".generated-cache", "review");

const MILO_SOURCE_IDS = [
  "npc-npc_milo",
  "npc-dialogue-npc_milo-default",
  "npc-dialogue-npc_milo-concerned",
  "npc-dialogue-npc_milo-celebrate",
];

const OUTLINE_COLOR = { r: 93, g: 58, b: 50, alpha: 1 };
const OUTLINE_THRESHOLD = 118;
const OUTLINE_RADIUS = 1;

function rgba(hex) {
  const raw = hex.length === 7 ? `${hex.slice(1)}ff` : hex.slice(1);
  return {
    r: Number.parseInt(raw.slice(0, 2), 16),
    g: Number.parseInt(raw.slice(2, 4), 16),
    b: Number.parseInt(raw.slice(4, 6), 16),
    alpha: Number.parseInt(raw.slice(6, 8), 16) / 255,
  };
}

function tagFor(sourceId) {
  return String(sourceId).replace(/[^a-z0-9_-]+/gi, "_");
}

function buildDilatedMask(mask, width, height, radius) {
  const dilated = new Uint8Array(mask.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let on = 0;
      for (let dy = -radius; dy <= radius && !on; dy += 1) {
        const yy = y + dy;
        if (yy < 0 || yy >= height) {
          continue;
        }
        for (let dx = -radius; dx <= radius; dx += 1) {
          const xx = x + dx;
          if (xx < 0 || xx >= width) {
            continue;
          }
          if (mask[yy * width + xx]) {
            on = 1;
            break;
          }
        }
      }
      dilated[y * width + x] = on;
    }
  }
  return dilated;
}

async function thickenOutline(inputBuffer) {
  const image = sharp(inputBuffer);
  const metadata = await image.metadata();
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;
  const rgbaBuffer = await image.ensureAlpha().raw().toBuffer();
  const lineMask = new Uint8Array(width * height);

  for (let index = 0; index < width * height; index += 1) {
    const offset = index * 4;
    const alpha = rgbaBuffer[offset + 3];
    if (alpha < 16) {
      continue;
    }
    const r = rgbaBuffer[offset];
    const g = rgbaBuffer[offset + 1];
    const b = rgbaBuffer[offset + 2];
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (luminance <= OUTLINE_THRESHOLD) {
      lineMask[index] = 1;
    }
  }

  const dilatedMask = buildDilatedMask(lineMask, width, height, OUTLINE_RADIUS);
  const outlineBuffer = Buffer.alloc(width * height * 4);

  for (let index = 0; index < width * height; index += 1) {
    if (!dilatedMask[index] || lineMask[index]) {
      continue;
    }
    const offset = index * 4;
    outlineBuffer[offset] = OUTLINE_COLOR.r;
    outlineBuffer[offset + 1] = OUTLINE_COLOR.g;
    outlineBuffer[offset + 2] = OUTLINE_COLOR.b;
    outlineBuffer[offset + 3] = 255;
  }

  return sharp({
    raw: { width, height, channels: 4 },
    create: undefined,
  });
}

async function buildOutlinedCutout(sourcePath, straightBottomRatio) {
  const baseBuffer = await (
    await buildTransparentCutout(sourcePath, {
      straightBottomRatio,
    })
  )
    .png()
    .toBuffer();

  const base = sharp(baseBuffer);
  const metadata = await base.metadata();
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;
  const rgbaBuffer = await base.ensureAlpha().raw().toBuffer();
  const lineMask = new Uint8Array(width * height);

  for (let index = 0; index < width * height; index += 1) {
    const offset = index * 4;
    const alpha = rgbaBuffer[offset + 3];
    if (alpha < 16) {
      continue;
    }
    const r = rgbaBuffer[offset];
    const g = rgbaBuffer[offset + 1];
    const b = rgbaBuffer[offset + 2];
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (luminance <= OUTLINE_THRESHOLD) {
      lineMask[index] = 1;
    }
  }

  const dilatedMask = buildDilatedMask(lineMask, width, height, OUTLINE_RADIUS);
  const outlineBuffer = Buffer.alloc(width * height * 4);

  for (let index = 0; index < width * height; index += 1) {
    if (!dilatedMask[index] || lineMask[index]) {
      continue;
    }
    const offset = index * 4;
    outlineBuffer[offset] = OUTLINE_COLOR.r;
    outlineBuffer[offset + 1] = OUTLINE_COLOR.g;
    outlineBuffer[offset + 2] = OUTLINE_COLOR.b;
    outlineBuffer[offset + 3] = 255;
  }

  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: outlineBuffer,
        raw: { width, height, channels: 4 },
      },
      { input: baseBuffer },
    ])
    .png()
    .toBuffer();
}

async function writeDialogueReview(subjectBuffer, outputPath, derived) {
  const targetHeight = Math.round(derived.reviewTargetContentHeight ?? 840);
  const targetBottomGap = Math.round(derived.reviewTargetBottomGap ?? 56);

  let resized = sharp(subjectBuffer).resize({ height: targetHeight, fit: "inside" });
  let resizedMeta = await resized.metadata();
  const maxWidth = Math.round(derived.width * (derived.reviewFrameWidthRatio ?? 0.84));

  if ((resizedMeta.width ?? 0) > maxWidth) {
    resized = sharp(subjectBuffer).resize({ width: maxWidth, fit: "inside" });
    resizedMeta = await resized.metadata();
  }

  const characterBuffer = await resized.png().toBuffer();
  resizedMeta = await sharp(characterBuffer).metadata();
  const left = Math.max(
    0,
    Math.min(
      derived.width - (resizedMeta.width ?? derived.width),
      Math.round((derived.width - (resizedMeta.width ?? derived.width)) / 2) +
        (derived.reviewOffsetX ?? 0)
    )
  );
  const top = Math.max(
    0,
    derived.height - targetBottomGap - (resizedMeta.height ?? derived.height)
  );

  await sharp({
    create: {
      width: derived.width,
      height: derived.height,
      channels: 4,
      background: rgba(derived.background),
    },
  })
    .composite([{ input: characterBuffer, left, top }])
    .png({
      compressionLevel: 8,
      effort: 8,
      palette: true,
      quality: 92,
      colors: 224,
    })
    .toFile(outputPath);
}

async function writePortraitReview(subjectBuffer, outputPath, derived) {
  await sharp(subjectBuffer)
    .resize(derived.width, derived.height, {
      fit: "contain",
      background: rgba(derived.background),
    })
    .png({
      compressionLevel: 8,
      effort: 8,
      palette: true,
      quality: 90,
      colors: 192,
    })
    .toFile(outputPath);
}

async function main() {
  const specs = await loadGeneratedAssetSpecs();
  const entries = expandGeneratedAssetSpecs(specs);
  const bySourceId = new Map(entries.map((entry) => [entry.source.id, entry]));

  for (const sourceId of MILO_SOURCE_IDS) {
    const entry = bySourceId.get(sourceId);
    if (!entry) {
      throw new Error(`Unknown Milo source id: ${sourceId}`);
    }

    const sourcePath = path.join(REVIEW_DIR, `${tagFor(sourceId)}_source.png`);
    const outputPath = path.join(REVIEW_DIR, `${tagFor(sourceId)}_review.png`);
    const outlinedCutout = await buildOutlinedCutout(
      sourcePath,
      entry.derived.reviewStraightBottomRatio ?? 0.95
    );

    if (entry.meta.kind === "npcDialoguePortrait") {
      await writeDialogueReview(outlinedCutout, outputPath, entry.derived);
    } else if (entry.meta.kind === "npcPortrait") {
      await writePortraitReview(outlinedCutout, outputPath, entry.derived);
    } else {
      throw new Error(`Unsupported Milo review kind for ${sourceId}`);
    }

    console.log(`[milo-review] wrote ${outputPath}`);
  }
}

main().catch((error) => {
  console.error(`[milo-review] ${error.message}`);
  process.exit(1);
});
