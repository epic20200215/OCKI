import { describe, expect, it } from 'vitest';

import { buildLocalSquareFeedRows } from '@/lib/square/squareFeed';
import type { GrowthEventEntry } from '@/lib/stores/userStore.types';

describe('squareFeed', () => {
  it('builds local feed rows and sorts them by recency', () => {
    const growthEvents: GrowthEventEntry[] = [
      {
        id: 'growth_1',
        kind: 'license_upgrade',
        createdAt: '2026-04-20T04:00:00.000Z',
        licenseLevel: 'B',
      },
    ];

    const rows = buildLocalSquareFeedRows(
      [
        {
          card_id: 'card_old',
          attempt_id: 'a1',
          task_id: 'sample_001',
          overall_grade: 'B',
          created_at: '2026-04-19T01:00:00.000Z',
        },
        {
          card_id: 'card_new',
          attempt_id: 'a2',
          task_id: 'mayor_rush_001',
          overall_grade: 'A',
          quality: 1.88,
          created_at: '2026-04-20T01:00:00.000Z',
        },
      ],
      [
        {
          achievement_id: 'ach_tasks_1',
          unlocked_at: '2026-04-19T12:00:00.000Z',
          gems_applied_at: '',
          achievement_modal_seen: 0,
          claim_state: 'unlocked_unclaimed',
          claimed_at: null,
        },
      ],
      [
        {
          news_id: 'news_1',
          category: 'region_unlock',
          title: '区域变化',
          body: '新的区域已经解锁。',
          created_at: '2026-04-20T03:00:00.000Z',
          read_at: null,
        },
      ],
      growthEvents
    );

    expect(rows.map((row) => row.id)).toEqual([
      'self_growth_growth_1',
      'self_news_news_1',
      'self_result_card_new',
      'self_achievement_ach_tasks_1',
      'self_result_card_old',
    ]);

    expect(rows[0]).toMatchObject({
      source: 'self_growth',
      actionLabel: '查看成长',
    });
    expect(rows[1]).toMatchObject({
      source: 'self_news',
      actionLabel: '打开地图',
    });
    expect(rows[2]).toMatchObject({
      source: 'self_result',
      actionLabel: '查看结算',
    });
    expect(rows[3]).toMatchObject({
      source: 'self_achievement',
      actionLabel: '查看成就',
    });
  });
});
