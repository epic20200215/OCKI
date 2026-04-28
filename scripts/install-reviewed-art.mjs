import { mkdir } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import sharp from "sharp";

import { buildTransparentCutout } from "./generated-art-cutout.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");
const REVIEW_ROOT = path.join(PROJECT_ROOT, "assets", ".generated-cache", "review");

const ASSETS = [
  {
    id: "android-icon-foreground",
    source: "assets/images/icon.png",
    sourceRoot: "project",
    target: "assets/images/android-icon-foreground.png",
    kind: "transparent-contain",
    cutoutMode: "corner-background",
    preservePlacement: true,
    width: 1024,
    height: 1024,
    background: "#00000000",
  },
  {
    id: "android-icon-monochrome",
    source: "assets/images/icon.png",
    sourceRoot: "project",
    target: "assets/images/android-icon-monochrome.png",
    kind: "monochrome",
    cutoutMode: "corner-background",
    preservePlacement: true,
    width: 1024,
    height: 1024,
    background: "#00000000",
    threshold: 180,
  },
  {
    id: "favicon",
    source: "assets/images/icon.png",
    sourceRoot: "project",
    target: "assets/images/favicon.png",
    kind: "opaque-contain",
    width: 1024,
    height: 1024,
    background: "#D9D3E5",
  },
  {
    id: "icon",
    source: "icon_source.png",
    target: "assets/images/icon.png",
    kind: "opaque-contain",
    width: 1024,
    height: 1024,
    background: "#FFFFFF",
  },
  {
    id: "ocki-small",
    source: "ocki-small_source.png",
    target: "assets/images/ocki-small.png",
    kind: "transparent-contain",
    width: 512,
    height: 512,
    background: "#00000000",
  },
  {
    id: "ocki-start",
    source: "ocki-start_source.png",
    target: "assets/images/ocki-start.png",
    kind: "opaque-contain",
    width: 1536,
    height: 2048,
    background: "#D9D3E5",
    pngColors: 128,
  },
  {
    id: "player_highlight",
    source: "player_highlight_source.png",
    target: "assets/images/generated/common/news/player_highlight.webp",
    pngTemplate: "assets/images/generated/_png-templates/common/news/player_highlight.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
  },
  {
    id: "task_feedback",
    source: "task_feedback_source.png",
    target: "assets/images/generated/common/news/task_feedback.webp",
    pngTemplate: "assets/images/generated/_png-templates/common/news/task_feedback.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
  },
  {
    id: "region_unlock",
    source: "region_unlock_source.png",
    target: "assets/images/generated/common/news/region_unlock.webp",
    pngTemplate: "assets/images/generated/_png-templates/common/news/region_unlock.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
  },
  {
    id: "achievement_unlock",
    source: "achievement_unlock_source.png",
    target: "assets/images/generated/common/news/achievement_unlock.webp",
    pngTemplate: "assets/images/generated/_png-templates/common/news/achievement_unlock.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
  },
  {
    id: "onboarding_intro_new_investigator",
    source: "onboarding_intro_new_investigator.png",
    target: "assets/images/generated/task-exclusive/onboarding_intro_new_investigator/task-cover.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/onboarding_intro_new_investigator/task-cover.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
  },
  {
    id: "task_main_lost_pet_basic",
    source: "task_main_lost_pet_basic.png",
    target: "assets/images/generated/task-exclusive/task_main_lost_pet_basic/task-cover.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/task_main_lost_pet_basic/task-cover.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
  },
  {
    id: "task_daily_farm_leaf_signal_sort",
    source: "task_daily_farm_leaf_signal_sort.png",
    target: "assets/images/generated/task-exclusive/task_daily_farm_leaf_signal_sort/task-cover.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/task_daily_farm_leaf_signal_sort/task-cover.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
  },
  {
    id: "task_daily_forest_water_source_check",
    source: "task_daily_forest_water_source_check.png",
    target: "assets/images/generated/task-exclusive/task_daily_forest_water_source_check/task-cover.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/task_daily_forest_water_source_check/task-cover.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
  },
  {
    id: "task_main_orchard_ai_doctor",
    source: "task_main_orchard_ai_doctor.png",
    target: "assets/images/generated/task-exclusive/task_main_orchard_ai_doctor/task-cover.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/task_main_orchard_ai_doctor/task-cover.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
  },
  {
    id: "task_main_forest_water_ai_check",
    source: "task_main_forest_water_ai_check.png",
    target: "assets/images/generated/task-exclusive/task_main_forest_water_ai_check/task-cover.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/task_main_forest_water_ai_check/task-cover.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
  },
  {
    id: "onboarding_intro_new_investigator_A01",
    source: "onboarding_intro_new_investigator_A01.png",
    target: "assets/images/generated/task-exclusive/onboarding_intro_new_investigator/steps/A01.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/onboarding_intro_new_investigator/steps/A01.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
  },
  {
    id: "task_main_lost_pet_basic_B05",
    source: "task_main_lost_pet_basic_B05.png",
    target: "assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/B05.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/task_main_lost_pet_basic/steps/B05.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
    brightness: 1.08,
  },
  {
    id: "task_main_lost_pet_basic_B06",
    source: "task_main_lost_pet_basic_B06.png",
    target: "assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/B06.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/task_main_lost_pet_basic/steps/B06.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
    brightness: 1.08,
  },
  {
    id: "task_daily_farm_leaf_signal_sort_E06",
    source: "task_daily_farm_leaf_signal_sort_E06.png",
    target: "assets/images/generated/task-exclusive/task_daily_farm_leaf_signal_sort/steps/E06.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/task_daily_farm_leaf_signal_sort/steps/E06.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
    brightness: 1.08,
  },
  {
    id: "task_daily_farm_leaf_signal_sort_E07",
    source: "task_daily_farm_leaf_signal_sort_E07.png",
    target: "assets/images/generated/task-exclusive/task_daily_farm_leaf_signal_sort/steps/E07.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/task_daily_farm_leaf_signal_sort/steps/E07.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
    brightness: 1.08,
  },
  {
    id: "task_daily_forest_water_source_check_F06",
    source: "task_daily_forest_water_source_check_F06.png",
    target: "assets/images/generated/task-exclusive/task_daily_forest_water_source_check/steps/F06.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/task_daily_forest_water_source_check/steps/F06.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
    brightness: 1.08,
  },
  {
    id: "task_daily_forest_water_source_check_F07",
    source: "task_daily_forest_water_source_check_F07.png",
    target: "assets/images/generated/task-exclusive/task_daily_forest_water_source_check/steps/F07.webp",
    pngTemplate:
      "assets/images/generated/_png-templates/task-exclusive/task_daily_forest_water_source_check/steps/F07.png",
    kind: "opaque-cover",
    width: 768,
    height: 432,
    background: "#FFFFFF",
    brightness: 1.08,
  },
];

