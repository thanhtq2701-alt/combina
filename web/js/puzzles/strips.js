/**
 * Hàng ô đen trắng: không có 2 ô đen liền nhau, không quá 2 ô trắng liền nhau. Có bao nhiêu hàng dài n như vậy?
 * @typedef {number[]} Strip Mỗi ô: 1 là đen, 0 là trắng, -1 là chưa tô.
 */

/** Các ô liền nhau phạm luật đầu tiên tính từ trái (chỉ số từ 0), không có thì null. @param {Strip} row @returns {number[] | null} */
export function clash(row) {
  for (let i = 1; i < row.length; i++) {
    if (row[i] === 1 && row[i - 1] === 1) return [i - 1, i];
    if (i > 1 && row[i] === 0 && row[i - 1] === 0 && row[i - 2] === 0) return [i - 2, i - 1, i];
  }
  return null;
}

/** Mọi hàng đúng luật dài n. @param {number} n @returns {Strip[]} */
export function allStrips(n) {
  /** @type {Strip[]} */
  let rows = [[]];
  for (let i = 0; i < n; i++) rows = rows.flatMap((r) => [[...r, 1], [...r, 0]]).filter((r) => !clash(r));
  return rows;
}

/** Số ô trắng ở cuối hàng: 0, 1 hoặc 2 với hàng đúng luật. @param {Strip} row */
export const tail = (row) => row.length - 1 - row.lastIndexOf(1);

/**
 * Đếm nhanh: byTail[t] là số hàng dài n có đúng t ô trắng ở cuối.
 * Hàng có đuôi t ô trắng là một hàng dài n − t kết thúc bằng ô đen (hoặc hàng rỗng), nên chỉ cần dãy black.
 * @param {number} n @returns {{ byTail: [number, number, number], total: number }}
 */
export function countStrips(n) {
  const black = [1, 1, 1];
  for (let i = 3; i <= n; i++) black.push(black[i - 2] + black[i - 3]);
  /** @type {[number, number, number]} */
  const byTail = [black[n], black[n - 1] ?? 0, black[n - 2] ?? 0];
  return { byTail, total: byTail[0] + byTail[1] + byTail[2] };
}

/** Một hàng đúng luật dài n chưa có trong danh sách. @param {Strip[]} found @param {number} n @returns {Strip | null} */
export function missing(found, n) {
  const have = new Set(found.map(String));
  return allStrips(n).find((r) => !have.has(String(r))) ?? null;
}
