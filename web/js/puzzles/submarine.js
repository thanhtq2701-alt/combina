import { range } from '../games/pile.js';

/**
 * Truy tìm tàu ngầm trên bảng 2 × m. Mỗi lượt tàu sang một ô chung cạnh, rồi người tìm hỏi k ô.
 * Không ai biết tàu ở đâu, nên thứ cần theo dõi là các ô tàu còn có thể đang ở.
 *
 * Tô bảng như bàn cờ thì mỗi cột có đúng một ô mỗi màu, nên một ô được gọi bằng màu và cột.
 * Trạng thái Sea là hai tập cột, một tập cho mỗi màu, ghi bằng các bit; đó là các ô tàu có thể ở ngay trước khi hỏi.
 */

/** @typedef {[number, number]} Sea */
/** Ô ở hàng r (0 hoặc 1), cột c, đếm từ 0. @typedef {{ r: number, c: number }} Cell */

/** Màu của ô trên bàn cờ. @param {Cell} cell */
export const shade = ({ r, c }) => (r + c) % 2;

/** @param {Sea} sea @param {Cell} cell */
export const has = (sea, cell) => Boolean((sea[shade(cell)] >> cell.c) & 1);

/** @param {Cell[]} cells @returns {Sea} */
export const seaOf = (cells) => {
  /** @type {Sea} */
  const sea = [0, 0];
  for (const x of cells) sea[shade(x)] |= 1 << x.c;
  return sea;
};

/** Mọi ô của bảng, hàng trên trước. @param {number} m @returns {Cell[]} */
export const allCells = (m) => [0, 1].flatMap((r) => range(0, m - 1).map((c) => ({ r, c })));

/** @param {number} x */
const bits = (x) => {
  let n = 0;
  for (; x; x &= x - 1) n++;
  return n;
};

/** Số ô tàu còn có thể ở. @param {Sea} sea */
export const size = (sea) => bits(sea[0]) + bits(sea[1]);

/** Các cột tới được sau một bước từ các cột s: đi ngang thì sang cột bên, đi dọc thì vẫn cột cũ. @param {number} s @param {number} m */
const widen = (s, m) => (s | (s << 1) | (s >> 1)) & ((1 << m) - 1);

/** Hỏi các ô asked mà không trúng, rồi tàu đi một bước: tàu có thể ở đâu? Bước nào cũng đổi màu ô. @param {number} m @param {Sea} sea @param {Sea} asked @returns {Sea} */
export const miss = (m, sea, asked) => [widen(sea[1] & ~asked[1], m), widen(sea[0] & ~asked[0], m)];

/** Các tập con có đúng n bit của s, bit nhỏ trước. @param {number} s @param {number} n @returns {number[]} */
function subsets(s, n) {
  if (!n) return [0];
  /** @type {number[]} */
  const out = [];
  for (let left = s; bits(left) >= n; left &= left - 1) {
    const low = left & -left;
    for (const rest of subsets(left & (left - 1), n - 1)) out.push(low | rest);
  }
  return out;
}

/**
 * Bài toán với bảng 2 × m, mỗi lượt hỏi k ô. Hai màu không ảnh hưởng nhau, và lật ngược thứ tự cột của riêng một màu
 * cũng không đổi gì, nên số thế phải xét rất ít; máy tính số lượt ít nhất của mọi thế ngay khi mở bảng.
 * @param {number} m @param {number} k
 */
export function hunt(m, k) {
  const full = (1 << m) - 1;
  /** @param {number} s */
  const flip = (s) => range(0, m - 1).reduce((t, c) => t | (((s >> c) & 1) << (m - 1 - c)), 0);
  const canon = Array.from({ length: full + 1 }, (_, s) => Math.min(s, flip(s)));
  /** @param {number} a @param {number} b */
  const key = (a, b) => (canon[a] < canon[b] ? canon[a] * 1024 + canon[b] : canon[b] * 1024 + canon[a]);

  /** Mọi tập cột có thể gặp ngay trước khi hỏi. */
  const sets = [...new Set(range(0, full).map((s) => canon[widen(s, m)]))];
  /** after[s][n]: các tập cột gặp ở lượt sau, nếu hỏi n cột của s mà không trúng. @type {Map<number, number[][]>} */
  const after = new Map(sets.map((s) => [s, range(0, Math.min(k, bits(s))).map((n) => [...new Set(subsets(s, n).map((x) => canon[widen(s & ~x, m)]))])]));

  /** Số lượt ít nhất để chắc chắn bắt được tàu; không có trong bảng là không bao giờ chắc. @type {Map<number, number>} */
  const turns = new Map();
  let open = sets.flatMap((a) => sets.filter((b) => a <= b).map((b) => [a, b]));
  for (let t = 1, found = true; found; t++) {
    /** @param {number} a @param {number} b */
    const done = (a, b) => {
      if (bits(a) + bits(b) <= k) return true;
      const [left, right] = [after.get(a) ?? [], after.get(b) ?? []];
      return left.some((xs, n) => xs.some((x) => right[k - n]?.some((y) => (turns.get(key(x, y)) ?? t) < t)));
    };
    const now = open.filter(([a, b]) => done(a, b));
    now.forEach(([a, b]) => turns.set(key(a, b), t));
    open = open.filter(([a, b]) => !turns.has(key(a, b)));
    found = now.length > 0;
  }

  /** Còn cần ít nhất bao nhiêu lượt: 0 nếu đã hết chỗ trốn, Infinity nếu không bao giờ chắc. @param {Sea} sea */
  const least = (sea) => (size(sea) ? (turns.get(key(...sea)) ?? Infinity) : 0);

  /** Một lượt hỏi giữ được số lượt ít nhất; có nhiều cách thì chọn cách để lại ít chỗ trốn nhất. @param {Sea} sea @returns {Sea | undefined} */
  const best = (sea) => {
    if (size(sea) <= k) return sea;
    const goal = least(sea) - 1;
    /** @type {Sea | undefined} */
    let pick;
    let fewest = Infinity;
    for (let n = k; n >= 0; n--)
      for (const x of subsets(sea[0], n))
        for (const y of subsets(sea[1], k - n)) {
          const next = miss(m, sea, [x, y]);
          if (size(next) < fewest && least(next) === goal) [pick, fewest] = [[x, y], size(next)];
        }
    return pick;
  };

  return {
    /** Lúc đầu tàu có thể ở bất kì ô nào. @type {Sea} */
    start: [full, full],
    least,
    best,
    /** Lượt hỏi đầu tiên làm mất cách nhanh nhất (đếm từ 0), −1 nếu không có. @param {Sea[]} asks */
    firstWrong: (asks) => {
      /** @type {Sea} */
      let sea = [full, full];
      return asks.findIndex((ask) => {
        const before = least(sea);
        sea = miss(m, sea, ask);
        return least(sea) >= before;
      });
    },
  };
}
