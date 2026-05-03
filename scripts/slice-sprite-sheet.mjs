#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const DEFAULT_WHOLE_IMAGE_NAMES = new Set(["background.png"]);

function printUsage() {
  console.log(`Usage:
  node scripts/slice-sprite-sheet.mjs --input <file-or-dir> [--output <dir>]

Options:
  --input <path>                 Source png file or directory that contains png files.
  --output <path>                Output directory. Defaults to ../sliced next to the input directory.
  --whole-image <name>           Repeatable. Skip slicing for these filenames and only optimize/export them.
  --alpha-threshold <number>     Foreground alpha threshold. Default: 8.
  --padding-ratio <number>       Padding ratio around each asset. Default: 0.04.
  --min-padding <number>         Minimum padding in px. Default: 4.
  --max-padding <number>         Maximum padding in px. Default: 18.
  --merge-gap <number>           Merge nearby components within this gap in px. Default: 12.
  --min-component-pixels <num>   Ignore components smaller than this. Default: auto.
  --help                         Show this help text.
`);
}

function parseArgs(argv) {
  const options = {
    input: null,
    output: null,
    wholeImageNames: new Set(DEFAULT_WHOLE_IMAGE_NAMES),
    alphaThreshold: 8,
    paddingRatio: 0.04,
    minPadding: 4,
    maxPadding: 18,
    mergeGap: 12,
    minComponentPixels: null,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      printUsage();
      process.exit(0);
    }

    const next = () => {
      const value = argv[index + 1];
      if (value == null) {
        throw new Error(`Missing value for ${arg}`);
      }
      index += 1;
      return value;
    };

    switch (arg) {
      case "--input":
      case "-i":
        options.input = next();
        break;
      case "--output":
      case "-o":
        options.output = next();
        break;
      case "--whole-image":
        options.wholeImageNames.add(next().toLowerCase());
        break;
      case "--alpha-threshold":
        options.alphaThreshold = Number(next());
        break;
      case "--padding-ratio":
        options.paddingRatio = Number(next());
        break;
      case "--min-padding":
        options.minPadding = Number(next());
        break;
      case "--max-padding":
        options.maxPadding = Number(next());
        break;
      case "--merge-gap":
        options.mergeGap = Number(next());
        break;
      case "--min-component-pixels":
        options.minComponentPixels = Number(next());
        break;
      default:
        throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!options.input) {
    throw new Error("Missing required --input");
  }

  return options;
}

function averageColor(samples) {
  if (samples.length === 0) {
    return { r: 250, g: 250, b: 248 };
  }

  const totals = samples.reduce(
    (acc, item) => {
      acc.r += item.r;
      acc.g += item.g;
      acc.b += item.b;
      return acc;
    },
    { r: 0, g: 0, b: 0 }
  );

  return {
    r: totals.r / samples.length,
    g: totals.g / samples.length,
    b: totals.b / samples.length,
  };
}

function colorDistanceSquared(r, g, b, background) {
  const dr = r - background.r;
  const dg = g - background.g;
  const db = b - background.b;
  return dr * dr + dg * dg + db * db;
}

function isLowChroma(r, g, b, tolerance = 26) {
  return Math.max(r, g, b) - Math.min(r, g, b) <= tolerance;
}

function isBackgroundCandidate(r, g, b, background) {
  const brightness = (r + g + b) / 3;
  return (
    brightness >= 236 &&
    isLowChroma(r, g, b, 28) &&
    colorDistanceSquared(r, g, b, background) <= 42 * 42
  );
}

function countTransparentPixels(data) {
  let count = 0;
  for (let index = 3; index < data.length; index += 4) {
    if (data[index] < 250) {
      count += 1;
    }
  }
  return count;
}

