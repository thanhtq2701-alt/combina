import type { Game } from './game';

/** Tìm kiếm có ghi nhớ: một thế là thắng (cho người đến lượt) nếu có ít nhất một nước đưa đối thủ vào thế thua. */
export class Solver<S, M> {
  private memo = new Map<string, boolean>();

  constructor(
    readonly game: Game<S, M>,
    private readonly useOracle = true,
  ) {}

  /** true nếu người đến lượt ở thế s có cách chắc thắng. */
  wins(s: S): boolean {
    if (this.useOracle && this.game.oracle) return this.game.oracle(s);
    const k = this.game.key(s);
    const cached = this.memo.get(k);
    if (cached !== undefined) return cached;
    const ms = this.game.moves(s);
    let r: boolean;
    if (ms.length === 0) r = this.game.terminalWin ? this.game.terminalWin(s) : false;
    else r = ms.some((m) => !this.wins(this.game.play(s, m)));
    this.memo.set(k, r);
    return r;
  }

  /** Các nước đúng: đưa đối thủ vào thế thua. Rỗng nếu s là thế thua. */
  winningMoves(s: S): M[] {
    return this.game.moves(s).filter((m) => !this.wins(this.game.play(s, m)));
  }

  /** Nước máy chọn. Mức khó: luôn đi đúng nếu có. Mức dễ: nửa số lần đi ngẫu nhiên. */
  pick(s: S, level: 'kho' | 'de', rand: () => number = Math.random): M | undefined {
    const all = this.game.moves(s);
    if (all.length === 0) return undefined;
    const good = this.winningMoves(s);
    const pool = level === 'kho' || rand() >= 0.5 ? (good.length ? good : all) : all;
    return pool[Math.floor(rand() * pool.length)];
  }
}
