import { createHash } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import sharp from "sharp";

import {
  expandGeneratedAssetSpecs,
  loadGeneratedAssetSpecs,
} from "./generated-art-specs.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");
const PLACEHOLDER_MANIFEST_PATH = path.join(
  PROJECT_ROOT,
  "assets",
  "generated-art-placeholder-manifest.json"
);
const PNG_TEMPLATE_ROOT = path.join(PROJECT_ROOT, "assets", "images", "generated", "_png-templates");

const OPAQUE_PLACEHOLDER = { r: 255, g: 249, b: 240, alpha: 1 };
const TRANSPARENT_PLACEHOLDER = { r: 0, g: 0, b: 0, alpha: 0 };

function outputFromEntry(entry) {
  const ext = path.extname(entry.target).slice(1).toLowerCase();
  return {
    width: entry.derived.width,
    height: entry.derived.height,
    format: ext,
    transparent: String(entry.derived.background ?? "").toLowerCase().endsWith("00"),
  };
}

function pngTemplatePath(entry) {
  const runtimeRelative = entry.target.replace(/^assets[\\/]+images[\\/]+generated[\\/]+/i, "");
  const parsed = path.parse(runtimeRelative);
  return path.join(PNG_TEMPLATE_ROOT, parsed.dir, `${parsed.name}.png`);
}

function fileHash(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

async function buildPlaceholderBuffer(entry, format) {
  const output = outputFromEntry(entry);
  const background = output.transparent ? TRANSPARENT_PLACEHOLDER : OPAQUE_PLACEHOLDER;
  const pipeline = sharp({
    create: {
      width: output.width,
      height: output.height,
      channels: 4,
      background,
    },
  });

  if (format === "webp") {
    return pipeline
      .webp({
        quality: 60,
        alphaQuality: 80,
        effort: 4,
      })
      .toBuffer();
  }

  if (format === "jpeg" || format === "jpg") {
    return pipeline
      .jpeg({
        quality: 72,
        mozjpeg: true,
      })
      .toBuffer();
  }

  return pipeline
    .png({
      compressionLevel: 9,
      effort: 10,
      palette: !output.transparent,
    })
    .toBuffer();
}

async function createRuntimePlaceholder(entry) {
  const targetPath = path.join(PROJECT_ROOT, entry.target);
  await mkdir(path.dirname(targetPath), { recursive: true });
  const format = path.extname(entry.target).slice(1).toLowerCase();
  const buffer = await buildPlaceholderBuffer(entry, format);
  await writeFile(targetPath, buffer);
  return {
    path: entry.target,
    sha256: fileHash(buffer),
    bytes: buffer.length,
  };
}

async function createPngTemplate(entry) {
  const targetPath = pngTemplatePath(entry);
  await mkdir(path.dirname(targetPath), { recursive: true });
  const buffer = await buildPlaceholderBuffer(entry, "png");
  await writeFile(targetPath, buffer);
  return {
    path: path.relative(PROJECT_ROOT, targetPath).replace(/\\/g, "/"),
    bytes: buffer.length,
  };
}

async function main() {
  const specs = await loadGeneratedAssetSpecs();
  const entries = expandGeneratedAssetSpecs(specs);
  const manifestEntries = [];

  for (const entry of entries) {
    const runtime = await createRuntimePlaceholder(entry);
    const pngTemplate = await createPngTemplate(entry);
    const output = outputFromEntry(entry);
    manifestEntries.push({
      runtimeId: entry.runtimeId,
      kind: entry.meta?.kind ?? null,
      runtimePath: runtime.path.replace(/\\/g, "/"),
      runtimeSha256: runtime.sha256,
      runtimeBytes: runtime.bytes,
      pngTemplatePath: pngTemplate.path,
      pngTemplateBytes: pngTemplate.bytes,
      width: output.width,
      height: output.height,
      format: output.format,
      transparent: output.transparent,
    });
  }

  await writeFile(
    PLACEHOLDER_MANIFEST_PATH,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        note: "If a runtime file still matches the hash below, it is only a placeholder and must not pass release verification.",
        entries: manifestEntries,
      },
      null,
      2
    ) + "\n",
    "utf8"
  );

  console.log(
    `[assets] created ${manifestEntries.length} runtime placeholders and ${manifestEntries.length} png templates`
  );
}

main().catch(async (error) => {
  try {
    const details = await readFile(PLACEHOLDER_MANIFEST_PATH, "utf8");
    console.error(details);
  } catch {
    // Ignore secondary failures while reporting the primary error.
  }
  console.error(error);
  process.exit(1);
});
