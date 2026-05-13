export type StepType =
  | 'narrative'
  | 'single_choice'
  | 'multi_choice'
  | 'text_input'
  | 'ai_generate'
  | 'quality_check'
  | 'review'
  | 'iteration_choice';

export type AgeBand = '6-8' | '9-12' | '13-15';
export type LegacyAgeTier = '6-8' | '8-12' | '12-15';
export type AbilityLayer = 'L1' | 'L2' | 'L3';
export type TaskVariantType = 'onboarding' | 'mainline' | 'daily' | 'probe';
export type StoryStage = 'intro' | 'warmup' | 'optimize' | 'expand' | 'closure';
export type UiDifficultyBadge = 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';
export type AbilityKey =
  | 'autonomy'
  | 'questioning'
  | 'judgment'
  | 'creativity'
  | 'perception'
  | 'collaboration';

export type TaskOption = {
  id: string;
  label: string;
  is_correct?: boolean;
  explanation?: string;
};

export type TaskDialogueTurn = {
  speaker: 'npc' | 'player';
  text: string;
  npc_id?: string;
  expression?: 'default' | 'concerned' | 'celebrate' | 'sad';
  voice_intent?: 'greeting' | 'thinking' | 'celebrate' | 'sad';
  voice_once_per_task?: boolean;
};

export type TaskInteractionItem = {
  id: string;
  kind: 'call' | 'voicemail' | 'photo' | 'broadcast' | 'npc' | 'location' | 'object';
  title: string;
  body?: string;
  transcript?: string[];
  meta?: string[];
  npc_id?: string;
  x?: number;
  y?: number;
  data_image_id?: string;
};

export type TaskInteractionPayload = {
  mode:
    | 'incoming_call'
    | 'voice_inbox'
    | 'photo_board'
    | 'hotspot_scene'
    | 'broadcast'
    | 'postcard'
    | 'news_brief'
    | 'polaroid_compare'
    | 'sealed_letter';
  title?: string;
  body?: string;
  source_label?: string;
  primary_cta?: string;
  items: TaskInteractionItem[];
};

export type AiGeneratePresentationStage = {
  id: string;
  label: string;
  description?: string;
};

export type AiGeneratePresentation = {
  tool_name: string;
  tool_summary: string;
  output_label: string;
  source_step_ids?: string[];
  stages?: AiGeneratePresentationStage[];
};

export type CompletionRule = {
  mode: 'tap_continue' | 'select_any' | 'all_correct';
  min?: number;
};

export type RetentionDesign = {
  intensity: 'light' | 'medium' | 'high';
  instant_feedback: boolean;
  world_feedback: boolean;
  delayed_followup: boolean;
  next_day_hook: boolean;
};

export type TaskPresentationShell =
  | 'rpg_dialogue'
  | 'incoming_call'
  | 'hotspot_scene'
  | 'evidence_board'
  | 'cleaning_table'
  | 'label_board'
  | 'strategy_table'
  | 'ai_lab'
  | 'quality_gate'
  | 'validation_bench'
  | 'result_scene';

export type TaskPresentationMotionCue =
  | 'slide_in'
  | 'pop'
  | 'scan'
  | 'stamp'
  | 'celebrate';

export type TaskStepPresentation = {
  shell?: TaskPresentationShell;
  scene_key?: string;
  focus_npc_id?: string;
  sfx_cue?: string;
  motion_cue?: TaskPresentationMotionCue;
  cta_label?: string;
  single_screen_hint?: string;
  toolbench_key?: string;
  cta_icon_key?: string;
};

export type TaskStep = {
  step_id?: string;
  step_index: number;
  step_type: StepType;
  phase: string;
  title: string;
  instruction: string;
  options?: TaskOption[];
  is_optional?: boolean;
  component?: string;
  scene_id?: string;
  npc_script_id?: string;
  npc_guidance?: string[];
  dialogue_turns?: TaskDialogueTurn[];
  interaction_payload?: TaskInteractionPayload;
  ai_generate_presentation?: AiGeneratePresentation;
  completion_rule?: CompletionRule;
  asset_bundle?: string[];
  presentation?: TaskStepPresentation;
  next_step_id?: string;
  on_pass_step_id?: string;
  on_fail_step_id?: string;
  quality_source_step_id?: string;
  quality_source_step_ids?: string[];
};

export type AbilityRewardWeights = Record<AbilityKey, number>;

export type TaskDefinition = {
  task_id: string;
  topic_id?: string;
  parent_topic_id?: string;
  title: string;
  region_id: string;
  age_tier?: LegacyAgeTier;
  age_band?: AgeBand[];
  ability_layer?: AbilityLayer;
  task_variant_type?: TaskVariantType;
  story_stage?: StoryStage;
  theme_cluster?: string;
  countdown_hours?: 12 | 16 | 20 | 24;
  hook_group_id?: string;
  followup_after_rounds?: number;
  followup_after_days?: number;
  npc_role?: string;
  npc_ids?: string[];
  ui_difficulty_badge?: UiDifficultyBadge;
  entry_mode?: 'fixed_first_batch' | 'scheduled_story_queue' | 'stable_distribution' | 'legacy_pool';
  is_formal_task?: boolean;
  counts_for_daily_refresh?: boolean;
  counts_for_streak?: boolean;
  steps: TaskStep[];
  is_ethics_enabled?: boolean;
  is_probe_task?: boolean;
  probe_target_layer?: AbilityLayer;
  probe_credit_eligible?: boolean;
  probe_counts_for_license?: boolean;
  new_region_boost_eligible?: boolean;
  retention_design?: RetentionDesign;
  lesson_difficulty_layers?: string[];
  lesson_difficulty_fallback?: string;
  base_score?: number;
  ability_reward_weights?: AbilityRewardWeights;
  iteration_bonus_step_ids?: string[];
};

export type AttemptState = {
  attemptId: string;
  taskId: string;
  currentStepIndex: number;
  inputs: Record<string, unknown>;
  iterationCount: number;
  ethicsPhaseDone: boolean;
};
