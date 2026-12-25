/**
 * Bảng n × n, mỗi số từ 1 đến n viết đúng n lần. Muốn hàng nào, cột nào cũng có càng ít số khác nhau càng tốt.
 * Đề thi hỏi bảng 10 × 10 với các chữ số từ 0 đến 9; ở đây chữ số 0 được ghi là số 10.
 * Bảng là danh sách n × n số, đọc theo từng hàng; 0 là ô trống.
 * @typedef {number[]} Digits
 */

/** Cỡ của bảng. @param {Digits} g */
export const sideOf = (g) => Math.sqrt(g.length);

/**
 * Một số nằm trên r hàng và c cột thì có nhiều nhất r · c ô, nên muốn đủ n ô phải có r · c ≥ n. Đây là r + c nhỏ nhất.
 * @param {number} n
 */
export const reach = (n) => Math.min(...Array.from({ length: n }, (_, i) => i + 1 + Math.ceil(n / (i + 1))));

/**
 * Bảng nào cũng có một hàng hoặc một cột có ít nhất ngần này số khác nhau: cộng r + c của cả n số được ít nhất n · reach(n),
 * và đó cũng là tổng của số các số khác nhau ở 2n hàng và cột. tests/digits.test.js kiểm là đạt được với các cỡ trên trang.
 * @param {number} n
 */
export const bestOf = (n) => Math.ceil(reach(n) / 2);

/** Số các số khác nhau ở từng hàng, rồi ở từng cột. @param {Digits} g */
export function variety(g) {
  const n = sideOf(g);
  const each = Array.from({ length: n }, (_, i) => i);
  /** @param {number[]} line */
  const count = (line) => new Set(line.filter(Boolean)).size;
  return [...each.map((r) => count(g.slice(r * n, r * n + n))), ...each.map((c) => count(each.map((r) => g[r * n + c])))];
}

/** Số x đã có mấy ô, nằm trên mấy hàng, mấy cột. @param {Digits} g @param {number} x */
export function spread(g, x) {
  const n = sideOf(g);
  const at = g.flatMap((y, i) => (y === x ? [i] : []));
  return { cells: at.length, rows: new Set(at.map((i) => Math.floor(i / n))).size, cols: new Set(at.map((i) => i % n)).size };
}

/** Một bảng 10 × 10 có không quá bốn số khác nhau ở mỗi hàng, mỗi cột. @type {Digits} */
export const TEN = [
  '5555500077',
  '5555500077',
  '6688000077',
  '6688222277',
  '6688222277',
  '6688229999',
  '6688339999',
  '4443339911',
  '4443331111',
  '4444331111',
].flatMap((row) => [...row].map((d) => Number(d) || 10));

/**
 * Khung của một số: tập hàng và tập cột (mỗi tập là một dãy bit) chứa mọi ô của số đó; over là phần r + c vượt mức nhỏ nhất.
 * @typedef {{ rows: number, cols: number, over: number, rank: number }} Frame
 */

/** @param {number} m */
function bits(m) {
  let k = 0;
  for (; m; m &= m - 1) k++;
  return k;
}
/** @param {number} m @param {number} i */
const has = (m, i) => (m >> i) & 1;

/** Quá số lần thử cho phép. */
const GAVE_UP = Symbol('quá số lần thử'); // không dịch

/**
 * Điền nốt các ô trống: mỗi số đủ n ô, mỗi hàng và mỗi cột có không quá bestOf(n) số khác nhau; null là không có cách nào.
 * Thứ tự thử có phần ngẫu nhiên. Gặp thứ tự xấu thì bỏ, thử lại từ đầu; lần cuối tìm tới cùng, nên null luôn là chắc chắn.
 * @param {Digits} g @param {() => number} [rand] @returns {Digits | null}
 */
export function finish(g, rand = Math.random) {
  for (const tries of [60, 240, 960]) {
    const out = attempt(g, rand, tries);
    if (out !== GAVE_UP) return /** @type {Digits | null} */ (out);
  }
  return /** @type {Digits | null} */ (attempt(g, rand, Infinity));
}

/**
 * Chọn khung cho từng số, sao cho hàng nào, cột nào cũng không nằm trong quá nhiều khung. Chọn xong thì việc chia số vào ô là
 * một bài ghép cặp, làm được ngay.
 * @param {Digits} g @param {() => number} rand @param {number} tries @returns {Digits | null | typeof GAVE_UP}
 */
