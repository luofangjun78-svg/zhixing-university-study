import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const host = '127.0.0.1';
const argument = process.argv[2] ?? '8080';
const port = Number(argument);

if (process.argv.length > 3 || !/^[0-9]+$/.test(argument) || port < 1 || port > 65535) {
  console.error('用法 npm start -- [1–65535 的端口号]');
  process.exit(1);
}

const root = await realpath(fileURLToPath(new URL('../site/', import.meta.url)));
const contentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.jpeg', 'image/jpeg'],
  ['.jpg', 'image/jpeg'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.pdf', 'application/pdf'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.ttf', 'font/ttf'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.webp', 'image/webp'],
  ['.woff', 'font/woff'],
  ['.woff2', 'font/woff2'],
]);

function withinRoot(path) {
  const difference = relative(root, path);
  return difference !== '..' && !difference.startsWith('..' + sep) && !isAbsolute(difference);
}

function sendMessage(request, response, status, message, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(message),
    ...headers,
  });
  response.end(request.method === 'HEAD' ? undefined : message);
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return sendMessage(request, response, 405, '只接受 GET 和 HEAD 请求。\n', { Allow: 'GET, HEAD' });
  }

  let url;
  let pathname;
  try {
    url = new URL(request.url, 'http://' + host);
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return sendMessage(request, response, 400, '请求地址格式错误。\n');
  }

  if (!request.url.startsWith('/') || url.host !== host || pathname.startsWith('//') || /[\x00-\x1f\\]/.test(pathname)) {
    return sendMessage(request, response, 400, '请求地址格式错误。\n');
  }

  let filename = resolve(root, '.' + pathname);
  if (!withinRoot(filename)) return sendMessage(request, response, 404, '找不到该文件。\n');

  try {
    filename = await realpath(filename);
    if (!withinRoot(filename)) return sendMessage(request, response, 404, '找不到该文件。\n');
    let info = await stat(filename);
    if (info.isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        response.writeHead(301, { Location: url.pathname + '/' + url.search });
        return response.end();
      }
      filename = await realpath(join(filename, 'index.html'));
      if (!withinRoot(filename)) return sendMessage(request, response, 404, '找不到该文件。\n');
      info = await stat(filename);
    }
    if (!info.isFile()) return sendMessage(request, response, 404, '找不到该文件。\n');

    const type = contentTypes.get(extname(filename).toLowerCase()) ?? 'application/octet-stream';
    response.writeHead(200, {
      'Content-Type': type,
      'Content-Length': info.size,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    if (request.method === 'HEAD') return response.end();

    const file = createReadStream(filename);
    file.on('error', () => response.destroy());
    response.on('close', () => file.destroy());
    file.pipe(response);
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'EACCES', 'EPERM'].includes(error.code)) {
      return sendMessage(request, response, 404, '找不到该文件。\n');
    }
    return sendMessage(request, response, 500, '无法读取该文件。\n');
  }
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE'
    ? '端口 ' + port + ' 已在使用，请用 npm start -- <新端口> 更换端口。'
    : '无法启动本地服务器。');
  process.exitCode = 1;
});

server.listen(port, host, () => console.log('本地站点已启动 http://' + host + ':' + port + '/'));
