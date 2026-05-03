import { describe, expect, it } from 'vitest';

import { buildWorldMapRows } from '@/lib/world/worldMapRows';

describe('buildWorldMapRows', () => {
  it('hydrates unlocked regions with task and world feedback state', () => {
    const rows = buildWorldMapRows({
      regions: [
        {
          region_id: 'region_town_ocki',
          name: '奥奇城镇',
          short_name: '奥奇城镇',
          unlock_completed_tasks: 0,
          default_open: true,
          order: 1,
        },
        {
          region_id: 'region_station_starloop',
          name: '星环探测站',
          short_name: '星环站',
          unlock_completed_tasks: 5,
          default_open: false,
          order: 2,
        },
      ],
      lifetimeTaskCompletes: 3,
      taskRailSlots: [
        {
          slot_id: 'slot_1',
          slot_index: 0,
          task_id: 'task_main_lost_pet_basic',
          region_id: 'region_town_ocki',
          source: 'fixed_first_batch',
          slot_kind: 'mainline',
          locked: false,
        },
      ],
      latestNews: [
        {
          news_id: 'news_1',
          category: 'task_feedback',
          title: '有新回信',
          body: '镇上的回信到了。',
          region_id: 'region_town_ocki',
          created_at: '2026-04-20T01:00:00.000Z',
          read_at: null,
        },
      ],
      newlyUnlockedRegionIds: ['region_town_ocki'],
    });

    expect(rows[0]).toMatchObject({
      regionId: 'region_town_ocki',
      regionName: '奥奇城镇',
      unlocked: true,
      isFreshUnlock: true,
      activeTaskCount: 1,
      action: {
        kind: 'task',
        taskId: 'task_main_lost_pet_basic',
        role: 'main',
      },
    });
    expect(rows[1]).toMatchObject({
      regionId: 'region_station_starloop',
      unlocked: false,
      isCurrentUnlock: true,
      action: {
        kind: 'task',
        taskId: 'task_main_lost_pet_basic',
        role: 'main',
      },
    });
  });
});