function rgba(hex) {
  if (!hex.startsWith("#")) {
    throw new Error(`Unsupported color format: ${hex}`);
  }

  const raw = hex.length === 7 ? `${hex.slice(1)}ff` : hex.slice(1);
  return {
    r: Number.parseInt(raw.slice(0, 2), 16),
    g: Number.parseInt(raw.slice(2, 4), 16),
    b: Number.parseInt(raw.slice(4, 6), 16),
    alpha: Number.parseInt(raw.slice(6, 8), 16) / 255,
  };
}

function getSelectedIds() {
  const selected = [];
  for (let index = 0; index < process.argv.length; index += 1) {
    if (process.argv[index] === "--asset-id") {
      const next = process.argv[index + 1];
      if (next && !next.startsWith("--")) {
        selected.push(next);
      }
    }
  }
  return new Set(selected);
}

function resolveSourcePath(asset) {
  if (asset.sourceRoot === "project") {
    return path.join(PROJECT_ROOT, asset.source);
  }
  return path.join(REVIEW_ROOT, asset.source);
}

async function ensureParent(filePath) {
  await mkdir(path.dirname(filePath), { recursive: true });
}

async function writeWebp(pipeline, filePath) {
  await ensureParent(filePath);
  await pipeline
    .webp({
      quality: 72,
      effort: 6,
    })
    .toFile(filePath);
}

