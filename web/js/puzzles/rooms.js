/**
 * Tòa nhà có n phòng, mỗi phòng một đèn và một công tắc. Bấm công tắc phòng i thì đèn phòng i và mọi phòng
 * được nối với nó đổi trạng thái.
 *
 * Tập phòng viết bằng một số nguyên: bit i bằng 1 nghĩa là có phòng i. Tòa nhà là mảng reach,
 * reach[i] là tập đèn mà công tắc phòng i làm đổi (luôn có chính phòng i).
 * Dây hai chiều giữa i và j: reach[i] có j và reach[j] có i. Chỉ có một trong hai thì là dây một chiều.
 */

/** @typedef {number[]} Building */

export const MIN_ROOMS = 2;
export const MAX_ROOMS = 8;

/** Có phòng i trong tập không. @param {number} set @param {number} i */
export const has = (set, i) => ((set >> i) & 1) === 1;

/** Số phòng trong tập. @param {number} set */
export const size = (set) => {
  let k = 0;
  for (let x = set; x; x &= x - 1) k++;
  return k;
};

/** Tập có đủ n phòng. @param {number} n */
export const allRooms = (n) => (1 << n) - 1;

/**
 * Dựng tòa nhà. Mỗi dây [i, j] là hai chiều; oneWay = true thì công tắc phòng i đổi đèn phòng j, không có chiều ngược lại.
 * @param {number} n @param {readonly (readonly [number, number])[]} [wires] @param {boolean} [oneWay] @returns {Building}
 */
export function building(n, wires = [], oneWay = false) {
  const reach = Array.from({ length: n }, (_, i) => 1 << i);
  for (const [i, j] of wires) {
    reach[i] |= 1 << j;
    if (!oneWay) reach[j] |= 1 << i;
  }
  return reach;
}

/** Ba phòng nối vòng tròn bằng dây một chiều: không thể sáng cả ba. */
export const ONE_WAY_RING = building(3, [[0, 1], [1, 2], [2, 0]], true);

/** Các dây trong tòa nhà. both: hai chiều; không thì chỉ công tắc from đổi đèn to. @param {Building} b */
export const wiresOf = (b) =>
  b.flatMap((_, i) =>
    b.flatMap((__, j) => {
      const [there, back] = [has(b[i], j), has(b[j], i)];
      if (i === j || !there || (back && j < i)) return [];
      return [{ from: i, to: j, both: back }];
    }),
  );

/** Nối hai phòng bằng dây hai chiều; đang có dây (kể cả một chiều) thì bỏ dây. @param {Building} b @param {number} i @param {number} j @returns {Building} */
export function toggleWire(b, i, j) {
  const linked = has(b[i], j) || has(b[j], i);
  return b.map((set, k) => (k !== i && k !== j ? set : linked ? set & ~(1 << (k === i ? j : i)) : set | (1 << (k === i ? j : i))));
}

/** Đổi số phòng: bớt thì bỏ các phòng cuối, thêm thì phòng mới chưa có dây. @param {Building} b @param {number} n @returns {Building} */
export const resize = (b, n) => Array.from({ length: n }, (_, i) => (i < b.length ? b[i] & allRooms(n) : 1 << i));

/**
 * Cách bấm ít lần nhất để từ các đèn đang sáng (lit) tới sáng hết. Bấm một công tắc hai lần thì như chưa bấm,
 * và thứ tự không quan trọng, nên chỉ cần thử mọi tập phòng (2ⁿ tập). Trả về tập phòng cần bấm, hoặc null.
 * @param {Building} b @param {number} [lit] @returns {number | null}
 */
export function solveRooms(b, lit = 0) {
  const need = allRooms(b.length) ^ lit;
  const change = new Int32Array(1 << b.length);
  /** @type {number | null} */
  let best = need ? null : 0;
  for (let set = 1; set < change.length; set++) {
    change[set] = change[set & (set - 1)] ^ b[31 - Math.clz32(set & -set)];
    if (change[set] === need && (best === null || size(set) < size(best))) best = set;
  }
  return best;
}

/**
 * Tòa nhà ngẫu nhiên, dây hai chiều, không giải được chỉ bằng một lần bấm (trừ khi chỉ có 2 phòng).
 * Từ 4 phòng trở lên thì phòng nào cũng có dây.
 * @param {number} n @param {() => number} [random] @returns {Building}
 */
export function randomBuilding(n, random = Math.random) {
  for (;;) {
    /** @type {[number, number][]} */
    const wires = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (random() < 2.4 / n) wires.push([i, j]);
    const b = building(n, wires);
    if (n === 2) return b;
    if (n >= 4 && b.some((set) => size(set) === 1)) continue;
    if (size(solveRooms(b) ?? 0) >= 2) return b;
  }
}
