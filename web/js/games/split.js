import { tr } from '../lib/i18n.js';

/** @template S, M @typedef {import('../core/game.js').Game<S, M>} Game */
/** @typedef {{ value: number, a: number }} SplitMove Tách value thành a và value − a, với a ≤ value − a. */

/**
 * Tách số: mỗi lượt xoá một số trên bảng, thay bằng hai số nguyên dương có tổng bằng nó.
 * Ai đi xong mà bảng chỉ còn số 1 và 2 thì thắng, nên đến lượt mà bảng chỉ còn 1 và 2 là đã thua.
 * Trạng thái: các số trên bảng, giảm dần.
 */

/** Bảng chỉ còn đúng một số lớn hơn 2, và đó là 3 hoặc 4: người đến lượt thắng ngay. @param {number[]} s */
export const nearEnd = (s) => {
  const big = s.filter((x) => x > 2);
  return big.length === 1 && big[0] <= 4;
};

/** @type {Game<number[], SplitMove>} */
export const split = {
  moves: (s) =>
    s.every((x) => x <= 2)
      ? []
      : [...new Set(s)]
          .filter((v) => v > 1)
          .flatMap((value) => Array.from({ length: Math.floor(value / 2) }, (_, i) => ({ value, a: i + 1 }))),
  play: (s, m) => {
    const i = s.indexOf(m.value);
    return [...s.slice(0, i), ...s.slice(i + 1), m.a, m.value - m.a].sort((x, y) => y - x);
  },
  key: (s) => s.join(','),
  moveKey: (m) => `${m.value}:${m.a}`,
  describe: (m) => tr('tách {v} thành {a} và {b}', { v: m.value, a: m.a, b: m.value - m.a }),
  // Mỗi nước đổi tính chẵn lẻ của số lượng số chẵn. Thắng khi lượng đó lẻ, hoặc khi có thể kết thúc ngay.
  oracle: (s) => s.some((x) => x > 2) && (s.filter((x) => x % 2 === 0).length % 2 === 1 || nearEnd(s)),
};
