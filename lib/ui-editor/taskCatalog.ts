import type { TaskDefinition } from '@/lib/course/types';
import { getRegionsConfig } from '@/lib/config/appConfig';
import { STRUCTURED_TASKS, TOPICS } from '@/lib/data/tasks/registry';
import { computeTaskRankXp } from '@/lib/domain/rankXp';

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
  const rankXp = computeTaskRankXp({
    taskVariantType: task.task_variant_type,
    baseScore: task.base_score,
    qualityWeight: 1,
    iterationBonus: 1,
  });

  return `段位积分 +${rankXp}`;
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
