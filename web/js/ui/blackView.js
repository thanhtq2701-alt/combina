import { NEED, around, broken, firstWrong, fullest, gridOf, open, whites, withBlack } from '../puzzles/blacks.js';
import { btn, clear, field, h, noteBox, press, s, segmented, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, focusBoard, keepFocus } from './keys.js';
import { blockLines, drawOverlay, CELL } from './numberGrid.js';
import { topMark } from './redPen.js';

/** @typedef {import('../puzzles/blacks.js').Grid} Grid */

/**
 * Bảng ô đen trắng n × n.
 * @param {Grid} g @param {number} n
 * @param {{ hint?: number, clash?: number, scale?: number, onPress?: (i: number) => void }} [o] hint: ô máy chỉ; clash: ô đen sẽ thiếu ô trắng
 */
export function blackSvg(g, n, { hint = -1, clash = -1, scale = 1, onPress } = {}) {
  const svg = svgBox('svg', n * CELL, n * CELL, scale, { class: 'blacks', role: onPress ? 'group' : 'img', 'aria-label': tr('Bảng {rows}×{cols}', { rows: n, cols: n }) });
  g.forEach((x, i) => {
    const [r, c] = [Math.floor(i / n), i % n];
    const cell = s(
      'g',
      { class: cls('bcell', x ? 'black' : 'white', i === hint && 'good', i === clash && 'clash'), 'data-k': `b${i}`, 'data-r': r, 'data-c': c },
      s('rect', { x: c * CELL + 3, y: r * CELL + 3, width: CELL - 6, height: CELL - 6, rx: 9 }),
    );
    if (onPress) clickable(cell, tr('Hàng {r}, cột {c}: {color}', { r: r + 1, c: c + 1, color: x ? tr('đen') : tr('trắng') }), () => onPress(i));
    svg.append(cell);
  });
  svg.append(s('g', { class: 'overlay' }));
  return onPress ? arrowKeys(svg) : svg;
}

/**
 * Câu đố: tô đen thật nhiều ô, ô đen nào cũng phải kề ít nhất ba ô trắng. Hết chỗ tô mà chưa đạt mức nhiều nhất,
 * hoặc khi người chơi nhờ chấm, thì máy khoanh ô đen đầu tiên làm mất cách đạt mức đó.
 * @param {HTMLElement} root @param {{ n: number, sizes: readonly number[] }} opt
 */
