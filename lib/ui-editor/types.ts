export type UiEditorNodeKind = 'view' | 'text' | 'image';

export type UiComposerNodeKind = UiEditorNodeKind;

export type UiComposerResizeMode = 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';

export type UiComposerAnchor = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';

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

export type UiEditorAssetEntry = {
  key: string;
  label: string;
  category: string;
  sourcePath: string;
  width: number;
  height: number;
  stretchable: boolean;
  recommendedUse: string;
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
  kind: UiComposerNodeKind;
  text?: string;
  imageAssetKey?: string;
  backgroundColor?: string;
  textColor?: string;
  fontSize?: number;
  zIndex?: number;
  resizeMode?: UiComposerResizeMode;
  anchor?: UiComposerAnchor;
  locked?: boolean;
  frame: UiEditorFrame;
};

export type UiComposerLayoutNode = {
  id: string;
  kind: UiComposerNodeKind;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  anchor: UiComposerAnchor;
  locked?: boolean;
  assetKey?: string;
  resizeMode?: UiComposerResizeMode;
  text?: string;
  fontSize?: number;
  textColor?: string;
  backgroundColor?: string;
};

export type UiComposerLayoutDocument = {
  schemaVersion: 1;
  screenKey: string;
  baseDevice: string;
  canvasWidth: number;
  canvasHeight: number;
  nodes: UiComposerLayoutNode[];
};

export type UiEditorDevicePreset = {
  key: string;
  label: string;
  logicalWidth: number;
  logicalHeight: number;
  physicalWidth: number;
  physicalHeight: number;
  pixelRatio: number;
};
