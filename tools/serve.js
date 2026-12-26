// Local preview only:  node tools/serve.js [port]   then open http://localhost:8790/vocabularybuilder/
// Serves the app from /vocabularybuilder, the same folder it has on the live site, so a path that only works from the root shows up here.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), base = '/vocabularybuilder';
const port = Number(process.argv[2] || process.env.PORT) || 8790;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };

http.createServer((req, res) => {
  let url = '';
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch (e) { /* not found below */ }
  if (url === '/') { res.writeHead(302, { Location: base + '/' }); return res.end(); }
  let file = '';
  if (url === base || url === base + '/') file = path.join(root, 'index.html');
  else if (url.startsWith(base + '/')) file = path.join(root, url.slice(base.length));
  const found = file.startsWith(root + path.sep) && types[path.extname(file)] && fs.existsSync(file);
  res.writeHead(found ? 200 : 404, { 'Content-Type': found ? types[path.extname(file)] : 'text/plain', 'Cache-Control': 'no-store' });
  res.end(found ? fs.readFileSync(file) : 'not found');
}).listen(port, '127.0.0.1', () => console.log('http://localhost:' + port + base + '/'));
