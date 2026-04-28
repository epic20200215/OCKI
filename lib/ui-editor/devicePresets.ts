import type { UiEditorDevicePreset } from '@/lib/ui-editor/types';

export const UI_EDITOR_DEVICE_PRESETS: UiEditorDevicePreset[] = [
  { key: 'iphone-14', label: 'iPhone 14 (390x844)', width: 390, height: 844 },
  { key: 'iphone-15', label: 'iPhone 15 (393x852)', width: 393, height: 852 },
  { key: 'iphone-15-pro', label: 'iPhone 15 Pro (393x852)', width: 393, height: 852 },
  { key: 'iphone-15-pro-max', label: 'iPhone 15 Pro Max (430x932)', width: 430, height: 932 },
  { key: 'iphone-16-pro', label: 'iPhone 16 Pro (402x874)', width: 402, height: 874 },
  { key: 'iphone-16-pro-max', label: 'iPhone 16 Pro Max (440x956)', width: 440, height: 956 },
  { key: 'ipad-mini', label: 'iPad mini (744x1133)', width: 744, height: 1133 },
  { key: 'ipad-air', label: 'iPad Air (820x1180)', width: 820, height: 1180 },
  { key: 'ipad-pro-11', label: 'iPad Pro 11 (834x1194)', width: 834, height: 1194 },
];

export const DEFAULT_UI_EDITOR_DEVICE_PRESET_KEY = UI_EDITOR_DEVICE_PRESETS[1]?.key ?? 'iphone-15';