function clearLightBackground(data, width, height) {
  const borderSamples = [];
  const sampleStep = Math.max(1, Math.round(Math.min(width, height) / 120));

  for (let x = 0; x < width; x += sampleStep) {
    for (const y of [0, height - 1]) {
      const offset = (y * width + x) * 4;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      if (((r + g + b) / 3) >= 236 && isLowChroma(r, g, b, 30)) {
        borderSamples.push({ r, g, b });
      }
    }
  }

  for (let y = 0; y < height; y += sampleStep) {
    for (const x of [0, width - 1]) {
      const offset = (y * width + x) * 4;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      if (((r + g + b) / 3) >= 236 && isLowChroma(r, g, b, 30)) {
        borderSamples.push({ r, g, b });
      }
    }
  }

  if (borderSamples.length === 0) {
    return false;
  }

  const background = averageColor(borderSamples);
  const visited = new Uint8Array(width * height);
  const queue = [];
  let head = 0;

  function enqueue(x, y) {
    const index = y * width + x;
    if (visited[index]) {
      return;
    }

    const offset = index * 4;
    const r = data[offset];
    const g = data[offset + 1];
    const b = data[offset + 2];

    if (!isBackgroundCandidate(r, g, b, background)) {
      return;
    }

    visited[index] = 1;
    queue.push(index);
  }

  for (let x = 0; x < width; x += 1) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }

  for (let y = 0; y < height; y += 1) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < queue.length) {
    const index = queue[head];
    head += 1;

    const x = index % width;
    const y = Math.floor(index / width);

    if (x > 0) enqueue(x - 1, y);
    if (x < width - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < height - 1) enqueue(x, y + 1);
  }

  let cleared = 0;
  for (let index = 0; index < visited.length; index += 1) {
    if (!visited[index]) {
      continue;
    }
    data[index * 4 + 3] = 0;
    cleared += 1;
  }

  return cleared > 0;
}

function computeAutoMinComponentPixels(width, height) {
  return Math.max(32, Math.round((width * height) * 0.00002));
}

function shouldIgnoreComponent(component, minComponentPixels) {
  if (component.pixels < minComponentPixels) {
    return true;
  }

  const boxArea = component.width * component.height;
  const fillRatio = component.pixels / Math.max(1, boxArea);
  const minSide = Math.min(component.width, component.height);

  if (minSide <= 1) {
    return true;
  }

  // Suppress tiny anti-aliased specks or short brush fragments while keeping
  // real icons and long divider assets.
  if (boxArea <= 900 && minSide <= 24 && fillRatio <= 0.45) {
    return true;
  }

  return false;
}

function findConnectedComponents(data, width, height, options) {
  const visited = new Uint8Array(width * height);
  const components = [];
  const alphaThreshold = options.alphaThreshold;
  const minComponentPixels =
    options.minComponentPixels ?? computeAutoMinComponentPixels(width, height);

  function isForeground(index) {
    return data[index * 4 + 3] >= alphaThreshold;
  }

  for (let index = 0; index < width * height; index += 1) {
    if (visited[index] || !isForeground(index)) {
      continue;
    }

    const queue = [index];
    let head = 0;
    visited[index] = 1;

    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;
    let pixels = 0;
    let touchesBorder = false;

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
      if (x === 0 || x === width - 1 || y === 0 || y === height - 1) {
        touchesBorder = true;
      }

      for (let deltaY = -1; deltaY <= 1; deltaY += 1) {
        for (let deltaX = -1; deltaX <= 1; deltaX += 1) {
          if (deltaX === 0 && deltaY === 0) {
            continue;
          }
          const nextX = x + deltaX;
          const nextY = y + deltaY;
          if (nextX < 0 || nextX >= width || nextY < 0 || nextY >= height) {
            continue;
          }

          const nextIndex = nextY * width + nextX;
          if (visited[nextIndex] || !isForeground(nextIndex)) {
            continue;
          }

          visited[nextIndex] = 1;
          queue.push(nextIndex);
        }
      }
    }

    const component = {
      id: components.length,
      left: minX,
      top: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
      pixels,
      touchesBorder,
    };

    if (shouldIgnoreComponent(component, minComponentPixels)) {
      continue;
    }

    components.push(component);
  }

  return components;
}

function createDisjointSet(size) {
  const parent = Array.from({ length: size }, (_, index) => index);

  function find(value) {
    let current = value;
    while (parent[current] !== current) {
      parent[current] = parent[parent[current]];
      current = parent[current];
    }
    return current;
  }

  function union(a, b) {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA !== rootB) {
      parent[rootB] = rootA;
    }
  }

  return { find, union };
}

