import { tr } from '../lib/i18n.js';

/** @template S, M @typedef {import('../core/game.js').Game<S, M>} Game */
/** @typedef {{ pile: number, take: number }} NimMove */

/**
 * Nim: nhiều đống, mỗi lượt chọn một đống và bốc bao nhiêu tuỳ ý (ít nhất 1). Ai bốc viên cuối thì thắng.
 * @type {Game<number[], NimMove>}
 */
export const nim = {
  moves: (ps) => ps.flatMap((n, pile) => Array.from({ length: n }, (_, i) => ({ pile, take: i + 1 }))),
  play: (ps, m) => ps.map((n, i) => (i === m.pile ? n - m.take : n)),
  key: (ps) => [...ps].sort((a, b) => a - b).join(','),
  moveKey: (m) => `${m.pile}:${m.take}`,
  describe: (m, ps) => tr('bốc {take} viên ở đống {pile} (còn {left})', { take: m.take, pile: m.pile + 1, left: ps[m.pile] - m.take }),
  oracle: (ps) => ps.reduce((x, n) => x ^ n, 0) !== 0,
};
