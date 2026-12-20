// Server tĩnh cho máy nhà: phục vụ thư mục web/ với đúng các header bảo mật trong render.yaml.
// Chạy: npm start (cổng 8080, đổi bằng biến PORT).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const WEB = join(ROOT, 'web');
const PORT = Number(process.env.PORT) || 8080;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
};

/** Đọc các cặp name/value trong phần headers của render.yaml. */
export async function loadHeaders() {
  const yaml = await readFile(join(ROOT, 'render.yaml'), 'utf8');
  /** @type {Record<string, string>} */
  const out = {};
  const re = /name:\s*(\S+)\s*\n\s*value:\s*"?(.*?)"?\s*$/gm;
  for (const m of yaml.matchAll(re)) if (m[1] !== 'combina') out[m[1]] = m[2];
  return out;
}

/** Đường dẫn an toàn trong web/, hoặc null nếu cố ra ngoài. @param {string} urlPath */
export function safePath(urlPath) {
  let p;
  try {
    p = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }
  // Từ chối ký tự rỗng và dấu \ ở mọi hệ điều hành: trên Windows \ là dấu phân cách thư mục, dùng để lách ra ngoài web/.
  if (p.includes('\0') || p.includes('\\')) return null;
  const full = normalize(join(WEB, p.endsWith('/') ? p + 'index.html' : p));
  return full === WEB || full.startsWith(WEB + sep) ? full : null;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const headers = await loadHeaders();
  createServer(async (req, res) => {
    const file = safePath(req.url ?? '/');
    if (!file || (req.method !== 'GET' && req.method !== 'HEAD')) {
      res.writeHead(400).end();
      return;
    }
    try {
      if (!(await stat(file)).isFile()) throw new Error('không phải file');
      const body = await readFile(file);
      res.writeHead(200, { ...headers, 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch {
      res.writeHead(404, headers).end('Không tìm thấy');
    }
  }).listen(PORT, () => console.log(`Combina: http://localhost:${PORT}/`));
}
