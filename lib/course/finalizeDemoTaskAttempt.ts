import type { SQLiteDatabase } from 'expo-sqlite';

import { syncAchievementUnlocksByMetrics } from '@/lib/achievements/syncUnlocks';
import { logEvent } from '@/lib/analytics/telemetry';
import { getRankConfig, getRewardsConfig } from '@/lib/config/appConfig';
import { ConfigManager } from '@/lib/config/configManager';
import type { AttemptState, TaskDefinition } from '@/lib/course/types';
import { upsertAbilitySnapshot } from '@/lib/db/abilitySnapshotRepository';
import { insertGemTransaction } from '@/lib/db/gemTransactionRepository';
import { insertNewsFeedItem } from '@/lib/db/newsFeedRepository';
import { insertNpcMessage } from '@/lib/db/npcMessageRepository';
import { upsertNpcThread } from '@/lib/db/npcThreadRepository';
import { insertResultCard } from '@/lib/db/resultCardRepository';
import { completeAttempt } from '@/lib/db/taskAttemptRepository';
import { toCalendarDay } from '@/lib/domain/calendar';
import { listNewlyUnlockedRegions } from '@/lib/domain/regions';
import { rankXpStepValue, resolveRankXpSnapshot } from '@/lib/domain/rankXp';
import { gradeFromQuality, resolveAttemptQuality } from '@/lib/domain/resultGrade';
import type { UserProfileState } from '@/lib/stores/userStore.types';

type TaskRole = 'main' | 'sub';

export type FinalizeDemoTaskSummary = {
  grade: string;
  gems: number;
  bonusGems: number;
  quality: number;
  taskTitle: string;
  firstAchievementId: string | null;
  rankXpGain: number;
  abilityGainTotal: number;
  abilityHighlights: { abilityKey: keyof UserProfileState['abilities']; gain: number }[];
  worldFeedbackAction:
    | {
        kind: 'thread';
        label: string;
        threadId: string;
      }
    | {
        kind: 'world_map';
        label: string;
      }
    | null;
};

const STRUCTURED_FEEDBACK: Record<
  string,
  {
    newsTitle: string;
    newsBody: string;
    npcId: string;
    npcName: string;
    message: string;
  }
> = {
  task_main_lost_pet_basic: {
    newsTitle: '今日新闻：奥奇城镇的小伙伴回家了',
    newsBody: '你帮奥奇城镇找回了走失宠物，公告栏附近的求助终于可以撤下来了。',
    npcId: 'npc_yaya',
    npcName: '丫丫',
    message: '真的找到了！谢谢你先把线索理清，不然我们根本不会先去公告栏后面找。',
  },
  task_daily_farm_leaf_signal_sort: {
    newsTitle: '今日新闻：果园样本整理完成',
    newsBody: '麦穗农场已经把第一批可用叶片样本分出来了，后续训练很快就能开始。',
    npcId: 'npc_ahe',
    npcName: '阿禾',
    message: '你上次帮我留下的那批清晰样本，这次真的能拿去训练果园小医生了。',
  },
  task_daily_forest_water_source_check: {
    newsTitle: '今日新闻：森林先锁定了采样点',
    newsBody: '回声森林已经沿着你锁定的河段开始采样，后续检查会更快推进。',
    npcId: 'npc_guoguo',
    npcName: '果果',
    message: '我们已经照着你选的位置去采样了，终于不用在整条溪流里乱找啦。',
  },
  task_main_orchard_ai_doctor: {
    newsTitle: '今日新闻：果园小医生开始值班',
    newsBody: '训练完成后的识别助手已经能帮农场先做第一轮分类了。',
    npcId: 'npc_ahe',
    npcName: '阿禾',
    message: '今天真的靠它先分出了两批样本，果园终于没那么乱了。',
  },
  task_main_forest_water_ai_check: {
    newsTitle: '今日新闻：溪流体检结果出炉',
    newsBody: '新的初步检查助手已经能把更可疑的水样先标出来，森林巡查轻松多了。',
    npcId: 'npc_guoguo',
    npcName: '果果',
    message: '现在我们终于能分清哪些只是自然浑浊，哪些真的要优先警报了。',
  },
};

