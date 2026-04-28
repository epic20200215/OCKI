import {
  GENERATED_ART_META,
  GENERATED_ART_SOURCES,
  type GeneratedArtId,
} from '@/lib/assets/generatedArtRegistry';

type GeneratedArtMetaRecord = Record<string, Record<string, unknown>>;

const ART_META = GENERATED_ART_META as GeneratedArtMetaRecord;

export function hasGeneratedArtSource(id: string): id is GeneratedArtId {
  return Object.prototype.hasOwnProperty.call(GENERATED_ART_SOURCES, id);
}

export function buildGeneratedTaskIllustrationId(taskId: string) {
  return `task-${taskId}`;
}

export function buildGeneratedTaskStepIllustrationId(taskId: string, stepId: string) {
  return `step-${taskId}-${stepId}`;
}

export function buildGeneratedNewsCoverId(category: string) {
  return `news-${category}`;
}

export function buildGeneratedNpcDialoguePortraitId(npcId: string, expression: string) {
  return `npc-dialogue-${npcId}-${expression}`;
}

export function resolveGeneratedTaskIllustrationId(taskId: string) {
  const candidate = buildGeneratedTaskIllustrationId(taskId);
  return hasGeneratedArtSource(candidate) ? candidate : undefined;
}

export function resolveGeneratedTaskStepIllustrationId(taskId: string, stepId: string) {
  const candidate = buildGeneratedTaskStepIllustrationId(taskId, stepId);
  return hasGeneratedArtSource(candidate) ? candidate : undefined;
}

export function resolveGeneratedNewsCoverId(category: string) {
  const candidate = buildGeneratedNewsCoverId(category);
  return hasGeneratedArtSource(candidate) ? candidate : undefined;
}

export function resolveGeneratedNpcDialoguePortraitId(npcId: string, expression: string) {
  const candidate = buildGeneratedNpcDialoguePortraitId(npcId, expression);
  return hasGeneratedArtSource(candidate) ? candidate : undefined;
}

export function listGeneratedArtIdsByKind(kind: string): string[] {
  return Object.entries(ART_META)
    .filter(([, value]) => value.kind === kind)
    .map(([id]) => id);
}
