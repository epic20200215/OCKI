import type { TaskDefinition } from '@/lib/course/types';

import tasksJson from '@/assets/config/tasks.json';
import topicsJson from '@/assets/config/topics.json';
import { sampleTask } from '@/lib/data/sampleTask';
import { mayorRushTask } from '@/lib/data/tasks/mayorRush';
import { tidesShellsTask } from '@/lib/data/tasks/tidesShells';

const structuredTasks = tasksJson.TASKS as TaskDefinition[];

export const STRUCTURED_TASKS = structuredTasks;
export const TOPICS = topicsJson.TOPICS;

export const LEGACY_TASK_BY_ID: Record<string, TaskDefinition> = {
  [sampleTask.task_id]: sampleTask,
  [mayorRushTask.task_id]: mayorRushTask,
  [tidesShellsTask.task_id]: tidesShellsTask,
};

export const TASK_BY_ID: Record<string, TaskDefinition> = {
  ...LEGACY_TASK_BY_ID,
  ...Object.fromEntries(structuredTasks.map((task) => [task.task_id, task])),
};

export function getTaskById(taskId: string): TaskDefinition | undefined {
  return TASK_BY_ID[taskId];
}

export function getTaskByIdOrFallback(taskId: string | undefined): TaskDefinition {
  if (taskId && TASK_BY_ID[taskId]) return TASK_BY_ID[taskId]!;
  return sampleTask;
}

export function getStructuredTaskById(taskId: string): TaskDefinition | undefined {
  return structuredTasks.find((task) => task.task_id === taskId);
}

export function getTopicById(topicId: string) {
  return TOPICS.find((topic) => topic.topic_id === topicId);
}