export function mountBlacks(root, opt) {
  let n = opt.n;
  /** Mức nhiều nhất của cỡ bảng này. */
  let most = 0;
  /** Các ô đen, theo thứ tự tô. @type {number[]} */
  let order = [];
  let hint = -1;
  let helped = false;
  let blocks = false;
  let asked = false;
  /** Ô vừa bấm mà không tô được; -1 là không có. */
  let refused = -1;

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const blockNote = h('p', { class: 'src', 'aria-live': 'polite' });
  const note = noteBox();
  const again = h('div', { class: 'actions' });
  const tipBtn = btn(tr('Máy chỉ một ô'), () => tip(), 'ghost');
  const checkBtn = btn(tr('Nhờ máy chấm'), () => (settle(), (asked = true), draw()), 'ghost');
  const undoBtn = btn(tr('Lùi một bước'), () => set(order.slice(0, -1)), 'ghost');
  const blockBtn = btn(tr('Chia khối 2×2'), () => ((blocks = !blocks), draw()), 'ghost');
  clear(
    root,
    h('div', { class: 'controls' }, field(tr('Kích thước bảng'), segmented(opt.sizes.map((x) => [String(x), `${x}×${x}`]), String(n), (v) => ((n = Number(v)), restart()), tr('Kích thước bảng')))),
    status,
    board,
    blockNote,
    note,
    again,
    h('div', { class: 'actions' }, tipBtn, checkBtn, undoBtn, btn(tr('Làm lại'), () => restart(), 'ghost'), blockBtn),
  );

  function restart() {
    most = fullest(gridOf([], n), n).count;
    helped = false;
    set([]);
  }

  /** @param {number[]} blacks */
  function set(blacks) {
    order = blacks;
    settle();
    draw();
  }

  /** Bỏ lời chỉ dẫn của thế cũ. */
  function settle() {
    hint = refused = -1;
    asked = false;
  }

  const grid = () => gridOf(order, n);

  /** @param {number} i */
  function tap(i) {
    if (order.includes(i)) set(order.filter((x) => x !== i));
    else if (open(grid(), n).includes(i)) set([...order, i]);
    else {
      settle();
      refused = i;
      draw();
    }
  }

  function tip() {
    settle();
    const g = grid();
    const best = fullest(g, n);
    if (best.count === most) {
      hint = best.grid.findIndex((x, i) => x && !g[i]);
      helped = true;
    } else asked = true;
    draw();
  }

  /** Vì sao ô vừa bấm không tô đen được, và ô đen nào sẽ thiếu ô trắng. @param {Grid} g */
  function whyNot(g) {
    if (refused < 0) return { clash: -1, why: null };
    const k = whites(g, n, refused);
    if (k < NEED) return { clash: -1, why: around(n, refused).length < NEED ? tr('Ô ở góc chỉ có hai ô kề, nên không tô đen được.') : tr('Ô này chỉ kề {k} ô trắng, nên không tô đen được.', { k }) };
    const clash = broken(withBlack(g, refused), n)[0];
    return { clash, why: tr('Tô ô này thì ô đen viền đứt chỉ còn kề {k} ô trắng.', { k: whites(withBlack(g, refused), n, clash) }) };
  }

  function draw() {
    const g = grid();
    const k = order.length;
    const win = k === most;
    const stuck = !win && !open(g, n).length;
    const wrong = stuck || asked ? firstWrong(order, n) : -1;
    const { clash, why } = whyNot(g);
    clear(
      status,
      h('strong', { class: win ? 'ok' : stuck ? 'bad' : '' }, win ? tr('Không thể nhiều hơn! Số ô đen: {k}.', { k }) : stuck ? tr('Hết chỗ tô. Số ô đen: {k}.', { k }) : tr('Số ô đen: {k}.', { k })),
      h('span', {}, win ? (helped ? tr('Lần này có máy giúp. Bấm "Làm lại" để tự thử.') : null) : stuck ? tr('Có cách tô được {most} ô.', { most }) : tr('Ô đen nào cũng phải kề ít nhất ba ô trắng. Bấm một ô để tô đen, bấm lại để xoá.')),
      win && !helped ? topMark(tr('Bạn đã tô được nhiều ô nhất.')) : null,
    );
    keepFocus(board, () => {
      const svg = blackSvg(g, n, { hint, clash, onPress: tap });
      clear(board, h('div', { class: 'pic' }, svg));
      drawOverlay(svg, n, order[wrong] ?? -1, blocks ? [blockLines(n, CELL)] : []);
    });
    press(blockBtn, blocks);
    const b = Math.floor(n / 2) ** 2;
    clear(
      blockNote,
      !blocks
        ? null
        : n % 2
          ? tr('Khối 2×2 nào có nhiều nhất mấy ô đen? Số khối: {b}. Còn thừa hàng cuối và cột cuối, ở đó hai ô đen không thể liền nhau.', { b })
          : tr('Khối 2×2 nào có nhiều nhất mấy ô đen? Số khối: {b}.', { b }),
    );
    tipBtn.disabled = win;
    checkBtn.disabled = win || !k;
    undoBtn.disabled = !k;
    const at = { r: Math.floor((order[wrong] ?? 0) / n) + 1, c: ((order[wrong] ?? 0) % n) + 1 };
    clear(
      note,
      wrong >= 0
        ? tr('Ô sai đầu tiên là ô ở hàng {r}, cột {c}, máy đã khoanh đỏ. Trước khi tô ô đó, vẫn còn cách đạt mức nhiều nhất.', at)
        : hint >= 0
          ? tr('Tô ô viền đậm.')
          : (why ?? (asked ? tr('Tới đây bạn chưa sai ô nào.') : null)),
    );
    clear(
      again,
      wrong >= 0
        ? btn(tr('Xoá từ ô bị khoanh'), () => {
            set(order.slice(0, wrong));
            focusBoard(board);
          })
        : null,
    );
  }

  restart();
}
