// Simple Zero-Dependency Native Node HTTP Static Server
// Started using `agy-node server.js`

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.manifest': 'text/cache-manifest',
  '.woff2': 'font/woff2'
};

const server = http.createServer((req, res) => {
  // Parse clean path
  let cleanUrl = req.url.split('?')[0];
  let filePath = path.join(__dirname, cleanUrl);
  
  // Default to index.html for directory request
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = MIME_TYPES[extname] || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 Page Not Found</h1>', 'utf-8');
      } else {
        res.writeHead(500);
        res.end(`Internal Server Error: ${error.code}`);
      }
    } else {
      // Add caching header exception for Service Worker files
      const headers = { 'Content-Type': contentType };
      if (filePath.endsWith('sw.js')) {
        headers['Service-Worker-Allowed'] = '/';
        headers['Cache-Control'] = 'no-cache'; // Always check server for SW updates
      }
      res.writeHead(200, headers);
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`Plate local PWA server running at:`);
  console.log(`👉 http://localhost:${PORT}/`);
  console.log(`======================================================\n`);
});
