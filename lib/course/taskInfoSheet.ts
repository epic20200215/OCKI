import type { TaskVariantType } from '@/lib/course/types';

export type TaskLocaleCode = 'zh-Hans' | 'en' | (string & {});

export type LocalizedText = Partial<Record<TaskLocaleCode, string>>;

export type TaskInfoAssetRef = {
  id: string;
  path: string;
  kind:
    | 'background'
    | 'common_ui'
    | 'dialogue_ui'
    | 'incoming_call_ui'
    | 'npc_avatar'
    | 'npc_dialogue_portrait'
    | 'user_portrait'
    | 'step_art'
    | 'sfx'
    | 'other';
  notes?: LocalizedText;
};

export type TaskInfoNpcRef = {
  npc_id: string;
  display_name: LocalizedText;
  role?: string;
  avatar_asset_id?: string;
  dialogue_portrait_asset_ids?: Partial<Record<'default' | 'concerned' | 'celebrate' | 'sad', string>>;
};

export type TaskInfoDialogueTurn = {
  speaker: 'npc' | 'player';
  npc_id?: string;
  expression?: 'default' | 'concerned' | 'celebrate' | 'sad';
  text: LocalizedText;
};

export type TaskInfoChapter = {
  chapter_id: string;
  chapter_index: number;
  step_id: string;
  chapter_label?: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  step_ids: string[];
};

export type TaskInfoStep = {
  step_id: string;
  step_index: number;
  chapter_id?: string;
  title: LocalizedText;
  instruction: LocalizedText;
  ui_shell?: string;
  focus_npc_id?: string;
  dialogue_turns?: TaskInfoDialogueTurn[];
  asset_ids?: string[];
};

export type TaskInfoSheet = {
  schema_version: 1;
  task_id: string;
  default_locale: TaskLocaleCode;
  supported_locales: TaskLocaleCode[];
  task: {
    title: LocalizedText;
    type: TaskVariantType;
    type_label: LocalizedText;
    region_id: string;
    summary?: LocalizedText;
  };
  participants: {
    npcs: TaskInfoNpcRef[];
    user: {
      display_name_source: 'profile.nickname';
      dialogue_portrait_asset_id?: string;
    };
  };
  assets: TaskInfoAssetRef[];
  chapters: TaskInfoChapter[];
  steps: TaskInfoStep[];
};

export function localizedText(
  value: LocalizedText | undefined,
  locale: string,
  fallbackLocale = 'zh-Hans'
) {
  if (!value) return '';
  return value[locale] ?? value[fallbackLocale] ?? Object.values(value).find(Boolean) ?? '';
}
