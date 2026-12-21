// Tiny reverse-geocoding tester. No dependencies.
// Usage: NOMINATIM_URL=http://127.0.0.1:8088 PORT=3999 node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');

const NOMINATIM_URL = (process.env.NOMINATIM_URL || 'http://127.0.0.1:8088').replace(/\/$/, '');
const PORT = Number(process.env.PORT || 3999);
const TIMEOUT_MS = Number(process.env.TIMEOUT_MS || 10000);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  // Allow the page to be opened from another origin (e.g. Live Server on :8000).
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Expose-Headers', 'X-Elapsed-Ms');

  if (url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
  }

  if (url.pathname === '/favicon.svg' || url.pathname === '/favicon.ico') {
    res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' });
    return res.end(fs.readFileSync(path.join(__dirname, 'favicon.svg')));
  }

  if (url.pathname === '/api/config') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ nominatim: NOMINATIM_URL }));
  }

  // Proxy: /api/<reverse|status> -> Nominatim (avoids CORS issues)
  const m = url.pathname.match(/^\/api\/(reverse|status)$/);
  if (m) {
    const target = `${NOMINATIM_URL}/${m[1]}${url.search}`;
    const t0 = Date.now();
    try {
      const r = await fetch(target, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      const body = await r.text();
      res.writeHead(r.status, {
        'Content-Type': r.headers.get('content-type') || 'application/json',
        'X-Elapsed-Ms': String(Date.now() - t0),
        'Access-Control-Expose-Headers': 'X-Elapsed-Ms',
      });
      return res.end(body);
    } catch (e) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: `Cannot reach ${NOMINATIM_URL}: ${e.message}` }));
    }
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Reverse geocode tester: http://127.0.0.1:${PORT}  (Nominatim: ${NOMINATIM_URL})`);
});
