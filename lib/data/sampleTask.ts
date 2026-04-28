import type { TaskDefinition } from '@/lib/course/types';

export const sampleTask: TaskDefinition = {
  task_id: 'sample_001',
  title: '示例委托',
  region_id: 'town',
  age_tier: '8-12',
  is_ethics_enabled: false,
  steps: [
    {
      step_index: 0,
      step_type: 'narrative',
      phase: 'trigger',
      title: '情境引入',
      instruction: 'OCKI 先带你了解当前场景。',
    },
    {
      step_index: 1,
      step_type: 'single_choice',
      phase: 'define',
      title: '问题定义',
      instruction: '你觉得核心问题是什么？',
      options: [
        { id: 'a', label: '交通拥堵' },
        { id: 'b', label: '天气变化' },
        { id: 'c', label: '宠物走失' },
      ],
    },
    {
      step_index: 2,
      step_type: 'ai_generate',
      phase: 'generate',
      title: 'AI 工具',
      instruction: '生成一个小帮手方案。',
    },
    {
      step_index: 3,
      step_type: 'narrative',
      phase: 'validate',
      title: '检查结果',
      instruction: '你的方案对每个人都公平吗？',
    },
    {
      step_index: 4,
      step_type: 'iteration_choice',
      phase: 'iterate',
      title: '继续迭代',
      instruction: '要再让 AI 优化一次，还是直接完成委托？',
      options: [
        { id: 'again', label: '再试一次 AI' },
        { id: 'finish', label: '完成委托' },
      ],
    },
  ],
};