type FinalizeDemoTaskAttemptParams = {
  attempt: AttemptState;
  db: SQLiteDatabase;
  role: TaskRole;
  task: TaskDefinition;
  recordTaskCompletion: UserProfileState['recordTaskCompletion'];
  recordStructuredCommissionCompletion: UserProfileState['recordStructuredCommissionCompletion'];
  getUserState: () => UserProfileState;
};

export async function finalizeDemoTaskAttempt({
  attempt,
  db,
  role,
  task,
  recordTaskCompletion,
  recordStructuredCommissionCompletion,
  getUserState,
}: FinalizeDemoTaskAttemptParams): Promise<FinalizeDemoTaskSummary | null> {
  try {
    await completeAttempt(db, attempt.attemptId);
  } catch {
    /* noop */
  }

  const rewards = getRewardsConfig();
  const rank = getRankConfig();
  const quality = resolveAttemptQuality(attempt.inputs);
  const iterationBonus =
    task.iteration_bonus_step_ids?.length && attempt.iterationCount > 0 ? 1.2 : 1.0;
  const grade = gradeFromQuality(quality, rewards.GRADE_THRESHOLDS);

  const completion = task.topic_id
    ? recordStructuredCommissionCompletion(
        task.task_variant_type === 'mainline' ? 'mainline' : 'daily',
        task,
        quality,
        iterationBonus,
        task.region_id,
        task.title
      )
    : recordTaskCompletion(role, task.region_id, task.title);
  if (!completion) return null;

  const latest = getUserState();
  const previousCompletedTaskCount = Math.max(0, completion.lifetimeTaskCompletes - 1);
  const achievedRank = resolveRankXpSnapshot(latest.rankXpTotal, rank);
  const newly = await syncAchievementUnlocksByMetrics(db, {
    totalTasks: completion.lifetimeTaskCompletes,
    regionTaskCounts: latest.regionTaskCounts,
    rankStep: rankXpStepValue(achievedRank),
    loginDays: latest.loginDays,
    streakDays: completion.streakAfter,
    sixAbilitiesTotal:
      latest.abilities.autonomy +
      latest.abilities.questioning +
      latest.abilities.judgment +
      latest.abilities.creativity +
      latest.abilities.perception +
      latest.abilities.collaboration,
  });

  try {
    await insertGemTransaction(db, {
      amount: completion.gemDelta,
      type: 'earn',
      source: role === 'main' ? 'main_task' : 'sub_task',
    });
    if (completion.streakMilestoneGemDelta > 0) {
      await insertGemTransaction(db, {
        amount: completion.streakMilestoneGemDelta,
        type: 'earn',
        source: `streak_milestone_${completion.streakAfter}`,
      });
    }
  } catch {
    /* noop */
  }

  try {
    await upsertAbilitySnapshot(db, toCalendarDay(new Date()), getUserState().abilities);
  } catch {
    /* noop */
  }

  logEvent('task_complete', {
    role,
    task_id: task.task_id,
    grade,
    achievement_unlocks: newly.length,
    streak_after: completion.streakAfter,
  });

  try {
    await insertNewsFeedItem(db, {
      news_id: `news_highlight_${task.task_id}_${Date.now()}`,
      category: 'player_highlight',
      title: `今日高光：你完成了「${task.title}」`,
      body: `本次委托评级 ${grade}，火花 ${quality.toFixed(2)}。成果卡和六力成长已经记录下来。`,
      task_id: task.task_id,
      region_id: task.region_id,
      created_at: new Date().toISOString(),
    });
  } catch {
    /* noop */
  }

  if (newly.length > 0) {
    try {
      await insertNewsFeedItem(db, {
        news_id: `news_achievement_${task.task_id}_${Date.now()}`,
        category: 'achievement_unlock',
        title: `成就更新：解锁了 ${newly.length} 个新成就`,
        body:
          newly.length === 1
            ? '新的成就奖励已经到账，可以前往成长页或成就页查看详情。'
            : '本次委托同时推进了多项成长节点，新的成就奖励已经可以领取。',
        task_id: task.task_id,
        region_id: task.region_id,
        created_at: new Date().toISOString(),
      });
    } catch {
      /* noop */
    }
  }

  const feedback = STRUCTURED_FEEDBACK[task.task_id];
  let worldFeedbackAction: FinalizeDemoTaskSummary['worldFeedbackAction'] = null;
  if (feedback) {
    try {
      const createdAt = new Date().toISOString();
      const threadId = `thread_${feedback.npcId}`;
      await insertNewsFeedItem(db, {
        news_id: `news_${task.task_id}_${Date.now()}`,
        category: 'task_feedback',
        title: feedback.newsTitle,
        body: feedback.newsBody,
        task_id: task.task_id,
        region_id: task.region_id,
        created_at: createdAt,
      });
      await upsertNpcThread(db, {
        thread_id: threadId,
        npc_id: feedback.npcId,
        title: `${feedback.npcName}的回信`,
        unlocked_at: createdAt,
        last_message_at: createdAt,
        unread_count: 1,
      });
      await insertNpcMessage(db, {
        message_id: `msg_${task.task_id}_${Date.now()}`,
        thread_id: threadId,
        npc_id: feedback.npcId,
        direction: 'inbound',
        body: feedback.message,
        related_task_id: task.task_id,
        created_at: createdAt,
      });
      worldFeedbackAction = {
        kind: 'thread',
        label: '查看回信',
        threadId,
      };
    } catch {
      /* noop */
    }
  }

  const newlyUnlockedRegions = listNewlyUnlockedRegions(
    ConfigManager.regions.REGIONS,
    previousCompletedTaskCount,
    completion.lifetimeTaskCompletes
  );
  for (const region of newlyUnlockedRegions) {
    try {
      const createdAt = new Date().toISOString();
      await insertNewsFeedItem(db, {
        news_id: `news_region_unlock_${region.region_id}_${Date.now()}`,
        category: 'region_unlock',
        title: `今日新闻：${region.short_name ?? region.name} 已开放`,
        body: `${region.name} 现在已经开放了。新的委托和地图动线会逐步接入这里。`,
        region_id: region.region_id,
        created_at: createdAt,
      });
      await upsertNpcThread(db, {
        thread_id: 'thread_system_regions',
        npc_id: 'npc_milo',
        title: '地区通告',
        unlocked_at: createdAt,
        last_message_at: createdAt,
        unread_count: 1,
      });
      await insertNpcMessage(db, {
        message_id: `msg_region_unlock_${region.region_id}_${Date.now()}`,
        thread_id: 'thread_system_regions',
        npc_id: 'npc_milo',
        direction: 'inbound',
        body: `${region.short_name ?? region.name} 已经开放，新的地图入口和委托会开始出现在你的首页里。`,
        created_at: createdAt,
      });
    } catch {
      /* noop */
    }
  }
  if (newlyUnlockedRegions.length > 0) {
    worldFeedbackAction = {
      kind: 'world_map',
      label: '打开新地图',
    };
  }

  try {
    await insertResultCard(db, {
      card_id: `card_${Date.now()}`,
      attempt_id: attempt.attemptId,
      task_id: task.task_id,
      overall_grade: grade,
      quality: Math.round(quality * 100) / 100,
      gems: completion.gemDelta + completion.streakMilestoneGemDelta,
      bonus_gems: completion.streakMilestoneGemDelta,
      ability_gain_total: completion.abilityGainTotal ?? 0,
      rank_xp_gain: completion.rankXpGain,
      ability_highlights_json: JSON.stringify(
        (completion.highlightAbilityKeys ?? [])
          .map((abilityKey) => ({
            abilityKey,
            gain: completion.abilityGains?.[abilityKey] ?? 0,
          }))
          .filter((item) => item.gain > 0)
      ),
      world_feedback_kind: worldFeedbackAction?.kind ?? null,
      world_feedback_target:
        worldFeedbackAction?.kind === 'thread'
          ? worldFeedbackAction.threadId
          : worldFeedbackAction?.kind === 'world_map'
            ? 'world-map'
            : null,
      created_at: new Date().toISOString(),
    });
  } catch {
    /* noop */
  }

  return {
    grade,
    gems: completion.gemDelta + completion.streakMilestoneGemDelta,
    bonusGems: completion.streakMilestoneGemDelta,
    quality: Math.round(quality * 100) / 100,
    taskTitle: task.title,
    firstAchievementId: newly[0]?.id ?? null,
    rankXpGain: completion.rankXpGain,
    abilityGainTotal: completion.abilityGainTotal ?? 0,
    abilityHighlights: (completion.highlightAbilityKeys ?? [])
      .map((abilityKey) => ({
        abilityKey,
        gain: completion.abilityGains?.[abilityKey] ?? 0,
      }))
      .filter((item) => item.gain > 0),
    worldFeedbackAction,
  };
}
