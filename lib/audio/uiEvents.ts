import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { playUiSound } from '@/lib/audio/sfx';
import type { TaskInteractionPayload } from '@/lib/course/types';

export type UiAudioEvent =
  | 'tap'
  | 'message_unread'
  | 'news_reveal'
  | 'task_complete'
  | 'achievement_unlock'
  | 'license_upgrade'
  | 'region_unlock'
  | 'rank_upgrade'
  | 'dialogue_next'
  | 'incoming_call'
  | 'evidence_reveal'
  | 'photo_board_open'
  | 'broadcast_open'
  | 'voice_inbox_open'
  | 'ai_generate_start'
  | 'ai_generate_tick'
  | 'ai_generate_done'
  | 'quality_pass'
  | 'quality_retry'
  | 'world_feedback';

export function eventFromInteractionMode(mode: TaskInteractionPayload['mode']): UiAudioEvent {
  switch (mode) {
    case 'incoming_call':
      return 'incoming_call';
    case 'photo_board':
    case 'hotspot_scene':
      return 'photo_board_open';
    case 'broadcast':
      return 'broadcast_open';
    case 'voice_inbox':
      return 'voice_inbox_open';
    default:
      return 'evidence_reveal';
  }
}

export function eventFromNewsCategory(category: string): UiAudioEvent {
  switch (category) {
    case 'achievement_unlock':
      return 'achievement_unlock';
    case 'region_unlock':
      return 'region_unlock';
    case 'player_highlight':
      return 'task_complete';
    case 'task_feedback':
      return 'news_reveal';
    default:
      return 'news_reveal';
  }
}

export async function playUiEvent(event: UiAudioEvent): Promise<void> {
  try {
    switch (event) {
      case 'tap':
        void playUiSound('tap');
        if (Platform.OS !== 'web') await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
      case 'dialogue_next':
        void playUiSound('dialogue_next');
        if (Platform.OS !== 'web') await Haptics.selectionAsync();
        return;
      case 'incoming_call':
        void playUiSound('call_incoming');
        if (Platform.OS !== 'web') await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return;
      case 'evidence_reveal':
        void playUiSound('reveal');
        if (Platform.OS !== 'web') await Haptics.selectionAsync();
        return;
      case 'photo_board_open':
        void playUiSound('photo_board_open');
        if (Platform.OS !== 'web') await Haptics.selectionAsync();
        return;
      case 'broadcast_open':
        void playUiSound('broadcast_open');
        if (Platform.OS !== 'web') await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
      case 'voice_inbox_open':
        void playUiSound('voice_inbox_open');
        if (Platform.OS !== 'web') await Haptics.selectionAsync();
        return;
      case 'ai_generate_start':
        void playUiSound('ai_start');
        if (Platform.OS !== 'web') await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
      case 'ai_generate_tick':
        void playUiSound('ai_tick');
        return;
      case 'ai_generate_done':
        void playUiSound('ai_done');
        if (Platform.OS !== 'web') await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return;
      case 'quality_pass':
        void playUiSound('quality_pass');
        if (Platform.OS !== 'web') await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return;
      case 'quality_retry':
        void playUiSound('quality_retry');
        if (Platform.OS !== 'web') await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return;
      case 'world_feedback':
        void playUiSound('world_feedback');
        if (Platform.OS !== 'web') await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
      case 'message_unread':
        void playUiSound('reveal');
        if (Platform.OS !== 'web') await Haptics.selectionAsync();
        return;
      case 'news_reveal':
        void playUiSound('reveal');
        if (Platform.OS !== 'web') await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
      case 'license_upgrade':
      case 'region_unlock':
        void playUiSound('success');
        if (Platform.OS !== 'web') await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return;
      case 'task_complete':
      case 'achievement_unlock':
      case 'rank_upgrade':
        void playUiSound('success');
        if (Platform.OS !== 'web') await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return;
      default:
        return;
    }
  } catch {
    /* simulator / unsupported */
  }
}

export async function playNewsFeedEvent(category: string): Promise<void> {
  await playUiEvent(eventFromNewsCategory(category));
}
