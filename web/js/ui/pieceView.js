import { counts, isWhite, legal, piecePuzzle } from '../puzzles/pieces.js';
import { range } from '../games/pile.js';
import { btn, clear, field, h, noteBox, press, s, segmented, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, focusBoard, keepFocus } from './keys.js';
import { CELL, drawOverlay } from './numberGrid.js';
import { topMark } from './redPen.js';

/** Số quân cờ trong đề. */
const ALL = 32;

/**
 * Bàn cờ n × n, tô ô trắng ô đen như bàn cờ vua. Chấm nhỏ đánh dấu ô đặt được.
 * @param {number[]} cells các ô đã có quân @param {number} n
 * @param {{ moves?: number[], hint?: number, tally?: boolean, onPress?: (i: number) => void }} [o] tally: ghi số quân ở mép phải và mép dưới, tô đậm số lẻ
 */
export function pieceSvg(cells, n, { moves = [], hint = -1, tally = false, onPress } = {}) {
  const size = n * CELL + (tally ? CELL * 0.6 : 0);
  const svg = svgBox('svg', size, size, 1, { class: 'pieces', role: onPress ? 'group' : 'img', 'aria-label': tr('Bàn cờ {n}×{n}, số quân: {k}', { n, k: cells.length }) });
  for (const i of range(0, n * n - 1)) {
    const [r, c] = [Math.floor(i / n), i % n];
    const [x, y] = [(c + 0.5) * CELL, (r + 0.5) * CELL];
    const [taken, can] = [cells.includes(i), moves.includes(i)];
    const g = s(
      'g',
      { class: cls('sq', isWhite(n, i) ? 'light' : 'dark', i === hint && 'good', i === cells[cells.length - 1] && 'last'), 'data-k': `s${i}`, 'data-r': r, 'data-c': c },
      s('rect', { x: x - CELL / 2 + 1, y: y - CELL / 2 + 1, width: CELL - 2, height: CELL - 2, rx: 5 }),
      taken ? pawn(x, y) : can ? s('circle', { cx: x, cy: y, r: 7, class: 'free' }) : null,
    );
    if (onPress) {
      const at = { r: r + 1, c: c + 1 };
      clickable(g, taken ? tr('Hàng {r}, cột {c}: có quân', at) : can ? tr('Hàng {r}, cột {c}: đặt được', at) : tr('Hàng {r}, cột {c}: không đặt được', at), () => onPress(i));
      if (!can) g.setAttribute('aria-disabled', 'true');
    }
    svg.append(g);
  }
  if (tally) {
    const { rows, cols } = counts(cells, n);
    const edge = n * CELL + CELL * 0.3;
    /** @param {number} k @param {number} x @param {number} y */
    const label = (k, x, y) => s('text', { x, y: y + 8, class: cls('tally', k % 2 === 1 && 'odd') }, k);
    svg.append(...rows.map((k, r) => label(k, edge, (r + 0.5) * CELL)), ...cols.map((k, c) => label(k, (c + 0.5) * CELL, edge)));
  }
  svg.append(s('g', { class: 'overlay' }));
  return onPress ? arrowKeys(svg) : svg;
}

/** Quân tốt, tâm ở (x, y). @param {number} x @param {number} y */
const pawn = (x, y) =>
  s('g', { class: 'pawn' }, s('path', { d: `M${x - 17} ${y + 23}q-1 -7 5 -9q7 -5 7 -15h10q0 10 7 15q6 2 5 9z` }), s('rect', { x: x - 10, y: y - 5, width: 20, height: 5, rx: 2.5 }), s('circle', { cx: x, cy: y - 13, r: 9 }));

/**
 * Đặt quân cờ theo luật chẵn. Bàn lẻ: làm sao để hết ô hợp lệ sớm nhất. Bàn 8 × 8: đặt kín 32 ô trắng.
 * Hết chỗ mà chưa đạt đích, hoặc khi người chơi nhờ chấm, thì máy khoanh quân đầu tiên làm mất đường tới đích.
 * @param {HTMLElement} root @param {{ n: number, sizes: readonly number[] }} opt
 */
