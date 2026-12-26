// KhabarGhor BD server: JSON API + static frontend, zero dependencies.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const env = require('./src/config/env');
const router = require('./src/routes');
const { applyCors } = require('./src/middleware/cors');
const { handleError } = require('./src/middleware/errorHandler');
const { sendJson, readJsonBody } = require('./src/utils/http');

const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
};

function serveStatic(req, res, pathname) {
  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.normalize(path.join(FRONTEND_DIR, rel));
  if (!filePath.startsWith(FRONTEND_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    // SPA fallback for unknown non-API paths.
    const index = path.join(FRONTEND_DIR, 'index.html');
    res.writeHead(200, { 'Content-Type': MIME['.html'] });
    return res.end(fs.readFileSync(index));
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
  return res.end(fs.readFileSync(filePath));
}

const server = http.createServer(async (req, res) => {
  try {
    if (applyCors(req, res)) return;
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    if (!pathname.startsWith('/api/')) return serveStatic(req, res, pathname);

    const matched = router.match(req.method, pathname);
    if (!matched) return sendJson(res, 404, { error: 'API route not found' });
    const body = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await readJsonBody(req) : {};
    const query = Object.fromEntries(url.searchParams.entries());
    const result = await matched.handler({ req, body, query, params: matched.params });
    return sendJson(res, result.status || 200, result.body);
  } catch (err) {
    return handleError(res, err);
  }
});

if (require.main === module) {
  server.listen(env.port, env.host, () => {
    console.log(`KhabarGhor BD running at http://${env.host}:${env.port}`);
  });
}

module.exports = server;
