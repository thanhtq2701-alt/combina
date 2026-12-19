/** @template S, M @typedef {import('./game.js').Game<S, M>} Game */

/**
 * Tìm kiếm có ghi nhớ: một thế là thắng (cho người đến lượt) nếu có ít nhất một nước
 * đưa đối thủ vào thế thua.
 * @template S, M
 */
export class Solver {
  /** @type {Map<string, boolean>} */
  #memo = new Map();

  /**
   * @param {Game<S, M>} game
   * @param {boolean} [useOracle] false để buộc tìm kiếm (dùng trong test vét cạn)
   */
  constructor(game, useOracle = true) {
    this.game = game;
    this.useOracle = useOracle;
  }

  /** true nếu người đến lượt ở thế s có cách chắc thắng. @param {S} s @returns {boolean} */
  wins(s) {
    const g = this.game;
    if (this.useOracle && g.oracle) return g.oracle(s);
    const k = g.key(s);
    const cached = this.#memo.get(k);
    if (cached !== undefined) return cached;
    const ms = g.moves(s);
    const r = ms.length === 0 ? (g.terminalWin ? g.terminalWin(s) : false) : ms.some((m) => !this.wins(g.play(s, m)));
    this.#memo.set(k, r);
    return r;
  }

  /** Các nước đúng: đưa đối thủ vào thế thua. Rỗng nếu s là thế thua. @param {S} s @returns {M[]} */
  winningMoves(s) {
    return this.game.moves(s).filter((m) => !this.wins(this.game.play(s, m)));
  }

  /**
   * Nước máy chọn. Mức khó: luôn đi đúng nếu có. Mức dễ: nửa số lần đi ngẫu nhiên.
   * @param {S} s @param {'kho' | 'de'} level @param {() => number} [rand]
   * @returns {M | undefined}
   */
  pick(s, level, rand = Math.random) {
    const all = this.game.moves(s);
    if (all.length === 0) return undefined;
    const good = this.winningMoves(s);
    const pool = level === 'kho' || rand() >= 0.5 ? (good.length ? good : all) : all;
    return pool[Math.floor(rand() * pool.length)];
  }
}