export function mountPieces(root, opt) {
  let n = opt.n;
  let game = piecePuzzle(n);
  /** Các ô đã đặt quân, theo thứ tự. @type {number[]} */
  let cells = [];
  let hint = -1;
  let helped = false;
  let tally = false;
  let asked = false;
  /** Ô vừa bấm mà không đặt được; -1 là không có. */
  let refused = -1;

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const tallyNote = h('p', { class: 'src', 'aria-live': 'polite' });
  const note = noteBox();
  const again = h('div', { class: 'actions' });
  const tipBtn = btn(tr('Máy chỉ một ô'), () => tip(), 'ghost');
  const checkBtn = btn(tr('Nhờ máy chấm'), () => (settle(), (asked = true), draw()), 'ghost');
  const undoBtn = btn(tr('Lùi một bước'), () => set(cells.slice(0, -1)), 'ghost');
  const tallyBtn = btn(tr('Đếm quân từng hàng, từng cột'), () => ((tally = !tally), draw()), 'ghost');
  clear(
    root,
    h('div', { class: 'controls' }, field(tr('Bàn cờ'), segmented(opt.sizes.map((x) => [String(x), `${x}×${x}`]), String(n), (v) => ((n = Number(v)), restart()), tr('Bàn cờ')))),
    status,
    board,
    tallyNote,
    note,
    again,
    h('div', { class: 'actions' }, tipBtn, checkBtn, undoBtn, btn(tr('Làm lại'), () => restart(), 'ghost'), tallyBtn),
  );

  function restart() {
    game = piecePuzzle(n);
    helped = false;
    set([]);
  }

  /** @param {number[]} next */
  function set(next) {
    cells = next;
    settle();
    draw();
  }

  /** Bỏ lời chỉ dẫn của thế cũ. */
  function settle() {
    hint = refused = -1;
    asked = false;
  }

  /** @param {number} i */
  function tap(i) {
    if (cells.includes(i)) return;
    if (game.moves(cells).includes(i)) return set([...cells, i]);
    settle();
    refused = i;
    draw();
  }

  function tip() {
    settle();
    hint = game.next(cells) ?? -1;
    if (hint >= 0) helped = true;
    else asked = true;
    draw();
  }

  /** Vì sao ô vừa bấm không đặt được. */
  function whyNot() {
    if (refused < 0) return null;
    if (legal(cells, n).includes(refused)) return tr('Ở bàn này chỉ đặt quân vào ô trắng.');
    const { rows, cols } = counts(cells, n);
    return tr('Ô này không hợp lệ: số quân cùng hàng là {a}, cùng cột là {b}, cộng lại là số lẻ.', { a: rows[Math.floor(refused / n)], b: cols[refused % n] });
  }

  function draw() {
    const k = cells.length;
    const moves = game.moves(cells);
    const over = !moves.length;
    const win = over && k === game.goal;
    const wrong = (over && !win) || asked ? game.firstWrong(cells) : -1;
    const aim = game.early ? tr('Mỗi lần đặt một quân vào ô có chấm. Làm sao để hết ô có chấm thật sớm?') : tr('Mỗi lần đặt một quân vào ô có chấm. Hãy đặt kín 32 ô trắng.');
    clear(
      status,
      h(
        'strong',
        { class: win ? 'ok' : over ? 'bad' : '' },
        win
          ? game.early ? tr('Kẹt sớm nhất có thể! Số quân: {k}.', { k }) : tr('Kín 32 ô trắng!')
          : over ? tr('Hết ô đặt được. Số quân: {k}.', { k }) : tr('Số quân đã đặt: {k}.', { k }),
      ),
      h(
        'span',
        {},
        !over
          ? aim
          : win
            ? [n === 7 ? tr('Vậy ở bàn 7×7 không chắc đặt được hết {all} quân.', { all: ALL }) : null, helped ? tr('Lần này có máy giúp. Bấm "Làm lại" để tự thử.') : null].filter(Boolean).join(' ')
            : game.early ? tr('Có cách kẹt sớm hơn, chỉ với {goal} quân.', { goal: game.goal }) : tr('Còn ô trắng bỏ trống mà không đặt được nữa.'),
      ),
      win && !helped ? topMark(game.early ? tr('Không thể kẹt sớm hơn.') : tr('Không đặt sai quân nào.')) : null,
    );
    keepFocus(board, () => {
      const svg = pieceSvg(cells, n, { moves, hint, tally, onPress: over ? undefined : tap });
      clear(board, h('div', { class: 'pic' }, svg));
      drawOverlay(svg, n, cells[wrong] ?? -1);
    });
    press(tallyBtn, tally);
    const { rows, cols } = counts(cells, n);
    const odd = (/** @type {number[]} */ xs) => xs.filter((x) => x % 2).length;
    clear(tallyNote, tally ? tr('Số hàng có lẻ quân: {a}. Số cột có lẻ quân: {b}. Đặt thêm quân rồi so hai số này.', { a: odd(rows), b: odd(cols) }) : null);
    tipBtn.disabled = over;
    checkBtn.disabled = over || !k;
    undoBtn.disabled = !k;
    const at = { k: wrong + 1, r: Math.floor((cells[wrong] ?? 0) / n) + 1, c: ((cells[wrong] ?? 0) % n) + 1 };
    clear(
      note,
      wrong >= 0
        ? tr('Quân sai đầu tiên là quân thứ {k}, ở hàng {r}, cột {c}, máy đã khoanh đỏ. Trước khi đặt quân đó, vẫn còn đường tới đích.', at)
        : hint >= 0 ? tr('Đặt quân vào ô viền đậm.') : (whyNot() ?? (asked ? tr('Tới đây bạn chưa đặt sai quân nào.') : null)),
    );
    clear(
      again,
      wrong >= 0
        ? btn(tr('Đi lại từ quân thứ {k}', { k: wrong + 1 }), () => {
            set(cells.slice(0, wrong));
            focusBoard(board);
          })
        : null,
    );
  }

  restart();
}
