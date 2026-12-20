import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PROBLEMS } from '../web/js/problems/index.js';
import { loadHeaders, safePath } from '../tools/serve.js';

/** @param {string} dir @returns {string[]} */
const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));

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

describe('Bảo mật', () => {
  it('mã trang không dùng innerHTML, outerHTML, insertAdjacentHTML, document.write, eval hay new Function', () => {
    for (const f of walk('web/js')) {
      const src = readFileSync(f, 'utf8');
      assert.doesNotMatch(src, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function\(/, f);
    }
  });

  it('không tải script, style hay font từ nơi khác', () => {
    const html = readFileSync('web/index.html', 'utf8');
    assert.doesNotMatch(html, /<(script|link)[^>]+(src|href)="(https?:)?\/\//);
    assert.doesNotMatch(readFileSync('web/css/style.css', 'utf8'), /@import|url\((['"])?https?:/);
  });

  it('CSP chặt: chỉ nguồn của chính trang, không unsafe-inline/unsafe-eval', async () => {
    const h = await loadHeaders();
    const csp = h['Content-Security-Policy'];
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /script-src 'self'/);
    assert.match(csp, /object-src 'none'/);
    assert.doesNotMatch(csp, /unsafe/);
    assert.equal(h['X-Content-Type-Options'], 'nosniff');
    const meta = readFileSync('web/index.html', 'utf8').match(/Content-Security-Policy" content="([^"]+)"/);
    assert.ok(meta && !/unsafe/.test(meta[1]), 'CSP trong index.html');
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
