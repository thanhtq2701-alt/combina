import { range } from '../games/pile.js';

/**
 * Bảy lục giác đều: sáu ô xếp quanh một ô giữa. Bấm một ô thì ô đó và mọi ô chung cạnh với nó đổi màu.
 * Ô 0 ở trên cùng, rồi theo chiều kim đồng hồ tới ô 5; ô 6 ở giữa.
 * Một hình viết bằng một số nguyên: bit i bằng 1 nghĩa là ô i đang đen.
 */

export const CENTRE = 6;
export const ALL = 0b1111111;

/** Hình có các ô đen này. @param {...number} cells */
export const picture = (...cells) => cells.reduce((set, i) => set | (1 << i), 0);

/** Hai hình in trong đề. */
export const FIGURE_1 = picture(0, 2, 4);
export const FIGURE_2 = picture(3, 5);

/** Ba cặp ô đối diện nhau qua ô giữa. */
export const PAIRS = [[0, 3], [1, 4], [2, 5]];

/** Ô i có đen không. @param {number} x @param {number} i */
export const isBlack = (x, i) => ((x >> i) & 1) === 1;

/** Các ô đổi màu khi bấm ô i. @param {number} i */
export const reach = (i) => (i === CENTRE ? ALL : picture(i, (i + 1) % 6, (i + 5) % 6, CENTRE));

/** Hình sau khi bấm lần lượt các ô. @param {number} x @param {readonly number[]} cells */
export const press = (x, cells) => cells.reduce((y, i) => y ^ reach(i), x);

/** Số ô đen trong từng cặp đối diện. @param {number} x */
export const pairCounts = (x) => PAIRS.map((pair) => pair.filter((i) => isBlack(x, i)).length);

/**
 * Với mỗi phần cần đổi màu, một cách bấm ít lần nhất. Bấm một ô hai lần thì như chưa bấm và thứ tự không quan trọng,
 * nên chỉ cần thử mọi cách chọn ô: 2⁷ = 128 cách.
 * @type {Map<number, number[]>}
 */
const SHORTEST = new Map();
for (const set of range(0, ALL)) {
  const cells = range(0, CENTRE).filter((i) => isBlack(set, i));
  const change = press(0, cells);
  const best = SHORTEST.get(change);
  if (!best || cells.length < best.length) SHORTEST.set(change, cells);
}

/** Cách bấm ít lần nhất để đưa hình from về hình to, hoặc undefined nếu không bao giờ được. @param {number} from @param {number} to */
export const shortest = (from, to) => SHORTEST.get(from ^ to);

/**
 * Lần bấm đầu tiên làm mất cách nhanh nhất (đếm từ 0); −1 nếu không có, kể cả khi vốn không tới được đích.
 * @param {number} from @param {number} to @param {readonly number[]} cells
 */
export function firstWaste(from, to, cells) {
  const least = shortest(from, to)?.length;
  if (least === undefined) return -1;
  return cells.findIndex((_, k) => k + 1 + (shortest(press(from, cells.slice(0, k + 1)), to)?.length ?? 0) > least);
}
