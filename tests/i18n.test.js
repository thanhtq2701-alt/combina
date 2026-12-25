import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { EN } from '../web/js/i18n/en.js';
import { loc, pickLang, setLang, tr } from '../web/js/lib/i18n.js';
import { PROBLEMS, placeInEnglish, sourceOf } from '../web/js/problems/index.js';
import { makePileGame } from '../web/js/games/pile.js';
import { nim } from '../web/js/games/nim.js';
import { cards, cardsStart } from '../web/js/games/cards.js';
import { chomp } from '../web/js/games/chomp.js';
import { divisorGame } from '../web/js/games/divisor.js';

/** @param {string} dir @returns {string[]} */
const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
const FILES = walk('web/js').filter((f) => f.endsWith('.js'));
const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const LITERAL = /(['"`])(?:\\.|(?!\1)[^\\])*\1/g;
/** Dòng có dấu này được giữ nguyên chữ, không dịch (ví dụ tên ngôn ngữ, lỗi cho lập trình viên). */
const KEEP = '// không dịch';

/** Mã nguồn đã bỏ chú thích, theo từng dòng. @param {string} src */
function codeLines(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .split('\n')
    .map((line) => (line.includes(KEEP) ? '' : line.replace(/(^|[\s;,{}()])\/\/.*$/, '$1')));
}

/** Mọi khoá trong tr('…'). */
function usedKeys() {
  const keys = new Set();
  for (const f of FILES) {
    const code = codeLines(readFileSync(f, 'utf8')).join('\n');
    for (const m of code.matchAll(/\btr\(\s*(['"])((?:\\.|(?!\1)[^\\])*)\1/g)) keys.add(m[2].replace(/\\(['"\\])/g, '$1'));
  }
  return keys;
}

/** @param {string} s */
const holes = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

afterEach(() => setLang('vi'));

describe('Bản tiếng Anh', () => {
  it('mọi câu trong tr() đều có bản tiếng Anh', () => {
    const missing = [...usedKeys()].filter((k) => !EN[k]?.trim());
    assert.deepEqual(missing, [], 'Thêm vào web/js/i18n/en.js');
  });

  it('từ điển không có câu thừa', () => {
    const used = usedKeys();
    assert.deepEqual(Object.keys(EN).filter((k) => !used.has(k)), []);
  });

  it('chỗ chèn {tên} giống nhau ở hai bản', () => {
    for (const [vi, en] of Object.entries(EN)) assert.equal(holes(en), holes(vi), vi);
  });

  it('không đặt mạo từ a/an ngay trước một số: "a 8×8" hay "a 11×11" đều sai', () => {
    for (const en of Object.values(EN)) assert.doesNotMatch(en, /\ban? \{/i);
  });

  it('tr() chỉ nhận một chuỗi cố định, không ghép chuỗi hay dùng biến', () => {
    for (const f of FILES) {
      const code = codeLines(readFileSync(f, 'utf8')).join('\n');
      for (const m of code.matchAll(/(?<!function\s)\btr\(\s*(.)/g))
        assert.ok(m[1] === "'" || m[1] === '"', `${f}:${code.slice(0, m.index).split('\n').length}`);
    }
  });

  it('không còn chữ tiếng Việt nằm ngoài tr() trong mã giao diện', () => {
    const skip = [join('web', 'js', 'problems'), join('web', 'js', 'i18n')];
    for (const f of FILES.filter((x) => !skip.some((d) => x.startsWith(d)))) {
      const code = codeLines(readFileSync(f, 'utf8')).join('\n');
      for (const m of code.matchAll(LITERAL)) {
        if (!VI.test(m[0])) continue;
        const before = code.slice(0, m.index);
        assert.match(before, /\btr\(\s*$/, `${f}:${before.split('\n').length} chưa bọc tr(): ${m[0].slice(0, 60)}`);
      }
    }
  });

  it('mỗi bài có đủ bản tiếng Anh', () => {
    for (const p of PROBLEMS) {
      const en = p.en;
      assert.ok(en, `${p.id} thiếu en`);
      for (const k of /** @type {const} */ (['type', 'title', 'blurb', 'statement', 'solution'])) assert.ok(en[k]?.trim(), `${p.id} thiếu en.${k}`);
      assert.equal(Boolean(en.grade), Boolean(p.grade), `${p.id}: en.grade`);
      assert.equal(Boolean(en.source), Boolean(p.source), `${p.id}: en.source`);
      if (p.source && en.source) {
        assert.ok(en.source.exam.trim() && en.source.item.trim(), p.id);
        assert.equal(Boolean(en.source.note), Boolean(p.source.note), `${p.id}: en.source.note`);
      }
      // Tên riêng (Thái Nguyên, Hải Phòng…) được giữ dấu, nên chỉ soát đề và tên bài.
      assert.doesNotMatch(en.title + en.blurb + en.statement, VI, `${p.id}: bản tiếng Anh còn chữ tiếng Việt`);
    }
  });

  it('bản tiếng Anh viết "press", không viết "click": trên điện thoại không có chuột', () => {
    for (const [vi, en] of Object.entries(EN)) assert.doesNotMatch(en, /\bclick/i, vi);
    for (const p of PROBLEMS) assert.doesNotMatch(`${p.en?.statement} ${p.en?.solution}`, /\bclick/i, p.id);
  });
});

describe('Đổi ngôn ngữ', () => {
  it('tr() chèn giá trị và đổi theo ngôn ngữ', () => {
    assert.equal(tr('Còn {n} viên', { n: 5 }), 'Còn 5 viên');
    setLang('en');
    assert.equal(tr('Còn {n} viên', { n: 5 }), 'Stones left: 5');
    setLang('xx');
    assert.equal(tr('Bạn'), 'Bạn', 'ngôn ngữ lạ thì về tiếng Việt');
  });

  it('lúc mở trang: theo địa chỉ, rồi lựa chọn đã lưu, rồi ngôn ngữ của trình duyệt', () => {
    assert.equal(pickLang('vi', 'en', ['en-US']), 'vi');
    assert.equal(pickLang(null, 'vi', ['en-US']), 'vi');
    assert.equal(pickLang(null, 'en', ['vi-VN']), 'en');
    assert.equal(pickLang(null, null, ['en-US', 'en']), 'en');
    assert.equal(pickLang(null, null, ['fr-FR']), 'en', 'không có tiếng Việt thì dùng tiếng Anh');
    assert.equal(pickLang(null, null, ['vi']), 'vi');
    assert.equal(pickLang(null, null, ['en-US', 'en', 'vi-VN']), 'vi', 'máy tiếng Anh của người Việt');
    assert.equal(pickLang(null, null, []), 'vi', 'trình duyệt không cho biết');
    assert.equal(pickLang('xx', 'yy', ['en']), 'en', 'giá trị lạ thì bỏ qua');
  });

  it('mô tả nước đi của mọi trò đổi theo ngôn ngữ', () => {
    const pile = makePileGame({ S: [1, 2, 3], misere: false });
    assert.equal(pile.describe(3, 10), 'bốc 3 viên');
    assert.equal(nim.describe({ pile: 0, take: 2 }, [3, 4]), 'bốc 2 viên ở đống 1 (còn 1)');
    assert.equal(chomp.describe({ r: 1, c: 2 }, [3, 3]), 'ăn ô hàng 2, cột 3');
    assert.equal(cards.describe({ keep: 15, drop: 16 }, cardsStart(20)), 'giữ 15 (bỏ 16)');
    assert.equal(divisorGame.describe({ i: 0, d: 3 }, [12, 7]), 'trừ 12 đi 3 (còn 9)');
    setLang('en');
    assert.equal(divisorGame.describe({ i: 0, d: 3 }, [12, 7]), 'subtract 3 from 12 (9 left)');
    assert.equal(pile.describe(3, 10), 'take 3');
    assert.equal(nim.describe({ pile: 0, take: 2 }, [3, 4]), 'take 2 from pile 1 (1 left)');
    assert.equal(chomp.describe({ r: 1, c: 2 }, [3, 3]), 'bite at row 2, column 3');
    assert.equal(cards.describe({ keep: 15, drop: 16 }, cardsStart(20)), 'keep 15 (drop 16)');
  });

  it('nguồn đề đổi theo ngôn ngữ, đường link giữ nguyên', () => {
    const p = PROBLEMS.find((x) => x.id === 'hsg9-thanh-hoa-2025-c10');
    assert.ok(p?.source);
    assert.match(sourceOf(p)?.item ?? '', /^Câu 10/);
    assert.equal(sourceOf(p)?.place, 'Thanh Hóa');
    setLang('en');
    assert.match(sourceOf(p)?.item ?? '', /^Question 10/);
    assert.equal(sourceOf(p)?.place, 'Thanh Hoa');
    assert.equal(sourceOf(p)?.url, p.source.url);
    assert.equal(sourceOf(p)?.checked, 'ban-scan');
  });

  it('bản tiếng Anh không còn chữ có dấu tiếng Việt, kể cả địa danh và README', () => {
    /** Mọi đoạn chữ trong một đối tượng. @param {unknown} x @returns {string[]} */
    const texts = (x) => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(texts) : []);
    for (const p of PROBLEMS) for (const text of texts(p.en)) assert.doesNotMatch(text, VI, p.id);
    // Tên công trình trong Thanh's City giữ tiếng Việt theo thoả thuận với thành phố.
    for (const text of texts(EN)) assert.doesNotMatch(text.replace('Trường học', ''), VI);
    assert.doesNotMatch(readFileSync('README.md', 'utf8'), VI);
    assert.deepEqual(['Hà Nội', 'TP Hồ Chí Minh', 'Huế', 'Lâm Đồng'].map(placeInEnglish), ['Hanoi', 'Ho Chi Minh City', 'Hue', 'Lam Dong']);
  });

  it('loc() lấy nội dung bài theo ngôn ngữ', () => {
    const p = PROBLEMS.find((x) => x.id === 'nim');
    assert.ok(p);
    assert.equal(loc(p, 'title'), 'Nim');
    setLang('en');
    assert.equal(loc(p, 'type'), 'Game');
  });
});
