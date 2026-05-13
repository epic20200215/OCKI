#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_ROOT = path.join(
  PROJECT_ROOT,
  "assets",
  ".generated-cache",
  "sources",
  "spirit素材图",
  "素材",
  "活动"
);
const REFERENCE_ROOT = path.join(
  PROJECT_ROOT,
  "assets",
  ".generated-cache",
  "sources",
  "spirit素材图"
);
const OUTPUT_ROOT = path.join(PROJECT_ROOT, "assets", "images", "activity");

const HEADER_SOURCE = path.join(SOURCE_ROOT, "排行榜.png");
const PANEL_SOURCE = path.join(SOURCE_ROOT, "背景板.png");
const PODIUM_SOURCE = path.join(SOURCE_ROOT, "已生成图像 3.png");
const PARTS_SOURCE = path.join(SOURCE_ROOT, "已生成图像 4.png");
const WEEK_EFFECT = path.join(REFERENCE_ROOT, "活动页效果图1-周排行.png");

const KEEP_FILES = new Set([
  "activity-gem-cluster.png",
  "activity-header-banner-v2.png",
  "activity-tab-active.png",
  "activity-tab-idle.png",
  "activity-trophy.png",
  "leaderboard-panel-v2.png",
  "leaderboard-row-highlight-v2.png",
  "podium-card-blue-v2.png",
  "podium-card-gold-v2.png",
  "podium-card-orange-v2.png",
  "rank-badge-1-v2.png",
  "rank-badge-2-v2.png",
  "rank-badge-3-v2.png",
  "reward-ribbon-v2-gem.png",
  "reward-ribbon-v2.png",
  "summary-panel-v2.png",
]);

const PARTS_CROPS = {
  badge1: { left: 110, top: 20, width: 430, height: 330 },
  badge2: { left: 550, top: 20, width: 430, height: 330 },
  badge3: { left: 995, top: 20, width: 430, height: 330 },
  ribbon: { left: 240, top: 330, width: 1060, height: 230 },
  rowHighlight: { left: 165, top: 560, width: 1210, height: 220 },
  summaryPanel: { left: 150, top: 760, width: 1240, height: 235 },
};

function isGreenBackground(r, g, b) {
  const dominantAgainstRed = g > r * 1.15;
  const dominantAgainstBlue = g > b * 1.12;
  const greenMargin = g - Math.max(r, b) > 24;
  return g > 110 && dominantAgainstRed && dominantAgainstBlue && greenMargin;
}

async function loadRaw(input) {
  return sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
}

function removeGreenBackground(data) {
  const buffer = Buffer.from(data);
  for (let i = 0; i < buffer.length; i += 4) {
    const r = buffer[i];
    const g = buffer[i + 1];
    const b = buffer[i + 2];

    if (isGreenBackground(r, g, b)) {
      buffer[i + 3] = 0;
      continue;
    }

    const maxOther = Math.max(r, b);
    const spill = g - maxOther;
    if (spill > 18 && g > 105 && g > r * 1.08 && g > b * 1.08) {
      buffer[i + 1] = Math.max(maxOther, Math.round(maxOther + spill * 0.2));
      if (spill > 42) {
        buffer[i + 3] = Math.round(buffer[i + 3] * 0.55);
      }
    }
  }
  return buffer;
}

function alphaBounds(data, width, height, alphaThreshold = 8) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha < alphaThreshold) continue;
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
    left: minX,
    top: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
}

async function toTrimmedBuffer(rawBuffer, info, sourceLabel) {
  const chroma = removeGreenBackground(rawBuffer);
  const bounds = alphaBounds(chroma, info.width, info.height);
  if (!bounds) {
    throw new Error(`No foreground detected in ${sourceLabel}`);
  }

  const buffer = await sharp(chroma, {
    raw: {
      width: info.width,
      height: info.height,
      channels: 4,
    },
  })
    .extract(bounds)
    .png()
    .toBuffer();

  const meta = await sharp(buffer).metadata();
  return { buffer, meta, bounds };
}

async function trimGreenScreenSource(sourcePath) {
  const { data, info } = await loadRaw(sourcePath);
  return toTrimmedBuffer(data, info, sourcePath);
}

