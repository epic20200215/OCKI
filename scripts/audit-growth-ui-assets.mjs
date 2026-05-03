#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GROWTH_DIR = path.join(PROJECT_ROOT, "assets", "images", "growth");

const SCREEN = {
  widthPx: 1179,
  heightPx: 2556,
};

const USED_ASSET_SPECS = [
  { file: "growth-ribbon-achievement.png", width: 451, height: 120 },
  { file: "growth-decor-sparkle.png", width: 78, height: 88 },
  { file: "growth-ribbon-streak.png", width: 451, height: 120 },
  { file: "growth-ribbon-rank.png", width: 451, height: 120 },
  { file: "growth-rank-panel-bg.png", width: 1058, height: 591, allowScreenOverflow: false },
  { file: "growth-arrow-left.png", width: 59, height: 91 },
  { file: "growth-arrow-right.png", width: 59, height: 91 },
  { file: "growth-progress-track-large.png", width: 524, height: 73 },
  { file: "growth-progress-fill-large.png", width: 296, height: 57 },
  { file: "growth-star-filled.png", width: 92, height: 92 },
  { file: "growth-star-empty.png", width: 92, height: 92 },
  { file: "growth-pager-dot-active.png", width: 49, height: 50 },
  { file: "growth-pager-dot-idle.png", width: 49, height: 50 },
  { file: "growth-shield-fill-button-idle.png", width: 413, height: 158 },
  { file: "growth-flame-small-active.png", width: 74, height: 95 },
  { file: "growth-flame-small-idle.png", width: 74, height: 95 },
  { file: "growth-flame-large-active.png", width: 164, height: 201 },
  { file: "growth-section-paper-bg-shared.png", width: 1056, height: 745, allowScreenOverflow: false },
  { file: "growth-gem.png", width: 82, height: 102 },
  { file: "growth-shield-fill-button-active.png", width: 413, height: 157 },
  { file: "growth-shield-active.png", width: 185, height: 225 },
  { file: "growth-shield-idle.png", width: 185, height: 225 },
  { file: "growth-calendar-panel-bg.png", width: 589, height: 378 },
  { file: "growth-calendar-day-focus.png", width: 129, height: 199 },
  { file: "growth-achievement-card-bg.png", width: 239, height: 385 },
  { file: "growth-button-small-cta.png", width: 234, height: 103 },
  { file: "growth-equipment-panel-bg.png", width: 920, height: 188, allowScreenOverflow: false },
  { file: "growth-progress-track-mini.png", width: 177, height: 33 },
  { file: "growth-progress-fill-mini.png", width: 130, height: 33 },
];

function formatSize(width, height) {
  return `${width}x${height}`;
}

async function auditOne(spec) {
  const filePath = path.join(GROWTH_DIR, spec.file);
  if (!fs.existsSync(filePath)) {
    return [{ level: "error", file: spec.file, message: "missing file" }];
  }

  const meta = await sharp(filePath).metadata();
  const issues = [];

  if (spec.allowScreenOverflow === false && meta.width > SCREEN.widthPx) {
    issues.push({
      level: "error",
      file: spec.file,
      message: `width exceeds screen: ${meta.width} > ${SCREEN.widthPx}`,
    });
  }

  if (spec.allowScreenOverflow === false && meta.height > SCREEN.heightPx) {
    issues.push({
      level: "error",
      file: spec.file,
      message: `height exceeds screen: ${meta.height} > ${SCREEN.heightPx}`,
    });
  }

  const widthRatio = meta.width / spec.width;
  const heightRatio = meta.height / spec.height;
  if (widthRatio < 0.98 || heightRatio < 0.98) {
    issues.push({
      level: "error",
      file: spec.file,
      message: `undersized for render box, actual=${formatSize(meta.width, meta.height)} expected=${formatSize(spec.width, spec.height)}`,
    });
  }

  if (widthRatio > 1.03 || heightRatio > 1.03) {
    issues.push({
      level: "error",
      file: spec.file,
      message: `oversized for render box, actual=${formatSize(meta.width, meta.height)} expected=${formatSize(spec.width, spec.height)}`,
    });
  }

  return issues;
}

async function main() {
  const specsByFile = new Map(USED_ASSET_SPECS.map((item) => [item.file, item]));
  const allFiles = fs
    .readdirSync(GROWTH_DIR)
    .filter((name) => name.endsWith(".png"))
    .sort();

  const issues = [];
  for (const spec of USED_ASSET_SPECS) {
    issues.push(...(await auditOne(spec)));
  }

  const unused = allFiles.filter((file) => !specsByFile.has(file));
  for (const file of unused) {
    issues.push({
      level: "error",
      file,
      message: "unused asset in growth directory",
    });
  }

  if (issues.length === 0) {
    console.log("GROWTH_UI_ASSET_AUDIT OK");
    return;
  }

  for (const issue of issues) {
    console.log(`[${issue.level}] ${issue.file} - ${issue.message}`);
  }
  process.exit(1);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
