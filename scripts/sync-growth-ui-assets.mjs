#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_ROOT = path.join(PROJECT_ROOT, "assets", ".generated-cache", "sources", "spirit素材图");
const OUTPUT_ROOT = path.join(PROJECT_ROOT, "assets", "images", "growth");

const DESIGN_SIZE = { width: 852, height: 1846 };
const TARGET_SIZE = { width: 1179, height: 2556 };

const GROWTH_SLICES = path.join(SOURCE_ROOT, "sliced", "成长页");

const ASSET_JOBS = [
  {
    sourceName: "成长页_001.png",
    outputName: "growth-ribbon-achievement.png",
    width: 451,
    height: 120,
    renderMode: "single",
  },
  {
    sourceName: "成长页_002.png",
    outputName: "growth-decor-sparkle.png",
    width: 78,
    height: 88,
    renderMode: "single",
  },
  {
    sourceName: "成长页_003.png",
    outputName: "growth-ribbon-streak.png",
    width: 451,
    height: 120,
    renderMode: "single",
  },
  {
    sourceName: "成长页_004.png",
    outputName: "growth-ribbon-rank.png",
    width: 451,
    height: 120,
    renderMode: "single",
  },
  {
    sourceName: "成长页_005.png",
    outputName: "growth-rank-panel-bg.png",
    width: 1058,
    height: 591,
    renderMode: "nine-slice-xy",
    capInsets: { top: 40, right: 40, bottom: 40, left: 40 },
  },
  {
    sourceName: "成长页_006.png",
    outputName: "growth-arrow-left.png",
    width: 59,
    height: 91,
    renderMode: "single",
  },
  {
    sourceName: "成长页_007.png",
    outputName: "growth-arrow-right.png",
    width: 59,
    height: 91,
    renderMode: "single",
  },
  {
    sourceName: "成长页_008.png",
    outputName: "growth-progress-track-large.png",
    width: 524,
    height: 73,
    renderMode: "nine-slice-x",
    capInsets: { top: 18, right: 26, bottom: 18, left: 26 },
  },
  {
    sourceName: "成长页_009.png",
    outputName: "growth-progress-fill-large.png",
    width: 296,
    height: 57,
    renderMode: "nine-slice-x",
    capInsets: { top: 16, right: 22, bottom: 16, left: 22 },
  },
  {
    sourceName: "成长页_010.png",
    outputName: "growth-star-filled.png",
    width: 92,
    height: 92,
    renderMode: "single",
  },
  {
    sourceName: "成长页_011.png",
    outputName: "growth-star-empty.png",
    width: 92,
    height: 92,
    renderMode: "single",
  },
  {
    sourceName: "成长页_012.png",
    outputName: "growth-pager-dot-active.png",
    width: 49,
    height: 50,
    renderMode: "single",
  },
  {
    sourceName: "成长页_013.png",
    outputName: "growth-pager-dot-idle.png",
    width: 49,
    height: 50,
    renderMode: "single",
  },
  {
    sourceName: "成长页_014.png",
    outputName: "growth-shield-fill-button-idle.png",
    width: 413,
    height: 158,
    renderMode: "nine-slice-xy",
    capInsets: { top: 24, right: 24, bottom: 24, left: 24 },
    states: ["idle"],
  },
  {
    sourceName: "成长页_015.png",
    outputName: "growth-flame-small-active.png",
    width: 74,
    height: 95,
    renderMode: "single",
  },
  {
    sourceName: "成长页_016.png",
    outputName: "growth-flame-small-idle.png",
    width: 74,
    height: 95,
    renderMode: "single",
  },
  {
    sourceName: "成长页_017.png",
    outputName: "growth-flame-large-active.png",
    width: 164,
    height: 201,
    renderMode: "single",
  },
  {
    sourceName: "成长页_018.png",
    outputName: "growth-section-paper-bg-shared.png",
    width: 1056,
    height: 745,
    renderMode: "nine-slice-xy",
    capInsets: { top: 40, right: 40, bottom: 40, left: 40 },
    sharedUsage: ["streak-section-bg", "achievement-section-bg"],
  },
  {
    sourceName: "成长页_019.png",
    outputName: "growth-gem.png",
    width: 82,
    height: 102,
    renderMode: "single",
  },
  {
    sourceName: "成长页_020.png",
    outputName: "growth-shield-fill-button-active.png",
    width: 413,
    height: 157,
    renderMode: "nine-slice-xy",
    capInsets: { top: 22, right: 22, bottom: 22, left: 22 },
    states: ["active"],
  },
  {
    sourceName: "成长页_021.png",
    outputName: "growth-shield-active.png",
    width: 185,
    height: 225,
    renderMode: "single",
  },
  {
    sourceName: "成长页_022.png",
    outputName: "growth-shield-idle.png",
    width: 185,
    height: 225,
    renderMode: "single",
  },
  {
    sourceName: "成长页_023.png",
    outputName: "growth-calendar-panel-bg.png",
    width: 589,
    height: 378,
    renderMode: "nine-slice-xy",
    capInsets: { top: 34, right: 30, bottom: 30, left: 30 },
  },
  {
    sourceName: "成长页_024.png",
    outputName: "growth-calendar-day-focus.png",
    width: 129,
    height: 199,
    renderMode: "nine-slice-xy",
    capInsets: { top: 24, right: 24, bottom: 24, left: 24 },
    sharedUsage: ["calendar-today-focus"],
  },
  {
    sourceName: "成长页_025.png",
    outputName: "growth-achievement-card-bg.png",
    width: 239,
    height: 385,
    renderMode: "nine-slice-xy",
    capInsets: { top: 28, right: 22, bottom: 28, left: 22 },
  },
  {
    sourceName: "成长页_026.png",
    outputName: "growth-button-small-cta.png",
    width: 234,
    height: 103,
    renderMode: "nine-slice-xy",
    capInsets: { top: 20, right: 20, bottom: 20, left: 20 },
  },
  {
    sourceName: "成长页_027.png",
    outputName: "growth-equipment-panel-bg.png",
    width: 920,
    height: 188,
    renderMode: "nine-slice-xy",
    capInsets: { top: 26, right: 26, bottom: 26, left: 26 },
  },
  {
    sourceName: "成长页_028.png",
    outputName: "growth-progress-track-mini.png",
    width: 177,
    height: 33,
    renderMode: "nine-slice-x",
    capInsets: { top: 8, right: 14, bottom: 8, left: 14 },
  },
  {
    sourceName: "成长页_029.png",
    outputName: "growth-progress-fill-mini.png",
    width: 130,
    height: 33,
    renderMode: "nine-slice-x",
    capInsets: { top: 8, right: 12, bottom: 8, left: 12 },
  },
];