async function trimGreenCrop(sourcePath, crop) {
  const { data, info } = await sharp(sourcePath)
    .ensureAlpha()
    .extract(crop)
    .raw()
    .toBuffer({ resolveWithObject: true });
  return toTrimmedBuffer(data, info, `${sourcePath}:${JSON.stringify(crop)}`);
}

function findComponents(data, width, height) {
  const visited = new Uint8Array(width * height);
  const components = [];
  const alphaThreshold = 8;

  function isForeground(index) {
    return data[index * 4 + 3] >= alphaThreshold;
  }

  for (let index = 0; index < width * height; index += 1) {
    if (visited[index] || !isForeground(index)) continue;

    const queue = [index];
    let head = 0;
    visited[index] = 1;
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;
    let pixels = 0;

    while (head < queue.length) {
      const current = queue[head];
      head += 1;
      pixels += 1;

      const x = current % width;
      const y = Math.floor(current / width);
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;

      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dx === 0 && dy === 0) continue;
          const nextX = x + dx;
          const nextY = y + dy;
          if (nextX < 0 || nextX >= width || nextY < 0 || nextY >= height) continue;
          const nextIndex = nextY * width + nextX;
          if (visited[nextIndex] || !isForeground(nextIndex)) continue;
          visited[nextIndex] = 1;
          queue.push(nextIndex);
        }
      }
    }

    if (pixels < 220) continue;

    components.push({
      left: minX,
      top: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
      pixels,
    });
  }

  return components.sort((a, b) => a.top - b.top || a.left - b.left);
}

async function extractComponentBuffers(sourcePath) {
  const { data, info } = await loadRaw(sourcePath);
  const chroma = removeGreenBackground(data);
  const components = findComponents(chroma, info.width, info.height);

  return Promise.all(
    components.map(async (component) => {
      const buffer = await sharp(chroma, {
        raw: {
          width: info.width,
          height: info.height,
          channels: 4,
        },
      })
        .extract(component)
        .png()
        .toBuffer();

      const meta = await sharp(buffer).metadata();
      return { component, buffer, meta };
    })
  );
}

async function exportFit(buffer, outputPath, width, height, mode) {
  if (mode === "exact") {
    await sharp(buffer)
      .resize(width, height, { fit: "fill", kernel: sharp.kernel.lanczos3 })
      .png({ compressionLevel: 9, effort: 10, adaptiveFiltering: true })
      .toFile(outputPath);
    return;
  }

  const meta = await sharp(buffer).metadata();
  const sourceAspect = meta.width / meta.height;
  const targetAspect = width / height;
  let renderWidth = width;
  let renderHeight = height;
  if (sourceAspect > targetAspect) {
    renderHeight = Math.max(1, Math.round(width / sourceAspect));
  } else {
    renderWidth = Math.max(1, Math.round(height * sourceAspect));
  }

  const resized = await sharp(buffer)
    .resize(renderWidth, renderHeight, { fit: "fill", kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: resized,
        left: Math.floor((width - renderWidth) / 2),
        top: Math.floor((height - renderHeight) / 2),
      },
    ])
    .png({ compressionLevel: 9, effort: 10, adaptiveFiltering: true })
    .toFile(outputPath);
}

async function exportCroppedRegion(sourcePath, crop, outputPath, width, height, mode = "contain") {
  const buffer = await sharp(sourcePath)
    .extract(crop)
    .png()
    .toBuffer();
  await exportFit(buffer, outputPath, width, height, mode);
}

async function exportBufferCrop(buffer, crop, outputPath, width, height, mode = "contain") {
  const extracted = await sharp(buffer)
    .extract(crop)
    .png()
    .toBuffer();
  await exportFit(extracted, outputPath, width, height, mode);
}

async function cleanupOutputRoot() {
  const existing = await fs.readdir(OUTPUT_ROOT, { withFileTypes: true });
  await Promise.all(
    existing
      .filter((entry) => entry.isFile() && !KEEP_FILES.has(entry.name))
      .map((entry) => fs.unlink(path.join(OUTPUT_ROOT, entry.name)))
  );
}

