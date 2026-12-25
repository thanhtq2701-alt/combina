/**
 * Đổi chỗ bi: m + n hộp đánh số từ 1, lúc đầu m hộp đầu mỗi hộp một bi đen, n hộp sau mỗi hộp một bi trắng.
 * Mỗi bước đẩy một bi đen từ hộp i sang i + 1 và một bi trắng từ hộp j sang j − 1, với i − j chẵn.
 * Đích: n hộp đầu mỗi hộp một bi trắng, m hộp sau mỗi hộp một bi đen.
 */

/** Số hộp của từng viên bi mỗi màu, tăng dần. @typedef {{ black: number[], white: number[] }} Balls */
/** Đẩy bi đen ở hộp i và bi trắng ở hộp j. @typedef {{ i: number, j: number }} Push */

/** @param {number} from @param {number} count */
const row = (from, count) => Array.from({ length: count }, (_, k) => from + k);

/** Đổi số hộp của một viên từ a thành b. @param {number[]} xs @param {number} a @param {number} b */
const shift = (xs, a, b) => {
  const next = xs.slice();
  next[xs.indexOf(a)] = b;
  return next.sort((x, y) => x - y);
};

/** @param {Balls} s @param {Push} p @returns {Balls} */
export const push = (s, { i, j }) => ({ black: shift(s.black, i, i + 1), white: shift(s.white, j, j - 1) });

/** Số bi đen và bi trắng đang ở các hộp số lẻ. Hiệu của chúng không đổi sau mỗi bước. @param {Balls} s */
export const oddCount = (s) => {
  const odd = (/** @type {number[]} */ xs) => xs.filter((x) => x % 2).length;
  return { black: odd(s.black), white: odd(s.white), gap: odd(s.black) - odd(s.white) };
};

/**
 * Câu đố với m bi đen, n bi trắng. alive() xét hết mọi cách đi, có ghi nhớ, nên chỉ dùng với m, n nhỏ.
 * @param {number} m @param {number} n
 */
export function ballPuzzle(m, n) {
  const boxes = m + n;
  /** @type {Balls} */
  const start = { black: row(1, m), white: row(m + 1, n) };
  /** @type {Balls} */
  const goal = { black: row(n + 1, m), white: row(1, n) };
  const key = (/** @type {Balls} */ s) => `${s.black}|${s.white}`;
  /** @type {Map<string, boolean>} */
  const memo = new Map([[key(goal), true]]);

  /** Các bước đi được. @param {Balls} s @returns {Push[]} */
  const moves = (s) => [...new Set(s.black)].flatMap((i) => [...new Set(s.white)].filter((j) => i < boxes && j > 1 && (i - j) % 2 === 0).map((j) => ({ i, j })));

  /** @param {Balls} s */
  const solved = (s) => key(s) === key(goal);

  /** Từ đây còn cách tới đích không. @param {Balls} s @returns {boolean} */
  const alive = (s) => {
    const k = key(s);
    const known = memo.get(k);
    if (known !== undefined) return known;
    const r = moves(s).some((p) => alive(push(s, p)));
    memo.set(k, r);
    return r;
  };

  return {
    boxes,
    start,
    goal,
    moves,
    solved,
    alive,
    /** Một bước vẫn giữ được đường tới đích, hoặc undefined. @param {Balls} s */
    next: (s) => moves(s).find((p) => alive(push(s, p))),
    /** Bước đầu tiên làm mất đường tới đích (đếm từ 0), −1 nếu không có. @param {Push[]} pushes */
    firstWrong: (pushes) => {
      let s = start;
      return pushes.findIndex((p) => {
        const before = alive(s);
        s = push(s, p);
        return before && !alive(s);
      });
    },
  };
}
