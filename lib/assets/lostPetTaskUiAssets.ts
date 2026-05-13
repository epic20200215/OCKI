export type LostPetTaskUiAssetId =
  | 'B01-yaya-call-portrait'
  | 'B01-call-device'
  | 'B03-cleaning-table'
  | 'B04-label-sticker-board'
  | 'B05-ai-strategy-desk'
  | 'B06-ai-generator-core'
  | 'B07-quality-meter'
  | 'B09-bakery-crate-scene'
  | 'B11-found-pet-moment'
  | 'B11-result-poster-prop'
  | 'world-feedback-message-art';

export const LOST_PET_TASK_UI_ASSETS: Record<LostPetTaskUiAssetId, number> = {
  'B01-yaya-call-portrait': require('../../assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/ui-assets/B01-yaya-call-portrait.png'),
  'B01-call-device': require('../../assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/ui-assets/B01-call-device.png'),
  'B03-cleaning-table': require('../../assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/ui-assets/B03-cleaning-table.png'),
  'B04-label-sticker-board': require('../../assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/ui-assets/B04-label-sticker-board.png'),
  'B05-ai-strategy-desk': require('../../assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/ui-assets/B05-ai-strategy-desk.png'),
  'B06-ai-generator-core': require('../../assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/ui-assets/B06-ai-generator-core.png'),
  'B07-quality-meter': require('../../assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/ui-assets/B07-quality-meter.png'),
  'B09-bakery-crate-scene': require('../../assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/ui-assets/B09-bakery-crate-scene.png'),
  'B11-found-pet-moment': require('../../assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/ui-assets/B11-found-pet-moment.png'),
  'B11-result-poster-prop': require('../../assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/ui-assets/B11-result-poster-prop.png'),
  'world-feedback-message-art': require('../../assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/ui-assets/world-feedback-message-art.png'),
};
