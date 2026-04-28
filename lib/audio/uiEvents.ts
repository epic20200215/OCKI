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
  | 'incoming_call'
  | 'evidence_reveal'
  | 'photo_board_open'
  | 'broadcast_open'
  | 'voice_inbox_open'
  | 'ai_generate_start'
  | 'ai_generate_tick'
  | 'ai_generate_done'
  | 'quality_pass'
  | 'quality_retry';

export function eventFromInteractionMode(mode: TaskInteractionPayload['mode']): UiAudioEvent {
  switch (mode) {
    case 'incoming_call':
      return 'incoming_call';
    case 'photo_board':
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
  if (Platform.OS === 'web') return;

  try {
    switch (event) {
      case 'tap':
        void playUiSound('tap');
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
      case 'incoming_call':
        void playUiSound('call_incoming');
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return;
      case 'evidence_reveal':
        void playUiSound('reveal');
        await Haptics.selectionAsync();
        return;
      case 'photo_board_open':
        void playUiSound('photo_board_open');
        await Haptics.selectionAsync();
        return;
      case 'broadcast_open':
        void playUiSound('broadcast_open');
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
      case 'voice_inbox_open':
        void playUiSound('voice_inbox_open');
        await Haptics.selectionAsync();
        return;
      case 'ai_generate_start':
        void playUiSound('ai_start');
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
      case 'ai_generate_tick':
        void playUiSound('ai_tick');
        return;
      case 'ai_generate_done':
        void playUiSound('ai_done');
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return;
      case 'quality_pass':
        void playUiSound('quality_pass');
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return;
      case 'quality_retry':
        void playUiSound('quality_retry');
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return;
      case 'message_unread':
        void playUiSound('reveal');
        await Haptics.selectionAsync();
        return;
      case 'news_reveal':
        void playUiSound('reveal');
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
      case 'license_upgrade':
      case 'region_unlock':
        void playUiSound('success');
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return;
      case 'task_complete':
      case 'achievement_unlock':
      case 'rank_upgrade':
        void playUiSound('success');
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return;
      case 'tap':
        void playUiSound('tap');
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
