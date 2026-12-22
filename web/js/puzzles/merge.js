/**
 * Thay hai số: xoá a, b trên bảng rồi viết ab/(a + b + 1). Tính bằng phân số chính xác (BigInt), không làm tròn.
 * @typedef {{ n: bigint, d: bigint }} Frac Phân số dương tối giản n/d.
 */

/** @param {bigint} a @param {bigint} b @returns {bigint} */
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

/** @param {bigint} n @param {bigint} d @returns {Frac} */
export function frac(n, d) {
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

/** @param {Frac} x */
export const text = (x) => (x.d === 1n ? String(x.n) : `${x.n}/${x.d}`);

/** Các số 1, 2, …, N. @param {number} N @returns {Frac[]} */
export const firstNumbers = (N) => Array.from({ length: N }, (_, i) => frac(BigInt(i + 1), 1n));

/** ab/(a + b + 1). @param {Frac} a @param {Frac} b */
export const combine = (a, b) => frac(a.n * b.n, a.n * b.d + b.n * a.d + a.d * b.d);

/** Bảng sau khi thay số thứ i và thứ j; số mới đứng cuối. @param {Frac[]} s @param {number} i @param {number} j */
export const merge = (s, i, j) => [...s.filter((_, k) => k !== i && k !== j), combine(s[i], s[j])];

/** 1 + 1/x. @param {Frac} x */
export const plusInverse = (x) => frac(x.n + x.d, x.n);

/** Tích các số 1 + 1/x trên bảng: không đổi sau mỗi lần thay. @param {Frac[]} s */
export const invariant = (s) => s.map(plusInverse).reduce((p, x) => frac(p.n * x.n, p.d * x.d), frac(1n, 1n));

/** Số thứ tự chọn cặp khác nhau từ m số tới khi còn một số: C(m, 2) · C(m − 1, 2) · … · C(2, 2). @param {number} m */
export const orders = (m) => Array.from({ length: Math.max(0, m - 1) }, (_, i) => ((i + 2) * (i + 1)) / 2).reduce((a, b) => a * b, 1);

/** Mọi số cuối cùng có thể có, xét hết mọi thứ tự (có ghi nhớ các bảng đã gặp). @param {Frac[]} s @returns {string[]} */
export function finals(s) {
  /** @type {Set<string>} */
  const out = new Set();
  const seen = new Set();
  /** @param {Frac[]} t */
  const go = (t) => {
    if (t.length === 1) {
      out.add(text(t[0]));
      return;
    }
    const key = t.map(text).sort().join(' ');
    if (seen.has(key)) return;
    seen.add(key);
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) go(merge(t, i, j));
  };
  go(s);
  return [...out];
}
