#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_ROOT = path.join(PROJECT_ROOT, "assets", ".generated-cache", "sources", "spirit素材图");
const OUTPUT_ROOT = path.join(PROJECT_ROOT, "assets", "images", "home");

const DESIGN_SIZE = { width: 852, height: 1847 };
const TARGET_SIZE = { width: 1179, height: 2556 };

const widthRatio = TARGET_SIZE.width / DESIGN_SIZE.width;
const heightRatio = TARGET_SIZE.height / DESIGN_SIZE.height;

const HOME_SLICES = path.join(SOURCE_ROOT, "sliced", "Home");
const TOP_SLICES = path.join(SOURCE_ROOT, "sliced", "top-bar-bottom-bar");
const DECO_SLICES = path.join(SOURCE_ROOT, "sliced", "Deco");
const BACKGROUND_SOURCE = path.join(SOURCE_ROOT, "source", "background.png");

/**
 * `mode` rules:
 * - exact: resize directly to width/height.
 * - contain-fixed: keep the exported canvas width/height fixed, but scale the artwork
 *   proportionally inside that canvas to avoid distortion.
 * - contain-box: trim transparent edge first, then scale by aspect-fit inside the render box,
 *   with a small oversize ratio for crispness.
 */
const ASSET_JOBS = [
  {
    type: "source",
    sourcePath: BACKGROUND_SOURCE,
    outputName: "home-background.png",
    width: TARGET_SIZE.width,
    height: TARGET_SIZE.height,
    mode: "exact",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_001.png",
    outputName: "mission-scene-photo.png",
    width: 510,
    height: 516,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_002.png",
    outputName: "mission-reward-panel.png",
    width: 789,
    height: 192,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_003.png",
    outputName: "reward-shield.png",
    width: 138,
    height: 138,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_004.png",
    outputName: "reward-clock.png",
    width: 117,
    height: 117,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_006.png",
    outputName: "mission-start-button.png",
    width: 735,
    height: 216,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_007.png",
    outputName: "mission-title-underline.png",
    width: 780,
    height: 30,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_008.png",
    outputName: "mission-paper-stack.png",
    width: 1179,
    height: 1944,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_009.png",
    outputName: "mission-paper-front.png",
    width: 960,
    height: 1803,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_010.png",
    outputName: "mission-ribbon-main.png",
    width: 450,
    height: 135,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_012.png",
    outputName: "decor-paperclip.png",
    width: 129,
    height: 231,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_013.png",
    outputName: "decor-small-star.png",
    width: 72,
    height: 81,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_014.png",
    outputName: "mission-avatar-ring.png",
    width: 333,
    height: 333,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_015.png",
    outputName: "mission-publisher-card.png",
    width: 336,
    height: 165,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: HOME_SLICES,
    sourceName: "Home_016.png",
    outputName: "mission-region-tag.png",
    width: 429,
    height: 126,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: TOP_SLICES,
    sourceName: "top-bar-bottom-bar_001.png",
    outputName: "top-bar-frame.png",
    width: 1098,
    height: 216,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: TOP_SLICES,
    sourceName: "top-bar-bottom-bar_003.png",
    outputName: "icon-energy.png",
    boxWidth: 90,
    boxHeight: 90,
    oversize: 1.18,
    mode: "contain-box",
  },
  {
    type: "slice",
    sourceRoot: TOP_SLICES,
    sourceName: "top-bar-bottom-bar_004.png",
    outputName: "icon-gem.png",
    boxWidth: 99,
    boxHeight: 99,
    oversize: 1.18,
    mode: "contain-box",
  },
  {
    type: "slice",
    sourceRoot: TOP_SLICES,
    sourceName: "top-bar-bottom-bar_005.png",
    outputName: "icon-flame.png",
    boxWidth: 87,
    boxHeight: 87,
    oversize: 1.18,
    mode: "contain-box",
  },
  {
    type: "slice",
    sourceRoot: TOP_SLICES,
    sourceName: "top-bar-bottom-bar_006.png",
    outputName: "icon-plus.png",
    boxWidth: 72,
    boxHeight: 72,
    oversize: 1.12,
    mode: "contain-box",
  },
  {
    type: "slice",
    sourceRoot: TOP_SLICES,
    sourceName: "top-bar-bottom-bar_002.png",
    outputName: "tab-active-bg.png",
    width: 240,
    height: 264,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: TOP_SLICES,
    sourceName: "top-bar-bottom-bar_008.png",
    outputName: "tabbar-bg.png",
    width: 1047,
    height: 267,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: TOP_SLICES,
    sourceName: "top-bar-bottom-bar_009.png",
    outputName: "tab-activity.png",
    width: 150,
    height: 162,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: TOP_SLICES,
    sourceName: "top-bar-bottom-bar_010.png",
    outputName: "tab-home.png",
    width: 150,
    height: 162,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: TOP_SLICES,
    sourceName: "top-bar-bottom-bar_011.png",
    outputName: "tab-growth.png",
    width: 150,
    height: 150,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: TOP_SLICES,
    sourceName: "top-bar-bottom-bar_012.png",
    outputName: "tab-creation.png",
    width: 150,
    height: 162,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: TOP_SLICES,
    sourceName: "top-bar-bottom-bar_013.png",
    outputName: "tab-square.png",
    width: 150,
    height: 159,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: DECO_SLICES,
    sourceName: "Deco_002.png",
    outputName: "deco-balloons.png",
    width: 204,
    height: 264,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: DECO_SLICES,
    sourceName: "Deco_001.png",
    outputName: "deco-signpost.png",
    width: 234,
    height: 360,
    mode: "contain-fixed",
  },
  {
    type: "slice",
    sourceRoot: DECO_SLICES,
    sourceName: "Deco_010.png",
    outputName: "deco-grass.png",
    width: 375,
    height: 375,
    mode: "contain-fixed",
  },
];