async function readMetadata(filePath) {
  try {
    return await sharp(filePath).metadata();
  } catch {
    return null;
  }
}

async function exportExact(sourcePath, outputPath, width, height) {
  await sharp(sourcePath)
    .resize(width, height, {
      fit: "fill",
      kernel: sharp.kernel.lanczos3,
    })
    .png({
      compressionLevel: 9,
      effort: 10,
      adaptiveFiltering: true,
    })
    .toFile(outputPath);
}

async function main() {
  await fs.mkdir(OUTPUT_ROOT, { recursive: true });

  const manifest = {
    designSize: DESIGN_SIZE,
    targetSize: TARGET_SIZE,
    widthRatio: TARGET_SIZE.width / DESIGN_SIZE.width,
    heightRatio: TARGET_SIZE.height / DESIGN_SIZE.height,
    assets: [],
    aliases: [
      {
        alias: "growth-streak-section-bg.png",
        source: "growth-section-paper-bg-shared.png",
      },
      {
        alias: "growth-achievement-section-bg.png",
        source: "growth-section-paper-bg-shared.png",
      },
      {
        alias: "growth-calendar-today-focus.png",
        source: "growth-calendar-day-focus.png",
      },
    ],
  };

  for (const job of ASSET_JOBS) {
    const sourcePath = path.join(GROWTH_SLICES, job.sourceName);
    const outputPath = path.join(OUTPUT_ROOT, job.outputName);

    await exportExact(sourcePath, outputPath, job.width, job.height);
    const meta = await readMetadata(outputPath);

    manifest.assets.push({
      outputName: job.outputName,
      source: job.sourceName,
      renderMode: job.renderMode,
      capInsets: job.capInsets ?? null,
      sharedUsage: job.sharedUsage ?? [],
      states: job.states ?? [],
      finalSize: `${meta?.width ?? job.width}x${meta?.height ?? job.height}`,
    });

    console.log(`${job.outputName}\t${meta?.width ?? job.width}x${meta?.height ?? job.height}\tfrom ${job.sourceName}`);
  }

  const manifestPath = path.join(OUTPUT_ROOT, "growth-ui-resolution-manifest.json");
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(`Manifest written to ${manifestPath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
