import { range } from '../games/pile.js';
import { btn, clear, h, press } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { slide } from './motion.js';
import { wlLegend } from './pileTable.js';

/**
 * Bảng thắng/thua của mọi cặp số từ 1 đến N, quy luật nằm sau một nút.
 * Bấm nút thì hàng và cột xếp lại theo rank, các thế thua dồn thành những ô vuông trên đường chéo.
 * @param {{ N: number, wins: (a: number, b: number) => boolean, rank: (n: number) => number, intro: string, label: string, rule: Element[] }} o
 */
export function pairTable({ N, wins, rank, intro, label, rule: why }) {
  const plain = [0, ...range(1, N)];
  const byRank = [0, ...range(1, N).sort((a, b) => rank(a) - rank(b) || a - b)];
  /** Ô ở hàng a, cột b; hàng 0 và cột 0 ghi số. @param {number} a @param {number} b */
  const cell = (a, b) => (a && b ? h('span', { class: cls('pair', wins(a, b) ? 'win' : 'lose') }) : h('span', { class: 'pair-no' }, a || b || ''));
  const cells = new Map(plain.flatMap((a) => plain.map((b) => [`${a},${b}`, cell(a, b)])));
  const grid = h('div', { class: 'pairs', role: 'img', 'aria-label': label, vars: { '--cols': N + 1 } });
  /** @param {number[]} order */
  const lay = (order) => clear(grid, ...order.flatMap((a) => order.map((b) => cells.get(`${a},${b}`))));
  lay(plain);

  const rule = h('div', { class: 'rule', hidden: true }, ...why);
  const reveal = btn(tr('Hiện quy luật'), () => {
    rule.hidden = !rule.hidden;
    press(reveal, !rule.hidden);
    slide([...cells.values()], () => lay(rule.hidden ? plain : byRank));
  }, 'ghost');
  press(reveal, false);
  return h('div', { class: 'table-view' }, h('p', {}, intro), grid, wlLegend(), h('p', { class: 'actions' }, reveal), rule);
}
