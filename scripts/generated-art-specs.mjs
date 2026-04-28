import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import {
  buildGeneratedArtPrompt,
  buildGeneratedArtTarget,
  GENERATED_ART_OUTPUT_RULES,
  resolveGeneratedArtArkModel,
  resolveGeneratedArtModelTier,
} from "./generated-art-direction.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");

export const GENERATED_ASSET_SPECS_PATH = path.join(
  PROJECT_ROOT,
  "assets",
  "generated-asset-specs.json"
);

const EMPTY_SPECS = {
  npcPortraits: [],
  npcDialoguePortraits: [],
  newsCoverArts: [],
  taskIllustrations: [],
  taskStepIllustrations: [],
};

export async function loadGeneratedAssetSpecs() {
  try {
    const raw = await readFile(GENERATED_ASSET_SPECS_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      npcPortraits: Array.isArray(parsed.npcPortraits) ? parsed.npcPortraits : [],
      npcDialoguePortraits: Array.isArray(parsed.npcDialoguePortraits)
        ? parsed.npcDialoguePortraits
        : [],
      newsCoverArts: Array.isArray(parsed.newsCoverArts) ? parsed.newsCoverArts : [],
      taskIllustrations: Array.isArray(parsed.taskIllustrations)
        ? parsed.taskIllustrations
        : [],
      taskStepIllustrations: Array.isArray(parsed.taskStepIllustrations)
        ? parsed.taskStepIllustrations
        : [],
    };
  } catch {
    return { ...EMPTY_SPECS };
  }
}

export async function saveGeneratedAssetSpecs(specs) {
  await mkdir(path.dirname(GENERATED_ASSET_SPECS_PATH), { recursive: true });
  await writeFile(
    GENERATED_ASSET_SPECS_PATH,
    JSON.stringify(
      {
        npcPortraits: specs.npcPortraits ?? [],
        npcDialoguePortraits: specs.npcDialoguePortraits ?? [],
        newsCoverArts: specs.newsCoverArts ?? [],
        taskIllustrations: specs.taskIllustrations ?? [],
        taskStepIllustrations: specs.taskStepIllustrations ?? [],
      },
      null,
      2
    ) + "\n",
    "utf8"
  );
}

function backgroundToHex(background) {
  return background === "opaque" ? "#FFFFFF" : "#00000000";
}

