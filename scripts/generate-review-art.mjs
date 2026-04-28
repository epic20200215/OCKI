import { spawnSync } from "child_process";
import { mkdir } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import sharp from "sharp";

import { buildTransparentCutout } from "./generated-art-cutout.mjs";
import {
  expandGeneratedAssetSpecs,
  loadGeneratedAssetSpecs,
} from "./generated-art-specs.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");
const WORKSPACE_ROOT = path.resolve(PROJECT_ROOT, "..");
const REVIEW_DIR = path.join(PROJECT_ROOT, "assets", ".generated-cache", "review");
const ARK_IMAGE_SCRIPT = path.join(WORKSPACE_ROOT, "tools", "doubao_seedream_image_gen.py");
const DEFAULT_PYTHON = path.join(
  WORKSPACE_ROOT,
  "tools",
  "comfyui",
  ".venv",
  "Scripts",
  "python.exe"
);
const ALPHA_BOUNDARY_THRESHOLD = 16;

function getArgs(flag) {
  const values = [];
  for (let index = 0; index < process.argv.length; index += 1) {
    if (process.argv[index] === flag) {
      const next = process.argv[index + 1];
      if (next && !next.startsWith("--")) {
        values.push(next);
      }
    }
  }
  return values;
}

function hasFlag(flag) {
  return process.argv.includes(flag);
}

function parseSize(size) {
  const match = /^(\d+)x(\d+)$/i.exec(String(size ?? "").trim());
  if (!match) {
    return null;
  }
  return {
    width: Number.parseInt(match[1], 10),
    height: Number.parseInt(match[2], 10),
  };
}

function stringifySize(width, height) {
  return `${Math.round(width)}x${Math.round(height)}`;
}

function resolveArkRequestSize(size) {
  const parsed = parseSize(size);
  if (!parsed) {
    return size;
  }

  const minimumPixels = 3686400;
  const currentPixels = parsed.width * parsed.height;
  if (currentPixels >= minimumPixels) {
    return size;
  }

  const scale = Math.sqrt(minimumPixels / currentPixels);
  return stringifySize(parsed.width * scale, parsed.height * scale);
}

function rgba(hex) {
  const raw = hex.length === 7 ? `${hex.slice(1)}ff` : hex.slice(1);
  return {
    r: Number.parseInt(raw.slice(0, 2), 16),
    g: Number.parseInt(raw.slice(2, 4), 16),
    b: Number.parseInt(raw.slice(4, 6), 16),
    alpha: Number.parseInt(raw.slice(6, 8), 16) / 255,
  };
}

async function trimTransparentPlacement(buffer) {
  const { data, info } = await sharp(buffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha < ALPHA_BOUNDARY_THRESHOLD) {
        continue;
      }
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < minX || maxY < minY) {
    return buffer;
  }

  return sharp(buffer)
    .extract({
      left: minX,
      top: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
    })
    .png()
    .toBuffer();
}

async function getAlphaBounds(buffer) {
  const { data, info } = await sharp(buffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha < ALPHA_BOUNDARY_THRESHOLD) {
        continue;
      }
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < minX || maxY < minY) {
    return null;
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
    bottomGap: height - 1 - maxY,
  };
}

async function normalizeCanvasBottomGap(canvasBuffer, derived, targetBottomGap) {
  if (typeof targetBottomGap !== "number") {
    return canvasBuffer;
  }

  const bounds = await getAlphaBounds(canvasBuffer);
  if (!bounds) {
    return canvasBuffer;
  }

  if (bounds.bottomGap === targetBottomGap) {
    return canvasBuffer;
  }

  const subjectBuffer = await trimTransparentPlacement(canvasBuffer);
  const subjectMeta = await sharp(subjectBuffer).metadata();
  const left = Math.max(
    0,
    Math.min(
      derived.width - (subjectMeta.width ?? derived.width),
      Math.round((derived.width - (subjectMeta.width ?? derived.width)) / 2)
    )
  );
  const top = Math.max(
    0,
    derived.height - targetBottomGap - (subjectMeta.height ?? derived.height)
  );

  return sharp({
    create: {
      width: derived.width,
      height: derived.height,
      channels: 4,
      background: rgba(derived.background),
    },
  })
    .composite([{ input: subjectBuffer, left, top }])
    .png()
    .toBuffer();
}

