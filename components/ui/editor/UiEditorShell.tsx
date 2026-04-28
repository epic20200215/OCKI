import { useMemo } from 'react';
import { useWindowDimensions, StyleSheet, View } from 'react-native';

import { UiEditorOverlay } from '@/components/ui/editor/UiEditorOverlay';
import { UI_EDITOR_DEVICE_PRESETS } from '@/lib/ui-editor/devicePresets';
import { useUiEditorStore } from '@/lib/ui-editor/store';

export function UiEditorShell({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const enabled = useUiEditorStore((s) => s.enabled);
  const devicePresetKey = useUiEditorStore((s) => s.devicePresetKey);

  const preset = useMemo(
    () => UI_EDITOR_DEVICE_PRESETS.find((item) => item.key === devicePresetKey) ?? UI_EDITOR_DEVICE_PRESETS[0],
    [devicePresetKey]
  );

  const scale = useMemo(() => {
    if (!enabled) return 1;
    const scaleByWidth = (width - 24) / preset.width;
    const scaleByHeight = (height - 36) / preset.height;
    return Math.min(1, Math.max(0.5, Math.min(scaleByWidth, scaleByHeight)));
  }, [enabled, height, preset.height, preset.width, width]);

  return (
    <View style={styles.root}>
      {enabled ? (
        <View style={styles.viewportCenter}>
          <View
            style={[
              styles.viewport,
              {
                width: preset.width,
                height: preset.height,
                transform: [{ scale }],
              },
            ]}>
            {children}
          </View>
        </View>
      ) : (
        children
      )}
      <UiEditorOverlay />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  viewportCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1C2240',
  },
  viewport: {
    borderWidth: 2,
    borderColor: '#7FA1FF',
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
});
