/**
 * ERP Eben Ezer Aviation V3 — Servidor local (opcional)
 * Sirve archivos estáticos + API desde sakura-data.json
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;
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

const server = http.createServer((req, res) => {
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
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`ERP V16 ya está activo en http://localhost:${PORT}`);
    console.log('Abre esa URL en el navegador. Para reiniciar, cierra el proceso node que usa ese puerto.');
    console.log('Alternativa: PORT=8081 npm start');
    process.exit(0);
  }
  throw err;
});

server.listen(PORT, () => console.log(`ERP V16: http://localhost:${PORT}`));