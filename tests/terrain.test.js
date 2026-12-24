import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import bacNinh, { PIECE, START } from '../web/js/problems/hsg9-bac-ninh-2026-c5-2.js';
import { PUZZLES, borders, cliffs, crossing, finish, firstWrong, hills, opening, tally, topOf } from '../web/js/puzzles/terrain.js';

/** @typedef {import('../web/js/puzzles/terrain.js').Terrain} Terrain */
/** @typedef {import('../web/js/puzzles/terrain.js').Level} Level */

const LEVELS = /** @type {Level[]} */ (['easy', 'medium', 'hard', 'none']);
/** @param {number} seed */
const lcg = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
/** @param {Terrain} g */
const most = (g) => Math.max(...tally(g, Math.max(...g)));

/** Số mà crossing chỉ ra có thật ở mọi hàng, hoặc ở mọi cột. Trả về số đó. @param {Terrain} g @param {number} n */
function checkCrossing(g, n) {
  const { x, rows } = crossing(g);
  for (let a = 0; a < n; a++) {
    let has = false;
    for (let b = 0; b < n; b++) has ||= g[rows ? a * n + b : b * n + a] === x;
    if (!has) assert.fail(g.join());
  }
  return x;
}

/**
 * Mọi bảng đúng luật có ô đầu bằng 0 (cộng thêm một số vào mọi ô không đổi gì).
 * Đi từng ô theo hàng, không dùng gì của bộ giải. @param {number} n @param {(g: Terrain) => void} visit
 */
function everyGrid(n, visit) {
  const g = Array(n * n).fill(0);
  /** @param {number} i */
  const go = (i) => {
    if (i === n * n) return visit(g);
    const left = i % n ? g[i - 1] : g[i - n];
    const up = i >= n ? g[i - n] : left;
    for (let x = Math.max(left, up) - 1; x <= Math.min(left, up) + 1; x++) {
      g[i] = x;
      go(i + 1);
    }
  };
  go(1);
}

/** Các hàng có thể có: số từ 1 đến top, hai số cạnh nhau hơn kém không quá 1. @param {number} n */
function rowsOf(n) {
  let rows = Array.from({ length: topOf(n) }, (_, x) => [x + 1]);
  for (let k = 1; k < n; k++) rows = rows.flatMap((r) => [-1, 0, 1].map((d) => [...r, r[k - 1] + d]).filter((q) => q[k] >= 1 && q[k] <= topOf(n)));
  return rows;
}

/**
 * Đếm lại hai con số của một câu đố, ghép từng hàng: số cách đúng luật, và số cách không số nào lặp quá n lần.
 * @param {number} n @param {Terrain} start
 */
function recount(n, start) {
  const top = topOf(n);
  const rows = rowsOf(n);
  const counts = rows.map((r) => tally(r, top));
  const next = rows.map((r) => rows.flatMap((q, j) => (q.every((x, c) => Math.abs(x - r[c]) <= 1) ? [j] : [])));
  const fits = Array.from({ length: n }, (_, i) => rows.map((r) => r.every((x, c) => !start[i * n + c] || start[i * n + c] === x)));

  let ways = rows.map((_, j) => Number(fits[0][j]));
  for (let i = 1; i < n; i++) {
    const w = rows.map(() => 0);
    ways.forEach((x, j) => x && next[j].forEach((t) => (w[t] += fits[i][t] ? x : 0)));
    ways = w;
  }

  let best = 0;
  const used = Array(top + 1).fill(0);
  /** @param {number} i @param {number} j */
  const go = (i, j) => {
    if (!fits[i][j] || counts[j].some((k, x) => used[x] + k > n)) return;
    counts[j].forEach((k, x) => (used[x] += k));
    const left = n - 1 - i;
    let room = 0;
    for (let x = Math.max(1, Math.min(...rows[j]) - left); x <= Math.min(top, Math.max(...rows[j]) + left); x++) room += n - used[x];
    if (!left) best++;
    else if (room >= left * n) for (const t of next[j]) go(i + 1, t);
    counts[j].forEach((k, x) => (used[x] -= k));
  };
  rows.forEach((_, j) => go(0, j));
  return { legal: ways.reduce((a, b) => a + b, 0), best };
}

