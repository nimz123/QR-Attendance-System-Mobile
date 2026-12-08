// Shows the tablet app in a browser, for demos only: `npm run demo`.
// Builds the web version, serves it on this computer and passes /api on to the attendance server,
// which sends no CORS headers and so cannot be called from a browser page directly.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const path = require('node:path');

const PORT = 5100;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

if (fs.existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));
if (!process.env.EXPO_PUBLIC_API_URL) {
  console.error('Set EXPO_PUBLIC_API_URL in .env first.');
  process.exit(1);
}
const server = new URL(process.env.EXPO_PUBLIC_API_URL);

function build() {
  console.log('Building the browser version. This takes about a minute...');
  const result = spawnSync('npx expo export --platform web --output-dir dist --clear', {
    cwd: root,
    shell: true,
    stdio: 'inherit',
    // The browser calls this script, which forwards to the real server.
    env: { ...process.env, EXPO_PUBLIC_API_URL: ORIGIN },
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
};

function forward(req, res) {
  const lib = server.protocol === 'https:' ? https : http;
  const headers = { ...req.headers, host: server.host };
  const upstream = lib.request(
    new URL(req.url, server),
    { method: req.method, headers },
    (answer) => {
      res.writeHead(answer.statusCode, answer.headers);
      answer.pipe(res);
    },
  );
  // Looks like a lost connection to the app, which is what it is.
  upstream.on('error', () => res.destroy());
  req.pipe(upstream);
}

function serveFile(req, res) {
  let file = path.join(dist, decodeURIComponent(req.url.split('?')[0]));
  const missing = !file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory();
  if (missing) file = path.join(dist, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

function serve() {
  http
    .createServer((req, res) => {
      // The page and its requests must use the same address.
      if (req.headers.host !== `127.0.0.1:${PORT}`) {
        res.writeHead(302, { Location: ORIGIN });
        res.end();
      } else if (req.url.startsWith('/api/')) {
        forward(req, res);
      } else {
        serveFile(req, res);
      }
    })
    // This computer only.
    .listen(PORT, '127.0.0.1', () => {
      console.log(`
Demo ready: open ${ORIGIN} in Chrome. Press Ctrl+C to stop.`);
      console.log(`Server: ${server.origin}`);
    });
}

// Check the port first, rather than failing after a minute of building.
const probe = http.createServer();
probe.on('error', (error) => {
  console.error(
    error.code === 'EADDRINUSE'
      ? `The demo is already running. Open ${ORIGIN}, or stop the other one with Ctrl+C.`
      : error.message,
  );
  process.exit(1);
});
probe.listen(PORT, '127.0.0.1', () => {
  probe.close(() => {
    build();
    serve();
  });
});
