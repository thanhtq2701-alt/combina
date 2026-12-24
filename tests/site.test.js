import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import { PROBLEMS } from '../web/js/problems/index.js';
import { headersFor, readHeaders, safePath, serve } from '../tools/serve.js';

/** @param {string} dir @returns {string[]} */
const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
/** Đường dẫn viết bằng dấu /, để so sánh giống nhau trên Windows và Linux. @param {string} f */
const slash = (f) => f.replaceAll('\\', '/');

/** Mọi file sẽ đăng lên trang thật, đúng chữ hoa chữ thường (máy chủ phân biệt, Windows thì không). */
const SITE = new Set(walk('web').map(slash));
const CSS = [...SITE].filter((f) => f.endsWith('.css'));
const HTML = readFileSync('web/index.html', 'utf8');
/** Mã JavaScript không kể chú thích. @param {string} f */
const code = (f) => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;,{}()])\/\/.*$/gm, '$1');

/** Mọi module mà app.js dùng tới, và những dòng import trỏ sai. */
const USED = new Set(['web/js/app.js']);
/** @type {string[]} */
const BROKEN = [];
for (const f of USED)
  for (const [, path] of code(f).matchAll(/^import\s(?:[^;'"]*\sfrom\s)?['"]([^'"]+)['"];/gm)) {
    const to = posix.join(posix.dirname(f), path);
    if (path.startsWith('.') && SITE.has(to)) USED.add(to);
    else BROKEN.push(`${f}: import ${path}`);
  }

describe('Danh mục bài', () => {
  it('mỗi bài đủ trường, id không trùng và đúng dạng', () => {
    const ids = new Set();
    for (const p of PROBLEMS) {
      assert.match(p.id, /^[a-z0-9-]+$/, p.id);
      assert.ok(!ids.has(p.id), `trùng id ${p.id}`);
      ids.add(p.id);
      for (const k of /** @type {const} */ (['title', 'blurb', 'type', 'statement', 'solution'])) assert.ok(p[k]?.trim(), `${p.id} thiếu ${k}`);
      assert.ok(['de-thi', 'kinh-dien'].includes(p.kind), p.id);
      assert.ok(['nhap', 'da-duyet'].includes(p.status), p.id);
      assert.equal(typeof p.mount, 'function');
      assert.equal(typeof p.thumb, 'function');
    }
  });

  it('bài đề thi phải có nguồn đầy đủ: kì thi, câu, cách đối chiếu, trang đã đọc', () => {
    for (const p of PROBLEMS.filter((x) => x.kind === 'de-thi')) {
      const s = p.source;
      assert.ok(s, `${p.id} thiếu nguồn`);
      assert.ok(s.exam.trim() && s.item.trim(), p.id);
      assert.ok(['ban-scan', 'ban-danh-may'].includes(s.checked), p.id);
      assert.match(s.url, /^https:\/\//, p.id);
      assert.ok(p.grade, `${p.id} thiếu lớp/kì thi`);
    }
  });

  it('mỗi file bài đều có trong danh mục', () => {
    const files = readdirSync('web/js/problems').filter((f) => f !== 'index.js');
    assert.deepEqual(files.map((f) => f.replace(/\.js$/, '')).sort(), PROBLEMS.map((p) => p.id).sort());
  });
});

describe('File của trang', () => {
  it('file nào index.html nhắc tới cũng có thật', () => {
    const local = [...HTML.matchAll(/(?:href|src)="([^"#:]+)"/g)].map((m) => m[1]);
    const shared = [...HTML.matchAll(/content="https:\/\/combina-m17o\.onrender\.com\/([^"]+)"/g)].map((m) => m[1]);
    assert.ok(local.length >= 6 && shared.length >= 1);
    for (const f of [...local, ...shared]) assert.ok(SITE.has(`web/${f}`), f);
  });

  it('file CSS nào cũng được nối vào trang, và chỉ trỏ tới file có thật', () => {
    assert.ok(CSS.length);
    for (const f of CSS) {
      assert.ok(HTML.includes(`href="${f.replace('web/', '')}"`), `${f} chưa có trong index.html`);
      for (const m of readFileSync(f, 'utf8').matchAll(/url\(\s*['"]?([^'")]+)/g))
        if (!m[1].startsWith('data:')) assert.ok(SITE.has(posix.join(posix.dirname(f), m[1])), `${f}: ${m[1]}`);
    }
  });

  it('mọi module đều được dùng, và mọi import đều đúng tên file', () => {
    assert.deepEqual(BROKEN, []);
    assert.deepEqual([...SITE].filter((f) => f.endsWith('.js') && !USED.has(f)), [], 'file không ai dùng');
  });

  it('index.html tải trước đúng những module trang dùng, trừ từng bài', () => {
    const listed = [...HTML.matchAll(/<link rel="modulepreload" href="([^"]+)">/g)].map((m) => `web/${m[1]}`);
    const wanted = [...USED].filter((f) => f !== 'web/js/app.js' && !/\/problems\/(?!index\.js)/.test(f));
    assert.deepEqual(listed, wanted.sort());
  });

  it('font nằm ngay trên trang, kèm giấy phép', () => {
    const used = CSS.map((f) => readFileSync(f, 'utf8')).join('\n');
    const fonts = [...SITE].filter((f) => f.endsWith('.woff2'));
    assert.ok(fonts.length);
    for (const f of fonts) assert.ok(used.includes(`../fonts/${posix.basename(f)}`), `${f} không được dùng`);
    for (const family of ['BeVietnamPro', 'BarlowCondensed']) assert.match(readFileSync(`web/fonts/OFL-${family}.txt`, 'utf8'), /SIL OPEN FONT LICENSE Version 1\.1/i);
  });
});

describe('Bảo mật', () => {
  it('mã trang không dùng innerHTML, outerHTML, insertAdjacentHTML, document.write, eval hay new Function', () => {
    for (const f of walk('web/js')) {
      const src = readFileSync(f, 'utf8');
      assert.doesNotMatch(src, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function\(/, f);
    }
  });

  it('không tải script, style hay font từ nơi khác', () => {
    assert.doesNotMatch(HTML, /<(script|link)[^>]+(src|href)="(https?:)?\/\//);
    for (const f of CSS) assert.doesNotMatch(readFileSync(f, 'utf8'), /@import|url\(\s*(['"])?(https?:)?\/\//, f);
  });

  it('không gửi dữ liệu đi đâu, không cookie, và chỉ nhớ đúng một thứ: ngôn ngữ', () => {
    for (const f of [...SITE].filter((x) => x.endsWith('.js'))) {
      const src = code(f);
      assert.doesNotMatch(src, /document\.cookie|sessionStorage|indexedDB|serviceWorker|\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/, f);
      if (f !== 'web/js/app.js') assert.doesNotMatch(src, /localStorage/, f);
    }
    const uses = [...code('web/js/app.js').matchAll(/localStorage\.(\w+)\(([^,)]+)/g)].map((m) => `${m[1]} ${m[2]}`);
    assert.deepEqual(uses.sort(), ['getItem LANG_KEY', 'setItem LANG_KEY']);
    assert.match(code('web/js/app.js'), /LANG_KEY = 'combina\.lang'/);
  });

  it('link mở tab mới luôn kèm rel="noopener noreferrer"', () => {
    for (const f of [...SITE].filter((x) => x.endsWith('.js')))
      for (const m of code(f).matchAll(/target: '_blank'(.{0,40})/g)) assert.match(m[1], /^, rel: 'noopener noreferrer'/, f);
  });

  it('không đặt thuộc tính style trong thẻ: CSP chặn, nên trên trang thật nó không có tác dụng', () => {
    assert.doesNotMatch(HTML, /\sstyle=/);
    for (const f of [...SITE].filter((x) => x.endsWith('.js'))) assert.doesNotMatch(code(f), /[{,]\s*style:|setAttribute\(\s*'style'/, f);
  });

  it('CSP chặt: chỉ nguồn của chính trang, không unsafe-inline/unsafe-eval', async () => {
    const h = headersFor(await readHeaders(), '/');
    const csp = h['Content-Security-Policy'];
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /script-src 'self'/);
    assert.match(csp, /object-src 'none'/);
    assert.doesNotMatch(csp, /unsafe/);
    assert.equal(h['X-Content-Type-Options'], 'nosniff');
    assert.equal(h['Referrer-Policy'], 'no-referrer');
    assert.match(h['Permissions-Policy'], /camera=\(\)/);
    const meta = HTML.match(/Content-Security-Policy" content="([^"]+)"/);
    assert.ok(meta && !/unsafe/.test(meta[1]), 'CSP trong index.html');
    // Bản meta phải giống header, chỉ thiếu frame-ancestors (thẻ meta không hỗ trợ).
    assert.equal(csp.replace(/;\s*frame-ancestors.*$/, ''), meta[1]);
  });

  it('chỉ font được giữ lâu trong trình duyệt; mã và CSS luôn được hỏi lại', async () => {
    const all = await readHeaders();
    assert.match(headersFor(all, '/fonts/be-vietnam-pro-400-latin.woff2')['Cache-Control'], /immutable/);
    assert.equal(headersFor(all, '/js/app.js')['Cache-Control'], undefined);
    assert.ok(headersFor(all, '/js/app.js')['Content-Security-Policy'], 'header bảo mật có ở mọi địa chỉ');
  });

  it('server máy nhà gửi đúng loại file kèm header bảo mật, và báo 404', async () => {
    const { port, close } = await serve();
    try {
      const get = (/** @type {string} */ path) => fetch(`http://127.0.0.1:${port}${path}`);
      const page = await get('/?lang=en');
      assert.equal(page.status, 200);
      assert.match(page.headers.get('content-type') ?? '', /text\/html/);
      assert.match(page.headers.get('content-security-policy') ?? '', /default-src 'self'/);
      assert.match((await get('/js/app.js')).headers.get('content-type') ?? '', /javascript/);
      assert.equal((await get('/khong-co.js')).status, 404);
      assert.equal((await fetch(`http://127.0.0.1:${port}/`, { method: 'POST' })).status, 400);
    } finally {
      close();
    }
  });

  it('server máy nhà không cho đọc file ngoài web/', () => {
    assert.equal(safePath('/../package.json'), null);
    assert.equal(safePath('/%2e%2e/package.json'), null);
    assert.equal(safePath('/..%5Cpackage.json'), null);
    assert.equal(safePath('/js%5Capp.js'), null, 'dấu \\ bị từ chối ở mọi hệ điều hành, kể cả khi không ra ngoài web/');
    assert.equal(safePath('/%00'), null);
    assert.equal(safePath('/%E0%A4%A'), null);
    assert.ok(safePath('/')?.endsWith('index.html'));
    assert.ok(safePath('/js/app.js'));
  });
});