function boxesTouchWithGap(a, b, gap) {
  const aRight = a.left + a.width - 1;
  const aBottom = a.top + a.height - 1;
  const bRight = b.left + b.width - 1;
  const bBottom = b.top + b.height - 1;

  const horizontalGap = Math.max(0, Math.max(a.left, b.left) - Math.min(aRight, bRight) - 1);
  const verticalGap = Math.max(0, Math.max(a.top, b.top) - Math.min(aBottom, bBottom) - 1);

  return horizontalGap <= gap && verticalGap <= gap;
}

function mergeNearbyComponents(components, mergeGap) {
  if (components.length <= 1) {
    return components;
  }

  const dsu = createDisjointSet(components.length);
  for (let i = 0; i < components.length; i += 1) {
    for (let j = i + 1; j < components.length; j += 1) {
      if (boxesTouchWithGap(components[i], components[j], mergeGap)) {
        dsu.union(i, j);
      }
    }
  }

  const merged = new Map();
  for (let index = 0; index < components.length; index += 1) {
    const component = components[index];
    const root = dsu.find(index);
    const existing = merged.get(root);
    if (!existing) {
      merged.set(root, {
        left: component.left,
        top: component.top,
        width: component.width,
        height: component.height,
        pixels: component.pixels,
        touchesBorder: component.touchesBorder,
        members: [component.id],
      });
      continue;
    }

    const right = Math.max(
      existing.left + existing.width - 1,
      component.left + component.width - 1
    );
    const bottom = Math.max(
      existing.top + existing.height - 1,
      component.top + component.height - 1
    );

    existing.left = Math.min(existing.left, component.left);
    existing.top = Math.min(existing.top, component.top);
    existing.width = right - existing.left + 1;
    existing.height = bottom - existing.top + 1;
    existing.pixels += component.pixels;
    existing.touchesBorder ||= component.touchesBorder;
    existing.members.push(component.id);
  }

  return [...merged.values()]
    .sort((a, b) => a.top - b.top || a.left - b.left)
    .map((item, index) => ({
      id: index + 1,
      ...item,
    }));
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function addPadding(box, imageWidth, imageHeight, options) {
  const padding = clamp(
    Math.round(Math.min(box.width, box.height) * options.paddingRatio),
    options.minPadding,
    options.maxPadding
  );
  const left = Math.max(0, box.left - padding);
  const top = Math.max(0, box.top - padding);
  const right = Math.min(imageWidth - 1, box.left + box.width - 1 + padding);
  const bottom = Math.min(imageHeight - 1, box.top + box.height - 1 + padding);

  return {
    left,
    top,
    width: right - left + 1,
    height: bottom - top + 1,
    padding,
  };
}

function groupAssetsByRows(assets) {
  const rows = [];
  const sorted = [...assets].sort((a, b) => a.centerY - b.centerY || a.left - b.left);

  for (const asset of sorted) {
    let bestRow = null;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const row of rows) {
      const tolerance = Math.max(24, Math.min(row.avgHeight, asset.height) * 0.65);
      const distance = Math.abs(asset.centerY - row.centerY);
      if (distance <= tolerance && distance < bestDistance) {
        bestRow = row;
        bestDistance = distance;
      }
    }

    if (!bestRow) {
      rows.push({
        centerY: asset.centerY,
        avgHeight: asset.height,
        members: [asset],
      });
      continue;
    }

    bestRow.members.push(asset);
    bestRow.centerY =
      bestRow.members.reduce((sum, item) => sum + item.centerY, 0) / bestRow.members.length;
    bestRow.avgHeight =
      bestRow.members.reduce((sum, item) => sum + item.height, 0) / bestRow.members.length;
  }

  return rows
    .sort((a, b) => a.centerY - b.centerY)
    .map((row, rowIndex) => ({
      id: rowIndex + 1,
      members: row.members.sort((a, b) => a.left - b.left),
    }));
}

