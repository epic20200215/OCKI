#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOME_LAYOUT_PATH = path.join(PROJECT_ROOT, 'assets', 'ui-layouts', 'home.json');
const ASSET_REGISTRY_PATH = path.join(PROJECT_ROOT, 'assets', 'ui-layouts', 'asset-registry.json');
const OUTPUT_DIR = path.join(PROJECT_ROOT, 'output', 'figma-home-design');
const OPTIMIZED_DIR = path.join(OUTPUT_DIR, 'home-layers-1x');
const OUTPUT_PATH = path.join(OUTPUT_DIR, 'import-home-optimized-png-layers.js');

const homeLayout = JSON.parse(fs.readFileSync(HOME_LAYOUT_PATH, 'utf8'));
const assetRegistry = JSON.parse(fs.readFileSync(ASSET_REGISTRY_PATH, 'utf8'));
const assetsByKey = new Map(assetRegistry.assets.map((asset) => [asset.key, asset]));

function sanitizeName(value) {
  return value.replace(/[^a-z0-9_.-]+/gi, '_');
}

function maxNodeSizeForAsset(assetKey) {
  const nodes = homeLayout.nodes.filter((node) => node.kind === 'image' && node.assetKey === assetKey);
  return nodes.reduce(
    (size, node) => ({
      width: Math.max(size.width, Math.ceil(node.width)),
      height: Math.max(size.height, Math.ceil(node.height)),
      resizeMode: size.resizeMode === 'cover' || node.resizeMode === 'cover' ? 'cover' : node.resizeMode,
    }),
    { width: 1, height: 1, resizeMode: 'contain' },
  );
}

function resizeFitFor(mode) {
  if (mode === 'cover') return 'cover';
  if (mode === 'stretch') return 'fill';
  return 'contain';
}

function jsString(value) {
  return JSON.stringify(value);
}

const imageNodes = homeLayout.nodes
  .filter((node) => node.kind === 'image')
  .sort((a, b) => a.zIndex - b.zIndex);

const uniqueAssetKeys = [...new Set(imageNodes.map((node) => node.assetKey))];
fs.mkdirSync(OPTIMIZED_DIR, { recursive: true });

const imageAssets = [];
for (const assetKey of uniqueAssetKeys) {
  const asset = assetsByKey.get(assetKey);
  if (!asset) throw new Error(`Missing asset registry entry for ${assetKey}`);

  const target = maxNodeSizeForAsset(assetKey);
  const sourcePath = path.join(PROJECT_ROOT, asset.sourcePath);
  const outputFileName = `${sanitizeName(assetKey)}.png`;
  const outputPath = path.join(OPTIMIZED_DIR, outputFileName);

  await sharp(sourcePath)
    .resize(target.width, target.height, {
      fit: resizeFitFor(target.resizeMode),
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      withoutEnlargement: false,
    })
    .png({
      compressionLevel: 9,
      adaptiveFiltering: true,
      palette: false,
    })
    .toFile(outputPath);

  imageAssets.push({
    assetKey,
    width: target.width,
    height: target.height,
    fileName: outputFileName,
    base64: fs.readFileSync(outputPath).toString('base64'),
    bytes: fs.statSync(outputPath).size,
  });
}

const textLayers = [
  { name: 'streak count', text: '12', x: 124, y: 49, width: 42, height: 28, size: 24, color: '#1f1610', align: 'LEFT' },
  { name: 'gem count', text: '1,250', x: 215, y: 50, width: 74, height: 28, size: 22, color: '#1f1610', align: 'LEFT' },
  { name: 'energy count', text: '40/60', x: 320, y: 52, width: 66, height: 24, size: 16, color: '#1f1610', align: 'LEFT' },
  { name: 'ribbon label', text: '主线任务', x: 61, y: 215, width: 112, height: 24, size: 20, color: '#ffffff' },
  { name: 'publisher line 1', text: '发布人  YY', x: 63, y: 393, width: 96, height: 18, size: 14, color: '#4a2714', align: 'LEFT' },
  { name: 'publisher line 2', text: '职务    居民', x: 63, y: 414, width: 96, height: 18, size: 14, color: '#4a2714', align: 'LEFT' },
  { name: 'region label', text: '奥奇城镇', x: 225, y: 374, width: 92, height: 24, size: 18, color: '#ffffff' },
  { name: 'mission title', text: '寻找走失的宠物', x: 52, y: 434, width: 290, height: 58, size: 42, color: '#2a1207' },
  { name: 'mission objective', text: '制作宠物定位AI模型，\n找到走失的宠物！', x: 92, y: 543, width: 214, height: 56, size: 18, color: '#4a2714' },
  { name: 'reward time', text: '23:59:59', x: 120, y: 632, width: 84, height: 22, size: 18, color: '#281307', align: 'LEFT' },
  { name: 'reward xp', text: '+80', x: 243, y: 626, width: 55, height: 30, size: 25, color: '#e95f20', align: 'LEFT' },
  { name: 'reward exp label', text: 'EXP', x: 300, y: 632, width: 42, height: 22, size: 18, color: '#281307', align: 'LEFT' },
  { name: 'start label', text: '开始委托', x: 120, y: 696, width: 120, height: 42, size: 32, color: '#ffffff' },
  { name: 'start cost', text: '20', x: 284, y: 703, width: 38, height: 27, size: 24, color: '#1f1610', align: 'LEFT' },
  { name: 'tab label home', text: '首页', x: 36, y: 817, width: 48, height: 24, size: 18, color: '#1683d8' },
  { name: 'tab label growth', text: '成长', x: 106, y: 820, width: 48, height: 22, size: 17, color: '#402615' },
  { name: 'tab label activity', text: '活动', x: 178, y: 820, width: 48, height: 22, size: 17, color: '#402615' },
  { name: 'tab label square', text: '广场', x: 250, y: 820, width: 48, height: 22, size: 17, color: '#402615' },
  { name: 'tab label creation', text: '创作', x: 319, y: 820, width: 48, height: 22, size: 17, color: '#402615' },
];

