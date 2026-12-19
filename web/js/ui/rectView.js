import { countingBound, emptyGrid, findRects, searchFree } from '../puzzles/rectangle.js';
import { clear, field, h, s, segmented, svgBox } from '../lib/dom.js';
import { clickable } from './boards.js';

/** @typedef {import('../puzzles/rectangle.js').Grid} Grid */

export const COLORS = [
  { name: 'Đỏ', short: 'Đ', cls: 'c0' },
  { name: 'Vàng', short: 'V', cls: 'c1' },
  { name: 'Xanh', short: 'X', cls: 'c2' },
];

const CELL = 30;

/**
 * Hình bảng tô màu; tô viền một hình chữ nhật nếu có.
 * @param {Grid} g @param {{ rect?: import('../puzzles/rectangle.js').Rect, onCell?: (r: number, c: number) => void }} [o]
 */
export function gridSvg(g, o = {}) {
  const rows = g.length;
  const cols = g[0].length;
  const svg = svgBox('svg', cols * CELL + 2, rows * CELL + 2, Math.min(2, 15 / cols), { class: 'colorgrid', role: 'group', 'aria-label': `Bảng ${rows}×${cols}` });
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = g[r][c];
      const cell = s(
        'g',
        { class: `gcell ${x >= 0 ? COLORS[x].cls : 'blank'}` },
        s('rect', { x: c * CELL + 1, y: r * CELL + 1, width: CELL, height: CELL }),
        x >= 0 && cols <= 12 ? s('text', { x: c * CELL + 1 + CELL / 2, y: r * CELL + CELL / 2 + 6 }, COLORS[x].short) : null,
      );
      if (o.onCell) {
        const fn = o.onCell;
        clickable(cell, `Ô hàng ${r + 1}, cột ${c + 1}: ${x >= 0 ? COLORS[x].name : 'chưa tô'}`, () => fn(r, c));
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

  const sizeSel = h('select', { 'aria-label': 'Kích thước bảng' });
  for (let n = 3; n <= 12; n++) sizeSel.append(h('option', { value: n, selected: n === size }, `${n}×${n}`));
  sizeSel.addEventListener('change', () => {
    size = Number(sizeSel.value);
    grid = emptyGrid(size, size);
    draw();
  });
  const pal = segmented(
    /** @type {[string, string][]} */ (COLORS.map((c, i) => [String(i), c.name])),
    '0',
    (v) => (color = Number(v)),
  );
  const note = h('p', { class: 'hint', 'aria-live': 'polite' });
  const controls = h(
    'div',
    { class: 'controls' },
    field('Bảng', sizeSel),
    field('Màu đang tô', pal),
    h('button', { type: 'button', class: 'btn ghost', onclick: () => ((grid = grid.map((row) => row.map(() => Math.floor(Math.random() * 3)))), draw()) }, 'Tô ngẫu nhiên'),
    h('button', { type: 'button', class: 'btn ghost', onclick: () => ((grid = emptyGrid(size, size)), draw()) }, 'Xoá'),
    h('button', { type: 'button', class: 'btn', onclick: () => machineTry() }, 'Máy thử tô tránh'),
  );
  const boardBox = h('div', { class: 'board' });
  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const count = h('div', { class: 'counting' });
  clear(root, controls, boardBox, status, note, count);

  function machineTry() {
    const b = countingBound(size, size, 3);
    if (b.forced) {
      note.textContent = `Không cần thử: với bảng ${size}×${size}, lập luận đếm bên dưới đã chứng minh luôn có hình chữ nhật cùng màu.`;
      return;
    }
    const res = searchFree(size, size, 3);
    if (res.grid) {
      grid = res.grid;
      note.textContent = `Máy tìm được một cách tô ${size}×${size} không có hình chữ nhật nào cùng màu.`;
      draw();
    } else
      note.textContent = res.exhausted
        ? `Máy đã thử hết: bảng ${size}×${size} không tô tránh được.`
        : `Máy dừng sau 200 000 bước mà chưa tìm thấy cách tô. Như vậy chưa kết luận được gì: có thể vẫn tồn tại cách tô.`;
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
            `Có ${rects.length >= 500 ? 'ít nhất 500' : rects.length} hình chữ nhật bốn góc cùng màu. Đang tô viền hình thứ ${which + 1}. `,
            rects.length > 1 ? h('button', { type: 'button', class: 'btn ghost', onclick: () => ((which = (which + 1) % rects.length), draw()) }, 'Hình tiếp') : null,
          )
        : h('p', { class: filled === size * size ? 'ok' : '' }, filled === size * size ? 'Tô kín bảng mà không có hình chữ nhật cùng màu nào!' : `Chưa có hình chữ nhật cùng màu. Đã tô ${filled}/${size * size} ô.`),
    );
    const b = countingBound(size, size, 3);
    const rowPairs = pairs(size);
    const live = COLORS.map((c, i) => {
      const perCol = Array.from({ length: size }, (_, col) => grid.filter((row) => row[col] === i).length);
      return h('li', {}, `${c.name}: ${perCol.reduce((a, x) => a + x, 0)} ô, ${perCol.reduce((a, x) => a + pairs(x), 0)} cặp cùng cột`);
    });
    clear(
      count,
      h('h3', {}, 'Đếm cặp'),
      h('p', {}, `Mỗi cặp ô cùng màu nằm cùng một cột ứng với một cặp hàng. Bảng có ${rowPairs} cặp hàng. Nếu một màu có nhiều hơn ${rowPairs} cặp thì hai cặp trùng hàng, và bốn ô đó là bốn góc một hình chữ nhật.`),
      h('ul', {}, ...live),
      h(
        'p',
        { class: b.forced ? 'ok' : '' },
        `Bảng ${size}×${size}: có một màu chiếm ít nhất ${b.T} ô, nên màu đó có ít nhất ${b.minPairs} cặp cùng cột. `,
        b.forced
          ? `${b.minPairs} > ${rowPairs}: luôn có hình chữ nhật, tô kiểu gì cũng vậy.`
          : `${b.minPairs} ≤ ${rowPairs}: lập luận này không đủ để kết luận ở kích thước này.`,
      ),
    );
  }
  draw();
}
