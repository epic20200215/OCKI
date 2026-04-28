const { getConfig } = require('@expo/config');
const chalk = require('chalk');
const { resolveOptionsAsync, resolvePortsAsync } = require('expo/node_modules/@expo/cli/build/src/start/resolveOptions.js');
const { WebSupportProjectPrerequisite } = require('expo/node_modules/@expo/cli/build/src/start/doctor/web/WebSupportProjectPrerequisite.js');
const { DevServerManager } = require('expo/node_modules/@expo/cli/build/src/start/server/DevServerManager.js');
const { getPlatformBundlers } = require('expo/node_modules/@expo/cli/build/src/start/server/platformBundlers.js');

async function getMultiBundlerStartOptions(projectRoot, options, settings, platformBundlers) {
  const commonOptions = {
    mode: options.dev ? 'development' : 'production',
    devClient: options.devClient,
    privateKeyPath: options.privateKeyPath ?? undefined,
    https: options.https,
    maxWorkers: options.maxWorkers,
    resetDevServer: options.clear,
    minify: options.minify,
    location: {
      hostType: options.host,
      scheme: options.scheme,
    },
  };

  const multiBundlerSettings = await resolvePortsAsync(projectRoot, options, settings);
  const optionalBundlers = { ...platformBundlers };

  if (!options.web) {
    delete optionalBundlers.web;
  }

  const bundlers = [...new Set(Object.values(optionalBundlers))];
  const multiBundlerStartOptions = bundlers.map((bundler) => {
    const port =
      bundler === 'webpack' ? multiBundlerSettings.webpackPort : multiBundlerSettings.metroPort;

    return {
      type: bundler,
      options: {
        ...commonOptions,
        port,
      },
    };
  });

  return [commonOptions, multiBundlerStartOptions];
}

async function main() {
  const projectRoot = process.cwd();
  const args = {
    '--web': true,
    '--android': false,
    '--ios': false,
    '--offline': false,
    '--clear': false,
    '--no-dev': false,
    '--https': false,
    '--dev-client': false,
    '--go': true,
    '--scheme': null,
    '--host': undefined,
    '--lan': false,
    '--localhost': false,
    '--tunnel': false,
    '--private-key-path': null,
    '--max-workers': undefined,
    '--port': undefined,
    '--minify': false,
  };

  const options = await resolveOptionsAsync(projectRoot, args);
  const { exp } = getConfig(projectRoot);
  const platformBundlers = getPlatformBundlers(projectRoot, exp);
  const settings = { webOnly: true };
  const [defaultOptions, startOptions] = await getMultiBundlerStartOptions(
    projectRoot,
    options,
    settings,
    platformBundlers
  );

  const devServerManager = new DevServerManager(projectRoot, defaultOptions);
  await devServerManager.ensureProjectPrerequisiteAsync(WebSupportProjectPrerequisite);
  await devServerManager.startAsync(startOptions);

  const defaultServerUrl = devServerManager.getDefaultDevServer()?.getDevServerUrl() ?? '';
  if (defaultServerUrl) {
    console.log(chalk`Waiting on {underline ${defaultServerUrl}}`);
  }

  console.log('Logs for your project will appear in the browser console. Press Ctrl+C to exit.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
