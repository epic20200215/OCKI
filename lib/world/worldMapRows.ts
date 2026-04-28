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
      pathname: '/communications' | '/tasks';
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

function clamp01(v: number) {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function slotRole(slotKind: RailSlot['slot_kind']): 'main' | 'sub' {
  return slotKind === 'mainline' || slotKind === 'onboarding' ? 'main' : 'sub';
}

export function buildWorldMapRows({
  regions,
  lifetimeTaskCompletes,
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
  const nextLockedIndex = regions.findIndex(
    (item) => lifetimeTaskCompletes < item.unlock_completed_tasks
  );

  return regions.map((item, index) => {
    const unlocked = lifetimeTaskCompletes >= item.unlock_completed_tasks;
    const isCurrentUnlock = !unlocked && index === nextLockedIndex;
    const prevRequired = index <= 0 ? 0 : regions[index - 1]?.unlock_completed_tasks ?? 0;
    const total = Math.max(1, item.unlock_completed_tasks - prevRequired);
    const current = Math.min(total, Math.max(0, lifetimeTaskCompletes - prevRequired));
    const activeSlots = taskRailSlots.filter(
      (slot) => !slot.locked && slot.region_id === item.region_id
    );
    const spotlightSlot = activeSlots[0] ?? null;
    const spotlightTask = spotlightSlot ? getTaskById(spotlightSlot.task_id) : null;
    const regionNews =
      latestNews.find((news) => news.region_id === item.region_id) ?? null;

    let action: WorldMapRegionAction = null;
    if (unlocked && spotlightSlot) {
      action = {
        kind: 'task',
        label: activeSlots.length > 1 ? '查看本区委托' : '前往委托',
        taskId: spotlightSlot.task_id,
        role: slotRole(spotlightSlot.slot_kind),
      };
    } else if (unlocked && regionNews?.category === 'task_feedback') {
      action = {
        kind: 'route',
        label: '查看回信',
        pathname: '/communications',
      };
    } else if (unlocked || isCurrentUnlock) {
      action = {
        kind: 'route',
        label: isCurrentUnlock ? '继续当前委托' : '浏览任务页',
        pathname: '/tasks',
      };
    }

    return {
      regionId: item.region_id,
      regionName: getRegionLabel(item.region_id, item.short_name ?? item.name),
      required: item.unlock_completed_tasks,
      unlocked,
      isCurrentUnlock,
      isFreshUnlock: newlyUnlockedRegionIds.includes(item.region_id),
      progress: clamp01(current / total),
      progressCurrent: current,
      progressTotal: total,
      activeTaskCount: activeSlots.length,
      latestNewsTitle: regionNews?.title ?? null,
      latestNewsBody: regionNews?.body ?? null,
      spotlightTaskTitle: spotlightTask?.title ?? null,
      action,
    };
  });
}
