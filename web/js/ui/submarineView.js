import { range } from '../games/pile.js';
import { allCells, has, hunt, miss, seaOf, shade, size } from '../puzzles/submarine.js';
import { btn, clear, field, h, noteBox, numberInput, press, s, segmented, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, focusBoard, keepFocus, scroller } from './keys.js';
import { penCircle, topMark, writeWhenSeen } from './redPen.js';

/** @typedef {import('../puzzles/submarine.js').Sea} Sea */
/** @typedef {import('../puzzles/submarine.js').Cell} Cell */

const CELL = 64;

/** Bóng tàu quanh tâm (x, y): thân, đài chỉ huy, kính tiềm vọng, hai cửa sổ. @param {number} x @param {number} y */
const submarine = (x, y) =>
  s(
    'g',
    { class: 'sub' },
    s('path', { d: `M${x - 6} ${y - 4}v-9h7v-6h6v3h-3v3h4v9z` }),
    s('ellipse', { cx: x, cy: y + 4, rx: 20, ry: 10 }),
    s('path', { d: `M${x - 17} ${y + 4}l-7 -6v12z` }),
    ...[-6, 6].map((d) => s('circle', { cx: x + d, cy: y + 4, r: 2.6 })),
  );

/**
 * Bản đồ 2 × m: ô có bóng tàu là ô tàu còn có thể đang ở.
 * @param {number} m @param {Sea} sea
 * @param {{ picked?: Sea, hint?: Sea, before?: Sea, circled?: Sea, chess?: boolean, tall?: boolean, scale?: number, onPress?: (cell: Cell) => void }} [o]
 *   before: các ô có thể ở lượt trước, để chỗ trốn mới nổi lên; circled: các ô khoanh đỏ; chess: tô bàn cờ; tall: dựng đứng bảng cho màn hình hẹp
 */
export function seaMap(m, sea, { picked = [0, 0], hint = [0, 0], before, circled = [0, 0], chess, tall, scale = 1, onPress } = {}) {
  const [cols, rows] = tall ? [2, m] : [m, 2];
  const svg = svgBox('svg', cols * CELL, rows * CELL, scale, { class: 'sea-map', role: onPress ? 'group' : 'img', 'aria-label': tr('Bảng 2×{m}. Số ô tàu có thể đang ở: {n}.', { m, n: size(sea) }) });
  /** @type {Element[]} */
  const rings = [];
  for (const cell of allCells(m)) {
    const [row, col] = tall ? [cell.c, cell.r] : [cell.r, cell.c];
    const [x, y] = [(col + 0.5) * CELL, (row + 0.5) * CELL];
    const here = has(sea, cell);
    const g = s(
      'g',
      { class: cls('sea', chess && shade(cell) === 1 && 'dark', has(hint, cell) && 'good', has(picked, cell) && 'picked', before && here && !has(before, cell) && 'arriving'), 'data-k': `sea-${cell.r}-${cell.c}`, 'data-r': row, 'data-c': col },
      s('rect', { x: x - CELL / 2 + 4, y: y - CELL / 2 + 4, width: CELL - 8, height: CELL - 8, rx: 10, class: 'water' }),
      here ? submarine(x + 2, y + 1) : null,
    );
    if (onPress) {
      const at = { r: cell.r + 1, c: cell.c + 1 };
      clickable(g, here ? tr('Hàng {r}, cột {c}: tàu có thể ở đây', at) : tr('Hàng {r}, cột {c}: không có tàu', at), () => onPress(cell));
      if (here) press(/** @type {HTMLElement} */ (/** @type {unknown} */ (g)), has(picked, cell));
      else g.setAttribute('aria-disabled', 'true');
    }
    svg.append(g);
    if (has(circled, cell)) rings.push(penCircle(x, y, 26, 24));
  }
  svg.append(...rings);
  return onPress ? arrowKeys(svg) : svg;
}

/**
 * Trò tìm tàu: mỗi lượt hỏi k ô, máy (vai An) luôn trả lời "không" khi còn chỗ trốn.
 * Bắt được tàu mà chậm hơn cách nhanh nhất thì máy khoanh lượt hỏi đầu tiên làm mất cách nhanh nhất.
 * @param {HTMLElement} root @param {{ m: number, k: number, most: { m: number, k: number }, exam: readonly { name: string, m: number, k: number }[] }} opt
 */
