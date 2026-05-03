#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOME_DIR = path.join(PROJECT_ROOT, "assets", "images", "home");

const SCREEN = {
  widthPx: 1179,
  heightPx: 2556,
};

const USED_ASSET_SPECS = [
  { file: "home-background.png", fit: "stretch", width: 1179, height: 2556, allowScreenOverflow: false },
  { file: "mission-paper-stack.png", fit: "stretch", width: 1179, height: 1944, maxOversizeRatio: 1.03, allowScreenOverflow: false },
  { file: "mission-paper-front.png", fit: "stretch", width: 960, height: 1803, maxOversizeRatio: 1.03 },
  { file: "mission-ribbon-main.png", fit: "stretch", width: 450, height: 135, maxOversizeRatio: 1.03 },
  { file: "mission-scene-photo.png", fit: "stretch", width: 510, height: 516, maxOversizeRatio: 1.03 },
  { file: "mission-region-tag.png", fit: "stretch", width: 429, height: 126, maxOversizeRatio: 1.03 },
  { file: "mission-reward-panel.png", fit: "stretch", width: 789, height: 192, maxOversizeRatio: 1.03 },
  { file: "mission-start-button.png", fit: "stretch", width: 735, height: 216, maxOversizeRatio: 1.03 },
  { file: "mission-title-underline.png", fit: "stretch", width: 780, height: 30, maxOversizeRatio: 1.03 },
  { file: "mission-publisher-card.png", fit: "stretch", width: 336, height: 165, maxOversizeRatio: 1.03 },
  { file: "mission-avatar-ring.png", fit: "stretch", width: 333, height: 333, maxOversizeRatio: 1.03 },
  { file: "decor-paperclip.png", fit: "stretch", width: 129, height: 231, maxOversizeRatio: 1.03 },
  { file: "decor-small-star.png", fit: "stretch", width: 72, height: 81, maxOversizeRatio: 1.03 },
  { file: "reward-clock.png", fit: "stretch", width: 117, height: 117, maxOversizeRatio: 1.03 },
  { file: "reward-shield.png", fit: "stretch", width: 138, height: 138, maxOversizeRatio: 1.03 },
  { file: "icon-energy.png", fit: "contain", boxWidth: 90, boxHeight: 90, maxOversizeRatio: 1.22 },
  { file: "icon-flame.png", fit: "contain", boxWidth: 87, boxHeight: 87, maxOversizeRatio: 1.22 },
  { file: "icon-gem.png", fit: "contain", boxWidth: 99, boxHeight: 99, maxOversizeRatio: 1.22 },
  { file: "icon-plus.png", fit: "contain", boxWidth: 72, boxHeight: 72, maxOversizeRatio: 1.18 },
  { file: "top-bar-frame.png", fit: "stretch", width: 1098, height: 216, maxOversizeRatio: 1.03, allowScreenOverflow: false },
  { file: "tabbar-bg.png", fit: "stretch", width: 1047, height: 267, maxOversizeRatio: 1.03, allowScreenOverflow: false },
  { file: "tab-active-bg.png", fit: "stretch", width: 240, height: 264, maxOversizeRatio: 1.03 },
  { file: "tab-home.png", fit: "stretch", width: 150, height: 162, maxOversizeRatio: 1.03 },
  { file: "tab-growth.png", fit: "stretch", width: 150, height: 150, maxOversizeRatio: 1.03 },
  { file: "tab-activity.png", fit: "stretch", width: 150, height: 162, maxOversizeRatio: 1.03 },
  { file: "tab-square.png", fit: "stretch", width: 150, height: 159, maxOversizeRatio: 1.03 },
  { file: "tab-creation.png", fit: "stretch", width: 150, height: 162, maxOversizeRatio: 1.03 },
  { file: "deco-signpost.png", fit: "stretch", width: 234, height: 360, maxOversizeRatio: 1.03 },
  { file: "deco-balloons.png", fit: "stretch", width: 204, height: 264, maxOversizeRatio: 1.03 },
  { file: "deco-grass.png", fit: "stretch", width: 375, height: 375, maxOversizeRatio: 1.03 },
];

function formatSize(width, height) {
  return `${width}x${height}`;
}

function containOccupancy(spec, meta) {
  const sourceAspect = meta.width / meta.height;
  const boxAspect = spec.boxWidth / spec.boxHeight;
  if (sourceAspect > boxAspect) {
    return {
      width: spec.boxWidth,
      height: spec.boxWidth / sourceAspect,
    };
  }

  return {
    width: spec.boxHeight * sourceAspect,
    height: spec.boxHeight,
  };
}

async function auditOne(spec) {
  const filePath = path.join(HOME_DIR, spec.file);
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

  if (spec.fit === "stretch") {
    const widthRatio = meta.width / spec.width;
    const heightRatio = meta.height / spec.height;
    if (widthRatio < 0.98 || heightRatio < 0.98) {
      issues.push({
        level: "error",
        file: spec.file,
        message: `undersized for render box, actual=${formatSize(meta.width, meta.height)} expected=${formatSize(spec.width, spec.height)}`,
      });
    }
    const maxOversizeRatio = spec.maxOversizeRatio ?? 1.1;
    if (widthRatio > maxOversizeRatio || heightRatio > maxOversizeRatio) {
      issues.push({
        level: "error",
        file: spec.file,
        message: `oversized for stretch render box, actual=${formatSize(meta.width, meta.height)} expected=${formatSize(spec.width, spec.height)}`,
      });
    }
  } else {
    const occupancy = containOccupancy(spec, meta);
    const widthRatio = meta.width / occupancy.width;
    const heightRatio = meta.height / occupancy.height;
    const minSharpRatio = 1.0;
    const maxOversizeRatio = spec.maxOversizeRatio ?? 1.25;
    if (widthRatio < minSharpRatio - 0.02 || heightRatio < minSharpRatio - 0.02) {
      issues.push({
        level: "error",
        file: spec.file,
        message: `undersized for contain render box, actual=${formatSize(meta.width, meta.height)} occupancy=${formatSize(Math.round(occupancy.width), Math.round(occupancy.height))}`,
      });
    }
    if (widthRatio > maxOversizeRatio || heightRatio > maxOversizeRatio) {
      issues.push({
        level: "error",
        file: spec.file,
        message: `oversized for contain render box, actual=${formatSize(meta.width, meta.height)} occupancy=${formatSize(Math.round(occupancy.width), Math.round(occupancy.height))}`,
      });
    }
  }

  return issues;
}

async function main() {
  const specsByFile = new Map(USED_ASSET_SPECS.map((item) => [item.file, item]));
  const allFiles = fs
    .readdirSync(HOME_DIR)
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
      message: "unused asset in home directory",
    });
  }

  if (issues.length === 0) {
    console.log("HOME_UI_ASSET_AUDIT OK");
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