async function main() {
  await fs.mkdir(OUTPUT_ROOT, { recursive: true });

  const header = await trimGreenScreenSource(HEADER_SOURCE);
  const panel = await trimGreenScreenSource(PANEL_SOURCE);
  const podiumComponents = await extractComponentBuffers(PODIUM_SOURCE);
  const badge1 = await trimGreenCrop(PARTS_SOURCE, PARTS_CROPS.badge1);
  const badge2 = await trimGreenCrop(PARTS_SOURCE, PARTS_CROPS.badge2);
  const badge3 = await trimGreenCrop(PARTS_SOURCE, PARTS_CROPS.badge3);
  const ribbon = await trimGreenCrop(PARTS_SOURCE, PARTS_CROPS.ribbon);
  const rowHighlight = await trimGreenCrop(PARTS_SOURCE, PARTS_CROPS.rowHighlight);
  const summaryPanel = await trimGreenCrop(PARTS_SOURCE, PARTS_CROPS.summaryPanel);

  const podiumByLeft = [...podiumComponents].sort((a, b) => a.component.left - b.component.left);
  const [podiumBlue, podiumGold, podiumOrange] = podiumByLeft;
  if (!podiumBlue || !podiumGold || !podiumOrange) {
    throw new Error("Expected 3 podium card components");
  }

  const exports = [
    { name: "activity-header-banner-v2.png", buffer: header.buffer, width: 860, height: 220, mode: "contain" },
    { name: "leaderboard-panel-v2.png", buffer: panel.buffer, width: 780, height: 1284, mode: "exact" },
    { name: "podium-card-blue-v2.png", buffer: podiumBlue.buffer, width: 220, height: 340, mode: "contain" },
    { name: "podium-card-gold-v2.png", buffer: podiumGold.buffer, width: 240, height: 380, mode: "contain" },
    { name: "podium-card-orange-v2.png", buffer: podiumOrange.buffer, width: 220, height: 340, mode: "contain" },
    { name: "rank-badge-1-v2.png", buffer: badge1.buffer, width: 104, height: 96, mode: "contain" },
    { name: "rank-badge-2-v2.png", buffer: badge2.buffer, width: 104, height: 96, mode: "contain" },
    { name: "rank-badge-3-v2.png", buffer: badge3.buffer, width: 104, height: 96, mode: "contain" },
    { name: "reward-ribbon-v2.png", buffer: ribbon.buffer, width: 180, height: 42, mode: "exact" },
    { name: "leaderboard-row-highlight-v2.png", buffer: rowHighlight.buffer, width: 720, height: 70, mode: "exact" },
    { name: "summary-panel-v2.png", buffer: summaryPanel.buffer, width: 720, height: 112, mode: "exact" },
  ];

  for (const item of exports) {
    const outputPath = path.join(OUTPUT_ROOT, item.name);
    await exportFit(item.buffer, outputPath, item.width, item.height, item.mode);
    console.log(`${item.name}\t${item.width}x${item.height}`);
  }

  await exportCroppedRegion(
    WEEK_EFFECT,
    { left: 102, top: 363, width: 322, height: 94 },
    path.join(OUTPUT_ROOT, "activity-tab-active.png"),
    320,
    92,
    "exact"
  );
  await exportCroppedRegion(
    WEEK_EFFECT,
    { left: 424, top: 363, width: 322, height: 94 },
    path.join(OUTPUT_ROOT, "activity-tab-idle.png"),
    320,
    92,
    "exact"
  );

  const trophyCrop = {
    left: Math.round(header.meta.width * 0.76),
    top: Math.round(header.meta.height * 0.02),
    width: Math.round(header.meta.width * 0.2),
    height: Math.round(header.meta.height * 0.64),
  };
  const gemClusterCrop = {
    left: Math.round(header.meta.width * 0.69),
    top: Math.round(header.meta.height * 0.58),
    width: Math.round(header.meta.width * 0.27),
    height: Math.round(header.meta.height * 0.28),
  };

  await exportBufferCrop(
    header.buffer,
    trophyCrop,
    path.join(OUTPUT_ROOT, "activity-trophy.png"),
    185,
    170,
    "contain"
  );
  await exportBufferCrop(
    header.buffer,
    gemClusterCrop,
    path.join(OUTPUT_ROOT, "activity-gem-cluster.png"),
    120,
    92,
    "contain"
  );

  console.log("activity-tab-active.png\t320x92");
  console.log("activity-tab-idle.png\t320x92");
  console.log("activity-trophy.png\t185x170");
  console.log("activity-gem-cluster.png\t120x92");

  await cleanupOutputRoot();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
