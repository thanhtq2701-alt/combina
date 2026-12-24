import { other } from './game.js';

/** @template S, M @typedef {import('./game.js').Game<S, M>} Game */
/** @typedef {import('./game.js').Player} Player */
/** @template S, M @typedef {import('./solver.js').Solver<S, M>} Solver */

/**
 * @template S, M
 * @typedef {{ before: S, move: M, player: Player }} Ply
 */

/**
 * dung: đưa đối thủ vào thế thua.
 * sai: có nước thắng mà không đi.
 * tu-do: đang ở thế thua; nếu đối thủ đi đúng thì nước nào cũng thua.
 * @typedef {'dung' | 'sai' | 'tu-do'} PlyMark
 */

/**
 * @template S, M
 * @typedef {Ply<S, M> & { mark: PlyMark, better: M[] }} PlyInfo
 */

/**
 * @template S, M
 * @typedef {object} Analysis
 * @property {PlyInfo<S, M>[]} plies
 * @property {Player} perfectWinner Người thắng nếu cả hai đi đúng từ thế đầu.
 * @property {Player} winner Người thắng thật (ván đã kết thúc).
 * @property {[number, number]} firstMistake Chỉ số nước sai đầu tiên của từng người, -1 nếu không có.
 */

/**
 * @template S, M
 * @param {Game<S, M>} game @param {Solver<S, M>} solver @param {S} start
 * @param {Player} firstPlayer @param {Ply<S, M>[]} plies
 * @returns {Analysis<S, M>}
 */
export function analyze(game, solver, start, firstPlayer, plies) {
  /** @type {[number, number]} */
  const firstMistake = [-1, -1];
  const infos = plies.map((p, i) => {
    const better = solver.winningMoves(p.before);
    /** @type {PlyMark} */
    let mark;
    if (better.length === 0) mark = 'tu-do';
    else if (better.some((b) => game.moveKey(b) === game.moveKey(p.move))) mark = 'dung';
    else {
      mark = 'sai';
      if (firstMistake[p.player] === -1) firstMistake[p.player] = i;
    }
    return { ...p, mark, better };
  });
  const lastPly = plies[plies.length - 1];
  const last = lastPly ? game.play(lastPly.before, lastPly.move) : start;
  /** @type {Player} */
  const toMove = plies.length % 2 === 0 ? firstPlayer : other(firstPlayer);
  const moverWins = game.terminalWin ? game.terminalWin(last) : false;
  return {
    plies: infos,
    perfectWinner: solver.wins(start) ? firstPlayer : other(firstPlayer),
    winner: moverWins ? toMove : other(toMove),
    firstMistake,
  };
}

/**
 * Ai đang nắm thế thắng: trước từng nước, rồi người thắng thật ở cuối (mảng dài hơn số nước 1 phần tử).
 * Thế thắng chỉ đổi chủ ở đúng những nước sai, nên đây là đường "ai đang hơn" của cả ván.
 * @template S, M
 * @param {Analysis<S, M>} a @returns {Player[]}
 */
export const holders = (a) => [...a.plies.map((p) => (p.mark === 'tu-do' ? other(p.player) : p.player)), a.winner];

/**
 * thang: thắng mà không đi sai nước nào. thang-co-sai: thắng, nhưng có lúc đã để tuột thế thắng.
 * @typedef {object} Verdict
 * @property {'thang' | 'thang-co-sai' | 'thua-co-sai' | 'thua-khong-sai'} kind
 * @property {number} humanMistake Nước sai đầu tiên của người chơi, -1 nếu không có.
 * @property {number} machineMistake Nước sai đầu tiên của máy (lúc người chơi có cơ hội), -1 nếu không có.
 */

/**
 * Kết luận cho ván người đấu máy.
 * Thua mà không đi sai nước nào chỉ xảy ra khi thế xuất phát là thế thua của người chơi
 * và máy đi đúng hết: khi đó không chúc mừng.
 * @template S, M
 * @param {Analysis<S, M>} a @param {Player} human
 * @returns {Verdict}
 */
export function verdictVsMachine(a, human) {
  const humanMistake = a.firstMistake[human];
  const machineMistake = a.firstMistake[other(human)];
  const slipped = humanMistake >= 0;
  /** @type {Verdict['kind']} */
  const kind = a.winner === human ? (slipped ? 'thang-co-sai' : 'thang') : slipped ? 'thua-co-sai' : 'thua-khong-sai';
  return { kind, humanMistake, machineMistake };
}
