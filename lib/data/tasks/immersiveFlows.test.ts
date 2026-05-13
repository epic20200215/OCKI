import { describe, expect, it } from 'vitest';

import fixedFirstBatchJson from '@/assets/config/config_fixed_first_batch.json';
import generatedAssetSpecs from '@/assets/generated-asset-specs.json';
import type { TaskDefinition, TaskStep } from '@/lib/course/types';
import { getStructuredTaskById } from '@/lib/data/tasks/registry';

const FIXED_SEQUENCE = fixedFirstBatchJson.FIXED_SEQUENCE;
const FOLLOWUP_QUEUE = fixedFirstBatchJson.FOLLOWUP_QUEUE_IDS;

function requireTask(taskId: string): TaskDefinition {
  const task = getStructuredTaskById(taskId);
  expect(task, `expected structured task ${taskId} to exist`).toBeDefined();
  return task!;
}

function requireStep(task: TaskDefinition, stepId: string): TaskStep {
  const step = task.steps.find((candidate) => candidate.step_id === stepId);
  expect(step, `expected ${task.task_id} to contain step ${stepId}`).toBeDefined();
  return step!;
}

describe('immersive launch task flows', () => {
  it('keeps the fixed first-batch and followup queue aligned with the launch chain', () => {
    expect(FIXED_SEQUENCE).toEqual([
      'onboarding_intro_new_investigator',
      'task_main_lost_pet_basic',
      'task_daily_farm_leaf_signal_sort',
      'task_daily_forest_water_source_check',
    ]);
    expect(FOLLOWUP_QUEUE).toEqual([
      'task_main_orchard_ai_doctor',
      'task_main_forest_water_ai_check',
    ]);
  });

  it('preserves immersive evidence shells on the shipped fixed and followup tasks', () => {
    const expectedShells = [
      ['task_main_lost_pet_basic', 'B01', 'incoming_call'],
      ['task_main_lost_pet_basic', 'B02', 'hotspot_scene'],
      ['task_daily_farm_leaf_signal_sort', 'C02', 'photo_board'],
      ['task_daily_forest_water_source_check', 'D02', 'photo_board'],
      ['task_main_orchard_ai_doctor', 'E02', 'photo_board'],
      ['task_main_orchard_ai_doctor', 'E03', 'photo_board'],
      ['task_main_orchard_ai_doctor', 'E09', 'photo_board'],
      ['task_main_forest_water_ai_check', 'F02', 'broadcast'],
      ['task_main_forest_water_ai_check', 'F03', 'photo_board'],
      ['task_main_forest_water_ai_check', 'F09', 'photo_board'],
    ] as const;

    for (const [taskId, stepId, mode] of expectedShells) {
      const step = requireStep(requireTask(taskId), stepId);
      expect(step.interaction_payload?.mode).toBe(mode);
      expect(step.interaction_payload?.items.length ?? 0).toBeGreaterThan(0);
    }
  });

  it('keeps each shipped AI mainline wired to generate and validation stages', () => {
    const launchedMainlines = [
      'task_main_lost_pet_basic',
      'task_main_orchard_ai_doctor',
      'task_main_forest_water_ai_check',
    ];

    for (const taskId of launchedMainlines) {
      const task = requireTask(taskId);
      const aiGenerateSteps = task.steps.filter((step) => step.step_type === 'ai_generate');
      const qualityCheckSteps = task.steps.filter((step) => step.step_type === 'quality_check');

      expect(aiGenerateSteps, `${taskId} should keep exactly one ai_generate stage`).toHaveLength(1);
      expect(qualityCheckSteps, `${taskId} should keep exactly one quality_check stage`).toHaveLength(1);
      expect(aiGenerateSteps[0]?.ai_generate_presentation?.source_step_ids?.length ?? 0).toBeGreaterThan(0);
      expect(qualityCheckSteps[0]?.quality_source_step_id).toBeTruthy();
      expect(qualityCheckSteps[0]?.quality_source_step_ids?.length ?? 0).toBeGreaterThan(0);
      expect(qualityCheckSteps[0]?.on_pass_step_id).toBeTruthy();
    }
  });

  it('keeps the first lost-pet mainline as the immersive B01-B11 template', () => {
    const task = requireTask('task_main_lost_pet_basic');
    expect(task.steps.map((step) => step.step_id)).toEqual([
      'B01',
      'B02',
      'B03',
      'B04',
      'B05',
      'B06',
      'B07',
      'B08',
      'B09',
      'B10',
      'B11',
    ]);

    expect(requireStep(task, 'B01').presentation?.shell).toBe('incoming_call');
    expect(requireStep(task, 'B02').presentation?.shell).toBe('hotspot_scene');
    expect(requireStep(task, 'B03').presentation?.shell).toBe('cleaning_table');
    expect(requireStep(task, 'B06').step_type).toBe('ai_generate');

    const qualityStep = requireStep(task, 'B07');
    expect(qualityStep.step_type).toBe('quality_check');
    expect(qualityStep.on_pass_step_id).toBe('B09');
    expect(qualityStep.on_fail_step_id).toBe('B08');
    expect(qualityStep.quality_source_step_ids).toEqual(['B03', 'B04', 'B05']);
    expect(requireStep(task, 'B08').next_step_id).toBe('B07');
    expect(requireStep(task, 'B11').presentation?.shell).toBe('result_scene');
  });

  it('keeps generated step-art specs aligned with real task steps', () => {
    for (const spec of generatedAssetSpecs.taskStepIllustrations) {
      const task = requireTask(spec.taskId);
      const step = requireStep(task, spec.stepId);
      expect(step.step_id).toBe(spec.stepId);
    }
  });
});