async function readMetadata(filePath) {
  try {
    return await sharp(filePath).metadata();
  } catch {
    return null;
  }
}

function rounded(value) {
  return Math.max(1, Math.round(value));
}

async function createPreparedSource(sourcePath, mode) {
  if (mode !== "contain-box" && mode !== "contain-fixed") {
    const meta = await sharp(sourcePath).metadata();
    return { input: sourcePath, meta };
  }

  const { data, info } = await sharp(sourcePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  let minX = info.width;
  let minY = info.height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const alpha = data[(y * info.width + x) * 4 + 3];
      if (alpha <= 0) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < minX || maxY < minY) {
    const meta = await sharp(sourcePath).metadata();
    return { input: sourcePath, meta };
  }

  const extracted = await sharp(sourcePath)
    .extract({
      left: minX,
      top: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
    })
    .png()
    .toBuffer();

  const meta = await sharp(extracted).metadata();
  return { input: extracted, meta };
}

function resolveContainBoxSize(sourceMeta, job) {
  const sourceAspect = sourceMeta.width / sourceMeta.height;
  const boxAspect = job.boxWidth / job.boxHeight;
  const oversize = job.oversize ?? 1.15;

  let renderWidth = job.boxWidth;
  let renderHeight = job.boxHeight;

  if (sourceAspect > boxAspect) {
    renderHeight = job.boxWidth / sourceAspect;
  } else {
    renderWidth = job.boxHeight * sourceAspect;
  }

  return {
    width: rounded(renderWidth * oversize),
    height: rounded(renderHeight * oversize),
  };
}

function resolveContainFixedSize(sourceMeta, targetWidth, targetHeight) {
  const sourceAspect = sourceMeta.width / sourceMeta.height;
  const targetAspect = targetWidth / targetHeight;

  if (sourceAspect > targetAspect) {
    return {
      width: targetWidth,
      height: rounded(targetWidth / sourceAspect),
    };
  }

  return {
    width: rounded(targetHeight * sourceAspect),
    height: targetHeight,
  };
}

async function resizeJob(job) {
  const sourcePath =
    job.type === "source" ? job.sourcePath : path.join(job.sourceRoot, job.sourceName);
  const outputPath = path.join(OUTPUT_ROOT, job.outputName);

  const prepared = await createPreparedSource(sourcePath, job.mode);
  const sourceMeta = prepared.meta;
  const currentMeta = await readMetadata(outputPath);

  let pipeline = sharp(prepared.input);
  let finalWidth = job.width;
  let finalHeight = job.height;

  if (job.mode === "exact") {
    pipeline = pipeline.resize(job.width, job.height, { fit: "fill" });
  } else if (job.mode === "contain-fixed") {
    const size = resolveContainFixedSize(sourceMeta, job.width, job.height);
    const resized = await sharp(prepared.input)
      .resize(size.width, size.height, { fit: "fill" })
      .png()
      .toBuffer();

    pipeline = sharp({
      create: {
        width: job.width,
        height: job.height,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    }).composite([
      {
        input: resized,
        left: Math.floor((job.width - size.width) / 2),
        top: Math.floor((job.height - size.height) / 2),
      },
    ]);
  } else if (job.mode === "contain-box") {
    const size = resolveContainBoxSize(sourceMeta, job);
    finalWidth = size.width;
    finalHeight = size.height;
    pipeline = pipeline.resize(finalWidth, finalHeight, { fit: "fill" });
  } else {
    throw new Error(`Unsupported mode: ${job.mode}`);
  }

  await pipeline
    .png({
      compressionLevel: 9,
      effort: 10,
      adaptiveFiltering: true,
    })
    .toFile(outputPath);

  return {
    outputName: job.outputName,
    source: path.basename(sourcePath),
    mode: job.mode,
    designMin:
      job.mode === "contain-box"
        ? `${job.boxWidth}x${job.boxHeight}`
        : `${job.width}x${job.height}`,
    finalSize: `${finalWidth}x${finalHeight}`,
  };
}

async function main() {
  await fs.mkdir(OUTPUT_ROOT, { recursive: true });

  const results = [];
  for (const job of ASSET_JOBS) {
    results.push(await resizeJob(job));
  }

  const manifestPath = path.join(OUTPUT_ROOT, "home-ui-resolution-manifest.json");
  await fs.writeFile(
    manifestPath,
    `${JSON.stringify(
      {
        designSize: DESIGN_SIZE,
        targetSize: TARGET_SIZE,
        widthRatio,
        heightRatio,
        assets: results,
      },
      null,
      2
    )}\n`,
    "utf8"
  );

  for (const item of results) {
    console.log(`${item.outputName}\t${item.finalSize}\tfrom ${item.source}`);
  }
  console.log(`Manifest written to ${manifestPath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