const script = `// Generated by scripts/build-home-figma-optimized-png-script.mjs.
const layout = ${JSON.stringify(homeLayout, null, 2)};
const imageAssets = new Map([
${imageAssets
  .map(({ assetKey, base64 }) => `  [${jsString(assetKey)}, ${jsString(base64)}]`)
  .join(',\n')}
]);
const textLayers = ${JSON.stringify(textLayers, null, 2)};

function hexToRgb(hex) {
  const value = hex.replace('#', '');
  return {
    r: parseInt(value.slice(0, 2), 16) / 255,
    g: parseInt(value.slice(2, 4), 16) / 255,
    b: parseInt(value.slice(4, 6), 16) / 255,
  };
}

const page = figma.root.children[0];
await figma.setCurrentPageAsync(page);
page.name = 'Home UI';

const frameName = 'Home UI - Real PNG Layers 393x852';
const existing = page.findOne((node) => node.name === frameName);
if (existing) existing.remove();

const frame = figma.createFrame();
frame.name = frameName;
frame.resize(layout.canvasWidth, layout.canvasHeight);
frame.x = 80;
frame.y = 80;
frame.clipsContent = true;
frame.fills = [{ type: 'SOLID', color: hexToRgb('#62bff1') }];
page.appendChild(frame);

const hashes = new Map();
for (const [assetKey, base64] of imageAssets.entries()) {
  const image = figma.createImage(figma.base64Decode(base64));
  hashes.set(assetKey, image.hash);
}

const createdNodeIds = [frame.id];
for (const node of layout.nodes.slice().sort((a, b) => a.zIndex - b.zIndex)) {
  if (node.kind !== 'image') continue;
  const imageHash = hashes.get(node.assetKey);
  if (!imageHash) throw new Error('Missing image hash for ' + node.assetKey);
  const rect = figma.createRectangle();
  rect.name = node.id;
  rect.x = node.x;
  rect.y = node.y;
  rect.resize(node.width, node.height);
  rect.fills = [{
    type: 'IMAGE',
    imageHash,
    scaleMode: 'FILL',
  }];
  rect.strokes = [];
  frame.appendChild(rect);
  createdNodeIds.push(rect.id);
}

const fonts = await figma.listAvailableFontsAsync();
const preferredFont =
  fonts.find((font) => font.fontName.family === 'Microsoft YaHei' && font.fontName.style === 'Bold')?.fontName ||
  fonts.find((font) => font.fontName.family === 'Noto Sans CJK SC' && font.fontName.style === 'Bold')?.fontName ||
  fonts.find((font) => font.fontName.family === 'Inter' && font.fontName.style === 'Bold')?.fontName ||
  fonts[0].fontName;
await figma.loadFontAsync(preferredFont);

for (const item of textLayers) {
  const text = figma.createText();
  text.name = item.name;
  text.x = item.x;
  text.y = item.y;
  text.resize(item.width, item.height);
  text.fontName = preferredFont;
  text.characters = item.text;
  text.fontSize = item.size;
  text.lineHeight = { unit: 'PIXELS', value: Math.round(item.size * 1.22) };
  text.letterSpacing = { unit: 'PIXELS', value: 0 };
  text.textAlignHorizontal = item.align ?? 'CENTER';
  text.textAlignVertical = 'CENTER';
  text.fills = [{ type: 'SOLID', color: hexToRgb(item.color) }];
  frame.appendChild(text);
  createdNodeIds.push(text.id);
}

figma.viewport.scrollAndZoomIntoView([frame]);
return {
  createdNodeIds,
  mutatedNodeIds: [],
  frameId: frame.id,
  importedAssets: imageAssets.size,
  imageLayerCount: layout.nodes.filter((node) => node.kind === 'image').length,
  textLayerCount: textLayers.length,
  font: preferredFont,
};
`;

fs.mkdirSync(OUTPUT_DIR, { recursive: true });
fs.writeFileSync(OUTPUT_PATH, script, 'utf8');
console.log(`Wrote ${OUTPUT_PATH}`);
console.log(`Optimized asset dir: ${OPTIMIZED_DIR}`);
console.log(`Image layers: ${imageNodes.length}`);
console.log(`Unique image assets: ${imageAssets.length}`);
console.log(`Optimized PNG bytes: ${imageAssets.reduce((total, asset) => total + asset.bytes, 0)}`);
console.log(`Script bytes: ${Buffer.byteLength(script, 'utf8')}`);
