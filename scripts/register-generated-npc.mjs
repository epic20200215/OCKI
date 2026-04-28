import {
  expandGeneratedAssetSpecs,
  loadGeneratedAssetSpecs,
  saveGeneratedAssetSpecs,
} from "./generated-art-specs.mjs";

function getArg(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1) return null;
  return process.argv[index + 1] ?? null;
}

function hasFlag(flag) {
  return process.argv.includes(flag);
}

function requireArg(flag, label = flag) {
  const value = getArg(flag);
  if (!value) {
    throw new Error(`${label} is required.`);
  }
  return value;
}

function normalizeId(value) {
  const normalized = value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  if (!normalized) {
    throw new Error("The NPC id is empty after normalization.");
  }
  return normalized;
}

async function main() {
  const id = normalizeId(requireArg("--id", "NPC id"));
  const displayName = requireArg("--name", "NPC display name");
  const prompt = requireArg("--prompt", "NPC prompt");
  const role = getArg("--role");
  const region = getArg("--region");
  const size = getArg("--size") ?? "1024x1024";
  const quality = getArg("--quality") ?? "medium";
  const width = Number.parseInt(getArg("--width") ?? "512", 10);
  const height = Number.parseInt(getArg("--height") ?? "512", 10);
  const background = getArg("--background") ?? "transparent";

  if (!["transparent", "opaque"].includes(background)) {
    throw new Error("--background must be transparent or opaque.");
  }

  const specs = await loadGeneratedAssetSpecs();
  const nextNpc = {
    id,
    displayName,
    prompt,
    role,
    region,
    size,
    quality,
    width,
    height,
    background,
  };

  const existingIndex = specs.npcPortraits.findIndex((item) => item.id === id);
  if (existingIndex >= 0) {
    if (!hasFlag("--replace")) {
      throw new Error(`NPC spec already exists for id "${id}". Use --replace to overwrite it.`);
    }
    specs.npcPortraits[existingIndex] = nextNpc;
  } else {
    specs.npcPortraits.push(nextNpc);
  }

  specs.npcPortraits.sort((a, b) => a.id.localeCompare(b.id));
  await saveGeneratedAssetSpecs(specs);

  const runtimeId = expandGeneratedAssetSpecs(specs).find((item) => item.runtimeId === `npc-${id}`)?.runtimeId;
  console.log(`[assets] registered ${runtimeId}`);
  console.log(`[assets] next steps: npm run assets:sync-registry && npm run assets:ensure`);
}

main().catch((error) => {
  console.error(`[assets] ${error.message}`);
  process.exit(1);
});
