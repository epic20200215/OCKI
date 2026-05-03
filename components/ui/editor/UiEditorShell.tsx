import { useMemo } from 'react';
import { useWindowDimensions, StyleSheet, View } from 'react-native';

import { UiComposerLayer } from '@/components/ui/editor/UiComposerLayer';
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
    const scaleByWidth = (width - 24) / preset.physicalWidth;
    const scaleByHeight = (height - 36) / preset.physicalHeight;
    return Math.min(1, Math.max(0.15, Math.min(scaleByWidth, scaleByHeight)));
  }, [enabled, height, preset.physicalHeight, preset.physicalWidth, width]);

  return (
    <View style={styles.root}>
      {enabled ? (
        <View style={styles.viewportCenter}>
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
                <UiComposerLayer gestureScale={scale * preset.pixelRatio} />
              </View>
            </View>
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
  deviceFrame: {
    borderWidth: 2,
    borderColor: '#7FA1FF',
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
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