async function alphaMetrics(buffer, threshold = 8) {
  const { data, info } = await sharp(buffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let minX = info.width;
  let minY = info.height;
  let maxX = -1;
  let maxY = -1;
  let sumA = 0;
  let sumX = 0;
  let sumY = 0;

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const index = (y * info.width + x) * 4;
      const alpha = data[index + 3];
      if (alpha < threshold) {
        continue;
      }

      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      sumA += alpha;
      sumX += x * alpha;
      sumY += y * alpha;
    }
  }

  return {
    centroid:
      sumA > 0
        ? {
            x: sumX / sumA,
            y: sumY / sumA,
          }
        : null,
    bounds:
      maxX >= 0
        ? {
            left: minX,
            top: minY,
            right: maxX,
            bottom: maxY,
            width: maxX - minX + 1,
            height: maxY - minY + 1,
          }
        : null,
  };
}

async function writePng(pipeline, filePath, transparent = false, asset = {}) {
  await ensureParent(filePath);
  await pipeline
    .png({
      compressionLevel: 9,
      effort: 10,
      palette: true,
      quality: asset.pngQuality ?? (transparent ? 84 : 82),
      colors: asset.pngColors ?? (transparent ? 160 : 224),
    })
    .toFile(filePath);
}

async function centerByVisualWeight(subjectBuffer, asset) {
  const metrics = await alphaMetrics(subjectBuffer);
  if (!metrics.centroid) {
    return sharp({
      create: {
        width: asset.width,
        height: asset.height,
        channels: 4,
        background: rgba(asset.background),
      },
    });
  }

  const left = Math.round(asset.width / 2 - metrics.centroid.x);
  const top = Math.round(asset.height / 2 - metrics.centroid.y);

  return sharp({
    create: {
      width: asset.width,
      height: asset.height,
      channels: 4,
      background: rgba(asset.background),
    },
  }).composite([{ input: subjectBuffer, left, top }]);
}

