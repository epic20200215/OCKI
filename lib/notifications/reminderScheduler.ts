import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'ocki-daily';
const NOTIF_ID = 'ocki-daily-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'OCKI',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export type ScheduleReminderResult =
  | { ok: true; status: 'scheduled' | 'disabled' }
  | { ok: false; reason: 'simulator' | 'denied' | 'error' };

/**
 * Replaces all scheduled local notifications with at most one daily reminder.
 */
export async function syncOckiReminderSchedule(
  enabled: boolean,
  hourLocal: number,
  title: string,
  body: string
): Promise<ScheduleReminderResult> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!enabled) {
      return { ok: true, status: 'disabled' };
    }
    if (!Device.isDevice) {
      return { ok: false, reason: 'simulator' };
    }
    await ensureAndroidChannel();
    const perm = await Notifications.requestPermissionsAsync();
    if (perm.status !== 'granted') {
      return { ok: false, reason: 'denied' };
    }
    const h = Math.max(0, Math.min(23, Math.floor(hourLocal)));
    await Notifications.scheduleNotificationAsync({
      identifier: NOTIF_ID,
      content: {
        title,
        body,
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: h,
        minute: 0,
        channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
      },
    });
    return { ok: true, status: 'scheduled' };
  } catch {
    return { ok: false, reason: 'error' };
  }
}