function areSimilarSized(a, b) {
  const widthRatio = Math.max(a.width, b.width) / Math.max(1, Math.min(a.width, b.width));
  const heightRatio = Math.max(a.height, b.height) / Math.max(1, Math.min(a.height, b.height));
  const aspectA = a.width / Math.max(1, a.height);
  const aspectB = b.width / Math.max(1, b.height);
  const aspectDelta = Math.abs(aspectA - aspectB);
  return widthRatio <= 1.35 && heightRatio <= 1.35 && aspectDelta <= 0.45;
}

function assignSizeGroups(rows) {
  let groupId = 1;

  for (const row of rows) {
    const clusters = [];
    const sortedMembers = [...row.members].sort(
      (a, b) => b.padded.width * b.padded.height - a.padded.width * a.padded.height
    );

    for (const asset of sortedMembers) {
      const matched = clusters.find((cluster) => areSimilarSized(asset.padded, cluster.reference));
      if (!matched) {
        clusters.push({
          id: groupId,
          reference: asset.padded,
          members: [asset],
        });
        groupId += 1;
        continue;
      }

      matched.members.push(asset);
      matched.reference = {
        width: Math.max(matched.reference.width, asset.padded.width),
        height: Math.max(matched.reference.height, asset.padded.height),
      };
    }

    for (const cluster of clusters) {
      const targetWidth = Math.max(...cluster.members.map((item) => item.padded.width));
      const targetHeight = Math.max(...cluster.members.map((item) => item.padded.height));
      for (const asset of cluster.members) {
        asset.rowId = row.id;
        asset.groupId = cluster.id;
        asset.canvas = {
          width: targetWidth,
          height: targetHeight,
        };
      }
    }
  }
}

