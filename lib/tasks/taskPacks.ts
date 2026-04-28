export type TaskPack = {
  id: string;
  tagKey: string;
  titleKey: string;
  bodyKey: string;
  tone: 'warm' | 'lavender';
  cost: number;
  headline: string;
  kicker: string;
  regionHints: string[];
  taskIds: string[];
};

export const TASK_PACKS: TaskPack[] = [
  {
    id: 'tech',
    tagKey: 'tasks.pack_tech_tag',
    titleKey: 'tasks.pack_tech_title',
    bodyKey: 'tasks.pack_tech_body',
    tone: 'warm',
    cost: 120,
    headline: '把 AI 委托、判断训练和世界反馈串成一条科技成长线。',
    kicker: '更偏分析、筛选、训练与工具应用。',
    regionHints: ['town', 'region_farm_wheat', 'region_forest_echo'],
    taskIds: [
      'mayor_rush_001',
      'sample_001',
      'task_daily_farm_leaf_signal_sort',
      'task_main_orchard_ai_doctor',
      'task_daily_forest_water_source_check',
      'task_main_forest_water_ai_check',
    ],
  },
  {
    id: 'ocean',
    tagKey: 'tasks.pack_ocean_tag',
    titleKey: 'tasks.pack_ocean_title',
    bodyKey: 'tasks.pack_ocean_body',
    tone: 'lavender',
    cost: 150,
    headline: '围绕海岸生态、风险观察和保护行动整理出的专题线。',
    kicker: '更偏环境观察、安全判断与自然保护。',
    regionHints: ['beach'],
    taskIds: ['tides_shells_001'],
  },
];

export function formatTaskStamp(iso: string) {
  return iso.slice(0, 16).replace('T', ' ');
}

export function getTaskPackById(packId: string) {
  return TASK_PACKS.find((pack) => pack.id === packId);
}
