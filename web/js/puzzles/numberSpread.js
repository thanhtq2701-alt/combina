/**
 * Lan màu trên bảng số: các số khác nhau ghi trong bảng n × n. Từ các ô tô trước, ở mỗi bước ta tô đỏ mọi ô mà
 * trong hàng của nó có ô đỏ nhỏ hơn, hoặc trong cột của nó có ô đỏ lớn hơn.
 * Bảng là danh sách n × n số, đọc theo từng hàng; ô là vị trí trong danh sách đó.
 * @typedef {number[]} NumberGrid
 */

/** Cỡ của bảng. @param {NumberGrid} g */
export const sizeOf = (g) => Math.sqrt(g.length);

/** Ô a đỏ thì ô b có đỏ theo ngay ở bước sau không? @param {NumberGrid} g @param {number} a @param {number} b */
export function reddens(g, a, b) {
  const n = sizeOf(g);
  const sameRow = Math.floor(a / n) === Math.floor(b / n);
  return (sameRow && g[a] < g[b]) || (a % n === b % n && g[a] > g[b]);
}

/** Bước mà mỗi ô thành đỏ: 0 là ô tô trước, Infinity là không bao giờ đỏ. @param {NumberGrid} g @param {number[]} seeds @returns {number[]} */
export function redSteps(g, seeds) {
  const steps = g.map((_, i) => (seeds.includes(i) ? 0 : Infinity));
  let front = seeds;
  for (let step = 1; front.length; step++) {
    const next = steps.flatMap((when, b) => (when === Infinity && front.some((a) => reddens(g, a, b)) ? [b] : []));
    for (const b of next) steps[b] = step;
    front = next;
  }
  return steps;
}

/** Các ô mà chỉ cần tô trước một mình nó là cả bảng đỏ. @param {NumberGrid} g */
export const goodStarts = (g) => g.flatMap((_, i) => (redSteps(g, [i]).includes(Infinity) ? [] : [i]));

/** Ô có số lớn nhất của từng cột. @param {NumberGrid} g */
export function columnTops(g) {
  const n = sizeOf(g);
  return Array.from({ length: n }, (_, c) => Array.from({ length: n }, (__, r) => r * n + c).reduce((a, b) => (g[b] > g[a] ? b : a)));
}

/** Ô mà lời giải chọn: số nhỏ nhất trong các số lớn nhất của từng cột. @param {NumberGrid} g */
export const provenStart = (g) => columnTops(g).reduce((a, b) => (g[b] < g[a] ? b : a));

/** Ô không ô nào làm đỏ được: nhỏ nhất hàng và lớn nhất cột. Có ô đó thì nó là ô duy nhất một mình lan được khắp bảng. @param {NumberGrid} g @param {number} b */
export const untouchable = (g, b) => !g.some((_, a) => reddens(g, a, b));

/** Ghi ngẫu nhiên các số từ 1 đến n² vào bảng. @param {number} n @param {() => number} [rand] @returns {NumberGrid} */
export function shuffled(n, rand = Math.random) {
  const g = Array.from({ length: n * n }, (_, i) => i + 1);
  for (let i = g.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [g[i], g[j]] = [g[j], g[i]];
  }
  return g;
}

/**
 * Bảng khó: chỉ có đúng một ô một mình lan được khắp bảng, và chọn ô khác thì thường kẹt nhiều ô.
 * Cách dựng: đặt một số v nhỏ nhất hàng, lớn nhất cột của nó, rồi trong nhiều bảng như vậy lấy bảng kẹt nhiều nhất.
 * @param {number} n @param {() => number} [rand] @returns {NumberGrid}
 */
export function hardGrid(n, rand = Math.random) {
  let best = shuffled(n, rand);
  let most = -1;
  for (let round = 0; round < 40; round++) {
    const v = n + Math.floor(rand() * (n * n - 2 * n + 2));
    const at = Math.floor(rand() * n * n);
    const rest = shuffled(n, rand).filter((x) => x !== v);
    /** Lấy ra số đầu tiên hợp điều kiện. @param {(x: number) => boolean} ok */
    const take = (ok) => rest.splice(rest.findIndex(ok), 1)[0];
    const cells = Array.from({ length: n * n }, (_, i) => i);
    const g = Array(n * n).fill(0);
    g[at] = v;
    for (const i of cells) if (i !== at && i % n === at % n) g[i] = take((x) => x < v);
    for (const i of cells) if (i !== at && Math.floor(i / n) === Math.floor(at / n)) g[i] = take((x) => x > v);
    for (const i of cells) if (!g[i]) g[i] = take(() => true);
    const stuck = cells.reduce((sum, i) => sum + redSteps(g, [i]).filter((x) => x === Infinity).length, 0);
    if (stuck > most) [best, most] = [g, stuck];
  }
  return best;
}
