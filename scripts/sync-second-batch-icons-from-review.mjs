#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ICONS_ROOT = path.join(PROJECT_ROOT, "assets", "images", "second-batch", "icons");
const GROUPS = ["achievements", "ranks", "square"];

async function main() {
  let replaced = 0;

  for (const group of GROUPS) {
    const dir = path.join(ICONS_ROOT, group);
    const names = await fs.readdir(dir);
    for (const name of names) {
      if (!name.endsWith(".png") || name.endsWith("_review.png")) continue;

      const basePath = path.join(dir, name);
      const reviewPath = basePath.replace(/\.png$/i, "_review.png");

      try {
        await fs.access(reviewPath);
      } catch {
        continue;
      }

      await sharp(reviewPath)
        .png({
          compressionLevel: 9,
          effort: 10,
          adaptiveFiltering: true,
        })
        .toFile(basePath);

      const baseMeta = await sharp(basePath).metadata();
      const reviewMeta = await sharp(reviewPath).metadata();
      console.log(
        `${group}/${name}\t${baseMeta.width}x${baseMeta.height}\tfrom review ${reviewMeta.width}x${reviewMeta.height}`
      );
      replaced += 1;
    }
  }

  console.log(`Updated ${replaced} second-batch icons from review sources.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
