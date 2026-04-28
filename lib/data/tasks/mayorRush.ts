import type { TaskDefinition } from '@/lib/course/types';

export const mayorRushTask: TaskDefinition = {
  task_id: 'mayor_rush_001',
  title: '高峰时段与急救车：谁先通行？',
  region_id: 'town',
  age_tier: '8-12',
  is_ethics_enabled: false,
  steps: [
    {
      step_index: 0,
      step_type: 'narrative',
      phase: 'trigger',
      title: '情境引入',
      instruction: 'OCKI 带你进入场景：路口拥堵，一辆救护车正在靠近。',
    },
    {
      step_index: 1,
      step_type: 'narrative',
      phase: 'ethics',
      title: '公平思考',
      instruction: '这道题不只有唯一答案，重点是你有没有考虑到可能受伤或被忽视的人。',
    },
    {
      step_index: 2,
      step_type: 'single_choice',
      phase: 'define',
      title: '优先原则',
      instruction: '“小镇长”最先该考虑什么？',
      options: [
        { id: 'a', label: '先看安全与公平' },
        { id: 'b', label: '只按先来后到' },
        { id: 'c', label: '谁声音大听谁的' },
      ],
    },
    {
      step_index: 3,
      step_type: 'ai_generate',
      phase: 'generate',
      title: 'AI 帮手',
      instruction: '试着写一条孩子也容易记住的通行规则。',
    },
    {
      step_index: 4,
      step_type: 'narrative',
      phase: 'validate',
      title: '结果检查',
      instruction: '你的规则能优先保护更需要帮助的人吗？',
    },
    {
      step_index: 5,
      step_type: 'iteration_choice',
      phase: 'iterate',
      title: '继续优化',
      instruction: '要不要再让 AI 帮你润色一次，或直接提交？',
      options: [
        { id: 'again', label: '再试一次 AI' },
        { id: 'finish', label: '完成委托' },
      ],
    },
  ],
};
