import type { TaskDefinition } from '@/lib/course/types';

export const tidesShellsTask: TaskDefinition = {
  task_id: 'tides_shells_001',
  title: '潮汐与贝壳：安全路线怎么选？',
  region_id: 'beach',

  age_tier: '8-12',
  is_ethics_enabled: false,
  steps: [
    {
      step_index: 0,
      step_type: 'narrative',
      phase: 'trigger',
      title: '海边出发',
      instruction: '潮水正在变化，海边有很多发亮的贝壳。',
    },
    {
      step_index: 1,
      step_type: 'multi_choice',
      phase: 'define',
      title: '风险判断',
      instruction: '选出最安全的做法（点一个）。',
      options: [
        { id: 'a', label: '走在干沙区域，留意浪线变化' },
        { id: 'b', label: '冲到最湿的沙滩去捡贝壳' },
        { id: 'c', label: '等海浪打到脚边再后退' },
      ],
    },
    {
      step_index: 2,
      step_type: 'narrative',
      phase: 'wrap',
      title: '收尾总结',
      instruction: 'OCKI 夸奖了你这位谨慎的小小探险家。',
    },
  ],
};
