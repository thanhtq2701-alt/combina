import { countingBound, emptyGrid, findRects, searchFree } from '../puzzles/rectangle.js';
import { clear, field, h, s, segmented, svgBox } from '../lib/dom.js';
import { clickable } from './boards.js';
import { tr } from '../lib/i18n.js';

/** @typedef {import('../puzzles/rectangle.js').Grid} Grid */

/** Tên màu lấy qua tr() lúc vẽ, để đổi ngôn ngữ là đổi theo. */
export const COLORS = [
  { name: () => tr('Đỏ'), short: () => tr('Đ'), cls: 'c0' },
  { name: () => tr('Vàng'), short: () => tr('V'), cls: 'c1' },
  { name: () => tr('Xanh'), short: () => tr('X'), cls: 'c2' },
];

const CELL = 30;

/**
 * Hình bảng tô màu; tô viền một hình chữ nhật nếu có.
 * @param {Grid} g @param {{ rect?: import('../puzzles/rectangle.js').Rect, onCell?: (r: number, c: number) => void }} [o]
 */
export function gridSvg(g, o = {}) {
  const rows = g.length;
  const cols = g[0].length;
  const svg = svgBox('svg', cols * CELL + 2, rows * CELL + 2, Math.min(2, 15 / cols), { class: 'colorgrid', role: 'group', 'aria-label': tr('Bảng {rows}×{cols}', { rows, cols }) });
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = g[r][c];
      const cell = s(
        'g',
        { class: `gcell ${x >= 0 ? COLORS[x].cls : 'blank'}` },
        s('rect', { x: c * CELL + 1, y: r * CELL + 1, width: CELL, height: CELL }),
        x >= 0 && cols <= 12 ? s('text', { x: c * CELL + 1 + CELL / 2, y: r * CELL + CELL / 2 + 6 }, COLORS[x].short()) : null,
      );
      if (o.onCell) {
        const fn = o.onCell;
        clickable(cell, tr('Ô hàng {r}, cột {c}: {color}', { r: r + 1, c: c + 1, color: x >= 0 ? COLORS[x].name() : tr('chưa tô') }), () => fn(r, c));
      }
      svg.append(cell);
    }
  if (o.rect) {
    const { r1, r2, c1, c2 } = o.rect;
    svg.append(
      s('rect', { x: c1 * CELL + 1 + CELL / 2, y: r1 * CELL + 1 + CELL / 2, width: (c2 - c1) * CELL, height: (r2 - r1) * CELL, class: 'found' }),
    );
    for (const [r, c] of [[r1, c1], [r1, c2], [r2, c1], [r2, c2]])
      svg.append(s('rect', { x: c * CELL + 3, y: r * CELL + 3, width: CELL - 4, height: CELL - 4, class: 'corner' }));
  }
  return svg;
}

/** @param {number} x */
const pairs = (x) => (x * (x - 1)) / 2;

/**
 * Câu đố: tô bảng n×n bằng ba màu, cố tránh hình chữ nhật có bốn góc cùng màu.
 * @param {HTMLElement} root @param {{ size: number }} opt
 */
