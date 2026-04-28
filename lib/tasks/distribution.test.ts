import { describe, expect, it } from 'vitest';

import {
  appendFollowupQueue,
  buildTaskRail,
  deriveDistributionStage,
  pickStableDistributionTasks,
} from '@/lib/tasks/distribution';

describe('structured task distribution', () => {
  it('keeps onboarding before fixed batch', () => {
    const stage = deriveDistributionStage({
      onboardingIntroCompleted: false,
      completedTaskIds: [],
      scheduledStoryQueue: [],
      dailyGuidedCompleted: false,
      firstRankAnimationSeen: false,
    });
    expect(stage).toBe('onboarding_intro');

    const rail = buildTaskRail({
      onboardingIntroCompleted: false,
      completedTaskIds: [],
      scheduledStoryQueue: [],
      dailyGuidedCompleted: false,
      firstRankAnimationSeen: false,
    });
    expect(rail.map((slot) => slot.task_id)).toEqual([
      'onboarding_intro_new_investigator',
    ]);
  });

  it('shows mainline before fixed dailies', () => {
    const rail = buildTaskRail({
      onboardingIntroCompleted: true,
      completedTaskIds: [],
      scheduledStoryQueue: [],
      dailyGuidedCompleted: false,
      firstRankAnimationSeen: false,
    });
    expect(rail.map((slot) => slot.task_id)).toEqual([
      'task_main_lost_pet_basic',
    ]);
  });

  it('keeps fixed stage until daily guide and first rank animation are done', () => {
    const stage = deriveDistributionStage({
      onboardingIntroCompleted: true,
      completedTaskIds: [
        'task_main_lost_pet_basic',
        'task_daily_farm_leaf_signal_sort',
        'task_daily_forest_water_source_check',
      ],
      scheduledStoryQueue: [],
      dailyGuidedCompleted: false,
      firstRankAnimationSeen: false,
    });
    expect(stage).toBe('fixed_first_batch');

    const unlockedStage = deriveDistributionStage({
      onboardingIntroCompleted: true,
      completedTaskIds: [
        'task_main_lost_pet_basic',
        'task_daily_farm_leaf_signal_sort',
        'task_daily_forest_water_source_check',
      ],
      scheduledStoryQueue: [],
      dailyGuidedCompleted: true,
      firstRankAnimationSeen: true,
    });
    expect(unlockedStage).toBe('stable_distribution');
  });

  it('queues followup stories after matching fixed dailies complete', () => {
    const queue = appendFollowupQueue(
      [
        'task_main_lost_pet_basic',
        'task_daily_farm_leaf_signal_sort',
        'task_daily_forest_water_source_check',
      ],
      []
    );

    expect(queue).toEqual([
      'task_main_orchard_ai_doctor',
      'task_main_forest_water_ai_check',
    ]);
  });

  it('fills stable distribution from matching lesson layers and recent theme history', () => {
    const picked = pickStableDistributionTasks(
      {
        onboardingIntroCompleted: true,
        completedTaskIds: [
          'task_main_lost_pet_basic',
          'task_daily_farm_leaf_signal_sort',
          'task_daily_forest_water_source_check',
        ],
        scheduledStoryQueue: [],
        dailyGuidedCompleted: true,
        firstRankAnimationSeen: true,
        ageBand: '6-8',
        abilityLayer: 'L2',
        recentThemeHistory: ['pet_search'],
        lifetimeCompletedTasks: 3,
      },
      2
    );

    expect(picked).toHaveLength(2);
    expect(picked[0]?.theme_cluster).not.toBe('pet_search');
    expect(
      picked.every(
        (task) =>
          !task.lesson_difficulty_layers ||
          task.lesson_difficulty_layers.includes('6-8/L2')
      )
    ).toBe(true);
  });

  it('boosts newly unlocked regions when tasks are marked boost eligible', () => {
    const picked = pickStableDistributionTasks(
      {
        onboardingIntroCompleted: true,
        completedTaskIds: [
          'task_main_lost_pet_basic',
          'task_daily_farm_leaf_signal_sort',
          'task_daily_forest_water_source_check',
        ],
        scheduledStoryQueue: [],
        dailyGuidedCompleted: true,
        firstRankAnimationSeen: true,
        ageBand: '6-8',
        abilityLayer: 'L1',
        recentThemeHistory: [],
        boostedRegionIds: ['region_farm_wheat'],
        lifetimeCompletedTasks: 3,
      },
      1
    );

    expect(picked[0]?.region_id).toBe('region_farm_wheat');
  });
});
