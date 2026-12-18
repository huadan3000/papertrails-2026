const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const types = { '.css':'text/css', '.wav':'audio/wav', '.png':'image/png', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const port = Number(process.argv[2] || 8826);

http.createServer((request, response) => {
  let file;
  try {
    let pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (pathname === '/') pathname = '/index.html';
    file = path.resolve(__dirname, '.' + pathname);
    const relative = path.relative(__dirname, file);
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Outside preview directory');
  } catch {
    response.writeHead(400).end();
    return;
  }
  fs.readFile(file, (error, data) => {
    if (error) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' }).end(data);
  });
}).listen(port, '127.0.0.1', () => console.log(`预览 http://127.0.0.1:${port}/`));

