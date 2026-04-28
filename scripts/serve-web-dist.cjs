const http = require('http');
const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const distRoot = path.resolve(projectRoot, process.env.OCKI_WEB_DIST || 'dist');
const port = Number.parseInt(process.env.OCKI_WEB_PORT || '8081', 10);
const host = process.env.OCKI_WEB_HOST || undefined;

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
};

function pathExists(filePath) {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function resolveRoute(urlPath) {
  const decodedPath = decodeURIComponent(urlPath.split('?')[0] || '/');
  const safePath = path
    .normalize(decodedPath)
    .replace(/^(\.\.[\\/])+/, '')
    .replace(/^[\\/]+/, '');

  const directPath = path.join(distRoot, safePath);
  if (pathExists(directPath)) return directPath;

  if (!path.extname(safePath)) {
    const htmlPath = path.join(distRoot, `${safePath || 'index'}.html`);
    if (pathExists(htmlPath)) return htmlPath;

    const nestedIndexPath = path.join(distRoot, safePath, 'index.html');
    if (pathExists(nestedIndexPath)) return nestedIndexPath;
  }

  return path.join(distRoot, 'index.html');
}

const server = http.createServer((req, res) => {
  const filePath = resolveRoute(req.url || '/');
  const extension = path.extname(filePath).toLowerCase();

  res.setHeader('Content-Type', mimeTypes[extension] || 'application/octet-stream');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');

  if (extension === '.html') {
    fs.readFile(filePath, 'utf8', (error, html) => {
      if (error) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }

      // Expo SDK 55 web export can emit bundles that use import.meta while the
      // generated HTML still references them as classic scripts. Preview them as
      // modules so the browser can execute the bundle and hydrate the app.
      res.end(
        html.replace(
          /<script src="(\/_expo\/static\/js\/web\/entry-[^"]+\.js)" defer><\/script>/g,
          '<script type="module" src="$1" defer></script>'
        )
      );
    });
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    res.statusCode = 404;
    res.end('Not found');
  });
  stream.pipe(res);
});

server.listen(port, host, () => {
  console.log(`[web] serving ${distRoot}`);
  console.log(`[web] http://localhost:${port}`);
  console.log(`[web] http://127.0.0.1:${port}`);
});
