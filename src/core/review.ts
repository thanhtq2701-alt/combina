import { other, type Game, type Player } from './game';
import type { Solver } from './solver';

export interface Ply<S, M> {
  before: S;
  move: M;
  player: Player;
}

export type PlyMark = 'dung' | 'sai' | 'tu-do';

export interface PlyInfo<S, M> extends Ply<S, M> {
  /** dung: đi vào thế thua của đối thủ; sai: có nước thắng mà không đi; tu-do: đang ở thế thua, đi gì cũng không thắng được nếu đối thủ đi đúng. */
  mark: PlyMark;
  /** Các nước đúng lúc đó (rỗng nếu mark là tu-do). */
  better: M[];
}

export interface Analysis<S, M> {
  plies: PlyInfo<S, M>[];
  /** Người thắng nếu cả hai đi đúng từ thế đầu. */
  perfectWinner: Player;
  /** Người thắng thật của ván (ván phải đã kết thúc). */
  winner: Player;
  /** Chỉ số nước sai đầu tiên của từng người, -1 nếu không có. */
  firstMistake: [number, number];
}

export function analyze<S, M>(
  game: Game<S, M>,
  solver: Solver<S, M>,
  start: S,
  firstPlayer: Player,
  plies: Ply<S, M>[],
): Analysis<S, M> {
  const firstMistake: [number, number] = [-1, -1];
  const infos = plies.map((p, i) => {
    const better = solver.winningMoves(p.before);
    let mark: PlyMark;
    if (better.length === 0) mark = 'tu-do';
    else if (better.some((b) => game.moveKey(b) === game.moveKey(p.move))) mark = 'dung';
    else {
      mark = 'sai';
      if (firstMistake[p.player] === -1) firstMistake[p.player] = i;
    }
    return { ...p, mark, better };
  });
  const last = plies.length ? game.play(plies[plies.length - 1].before, plies[plies.length - 1].move) : start;
  const toMove: Player = plies.length % 2 === 0 ? firstPlayer : other(firstPlayer);
  const moverWins = game.terminalWin ? game.terminalWin(last) : false;
  const winner = moverWins ? toMove : other(toMove);
  const perfectWinner = solver.wins(start) ? firstPlayer : other(firstPlayer);
  return { plies: infos, perfectWinner, winner, firstMistake };
}

export type VerdictKind = 'thang' | 'thua-co-sai' | 'thua-khong-sai';

export interface Verdict {
  kind: VerdictKind;
  /** Nước sai đầu tiên của người chơi (chỉ số trong ván), -1 nếu không có. */
  humanMistake: number;
  /** Nước sai đầu tiên của máy, -1 nếu không có. Ở mức Dễ, đó là lúc người chơi có cơ hội. */
  machineMistake: number;
}

/**
 * Kết luận cho ván người đấu máy.
 * Thua mà không đi sai nước nào chỉ xảy ra khi thế xuất phát là thế thua của người chơi
 * và máy đi đúng hết: khi đó không chúc mừng.
 */
export function verdictVsMachine<S, M>(a: Analysis<S, M>, human: Player): Verdict {
  const humanMistake = a.firstMistake[human];
  const machineMistake = a.firstMistake[other(human)];
  if (a.winner === human) return { kind: 'thang', humanMistake, machineMistake };
  return { kind: humanMistake >= 0 ? 'thua-co-sai' : 'thua-khong-sai', humanMistake, machineMistake };
}
