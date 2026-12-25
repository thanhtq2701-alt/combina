/**
 * Bảng n × n ghi các số từ 1 đến 8, hai ô chạm nhau (chung cạnh hoặc chung đỉnh) phải là hai số nguyên tố cùng nhau.
 * Câu hỏi: số lặp nhiều nhất phải lặp ít nhất mấy lần? Đề thi hỏi bảng 8 × 8 và chứng minh 11; đáp số đúng là 12.
 * Bảng là danh sách n × n số, đọc theo từng hàng; 0 là ô trống.
 * @typedef {number[]} Coprime
 */

/** Số lớn nhất được ghi. */
export const TOP = 8;

/** Cỡ của bảng. @param {Coprime} g */
export const sideOf = (g) => Math.sqrt(g.length);

/** Ước chung lớn nhất. @param {number} a @param {number} b @returns {number} */
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);

/** Hai số có được đứng ở hai ô chạm nhau không; ô trống thì luôn được. @param {number} a @param {number} b */
export const friendly = (a, b) => !a || !b || gcd(a, b) === 1;

/**
 * Chia bảng thành các khối 2 × 2 (bảng cỡ lẻ thì thừa ra khối 1 × 2 và 1 × 1 ở mép). Mỗi khối có nhiều nhất một số chẵn,
 * nên đây là số số chẵn nhiều nhất của cả bảng.
 * @param {number} n
 */
export const mostEven = (n) => Math.ceil(n / 2) ** 2;

/**
 * Số lặp nhiều nhất lặp ít nhất ngần này lần: các ô còn lại chỉ có bốn số lẻ 1, 3, 5, 7.
 * tests/coprime.test.js kiểm là đạt được với các cỡ trên trang.
 * @param {number} n
 */
export const bestOf = (n) => Math.ceil((n * n - mostEven(n)) / 4);

/** Các ô chạm ô i. @param {number} n @returns {number[][]} */
export const touching = (n) =>
  Array.from({ length: n * n }, (_, i) =>
    Array.from({ length: n * n }, (_, j) => j).filter((j) => j !== i && Math.abs(Math.floor(i / n) - Math.floor(j / n)) <= 1 && Math.abs((i % n) - (j % n)) <= 1),
  );

/** Các cặp ô phạm luật, ô đứng trước ghi trước. @param {Coprime} g @param {number[][]} [near] kết quả của touching @returns {[number, number][]} */
export const clashes = (g, near = touching(sideOf(g))) => near.flatMap((list, i) => list.filter((j) => j > i && !friendly(g[i], g[j])).map((j) => /** @type {[number, number]} */ ([i, j])));

/** Số lần xuất hiện của từng số: phần tử x là số ô ghi x. @param {Coprime} g */
export const tally = (g) => Array.from({ length: TOP + 1 }, (_, x) => (x ? g.filter((y) => y === x).length : 0));

/** Một bảng 8 × 8 đúng luật mà không số nào lặp quá 12 lần. Hai hàng lặp lại xen kẽ. @type {Coprime} */
export const EIGHT = Array(4).fill([2, 5, 4, 5, 8, 7, 2, 1, 1, 7, 3, 7, 3, 5, 3, 1]).flat();

/**
 * Các loại số khi điền nốt: 1 đứng cạnh số nào cũng được; 3, 5, 7 không đứng cạnh chính nó; các số chẵn không đứng cạnh nhau.
 * Các số 2, 4, 8 thay nhau được, còn số 6 chỉ khó xếp hơn (không đứng cạnh 3), nên máy không cần dùng tới 6.
 */
const KINDS = [1, 3, 5, 7, 2];

/** Số bit 1 của các số từ 0 đến 255. */
const SIZE = Array.from({ length: 256 }, (_, m) => m.toString(2).replaceAll('0', '').length);

/** Trong 16 tập con của bốn loại: các tập chưa có loại k. */
const LACKS = [0x5555, 0x3333, 0x0f0f, 0x00ff];

/** Những thứ chỉ phụ thuộc cỡ bảng, dựng một lần rồi dùng lại. @type {Map<number, ReturnType<typeof layout>>} */
const LAYOUTS = new Map();

