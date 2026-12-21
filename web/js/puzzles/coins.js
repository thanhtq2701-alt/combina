/**
 * Lật đồng xu: n đồng đều ngửa, mỗi lượt lật đúng m đồng khác nhau. Chỉ cần theo dõi số đồng sấp.
 */

/** Số đồng sấp có thể có sau một lượt, khi đang có k đồng sấp. @param {number} n @param {number} m @param {number} k */
export function afterTurn(n, m, k) {
  const out = [];
  // Lật j đồng đang sấp và m − j đồng đang ngửa.
  for (let j = Math.max(0, m - (n - k)); j <= Math.min(m, k); j++) out.push(k - j + (m - j));
  return out;
}

/**
 * Dãy số đồng sấp ngắn nhất từ k tới lúc cả n đồng đều sấp, hoặc null nếu không bao giờ được (đã xét hết).
 * @param {number} n @param {number} m @param {number} [k] @returns {number[] | null}
 */
export function pathToAllTails(n, m, k = 0) {
  /** @type {Map<number, number>} */
  const from = new Map([[k, -1]]);
  const queue = [k];
  for (const x of queue) {
    if (x === n) {
      const path = [];
      for (let y = n; y !== -1; y = from.get(y) ?? -1) path.unshift(y);
      return path;
    }
    for (const y of afterTurn(n, m, x))
      if (!from.has(y)) {
        from.set(y, x);
        queue.push(y);
      }
  }
  return null;
}
