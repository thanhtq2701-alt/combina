import { divisorGame, divisors, twoPart } from '../games/divisor.js';
import { range } from '../games/pile.js';
import { btn, clear, field, h, numberInput, press } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { keepFocus } from './keys.js';
import { slide } from './motion.js';
import { wlLegend } from './pileTable.js';
import { mountPlay } from './play.js';

/** @template S, M @typedef {import('./play.js').Board<S, M>} Board */
/** @typedef {import('../games/divisor.js').DivisorMove} DivisorMove */

/** Hai số trên bảng, chỉ để xem. @param {number[]} s @param {(i: number) => string | false} [state] */
export const twoNumbers = (s, state = () => false) =>
  h('div', { class: 'num-row' }, ...s.map((n, i) => h('span', { class: cls('num-tile', 'wide', n > 0 && 'big', state(i)) }, n)));

/** Bàn chơi: bấm một số, rồi chọn ước để trừ. @type {Board<number[], DivisorMove>} */
export const divisorBoard = {
  render(s, o) {
    const good = o.highlight ?? [];
    const { chosen, last } = o;
    if (o.still) return twoNumbers(s, (i) => cls(i === chosen?.i && 'chosen', good.length > 0 && !good.some((m) => m.i === chosen?.i) && i === good[0].i && 'good'));
    const ways = h('div', { class: 'take-row' });
    /** @param {number} i */
    const select = (i) => {
      tiles.forEach((t, j) => {
        t.classList.toggle('on', i === j);
        press(t, i === j);
      });
      clear(
        ways,
        ...divisors(s[i]).map((d) =>
          h(
            'button',
            { type: 'button', class: cls('take-btn', good.some((m) => m.i === i && m.d === d) && 'good'), 'data-k': `way-${d}`, disabled: !o.onMove, onclick: () => o.onMove?.({ i, d }) },
            `${s[i]} − ${d} = ${s[i] - d}`,
          ),
        ),
      );
    };
    const tiles = s.map((n, i) =>
      h(
        'button',
        {
          type: 'button',
          class: cls('num-tile', 'wide', n > 0 && 'big', good.some((m) => m.i === i) && 'good', o.fresh && last?.move.i === i && 'arriving'),
          'data-k': `tile-${i}`,
          disabled: !n || !o.onMove,
          onclick: () => select(i),
        },
        n,
      ),
    );
    if (s.some(Boolean)) select(good.length ? good[0].i : s.findIndex(Boolean));
    return h('div', { class: 'split' }, h('div', { class: 'num-row', role: 'group', 'aria-label': tr('Các số trên bảng') }, ...tiles), ways);
  },
};

/**
 * Bảng thắng/thua của mọi cặp số từ 1 đến N. Bấm nút thì hàng và cột xếp lại theo luỹ thừa của 2,
 * các thế thua dồn thành những ô vuông trên đường chéo.
 * @param {number} N @param {readonly (readonly number[])[]} exam
 */
function pairTable(N, exam) {
  const plain = [0, ...range(1, N)];
  const byTwo = [...plain].sort((a, b) => twoPart(a) - twoPart(b) || a - b);
  /** Ô ở hàng a, cột b; hàng 0 và cột 0 ghi số. @param {number} a @param {number} b */
  const cell = (a, b) => (a && b ? h('span', { class: cls('pair', divisorGame.oracle?.([a, b]) ? 'win' : 'lose') }) : h('span', { class: 'pair-no' }, a || b || ''));
  const cells = new Map(plain.flatMap((a) => plain.map((b) => [`${a},${b}`, cell(a, b)])));
  const grid = h('div', { class: 'pairs', role: 'img', 'aria-label': tr('Bảng thắng thua của hai số từ 1 đến {N}', { N }), vars: { '--cols': N + 1 } });
  /** @param {number[]} order */
  const lay = (order) => clear(grid, ...order.flatMap((a) => order.map((b) => cells.get(`${a},${b}`))));
  lay(plain);

  const rule = h(
    'div',
    { class: 'rule', hidden: true },
    h('p', {}, h('strong', {}, tr('Thế thua là khi hai số chia hết cho cùng một luỹ thừa cao nhất của 2.')), ' ', tr('Bảng đã xếp lại: các số lẻ đứng trước, rồi tới các số chia hết cho 2 mà không chia hết cho 4, và cứ thế tiếp.')),
    ...exam.map(([a, b]) =>
      h('p', {}, tr('Cặp {a} và {b}: {a} = {p} × {u}, còn {b} = {q} × {v}. Hai luỹ thừa {p} và {q} khác nhau nên người đi trước thắng.', { a, b, p: twoPart(a), u: a / twoPart(a), q: twoPart(b), v: b / twoPart(b) })),
    ),
  );
  const reveal = btn(tr('Hiện quy luật'), () => {
    rule.hidden = !rule.hidden;
    press(reveal, !rule.hidden);
    slide([...cells.values()], () => lay(rule.hidden ? plain : byTwo));
  }, 'ghost');
  press(reveal, false);
  return h(
    'div',
    { class: 'table-view' },
    h('p', {}, tr('Hàng là số thứ nhất, cột là số thứ hai, từ 1 đến {N}. Ô có chấm là thế thua của người đến lượt. Bạn thấy quy luật gì không?', { N })),
    grid,
    wlLegend(),
    h('p', { class: 'actions' }, reveal),
    rule,
  );
}

/**
 * Trò bớt đi một ước: chơi với máy, rồi bảng thắng/thua của mọi cặp số nhỏ.
 * @param {HTMLElement} root @param {{ pair: readonly number[], exam: readonly (readonly number[])[], max: number, table: number }} opt
 */
export function mountDivisor(root, opt) {
  let pair = [...opt.pair];
  const settings = h('div', { class: 'field-row' });
  const playBox = h('div', {});
  clear(root, playBox, h('section', { class: 'explore' }, h('h2', {}, tr('Bảng thắng/thua')), pairTable(opt.table, opt.exam)));
  const play = mountPlay(playBox, {
    game: divisorGame,
    board: divisorBoard,
    start: () => [...pair],
    status: ([a, b]) => tr('Trên bảng: {a} và {b}', { a, b }),
    settings: [settings],
    summary: () => tr('Bắt đầu từ {a} và {b}', { a: pair[0], b: pair[1] }),
  });

  function draw() {
    /** @param {number} i @param {string} name */
    const box = (i, name) => field(name, numberInput(pair[i], 1, opt.max, (v) => ((pair[i] = v), play.restart()), name));
    clear(
      settings,
      box(0, tr('Số thứ nhất')),
      box(1, tr('Số thứ hai')),
      ...opt.exam.map(([a, b]) =>
        btn(tr('Đề thi: {a} và {b}', { a, b }), () => {
          pair = [a, b];
          keepFocus(settings, draw);
          play.restart();
        }, 'ghost', { 'data-k': `exam-${b}` }),
      ),
    );
  }
  draw();
}
