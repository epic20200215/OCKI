export type UiEditorNodeKind = 'view' | 'text' | 'image';

export type UiEditorFrame = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type UiEditorOverride = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  scale?: number;
  backgroundColor?: string;
  textColor?: string;
  fontSize?: number;
  fontFamily?: string;
  text?: string;
  imageAssetKey?: string;
  imageUri?: string;
  deleted?: boolean;
};

export type UiEditorRegisteredNode = {
  nodeId: string;
  routeKey: string;
  localKey: string;
  kind: UiEditorNodeKind;
  frame?: UiEditorFrame;
  defaultText?: string;
  defaultImageAssetKey?: string;
};

export type UiEditorCreatedNode = {
  nodeId: string;
  routeKey: string;
  kind: UiEditorNodeKind;
  text?: string;
  imageAssetKey?: string;
  frame: UiEditorFrame;
};

export type UiEditorDevicePreset = {
  key: string;
  label: string;
  width: number;
  height: number;
};
