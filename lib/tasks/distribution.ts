import type { AbilityLayer, AgeBand, TaskDefinition, UiDifficultyBadge } from '@/lib/course/types';
import {
  getAbilityLayerConfig,
  getFixedFirstBatchConfig,
  getRegionsConfig,
} from '@/lib/config/appConfig';
import { getStructuredTaskById, STRUCTURED_TASKS } from '@/lib/data/tasks/registry';
import { isRegionUnlocked } from '@/lib/domain/regions';

export type DistributionStage =
  | 'onboarding_intro'
  | 'fixed_first_batch'
  | 'stable_distribution';

export type RailSource =
  | 'fixed_first_batch'
  | 'scheduled_story_queue'
  | 'stable_distribution';

export type RailSlot = {
  slot_id: string;
  slot_index: number;
  task_id: string;
  region_id: string;
  source: RailSource;
  slot_kind: 'onboarding' | 'mainline' | 'daily';
  locked: boolean;
  resolved_difficulty_badge?: UiDifficultyBadge;
};

export type DistributionSnapshot = {
  onboardingIntroCompleted: boolean;
  completedTaskIds: string[];
  scheduledStoryQueue: string[];
  dailyGuidedCompleted?: boolean;
  firstRankAnimationSeen?: boolean;
  ageBand?: AgeBand | null;
  abilityLayer?: AbilityLayer | null;
  recentThemeHistory?: string[];
  boostedRegionIds?: string[];
  lifetimeCompletedTasks?: number;
};

const FOLLOWUP_BY_TRIGGER: Record<string, string> = {
  task_daily_farm_leaf_signal_sort: 'task_main_orchard_ai_doctor',
  task_daily_forest_water_source_check: 'task_main_forest_water_ai_check',
};

function getTaskOrThrow(taskId: string): TaskDefinition {
  const task = getStructuredTaskById(taskId);
  if (!task) {
    throw new Error(`Unknown structured task: ${taskId}`);
  }
  return task;
}

function slotKindFromTask(task: TaskDefinition): RailSlot['slot_kind'] {
  if (task.task_variant_type === 'onboarding') return 'onboarding';
  if (task.task_variant_type === 'mainline') return 'mainline';
  return 'daily';
}

function resolveRuntimeDifficultyBadge(
  ageBand?: AgeBand | null,
  abilityLayer?: AbilityLayer | null,
  fallback?: UiDifficultyBadge
): UiDifficultyBadge | undefined {
  if (!ageBand || !abilityLayer) return fallback;
  const match = getAbilityLayerConfig().ABILITY_LAYERS.find(
    (item) => item.age_band === ageBand && item.ability_layer === abilityLayer
  );
  return (match?.ui_difficulty_badge as UiDifficultyBadge | undefined) ?? fallback;
}

function toRailSlot(
  taskId: string,
  source: RailSource,
  slotIndex: number,
  snapshot?: DistributionSnapshot
): RailSlot {
  const task = getTaskOrThrow(taskId);
  return {
    slot_id: `${source}_${slotIndex}_${taskId}`,
    slot_index: slotIndex,
    task_id: task.task_id,
    region_id: task.region_id,
    source,
    slot_kind: slotKindFromTask(task),
    locked: false,
    resolved_difficulty_badge: resolveRuntimeDifficultyBadge(
      snapshot?.ageBand,
      snapshot?.abilityLayer,
      task.ui_difficulty_badge
    ),
  };
}

function includesLessonLayer(
  task: TaskDefinition,
  ageBand?: AgeBand | null,
  abilityLayer?: AbilityLayer | null
) {
  if (!ageBand || !abilityLayer) return true;
  if (!task.lesson_difficulty_layers?.length) return true;
  return task.lesson_difficulty_layers.includes(`${ageBand}/${abilityLayer}`);
}

function ageBandMatches(task: TaskDefinition, ageBand?: AgeBand | null) {
  if (!ageBand) return true;
  if (!task.age_band?.length) return true;
  return task.age_band.includes(ageBand);
}

function abilityLayerMatches(task: TaskDefinition, abilityLayer?: AbilityLayer | null) {
  if (!abilityLayer) return true;
  if (!task.ability_layer) return true;
  return task.ability_layer === abilityLayer;
}

function regionUnlockedForTask(task: TaskDefinition, lifetimeCompletedTasks = 0) {
  const region = getRegionsConfig().REGIONS.find((item) => item.region_id === task.region_id);
  if (!region) return true;
  return isRegionUnlocked(region, lifetimeCompletedTasks);
}

function stablePoolCandidates(snapshot: DistributionSnapshot): TaskDefinition[] {
  return STRUCTURED_TASKS.filter((task) => {
    if (!task.is_formal_task) return false;
    if (task.task_variant_type === 'onboarding') return false;
    if (!regionUnlockedForTask(task, snapshot.lifetimeCompletedTasks)) return false;
    if (!ageBandMatches(task, snapshot.ageBand)) return false;
    if (!includesLessonLayer(task, snapshot.ageBand, snapshot.abilityLayer)) return false;
    if (task.entry_mode === 'legacy_pool') return false;
    return true;
  });
}

