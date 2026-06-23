/**
 * ERP Eben Ezer Aviation V35 — Servidor local
 * Sirve archivos estáticos + API legacy desde sakura-data.json
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ERP_VERSION = '35.0.0';
const BASE_PORT = Number(process.env.PORT) || 8080;
const MAX_PORT_TRIES = 10;
const ROOT = __dirname;
const MIME = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.pdf': 'application/pdf',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

let sakuraCache = null;
function loadSakura() {
  if (!sakuraCache) {
    sakuraCache = JSON.parse(fs.readFileSync(path.join(ROOT, 'sakura-data.json'), 'utf-8'));
  }
  return sakuraCache;
}

function handleRequest(req, res) {
  const url = req.url.split('?')[0];

  if (url.startsWith('/api/')) {
    const data = loadSakura();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (url === '/api/summary') return res.end(JSON.stringify({ meta: data.meta, company: data.company, counts: data.counts, financial_kpis: data.financial_kpis }));
    if (url === '/api/employees') return res.end(JSON.stringify(data.employees));
    if (url === '/api/products') return res.end(JSON.stringify(data.products));
    if (url === '/api/sales') return res.end(JSON.stringify(data.sales_sample));
    if (url === '/api/financial') return res.end(JSON.stringify(data.financial_monthly));
    return res.end(JSON.stringify({ ok: true }));
  }

  const file = path.join(ROOT, url === '/' ? 'index.html' : url.replace(/^\//, ''));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.statusCode = 404;
    return res.end('Not found');
  }
  const ext = path.extname(file);
  res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
}

function startServer(port, attempt) {
  const server = http.createServer(handleRequest);

  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && attempt < MAX_PORT_TRIES - 1) {
      startServer(port + 1, attempt + 1);
      return;
    }
    if (err.code === 'EADDRINUSE') {
      console.error(`No hay puertos libres entre ${BASE_PORT} y ${BASE_PORT + MAX_PORT_TRIES - 1}.`);
      process.exit(1);
    }
    throw err;
  });

  server.listen(port, () => {
    console.log(`ERP Eben Ezer Aviation V35 (${ERP_VERSION}): http://localhost:${port}`);
    if (port !== BASE_PORT) {
      console.log(`Puerto ${BASE_PORT} ocupado — usando ${port} automáticamente.`);
    }
  });
}

startServer(BASE_PORT, 0);