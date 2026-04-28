import { describe, expect, it } from 'vitest';

import {
  getNewsCategoryMeta,
  summarizeNewsFeed,
} from '@/lib/news/newsFeedPresentation';

describe('newsFeedPresentation', () => {
  it('maps known categories to badges and actions', () => {
    expect(getNewsCategoryMeta('player_highlight')).toMatchObject({
      badge: '玩家高光',
      actionLabel: '查看结算档案',
    });
    expect(getNewsCategoryMeta('region_unlock')).toMatchObject({
      badge: '区域变化',
      actionLabel: '打开世界地图',
    });
  });

  it('summarizes feed counts by category and unread state', () => {
    expect(
      summarizeNewsFeed([
        {
          news_id: 'n1',
          category: 'player_highlight',
          title: '',
          body: '',
          created_at: '2026-04-20T00:00:00.000Z',
          read_at: null,
        },
        {
          news_id: 'n2',
          category: 'task_feedback',
          title: '',
          body: '',
          created_at: '2026-04-20T00:00:00.000Z',
          read_at: '2026-04-20T01:00:00.000Z',
        },
        {
          news_id: 'n3',
          category: 'achievement_unlock',
          title: '',
          body: '',
          created_at: '2026-04-20T00:00:00.000Z',
          read_at: null,
        },
      ])
    ).toEqual({
      unread: 2,
      highlights: 1,
      feedback: 1,
      regions: 0,
      achievements: 1,
    });
  });
});
