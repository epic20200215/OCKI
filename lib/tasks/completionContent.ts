export const KNOWLEDGE_CARDS_BY_TASK: Record<string, string[]> = {
  task_main_lost_pet_basic: [
    '先把线索筛干净，AI 才不会把旧信息当成新发现。',
    '宠物藏身点预测更像是优先级排序，不是万能搜索。',
    '验证新线索能说明模型为什么值得信任。',
  ],
  task_daily_farm_leaf_signal_sort: [
    '样本先筛清楚，后面的识别工具才有机会学对。',
    '模糊、遮挡、只拍到背景的照片都会拖累结果。',
    '日常的小整理，也能给后续主线留下真正可用的数据。',
  ],
  task_daily_forest_water_source_check: [
    '环境观察要先把自然现象和异常信号分开。',
    '优先采样点决定了后续检查是否高效。',
    '日常里的线索判断，是后续做工具的前提。',
  ],
  task_main_orchard_ai_doctor: [
    '贴标签不是装饰，它决定模型最终学到什么。',
    '识别助手先做初筛，比直接下结论更可靠。',
    '发现误判来源，才能知道下一轮该补哪类样本。',
  ],
  task_main_forest_water_ai_check: [
    '颜色、透明度和沉积一起看，比只看一个信号更稳。',
    '初步检查助手先做分类和提醒，不该假装包办一切。',
    '反例验证能告诉我们哪些看似异常其实只是自然变化。',
  ],
};

export const DEFAULT_KNOWLEDGE_CARDS = [
  '你先把数据理顺，再交给 AI，结果会更稳。',
  '验证步骤是在检查工具到底能不能真帮上忙。',
  '优化不是重来，而是找出最该修正的地方。',
];

export const ABILITY_LABELS: Record<string, string> = {
  autonomy: '自主力',
  questioning: '提问力',
  judgment: '判断力',
  creativity: '创造力',
  perception: '感知力',
  collaboration: '协作力',
};
