import { tr } from '../lib/i18n.js';

/** @template S, M @typedef {import('../core/game.js').Game<S, M>} Game */

/**
 * Một nước: bỏ hẳn các chồng trong remove, rồi tách từng chồng trong split.
 * Hai danh sách dài bằng nhau, cùng xếp theo số vở giảm dần; mỗi cặp [v, a] là tách v quyển thành a và v − a, với a ≤ v − a.
 * @typedef {{ remove: number[], split: [number, number][] }} StackMove
 */

/** Phần nhỏ ít nhất được dùng khi chồng bằng nhau đứng trước đã bị bỏ, hoặc đã để yên: không còn cách tách nào nữa. */
const REMOVE = Number.MAX_SAFE_INTEGER;
const KEEP = Infinity;

/**
 * Mọi nước đi từ các chồng s (giảm dần). Các chồng bằng nhau được xét chung, nên mỗi nước chỉ xuất hiện một lần.
 * @param {number[]} s @returns {StackMove[]}
 */
function moves(s) {
  /** @type {StackMove[]} */
  const out = [];
  /** @type {number[]} */
  const remove = [];
  /** @type {[number, number][]} */
  const split = [];
  /** Xét chồng thứ i; from là phần nhỏ ít nhất được dùng, để các chồng bằng nhau không đổi chỗ cho nhau. @param {number} i @param {number} from */
  const visit = (i, from) => {
    if (i === s.length) {
      if (remove.length && remove.length === split.length) out.push({ remove: [...remove], split: [...split] });
      return;
    }
    const v = s[i];
    // Trong các chồng bằng nhau: tách trước, rồi tới bỏ, rồi tới để yên.
    const nextOf = (/** @type {number} */ least) => (s[i + 1] === v ? least : 1);
    for (let a = from; a <= v - a; a++) {
      split.push([v, a]);
      visit(i + 1, nextOf(a));
      split.pop();
    }
    if (from !== KEEP) {
      remove.push(v);
      visit(i + 1, nextOf(REMOVE));
      remove.pop();
    }
    visit(i + 1, nextOf(KEEP));
  };
  visit(0, 1);
  // Nước động tới ít chồng đứng trước, để gợi ý kể nước dễ làm nhất đầu tiên.
  return out.sort((x, y) => x.remove.length - y.remove.length);
}

/**
 * Các chồng vở: có 2n chồng. Mỗi lượt chọn k từ 1 đến n, bỏ hẳn k chồng, rồi tách k chồng trong số còn lại, mỗi chồng thành hai.
 * Sau mỗi lượt vẫn còn đúng 2n chồng. Ai không đi được thì thua.
 * Trạng thái: số vở của từng chồng, giảm dần.
 * @type {Game<number[], StackMove>}
 */
export const notebooks = {
  moves,
  play: (s, m) => {
    const left = [...s];
    for (const v of [...m.remove, ...m.split.map(([x]) => x)]) left.splice(left.indexOf(v), 1);
    return [...left, ...m.split.flatMap(([v, a]) => [a, v - a])].sort((x, y) => y - x);
  },
  key: (s) => s.join(','),
  moveKey: (m) => `${m.remove.join(',')}|${m.split.map(([v, a]) => `${v}:${a}`).join(',')}`,
  // Dấu cách trong từng phép tách là loại không ngắt dòng.
  describe: (m) => tr('bỏ chồng {r}; tách {s}', { r: m.remove.join(', '), s: m.split.map(([v, a]) => `${v}\u00a0=\u00a0${a}\u00a0+\u00a0${v - a}`).join(', ') }),
  // Người đến lượt thua đúng khi chồng nào cũng có số vở lẻ.
  oracle: (s) => s.some((x) => x % 2 === 0),
};

/**
 * Nước theo cách của lời giải: có e chồng chẵn thì lấy k là e/2 làm tròn lên, tách k chồng chẵn thành hai phần lẻ,
 * bỏ các chồng chẵn còn lại, và nếu e lẻ thì bỏ thêm một chồng lẻ.
 * @param {number[]} s có ít nhất một chồng chẵn @returns {StackMove}
 */
export function toAllOdd(s) {
  const even = s.filter((x) => x % 2 === 0);
  const k = Math.ceil(even.length / 2);
  const odd = s.filter((x) => x % 2 === 1).slice(0, even.length % 2);
  return { remove: [...even.slice(k), ...odd].sort((x, y) => y - x), split: even.slice(0, k).map((v) => [v, 1]) };
}
