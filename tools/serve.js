// Server tĩnh cho máy nhà: phục vụ thư mục web/ với đúng các header khai trong render.yaml.
// Chạy: npm start (cổng 8080, đổi bằng biến PORT). Các công cụ khác gọi serve() để tự mở server riêng.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const WEB = join(ROOT, 'web');

/** @type {Record<string, string>} */
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

/** @typedef {{ path: string, name: string, value: string }} Header */

/** Các mục trong phần headers của render.yaml. @returns {Promise<Header[]>} */
export async function readHeaders() {
  const yaml = await readFile(join(ROOT, 'render.yaml'), 'utf8');
  return [...yaml.matchAll(/- path:\s*(\S+)\s*\n\s*name:\s*(\S+)\s*\n\s*value:\s*"?(.*?)"?\s*$/gm)].map(([, path, name, value]) => ({ path, name, value }));
}

/** Header của một địa chỉ: mục có đường dẫn khớp, trong đó dấu * thay cho mọi thứ. @param {Header[]} all @param {string} urlPath */
export const headersFor = (all, urlPath) =>
  Object.fromEntries(all.filter(({ path }) => (path.endsWith('*') ? urlPath.startsWith(path.slice(0, -1)) : urlPath === path)).map(({ name, value }) => [name, value]));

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

/**
 * Mở server. port = 0 thì hệ thống chọn một cổng trống.
 * keep: cho trình duyệt giữ file lại (dùng khi các công cụ mở hàng trăm trang liền nhau). Mặc định thì trình duyệt
 * luôn hỏi lại, để sửa file xong tải lại trang là thấy.
 * @param {number} [port] @param {{ keep?: boolean }} [opt] @returns {Promise<{ port: number, close: () => void }>}
 */
export async function serve(port = 0, { keep = false } = {}) {
  const all = await readHeaders();
  const server = createServer(async (req, res) => {
    const url = req.url ?? '/';
    const file = safePath(url);
    if (!file || (req.method !== 'GET' && req.method !== 'HEAD')) {
      res.writeHead(400).end();
      return;
    }
    const headers = { ...headersFor(all, url.split('?')[0]), 'Cache-Control': keep ? 'max-age=600' : 'no-cache' };
    try {
      if (!(await stat(file)).isFile()) throw new Error('không phải file');
      const body = await readFile(file);
      res.writeHead(200, { ...headers, 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch {
      res.writeHead(404, { ...headers, 'Content-Type': TYPES['.txt'] }).end('Không tìm thấy');
    }
  });
  await new Promise((ok, fail) => server.once('error', fail).listen(port, () => ok(undefined)));
  const at = server.address();
  return {
    port: typeof at === 'object' && at ? at.port : port,
    close: () => {
      server.close();
      server.closeAllConnections();
    },
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const want = Number(process.env.PORT) || 8080;
  try {
    const { port } = await serve(want);
    console.log(`Combina: http://localhost:${port}/`);
  } catch (e) {
    if (/** @type {NodeJS.ErrnoException} */ (e).code !== 'EADDRINUSE') throw e;
    console.error(`Cổng ${want} đang có chương trình khác dùng. Tắt nó, hoặc chọn cổng khác bằng biến PORT.`);
    process.exit(1);
  }
}
