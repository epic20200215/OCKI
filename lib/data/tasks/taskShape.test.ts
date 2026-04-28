import { describe, expect, it } from 'vitest';

import type { TaskDefinition, TaskStep } from '@/lib/course/types';
import { TASK_BY_ID } from '@/lib/data/tasks/registry';

const STEP_TYPES = new Set<TaskStep['step_type']>([
  'narrative',
  'single_choice',
  'multi_choice',
  'text_input',
  'ai_generate',
  'quality_check',
  'review',
  'iteration_choice',
]);

function assertTaskShape(task: TaskDefinition) {
  expect(typeof task.task_id).toBe('string');
  expect(task.task_id.length).toBeGreaterThan(0);
  expect(typeof task.title).toBe('string');
  expect(typeof task.region_id).toBe('string');
  if (task.age_tier) {
    expect(['6-8', '8-12', '12-15']).toContain(task.age_tier);
  }
  if (task.age_band) {
    expect(task.age_band.length).toBeGreaterThan(0);
    for (const band of task.age_band) {
      expect(['6-8', '9-12', '13-15']).toContain(band);
    }
  }
  expect(Array.isArray(task.steps)).toBe(true);
  expect(task.steps.length).toBeGreaterThan(0);
  const indices = task.steps.map((s) => s.step_index);
  const uniq = new Set(indices);
  expect(uniq.size).toBe(indices.length);
  for (const s of task.steps) {
    expect(STEP_TYPES.has(s.step_type)).toBe(true);
    expect(typeof s.phase).toBe('string');
    expect(typeof s.instruction).toBe('string');
    if (s.step_type === 'single_choice' || s.step_type === 'multi_choice' || s.step_type === 'iteration_choice') {
      expect(Array.isArray(s.options)).toBe(true);
      expect((s.options?.length ?? 0) > 0).toBe(true);
    }
    if (s.completion_rule?.mode === 'select_any') {
      expect((s.completion_rule.min ?? 0) > 0).toBe(true);
    }
  }
}

describe('bundled task definitions', () => {
  it('each registered task matches minimal schema', () => {
    for (const task of Object.values(TASK_BY_ID)) {
      assertTaskShape(task);
    }
  });
});