function attempt(g, rand, tries) {
  const n = sideOf(g);
  const best = bestOf(n);
  const least = reach(n);
  const numbers = Array.from({ length: n }, (_, x) => x); // số x + 1
  const empty = g.flatMap((x, i) => (x ? [] : [i]));
  const left = numbers.map((x) => n - g.filter((y) => y === x + 1).length);
  if (left.some((m) => m < 0)) return null;

  /** Các số đã viết ở mỗi hàng, mỗi cột, và mức tối đa ở đó: hàng đã kín thì không thêm được số mới. */
  const inRow = numbers.map((r) => g.slice(r * n, r * n + n).reduce((m, x) => (x ? m | (1 << (x - 1)) : m), 0));
  const inCol = numbers.map((c) => numbers.reduce((m, r) => (g[r * n + c] ? m | (1 << (g[r * n + c] - 1)) : m), 0));
  if ([...inRow, ...inCol].some((m) => bits(m) > best)) return null;
  const rowCap = numbers.map((r) => Math.min(best, bits(inRow[r]) + empty.filter((i) => Math.floor(i / n) === r).length));
  const colCap = numbers.map((c) => Math.min(best, bits(inCol[c]) + empty.filter((i) => i % n === c).length));
  const spare = [...rowCap, ...colCap].reduce((a, b) => a + b) - n * least;
  if (spare < 0) return null;

  /** Mọi khung dùng được của số x: chứa các ô đã viết x, và đủ n ô trống hoặc đã viết x. @param {number} x @returns {Frame[]} */
  const framesOf = (x) => {
    const free = numbers.map((r) => numbers.reduce((m, c) => (!g[r * n + c] || g[r * n + c] === x + 1 ? m | (1 << c) : m), 0));
    const rows0 = numbers.reduce((m, r) => (has(inRow[r], x) ? m | (1 << r) : m), 0);
    const cols0 = numbers.reduce((m, c) => (has(inCol[c], x) ? m | (1 << c) : m), 0);
    /** @type {Frame[]} */
    const list = [];
    for (let rows = 1; rows < 1 << n; rows++) {
      if ((rows & rows0) !== rows0) continue;
      for (let cols = 1; cols < 1 << n; cols++) {
        const over = bits(rows) + bits(cols) - least;
        if ((cols & cols0) !== cols0 || over > spare || bits(rows) * bits(cols) < n) continue;
        const inside = numbers.filter((r) => has(rows, r)).map((r) => free[r] & cols);
        // Hàng hay cột nào không có ô nào dùng được thì bỏ khỏi khung, tức là một khung khác nhỏ hơn.
        if (inside.includes(0) || inside.reduce((a, b) => a | b) !== cols) continue;
        if (inside.reduce((sum, m) => sum + bits(m), 0) >= n) list.push({ rows, cols, over, rank: over + rand() });
      }
    }
    return list.sort((a, b) => a.rank - b.rank);
  };

  /** Chia số vào các ô trống, ô thứ e chỉ nhận các số trong may[e]; null là không chia được. @param {number[]} may */
  const deal = (may) => {
    /** @type {number[][]} */
    const held = numbers.map(() => []);
    /** Tìm chỗ cho ô e, có thể đổi số của các ô trước. Trả về các số đã thử, hoặc -1 khi xong. @param {number} e @param {number} seen */
    const place = (e, seen) => {
      for (const x of numbers) {
        if (!has(may[e] & ~seen, x)) continue;
        seen |= 1 << x;
        if (held[x].length < left[x]) {
          held[x].push(e);
          return -1;
        }
        for (let j = 0; j < held[x].length; j++) {
          seen = place(held[x][j], seen);
          if (seen === -1) {
            held[x][j] = e;
            return -1;
          }
        }
      }
      return seen;
    };
    for (let e = 0; e < empty.length; e++) if (place(e, 0) !== -1) return null;
    const out = [...g];
    held.forEach((list, x) => list.forEach((e) => (out[empty[e]] = x + 1)));
    return out;
  };

  let steps = 0;

  /**
   * @param {(Frame[] | null)[]} lists các khung còn lại của từng số; null là số đã chọn xong khung
   * @param {Frame[]} chosen @param {number} slack phần r + c còn được phép dư
   * @returns {Digits | null | typeof GAVE_UP}
   */
  const search = (lists, chosen, slack) => {
    if (++steps > tries) return GAVE_UP;

    // Mỗi hàng, mỗi cột còn nhận thêm mấy số, và còn những ô nào chưa nằm trong khung nào.
    const open = lists.reduce((m, list, x) => (list ? m | (1 << x) : m), 0);
    const done = numbers.filter((x) => !has(open, x)).map((x) => chosen[x]);
    const rowRoom = numbers.map((r) => rowCap[r] - done.filter((f) => has(f.rows, r)).length);
    const colRoom = numbers.map((c) => colCap[c] - done.filter((f) => has(f.cols, c)).length);
    const rowBare = numbers.map(() => 0);
    const colBare = numbers.map(() => 0);
    for (const i of empty) {
      const [r, c] = [Math.floor(i / n), i % n];
      if (done.some((f) => has(f.rows, r) && has(f.cols, c))) continue;
      rowBare[r] |= 1 << c;
      colBare[c] |= 1 << r;
    }
    // Hàng phải để dành chỗ cho các số đã viết ở đó mà chưa chọn khung; hết chỗ dư thì số khác không vào được.
    for (const k of numbers) if (rowRoom[k] < bits(inRow[k] & open) || colRoom[k] < bits(inCol[k] & open)) return null;
    for (const k of numbers) if ((!rowRoom[k] && rowBare[k]) || (!colRoom[k] && colBare[k])) return null;

    /** @param {Frame} f @param {number} x */
    const fits = (f, x) =>
      f.over <= slack &&
      numbers.every((k) => {
        if (has(f.rows, k)) {
          if (!has(inRow[k], x) && rowRoom[k] === bits(inRow[k] & open)) return false;
          if (rowRoom[k] === 1 && rowBare[k] & ~f.cols) return false; // số cuối cùng của hàng phải phủ hết phần còn lại
        }
        if (has(f.cols, k)) {
          if (!has(inCol[k], x) && colRoom[k] === bits(inCol[k] & open)) return false;
          if (colRoom[k] === 1 && colBare[k] & ~f.rows) return false;
        }
        return true;
      });
    let next = lists.map((list, x) => list && list.filter((f) => fits(f, x)));
    if (next.some((list) => list && !list.length)) return null;
    if (next.reduce((sum, list) => sum + (list ? list[0].over : 0), 0) > slack) return null;

    // Mỗi số vào được những ô nào, nếu các khung không vướng nhau. Chia như vậy còn không được thì hết cách.
    const reachOf = next.map((list, x) => numbers.map((r) => (list ?? [chosen[x]]).reduce((m, f) => (has(f.rows, r) ? m | f.cols : m), 0)));
    const out = deal(empty.map((i) => numbers.reduce((m, x) => (left[x] && has(reachOf[x][Math.floor(i / n)], i % n) ? m | (1 << x) : m), 0)));
    if (!out) return null;
    if (!open || variety(out).every((m) => m <= best)) return out;

    // Các số chưa viết ô nào đổi tên cho nhau được, nên chỉ cần thử một số trong đó.
    const fresh = next.map((list, x) => Boolean(list) && left[x] === n);
    const tried = numbers.filter((x) => next[x] && (!fresh[x] || x === fresh.indexOf(true)));
    /** @param {number} x @param {Frame} f */
    const take = (x, f) => {
      const [rest, picks] = [[...next], [...chosen]];
      rest[x] = null;
      picks[x] = f;
      return search(rest, picks, slack - f.over);
    };

    // Rẽ theo số có ít khung nhất, hoặc theo ô trống có ít khung phủ nhất.
    const lone = tried.reduce((a, b) => ((next[b] ?? []).length < (next[a] ?? []).length ? b : a));
    let fewest = (next[lone] ?? []).length;
    let at = -1;
    if (fewest > 1) {
      const covers = Array(n * n).fill(0);
      for (const x of tried)
        for (const f of next[x] ?? [])
          for (const r of numbers) if (has(f.rows, r)) for (const c of numbers) if (has(f.cols, c)) covers[r * n + c]++;
      for (const i of empty)
        if (has(rowBare[Math.floor(i / n)], i % n) && covers[i] < fewest) {
          fewest = covers[i];
          at = i;
        }
    }
    if (at < 0) {
      for (const f of next[lone] ?? []) {
        const got = take(lone, f);
        if (got) return got;
      }
      return null;
    }
    /** @param {Frame} f */
    const onCell = (f) => has(f.rows, Math.floor(at / n)) && has(f.cols, at % n);
    for (const x of tried) {
      for (const f of (next[x] ?? []).filter(onCell)) {
        const got = take(x, f);
        if (got) return got;
      }
      // Đã thử hết cách để x phủ ô này. Từ đây x, và mọi số đổi tên được cho x, không phủ nó nữa.
      next = next.map((list, y) => list && (y === x || (fresh[x] && fresh[y]) ? list.filter((f) => !onCell(f)) : list));
      if (next.some((list) => list && !list.length)) return null;
    }
    return null;
  };

  const lists = numbers.map(framesOf);
  return lists.some((list) => !list.length) ? null : search(lists, [], spare);
}

/**
 * Số điền sai đường đầu tiên: trước nó vẫn còn cách điền nốt để đạt mức tốt nhất, có nó thì hết cách.
 * @param {number} n @param {[number, number][]} entries các ô đã điền theo thứ tự: [ô, số]
 * @returns {number} vị trí trong entries, -1 là chưa sai
 */
export function firstWrong(n, entries) {
  const g = Array(n * n).fill(0);
  let way = finish(g);
  return entries.findIndex(([at, x]) => {
    g[at] = x;
    if (way?.[at] !== x) way = finish(g);
    return !way;
  });
}
