import { other } from './game.js';
import { analyze } from './review.js';

/** @template S, M @typedef {import('./game.js').Game<S, M>} Game */
/** @typedef {import('./game.js').Player} Player */
/** @template S, M @typedef {import('./review.js').Ply<S, M>} Ply */
/** @template S, M @typedef {import('./solver.js').Solver<S, M>} Solver */

/**
 * Một ván đấu: ai đến lượt, máy đi, lùi nước, đi lại từ một nước cũ.
 * Logic thuần, không đụng DOM và không hẹn giờ: giao diện quyết định lúc nào thì gọi machineMove().
 * Người 0 luôn là người đi trước.
 * @template S, M
 */
export class Match {
  /**
   * @param {Game<S, M>} game @param {Solver<S, M>} solver @param {S} start
   * @param {{ mode?: 'may' | 'hai', humanFirst?: boolean, level?: 'kho' | 'de' }} [opt]
   */
  constructor(game, solver, start, opt = {}) {
    this.game = game;
    this.solver = solver;
    /** Đấu với máy hay hai người. @type {'may' | 'hai'} */
    this.mode = opt.mode ?? 'may';
    this.humanFirst = opt.humanFirst ?? true;
    /** @type {'kho' | 'de'} */
    this.level = opt.level ?? 'kho';
    this.start = start;
    this.cur = start;
    /** @type {Ply<S, M>[]} */
    this.plies = [];
  }

  /** Ván mới, giữ nguyên chế độ và mức. @param {S} [start] */
  restart(start = this.start) {
    this.start = start;
    this.cur = start;
    this.plies = [];
  }

  /** Người chơi khi đấu máy. @returns {Player} */
  get human() {
    return this.humanFirst ? 0 : 1;
  }

  /** @returns {Player} */
  get toMove() {
    return this.plies.length % 2 === 0 ? 0 : 1;
  }

  get over() {
    return this.game.moves(this.cur).length === 0;
  }

  /** Nước vừa đi. */
  get last() {
    return this.plies.at(-1);
  }

  /** @param {Player} p */
  isMachine(p) {
    return this.mode === 'may' && p === other(this.human);
  }

  get machineTurn() {
    return !this.over && this.isMachine(this.toMove);
  }

  /** @param {M} m */
  move(m) {
    this.plies.push({ before: this.cur, move: m, player: this.toMove });
    this.cur = this.game.play(this.cur, m);
  }

  /** Máy đi một nước, nếu đang là lượt của máy. @param {() => number} [rand] @returns {boolean} */
  machineMove(rand) {
    const m = this.machineTurn ? this.solver.pick(this.cur, this.level, rand) : undefined;
    if (m === undefined) return false;
    this.move(m);
    return true;
  }

  /** Về đúng lúc trước nước thứ i (đếm từ 0); các nước trước đó giữ nguyên. @param {number} i @returns {boolean} */
  rewind(i) {
    if (i < 0 || i >= this.plies.length) return false;
    this.cur = this.plies[i].before;
    this.plies.length = i;
    return true;
  }

  /** Nước mà nút Lùi sẽ gỡ: nước gần nhất do người đi (nước máy đáp sau đó cũng bị gỡ). -1 nếu chưa có. */
  get undoTarget() {
    return this.plies.findLastIndex((p) => !this.isMachine(p.player));
  }

  undo() {
    return this.rewind(this.undoTarget);
  }

  analysis() {
    return analyze(this.game, this.solver, this.start, 0, this.plies);
  }
}