export function expandGeneratedAssetSpecs(specs) {
  const runtimeEntries = [];

  for (const spec of specs.npcPortraits ?? []) {
    const profile = GENERATED_ART_OUTPUT_RULES.npcPortrait;
    const runtimeId = `npc-${spec.id}`;
    runtimeEntries.push({
      specId: spec.id,
      runtimeId,
      target: buildGeneratedArtTarget("npcPortrait", {
        id: spec.id,
        format: spec.runtimeFormat ?? profile.runtimeFormat,
      }),
      source: {
        id: runtimeId,
        output: `assets/.generated-cache/sources/npcs/${spec.id}.png`,
        modelTier: resolveGeneratedArtModelTier("npcPortrait", spec),
        preferredModel: resolveGeneratedArtArkModel("npcPortrait", spec),
        referenceImages: spec.referenceImages ?? [],
        prompt: buildGeneratedArtPrompt(
          "npcPortrait",
          [`Character brief: ${spec.prompt}`],
          [
            spec.region
              ? `The character should feel native to the ${spec.region} region of the game world.`
              : null,
          ]
        ),
        size: spec.size ?? profile.sourceSize,
        quality: spec.quality ?? profile.quality,
        background: spec.background ?? profile.background,
        format: spec.sourceFormat ?? "png",
      },
      derived: {
        id: runtimeId,
        source: runtimeId,
        profile: "npcPortrait",
        target: buildGeneratedArtTarget("npcPortrait", {
          id: spec.id,
          format: spec.runtimeFormat ?? profile.runtimeFormat,
        }),
        kind: "contain",
        width: spec.width ?? profile.runtimeWidth,
        height: spec.height ?? profile.runtimeHeight,
        background: backgroundToHex(spec.background ?? profile.background),
      },
      meta: {
        kind: "npcPortrait",
        displayName: spec.displayName,
        role: spec.role ?? null,
        region: spec.region ?? null,
      },
    });
  }

  for (const spec of specs.npcDialoguePortraits ?? []) {
    const profile = GENERATED_ART_OUTPUT_RULES.npcDialoguePortrait;
    const compositeId = `${spec.npcId}__${spec.expression}`;
    const runtimeId = `npc-dialogue-${spec.npcId}-${spec.expression}`;
    runtimeEntries.push({
      specId: spec.id,
      runtimeId,
      target: buildGeneratedArtTarget("npcDialoguePortrait", {
        id: compositeId,
        format: spec.runtimeFormat ?? profile.runtimeFormat,
      }),
      source: {
        id: runtimeId,
        output: `assets/.generated-cache/sources/npc-dialogue/${spec.npcId}/${spec.expression}.png`,
        modelTier: resolveGeneratedArtModelTier("npcDialoguePortrait", spec),
        preferredModel: resolveGeneratedArtArkModel("npcDialoguePortrait", spec),
        referenceImages: spec.referenceImages ?? [],
        prompt: buildGeneratedArtPrompt(
          "npcDialoguePortrait",
          [`Character brief: ${spec.prompt}`],
          [
            spec.region
              ? `The character should feel native to the ${spec.region} region of the game world.`
              : null,
            spec.expressionPrompt
              ? `Expression and acting note: ${spec.expressionPrompt}`
              : null,
          ]
        ),
        size: spec.size ?? profile.sourceSize,
        quality: spec.quality ?? profile.quality,
        background: spec.background ?? profile.background,
        format: spec.sourceFormat ?? "png",
      },
      derived: {
        id: runtimeId,
        source: runtimeId,
        profile: "npcDialoguePortrait",
        target: buildGeneratedArtTarget("npcDialoguePortrait", {
          id: compositeId,
          format: spec.runtimeFormat ?? profile.runtimeFormat,
        }),
        kind: "contain",
        width: spec.width ?? profile.runtimeWidth,
        height: spec.height ?? profile.runtimeHeight,
        background: backgroundToHex(spec.background ?? profile.background),
        reviewFrameWidthRatio: spec.reviewFrameWidthRatio ?? null,
        reviewMaxHeightRatio: spec.reviewMaxHeightRatio ?? null,
        reviewBottomPaddingRatio: spec.reviewBottomPaddingRatio ?? null,
        reviewOffsetX: spec.reviewOffsetX ?? null,
        reviewStraightBottomRatio: spec.reviewStraightBottomRatio ?? null,
        reviewTargetContentHeight: spec.reviewTargetContentHeight ?? null,
        reviewTargetBottomGap: spec.reviewTargetBottomGap ?? null,
      },
      meta: {
        kind: "npcDialoguePortrait",
        npcId: spec.npcId,
        expression: spec.expression,
        displayName: spec.displayName ?? null,
        region: spec.region ?? null,
        title: spec.title ?? null,
      },
    });
  }

  for (const spec of specs.newsCoverArts ?? []) {
    const profile = GENERATED_ART_OUTPUT_RULES.newsCover;
    const runtimeId = `news-${spec.id}`;
    runtimeEntries.push({
      specId: spec.id,
      runtimeId,
      target: buildGeneratedArtTarget("newsCover", {
        id: spec.id,
        format: spec.runtimeFormat ?? profile.runtimeFormat,
      }),
      source: {
        id: runtimeId,
        output: `assets/.generated-cache/sources/news/${spec.id}.png`,
        modelTier: resolveGeneratedArtModelTier("newsCover", spec),
        preferredModel: resolveGeneratedArtArkModel("newsCover", spec),
        referenceImages: spec.referenceImages ?? [],
        prompt: buildGeneratedArtPrompt(
          "newsCover",
          [`Story beat: ${spec.prompt}`],
          [
            spec.region
              ? `The scene should feel grounded in the ${spec.region} region of the game world.`
              : null,
          ]
        ),
        size: spec.size ?? profile.sourceSize,
        quality: spec.quality ?? profile.quality,
        background: spec.background ?? profile.background,
        format: spec.sourceFormat ?? "png",
      },
      derived: {
        id: runtimeId,
        source: runtimeId,
        profile: "newsCover",
        target: buildGeneratedArtTarget("newsCover", {
          id: spec.id,
          format: spec.runtimeFormat ?? profile.runtimeFormat,
        }),
        kind: "contain",
        width: spec.width ?? profile.runtimeWidth,
        height: spec.height ?? profile.runtimeHeight,
        background: backgroundToHex(spec.background ?? profile.background),
      },
      meta: {
        kind: "newsCover",
        category: spec.category ?? spec.id,
        region: spec.region ?? null,
        title: spec.title ?? null,
      },
    });
  }

  for (const spec of specs.taskIllustrations ?? []) {
    const profile = GENERATED_ART_OUTPUT_RULES.taskIllustration;
    const runtimeId = `task-${spec.id}`;
    runtimeEntries.push({
      specId: spec.id,
      runtimeId,
      target: buildGeneratedArtTarget("taskIllustration", {
        id: spec.id,
        taskId: spec.taskId ?? spec.id,
        format: spec.runtimeFormat ?? profile.runtimeFormat,
      }),
      source: {
        id: runtimeId,
        output: `assets/.generated-cache/sources/tasks/${spec.id}.png`,
        modelTier: resolveGeneratedArtModelTier("taskIllustration", spec),
        preferredModel: resolveGeneratedArtArkModel("taskIllustration", spec),
        referenceImages: spec.referenceImages ?? [],
        prompt: buildGeneratedArtPrompt(
          "taskIllustration",
          [`Task brief: ${spec.prompt}`],
          [
            spec.region
              ? `The scene should clearly belong to the ${spec.region} region of the game world.`
              : null,
          ]
        ),
        size: spec.size ?? profile.sourceSize,
        quality: spec.quality ?? profile.quality,
        background: spec.background ?? profile.background,
        format: spec.sourceFormat ?? "png",
      },
      derived: {
        id: runtimeId,
        source: runtimeId,
        profile: "taskIllustration",
        target: buildGeneratedArtTarget("taskIllustration", {
          id: spec.id,
          taskId: spec.taskId ?? spec.id,
          format: spec.runtimeFormat ?? profile.runtimeFormat,
        }),
        kind: "contain",
        width: spec.width ?? profile.runtimeWidth,
        height: spec.height ?? profile.runtimeHeight,
        background: backgroundToHex(spec.background ?? profile.background),
      },
      meta: {
        kind: "taskIllustration",
        taskId: spec.taskId ?? spec.id,
        region: spec.region ?? null,
        title: spec.title ?? null,
      },
    });
  }

  for (const spec of specs.taskStepIllustrations ?? []) {
    const profile = GENERATED_ART_OUTPUT_RULES.taskStepIllustration;
    const runtimeId = `step-${spec.taskId}-${spec.stepId}`;
    runtimeEntries.push({
      specId: spec.id,
      runtimeId,
      target: buildGeneratedArtTarget("taskStepIllustration", {
        id: spec.id,
        taskId: spec.taskId ?? spec.id,
        stepId: spec.stepId ?? spec.id,
        format: spec.runtimeFormat ?? profile.runtimeFormat,
      }),
      source: {
        id: runtimeId,
        output: `assets/.generated-cache/sources/steps/${spec.id}.png`,
        modelTier: resolveGeneratedArtModelTier("taskStepIllustration", spec),
        preferredModel: resolveGeneratedArtArkModel("taskStepIllustration", spec),
        referenceImages: spec.referenceImages ?? [],
        prompt: buildGeneratedArtPrompt(
          "taskStepIllustration",
          [`Step brief: ${spec.prompt}`],
          [
            spec.region
              ? `The scene should clearly belong to the ${spec.region} region of the game world.`
              : null,
            spec.phase ? `This moment belongs to the ${spec.phase} phase of the mission.` : null,
          ]
        ),
        size: spec.size ?? profile.sourceSize,
        quality: spec.quality ?? profile.quality,
        background: spec.background ?? profile.background,
        format: spec.sourceFormat ?? "png",
      },
      derived: {
        id: runtimeId,
        source: runtimeId,
        profile: "taskStepIllustration",
        target: buildGeneratedArtTarget("taskStepIllustration", {
          id: spec.id,
          taskId: spec.taskId ?? spec.id,
          stepId: spec.stepId ?? spec.id,
          format: spec.runtimeFormat ?? profile.runtimeFormat,
        }),
        kind: "contain",
        width: spec.width ?? profile.runtimeWidth,
        height: spec.height ?? profile.runtimeHeight,
        background: backgroundToHex(spec.background ?? profile.background),
      },
      meta: {
        kind: "taskStepIllustration",
        taskId: spec.taskId ?? null,
        stepId: spec.stepId ?? null,
        phase: spec.phase ?? null,
        title: spec.title ?? null,
      },
    });
  }

  return runtimeEntries;
}
