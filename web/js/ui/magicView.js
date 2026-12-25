import { LINES, MIDDLE, isMagic, lineSums, magicPuzzle, squareOf, top } from '../puzzles/magic.js';
import { range } from '../games/pile.js';
import { btn, clear, field, h, noteBox, numberInput, press, s, segmented, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, focusBoard, keepFocus } from './keys.js';
import { CELL, drawOverlay } from './numberGrid.js';
import { topMark } from './redPen.js';

/** @typedef {import('../puzzles/magic.js').Square} Square */
/** @typedef {import('../puzzles/magic.js').Entry} Entry */

const SIDE = 3 * CELL;
/** Lề trái, phải và dưới, chỗ ghi tổng của từng đường. */
const EDGE = 58;
/** Chỗ ghi tổng của từng đường, cùng thứ tự với LINES. */
const SUM_AT = [...[0, 1, 2].map((r) => [SIDE + EDGE / 2, (r + 0.5) * CELL]), ...[0, 1, 2].map((c) => [(c + 0.5) * CELL, SIDE + EDGE / 2]), [SIDE + EDGE / 2, SIDE + EDGE / 2], [-EDGE / 2, SIDE + EDGE / 2]];

/**
 * Bảng 3 × 3 kèm tổng của tám đường: hàng ở mép phải, cột ở mép dưới, đường chéo ở hai góc dưới.
 * @param {Square} g @param {number} n tổng cần đạt; 0 là không ghi tổng
 * @param {{ pen?: number, hint?: number, circled?: number, middle?: boolean, scale?: number, onPress?: (i: number) => void }} [o] middle: vẽ bốn đường qua ô giữa
 */
export function magicSvg(g, n, { pen = 0, hint = -1, circled = -1, middle = false, scale = 1, onPress } = {}) {
  const [w, hgt] = n ? [SIDE + 2 * EDGE, SIDE + EDGE] : [SIDE, SIDE];
  const inner = s('g', n ? { transform: `translate(${EDGE} 0)` } : {});
  const svg = svgBox('svg', w, hgt, scale, { class: 'magic', role: onPress ? 'group' : 'img', 'aria-label': tr('Bảng {rows}×{cols}', { rows: 3, cols: 3 }) }, inner);
  g.forEach((x, i) => {
    const [r, c] = [Math.floor(i / 3), i % 3];
    const cell = s(
      'g',
      { class: cls('tcell', !x && 'blank', x > 0 && x === pen && 'same', i === hint && 'must'), 'data-k': `m${i}`, 'data-r': r, 'data-c': c },
      s('rect', { x: c * CELL + 3, y: r * CELL + 3, width: CELL - 6, height: CELL - 6, rx: 9 }),
      x ? s('text', { x: (c + 0.5) * CELL, y: (r + 0.5) * CELL + 9 }, x) : null,
    );
    const at = { r: r + 1, c: c + 1, x };
    if (onPress) clickable(cell, x ? tr('Số {x}, hàng {r}, cột {c}', at) : tr('Ô trống, hàng {r}, cột {c}', at), () => onPress(i));
    inner.append(cell);
  });
  if (n)
    lineSums(g).forEach(({ sum, full }, k) => {
      const [x, y] = SUM_AT[k];
      inner.append(s('text', { x, y: y + 6, class: cls('line-sum', full && (sum === n ? 'right' : 'wrong')) }, sum ? `${sum}${full ? (sum === n ? ' ✓' : ' ✗') : ''}` : '·'));
    });
  inner.append(s('g', { class: 'overlay' }));
  const through = LINES.filter((l) => l.includes(MIDDLE)).map(([a, , b]) => {
    /** @param {number} i */
    const mid = (i) => `${((i % 3) + 0.5) * CELL} ${(Math.floor(i / 3) + 0.5) * CELL}`;
    return `M${mid(a)}L${mid(b)}`;
  });
  drawOverlay(svg, 3, circled, middle ? [s('path', { class: 'through', d: through.join('') })] : []);
  return onPress ? arrowKeys(svg) : svg;
}

/**
 * Điền ma phương 3 × 3 với tổng n tự chọn. Mỗi số chỉ dùng một lần, nên điền lại một số là chuyển nó sang ô khác.
 * Kín bảng mà sai, hoặc khi người chơi nhờ chấm, thì máy khoanh số đầu tiên làm mất đường tới đích.
 * @param {HTMLElement} root @param {{ n: number, least: number, most: number }} opt
 */