async function buildCornerBackgroundCutout(sourcePath, options = {}) {
  const { data, info } = await sharp(sourcePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const output = Buffer.from(data);
  const sampleRadius = 12;
  const corners = [
    [0, 0],
    [info.width - sampleRadius, 0],
    [0, info.height - sampleRadius],
    [info.width - sampleRadius, info.height - sampleRadius],
  ];

  let totalR = 0;
  let totalG = 0;
  let totalB = 0;
  let count = 0;

  for (const [startX, startY] of corners) {
    for (let y = startY; y < Math.min(startY + sampleRadius, info.height); y += 1) {
      for (let x = startX; x < Math.min(startX + sampleRadius, info.width); x += 1) {
        const index = (y * info.width + x) * 4;
        totalR += data[index];
        totalG += data[index + 1];
        totalB += data[index + 2];
        count += 1;
      }
    }
  }

  const background = {
    r: totalR / count,
    g: totalG / count,
    b: totalB / count,
  };
  const low = 18;
  const high = 42;

  for (let index = 0; index < output.length; index += 4) {
    const dr = output[index] - background.r;
    const dg = output[index + 1] - background.g;
    const db = output[index + 2] - background.b;
    const distance = Math.sqrt(dr * dr + dg * dg + db * db);

    if (distance <= low) {
      output[index + 3] = 0;
      continue;
    }

    if (distance < high) {
      const alpha = Math.round(((distance - low) / (high - low)) * 255);
      output[index + 3] = Math.min(output[index + 3], alpha);
    }
  }

  return sharp(output, {
    raw: {
      width: info.width,
      height: info.height,
      channels: 4,
    },
  })[options.trim === false ? "clone" : "trim"]();
}

async function renderTransparentContain(sourcePath, asset) {
  const cutout =
    asset.cutoutMode === "corner-background"
      ? await buildCornerBackgroundCutout(sourcePath, {
          trim: !asset.preservePlacement,
        })
      : await buildTransparentCutout(sourcePath);
  if (asset.preservePlacement) {
    return cutout.resize(asset.width, asset.height, {
      fit: "fill",
    });
  }
  const maxWidth = Math.round(asset.width * (asset.foregroundScale ?? 1));
  const maxHeight = Math.round(asset.height * (asset.foregroundScale ?? 1));
  const resizedBuffer = await cutout
    .resize(maxWidth, maxHeight, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .png()
    .toBuffer();
  return centerByVisualWeight(resizedBuffer, asset);
}

async function renderIconOnBackground(sourcePath, asset) {
  const cutoutPipeline =
    asset.cutoutMode === "corner-background"
      ? await buildCornerBackgroundCutout(sourcePath)
      : await buildTransparentCutout(sourcePath);
  const cutoutBuffer = await cutoutPipeline
    .png()
    .toBuffer();
  const innerWidth = Math.round(asset.width * asset.foregroundScale);
  const innerHeight = Math.round(asset.height * asset.foregroundScale);
  const foreground = await sharp(cutoutBuffer)
    .resize(innerWidth, innerHeight, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .png()
    .toBuffer();
  return centerByVisualWeight(foreground, asset);
}

async function renderOpaque(sourcePath, asset, fit) {
  let pipeline = sharp(sourcePath);
  if (asset.brightness) {
    pipeline = pipeline.modulate({ brightness: asset.brightness });
  }
  return pipeline.resize(asset.width, asset.height, {
    fit,
    position: "centre",
    background: rgba(asset.background),
  });
}

async function renderMonochrome(sourcePath, asset) {
  const cutout =
    asset.cutoutMode === "corner-background"
      ? await buildCornerBackgroundCutout(sourcePath, {
          trim: !asset.preservePlacement,
        })
      : await buildTransparentCutout(sourcePath);
  if (asset.preservePlacement) {
    return cutout
      .resize(asset.width, asset.height, {
        fit: "fill",
      })
      .grayscale()
      .threshold(asset.threshold ?? 180)
      .tint("#000000");
  }
  const maxWidth = Math.round(asset.width * (asset.foregroundScale ?? 1));
  const maxHeight = Math.round(asset.height * (asset.foregroundScale ?? 1));
  const resizedBuffer = await cutout
    .resize(maxWidth, maxHeight, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .png()
    .toBuffer();
  const centered = await centerByVisualWeight(resizedBuffer, asset);
  return centered
    .grayscale()
    .threshold(asset.threshold ?? 180)
    .tint("#000000");
}

async function materialize(asset) {
  const sourcePath = resolveSourcePath(asset);
  const targetPath = path.join(PROJECT_ROOT, asset.target);

  if (asset.kind === "transparent-contain") {
    const output = await renderTransparentContain(sourcePath, asset);
    await writePng(output, targetPath, true, asset);
    return;
  }

  if (asset.kind === "icon-on-background") {
    const output = await renderIconOnBackground(sourcePath, asset);
    await writePng(output, targetPath, false, asset);
    return;
  }

  if (asset.kind === "opaque-contain") {
    const output = await renderOpaque(sourcePath, asset, "contain");
    await writePng(output, targetPath, false, asset);
    return;
  }

  if (asset.kind === "monochrome") {
    const output = await renderMonochrome(sourcePath, asset);
    await writePng(output, targetPath, true, asset);
    return;
  }

  if (asset.kind === "opaque-cover") {
    const runtime = await renderOpaque(sourcePath, asset, "cover");
    await writeWebp(runtime, targetPath);

    if (asset.pngTemplate) {
      const template = await renderOpaque(sourcePath, asset, "cover");
      await writePng(template, path.join(PROJECT_ROOT, asset.pngTemplate), false, asset);
    }
    return;
  }

  throw new Error(`Unsupported asset kind: ${asset.kind}`);
}

async function main() {
  const selectedIds = getSelectedIds();
  const assets =
    selectedIds.size === 0
      ? ASSETS
      : ASSETS.filter((asset) => selectedIds.has(asset.id));

  if (selectedIds.size > 0 && assets.length === 0) {
    throw new Error(`No assets matched: ${[...selectedIds].join(", ")}`);
  }

  for (const asset of assets) {
    console.log(`[install-reviewed-art] materializing ${asset.id}`);
    await materialize(asset);
  }
}

main().catch((error) => {
  console.error(`[install-reviewed-art] ${error.message}`);
  process.exitCode = 1;
});
