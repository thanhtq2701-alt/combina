import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_KINDS, ALL_LEVELS, filterHash, isFiltering, kindsOf, levelsOf, matches, readFilter } from '../web/js/lib/filter.js';
import { PROBLEMS } from '../web/js/problems/index.js';

/** Chữ đầu của trường grade ứng với từng cấp thi. */
const GRADE = { 'lop-9': /^Lớp 9 ·/, 'vao-10': /^Vào lớp 10/, thpt: /^(Lớp 1[012]|THPT) ·/ };

describe('Bộ lọc ở trang chủ', () => {
  it('bài nào cũng thuộc đúng một dạng; bài đề thi thuộc đúng một cấp, khớp với dòng ghi trên thẻ', () => {
    for (const p of PROBLEMS) {
      assert.equal(kindsOf(p).length, 1, `${p.id}: dạng "${p.type}" chưa có nhóm trong web/js/lib/filter.js`);
      const levels = levelsOf(p);
      assert.equal(levels.length, p.kind === 'de-thi' ? 1 : 0, p.id);
      for (const l of levels) assert.match(p.grade ?? '', GRADE[l], p.id);
    }
  });

  it('nhóm nào cũng có bài trên trang thật, và các nhóm cộng lại đủ mọi bài', () => {
    const live = PROBLEMS.filter((p) => p.status === 'da-duyet');
    const sizes = (/** @type {import('../web/js/lib/filter.js').Filter[]} */ filters) => filters.map((f) => live.filter((p) => matches(p, f)).length);
    const [all, ...kinds] = sizes(ALL_KINDS.map((kind) => ({ kind, level: 'tat-ca' })));
    const [, ...levels] = sizes(ALL_LEVELS.map((level) => ({ kind: 'tat-ca', level })));
    assert.equal(all, live.length);
    assert.ok([...kinds, ...levels].every((n) => n > 0));
    assert.equal(kinds.reduce((a, b) => a + b), live.length);
    assert.equal(levels.reduce((a, b) => a + b), live.filter((p) => p.kind === 'de-thi').length);
  });

  it('địa chỉ ghi rồi đọc lại ra đúng bộ lọc cũ', () => {
    for (const kind of ALL_KINDS) for (const level of ALL_LEVELS) assert.deepEqual(readFilter(filterHash({ kind, level })), { kind, level });
    assert.equal(filterHash({ kind: 'tat-ca', level: 'tat-ca' }), '#/');
    assert.equal(filterHash({ kind: 'tro-choi', level: 'thpt' }), '#/?dang=tro-choi&cap=thpt');
  });

  it('địa chỉ lạ: giá trị sai thì hiện mọi bài, trang khác thì không phải trang chủ', () => {
    for (const hash of ['', '#', '#/', '#/?', '#/?dang=xyz&cap=<b>', '#/?khac=1']) {
      const f = readFilter(hash);
      assert.ok(f && !isFiltering(f), hash);
    }
    for (const hash of ['#/bai/nim', '#/may-nghi-the-nao', '#/x?dang=tro-choi', '#abc']) assert.equal(readFilter(hash), null, hash);
  });
});