/** @param {number} n */
function layout(n) {
  const near = touching(n);
  /** Các cách chọn ô trên một hàng mà không có hai ô liền nhau. */
  const rows = Array.from({ length: 1 << n }, (_, m) => m).filter((m) => !(m & (m << 1)));

  /** Với mỗi cách chọn: các cách chọn ở hàng kề mà không chạm nó. */
  const after = rows.map((m) => rows.flatMap((p, i) => (p & (m | (m << 1) | (m >> 1)) ? [] : [i])));

  /** Bốn cách chia bảng thành khối 2 × 2, lệch nhau một hàng hoặc một cột: các ô của từng khối. */
  const tilings = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => {
    /** @type {number[][]} */
    const blocks = [];
    near.forEach((_, i) => (blocks[((Math.floor(i / n) + a) >> 1) * n + (((i % n) + b) >> 1)] ??= []).push(i));
    return blocks.filter(Boolean);
  });
  return { near, rows, after, tilings };
}

/** Tám hướng quét bảng: thứ tự của ô ở hàng r, cột c. @type {((r: number, c: number, n: number) => number)[]} */
const SWEEPS = [
  (r, c, n) => r * n + c,
  (r, c, n) => (n - 1 - r) * n + c,
  (r, c, n) => c * n + r,
  (r, c, n) => (n - 1 - c) * n + r,
  (r, c, n) => r * n + (n - 1 - c),
  (r, c, n) => (n - 1 - r) * n + (n - 1 - c),
  (r, c, n) => c * n + (n - 1 - r),
  (r, c, n) => (n - 1 - c) * n + (n - 1 - r),
];

/**
 * Điền nốt các ô trống cho đúng luật, không số nào lặp quá bestOf(n) lần. null là chắc chắn không có cách nào;
 * undefined là chưa rõ: bảng 6 × 6 có vài thế rất hiếm phải xét quá lâu, nên máy dừng để trang không bị treo.
 * Còn cách thì điền ô khó trước là ra ngay. Hết cách thì phải xét hết: quét từng hàng để nhiều nhánh gặp lại cùng một thế.
 * Quét từ phía nào nhanh thì khó đoán, nên thử cả tám hướng với giới hạn tăng dần.
 * @param {Coprime} g @param {() => number} [rand] @returns {Coprime | null | undefined}
 */
export function finish(g, rand = Math.random) {
  /** Các thế đã biết chắc là hết cách, dùng chung cho mọi lần thử. @type {Set<string>} */
  const dead = new Set();
  for (const plan of [{ tries: 60 }, { tries: 240 }, ...[100, 400, 1600].flatMap((tries) => SWEEPS.map((sweep) => ({ tries, sweep })))]) {
    const out = attempt(g, rand, dead, plan);
    if (out !== undefined) return out;
  }
  return undefined;
}

/**
 * @param {Coprime} g @param {() => number} rand @param {Set<string>} dead
 * @param {{ tries: number, sweep?: typeof SWEEPS[number] }} plan không có sweep thì điền ô ít lựa chọn nhất trước
 * @returns {Coprime | null | undefined}
 */
