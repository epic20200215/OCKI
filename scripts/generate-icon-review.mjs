import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PROJECT_ROOT = process.cwd();
const REVIEW_DIR = path.join(PROJECT_ROOT, "assets", ".generated-cache", "review");
const DEFAULT_OUTPUT_SIZE = 512;
const DEFAULT_CONTENT_RATIO = 420 / 512;
const MAX_BYTES = 700 * 1024;
const PNG_QUALITIES = [90, 86, 82, 78, 74, 70];
const PNG_COLORS = [256, 224, 192, 160, 128];
const SECOND_BATCH_PATTERN = /^(rank_|ach_|square_).+\.png$/i;

function getArg(name) {
  const index = process.argv.indexOf(name);
  if (index === -1) return null;
  return process.argv[index + 1] ?? null;
}

const outputSize = Math.max(
  64,
  Number.parseInt(getArg("--size") ?? `${DEFAULT_OUTPUT_SIZE}`, 10) || DEFAULT_OUTPUT_SIZE
);
const contentSize = Math.max(
  32,
  Math.min(outputSize, Math.round(outputSize * DEFAULT_CONTENT_RATIO))
);
const prefixFilter = getArg("--prefix");

function isNearWhite(r, g, b, a) {
  return a > 0 && r >= 245 && g >= 245 && b >= 245;
}

function makeEdgeWhiteTransparent(rgba, width, height) {
  const pixelCount = width * height;
  const visited = new Uint8Array(pixelCount);
  const queue = new Uint32Array(pixelCount);
  let head = 0;
  let tail = 0;

  const enqueue = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    const offset = idx * 4;
    if (!isNearWhite(rgba[offset], rgba[offset + 1], rgba[offset + 2], rgba[offset + 3])) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = Math.floor(idx / width);
    const offset = idx * 4;
    rgba[offset + 3] = 0;
    enqueue(x - 1, y);
    enqueue(x + 1, y);
    enqueue(x, y - 1);
    enqueue(x, y + 1);
  }
}

function computeAlphaBounds(rgba, width, height) {
  let left = width;
  let right = -1;
  let top = height;
  let bottom = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = rgba[(y * width + x) * 4 + 3];
      if (alpha === 0) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }

  if (right < left || bottom < top) {
    throw new Error("No visible pixels remained after transparency cleanup.");
  }

  return {
    left,
    top,
    width: right - left + 1,
    height: bottom - top + 1,
  };
}

async function encodeWithinBudget(image) {
  let bestBuffer = null;

  for (const quality of PNG_QUALITIES) {
    for (const colors of PNG_COLORS) {
      const buffer = await image
        .clone()
        .png({
          quality,
          compressionLevel: 9,
          palette: true,
          colors,
          effort: 10,
        })
        .toBuffer();

      if (!bestBuffer || buffer.length < bestBuffer.length) {
        bestBuffer = buffer;
      }
      if (buffer.length <= MAX_BYTES) {
        return buffer;
      }
    }
  }

  if (!bestBuffer) {
    throw new Error("Failed to encode PNG buffer.");
  }
  return bestBuffer;
}

async function buildReviewBuffer(inputPath) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  makeEdgeWhiteTransparent(data, info.width, info.height);
  const bounds = computeAlphaBounds(data, info.width, info.height);

  const cropped = sharp(Buffer.from(data), {
    raw: {
      width: info.width,
      height: info.height,
      channels: 4,
    },
  }).extract(bounds);

  const resized = await cropped
    .resize({
      width: contentSize,
      height: contentSize,
      fit: "inside",
      withoutEnlargement: false,
    })
    .png()
    .toBuffer();

  const canvas = sharp({
    create: {
      width: outputSize,
      height: outputSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  }).composite([{ input: resized, gravity: "center" }]);

  return encodeWithinBudget(canvas);
}

async function main() {
  const files = await fs.readdir(REVIEW_DIR);
  const sourceFiles = files.filter(
    (name) =>
      SECOND_BATCH_PATTERN.test(name) &&
      !name.endsWith("_review.png") &&
      (!prefixFilter || name.startsWith(prefixFilter))
  );

  if (sourceFiles.length === 0) {
    throw new Error("No second-batch icon source files were found in review cache.");
  }

  for (const name of sourceFiles) {
    const inputPath = path.join(REVIEW_DIR, name);
    const outputPath = path.join(REVIEW_DIR, name.replace(/\.png$/i, "_review.png"));
    console.log(`[icon-review] processing ${name}`);
    const buffer = await buildReviewBuffer(inputPath);
    await fs.writeFile(outputPath, buffer);
    console.log(`[icon-review] wrote ${path.basename(outputPath)} (${buffer.length} bytes)`);
  }
}

main().catch((error) => {
  console.error(`[icon-review] ${error.message}`);
  process.exitCode = 1;
});
