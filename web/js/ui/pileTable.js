import { findPeriod, pileTable } from '../games/pile.js';
import { h, numberInput, s } from '../lib/dom.js';

/** @typedef {import('../games/pile.js').PileRule} PileRule */

/**
 * Bảng thắng/thua n = 0..N, kèm chu kì đã chứng minh và ô "áp vào n của đề".
 * @param {PileRule} rule @param {{ N?: number, examN?: number }} [opt]
 */
export function pileTableView(rule, opt = {}) {
  const N = opt.N ?? 40;
  const t = pileTable(rule, N);
  const per = findPeriod(rule);
  const W = 30;
  const perRow = 21;
  const rows = Math.ceil((N + 1) / perRow);
  const svg = s('svg', {
    viewBox: `0 0 ${perRow * W + 2} ${rows * (W + 14) + 2}`,
    class: 'wl',
    role: 'img',
    'aria-label': `Bảng thắng thua từ 0 đến ${N}: thế thua ở n = ${t.flatMap((w, n) => (w ? [] : [n])).join(', ')}`,
  });
  for (let n = 0; n <= N; n++) {
    const x = (n % perRow) * W + 1;
    const y = Math.floor(n / perRow) * (W + 14) + 1;
    svg.append(
      s('rect', { x, y, width: W - 3, height: W - 3, rx: 4, class: t[n] ? 'win' : 'lose' }),
      s('text', { x: x + (W - 3) / 2, y: y + W / 2 + 2, class: 'n' }, n),
      s('text', { x: x + (W - 3) / 2, y: y + W + 9, class: 'wl-l' }, t[n] ? 'T' : 'B'),
    );
  }
  const box = h(
    'div',
    { class: 'table-view' },
    svg,
    h(
      'p',
      { class: 'legend' },
      h('span', { class: 'chip win' }, 'T'),
      ' thế thắng: người đến lượt có cách chắc thắng. ',
      h('span', { class: 'chip lose' }, 'B'),
      ' thế thua (bại): đi kiểu gì, đối thủ đi đúng vẫn thắng.',
    ),
  );
  if (!per) {
    box.append(h('p', {}, 'Máy chưa tìm thấy chu kì trong 4000 số đầu.'));
    return box;
  }
  const losers = Array.from({ length: per.p }, (_, i) => per.pre + i).filter((n) => !pileTable(rule, n)[n]);
  box.append(
    h(
      'p',
      {},
      `Bảng lặp lại với chu kì ${per.p}`,
      per.pre ? ` kể từ n = ${per.pre}` : '',
      `. Trong một chu kì, thế thua là n ≡ ${losers.map((n) => n % per.p).join(', ')} (mod ${per.p}).`,
    ),
    h(
      'p',
      { class: 'proof' },
      `Vì sao chắc chắn lặp mãi: thế ở n chỉ phụ thuộc vào các thế n − s với s là số viên được bốc, mà s lớn nhất là ${per.window}. ` +
        `Máy đã kiểm ${per.window} ô liên tiếp, từ n = ${per.pre} đến n = ${per.pre + per.window - 1}, trùng với ${per.window} ô bắt đầu từ n = ${per.pre + per.p}. ` +
        `Ô kế tiếp ở hai chỗ được tính từ những ô giống hệt nhau nên cũng giống nhau, và cứ thế mãi.`,
    ),
  );
  const out = h('p', { class: 'apply-out', 'aria-live': 'polite' });
  /** @param {number} n */
  const apply = (n) => {
    const r = n < per.pre ? n : per.pre + ((n - per.pre) % per.p);
    const win = pileTable(rule, r)[r];
    out.textContent =
      `n = ${n}: ` +
      (n >= per.pre ? `${n} ứng với ô ${r} trong bảng (cách nhau một bội của ${per.p}), ` : '') +
      (win ? 'thế thắng cho người đi trước.' : 'thế thua cho người đi trước, tức là người đi sau thắng.');
  };
  const n0 = opt.examN ?? N + 1;
  box.append(h('div', { class: 'apply' }, h('label', {}, 'Áp vào n = ', numberInput(n0, 0, 1_000_000_000, apply, 'Số viên sỏi'))), out);
  apply(n0);
  return box;
}
