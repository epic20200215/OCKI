import type { RegionsConfig } from '@/lib/config/configManager';
import { getTaskById } from '@/lib/data/tasks/registry';
import type { NewsFeedItem } from '@/lib/db/newsFeedRepository';
import { getRegionLabel } from '@/lib/regions/regionPresentation';
import type { RailSlot } from '@/lib/tasks/distribution';

export type WorldMapRegionAction =
  | {
      kind: 'task';
      label: string;
      taskId: string;
      role: 'main' | 'sub';
    }
  | {
      kind: 'route';
      label: string;
      pathname: '/today-briefing';
    }
  | null;

export type WorldMapRegionRow = {
  regionId: string;
  regionName: string;
  required: number;
  unlocked: boolean;
  isCurrentUnlock: boolean;
  isFreshUnlock: boolean;
  progress: number;
  progressCurrent: number;
  progressTotal: number;
  activeTaskCount: number;
  latestNewsTitle: string | null;
  latestNewsBody: string | null;
  spotlightTaskTitle: string | null;
  action: WorldMapRegionAction;
};

function slotRole(slotKind: RailSlot['slot_kind']): 'main' | 'sub' {
  return slotKind === 'mainline' || slotKind === 'onboarding' ? 'main' : 'sub';
}

export function buildWorldMapRows({
  regions,
  taskRailSlots,
  latestNews,
  newlyUnlockedRegionIds,
}: {
  regions: RegionsConfig['REGIONS'];
  lifetimeTaskCompletes: number;
  taskRailSlots: RailSlot[];
  latestNews: NewsFeedItem[];
  newlyUnlockedRegionIds: string[];
}): WorldMapRegionRow[] {
  return regions.map((item) => {
    const activeSlots = taskRailSlots.filter(
      (slot) => !slot.locked && slot.region_id === item.region_id
    );
    const spotlightSlot = activeSlots[0] ?? null;
    const spotlightTask = spotlightSlot ? getTaskById(spotlightSlot.task_id) : null;
    const regionNews = latestNews.find((news) => news.region_id === item.region_id) ?? null;

    let action: WorldMapRegionAction = null;
    if (spotlightSlot) {
      action = {
        kind: 'task',
        label: '继续当前委托',
        taskId: spotlightSlot.task_id,
        role: slotRole(spotlightSlot.slot_kind),
      };
    } else if (regionNews?.category === 'task_feedback') {
      action = {
        kind: 'route',
        label: '查看反馈',
        pathname: '/today-briefing',
      };
    }

    return {
      regionId: item.region_id,
      regionName: getRegionLabel(item.region_id, item.short_name ?? item.name),
      required: 0,
      unlocked: true,
      isCurrentUnlock: false,
      isFreshUnlock: newlyUnlockedRegionIds.includes(item.region_id),
      progress: 1,
      progressCurrent: 1,
      progressTotal: 1,
      activeTaskCount: activeSlots.length,
      latestNewsTitle: regionNews?.title ?? null,
      latestNewsBody: regionNews?.body ?? null,
      spotlightTaskTitle: spotlightTask?.title ?? null,
      action,
    };
  });
}
