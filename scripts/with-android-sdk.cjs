/**
 * Prepends repo-local .android-sdk to ANDROID_HOME / PATH, then runs `npx expo <args>`.
 * Avoids relying on C:\Users\...\AppData\Local\Android\Sdk or a fragile global PATH.
 */
const { spawnSync } = require('child_process');
const path = require('path');

const root = path.resolve(__dirname, '..');
const sdk = path.join(root, '.android-sdk');
const platformTools = path.join(sdk, 'platform-tools');

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node scripts/with-android-sdk.cjs <expo-cli-args...>');
  console.error('Example: node scripts/with-android-sdk.cjs start');
  process.exit(1);
}

const env = {
  ...process.env,
  ANDROID_HOME: sdk,
  ANDROID_SDK_ROOT: sdk,
  PATH: `${platformTools}${path.delimiter}${process.env.PATH ?? ''}`,
};

const result = spawnSync('npx', ['expo', ...args], {
  cwd: root,
  env,
  stdio: 'inherit',
  shell: true,
});

process.exit(result.status === null ? 1 : result.status);
