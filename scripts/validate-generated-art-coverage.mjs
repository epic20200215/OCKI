import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

import {
  expandGeneratedAssetSpecs,
  loadGeneratedAssetSpecs,
} from "./generated-art-specs.mjs";
import { GENERATED_ART_OUTPUT_RULES } from "./generated-art-direction.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, "..");
const PLACEHOLDER_MANIFEST_PATH = resolve(
  projectRoot,
  "assets",
  "generated-art-placeholder-manifest.json"
);

const REQUIRED_LAUNCH_COVERAGE = {
  npcPortraits: [
    "npc_yaya",
    "npc_ahe",
    "npc_guoguo",
    "npc_milo",
    "npc_ocki",
    "npc_tuantuan",
    "npc_maimai",
    "npc_mumu",
  ],
  npcDialoguePortraits: [
    "npc_yaya_default",
    "npc_yaya_concerned",
    "npc_yaya_celebrate",
    "npc_yaya_sad",
    "npc_ahe_default",
    "npc_ahe_concerned",
    "npc_ahe_celebrate",
    "npc_guoguo_default",
    "npc_guoguo_concerned",
    "npc_guoguo_celebrate",
    "npc_milo_default",
    "npc_milo_concerned",
    "npc_milo_celebrate",
    "npc_ocki_default",
    "npc_ocki_concerned",
    "npc_ocki_celebrate",
    "npc_tuantuan_default",
    "npc_tuantuan_concerned",
    "npc_tuantuan_celebrate",
    "npc_maimai_default",
    "npc_maimai_concerned",
    "npc_maimai_celebrate",
    "npc_mumu_default",
    "npc_mumu_concerned",
    "npc_mumu_celebrate",
  ],
  newsCoverArts: [
    "player_highlight",
    "task_feedback",
    "region_unlock",
    "achievement_unlock",
  ],
  taskIllustrations: [
    "onboarding_intro_new_investigator",
    "task_main_lost_pet_basic",
    "task_daily_farm_leaf_signal_sort",
    "task_daily_forest_water_source_check",
    "task_main_orchard_ai_doctor",
    "task_main_forest_water_ai_check",
  ],
  taskStepIllustrations: [
    "onboarding_intro_new_investigator_A01",
    "task_main_lost_pet_basic_B05",
    "task_main_lost_pet_basic_B06",
    "task_main_orchard_ai_doctor_E06",
    "task_main_orchard_ai_doctor_E07",
    "task_main_forest_water_ai_check_F06",
    "task_main_forest_water_ai_check_F07",
  ],
};

const STANDARD_NPC_DIALOGUE_EXPRESSIONS = new Set(["default", "concerned", "celebrate"]);

function fail(message) {
  console.error(`[assets] ${message}`);
  process.exit(1);
}

function findDuplicateIds(items) {
  const seen = new Set();
  const duplicates = [];

  for (const item of items) {
    if (seen.has(item.id)) {
      duplicates.push(item.id);
      continue;
    }
    seen.add(item.id);
  }

  return duplicates;
}

function validateSpecCoverage(specs) {
  const missingCoverage = [];
  const duplicateIds = [];

  for (const [group, requiredIds] of Object.entries(REQUIRED_LAUNCH_COVERAGE)) {
    const items = specs[group] ?? [];
    const actualIds = new Set(items.map((item) => item.id));
    const groupMissing = requiredIds.filter((id) => !actualIds.has(id));
    const groupDuplicates = findDuplicateIds(items);

    if (groupMissing.length > 0) {
      missingCoverage.push(`${group}: ${groupMissing.join(", ")}`);
    }

    if (groupDuplicates.length > 0) {
      duplicateIds.push(`${group}: ${groupDuplicates.join(", ")}`);
    }
  }

  if (missingCoverage.length > 0) {
    fail(
      `Generated art specs are missing required launch entries:\n- ${missingCoverage.join(
        "\n- "
      )}`
    );
  }

  if (duplicateIds.length > 0) {
    fail(`Generated art specs contain duplicate ids:\n- ${duplicateIds.join("\n- ")}`);
  }

  const invalidExtraExpressions = (specs.npcDialoguePortraits ?? [])
    .filter(
      (item) =>
        !STANDARD_NPC_DIALOGUE_EXPRESSIONS.has(String(item.expression)) &&
        !String(item.exceptionReason ?? "").trim()
    )
    .map((item) => `${item.id}: missing exceptionReason for extra expression "${item.expression}"`);

  if (invalidExtraExpressions.length > 0) {
    fail(
      `Generated art specs contain extra NPC expressions without approved reason:\n- ${invalidExtraExpressions.join(
        "\n- "
      )}`
    );
  }
}

