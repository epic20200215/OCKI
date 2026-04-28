// Metro must treat .wasm as an asset so expo-sqlite's web worker can resolve
// `./wa-sqlite/wa-sqlite.wasm` (see node_modules/expo-sqlite/web/worker.ts).
// @expo/metro-config adds `db` for expo-sqlite but not `wasm` as of SDK 55.
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

module.exports = config;