export function mountSubmarine(root, opt) {
  let { m, k } = opt;
  let game = hunt(m, k);
  /** @type {Sea[]} */
  let asks = [];
  /** @type {Cell[]} */
  let picked = [];
  /** @type {Sea | undefined} */
  let hint;
  let helped = false;
  let chess = false;
  /** Vừa bấm một ô chắc chắn không có tàu. */
  let empty = false;

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const note = noteBox();
  const review = h('div', { class: 'hunt-review' });
  const sizes = h('div', { class: 'field-row' });
  const askBtn = btn('', () => ask());
  const tipBtn = btn(tr('Máy chỉ lượt này'), () => ((hint = game.best(now())), (picked = []), (helped = true), draw()), 'ghost');
  const undoBtn = btn(tr('Lùi một lượt'), () => goTo(asks.length - 1), 'ghost');
  const chessBtn = btn(tr('Tô bàn cờ'), () => ((chess = !chess), draw()), 'ghost');
  const narrow = matchMedia('(max-width: 640px)');
  narrow.addEventListener('change', () => root.isConnected && draw());

  clear(
    root,
    h('div', { class: 'controls' }, sizes, h('div', { class: 'actions' }, ...opt.exam.map((x) => btn(tr('Đề thi, câu {name}: k = {k}', x), () => (set(x.m, x.k), showSizes()), 'ghost')))),
    status,
    h('div', { class: 'hunt-ask' }, board, askBtn),
    h('p', { class: 'src' }, tr('Bóng tàu đánh dấu những ô tàu còn có thể đang ở. Máy đóng vai An và trốn giỏi hết mức: hễ còn chỗ trốn thì câu trả lời luôn là không.')),
    h('div', { class: 'actions' }, tipBtn, undoBtn, btn(tr('Làm lại'), () => set(m, k), 'ghost'), chessBtn),
    note,
    review,
    h('section', { class: 'explore' }, h('h2', {}, tr('Nhanh nhất là mấy lượt?')), turnTable(opt)),
  );

  /** Đổi cỡ bảng, đổi số ô mỗi lượt, hoặc chơi lại từ đầu. @param {number} m2 @param {number} k2 */
  function set(m2, k2) {
    [m, k] = [m2, k2];
    game = hunt(m, k);
    helped = false;
    goTo(0);
  }

  function showSizes() {
    clear(
      sizes,
      field(tr('Số cột'), numberInput(m, 3, opt.most.m, (v) => set(v, k), tr('Số cột'))),
      field(tr('Số ô hỏi mỗi lượt (k)'), segmented(range(2, opt.most.k).map((x) => [String(x), String(x)]), String(k), (v) => set(m, Number(v)), tr('Số ô hỏi mỗi lượt (k)'))),
    );
  }

  /** Quay về lúc đã hỏi n lượt. @param {number} n */
  function goTo(n) {
    asks = asks.slice(0, n);
    settle();
    draw();
  }

  function settle() {
    picked = [];
    hint = undefined;
    empty = false;
  }

  /** Các ô tàu có thể ở sau n lượt hỏi trượt. @returns {Sea} */
  const after = (n = asks.length) => asks.slice(0, n).reduce((sea, a) => miss(m, sea, a), game.start);
  /** Đã hỏi trúng mọi chỗ trốn: lượt cuối phủ kín các ô còn lại. */
  const caught = () => asks.length > 0 && size(after()) === 0;
  const now = () => after();
  /** Số ô phải chọn ở lượt này. */
  const need = () => Math.min(k, size(now()));

  /** @param {Cell} cell */
  function tap(cell) {
    const at = picked.findIndex((x) => x.r === cell.r && x.c === cell.c);
    empty = !has(now(), cell);
    if (at >= 0) picked.splice(at, 1);
    else if (!empty && picked.length < need()) picked.push(cell);
    draw();
  }

  function ask() {
    asks = [...asks, seaOf(picked)];
    settle();
    draw(true);
    if (!caught()) focusBoard(board);
  }

  /** @param {boolean} [fresh] vừa hỏi xong một lượt */
  function draw(fresh = false) {
    const sea = now();
    const win = caught();
    const n = asks.length;
    const least = game.least(game.start);
    const wrong = win ? game.firstWrong(asks) : -1;
    clear(
      status,
      h('strong', { class: win ? 'ok' : '' }, win ? tr('Bắt được tàu! Số lượt: {n}.', { n }) : tr('Lượt {n}.', { n: n + 1 })),
      h(
        'span',
        {},
        win
          ? helped ? tr('Lần này có máy giúp. Bấm "Làm lại" để tự thử.') : wrong >= 0 ? tr('Cách nhanh nhất chỉ mất {least} lượt.', { least }) : null
          : [n ? tr('Lượt vừa rồi hỏi không trúng, và tàu đã đi thêm một bước.') : tr('Tàu có thể ở bất kì ô nào.'), tr('Số ô tàu có thể đang ở: {n}.', { n: size(sea) })].join(' '),
      ),
      win && !helped && wrong < 0 ? topMark(tr('Không có cách nào chắc chắn nhanh hơn.')) : null,
    );
    // Bắt được rồi thì vẽ lượt hỏi cuối cùng, khi tàu hết đường trốn.
    const shown = win ? after(n - 1) : sea;
    const tall = narrow.matches && m > 7;
    keepFocus(board, () =>
      clear(board, h('div', { class: 'pic' }, seaMap(m, shown, { picked: win ? asks[n - 1] : seaOf(picked), hint, before: fresh && !win ? after(n - 1) : undefined, chess, tall, onPress: win ? undefined : tap }))),
    );
    askBtn.textContent = tr('Hỏi các ô đã chọn: {a}/{b}', { a: picked.length, b: need() });
    askBtn.hidden = win;
    askBtn.disabled = picked.length !== need();
    tipBtn.disabled = win;
    undoBtn.disabled = !n;
    press(chessBtn, chess);
    clear(
      note,
      hint
        ? tr('Hỏi các ô viền đậm.')
        : empty
          ? tr('Ô này chắc chắn không có tàu, khỏi hỏi.')
          : chess
            ? tr('Hai ô chung cạnh luôn khác màu, nên cứ sau mỗi lượt tàu lại đổi màu ô.')
            : null,
    );
    clear(review, ...(wrong >= 0 && !helped ? firstSlow(wrong) : []));
  }

  /** Hình lúc trước lượt hỏi đầu tiên làm mất cách nhanh nhất, các ô đã hỏi được khoanh đỏ. @param {number} i */
  function firstSlow(i) {
    const sea = after(i);
    return [
      h(
        'p',
        {},
        h('strong', {}, tr('Lượt hỏi đầu tiên chưa tốt là lượt {i}.', { i: i + 1 })),
        ' ',
        tr('Trước lượt đó, cách nhanh nhất còn cần {a} lượt. Sau lượt đó vẫn cần {b} lượt nữa, nên lượt này không giúp được gì. Các ô bạn đã hỏi được khoanh đỏ.', { a: game.least(sea), b: game.least(after(i + 1)) }),
      ),
      writeWhenSeen(h('div', { class: 'pic' }, seaMap(m, sea, { circled: asks[i], chess, scale: 0.75 }))),
      h('p', { class: 'actions' }, btn(tr('Đi lại từ lượt {i}', { i: i + 1 }), () => {
        goTo(i);
        focusBoard(board);
      })),
    ];
  }

  showSizes();
  draw();
}

