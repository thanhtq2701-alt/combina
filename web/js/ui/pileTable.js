import { findPeriod, pileTable } from '../games/pile.js';
import { btn, clear, field, h, numberInput, press } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { scroller } from './keys.js';
import { slide } from './motion.js';

/** @typedef {import('../games/pile.js').PileRule} PileRule */

/**
 * Một ô trong bảng thắng/thua: số viên và chữ T hoặc B, không chỉ dựa vào màu. win = null là chưa tính.
 * @param {number} n @param {boolean | null} win @param {string} [extra]
 */
export const wlCell = (n, win, extra = '') =>
  h('span', { class: cls('wl-cell', win === null ? 'blank' : win ? 'win' : 'lose', extra) }, h('b', {}, n), h('small', {}, win === null ? '?' : win ? tr('T') : tr('B')));

/** Chú thích hai màu của bảng. */
export const wlLegend = () =>
  h(
    'ul',
    { class: 'legend' },
    h('li', {}, h('span', { class: 'chip win' }, tr('T')), tr('thế thắng: người đến lượt có cách chắc thắng.')),
    h('li', {}, h('span', { class: 'chip lose' }, tr('B')), tr('thế thua (bại): đi kiểu gì, đối thủ đi đúng vẫn thắng.')),
  );

/**
 * Bảng thắng/thua của trò một đống, mỗi lượt bốc s viên với s thuộc S.
 * @param {PileRule} rule @param {{ N?: number, examN?: number }} [opt]
 */
export function pileTableView(rule, opt) {
  const per = findPeriod(rule);
  return winTableView(
    {
      table: (N) => pileTable(rule, N),
      per,
      intro: (N) => tr('Máy tính thế của mọi số viên từ 0 đến {N}. Bạn thấy quy luật gì không?', { N }),
      verdict: (win) => (win ? tr('thế thắng cho người đi trước.') : tr('thế thua cho người đi trước, tức là người đi sau thắng.')),
      why: per
        ? tr(
            'Vì sao chắc chắn lặp mãi: thế ở n chỉ phụ thuộc vào các thế n − s với s là số viên được bốc, mà s lớn nhất là {w}. Máy đã kiểm {w} ô liên tiếp, từ n = {a} đến n = {b}, trùng với {w} ô bắt đầu từ n = {c}. Ô kế tiếp ở hai chỗ được tính từ những ô giống hệt nhau nên cũng giống nhau, và cứ thế mãi.',
            { w: per.window, a: per.pre, b: per.pre + per.window - 1, c: per.pre + per.p },
          )
        : '',
      unit: tr('Số viên sỏi'),
    },
    opt,
  );
}

/**
 * Bảng thắng/thua n = 0..N. Quy luật nằm sau một nút, để người chơi tự tìm trước;
 * bấm nút thì các ô xếp lại theo chu kì, thế thua thẳng thành cột, kèm chứng minh và ô "áp vào n của đề".
 * @param {{ table: (N: number) => boolean[], per: { pre: number, p: number } | null, intro: (N: number) => string, verdict: (win: boolean) => string, why: string, unit: string }} src
 *   table: thắng hay thua ở 0..N; per: từ pre trở đi lặp với chu kì p; why: vì sao lặp mãi; unit: nhãn của ô nhập n
 * @param {{ N?: number, examN?: number }} [opt]
 */
export function winTableView(src, opt = {}) {
  const N = opt.N ?? 41;
  const t = src.table(N);
  const { per } = src;
  const cells = t.map((win, n) => wlCell(n, win));
  const grid = h('div', { class: 'wl', role: 'img', 'aria-label': tr('Bảng thắng thua từ 0 đến {N}: thế thua ở n = {list}', { N, list: t.flatMap((w, n) => (w ? [] : [n])).join(', ') }) }, ...cells);
  const why = h('div', { class: 'rule', hidden: true });
  const box = h('div', { class: 'table-view' }, h('p', {}, src.intro(N)), scroller(grid), wlLegend());
  if (!per) {
    box.append(h('p', {}, tr('Máy chưa tìm thấy chu kì trong 4000 số đầu.')));
    return box;
  }

  let shown = false;
  const reveal = btn(tr('Hiện quy luật'), () => {
    shown = !shown;
    press(reveal, shown);
    why.hidden = !shown;
    slide(cells, () => {
      // Mỗi hàng dài đúng một số chu kì, nên các thế thua đứng thẳng cột.
      const fit = Math.max(1, Math.floor(grid.clientWidth / 42 / per.p)) * per.p;
      grid.classList.toggle('by-period', shown);
      grid.style.setProperty('--cols', String(fit));
    });
  }, 'ghost');
  press(reveal, false);

  const known = src.table(per.pre + per.p);
  const losers = Array.from({ length: per.p }, (_, i) => per.pre + i).filter((n) => !known[n]);
  const out = h('p', { class: 'apply-out', 'aria-live': 'polite' });
  /** @param {number} n */
  const apply = (n) => {
    const r = n < per.pre ? n : per.pre + ((n - per.pre) % per.p);
    const verdict = src.verdict(known[r]);
    clear(
      out,
      n >= per.pre
        ? tr('n = {n}: {n} ứng với ô {r} trong bảng (cách nhau một bội của {p}), {verdict}', { n, r, p: per.p, verdict })
        : tr('n = {n}: {verdict}', { n, verdict }),
    );
  };
  const n0 = opt.examN ?? 2026;
  clear(
    why,
    h(
      'p',
      {},
      h('strong', {}, per.pre ? tr('Bảng lặp lại với chu kì {p} kể từ n = {pre}.', { p: per.p, pre: per.pre }) : tr('Bảng lặp lại với chu kì {p}.', { p: per.p })),
      ' ',
      tr('Trong một chu kì, thế thua là n ≡ {list} (mod {p}).', { list: losers.map((n) => n % per.p).sort((a, b) => a - b).join(', '), p: per.p }),
    ),
    h('p', {}, src.why),
    field(tr('Áp vào số bất kì, n ='), numberInput(n0, 0, 1_000_000_000, apply, src.unit)),
    out,
  );
  apply(n0);
  box.append(h('p', { class: 'actions' }, reveal), why);
  return box;
}
