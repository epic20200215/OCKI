import { spawnSync } from "child_process";
import { createHash } from "crypto";
import { access, mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import sharp from "sharp";

import {
  DERIVED_IMAGE_ASSETS,
  GENERATED_IMAGE_SOURCES,
} from "./generated-asset-manifest.mjs";
import { buildTransparentCutout } from "./generated-art-cutout.mjs";
import {
  expandGeneratedAssetSpecs,
  loadGeneratedAssetSpecs,
} from "./generated-art-specs.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");
const WORKSPACE_ROOT = path.resolve(PROJECT_ROOT, "..");
const CACHE_DIR = path.join(PROJECT_ROOT, "assets", ".generated-cache");
const CACHE_FILE = path.join(CACHE_DIR, "asset-cache.json");
const DERIVATION_PIPELINE_VERSION = 2;
const OPENAI_IMAGE_SCRIPT = path.join(WORKSPACE_ROOT, "tools", "openai_image_gen.py");
const COMFYUI_IMAGE_SCRIPT = path.join(WORKSPACE_ROOT, "tools", "comfyui_image_gen.py");
const ARK_IMAGE_SCRIPT = path.join(WORKSPACE_ROOT, "tools", "doubao_seedream_image_gen.py");
const DEFAULT_PYTHON = path.join(
  WORKSPACE_ROOT,
  "tools",
  "comfyui",
  ".venv",
  "Scripts",
  "python.exe"
);

function hasFlag(flag) {
  return process.argv.includes(flag);
}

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

function sourceFingerprint(source) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        id: source.id,
        preferredModel: source.preferredModel ?? null,
        referenceImages: source.referenceImages ?? [],
        prompt: source.prompt,
        size: source.size,
        quality: source.quality,
        background: source.background,
        format: source.format,
      })
    )
    .digest("hex");
}

function derivedFingerprint(asset, inputFingerprint) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        pipelineVersion: DERIVATION_PIPELINE_VERSION,
        ...asset,
        inputFingerprint,
      })
    )
    .digest("hex");
}