/**
 * Bảng số lượt ít nhất với mọi cỡ bảng nhỏ, nằm sau một nút để người chơi tự tìm trước.
 * @param {{ most: { m: number, k: number }, exam: readonly { m: number, k: number }[] }} opt
 */
function turnTable({ most, exam }) {
  const columns = range(3, most.m);
  const table = () =>
    h(
      'table',
      { class: 'turn-table' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, tr('Số cột')), ...columns.map((m) => h('th', { scope: 'col' }, m)))),
      h(
        'tbody',
        {},
        ...range(2, most.k).map((k) =>
          h('tr', {}, h('th', { scope: 'row' }, `k = ${k}`), ...columns.map((m) => {
            const game = hunt(m, k);
            return h('td', { class: cls(exam.some((x) => x.m === m && x.k === k) && 'exam') }, game.least(game.start));
          })),
        ),
      ),
    );
  const box = h('div', { hidden: true });
  const show = btn(tr('Hiện số lượt ít nhất'), () => {
    if (!box.firstChild) box.append(scroller(table()), h('p', { class: 'src' }, tr('Hai ô có viền là hai câu của đề.')));
    box.hidden = !box.hidden;
    press(show, !box.hidden);
  }, 'ghost');
  press(show, false);
  return h('div', { class: 'table-view' }, h('p', {}, tr('Máy xét hết mọi cách hỏi để biết ít nhất phải mất mấy lượt mới chắc chắn bắt được tàu. Thử tự tìm trước khi xem.')), h('p', { class: 'actions' }, show), box);
}