function validateRuntimeFiles(entries) {
  const missingFiles = entries
    .filter((entry) => !existsSync(resolve(projectRoot, entry.target)))
    .map((entry) => `${entry.runtimeId} -> ${entry.target}`);

  if (missingFiles.length > 0) {
    fail(
      `Missing generated runtime image files. Release builds require real art assets, not fallback placeholders:\n- ${missingFiles.join(
        "\n- "
      )}`
    );
  }
}

function sha256OfFile(filePath) {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

function loadPlaceholderManifest() {
  if (!existsSync(PLACEHOLDER_MANIFEST_PATH)) {
    return [];
  }

  try {
    const parsed = JSON.parse(readFileSync(PLACEHOLDER_MANIFEST_PATH, "utf8"));
    return Array.isArray(parsed.entries) ? parsed.entries : [];
  } catch {
    return [];
  }
}

function validateNoPlaceholderFiles(entries) {
  const placeholderEntries = loadPlaceholderManifest();
  if (placeholderEntries.length === 0) {
    return;
  }

  const placeholderByPath = new Map(
    placeholderEntries.map((item) => [String(item.runtimePath).replace(/\\/g, "/"), item])
  );

  const unresolvedPlaceholders = [];

  for (const entry of entries) {
    const normalizedPath = String(entry.target).replace(/\\/g, "/");
    const placeholder = placeholderByPath.get(normalizedPath);
    if (!placeholder) {
      continue;
    }

    const filePath = resolve(projectRoot, entry.target);
    if (sha256OfFile(filePath) === placeholder.runtimeSha256) {
      unresolvedPlaceholders.push(`${entry.runtimeId} -> ${entry.target}`);
    }
  }

  if (unresolvedPlaceholders.length > 0) {
    fail(
      `Generated runtime image files are still placeholder blanks and must be replaced with final artwork before release:\n- ${unresolvedPlaceholders.join(
        "\n- "
      )}`
    );
  }
}

function getProfileOutputRule(entry) {
  switch (entry.meta?.kind) {
    case "npcPortrait":
      return GENERATED_ART_OUTPUT_RULES.npcPortrait;
    case "newsCover":
      return GENERATED_ART_OUTPUT_RULES.newsCover;
    case "npcDialoguePortrait":
      return GENERATED_ART_OUTPUT_RULES.npcDialoguePortrait;
    case "taskIllustration":
      return GENERATED_ART_OUTPUT_RULES.taskIllustration;
    case "taskStepIllustration":
      return GENERATED_ART_OUTPUT_RULES.taskStepIllustration;
    default:
      return null;
  }
}

async function validateRuntimeOutputQuality(entries) {
  const oversizedFiles = [];
  const transparencyIssues = [];

  for (const entry of entries) {
    const filePath = resolve(projectRoot, entry.target);
    const outputRule = getProfileOutputRule(entry);
    if (!outputRule) {
      continue;
    }

    const fileSize = statSync(filePath).size;
    if (outputRule.maxRuntimeBytes && fileSize > outputRule.maxRuntimeBytes) {
      oversizedFiles.push(
        `${entry.runtimeId} -> ${entry.target} (${Math.round(fileSize / 1024)} KB > ${Math.round(
          outputRule.maxRuntimeBytes / 1024
        )} KB)`
      );
    }

    if (outputRule.background !== "transparent") {
      continue;
    }

    const metadata = await sharp(filePath).metadata();
    if (!metadata.hasAlpha) {
      transparencyIssues.push(`${entry.runtimeId} -> ${entry.target} (missing alpha channel)`);
      continue;
    }

    const stats = await sharp(filePath).stats();
    const alphaChannel = stats.channels[stats.channels.length - 1];
    if (!alphaChannel || alphaChannel.min === 255) {
      transparencyIssues.push(
        `${entry.runtimeId} -> ${entry.target} (alpha exists but image is fully opaque)`
      );
    }
  }

  if (oversizedFiles.length > 0) {
    fail(
      `Generated runtime images exceed the package-size budget:\n- ${oversizedFiles.join("\n- ")}`
    );
  }

  if (transparencyIssues.length > 0) {
    fail(
      `Transparent runtime assets do not meet alpha-channel requirements:\n- ${transparencyIssues.join(
        "\n- "
      )}`
    );
  }
}

async function main() {
  const specs = await loadGeneratedAssetSpecs();
  validateSpecCoverage(specs);

  const entries = expandGeneratedAssetSpecs(specs);
  validateRuntimeFiles(entries);
  validateNoPlaceholderFiles(entries);
  await validateRuntimeOutputQuality(entries);

  console.log(
    `[assets] generated art coverage ok (${entries.length} runtime files across ${Object.keys(
      REQUIRED_LAUNCH_COVERAGE
    ).length} groups)`
  );
}

main().catch((error) => {
  fail(error.message);
});
