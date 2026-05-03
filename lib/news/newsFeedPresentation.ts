import type { NewsFeedItem } from '@/lib/db/newsFeedRepository';

export type NewsFeedCategory =
  | 'player_highlight'
  | 'task_feedback'
  | 'region_unlock'
  | 'achievement_unlock';

type NewsCategoryMeta = {
  badge: string;
  icon: string;
  tone: 'mint' | 'yellow' | 'lavender' | 'warm' | 'white';
  actionLabel: string;
};

const CATEGORY_META: Record<NewsFeedCategory, NewsCategoryMeta> = {
  player_highlight: {
    badge: '玩家高光',
    icon: 'sparkles-outline',
    tone: 'mint',
    actionLabel: '查看结算档案',
  },
  task_feedback: {
    badge: '世界回响',
    icon: 'mail-open-outline',
    tone: 'warm',
    actionLabel: '查看通讯回信',
  },
  region_unlock: {
    badge: '区域变化',
    icon: 'map-outline',
    tone: 'yellow',
    actionLabel: '打开世界地图',
  },
  achievement_unlock: {
    badge: '成就更新',
    icon: 'ribbon-outline',
    tone: 'lavender',
    actionLabel: '查看成就',
  },
};

const FALLBACK_META: NewsCategoryMeta = {
  badge: '今日新闻',
  icon: 'newspaper-outline',
  tone: 'white',
  actionLabel: '查看详情',
};

export function getNewsCategoryMeta(category: string): NewsCategoryMeta {
  return CATEGORY_META[category as NewsFeedCategory] ?? FALLBACK_META;
}

export function relativeNewsTime(iso: string, locale = 'zh-CN') {
  const now = Date.now();
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return '--';
  const diffMinutes = Math.max(1, Math.floor((now - then) / 60000));
  const zh = locale.startsWith('zh');
  if (diffMinutes < 60) {
    return zh ? `${diffMinutes} 分钟前` : `${diffMinutes}m ago`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return zh ? `${diffHours} 小时前` : `${diffHours}h ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  return zh ? `${diffDays} 天前` : `${diffDays}d ago`;
}

export function summarizeNewsFeed(items: NewsFeedItem[]) {
  return items.reduce(
    (acc, item) => {
      if (item.category === 'player_highlight') acc.highlights += 1;
      else if (item.category === 'task_feedback') acc.feedback += 1;
      else if (item.category === 'region_unlock') acc.regions += 1;
      else if (item.category === 'achievement_unlock') acc.achievements += 1;
      if (!item.read_at) acc.unread += 1;
      return acc;
    },
    { unread: 0, highlights: 0, feedback: 0, regions: 0, achievements: 0 }
  );
}
