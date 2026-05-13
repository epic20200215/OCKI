import type { TaskInfoSheet } from '@/lib/course/taskInfoSheet';

import onboardingIntroTaskInfo from '@/assets/config/task-info/onboarding_intro_new_investigator-新调查官的委任.info.json';
import dailyFarmLeafTaskInfo from '@/assets/config/task-info/task_daily_farm_leaf_signal_sort-生病的果园.info.json';
import dailyForestWaterTaskInfo from '@/assets/config/task-info/task_daily_forest_water_source_check-调查异常的水源.info.json';
import forestWaterAiTaskInfo from '@/assets/config/task-info/task_main_forest_water_ai_check-给溪流做体检.info.json';
import lostPetTaskInfo from '@/assets/config/task-info/task_main_lost_pet_basic-寻找走失的宠物.info.json';
import orchardAiDoctorTaskInfo from '@/assets/config/task-info/task_main_orchard_ai_doctor-训练果园小医生.info.json';

const TASK_INFO_BY_ID: Record<string, TaskInfoSheet> = {
  [onboardingIntroTaskInfo.task_id]: onboardingIntroTaskInfo as TaskInfoSheet,
  [dailyFarmLeafTaskInfo.task_id]: dailyFarmLeafTaskInfo as TaskInfoSheet,
  [dailyForestWaterTaskInfo.task_id]: dailyForestWaterTaskInfo as TaskInfoSheet,
  [forestWaterAiTaskInfo.task_id]: forestWaterAiTaskInfo as TaskInfoSheet,
  [lostPetTaskInfo.task_id]: lostPetTaskInfo as TaskInfoSheet,
  [orchardAiDoctorTaskInfo.task_id]: orchardAiDoctorTaskInfo as TaskInfoSheet,
};

export function getTaskInfoSheet(taskId: string): TaskInfoSheet | undefined {
  return TASK_INFO_BY_ID[taskId];
}