function sanitizeName(value) {
  return value
    .normalize("NFKC")
    .replace(/[^\p{Letter}\p{Number}._-]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function collectSourceFiles(inputPath) {
  const stats = await fs.stat(inputPath);
  if (stats.isFile()) {
    return [path.resolve(inputPath)];
  }

  const entries = await fs.readdir(inputPath, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".png"))
    .map((entry) => path.resolve(inputPath, entry.name))
    .sort((a, b) => a.localeCompare(b, "en"));
}

async function loadWorkingImage(sourcePath, shouldSkipSlicing) {
  const { data, info } = await sharp(sourcePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const buffer = Buffer.from(data);
  const transparentPixels = countTransparentPixels(buffer);
  let backgroundRemoved = false;

  if (!shouldSkipSlicing && transparentPixels === 0) {
    backgroundRemoved = clearLightBackground(buffer, info.width, info.height);
  }

  return {
    data: buffer,
    width: info.width,
    height: info.height,
    hadTransparency: transparentPixels > 0,
    backgroundRemoved,
  };
}

async function exportWholeImage(sourcePath, outputPath) {
  await sharp(sourcePath)
    .png({
      compressionLevel: 9,
      effort: 10,
      adaptiveFiltering: true,
    })
    .toFile(outputPath);
}

async function exportAsset(image, asset, outputPath) {
  const extracted = await sharp(image.data, {
    raw: {
      width: image.width,
      height: image.height,
      channels: 4,
    },
  })
    .extract(asset.padded)
    .png({
      compressionLevel: 9,
      effort: 10,
      adaptiveFiltering: true,
    })
    .toBuffer();

  if (
    asset.canvas.width === asset.padded.width &&
    asset.canvas.height === asset.padded.height
  ) {
    await fs.writeFile(outputPath, extracted);
    return;
  }

  const left = Math.floor((asset.canvas.width - asset.padded.width) / 2);
  const top = Math.floor((asset.canvas.height - asset.padded.height) / 2);

  await sharp({
    create: {
      width: asset.canvas.width,
      height: asset.canvas.height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: extracted, left, top }])
    .png({
      compressionLevel: 9,
      effort: 10,
      adaptiveFiltering: true,
    })
    .toFile(outputPath);
}

async function processFile(sourcePath, outputRoot, options) {
  const filename = path.basename(sourcePath);
  const basename = path.parse(filename).name;
  const safeBase = sanitizeName(basename) || "sheet";
  const skipSlicing = options.wholeImageNames.has(filename.toLowerCase());
  const sheetOutputDir = path.join(outputRoot, safeBase);

  await fs.mkdir(sheetOutputDir, { recursive: true });

  if (skipSlicing) {
    const outputPath = path.join(sheetOutputDir, `${safeBase}.png`);
    await exportWholeImage(sourcePath, outputPath);
    return {
      file: filename,
      mode: "whole-image",
      outputDir: sheetOutputDir,
      outputs: [
        {
          name: path.basename(outputPath),
          path: outputPath,
        },
      ],
    };
  }

  const image = await loadWorkingImage(sourcePath, skipSlicing);
  const initialComponents = findConnectedComponents(image.data, image.width, image.height, options);
  const mergedAssets = mergeNearbyComponents(initialComponents, options.mergeGap);

  const assets = mergedAssets.map((asset) => {
    const padded = addPadding(asset, image.width, image.height, options);
    return {
      ...asset,
      padded,
      centerY: asset.top + asset.height / 2,
    };
  });

  const rows = groupAssetsByRows(assets);
  assignSizeGroups(rows);

  const outputs = [];
  for (const asset of assets) {
    const name = `${safeBase}_${String(asset.id).padStart(3, "0")}.png`;
    const outputPath = path.join(sheetOutputDir, name);
    await exportAsset(image, asset, outputPath);
    outputs.push({
      name,
      path: outputPath,
      rowId: asset.rowId,
      groupId: asset.groupId,
      touchesBorder: asset.touchesBorder,
      trim: {
        left: asset.left,
        top: asset.top,
        width: asset.width,
        height: asset.height,
      },
      padded: asset.padded,
      canvas: asset.canvas,
    });
  }

  const manifestPath = path.join(sheetOutputDir, "manifest.json");
  await fs.writeFile(
    manifestPath,
    `${JSON.stringify(
      {
        file: filename,
        sourcePath,
        outputDir: sheetOutputDir,
        image: {
          width: image.width,
          height: image.height,
          hadTransparency: image.hadTransparency,
          backgroundRemoved: image.backgroundRemoved,
        },
        assets: outputs,
      },
      null,
      2
    )}\n`,
    "utf8"
  );

  return {
    file: filename,
    mode: "sliced",
    outputDir: sheetOutputDir,
    assetCount: outputs.length,
    outputs,
    manifestPath,
  };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const inputPath = path.resolve(options.input);
  const inputStats = await fs.stat(inputPath);
  const sourceFiles = await collectSourceFiles(inputPath);

  if (sourceFiles.length === 0) {
    throw new Error(`No png files found in ${inputPath}`);
  }

  const inputBaseDir = inputStats.isDirectory() ? inputPath : path.dirname(inputPath);
  const outputRoot =
    options.output != null
      ? path.resolve(options.output)
      : path.join(path.dirname(inputBaseDir), "sliced");

  await fs.mkdir(outputRoot, { recursive: true });

  const results = [];
  for (const sourcePath of sourceFiles) {
    const result = await processFile(sourcePath, outputRoot, options);
    results.push(result);
  }

  const summaryPath = path.join(outputRoot, "summary.json");
  let existingSummary = [];
  try {
    existingSummary = JSON.parse(await fs.readFile(summaryPath, "utf8"));
  } catch {}

  const byFile = new Map(
    Array.isArray(existingSummary) ? existingSummary.map((item) => [item.file, item]) : []
  );
  for (const result of results) {
    byFile.set(result.file, result);
  }

  const mergedSummary = [...byFile.values()].sort((a, b) =>
    String(a.file).localeCompare(String(b.file), "zh-Hans-CN")
  );
  await fs.writeFile(`${summaryPath}`, `${JSON.stringify(mergedSummary, null, 2)}\n`, "utf8");

  for (const result of results) {
    if (result.mode === "whole-image") {
      console.log(`[whole] ${result.file} -> ${result.outputDir}`);
      continue;
    }

    const borderCount = result.outputs.filter((item) => item.touchesBorder).length;
    console.log(
      `[sliced] ${result.file} -> ${result.assetCount} assets` +
        (borderCount > 0 ? ` (${borderCount} touch image border)` : "")
    );
  }

  console.log(`Summary written to ${summaryPath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