export function mountMagic(root, opt) {
  let n = opt.n;
  let puzzle = magicPuzzle(n);
  /** Các số đã điền, theo thứ tự. @type {Entry[]} */
  let entries = [];
  /** Số đang cầm. */
  let pen = 1;
  let hint = -1;
  let helped = false;
  let middle = false;
  let asked = false;
  /** Vừa cộng 1 vào mọi ô. */
  let shifted = false;

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const controls = h('div', { class: 'controls' });
  const board = h('div', { class: 'board' });
  const trayBox = h('div', { class: 'tray-box' });
  const middleNote = h('p', { class: 'src', 'aria-live': 'polite' });
  const note = noteBox();
  const again = h('div', { class: 'actions' });
  const tipBtn = btn(tr('Máy chỉ một ô'), () => tip(), 'ghost');
  const checkBtn = btn(tr('Nhờ máy chấm'), () => (settle(), (asked = true), draw()), 'ghost');
  const undoBtn = btn(tr('Lùi một bước'), () => set(entries.slice(0, -1)), 'ghost');
  const middleBtn = btn(tr('Bốn đường qua ô giữa'), () => ((middle = !middle), draw()), 'ghost');
  let tray = segmented(/** @type {[string, string][]} */ ([]), '1', () => {}, tr('Số đang điền'));
  clear(root, controls, status, board, trayBox, middleNote, note, again, h('div', { class: 'actions' }, tipBtn, checkBtn, undoBtn, btn(tr('Làm lại'), () => restart(), 'ghost'), middleBtn));

  /** Ô chọn tổng; dựng lại khi tổng đổi mà không phải do người chơi gõ. */
  const showControls = () => clear(controls, field(tr('Tổng n'), numberInput(n, opt.least, opt.most, (v) => ((n = v), restart()), tr('Tổng n'))));

  function showTray() {
    tray = segmented(range(1, top(n)).map((x) => /** @type {[string, string]} */ ([String(x), String(x)])), String(pen), (v) => ((pen = Number(v)), draw()), tr('Số đang điền'));
    tray.className = 'tray';
    clear(trayBox, h('span', { class: 'field-name' }, tr('Chọn số, rồi bấm vào ô')), tray);
  }

  function restart() {
    puzzle = magicPuzzle(n);
    helped = false;
    pen = Math.min(pen, top(n));
    showTray();
    set([]);
  }

  /** @param {Entry[]} next */
  function set(next) {
    entries = next;
    settle();
    draw();
  }

  /** Bỏ lời chỉ dẫn của thế cũ. */
  function settle() {
    hint = -1;
    asked = shifted = false;
  }

  /** Điền số đang cầm vào ô i; ô đang có chính số đó thì xoá. @param {number} i */
  function tap(i) {
    const same = entries.some(([j, x]) => j === i && x === pen);
    const rest = entries.filter(([j, x]) => j !== i && x !== pen);
    set(same ? rest : [...rest, [i, pen]]);
  }

  function tip() {
    settle();
    const next = puzzle.next(squareOf(entries));
    if (next) {
      [hint, pen] = next;
      tray.set(String(pen));
      helped = true;
    } else asked = true;
    draw();
  }

  /** Cộng 1 vào mọi ô của bảng đã đúng: thành bảng đúng với tổng n + 3. */
  function shift() {
    n += 3;
    const next = entries.map(([i, x]) => /** @type {Entry} */ ([i, x + 1]));
    showControls();
    restart();
    set(next);
    helped = shifted = true;
    draw();
    focusBoard(board);
  }

  function draw() {
    const g = squareOf(entries);
    const k = entries.length;
    const full = k === 9;
    const win = isMagic(g, n);
    const judge = (full && !win) || asked;
    const wrong = judge ? puzzle.firstWrong(entries) : -1;
    const bad = lineSums(g).filter((l) => l.full && l.sum !== n).length;
    clear(
      status,
      h('strong', { class: win ? 'ok' : full ? 'bad' : '' }, win ? tr('Đúng rồi! Cả tám tổng đều bằng {n}.', { n }) : full ? tr('Kín bảng rồi, nhưng còn tổng khác {n}. Số tổng sai: {bad}.', { n, bad }) : tr('Ô trống: {k}.', { k: 9 - k })),
      h(
        'span',
        {},
        win
          ? shifted ? tr('Cộng 1 vào mỗi ô thì tổng nào cũng tăng 3.') : helped ? tr('Lần này có máy giúp. Bấm "Làm lại" để tự thử.') : null
          : tr('Điền chín số khác nhau sao cho mỗi hàng, mỗi cột và mỗi đường chéo đều có tổng {n}.', { n }),
      ),
      win && !helped ? topMark(tr('Bạn đã tự điền được cả bảng.')) : null,
    );
    keepFocus(board, () => clear(board, h('div', { class: 'pic' }, magicSvg(g, n, { pen, hint, circled: entries[wrong]?.[0] ?? -1, middle, scale: 1.2, onPress: tap }))));
    const used = new Set(g);
    tray.querySelectorAll('button').forEach((b, i) => b.classList.toggle('used', used.has(i + 1)));
    press(middleBtn, middle);
    clear(middleNote, middle ? tr('Cộng tổng của bốn đường: 4 × {n} = {a}. Cộng cả bảng: 3 × {n} = {b}. Ô nào bị bốn đường đếm nhiều hơn một lần?', { n, a: 4 * n, b: 3 * n }) : null);
    tipBtn.disabled = win;
    checkBtn.disabled = win || !k;
    undoBtn.disabled = !k;
    const [i, x] = entries[wrong] ?? [0, 0];
    clear(
      note,
      judge && !puzzle.possible
        ? tr('Bạn không sai số nào: với n = {n} thì không có bảng nào đúng cả. Vì sao nhỉ?', { n })
        : wrong >= 0
          ? tr('Số sai đầu tiên là số {x} ở hàng {r}, cột {c}, máy đã khoanh đỏ. Trước khi điền nó, vẫn còn đường tới đích.', { x, r: Math.floor(i / 3) + 1, c: (i % 3) + 1 })
          : hint >= 0 ? tr('Điền số {x} vào ô viền đậm.', { x: pen }) : asked ? tr('Tới đây bạn chưa điền sai số nào.') : null,
    );
    clear(
      again,
      wrong >= 0
        ? btn(tr('Xoá từ số bị khoanh'), () => {
            set(entries.slice(0, wrong));
            focusBoard(board);
          })
        : win && n + 3 <= opt.most ? btn(tr('Cộng 1 vào mọi ô'), () => shift()) : null,
    );
  }

  showControls();
  restart();
}