async function renderDialogueCanvas(characterBuffer, derived, left, top, targetBottomGap) {
  let compositeTop = top;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const canvasBuffer = await sharp({
      create: {
        width: derived.width,
        height: derived.height,
        channels: 4,
        background: rgba(derived.background),
      },
    })
      .composite([{ input: characterBuffer, left, top: compositeTop }])
      .png()
      .toBuffer();

    const bounds = await getAlphaBounds(canvasBuffer);
    if (!bounds || typeof targetBottomGap !== "number") {
      return canvasBuffer;
    }

    const delta = targetBottomGap - bounds.bottomGap;
    if (delta === 0) {
      return normalizeCanvasBottomGap(canvasBuffer, derived, targetBottomGap);
    }

    const nextTop = Math.max(
      0,
      Math.min(derived.height - bounds.height, compositeTop - delta)
    );

    if (nextTop === compositeTop) {
      return normalizeCanvasBottomGap(canvasBuffer, derived, targetBottomGap);
    }

    compositeTop = nextTop;
  }

  const canvasBuffer = await sharp({
    create: {
      width: derived.width,
      height: derived.height,
      channels: 4,
      background: rgba(derived.background),
    },
  })
    .composite([{ input: characterBuffer, left, top: compositeTop }])
    .png()
    .toBuffer();

  return normalizeCanvasBottomGap(canvasBuffer, derived, targetBottomGap);
}

function tagFor(sourceId) {
  return String(sourceId).replace(/[^a-z0-9_-]+/gi, "_");
}

function pythonExe() {
  return process.env.OCKI_OPENAI_IMAGE_PYTHON || DEFAULT_PYTHON;
}

function runArkGeneration(source, outPath) {
  const args = [
    ARK_IMAGE_SCRIPT,
    source.prompt,
    "--out",
    outPath,
    "--size",
    resolveArkRequestSize(source.size),
    "--quality",
    source.quality,
    "--background",
    source.background,
    "--format",
    source.format,
    "--model",
    source.preferredModel ?? "doubao-seedream-4.5",
    "--response-format",
    "b64_json",
  ];

  for (const imagePath of source.referenceImages ?? []) {
    args.push("--image", path.join(WORKSPACE_ROOT, imagePath));
  }

  const result = spawnSync(pythonExe(), args, {
    cwd: WORKSPACE_ROOT,
    stdio: "inherit",
    env: process.env,
  });

  if (result.status !== 0) {
    throw new Error(`Image generation failed for ${source.id}`);
  }
}

