import { tr } from '../lib/i18n.js';

/** @template S, M @typedef {import('../core/game.js').Game<S, M>} Game */
/** @typedef {{ r: number, c: number }} Cell */

/**
 * Chomp: thanh sô-cô-la, ô góc trên trái (0, 0) có độc.
 * Mỗi lượt chọn một ô còn lại, ăn ô đó cùng mọi ô ở dưới và bên phải nó.
 * Ai phải ăn ô độc thì thua: ô độc không phải là nước đi, nên khi chỉ còn ô độc thì người đến lượt thua.
 * Trạng thái: độ dài từng hàng, không tăng từ trên xuống.
 */

/** @param {number} rows @param {number} cols @returns {number[]} */
export const chompStart = (rows, cols) => Array(rows).fill(cols);

/** @type {Game<number[], Cell>} */
export const chomp = {
  moves: (rows) =>
    rows.flatMap((len, r) => Array.from({ length: len }, (_, c) => ({ r, c }))).filter((m) => m.r + m.c > 0),
  play: (rows, m) => rows.map((len, r) => (r >= m.r ? Math.min(len, m.c) : len)),
  key: (rows) => rows.join(','),
  moveKey: (m) => `${m.r},${m.c}`,
  describe: (m) => tr('ăn ô hàng {r}, cột {c}', { r: m.r + 1, c: m.c + 1 }),
};
