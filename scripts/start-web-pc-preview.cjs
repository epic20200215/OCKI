const http = require('http');
const { getConfig } = require('@expo/config');
const chalk = require('chalk');
const { resolveOptionsAsync, resolvePortsAsync } = require('expo/node_modules/@expo/cli/build/src/start/resolveOptions.js');
const { WebSupportProjectPrerequisite } = require('expo/node_modules/@expo/cli/build/src/start/doctor/web/WebSupportProjectPrerequisite.js');
const { DevServerManager } = require('expo/node_modules/@expo/cli/build/src/start/server/DevServerManager.js');
const { getPlatformBundlers } = require('expo/node_modules/@expo/cli/build/src/start/server/platformBundlers.js');

const proxyPort = Number.parseInt(process.env.OCKI_WEB_PROXY_PORT || '19006', 10);
const proxyHost = process.env.OCKI_WEB_PROXY_HOST || '127.0.0.1';

let proxyServer = null;
let devServerManager = null;

function patchHtml(html) {
  return html.replace(
    /<script src="([^"]*entry\.bundle\?[^"]*)" defer><\/script>/g,
    '<script type="module" src="$1" defer></script>'
  );
}

function startProxy(targetUrl) {
  const target = new URL(targetUrl);

  proxyServer = http.createServer((clientReq, clientRes) => {
    const upstreamReq = http.request(
      {
        hostname: target.hostname,
        port: target.port,
        path: clientReq.url,
        method: clientReq.method,
        headers: clientReq.headers,
      },
      (upstreamRes) => {
        const contentType = String(upstreamRes.headers['content-type'] || '');
        if (!contentType.includes('text/html')) {
          clientRes.writeHead(upstreamRes.statusCode || 200, upstreamRes.headers);
          upstreamRes.pipe(clientRes);
          return;
        }

        const chunks = [];
        upstreamRes.on('data', (chunk) => chunks.push(chunk));
        upstreamRes.on('end', () => {
          const headers = { ...upstreamRes.headers };
          delete headers['content-length'];
          clientRes.writeHead(upstreamRes.statusCode || 200, headers);
          clientRes.end(patchHtml(Buffer.concat(chunks).toString('utf8')));
        });
      }
    );

    upstreamReq.on('error', (error) => {
      clientRes.statusCode = 502;
      clientRes.end(`[web-proxy] Expo dev server unavailable: ${error.message}`);
    });

    clientReq.pipe(upstreamReq);
  });

  proxyServer.listen(proxyPort, proxyHost, () => {
    console.log(chalk`[web-proxy] Expo dev server: {underline ${targetUrl}}`);
    console.log(chalk`[web-proxy] PC preview: {underline http://${proxyHost}:${proxyPort}}`);
  });
}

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

async function shutdown() {
  if (proxyServer) {
    proxyServer.close();
  }
  await devServerManager?.stopAsync?.();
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

  devServerManager = new DevServerManager(projectRoot, defaultOptions);
  await devServerManager.ensureProjectPrerequisiteAsync(WebSupportProjectPrerequisite);
  await devServerManager.startAsync(startOptions);

  const defaultServerUrl = devServerManager.getDefaultDevServer()?.getDevServerUrl() ?? '';
  if (defaultServerUrl) {
    console.log(chalk`Waiting on {underline ${defaultServerUrl}}`);
    startProxy(defaultServerUrl);
  }

  console.log('Logs for your project will appear in the browser console. Press Ctrl+C to exit.');
}

process.on('SIGINT', () => {
  void shutdown().finally(() => process.exit(0));
});
process.on('SIGTERM', () => {
  void shutdown().finally(() => process.exit(0));
});

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
