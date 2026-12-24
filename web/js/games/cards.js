import { tr } from '../lib/i18n.js';

/** @template S, M @typedef {import('../core/game.js').Game<S, M>} Game */

/**
 * @typedef {object} CardState
 * @property {number} n Các thẻ ghi số từ 1 đến n; n là bội lẻ của 20 (20, 60, 100).
 * @property {number[]} kept Các thẻ đang giữ trên tay hai người, theo thứ tự đi.
 * @property {number[]} dropped Các thẻ không còn trong ván, theo thứ tự bỏ. Thẻ thiếu ngay từ đầu cũng nằm ở đây.
 */
/** @typedef {{ keep: number, drop: number }} CardMove */

/**
 * Trò chơi thẻ: mỗi lượt nhặt hai thẻ a và a + 1, với a không chia hết cho 10, rồi giữ một thẻ, bỏ thẻ kia.
 * Hai thẻ có tổng n + 1 gọi là đối diện nhau. Nhặt phải thẻ đối diện với một thẻ đang giữ là thua ngay,
 * nên cặp như vậy không tính là nước đi: không còn cặp nào khác thì người đến lượt thua.
 */

/** Bộ thẻ như trong đề: thiếu thẻ số 5. @param {number} n @returns {CardState} */
export const cardsStart = (n) => ({ n, kept: [], dropped: [5] });

/** Thẻ còn nhặt được: chưa ai lấy đi, và thẻ đối diện không bị ai giữ. @param {CardState} s @param {number} x */
export const usable = ({ n, kept, dropped }, x) => !kept.includes(x) && !dropped.includes(x) && !kept.includes(n + 1 - x);

/** Các cặp nhặt được, mỗi cặp ghi bằng số nhỏ. @param {CardState} s */
export function pairs(s) {
  const out = [];
  for (let a = 1; a < s.n; a++) if (a % 10 && usable(s, a) && usable(s, a + 1)) out.push(a);
  return out;
}

/**
 * Thẻ ghép đôi trong cách chắc thắng của người đi trước; 0 nếu thẻ không có đôi.
 * Sau nước mở đầu giữ n − 5, bỏ n − 4, thẻ 6 bị cấm và phần còn lại tách thành hai nửa giống hệt nhau, không dính tới nhau.
 * Ghép đôi giữ nguyên quan hệ liền nhau và quan hệ đối diện, nên chép được mọi nước từ nửa này sang nửa kia.
 * @param {number} n @param {number} x @returns {number}
 */
export function partner(n, x) {
  if (x > n / 2) {
    const y = partner(n, n + 1 - x);
    return y && n + 1 - y;
  }
  if (x <= 10) return x < 5 ? x + 6 : x > 6 ? x - 6 : 0;
  return Math.ceil(x / 10) % 2 ? x - 10 : x + 10;
}

/** Nước đi theo cách chắc thắng đó: mở đầu như trên, rồi chép nước vừa đi sang hai thẻ ghép đôi. @param {CardState} s @returns {CardMove} */
export const copyMove = ({ n, kept, dropped }) => (kept.length ? { keep: partner(n, kept[kept.length - 1]), drop: partner(n, dropped[dropped.length - 1]) } : { keep: n - 5, drop: n - 4 });

/* ── Bảng tính sẵn ────────────────────────────────────────────
 * Xếp mỗi chục thẻ nằm ngay trên chục thẻ đối diện nó thành một dải 2 hàng × 10 cột. Một nước đi chỉ đụng tới một dải,
 * nên cả ván là tổng của các dải độc lập: người đến lượt thắng khi XOR các giá trị Grundy khác 0.
 * Dải ghi bằng 20 bit: bit 0–9 là hàng trên, bit 10–19 là hàng dưới, bit bật là thẻ còn nhặt được. */

const ROW = 0x3ff;
const BAND = 0xfffff;

/** Các dải của một thế. @param {CardState} s */
function bands({ n, kept, dropped }) {
  const out = Array(n / 20).fill(BAND);
  const remove = (/** @type {number} */ x) => {
    const top = Math.min(x, n + 1 - x) - 1;
    out[Math.floor(top / 10)] &= ~(1 << ((top % 10) + (x > n / 2 ? 10 : 0)));
  };
  dropped.forEach(remove);
  kept.forEach((x) => (remove(x), remove(n + 1 - x)));
  return out;
}

/** Các ô trong hàng còn ít nhất một ô liền kề; ô lẻ loi không vào được cặp nào nữa nên bỏ qua. @param {number} row */
const paired = (row) => row & ((row << 1) | (row >> 1)) & ROW;

/** @type {Map<number, number>} */
const known = new Map();

/** Giá trị Grundy của một dải: số nhỏ nhất không có trong các dải tới được sau một nước. @param {number} band @returns {number} */
function grundy(band) {
  const b = paired(band & ROW) | (paired(band >> 10) << 10);
  const cached = known.get(b);
  if (cached !== undefined) return cached;
  let seen = 0;
  for (let i = 0; i < 20; i++) {
    if (i % 10 === 9 || ((b >> i) & 3) !== 3) continue;
    const left = b & ~(3 << i);
    const facing = 1 << ((i + 10) % 20);
    seen |= (1 << grundy(left & ~facing)) | (1 << grundy(left & ~(facing << 1)));
  }
  let g = 0;
  while ((seen >> g) & 1) g++;
  known.set(b, g);
  return g;
}

/** @type {Game<CardState, CardMove>} */
export const cards = {
  // Nước chép lại đứng đầu danh sách, để gợi ý và nước máy đáp cho thấy đúng ý của lời giải.
  moves: (s) => {
    const all = pairs(s).flatMap((a) => [{ keep: a, drop: a + 1 }, { keep: a + 1, drop: a }]);
    const copy = cards.moveKey(copyMove(s));
    const at = all.findIndex((m) => cards.moveKey(m) === copy);
    return at > 0 ? [all[at], ...all.slice(0, at), ...all.slice(at + 1)] : all;
  },
  play: ({ n, kept, dropped }, m) => ({ n, kept: [...kept, m.keep], dropped: [...dropped, m.drop] }),
  key: (s) => `${s.n}:${pairs(s).join(',')}`,
  moveKey: (m) => `${m.keep}-${m.drop}`,
  describe: (m) => tr('giữ {keep} (bỏ {drop})', { keep: m.keep, drop: m.drop }),
  oracle: (s) => bands(s).reduce((sum, b) => sum ^ grundy(b), 0) !== 0,
};
