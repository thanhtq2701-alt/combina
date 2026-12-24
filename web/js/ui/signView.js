import { ceiling, explore, flipLine, lineSums, negatives, randomGrid, total } from '../puzzles/signs.js';
import { btn, clear, field, h, noteBox, press, selectBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { climbChart } from './climbChart.js';
import { keepFocus } from './keys.js';
import { topMark } from './redPen.js';

/** @typedef {import('../puzzles/signs.js').Line} Line */

/** Bảng đầu tiên: đi khéo thì 3 bước, kéo dài được tới 19 bước (tests/signs.test.js kiểm). */
export const FIRST_GRID = [
  [-6, 2, -9, -2],
  [-6, -2, -9, 8],
  [-7, -9, 9, -8],
  [-6, 6, 5, -3],
];

/** Dấu trừ dài cho dễ đọc. @param {number} x */
const show = (x) => (x < 0 ? `−${-x}` : String(x));

/** @param {number} x @param {boolean} [flipped] */
const cell = (x, flipped) => h('td', { class: cls(x < 0 ? 'neg' : 'pos', flipped && 'flipped') }, show(x));

/** Hình bảng số, không có nút. @param {number[][]} g */
export const signTable = (g) => h('table', { class: 'signs' }, h('tbody', {}, ...g.map((row) => h('tr', {}, ...row.map((x) => cell(x))))));

/** Trò đổi dấu: bấm tổng âm ở rìa để đổi dấu cả hàng hoặc cột đó. @param {HTMLElement} root */
export function mountSigns(root) {
  let start = FIRST_GRID;
  let g = start;
  /** Tổng cả bảng lúc đầu và sau từng bước. */
  let totals = [total(g)];
  let showTotals = false;
  /** @type {Line | null} */
  let tip = null;

  let size = start.length;
  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board sign-board' });
  const history = h('div', {});
  const note = noteBox();
  const totalBtn = btn(tr('Hiện tổng cả bảng'), () => ((showTotals = !showTotals), draw()), 'ghost');
  clear(
    root,
    h('div', { class: 'controls' }, field(tr('Bảng'), selectBox([3, 4, 5, 6, 7, 8], size, (n) => ((size = n), fresh()), tr('Kích thước bảng'), (n) => `${n}×${n}`))),
    status,
    board,
    h('div', { class: 'actions' }, btn(tr('Máy xét hết'), () => ask(), 'ghost'), btn(tr('Làm lại'), () => reset(), 'ghost'), btn(tr('Bảng khác'), () => fresh(), 'ghost'), totalBtn),
    note,
    history,
  );

  function fresh() {
    start = randomGrid(size);
    reset();
  }

  function reset() {
    g = start;
    totals = [total(g)];
    tip = null;
    clear(note);
    draw();
  }

  function ask() {
    const e = explore(g);
    tip = e.first;
    clear(
      note,
      tip
        ? tr('Từ đây, đi cách nào cũng phải dừng: ít nhất {min} bước, nhiều nhất {max} bước. Tổng viền đậm là bước đầu của một cách nhanh nhất.', { min: e.min, max: e.max })
        : tr('Không còn hàng hay cột nào có tổng âm.'),
    );
    draw();
  }

  /** @param {Line} line */
  function flip(line) {
    g = flipLine(g, line);
    totals.push(total(g));
    tip = null;
    clear(note);
    draw(line);
  }

  /** @param {Line} line @param {number} sum */
  function sumButton(line, sum) {
    const vars = { i: line.i + 1, s: show(sum) };
    const label = line.kind === 'row' ? tr('Hàng {i}, tổng {s}: đổi dấu', vars) : tr('Cột {i}, tổng {s}: đổi dấu', vars);
    const good = tip?.kind === line.kind && tip.i === line.i;
    return h(
      'button',
      {
        type: 'button',
        class: cls('sum-btn', sum < 0 && 'neg', good && 'good'),
        'data-k': `${line.kind}-${line.i}`,
        disabled: sum >= 0,
        'aria-label': good ? [label, tr('Máy gợi ý bước này.')].join('. ') : label,
        onclick: () => flip(line),
      },
      show(sum),
    );
  }

  /** So số bước đã đi với cách nhanh nhất và lâu nhất từ bảng lúc đầu. @param {number} steps */
  function compare(steps) {
    const { min, max } = explore(start);
    if (steps === min) return topMark(tr('Không thể dừng sớm hơn.'));
    if (steps === max) return topMark(tr('Không thể kéo dài hơn.'));
    return h('span', {}, tr('Từ cùng bảng này còn cách dừng sớm hơn, và cả cách kéo dài hơn.'));
  }

  /** @param {Line} [flipped] hàng hoặc cột vừa đổi dấu */
  function draw(flipped) {
    const { rows, cols } = lineSums(g);
    const steps = totals.length - 1;
    const done = negatives(g).length === 0;
    clear(
      status,
      h('strong', { class: done ? 'ok' : '' }, done ? tr('Dừng sau {n} bước: mọi hàng, mọi cột đều có tổng không âm.', { n: steps }) : tr('Số bước: {n}.', { n: steps })),
      done ? compare(steps) : h('span', {}, tr('Bấm một tổng âm ở rìa để đổi dấu cả hàng hoặc cột đó. Thử kết thúc thật nhanh, rồi thử kéo thật dài.')),
    );
    const scroll = board.scrollLeft;
    const isFlipped = (/** @type {number} */ r, /** @type {number} */ c) => flipped && (flipped.kind === 'row' ? r : c) === flipped.i;
    keepFocus(board, () =>
      clear(
        board,
        h(
          'table',
          { class: 'signs' },
          h(
            'tbody',
            {},
            ...g.map((row, r) => h('tr', {}, ...row.map((x, c) => cell(x, isFlipped(r, c))), h('td', { class: 'row-sum' }, sumButton({ kind: 'row', i: r }, rows[r])))),
            h('tr', {}, ...cols.map((v, i) => h('td', {}, sumButton({ kind: 'col', i }, v)))),
          ),
        ),
      ),
    );
    board.scrollLeft = scroll;
    press(totalBtn, showTotals);
    const max = ceiling(g);
    clear(
      history,
      showTotals ? climbChart(totals, max, show, board.clientWidth) : null,
      showTotals ? h('p', { class: 'src' }, tr('Tổng cả bảng qua từng bước: {list}. Tổng này không thể vượt quá {max}, là tổng các số khi bỏ hết dấu trừ.', { list: totals.map(show).join(' → '), max })) : null,
    );
  }
  draw();
}
