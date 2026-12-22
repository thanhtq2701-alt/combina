import { ceiling, explore, flipLine, lineSums, negatives, randomGrid, total } from '../puzzles/signs.js';
import { clear, field, h } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';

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

/** @param {number} x */
const cell = (x) => h('td', { class: x < 0 ? 'neg' : 'pos' }, show(x));

/** Hình bảng số, không có nút. @param {number[][]} g */
export const signTable = (g) => h('table', { class: 'signs' }, h('tbody', {}, ...g.map((row) => h('tr', {}, ...row.map(cell)))));

/** Trò đổi dấu: bấm tổng âm ở rìa để đổi dấu cả hàng hoặc cột đó. @param {HTMLElement} root */
export function mountSigns(root) {
  let start = FIRST_GRID;
  let g = start;
  /** Tổng cả bảng lúc đầu và sau từng bước. */
  let totals = [total(g)];
  let showTotals = false;
  /** @type {Line | null} */
  let tip = null;

  const sizeSel = h('select', { 'aria-label': tr('Kích thước bảng') });
  for (let n = 3; n <= 8; n++) sizeSel.append(h('option', { value: n, selected: n === start.length }, `${n}×${n}`));
  sizeSel.addEventListener('change', () => fresh());
  const status = h('p', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board sign-board' });
  const history = h('p', { class: 'src' });
  const note = h('p', { class: 'hint', 'aria-live': 'polite' });
  const totalBtn = h('button', { type: 'button', class: 'btn ghost', onclick: () => ((showTotals = !showTotals), draw()) }, tr('Hiện tổng cả bảng'));
  clear(
    root,
    h(
      'div',
      { class: 'controls' },
      field(tr('Bảng'), sizeSel),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => fresh() }, tr('Bảng khác')),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => reset() }, tr('Làm lại')),
      totalBtn,
      h('button', { type: 'button', class: 'btn', onclick: () => ask() }, tr('Máy xét hết')),
    ),
    h('p', {}, tr('Thử thách: từ cùng một bảng, hãy kết thúc nhanh nhất có thể, rồi thử kéo dài lâu nhất có thể.')),
    status,
    board,
    history,
    note,
  );

  function fresh() {
    start = randomGrid(Number(sizeSel.value));
    reset();
  }

  function reset() {
    g = start;
    totals = [total(g)];
    tip = null;
    note.textContent = '';
    draw();
  }

  function ask() {
    const e = explore(g);
    tip = e.first;
    note.textContent = tip
      ? tr('Từ đây, đi cách nào cũng phải dừng: ít nhất {min} bước, nhiều nhất {max} bước. Tổng viền đậm là bước đầu của một cách nhanh nhất.', { min: e.min, max: e.max })
      : tr('Không còn hàng hay cột nào có tổng âm.');
    draw();
  }

  /** @param {Line} line */
  function flip(line) {
    g = flipLine(g, line);
    totals.push(total(g));
    tip = null;
    note.textContent = '';
    draw();
  }

  /** @param {Line} line @param {number} sum */
  function sumButton(line, sum) {
    const vars = { i: line.i + 1, s: show(sum) };
    const hot = tip?.kind === line.kind && tip.i === line.i;
    return h(
      'button',
      {
        type: 'button',
        class: `sum-btn${sum < 0 ? ' neg' : ''}${hot ? ' good' : ''}`,
        disabled: sum >= 0,
        'aria-label': line.kind === 'row' ? tr('Hàng {i}, tổng {s}: đổi dấu', vars) : tr('Cột {i}, tổng {s}: đổi dấu', vars),
        onclick: () => flip(line),
      },
      show(sum),
    );
  }

  function draw() {
    const { rows, cols } = lineSums(g);
    const steps = totals.length - 1;
    const done = negatives(g).length === 0;
    status.className = `status${done ? ' ok' : ''}`;
    status.textContent = done
      ? tr('Dừng sau {n} bước: mọi hàng, mọi cột đều có tổng không âm.', { n: steps })
      : tr('Số bước: {n}. Bấm một tổng âm ở rìa để đổi dấu cả hàng hoặc cột đó.', { n: steps });
    const scroll = board.scrollLeft;
    clear(
      board,
      h(
        'table',
        { class: 'signs' },
        h(
          'tbody',
          {},
          ...g.map((row, i) => h('tr', {}, ...row.map(cell), h('td', { class: 'row-sum' }, sumButton({ kind: 'row', i }, rows[i])))),
          h('tr', {}, ...cols.map((v, i) => h('td', {}, sumButton({ kind: 'col', i }, v)))),
        ),
      ),
    );
    board.scrollLeft = scroll;
    totalBtn.setAttribute('aria-pressed', String(showTotals));
    history.textContent = showTotals
      ? tr('Tổng cả bảng qua từng bước: {list}. Tổng này không thể vượt quá {max}, là tổng các số khi bỏ hết dấu trừ.', { list: totals.map(show).join(' → '), max: ceiling(g) })
      : '';
  }
  draw();
}
