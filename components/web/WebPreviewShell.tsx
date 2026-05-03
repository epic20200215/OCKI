import { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import {
  DEFAULT_UI_EDITOR_DEVICE_PRESET_KEY,
  UI_EDITOR_DEVICE_PRESETS,
} from '@/lib/ui-editor/devicePresets';

const STORAGE_KEY = 'ocki-web-preview-device';

type Props = {
  children: React.ReactNode;
};

export function WebPreviewShell({ children }: Props) {
  const { width, height } = useWindowDimensions();
  const [deviceKey, setDeviceKey] = useState(DEFAULT_UI_EDITOR_DEVICE_PRESET_KEY);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    try {
      const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
      if (!raw) return;
      const exists = UI_EDITOR_DEVICE_PRESETS.some((item) => item.key === raw);
      if (exists) setDeviceKey(raw);
    } catch {
      /* noop */
    }
  }, []);

  const preset = useMemo(
    () =>
      UI_EDITOR_DEVICE_PRESETS.find((item) => item.key === deviceKey) ??
      UI_EDITOR_DEVICE_PRESETS[0],
    [deviceKey]
  );

  const scale = useMemo(() => {
    const availableWidth = Math.max(320, width - 48);
    const availableHeight = Math.max(480, height - 128);
    const scaleByWidth = availableWidth / preset.physicalWidth;
    const scaleByHeight = availableHeight / preset.physicalHeight;
    return Math.min(1, Math.max(0.15, Math.min(scaleByWidth, scaleByHeight)));
  }, [height, preset.physicalHeight, preset.physicalWidth, width]);

  const onSelect = (nextKey: string) => {
    setDeviceKey(nextKey);
    if (Platform.OS !== 'web') return;
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, nextKey);
    } catch {
      /* noop */
    }
  };

  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

      return (
    <View style={styles.root}>
      <View style={styles.toolbar}>
        <Text style={styles.title}>OCKI 网页预览</Text>
        <View style={styles.chipRow}>
          {UI_EDITOR_DEVICE_PRESETS.map((item) => {
            const active = item.key === preset.key;
            return (
              <Pressable
                key={item.key}
                style={[styles.chip, active ? styles.chipActive : null]}
                onPress={() => onSelect(item.key)}>
                <Text style={[styles.chipText, active ? styles.chipTextActive : null]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.viewportStage}>
        <View
          style={[
            styles.deviceFrame,
            {
              width: preset.physicalWidth,
              height: preset.physicalHeight,
              transform: [{ scale }],
            },
          ]}>
          <View style={styles.renderSurface}>
            <View
              style={[
                styles.appViewport,
                {
                  width: preset.logicalWidth,
                  height: preset.logicalHeight,
                  transform: [{ scale: preset.pixelRatio }],
                },
              ]}>
              {children}
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#151B31',
  },
  toolbar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2A345A',
    backgroundColor: '#1A2240',
    gap: 10,
  },
  title: {
    color: '#F6F8FF',
    fontSize: 14,
    fontWeight: '800',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#4F5F96',
    backgroundColor: '#20294C',
  },
  chipActive: {
    backgroundColor: '#DCE7FF',
    borderColor: '#DCE7FF',
  },
  chipText: {
    color: '#E7EDFF',
    fontSize: 11,
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#22325D',
  },
  viewportStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  deviceFrame: {
    overflow: 'hidden',
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#6E84D8',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
  },
  renderSurface: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  appViewport: {
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
});
