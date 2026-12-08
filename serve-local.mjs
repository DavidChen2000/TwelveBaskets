import { createReadStream, statSync } from 'node:fs';
import { createServer, get } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./', import.meta.url)));
const port = 4173;
const contentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
]);
const appUrl = `http://127.0.0.1:${port}/`;

function openBrowser() {
  execFile('cmd.exe', ['/c', 'start', '', appUrl], (error) => {
    if (error) console.warn(`無法自動開啟瀏覽器，請手動前往：${appUrl}`);
  });
}

const server = createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end('Bad Request');
    return;
  }

  if (pathname === '/__health') {
    response.writeHead(200, {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
    }).end(JSON.stringify({ status: 'ok' }));
    return;
  }

  const file = resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
  if (file !== root && !file.startsWith(`${root}${sep}`)) {
    response.writeHead(403).end('Forbidden');
    return;
  }

  try {
    if (!statSync(file).isFile()) {
      response.writeHead(404).end('Not Found');
      return;
    }
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
      response.writeHead(404).end('Not Found');
      return;
    }
    response.writeHead(500).end('Internal Server Error');
    return;
  }

  response.writeHead(200, {
    'Cache-Control': 'no-store',
    'Content-Type': contentTypes.get(extname(file)) || 'application/octet-stream',
  });
  createReadStream(file).pipe(response);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`十二籃閱讀器已啟動：${appUrl}`);
  console.log('按 Ctrl+C 停止伺服器。');
  openBrowser();
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    const request = get(`${appUrl}js/app.js`, (response) => {
      let source = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => { source += chunk; });
      response.on('end', () => {
        if (response.statusCode === 200 && source.includes("routeName === 'settings'")) {
          console.log(`本機閱讀器已在執行：${appUrl}`);
          openBrowser();
          return;
        }
        console.error(`埠號 ${port} 已被其他程式使用，請先關閉該程式再執行。`);
        process.exitCode = 1;
      });
    });
    request.setTimeout(3000, () => request.destroy(new Error('連線逾時')));
    request.on('error', (requestError) => {
      console.error(`無法啟動本機伺服器：${requestError.message}`);
      process.exitCode = 1;
    });
    return;
  }
  console.error(`無法啟動本機伺服器：${error.message}`);
  process.exitCode = 1;
});