async function writeDialogueReview(sourcePath, outputPath, derived) {
  const subjectBuffer = await (
    await buildTransparentCutout(sourcePath, {
      straightBottomRatio: derived.reviewStraightBottomRatio ?? 0.95,
      keepLargestComponentOnly: true,
    })
  )
    .png()
    .toBuffer();

  if (typeof derived.reviewTargetContentHeight === "number") {
    const targetHeight = Math.round(derived.reviewTargetContentHeight);
    const targetBottomGap = Math.round(
      derived.reviewTargetBottomGap ?? derived.height * 0.06
    );
    let characterBuffer = await sharp(subjectBuffer)
      .resize({ height: targetHeight, fit: "inside" })
      .png()
      .toBuffer();
    let resizedMeta = await sharp(characterBuffer).metadata();
    const maxWidth = Math.round(
      derived.width * (derived.reviewFrameWidthRatio ?? 0.84)
    );

    if ((resizedMeta.width ?? 0) > maxWidth) {
      characterBuffer = await sharp(subjectBuffer)
        .resize({ width: maxWidth, fit: "inside" })
        .png()
        .toBuffer();
      resizedMeta = await sharp(characterBuffer).metadata();
    }

    characterBuffer = await trimTransparentPlacement(characterBuffer);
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

    const canvasBuffer = await renderDialogueCanvas(
      characterBuffer,
      derived,
      left,
      top,
      targetBottomGap
    );

    await sharp(canvasBuffer)
      .png({
        compressionLevel: 8,
        effort: 8,
      })
      .toFile(outputPath);
    return;
  }

  const frameWidth = Math.round(
    derived.width * (derived.reviewFrameWidthRatio ?? 0.78)
  );
  const maxFrameHeight = Math.round(
    derived.height * (derived.reviewMaxHeightRatio ?? 0.84)
  );
  const bottomPadding = Math.round(
    derived.height * (derived.reviewBottomPaddingRatio ?? 0.06)
  );

  let resized = sharp(subjectBuffer).resize({ width: frameWidth, fit: "inside" });
  let resizedMeta = await resized.metadata();

  if ((resizedMeta.height ?? 0) > maxFrameHeight) {
    resized = sharp(subjectBuffer).resize({
      width: frameWidth,
      height: maxFrameHeight,
      fit: "inside",
    });
    resizedMeta = await resized.metadata();
  }

  const characterBuffer = await resized.png().toBuffer();
  const trimmedCharacterBuffer = await trimTransparentPlacement(characterBuffer);
  resizedMeta = await sharp(trimmedCharacterBuffer).metadata();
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
    derived.height - bottomPadding - (resizedMeta.height ?? derived.height)
  );

  const canvasBuffer = await renderDialogueCanvas(
    trimmedCharacterBuffer,
    derived,
    left,
    top,
    bottomPadding
  );

  await sharp(canvasBuffer)
    .png({
      compressionLevel: 8,
      effort: 8,
    })
    .toFile(outputPath);
}

async function writePortraitReview(sourcePath, outputPath, derived) {
  const basePipeline = await buildTransparentCutout(sourcePath, {
    keepLargestComponentOnly: true,
  });
  const outputBuffer = await basePipeline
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
    .toBuffer();

  await sharp(await trimTransparentPlacement(outputBuffer))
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
  const sourceIds = getArgs("--source-id");
  const useExistingSource = hasFlag("--use-existing-source");
  if (!sourceIds.length) {
    throw new Error(
      "Usage: node scripts/generate-review-art.mjs --source-id <id> [--source-id <id>...] [--use-existing-source]"
    );
  }

  const specs = await loadGeneratedAssetSpecs();
  const entries = expandGeneratedAssetSpecs(specs);
  const bySourceId = new Map(entries.map((entry) => [entry.source.id, entry]));

  await mkdir(REVIEW_DIR, { recursive: true });

  for (const sourceId of sourceIds) {
    const entry = bySourceId.get(sourceId);
    if (!entry) {
      throw new Error(`Unknown source id: ${sourceId}`);
    }

    const tag = tagFor(sourceId);
    const sourceOutput = path.join(REVIEW_DIR, `${tag}_source.png`);
    const reviewOutput = path.join(REVIEW_DIR, `${tag}_review.png`);

    if (useExistingSource) {
      console.log(`[review] reusing ${sourceOutput}`);
    } else {
      console.log(`[review] generating ${sourceId}`);
      runArkGeneration(entry.source, sourceOutput);
    }

    try {
      await sharp(sourceOutput).metadata();
    } catch {
      throw new Error(
        `Source image missing for ${sourceId}: ${sourceOutput}. Generate it first or remove --use-existing-source.`
      );
    }

    if (entry.meta.kind === "npcDialoguePortrait") {
      await writeDialogueReview(sourceOutput, reviewOutput, entry.derived);
    } else if (entry.meta.kind === "npcPortrait") {
      await writePortraitReview(sourceOutput, reviewOutput, entry.derived);
    } else {
      throw new Error(`Unsupported review profile for ${sourceId}`);
    }

    console.log(`[review] wrote ${reviewOutput}`);
  }
}

main().catch((error) => {
  console.error(`[review] ${error.message}`);
  process.exit(1);
});