async function pathExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function loadCache() {
  if (!(await pathExists(CACHE_FILE))) {
    return { sources: {}, derived: {} };
  }
  const raw = await readFile(CACHE_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return {
    sources: parsed.sources ?? {},
    derived: parsed.derived ?? {},
  };
}

async function saveCache(cache) {
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(CACHE_FILE, JSON.stringify(cache, null, 2) + "\n", "utf8");
}

async function syncGeneratedArtRegistry() {
  const result = spawnSync("node", ["scripts/sync-generated-art-registry.mjs"], {
    cwd: PROJECT_ROOT,
    stdio: "inherit",
    env: process.env,
  });
  if (result.status !== 0) {
    throw new Error("Failed to sync generated art registry.");
  }
}

async function syncGeneratedNpcRegistry() {
  const result = spawnSync("node", ["scripts/sync-generated-npc-registry.mjs"], {
    cwd: PROJECT_ROOT,
    stdio: "inherit",
    env: process.env,
  });
  if (result.status !== 0) {
    throw new Error("Failed to sync generated NPC registry.");
  }
}

function resolvePythonExecutable() {
  return process.env.OCKI_OPENAI_IMAGE_PYTHON || DEFAULT_PYTHON;
}

function resolveImageProvider() {
  const provider = (process.env.OCKI_IMAGE_PROVIDER || "openai").toLowerCase();
  if (provider !== "openai" && provider !== "comfyui" && provider !== "ark") {
    throw new Error(`Unsupported OCKI_IMAGE_PROVIDER: ${provider}`);
  }
  return provider;
}

function resolveImageScript() {
  const provider = resolveImageProvider();
  if (provider === "comfyui") {
    return COMFYUI_IMAGE_SCRIPT;
  }
  if (provider === "ark") {
    return ARK_IMAGE_SCRIPT;
  }
  return OPENAI_IMAGE_SCRIPT;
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

function ensureImageToolchain() {
  const pythonExe = resolvePythonExecutable();
  const versionCheck = spawnSync(pythonExe, ["--version"], {
    stdio: "ignore",
  });
  if (versionCheck.status !== 0) {
    throw new Error(`Python executable is not available: ${pythonExe}`);
  }
}

function runImageGeneration(source) {
  const pythonExe = resolvePythonExecutable();
  const provider = resolveImageProvider();
  const args = [
    resolveImageScript(),
    source.prompt,
    "--out",
    path.join(PROJECT_ROOT, source.output),
    "--size",
    provider === "ark" ? resolveArkRequestSize(source.size) : source.size,
    "--quality",
    source.quality,
    "--background",
    source.background,
    "--format",
    source.format,
  ];

  if (provider === "openai") {
    args.push("--model", "gpt-image-1.5", "--response-format", "b64_json");
  } else if (provider === "ark") {
    args.push("--model", source.preferredModel ?? "doubao-seedream-4.5", "--response-format", "b64_json");
  } else {
    args.push("--model", "local-comfyui");
  }

  for (const imagePath of source.referenceImages ?? []) {
    args.push("--image", path.join(WORKSPACE_ROOT, imagePath));
  }

  const result = spawnSync(pythonExe, args, {
    cwd: WORKSPACE_ROOT,
    stdio: "inherit",
    env: process.env,
  });

  if (result.status !== 0) {
    throw new Error(`Image generation failed for ${source.id}`);
  }
}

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

async function deriveContain(sourcePath, asset) {
  const basePipeline = isTransparentAsset(asset)
    ? await buildTransparentCutout(sourcePath, {
        straightBottomRatio: asset.profile === "npcDialoguePortrait" ? 0.95 : undefined,
      })
    : sharp(sourcePath);
  await writeOptimizedImage(
    basePipeline.resize(asset.width, asset.height, {
      fit: "contain",
      background: rgba(asset.background),
    }),
    path.join(PROJECT_ROOT, asset.target),
    asset
  );
}

async function deriveDialoguePortrait(sourcePath, asset) {
  const targetPath = path.join(PROJECT_ROOT, asset.target);
  const subjectBuffer = await (
    await buildTransparentCutout(sourcePath, {
      straightBottomRatio: 0.95,
    })
  )
    .png()
    .toBuffer();

  const frameWidth = Math.round(asset.width * 0.88);
  const maxFrameHeight = Math.round(asset.height * 0.93);
  const bottomPadding = Math.round(asset.height * 0.045);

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
  resizedMeta = await sharp(characterBuffer).metadata();
  const left = Math.max(0, Math.round((asset.width - (resizedMeta.width ?? asset.width)) / 2));
  const top = Math.max(
    0,
    asset.height - bottomPadding - (resizedMeta.height ?? asset.height)
  );

  await writeOptimizedImage(
    sharp({
      create: {
        width: asset.width,
        height: asset.height,
        channels: 4,
        background: rgba(asset.background),
      },
    }).composite([{ input: characterBuffer, left, top }]),
    targetPath,
    asset
  );
}

async function deriveIconOnBackground(sourcePath, asset) {
  const targetPath = path.join(PROJECT_ROOT, asset.target);
  const innerWidth = Math.round(asset.width * asset.foregroundScale);
  const innerHeight = Math.round(asset.height * asset.foregroundScale);
  const iconBuffer = await sharp(sourcePath)
    .resize(innerWidth, innerHeight, {
      fit: "contain",
      background: rgba("#00000000"),
    })
    .png()
    .toBuffer();

  await writeOptimizedImage(
    sharp({
      create: {
        width: asset.width,
        height: asset.height,
        channels: 4,
        background: rgba(asset.background),
      },
    }).composite([{ input: iconBuffer, gravity: "center" }]),
    targetPath,
    asset
  );
}

async function deriveMonochrome(sourcePath, asset) {
  await writeOptimizedImage(
    sharp(sourcePath)
      .resize(asset.width, asset.height, {
        fit: "contain",
        background: rgba(asset.background),
      })
      .grayscale()
      .threshold(asset.threshold ?? 180)
      .tint("#000000"),
    path.join(PROJECT_ROOT, asset.target),
    asset
  );
}

function isTransparentAsset(asset) {
  return String(asset.background ?? "").toLowerCase().endsWith("00");
}

async function writeOptimizedImage(pipeline, targetPath, asset) {
  const extension = path.extname(targetPath).toLowerCase();
  const transparent = isTransparentAsset(asset);

  if (extension === ".webp") {
    await pipeline
      .webp({
        quality: transparent ? 88 : 72,
        alphaQuality: 88,
        effort: 6,
      })
      .toFile(targetPath);
    return;
  }

  if (extension === ".jpg" || extension === ".jpeg") {
    await pipeline
      .jpeg({
        quality: 84,
        mozjpeg: true,
      })
      .toFile(targetPath);
    return;
  }

  await pipeline
    .png({
      compressionLevel: 9,
      effort: 10,
      palette: true,
      quality: transparent ? 84 : 82,
      colors:
        asset.profile === "npcPortrait"
          ? 128
          : asset.profile === "npcDialoguePortrait"
            ? 192
            : 224,
    })
    .toFile(targetPath);
}

async function deriveAsset(asset, sourcePath) {
  const targetPath = path.join(PROJECT_ROOT, asset.target);
  await mkdir(path.dirname(targetPath), { recursive: true });

  if (asset.profile === "npcDialoguePortrait") {
    await deriveDialoguePortrait(sourcePath, asset);
    return;
  }

  if (asset.kind === "contain") {
    await deriveContain(sourcePath, asset);
    return;
  }
  if (asset.kind === "icon-on-background") {
    await deriveIconOnBackground(sourcePath, asset);
    return;
  }
  if (asset.kind === "monochrome") {
    await deriveMonochrome(sourcePath, asset);
    return;
  }

  throw new Error(`Unsupported derivation kind: ${asset.kind}`);
}

async function main() {
  if (process.env.OCKI_SKIP_ASSET_GEN === "1") {
    await syncGeneratedArtRegistry();
    await syncGeneratedNpcRegistry();
    console.log("[assets] skipped generation because OCKI_SKIP_ASSET_GEN=1");
    return;
  }

  const refresh = hasFlag("--refresh");
  const customSpecs = await loadGeneratedAssetSpecs();
  const customEntries = expandGeneratedAssetSpecs(customSpecs);
  const cache = await loadCache();
  const onlySourceIds = new Set(getArgs("--source-id"));
  const generatedSources = [
    ...GENERATED_IMAGE_SOURCES,
    ...customEntries.map((item) => item.source),
  ].filter((item) => onlySourceIds.size === 0 || onlySourceIds.has(item.id));
  const derivedAssets = [
    ...DERIVED_IMAGE_ASSETS,
    ...customEntries.map((item) => item.derived),
  ].filter((item) => onlySourceIds.size === 0 || onlySourceIds.has(item.source));
  const sourceById = new Map(generatedSources.map((item) => [item.id, item]));
  const dependentsBySource = new Map();

  if (onlySourceIds.size > 0 && generatedSources.length === 0) {
    throw new Error(`No generated sources matched --source-id ${[...onlySourceIds].join(", ")}`);
  }

  for (const asset of derivedAssets) {
    const list = dependentsBySource.get(asset.source) ?? [];
    list.push(asset);
    dependentsBySource.set(asset.source, list);
  }

  const sourcePlan = new Map();
  let changes = 0;

  for (const source of generatedSources) {
    const fingerprint = sourceFingerprint(source);
    const dependents = dependentsBySource.get(source.id) ?? [];
    let requiresGeneration = refresh;

    for (const asset of dependents) {
      const targetPath = path.join(PROJECT_ROOT, asset.target);
      const targetExists = await pathExists(targetPath);
      const derivedPrint = derivedFingerprint(asset, fingerprint);

      if (!targetExists) {
        requiresGeneration = true;
        break;
      }

      if (refresh || cache.derived[asset.id] === derivedPrint) {
        continue;
      }

      if (cache.derived[asset.id]) {
        requiresGeneration = true;
        break;
      }
    }

    sourcePlan.set(source.id, { fingerprint, requiresGeneration });
  }

  const needsGeneration = [...sourcePlan.values()].some((item) => item.requiresGeneration);
  const provider = resolveImageProvider();
  if (needsGeneration && provider === "openai" && !process.env.OPENAI_API_KEY) {
    await syncGeneratedArtRegistry();
    await syncGeneratedNpcRegistry();
    console.warn(
      "[assets] missing or stale generated assets detected, but OPENAI_API_KEY is not set. Synced registries with currently available files and continued in fallback mode."
    );
    return;
  }

  if (needsGeneration) {
    ensureImageToolchain();
  }

  for (const source of generatedSources) {
    const sourcePath = path.join(PROJECT_ROOT, source.output);
    const sourceState = sourcePlan.get(source.id);

    if (sourceState.requiresGeneration) {
      await mkdir(path.dirname(sourcePath), { recursive: true });
      console.log(`[assets] generating source ${source.id}`);
      runImageGeneration(source);
      changes += 1;
    }

    cache.sources[source.id] = sourceState.fingerprint;
  }

  for (const asset of derivedAssets) {
    const source = sourceById.get(asset.source);
    const sourcePath = path.join(PROJECT_ROOT, source.output);
    const targetPath = path.join(PROJECT_ROOT, asset.target);
    const targetExists = await pathExists(targetPath);
    const sourcePrint = cache.sources[source.id];
    const nextPrint = derivedFingerprint(asset, sourcePrint);
    const shouldWrite =
      refresh ||
      !targetExists ||
      (typeof cache.derived[asset.id] === "string" && cache.derived[asset.id] !== nextPrint);

    if (shouldWrite) {
      console.log(`[assets] materializing ${asset.id}`);
      await deriveAsset(asset, sourcePath);
      changes += 1;
    }

    cache.derived[asset.id] = nextPrint;
  }

  await syncGeneratedArtRegistry();
  await syncGeneratedNpcRegistry();
  await saveCache(cache);
  console.log(`[assets] ready (${changes} updated)`);
}

main().catch((error) => {
  console.error(`[assets] ${error.message}`);
  process.exit(1);
});
