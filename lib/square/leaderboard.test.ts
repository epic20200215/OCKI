import { describe, expect, it } from 'vitest';

import { buildSquareLeaderboard } from '@/lib/square/leaderboard';
import type { SquareMockUser } from '@/lib/square/mockSquareData';

const REGIONS = [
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
  {
    region_id: 'region_lab_future',
    name: '未来科技馆',
    short_name: '科技馆',
    unlock_completed_tasks: 10,
    default_open: false,
    order: 3,
  },
] as const;

describe('buildSquareLeaderboard', () => {
  it('sorts leaderboard rows and keeps current region context', () => {
    const selfUser: SquareMockUser = {
      id: 'self',
      nickname: '你',
      avatarEmoji: '✨',
      avatarColor: '#FFE28A',
      rankNameKey: 'rank_assistant',
      starCount: 2,
    };

    const snapshot = buildSquareLeaderboard({
      selfUser,
      mockUsers: [
        {
          id: 'u_top',
          nickname: 'Top',
          avatarEmoji: '🏆',
          avatarColor: '#fff',
          rankNameKey: 'rank_researcher',
          starCount: 3,
        },
        {
          id: 'u_mid',
          nickname: 'Mid',
          avatarEmoji: '⭐',
          avatarColor: '#fff',
          rankNameKey: 'rank_assistant',
          starCount: 3,
        },
      ],
      followedIds: ['u_mid'],
      lifetimeTaskCompletes: 6,
      regions: [...REGIONS],
    });

    expect(snapshot.activeRegionId).toBe('region_station_starloop');
    expect(snapshot.activeRegionName).toBe('星环探测站');
    expect(snapshot.nextRegionName).toBe('未来科技馆');
    expect(snapshot.rows.map((row) => row.userId)).toEqual(['u_top', 'u_mid', 'self']);
    expect(snapshot.selfRow.position).toBe(3);
    expect(snapshot.gapToNext).toBe(1);
    expect(snapshot.rows[1]).toMatchObject({ isFollowed: true });
  });
});