function attempt(g, rand, dead, { tries, sweep }) {
  const n = sideOf(g);
  const cap = bestOf(n);
  const known = LAYOUTS.get(n) ?? layout(n);
  LAYOUTS.set(n, known);
  const { near, rows, after, tilings } = known;
  const used = tally(g);
  if (clashes(g, near).length || used.some((m) => m > cap)) return null;

  /** Còn được viết thêm mấy ô mỗi loại; số chẵn thì bốn số chia nhau nên không bao giờ thiếu, chỉ bị chặn bởi luật. */
  const left = KINDS.map((x) => (x === 2 ? Infinity : cap - used[x]));
  /** Mỗi ô trống: các loại còn viết được, mỗi loại một bit; ô đã viết là 0. */
  const may = g.map((x, i) => (x ? 0 : KINDS.reduce((m, y, k) => (left[k] && near[i].every((j) => friendly(y, g[j])) ? m | (1 << k) : m), 0)));
  /** Nhiều nhất bao nhiêu ô loại k đứng được trên bảng mà không chạm nhau: đi từng hàng, nhớ cách chọn ở hàng vừa rồi. @param {number[]} may @param {number} k */
  const most = (may, k) => {
    let best = rows.map(() => 0);
    let top = 0;
    for (let r = 0; r < n; r++) {
      let open = 0;
      for (let c = 0; c < n; c++) if ((may[r * n + c] >> k) & 1) open |= 1 << c;
      const next = rows.map(() => -1);
      top = 0;
      for (let i = 0; i < rows.length; i++) {
        if (rows[i] & ~open) continue;
        let before = 0;
        for (const j of after[i]) if (best[j] > before) before = best[j];
        next[i] = before + SIZE[rows[i]];
        if (next[i] > top) top = next[i];
      }
      best = next;
    }
    return top;
  };
  /**
   * Ít nhất bao nhiêu ô trống phải ghi số 1: trong một khối, mỗi loại khác chỉ đứng được ở một ô.
   * Với mỗi khối, đi từng ô và nhớ các tập loại đã dùng được; có 16 tập, nên cả danh sách tập là một dãy 16 bit. @param {number[]} may
   */
  const ones = (may) => {
    let worst = 0;
    for (const blocks of tilings) {
      let sum = 0;
      for (const block of blocks) {
        let sets = 1;
        for (const i of block) {
          if (!may[i]) continue;
          sum++;
          let more = sets;
          for (let k = 0; k < 4; k++) if ((may[i] >> (k + 1)) & 1) more |= (sets & LACKS[k]) << (1 << k);
          sets = more;
        }
        let used = 0;
        for (let u = 0; u < 16; u++) if ((sets >> u) & 1 && SIZE[u] > used) used = SIZE[u];
        sum -= used;
      }
      if (sum > worst) worst = sum;
    }
    return worst;
  };

  const out = [...g];
  let steps = 0;

  /** Hai thế cùng khoá thì điền nốt được hay không là như nhau; 3, 5, 7 đổi vai cho nhau được. @param {number[]} may */
  const keyOf = (may) => {
    const maps = KINDS.map((_, k) => `${left[k]}:${may.reduce((sum, m, i) => ((m >> k) & 1 ? sum + 2 ** i : sum), 0)}`);
    return [maps[0], maps[4], ...maps.slice(1, 4).sort()].join();
  };

  /** @param {number[]} may @param {number} blanks @returns {Coprime | null | undefined} */
  const search = (may, blanks) => {
    if (!blanks) return out;
    if (++steps > tries) return undefined;
    const key = keyOf(may);
    if (dead.has(key)) return null;
    if (ones(may) > left[0]) return null;
    // Mỗi loại phủ được nhiều nhất bao nhiêu ô? Cộng lại không đủ phủ các ô trống thì hết cách.
    let room = left[0];
    for (let k = 1; k < KINDS.length; k++) room += Math.min(left[k], most(may, k));
    if (room < blanks) return null;

    let at = -1;
    let first = Infinity;
    may.forEach((m, i) => {
      if (out[i]) return;
      const options = SIZE[m];
      const rank = !options ? -1 : sweep ? sweep(Math.floor(i / n), i % n, n) : options - near[i].filter((j) => out[j]).length / 100 + rand() / 1000;
      if (rank < first) [at, first] = [i, rank];
    });
    if (!may[at]) return null;
    // Số chẵn trước, số 1 sau cùng: số 1 dễ xếp nhất nên để dành.
    const order = KINDS.map((_, k) => k).filter((k) => (may[at] >> k) & 1).sort((a, b) => rank(a) - rank(b));
    for (const k of order) {
      out[at] = KINDS[k];
      left[k]--;
      const next = may.map((m, i) => (i === at ? 0 : m));
      if (k) for (const j of near[at]) next[j] &= ~(1 << k);
      if (!left[k]) next.forEach((m, i) => (next[i] = m & ~(1 << k)));
      const got = search(next, blanks - 1);
      if (got !== null) return got;
      left[k]++;
      out[at] = 0;
    }
    dead.add(key);
    return null;
  };
  /** @param {number} k */
  const rank = (k) => (KINDS[k] === 2 ? 0 : KINDS[k] === 1 ? 2 : 1) + rand() / 2;

  const got = search(may, g.filter((x) => !x).length);
  if (got !== out) return got;

  // Các ô chẵn vừa điền: chia cho 2, 4, 8, số nào đang ít thì dùng trước.
  const times = tally(g);
  return out.map((x, i) => {
    if (g[i] || x !== 2) return x;
    const y = [2, 4, 8].sort((a, b) => times[a] - times[b])[0];
    times[y]++;
    return y;
  });
}

/**
 * Tìm số điền sai đường đầu tiên: trước nó vẫn còn cách điền nốt để đạt mức tốt nhất, có nó thì hết cách.
 * @param {number} n @param {[number, number][]} entries các ô đã điền theo thứ tự: [ô, số]
 * @returns {{ wrong: number, sure: boolean, good: number }} wrong: vị trí trong entries, -1 là không thấy; sure: máy có chắc không;
 *   good: chắc chắn còn cách sau ngần này số đầu tiên
 */
export function review(n, entries) {
  const g = Array(n * n).fill(0);
  let way = finish(g);
  let good = 0;
  for (const [k, [at, x]] of entries.entries()) {
    g[at] = x;
    if (way?.[at] !== x) way = finish(g);
    if (way) good = k + 1;
    if (way === null) return { wrong: good === k ? k : -1, sure: good === k, good };
  }
  return { wrong: -1, sure: good === entries.length, good };
}
