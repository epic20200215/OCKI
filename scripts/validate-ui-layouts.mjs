#!/usr/bin/env node

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LAYOUT_ROOT = path.join(PROJECT_ROOT, 'assets', 'ui-layouts');
const REGISTRY_PATH = path.join(LAYOUT_ROOT, 'asset-registry.json');
const VALID_NODE_KINDS = new Set(['view', 'text', 'image']);
const VALID_RESIZE_MODES = new Set(['cover', 'contain', 'stretch', 'repeat', 'center']);
const VALID_ANCHORS = new Set(['top-left', 'top-right', 'bottom-left', 'bottom-right', 'center']);

async function readJson(filePath) {
  const raw = await fs.readFile(filePath, 'utf8');
  return JSON.parse(raw);
}

function assert(condition, message, errors) {
  if (!condition) errors.push(message);
}

async function validateRegistry(errors) {
  const registry = await readJson(REGISTRY_PATH);
  assert(registry.schemaVersion === 1, 'asset-registry.json: schemaVersion must be 1', errors);
  assert(Array.isArray(registry.assets), 'asset-registry.json: assets must be an array', errors);

  const keys = new Set();
  for (const asset of registry.assets ?? []) {
    const label = asset.key ?? '<missing-key>';
    assert(typeof asset.key === 'string' && asset.key.length > 0, `asset ${label}: key is required`, errors);
    assert(!keys.has(asset.key), `asset-registry.json: duplicate asset key ${asset.key}`, errors);
    keys.add(asset.key);
    assert(typeof asset.sourcePath === 'string' && asset.sourcePath.length > 0, `asset ${label}: sourcePath is required`, errors);
    assert(Number.isFinite(asset.width) && asset.width > 0, `asset ${label}: width must be positive`, errors);
    assert(Number.isFinite(asset.height) && asset.height > 0, `asset ${label}: height must be positive`, errors);
    assert(typeof asset.stretchable === 'boolean', `asset ${label}: stretchable must be boolean`, errors);

    if (asset.sourcePath) {
      const absolutePath = path.join(PROJECT_ROOT, asset.sourcePath);
      try {
        await fs.access(absolutePath);
      } catch {
        errors.push(`asset ${label}: missing file ${asset.sourcePath}`);
      }
    }
  }

  return keys;
}

function validateLayoutNode(node, fileName, assetKeys, nodeIds, errors) {
  const label = `${fileName}:${node.id ?? '<missing-id>'}`;
  assert(typeof node.id === 'string' && node.id.length > 0, `${label}: id is required`, errors);
  assert(!nodeIds.has(node.id), `${fileName}: duplicate node id ${node.id}`, errors);
  nodeIds.add(node.id);
  assert(VALID_NODE_KINDS.has(node.kind), `${label}: kind must be view, text, or image`, errors);
  assert(Number.isFinite(node.x), `${label}: x must be a number`, errors);
  assert(Number.isFinite(node.y), `${label}: y must be a number`, errors);
  assert(Number.isFinite(node.width) && node.width > 0, `${label}: width must be positive`, errors);
  assert(Number.isFinite(node.height) && node.height > 0, `${label}: height must be positive`, errors);
  assert(Number.isFinite(node.zIndex), `${label}: zIndex must be a number`, errors);
  assert(VALID_ANCHORS.has(node.anchor), `${label}: anchor is invalid`, errors);

  if (node.kind === 'image') {
    assert(typeof node.assetKey === 'string' && node.assetKey.length > 0, `${label}: image node requires assetKey`, errors);
    assert(assetKeys.has(node.assetKey), `${label}: unknown assetKey ${node.assetKey}`, errors);
    assert(VALID_RESIZE_MODES.has(node.resizeMode), `${label}: resizeMode is invalid`, errors);
  }

  if (node.kind === 'text') {
    assert(typeof node.text === 'string', `${label}: text node requires text`, errors);
    assert(!node.fontSize || node.fontSize > 0, `${label}: fontSize must be positive`, errors);
  }
}

async function validateLayouts(assetKeys, errors) {
  const entries = await fs.readdir(LAYOUT_ROOT, { withFileTypes: true });
  const layoutFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json') && entry.name !== 'asset-registry.json')
    .map((entry) => entry.name);

  assert(layoutFiles.length > 0, 'assets/ui-layouts: at least one layout json is required', errors);

  for (const fileName of layoutFiles) {
    const layout = await readJson(path.join(LAYOUT_ROOT, fileName));
    assert(layout.schemaVersion === 1, `${fileName}: schemaVersion must be 1`, errors);
    assert(typeof layout.screenKey === 'string' && layout.screenKey.length > 0, `${fileName}: screenKey is required`, errors);
    assert(typeof layout.baseDevice === 'string' && layout.baseDevice.length > 0, `${fileName}: baseDevice is required`, errors);
    assert(Number.isFinite(layout.canvasWidth) && layout.canvasWidth > 0, `${fileName}: canvasWidth must be positive`, errors);
    assert(Number.isFinite(layout.canvasHeight) && layout.canvasHeight > 0, `${fileName}: canvasHeight must be positive`, errors);
    assert(Array.isArray(layout.nodes), `${fileName}: nodes must be an array`, errors);

    const nodeIds = new Set();
    for (const node of layout.nodes ?? []) {
      validateLayoutNode(node, fileName, assetKeys, nodeIds, errors);
    }
  }
}

async function main() {
  const errors = [];
  const assetKeys = await validateRegistry(errors);
  await validateLayouts(assetKeys, errors);

  if (errors.length) {
    console.error(`UI layout validation failed with ${errors.length} error(s):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
  }

  console.log('UI layout validation passed.');
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
