type ThreadReplyContext = {
  npcId: string;
  relatedTaskId?: string | null;
  userReply: string;
};

type ReplyTemplateSet = {
  acknowledge: string;
  continue_help: string;
  thanks: string;
};

const TASK_REPLY_TEMPLATES: Record<string, ReplyTemplateSet> = {
  task_main_lost_pet_basic: {
    acknowledge: '我这边已经记下来了，等会儿就照着你整理过的线索再去公告栏后面看一遍。',
    continue_help: '太好了，我们会继续顺着那几个高优先级藏身点去找，它应该离得不远了。',
    thanks: '真的谢谢你，先把旧线索清掉之后，我们终于知道该先查哪里了。',
  },
  task_daily_farm_leaf_signal_sort: {
    acknowledge: '收到，这批叶片样本我已经单独放好了，后面训练果园小医生时就先用它们。',
    continue_help: '那我继续把剩下几张模糊照片也筛一遍，尽量别让坏样本混进去。',
    thanks: '谢谢提醒，有你帮我先把样本分清，后面做识别工具就稳多了。',
  },
  task_daily_forest_water_source_check: {
    acknowledge: '收到，我已经把你锁定的采样点记到巡查板上了，下一轮就先去那几段溪流。',
    continue_help: '好，我们会继续沿着这些更可疑的位置补采样，不再整条河乱跑了。',
    thanks: '谢谢你帮我们先缩小范围，不然今天真的采不完这条溪流。',
  },
  task_main_orchard_ai_doctor: {
    acknowledge: '我已经把这轮标签和样本一起存下来了，果园小医生后面就按这个版本继续看叶片。',
    continue_help: '有你这轮帮忙，我们可以继续补那些容易误判的叶片，让它先学会分清轻重。',
    thanks: '谢谢你，这次连误判原因都帮我看出来了，后面优化就知道该补哪类样本了。',
  },
  task_main_forest_water_ai_check: {
    acknowledge: '收到，我已经把这版水样检查结果贴到巡查板上了，后面会先盯着更可疑的那几组。',
    continue_help: '那我继续补采几组容易看错的反光样本，免得它下次又把自然变化当成异常。',
    thanks: '谢谢你，先把自然浑浊和异常风险分开之后，我们巡查时心里踏实多了。',
  },
};

const NPC_FALLBACK_TEMPLATES: Record<string, ReplyTemplateSet> = {
  npc_yaya: {
    acknowledge: '我知道啦，我这就继续去看那几个最像真的线索点。',
    continue_help: '有你一起盯着，我会继续跟进，不让这条线索断掉。',
    thanks: '谢谢你回我，我这边一下子安心多了。',
  },
  npc_ahe: {
    acknowledge: '收到，我会把这批样本和记录整理好，后面继续接着用。',
    continue_help: '好，我继续把剩下的样本也处理掉，别让坏数据混进来。',
    thanks: '谢谢你，这下果园这边终于能稳一点往前推了。',
  },
  npc_guoguo: {
    acknowledge: '收到，我会照着这条线继续巡查下去。',
    continue_help: '那我继续沿着可疑点补采样，看看还有没有新的变化。',
    thanks: '谢谢你回我，这样我们后面排查就更有底了。',
  },
};

const DEFAULT_TEMPLATE: ReplyTemplateSet = {
  acknowledge: '收到，我这边已经记下来了，后面会按这条线继续推进。',
  continue_help: '好，我们继续往下做，有新变化我会再告诉你。',
  thanks: '谢谢你回信，这边已经同步上了。',
};

function replyKeyFromUserReply(userReply: string): keyof ReplyTemplateSet {
  if (userReply.includes('继续')) return 'continue_help';
  if (userReply.includes('谢谢')) return 'thanks';
  return 'acknowledge';
}

export function buildNpcFollowupReply({
  npcId,
  relatedTaskId,
  userReply,
}: ThreadReplyContext): string {
  const key = replyKeyFromUserReply(userReply);
  const taskTemplate = relatedTaskId ? TASK_REPLY_TEMPLATES[relatedTaskId] : null;
  if (taskTemplate) return taskTemplate[key];
  const npcTemplate = NPC_FALLBACK_TEMPLATES[npcId];
  if (npcTemplate) return npcTemplate[key];
  return DEFAULT_TEMPLATE[key];
}