function rankStableCandidate(task: TaskDefinition, snapshot: DistributionSnapshot) {
  let score = 0;
  if (abilityLayerMatches(task, snapshot.abilityLayer)) score += 6;
  if (includesLessonLayer(task, snapshot.ageBand, snapshot.abilityLayer)) score += 5;
  if (task.entry_mode === 'stable_distribution') score += 4;
  if (task.new_region_boost_eligible) score += 1;
  if (
    task.new_region_boost_eligible &&
    snapshot.boostedRegionIds?.includes(task.region_id)
  ) {
    score += 20;
  }
  return score;
}

export function pickStableDistributionTasks(
  snapshot: DistributionSnapshot,
  limit: number,
  blockedTaskIds: string[] = []
): TaskDefinition[] {
  const recentThemes = snapshot.recentThemeHistory ?? [];
  const blockedSet = new Set(blockedTaskIds);
  const pool = stablePoolCandidates(snapshot)
    .filter((task) => !blockedSet.has(task.task_id))
    .sort((a, b) => rankStableCandidate(b, snapshot) - rankStableCandidate(a, snapshot));

  const selected: TaskDefinition[] = [];
  const themeHistory = [...recentThemes];
  for (const task of pool) {
    if (selected.length >= limit) break;
    if (task.theme_cluster && themeHistory.includes(task.theme_cluster)) continue;
    selected.push(task);
    if (task.theme_cluster) themeHistory.push(task.theme_cluster);
  }

  if (selected.length < limit) {
    for (const task of pool) {
      if (selected.length >= limit) break;
      if (selected.some((item) => item.task_id === task.task_id)) continue;
      selected.push(task);
    }
  }

  return selected.slice(0, limit);
}

export function deriveDistributionStage(
  snapshot: DistributionSnapshot
): DistributionStage {
  const fixed = getFixedFirstBatchConfig().FIXED_SEQUENCE;
  if (!snapshot.onboardingIntroCompleted) return 'onboarding_intro';
  const fixedFormalIds = fixed.filter((taskId) => taskId !== 'onboarding_intro_new_investigator');
  const fixedCompleted = fixedFormalIds.filter((taskId) =>
    snapshot.completedTaskIds.includes(taskId)
  );
  if (fixedCompleted.length < fixedFormalIds.length) return 'fixed_first_batch';
  if (!snapshot.dailyGuidedCompleted) return 'fixed_first_batch';
  if (!snapshot.firstRankAnimationSeen) return 'fixed_first_batch';
  return 'stable_distribution';
}

export function appendFollowupQueue(
  completedTaskIds: string[],
  scheduledStoryQueue: string[]
): string[] {
  const queue = [...scheduledStoryQueue];
  for (const taskId of completedTaskIds) {
    const followupId = FOLLOWUP_BY_TRIGGER[taskId];
    if (!followupId) continue;
    if (completedTaskIds.includes(followupId)) continue;
    if (queue.includes(followupId)) continue;
    queue.push(followupId);
  }
  return queue;
}

export function buildTaskRail(snapshot: DistributionSnapshot): RailSlot[] {
  const config = getFixedFirstBatchConfig();
  const stage = deriveDistributionStage(snapshot);
  if (stage === 'onboarding_intro') {
    return [toRailSlot(config.FIXED_SEQUENCE[0]!, 'fixed_first_batch', 0, snapshot)];
  }

  if (stage === 'fixed_first_batch') {
    const fixedMainline = 'task_main_lost_pet_basic';
    if (!snapshot.completedTaskIds.includes(fixedMainline)) {
      return [toRailSlot(fixedMainline, 'fixed_first_batch', 0, snapshot)];
    }

    const pendingFixedDailies = config.FIXED_SEQUENCE.filter(
      (taskId) =>
        taskId !== 'onboarding_intro_new_investigator' &&
        taskId !== fixedMainline &&
        !snapshot.completedTaskIds.includes(taskId)
    );
    return pendingFixedDailies.map((taskId, index) =>
      toRailSlot(taskId, 'fixed_first_batch', index, snapshot)
    );
  }

  const hydratedQueue = appendFollowupQueue(
    snapshot.completedTaskIds,
    snapshot.scheduledStoryQueue
  );
  const queued = hydratedQueue.slice(0, 3);
  const queueSlots = queued.map((taskId, index) =>
    toRailSlot(taskId, 'scheduled_story_queue', index, snapshot)
  );
  if (queueSlots.length >= 3) return queueSlots;

  const queueThemes = queued
    .map((taskId) => getStructuredTaskById(taskId)?.theme_cluster)
    .filter((item): item is string => Boolean(item));
  const stableTasks = pickStableDistributionTasks(
    {
      ...snapshot,
      recentThemeHistory: [...(snapshot.recentThemeHistory ?? []), ...queueThemes],
    },
    3 - queueSlots.length,
    queued
  );
  const stableSlots = stableTasks.map((task, index) =>
    toRailSlot(task.task_id, 'stable_distribution', queueSlots.length + index, snapshot)
  );
  return [...queueSlots, ...stableSlots];
}
