import { countingBound, emptyGrid, findRects, freeGrid, largestFirst } from '../puzzles/rectangle.js';
import { btn, clear, field, h, noteBox, press, s, segmented, selectBox, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { arrowKeys, keepFocus } from './keys.js';
import { topMark } from './redPen.js';

/** @typedef {import('../puzzles/rectangle.js').Grid} Grid */
/** @typedef {import('../puzzles/rectangle.js').Rect} Rect */

/** Tên màu lấy qua tr() lúc vẽ, để đổi ngôn ngữ là đổi theo. */
export const COLORS = [
  { name: () => tr('Đỏ'), short: () => tr('Đ'), cls: 'c0' },
  { name: () => tr('Vàng'), short: () => tr('V'), cls: 'c1' },
  { name: () => tr('Xanh'), short: () => tr('X'), cls: 'c2' },
];

const CELL = 40;

/** Mặc cho một ô màu của nó. @param {Element} g @param {number} x số thứ tự màu, -1 là chưa tô */
function dress(g, x) {
  g.setAttribute('class', `gcell ${x >= 0 ? COLORS[x].cls : 'blank'}`);
  const label = g.querySelector('text');
  if (label) label.textContent = x >= 0 ? COLORS[x].short() : '';
}

/** Khung nét đứt nối bốn góc cùng màu. @param {Rect | undefined} rect */
function outline(rect) {
  if (!rect) return [];
  const { r1, r2, c1, c2 } = rect;
  const mid = (/** @type {number} */ i) => i * CELL + CELL / 2;
  return [
    s('rect', { x: mid(c1), y: mid(r1), width: mid(c2) - mid(c1), height: mid(r2) - mid(r1), class: 'found' }),
    ...[[r1, c1], [r1, c2], [r2, c1], [r2, c2]].map(([r, c]) => s('rect', { x: c * CELL + 3, y: r * CELL + 3, width: CELL - 6, height: CELL - 6, rx: 5, class: 'corner' })),
  ];
}

/** Hình bảng tô màu; khoanh một hình chữ nhật nếu có. @param {Grid} g @param {Rect} [rect] */
export function gridSvg(g, rect) {
  const rows = g.length;
  const cols = g[0].length;
  const svg = svgBox('svg', cols * CELL, rows * CELL, Math.min(1.6, 12 / cols), { class: 'colorgrid', role: 'group', 'aria-label': tr('Bảng {rows}×{cols}', { rows, cols }) });
  g.forEach((row, r) =>
    row.forEach((x, c) => {
      const cell = s('g', { 'data-r': r, 'data-c': c }, s('rect', { x: c * CELL + 1, y: r * CELL + 1, width: CELL - 2, height: CELL - 2, rx: 5 }), s('text', { x: c * CELL + CELL / 2, y: r * CELL + CELL / 2 + 6 }));
      dress(cell, x);
      svg.append(cell);
    }),
  );
  svg.append(s('g', { class: 'overlay' }, ...outline(rect)));
  return svg;
}

/** @param {number} x */
const pairs = (x) => (x * (x - 1)) / 2;

/** Xáo một danh sách. @template T @param {T[]} xs @returns {T[]} */
const shuffle = (xs) => xs.map((x) => ({ x, k: Math.random() })).sort((a, b) => a.k - b.k).map(({ x }) => x);

/**
 * Câu đố: tô kín bảng n×n bằng ba màu, tránh hình chữ nhật có bốn góc cùng màu.
 * @param {HTMLElement} root @param {{ size: number }} opt
 */
export function mountRectPuzzle(root, opt) {
  let size = opt.size;
  let color = 0;
  let grid = emptyGrid(size, size);
  let which = 0;
  let counting = false;
  /** Màu đang quét khi giữ chuột hoặc ngón tay; null là không quét. @type {number | null} */
  let brush = null;
  /** Ô vừa chạm ngón tay và chỗ chạm, chưa tô: người dùng có thể chỉ định kéo trang. @type {(Spot & { x: number, y: number }) | null} */
  let touched = null;
  let svg = gridSvg(grid);

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board paintable' });
  const note = noteBox();
  const count = h('div', { class: 'counting' });
  const countBtn = btn(tr('Đếm cặp cùng màu'), () => ((counting = !counting), draw()), 'ghost');
  clear(
    root,
    h(
      'div',
      { class: 'controls' },
      field(tr('Bảng'), selectBox([3, 4, 5, 6, 7, 8, 9, 10, 11, 12], size, (n) => ((size = n), start(emptyGrid(n, n))), tr('Kích thước bảng'), (n) => `${n}×${n}`)),
      field(tr('Màu đang tô'), segmented(COLORS.map((c, i) => [String(i), c.name()]), '0', (v) => (color = Number(v)), tr('Màu đang tô'))),
    ),
    status,
    board,
    h(
      'div',
      { class: 'actions' },
      btn(tr('Máy tô tránh'), () => machine(), 'ghost'),
      btn(tr('Tô ngẫu nhiên'), () => start(grid.map((row) => row.map(() => Math.floor(Math.random() * 3)))), 'ghost'),
      btn(tr('Xoá'), () => start(emptyGrid(size, size)), 'ghost'),
      countBtn,
    ),
    note,
    count,
  );

  /** Vào một bảng mới. @param {Grid} g */
  function start(g) {
    grid = g;
    which = 0;
    clear(note);
    svg = gridSvg(grid);
    svg.querySelectorAll('.gcell').forEach((cell) => {
      cell.setAttribute('tabindex', '-1');
      cell.setAttribute('role', 'button');
      relabel(cell);
    });
    svg.addEventListener('pointerdown', (ev) => {
      const e = /** @type {PointerEvent} */ (ev);
      const at = cellUnder(e);
      if (!at || e.button) return; // chỉ chuột trái, ngón tay hoặc đầu bút
      svg.setPointerCapture(e.pointerId);
      brush = grid[at.r][at.c] === color ? -1 : color;
      if (e.pointerType === 'touch') touched = { ...at, x: e.clientX, y: e.clientY };
      else paint(at, brush);
    });
    svg.addEventListener('pointermove', (ev) => {
      const e = /** @type {PointerEvent} */ (ev);
      const at = brush === null ? null : cellUnder(e);
      if (!at || at.el === touched?.el) return;
      // Ngón tay đi dọc nhiều hơn đi ngang là đang kéo trang; trình duyệt sẽ giành cú chạm này ngay sau đó.
      if (touched && Math.abs(e.clientY - touched.y) >= Math.abs(e.clientX - touched.x)) return;
      paintTouched();
      if (brush !== null) paint(at, brush);
    });
    svg.addEventListener('pointerup', () => {
      paintTouched();
      brush = null;
    });
    // Trình duyệt đã dùng cú chạm này để kéo trang.
    svg.addEventListener('pointercancel', () => (brush = touched = null));
    // Trình đọc màn hình gửi click không kèm con trỏ (detail = 0); click thật thì pointerdown đã xử lí.
    svg.addEventListener('click', (e) => {
      const at = spot(/** @type {Element} */ (e.target));
      if (at && /** @type {MouseEvent} */ (e).detail === 0) toggle(at);
    });
    svg.addEventListener('keydown', (e) => {
      const { key } = /** @type {KeyboardEvent} */ (e);
      const at = spot(document.activeElement);
      if (!at) return;
      if (key === 'Enter' || key === ' ') toggle(at);
      else if (/^[1-3]$/.test(key)) paint(at, Number(key) - 1);
      else if (key === 'Backspace' || key === 'Delete') paint(at, -1);
      else return;
      e.preventDefault();
    });
    clear(board, h('div', { class: 'pic' }, arrowKeys(svg)));
    draw();
  }

  /** @typedef {{ r: number, c: number, el: Element }} Spot */
  /** @param {Element | null} el @returns {Spot | null} */
  const spot = (el) => {
    const cell = el?.closest('.gcell');
    return cell && svg.contains(cell) ? { r: Number(cell.getAttribute('data-r')), c: Number(cell.getAttribute('data-c')), el: cell } : null;
  };
  /** @param {PointerEvent} e */
  const cellUnder = (e) => spot(document.elementFromPoint(e.clientX, e.clientY));
  /** @param {Spot} at */
  const toggle = (at) => paint(at, grid[at.r][at.c] === color ? -1 : color);

  function paintTouched() {
    if (touched && brush !== null) paint(touched, brush);
    touched = null;
  }

  /** @param {Element} cell */
  function relabel(cell) {
    const [r, c] = [Number(cell.getAttribute('data-r')), Number(cell.getAttribute('data-c'))];
    const x = grid[r][c];
    cell.setAttribute('aria-label', tr('Ô hàng {r}, cột {c}: {color}', { r: r + 1, c: c + 1, color: x >= 0 ? COLORS[x].name() : tr('chưa tô') }));
  }

  /** @param {Spot} at @param {number} x */
  function paint({ r, c, el }, x) {
    if (grid[r][c] === x) return;
    grid[r][c] = x;
    dress(el, x);
    relabel(el);
    which = 0;
    clear(note);
    draw();
  }

  function machine() {
    const free = freeGrid(size);
    if (!free) {
      clear(note, tr('Không có cách nào: với bảng {n}×{n}, đếm số cặp ô cùng màu cho thấy luôn có hình chữ nhật cùng màu. Bấm "Đếm cặp cùng màu" để xem.', { n: size }));
      return;
    }
    // Đổi chỗ hàng, đổi chỗ cột, đổi tên màu đều không sinh ra hình chữ nhật mới, nên mỗi lần bấm là một cách tô khác.
    const [rows, cols] = [shuffle(free.map((_, i) => i)), shuffle(free.map((_, i) => i))];
    const hue = shuffle([0, 1, 2]);
    start(rows.map((r) => cols.map((c) => hue[free[r][c]])));
    clear(note, tr('Một cách tô bảng {n}×{n} không có hình chữ nhật nào cùng màu. Bấm lần nữa để xem cách khác.', { n: size }));
  }

  /** Vẽ lại mọi thứ quanh bảng; các ô tự đổi màu trong paint(). */
  function draw() {
    const rects = largestFirst(findRects(grid, 500));
    const filled = grid.flat().filter((x) => x >= 0).length;
    const all = size * size;
    const won = !rects.length && filled === all;
    svg.querySelector('.overlay')?.replaceChildren(...outline(rects[which]));
    keepFocus(status, () =>
      clear(
        status,
        h('strong', { class: rects.length ? 'bad' : won ? 'ok' : '' }, rects.length ? tr('Có hình chữ nhật bốn góc cùng màu.') : won ? tr('Tô kín bảng mà không có hình chữ nhật cùng màu nào!') : tr('Tô kín bảng, tránh bốn ô cùng màu ở bốn góc một hình chữ nhật.')),
        h(
          'span',
          {},
          tr('Đã tô {k}/{all} ô.', { k: filled, all }),
          ' ',
          rects.length ? (rects.length >= 500 ? tr('Có ít nhất 500 hình, đang khoanh hình thứ {i}.', { i: which + 1 }) : tr('Số hình: {n}, đang khoanh hình thứ {i}.', { n: rects.length, i: which + 1 })) : null,
        ),
        rects.length > 1 ? btn(tr('Hình tiếp'), () => ((which = (which + 1) % rects.length), draw()), 'ghost', { 'data-k': 'next' }) : null,
        won ? topMark(size < 10 ? tr('Thử bảng lớn hơn: tránh được tới cỡ nào?') : tr('Đây là bảng vuông lớn nhất còn tô tránh được.')) : null,
      ),
    );
    press(countBtn, counting);
    clear(count, counting ? countingView() : null);
  }

  /** Lập luận đếm: mỗi màu một thanh, vạch đứng là số cặp hàng. Thanh nào vượt vạch thì chắc chắn có hình chữ nhật. */
  function countingView() {
    const b = countingBound(size, size, 3);
    const mine = COLORS.map((_, i) => Array.from({ length: size }, (_, col) => grid.filter((row) => row[col] === i).length).reduce((sum, k) => sum + pairs(k), 0));
    const scale = Math.max(...mine, b.rowPairs * 1.25);
    const at = (/** @type {number} */ v) => `${(100 * v) / scale}%`;
    // Dấu cách không ngắt dòng: "42 ≤ 45" luôn nằm trên một dòng.
    const sizes = `${b.minPairs}\u00a0${b.forced ? '>' : '≤'}\u00a0${b.rowPairs}`;
    return h(
      'div',
      {},
      h('p', {}, tr('Hai ô cùng màu trong một cột nằm trên một cặp hàng. Bảng chỉ có {rp} cặp hàng, nên màu nào có nhiều hơn {rp} cặp như vậy thì có hai cặp trùng hàng. Bốn ô đó là bốn góc một hình chữ nhật.', { rp: b.rowPairs })),
      h(
        'ul',
        { class: 'bars', vars: { '--limit': at(b.rowPairs) } },
        ...mine.map((v, i) => h('li', {}, h('span', { class: 'bar-name' }, COLORS[i].name()), h('span', { class: 'track' }, h('span', { class: `bar ${COLORS[i].cls}`, vars: { '--w': at(v) } })), h('b', {}, v))),
        h('li', { class: 'limit' }, h('span', {}), h('span', { class: 'track' }, h('span', { class: 'limit-name' }, tr('{rp} cặp hàng', { rp: b.rowPairs }))), h('b', {})),
      ),
      h(
        'p',
        {},
        tr('Khi tô kín bảng {n}×{n}, có một màu chiếm ít nhất {T} ô, nên màu đó có ít nhất {mp} cặp cùng cột.', { n: size, T: b.T, mp: b.minPairs }),
        ' ',
        h('strong', {}, b.forced ? tr('{sizes}: luôn có hình chữ nhật, tô kiểu gì cũng vậy.', { sizes }) : tr('{sizes}: cách đếm này không cấm được, và đúng là vẫn tô tránh được.', { sizes })),
      ),
    );
  }

  start(grid);
}