export function mountRectPuzzle(root, opt) {
  let size = opt.size;
  let color = 0;
  let grid = emptyGrid(size, size);
  let which = 0;

  const sizeSel = h('select', { 'aria-label': tr('Kích thước bảng') });
  for (let n = 3; n <= 12; n++) sizeSel.append(h('option', { value: n, selected: n === size }, `${n}×${n}`));
  sizeSel.addEventListener('change', () => {
    size = Number(sizeSel.value);
    grid = emptyGrid(size, size);
    draw();
  });
  const pal = segmented(
    /** @type {[string, string][]} */ (COLORS.map((c, i) => [String(i), c.name()])),
    '0',
    (v) => (color = Number(v)),
  );
  const note = h('p', { class: 'hint', 'aria-live': 'polite' });
  const controls = h(
    'div',
    { class: 'controls' },
    field(tr('Bảng'), sizeSel),
    field(tr('Màu đang tô'), pal),
    h('button', { type: 'button', class: 'btn ghost', onclick: () => ((grid = grid.map((row) => row.map(() => Math.floor(Math.random() * 3)))), draw()) }, tr('Tô ngẫu nhiên')),
    h('button', { type: 'button', class: 'btn ghost', onclick: () => ((grid = emptyGrid(size, size)), draw()) }, tr('Xoá')),
    h('button', { type: 'button', class: 'btn', onclick: () => machineTry() }, tr('Máy thử tô tránh')),
  );
  const boardBox = h('div', { class: 'board' });
  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const count = h('div', { class: 'counting' });
  clear(root, controls, boardBox, status, note, count);

  function machineTry() {
    const b = countingBound(size, size, 3);
    if (b.forced) {
      note.textContent = tr('Không cần thử: với bảng {n}×{n}, lập luận đếm bên dưới đã chứng minh luôn có hình chữ nhật cùng màu.', { n: size });
      return;
    }
    const res = searchFree(size, size, 3);
    if (res.grid) {
      grid = res.grid;
      note.textContent = tr('Máy tìm được một cách tô {n}×{n} không có hình chữ nhật nào cùng màu.', { n: size });
      draw();
    } else
      note.textContent = res.exhausted
        ? tr('Máy đã thử hết: bảng {n}×{n} không tô tránh được.', { n: size })
        : tr('Máy dừng sau 200 000 bước mà chưa tìm thấy cách tô. Như vậy chưa kết luận được gì: có thể vẫn tồn tại cách tô.');
  }

  function draw() {
    const rects = findRects(grid, 500);
    which = Math.min(which, Math.max(0, rects.length - 1));
    clear(
      boardBox,
      h(
        'div',
        { class: 'pic' },
        gridSvg(grid, {
          rect: rects[which],
          onCell: (r, c) => {
            grid[r][c] = grid[r][c] === color ? -1 : color;
            note.textContent = '';
            draw();
          },
        }),
      ),
    );
    const filled = grid.flat().filter((x) => x >= 0).length;
    clear(
      status,
      rects.length
        ? h(
            'p',
            { class: 'bad' },
            rects.length >= 500
              ? tr('Có ít nhất 500 hình chữ nhật bốn góc cùng màu. Đang tô viền hình thứ {i}.', { i: which + 1 })
              : tr('Có {n} hình chữ nhật bốn góc cùng màu. Đang tô viền hình thứ {i}.', { n: rects.length, i: which + 1 }),
            ' ',
            rects.length > 1 ? h('button', { type: 'button', class: 'btn ghost', onclick: () => ((which = (which + 1) % rects.length), draw()) }, tr('Hình tiếp')) : null,
          )
        : h('p', { class: filled === size * size ? 'ok' : '' }, filled === size * size ? tr('Tô kín bảng mà không có hình chữ nhật cùng màu nào!') : tr('Chưa có hình chữ nhật cùng màu. Đã tô {k}/{all} ô.', { k: filled, all: size * size })),
    );
    const b = countingBound(size, size, 3);
    const rowPairs = pairs(size);
    const live = COLORS.map((c, i) => {
      const perCol = Array.from({ length: size }, (_, col) => grid.filter((row) => row[col] === i).length);
      return h('li', {}, tr('{color}: {cells} ô, {pairs} cặp cùng cột', { color: c.name(), cells: perCol.reduce((a, x) => a + x, 0), pairs: perCol.reduce((a, x) => a + pairs(x), 0) }));
    });
    clear(
      count,
      h('h3', {}, tr('Đếm cặp')),
      h('p', {}, tr('Mỗi cặp ô cùng màu nằm cùng một cột ứng với một cặp hàng. Bảng có {rp} cặp hàng. Nếu một màu có nhiều hơn {rp} cặp thì hai cặp trùng hàng, và bốn ô đó là bốn góc một hình chữ nhật.', { rp: rowPairs })),
      h('ul', {}, ...live),
      h(
        'p',
        { class: b.forced ? 'ok' : '' },
        tr('Bảng {n}×{n}: có một màu chiếm ít nhất {T} ô, nên màu đó có ít nhất {mp} cặp cùng cột.', { n: size, T: b.T, mp: b.minPairs }),
        ' ',
        b.forced
          ? tr('{mp} > {rp}: luôn có hình chữ nhật, tô kiểu gì cũng vậy.', { mp: b.minPairs, rp: rowPairs })
          : tr('{mp} ≤ {rp}: lập luận này không đủ để kết luận ở kích thước này.', { mp: b.minPairs, rp: rowPairs }),
      ),
    );
  }
  draw();
}
