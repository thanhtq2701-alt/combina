/** Thay hai số bằng hiệu của chúng: xoá a, b trên bảng rồi viết |a − b|. */

/** |a − b|. @param {number} a @param {number} b */
export const difference = (a, b) => Math.abs(a - b);

/** Có bao nhiêu số lẻ trên bảng. @param {number[]} s */
export const oddCount = (s) => s.filter((x) => x % 2).length;

/**
 * Mọi số cuối cùng có thể có, xét hết mọi cách chọn cặp.
 * Mỗi bảng được ghi thành một số: số lần xuất hiện của từng giá trị là một chữ số, nên bảng giống nhau chỉ xét một lần.
 * Đúng khi (số các số + 1)^(số lớn nhất + 1) còn nhỏ hơn 2^53, tức là đủ cho các số từ 1 đến 12.
 * @param {number[]} s @returns {number[]} xếp tăng dần
 */
export function lastNumbers(s) {
  const base = s.length + 1;
  const unit = Array.from({ length: Math.max(...s) + 1 }, (_, v) => base ** v);
  if (base ** unit.length > Number.MAX_SAFE_INTEGER) throw new Error('Bảng quá lớn để xét hết'); // không dịch: lỗi cho lập trình viên
  let boards = new Set([s.reduce((key, x) => key + unit[x], 0)]);
  for (let left = s.length; left > 1; left--) {
    /** @type {Set<number>} */
    const next = new Set();
    for (const key of boards) {
      const times = unit.map((u) => Math.floor(key / u) % base);
      for (let b = 0; b < unit.length; b++)
        for (let a = 0; a <= b; a++) if (times[a] && times[b] && (a < b || times[a] > 1)) next.add(key - unit[a] - unit[b] + unit[b - a]);
    }
    boards = next;
  }
  return [...boards].map((key) => unit.indexOf(key)).sort((a, b) => a - b);
}
