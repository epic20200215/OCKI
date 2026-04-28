import type { AbilityKey, AbilityRewardWeights, TaskDefinition } from '@/lib/course/types';
import { getRegionsConfig, getRewardsConfig } from '@/lib/config/appConfig';
import { STRUCTURED_TASKS, TOPICS } from '@/lib/data/tasks/registry';
import { mainTaskGems } from '@/lib/domain/gems';

export type GmTaskCatalogRow = {
  taskId: string;
  taskType: string;
  licenseDifficulty: string;
  realDifficulty: string;
  title: string;
  topic: string;
  region: string;
  rewardSummary: string;
  searchText: string;
};

const TYPE_LABELS: Record<string, string> = {
  onboarding: '引导',
  mainline: '主线',
  daily: '日常',
  probe: '探针',
};

const ABILITY_LABELS: Record<AbilityKey, string> = {
  autonomy: '自主',
  questioning: '提问',
  judgment: '判断',
  creativity: '创造',
  perception: '观察',
  collaboration: '协作',
};

function normalizeWeights(weights?: AbilityRewardWeights): AbilityRewardWeights {
  const fallback: AbilityRewardWeights = {
    autonomy: 1 / 6,
    questioning: 1 / 6,
    judgment: 1 / 6,
    creativity: 1 / 6,
    perception: 1 / 6,
    collaboration: 1 / 6,
  };
  if (!weights) return fallback;

  const total = Object.values(weights).reduce((sum, value) => sum + (value ?? 0), 0);
  if (total <= 0) return fallback;

  return {
    autonomy: (weights.autonomy ?? 0) / total,
    questioning: (weights.questioning ?? 0) / total,
    judgment: (weights.judgment ?? 0) / total,
    creativity: (weights.creativity ?? 0) / total,
    perception: (weights.perception ?? 0) / total,
    collaboration: (weights.collaboration ?? 0) / total,
  };
}

function getTaskTypeLabel(task: TaskDefinition) {
  return TYPE_LABELS[task.task_variant_type ?? ''] ?? (task.task_variant_type || '未标记');
}

function getRealDifficulty(task: TaskDefinition) {
  if (task.lesson_difficulty_layers?.length) {
    return task.lesson_difficulty_layers.join(' / ');
  }

  const ageBand = task.age_band?.join(', ') ?? '全部年龄';
  return `${ageBand} · ${task.ability_layer ?? '-'}`;
}

function getRewardSummary(task: TaskDefinition) {
  const rewards = getRewardsConfig();
  const gemReward = task.task_variant_type === 'mainline' ? mainTaskGems(rewards) : rewards.SUB_TASK_GEM_BASE;
  const baseScore = task.base_score ?? (task.task_variant_type === 'mainline' ? 3 : 2);
  const weights = normalizeWeights(task.ability_reward_weights);
  const highlight = (Object.keys(weights) as AbilityKey[])
    .sort((a, b) => weights[b] - weights[a])
    .slice(0, 2)
    .map((key) => ABILITY_LABELS[key])
    .join('、');

  return `${gemReward}晶币 / 能力${baseScore}${highlight ? ` / ${highlight}` : ''}`;
}

export function buildGmTaskCatalog(): GmTaskCatalogRow[] {
  const topicMap = new Map(TOPICS.map((topic) => [topic.topic_id, topic.topic_name]));
  const regionMap = new Map(getRegionsConfig().REGIONS.map((region) => [region.region_id, region.name]));

  return [...STRUCTURED_TASKS]
    .map((task) => {
      const taskType = getTaskTypeLabel(task);
      const licenseDifficulty = task.ui_difficulty_badge ?? '-';
      const realDifficulty = getRealDifficulty(task);
      const topic = topicMap.get(task.topic_id ?? '') ?? '-';
      const region = regionMap.get(task.region_id) ?? task.region_id;
      const rewardSummary = getRewardSummary(task);

      return {
        taskId: task.task_id,
        taskType,
        licenseDifficulty,
        realDifficulty,
        title: task.title,
        topic,
        region,
        rewardSummary,
        searchText: [
          task.task_id,
          task.title,
          task.topic_id,
          topic,
          task.region_id,
          region,
          task.task_variant_type,
          task.ui_difficulty_badge,
          realDifficulty,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase(),
      };
    })
    .sort((a, b) => a.taskId.localeCompare(b.taskId));
}

export const GM_TASK_CATALOG = buildGmTaskCatalog();
export const GM_TASK_ID_SET = new Set(GM_TASK_CATALOG.map((item) => item.taskId));
