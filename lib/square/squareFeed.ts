import type { SquareMessageIconId } from '@/components/ui/SecondBatchIcon';
import { ACHIEVEMENT_DEFS } from '@/lib/achievements/catalog';
import { getTaskById } from '@/lib/data/tasks/registry';
import type { AchievementRow } from '@/lib/db/achievementRepository';
import type { NewsFeedItem } from '@/lib/db/newsFeedRepository';
import type { ResultCardRow } from '@/lib/db/resultCardRepository';
import type { GrowthEventEntry } from '@/lib/stores/userStore.types';

export type LocalSquareFeedRow =
  | {
      id: string;
      source: 'self_result';
      createdAt: string;
      congratCount: number;
      iconId: SquareMessageIconId;
      title: string;
      body: string;
      actionLabel: string;
      cardId: string;
    }
  | {
      id: string;
      source: 'self_achievement';
      createdAt: string;
      congratCount: number;
      iconId: SquareMessageIconId;
      title: string;
      body: string;
      actionLabel: string;
      achievementId: string;
    }
  | {
      id: string;
      source: 'self_news';
      createdAt: string;
      congratCount: number;
      iconId: SquareMessageIconId;
      title: string;
      body: string;
      actionLabel: string;
      route: '/world-map' | '/today-briefing';
    }
  | {
      id: string;
      source: 'self_growth';
      createdAt: string;
      congratCount: number;
      iconId: SquareMessageIconId;
      title: string;
      body: string;
      actionLabel: string;
      route: '/growth';
    };

function gradeLabel(grade: string | null | undefined) {
  return grade || 'B';
}

function achievementTitle(achievementId: string) {
  return ACHIEVEMENT_DEFS.find((item) => item.id === achievementId)?.titleKey ?? achievementId;
}

function buildResultRows(resultCards: ResultCardRow[]): LocalSquareFeedRow[] {
  return resultCards.slice(0, 4).map((card) => {
    const task = getTaskById(card.task_id);
    const taskTitle = task?.title ?? card.task_id;
    const qualityText =
      typeof card.quality === 'number' ? `，火花 ${card.quality.toFixed(2)}` : '';

    return {
      id: `self_result_${card.card_id}`,
      source: 'self_result',
      createdAt: card.created_at,
      congratCount: 12,
      iconId: 'square_task_result',
      title: '你刚完成了一次委托',
      body: `《${taskTitle}》评级 ${gradeLabel(card.overall_grade)}${qualityText}，这次进展已经被广场记录下来了。`,
      actionLabel: '查看结算',
      cardId: card.card_id,
    };
  });
}

function buildAchievementRows(achievements: AchievementRow[]): LocalSquareFeedRow[] {
  return achievements.slice(0, 4).map((row) => ({
    id: `self_achievement_${row.achievement_id}`,
    source: 'self_achievement',
    createdAt: row.unlocked_at,
    congratCount: 8,
    iconId: 'square_achievement',
    title: '你解锁了新的成就',
    body: `成就 ${achievementTitle(row.achievement_id)} 已写入成长记录，这个节点也会留在广场动态里。`,
    actionLabel: '查看成就',
    achievementId: row.achievement_id,
  }));
}

function buildNewsRows(newsItems: NewsFeedItem[]): LocalSquareFeedRow[] {
  return newsItems
    .filter((item) => item.category === 'task_feedback' || item.category === 'region_unlock')
    .slice(0, 4)
    .map((item) => ({
      id: `self_news_${item.news_id}`,
      source: 'self_news' as const,
      createdAt: item.created_at,
      congratCount: item.category === 'region_unlock' ? 15 : 10,
      iconId: item.category === 'region_unlock' ? 'square_region_unlock' : 'square_task_feedback',
      title: item.category === 'region_unlock' ? '世界地图发生了变化' : '任务后的世界回响到了',
      body: item.body,
      actionLabel: item.category === 'region_unlock' ? '打开地图' : '查看通讯',
      route: item.category === 'region_unlock' ? '/world-map' : '/today-briefing',
    }));
}

function buildGrowthEventRows(growthEvents: GrowthEventEntry[]): LocalSquareFeedRow[] {
  return growthEvents.slice(0, 6).map((event) => {
    if (event.kind === 'license_upgrade') {
      return {
        id: `self_growth_${event.id}`,
        source: 'self_growth' as const,
        createdAt: event.createdAt,
        congratCount: 18,
        iconId: 'square_license_upgrade',
        title: '你的许可证升级了',
        body: `探索许可证已经提升到 ${event.licenseLevel} 级，这次关键成长会同步出现在广场里。`,
        actionLabel: '查看成长',
        route: '/growth',
      };
    }

    if (event.kind === 'rank_up') {
      return {
        id: `self_growth_${event.id}`,
        source: 'self_growth' as const,
        createdAt: event.createdAt,
        congratCount: 20,
        iconId: 'square_rank_up',
        title: '你完成了一次升段',
        body: `当前已经进入新的成长段位 ${event.rankNameKey}，这次进化会影响后续任务分发和广场展示。`,
        actionLabel: '查看成长',
        route: '/growth',
      };
    }

    return {
      id: `self_growth_${event.id}`,
      source: 'self_growth' as const,
      createdAt: event.createdAt,
      congratCount: 14,
      iconId: 'square_star_up',
      title: '你又升了一颗星',
      body: `当前段位下的成长星级已经提升到 ${event.starCount} 星，继续完成委托就能冲向下一次进化。`,
      actionLabel: '查看成长',
      route: '/growth',
    };
  });
}

export function buildLocalSquareFeedRows(
  resultCards: ResultCardRow[],
  achievements: AchievementRow[],
  newsItems: NewsFeedItem[],
  growthEvents: GrowthEventEntry[]
): LocalSquareFeedRow[] {
  return [
    ...buildResultRows(resultCards),
    ...buildAchievementRows(achievements),
    ...buildNewsRows(newsItems),
    ...buildGrowthEventRows(growthEvents),
  ].sort((left, right) => +new Date(right.createdAt) - +new Date(left.createdAt));
}