describe('Bảng số đi từng bậc', () => {
  it('phạm luật là hai ô chung cạnh hơn kém nhau quá 1; ô trống và ô chéo thì không tính', () => {
    assert.deepEqual(cliffs([1, 3, 2, 4]), [[0, 1], [2, 3]]);
    assert.deepEqual(cliffs([1, 2, 3, 0]), [[0, 2]]);
    assert.deepEqual(cliffs([1, 2, 2, 3]), []);
    assert.deepEqual(cliffs(PIECE.g, PIECE.cols), [], 'hình trên thẻ bài đúng luật');
  });

  it('mọi bảng 2×2, 3×3, 4×4: b có ở mọi hàng hoặc mọi cột, nên luôn có số lặp ít nhất n lần, và n là đạt được', () => {
    for (const [n, total] of [[2, 19], [3, 1665], [4, 690437]]) {
      let seen = 0;
      let least = Infinity;
      const times = new Uint8Array(4 * n);
      everyGrid(n, (g) => {
        seen++;
        checkCrossing(g, n);
        times.fill(0);
        let max = 0;
        for (const y of g) max = Math.max(max, ++times[y + 2 * n]); // số nào cũng cách ô đầu (là 0) không quá 2n − 2
        least = Math.min(least, max);
      });
      assert.deepEqual([seen, least], [total, n]);
    }
  });

  it('bảng 5×5: vét cạn cũng không có cách nào để mọi số lặp nhiều nhất 4 lần', () => {
    assert.equal(finish(opening(5, 'none'), 4), null);
  });

  it('bảng 20×20: nhiều nhất 39 số, 39 · 10 < 400; mỗi hàng một số thì số nào cũng lặp đúng 20 lần', () => {
    const far = Array.from({ length: 400 }, (_, i) => Math.floor(i / 20) + (i % 20));
    assert.equal(Math.max(...far), 38);
    assert.deepEqual([39 * 10 < 400, Math.ceil(400 / 39)], [true, 11]);
    const stripes = Array.from({ length: 400 }, (_, i) => Math.floor(i / 20) + 1);
    assert.deepEqual(cliffs(stripes), []);
    assert.deepEqual(tally(stripes, 20).slice(1), Array(20).fill(20));
  });

  it('bản đồ ngẫu nhiên luôn đúng luật, số nhỏ nhất là 1, và số tô vàng lặp ít nhất n lần', () => {
    const rand = lcg(5);
    for (const n of [4, 7, 20, 20, 20])
      for (let i = 0; i < 100; i++) {
        const g = hills(n, rand);
        assert.deepEqual([g.length, Math.min(...g), cliffs(g).length], [n * n, 1, 0]);
        const x = checkCrossing(g, n);
        assert.ok(g.filter((y) => y === x).length >= n);
      }
  });
});

describe('Câu đố điền số', () => {
  for (const n of [3, 4, 5])
    it(`bảng ${n}×${n}: số cách điền ghi trên trang đúng với kết quả đếm lại`, () => {
      for (const level of LEVELS) {
        const { legal, best } = PUZZLES[n][level];
        assert.deepEqual(recount(n, opening(n, level)), { legal, best }, level);
      }
    });

  it('câu nào cũng đạt được mức tốt nhất, kể cả câu lúc mở trang; máy điền giữ nguyên số cho sẵn', () => {
    const rand = lcg(3);
    assert.ok(finish(opening(START.size, START.level)));
    for (const n of [3, 4, 5])
      for (const level of LEVELS) {
        const start = opening(n, level);
        const g = finish(start, n, rand);
        assert.ok(g);
        assert.deepEqual([cliffs(g).length, most(g), g.includes(0)], [0, n, false]);
        assert.ok(start.every((x, i) => !x || g[i] === x));
        assert.ok(g.every((x) => x >= 1 && x <= topOf(n)));
      }
  });

  it('số sai đường đầu tiên khớp với danh sách mọi cách tốt nhất', () => {
    const start = opening(4, 'medium');
    // Liệt kê độc lập: mọi bảng 4×4 hợp với bốn góc mà không số nào lặp quá 4 lần.
    /** @type {Terrain[]} */
    const ways = [];
    everyGrid(4, (g) => {
      if (start.every((x, i) => !x || g[i] + 1 === x) && g.every((x) => x >= 0 && x < 7) && most(g.map((x) => x + 1)) === 4) ways.push(g.map((x) => x + 1));
    });
    assert.equal(ways.length, PUZZLES[4].medium.best);
    const rand = lcg(17);
    const seen = new Set();
    for (let round = 0; round < 300; round++) {
      const near = ways[Math.floor(rand() * ways.length)];
      const cells = start.flatMap((x, i) => (x ? [] : [i])).sort(() => rand() - 0.5);
      const entries = cells.slice(0, 1 + Math.floor(rand() * cells.length)).map((i) => /** @type {[number, number]} */ ([i, rand() < 0.8 ? near[i] : 1 + Math.floor(rand() * 7)]));
      const expected = entries.findIndex((_, k) => !ways.some((w) => entries.slice(0, k + 1).every(([i, x]) => w[i] === x)));
      assert.equal(firstWrong(start, entries), expected);
      seen.add(expected < 0);
    }
    assert.equal(seen.size, 2, 'thử cả lượt đúng lẫn lượt sai');
  });

  it('con số của câu Khó 5×5 trong lời giải là số máy đếm', () => {
    const { legal, best } = PUZZLES[5].hard;
    assert.equal(best, 1);
    assert.ok(bacNinh.solution.includes(legal.toLocaleString('vi')));
    assert.ok(bacNinh.en.solution.includes(legal.toLocaleString('en')));
    assert.equal(borders(20).length, 760);
  });
});
