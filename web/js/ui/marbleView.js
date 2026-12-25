import { GIVE, add, inRow, marblePuzzle, rowSum, sorted } from '../puzzles/marbles.js';
import { range } from '../games/pile.js';
import { btn, clear, field, h, noteBox, press, s, segmented, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, focusBoard, keepFocus } from './keys.js';
import { penCircle, topMark, writeWhenSeen } from './redPen.js';

/** @typedef {import('../puzzles/marbles.js').Boxes} Boxes */
/** @typedef {import('../puzzles/marbles.js').Turn} Turn */
/** Bốn chỗ ứng với 1, 2, 3, 3 viên; chỗ chưa chọn hộp thì là null. @typedef {(number | null)[]} Picks */

/** Thêm quá chừng này lần thì hộp đầy. Đủ cho cách chậm thứ hai của bài 8 hộp (12 lần). */
export const LIMIT = 12;

const W = 72;
/** Ba viên một hàng, vì mỗi lần bỏ nhiều nhất 3 viên. */
const PER_ROW = 3;
const R = 8;
const STEP = 19;
const NONE = /** @type {Picks} */ (GIVE.map(() => null));

/**
 * Các hộp bi mở nắp, dưới mỗi hộp là số bi. Hộp đang được chọn có thêm các viên sắp bỏ vào.
 * @param {Boxes} boxes
 * @param {{ picks?: Picks, hint?: Turn, fresh?: Turn, circled?: boolean, perRow?: number, tall?: number, scale?: number, onPress?: (i: number) => void }} [o]
 *   fresh: lần vừa thêm, để bi rơi vào hộp; circled: khoanh đỏ số bi của lần picks thay cho viền chọn; tall: hộp cao ít nhất mấy hàng bi
 */
export function marbleSvg(boxes, { picks = NONE, hint, fresh, circled, perRow = boxes.length, tall = 4, scale = 1, onPress } = {}) {
  const extra = boxes.map((_, i) => GIVE[picks.indexOf(i)] ?? 0);
  const deep = Math.max(tall, ...boxes.map((x, i) => Math.ceil((x + extra[i]) / PER_ROW)));
  const inner = deep * STEP + 8;
  const H = inner + 54;
  const lines = Math.ceil(boxes.length / perRow);
  const svg = svgBox('svg', perRow * W, lines * H, scale, { class: 'marbles', role: onPress ? 'group' : 'img', 'aria-label': tr('Số bi ở các hộp: {list}', { list: boxes.join(', ') }) });
  /** @type {Element[]} */
  const rings = [];
  boxes.forEach((n, i) => {
    const [row, col] = [Math.floor(i / perRow), i % perRow];
    const [x, top] = [col * W, row * H + 26];
    const floor = top + inner;
    const drop = fresh ? (GIVE[fresh.indexOf(i)] ?? 0) : 0;
    const g = s(
      'g',
      { class: cls('mbox', extra[i] > 0 && !circled && 'picked', hint?.includes(i) && 'good'), 'data-k': `box-${i}`, 'data-r': row, 'data-c': col },
      s('rect', { x: x + 3, y: row * H + 2, width: W - 6, height: H - 4, rx: 8, class: 'plate' }),
      s('path', { d: `M${x + 7} ${top}V${floor - 4}q0 4 4 4H${x + W - 11}q4 0 4 -4V${top}`, class: 'wall' }),
      ...range(0, n + extra[i] - 1).map((k) =>
        s('circle', {
          cx: x + W / 2 + ((k % PER_ROW) - 1) * STEP,
          cy: floor - R - 3 - Math.floor(k / PER_ROW) * STEP,
          r: R,
          class: cls('marble', k >= n && 'soon', k < n && k >= n - drop && 'arriving'),
        }),
      ),
      s('text', { x: x + W / 2, y: floor + 21 }, n),
      extra[i] ? s('text', { x: x + W / 2, y: top - 6, class: 'plus' }, `+${extra[i]}`) : null,
      hint?.includes(i) ? s('text', { x: x + W / 2, y: top - 6, class: 'plus' }, `+${GIVE[hint.indexOf(i)]}`) : null,
    );
    if (onPress) {
      const what = { i: i + 1, n, k: extra[i] };
      clickable(g, extra[i] ? tr('Hộp {i}, số bi: {n}, sắp thêm {k}', what) : tr('Hộp {i}, số bi: {n}', what), () => onPress(i));
      press(/** @type {HTMLElement} */ (/** @type {unknown} */ (g)), extra[i] > 0);
    }
    svg.append(g);
    if (circled && extra[i]) rings.push(penCircle(x + W / 2, top - 11, 21, 12));
  });
  svg.append(...rings);
  return onPress ? arrowKeys(svg) : svg;
}

/**
 * Thêm bi vào các hộp cho tới khi số bi là các số liên tiếp. Có hai lúc máy khoanh lần đầu tiên làm mất cách nhanh nhất:
 * khi xong mà chậm hơn mức ít nhất, và khi người chơi nhờ máy chấm giữa chừng.
 * @param {HTMLElement} root @param {{ n: number, sizes: readonly number[] }} opt
 */
export function mountMarbles(root, opt) {
  let n = opt.n;
  let game = marblePuzzle(n);
  /** @type {Turn[]} */
  let turns = [];
  let picks = NONE;
  /** @type {Turn | undefined} */
  let hint;
  let helped = false;
  let counting = false;
  /** Đã nhờ máy chấm ở thế này. */
  let asked = false;

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const order = h('p', { class: 'src' });
  const total = h('p', { class: 'src', 'aria-live': 'polite' });
  const note = noteBox();
  const review = h('div', { class: 'marble-review' });
  const addBtn = btn(tr('Thêm bi'), () => drop());
  const tipBtn = btn(tr('Máy chỉ lần này'), () => tip(), 'ghost');
  const checkBtn = btn(tr('Nhờ máy chấm'), () => ((hint = undefined), (asked = true), draw()), 'ghost');
  const undoBtn = btn(tr('Lùi một bước'), () => goTo(turns.length - 1), 'ghost');
  const sumBtn = btn(tr('Đếm tổng số bi'), () => ((counting = !counting), draw()), 'ghost');
  const narrow = matchMedia('(max-width: 640px)');
  narrow.addEventListener('change', () => root.isConnected && draw());

  clear(
    root,
    h('div', { class: 'controls' }, field(tr('Số hộp'), segmented(opt.sizes.map((x) => [String(x), String(x)]), String(n), (v) => ((n = Number(v)), restart()), tr('Số hộp')))),
    status,
    h('div', { class: 'marble-turn' }, board, addBtn),
    order,
    total,
    h('div', { class: 'actions' }, tipBtn, checkBtn, undoBtn, btn(tr('Làm lại'), () => restart(), 'ghost'), sumBtn),
    note,
    review,
  );

  function restart() {
    game = marblePuzzle(n);
    helped = false;
    goTo(0);
  }

  /** Quay về lúc đã thêm k lần. @param {number} k */
  function goTo(k) {
    turns = turns.slice(0, k);
    settle();
    draw();
  }

  /** Bỏ mọi lựa chọn và lời chỉ dẫn của thế cũ. */
  function settle() {
    picks = NONE;
    hint = undefined;
    asked = false;
  }

  /** Số bi sau k lần đầu tiên. */
  const after = (k = turns.length) => turns.slice(0, k).reduce(add, game.start);

  function tip() {
    hint = game.next(after(), turns.length);
    picks = NONE;
    if (hint) helped = true;
    else asked = true;
    draw();
  }

  /** Bấm hộp đang chọn thì thôi chọn; bấm hộp khác thì hộp đó nhận phần bi còn trống đầu tiên. @param {number} i */
  function tap(i) {
    const at = picks.includes(i) ? picks.indexOf(i) : picks.indexOf(null);
    if (at < 0) return;
    picks = picks.map((x, k) => (k !== at ? x : x === i ? null : i));
    draw();
  }

  function drop() {
    const turn = picks.flatMap((x) => (x === null ? [] : [x]));
    if (turn.length < GIVE.length) return;
    turns = [...turns, turn];
    settle();
    draw(turn);
    focusBoard(board);
  }

  /** @param {Turn} [fresh] lần vừa thêm */
  function draw(fresh) {
    const boxes = after();
    const t = turns.length;
    const win = inRow(boxes);
    const full = !win && t >= LIMIT;
    const wrong = win || full || asked ? game.firstWrong(turns) : -1;
    const next = picks.indexOf(null);
    clear(
      status,
      h('strong', { class: win ? 'ok' : full ? 'bad' : '' }, win ? tr('Xong! Số lần thêm bi: {t}.', { t }) : full ? tr('Các hộp đầy rồi, không thêm được nữa.') : tr('Số lần thêm bi: {t}.', { t })),
      h(
        'span',
        {},
        win
          ? helped ? tr('Lần này có máy giúp. Bấm "Làm lại" để tự thử.') : wrong >= 0 ? tr('Cách nhanh nhất chỉ cần {least} lần.', { least: game.least }) : null
          : full ? null : next < 0 ? tr('Đủ bốn hộp rồi. Bấm "Thêm bi", hoặc bấm lại một hộp để đổi.') : tr('Bấm hộp sẽ nhận {k} viên.', { k: GIVE[next] }),
      ),
      win && !helped && wrong < 0 ? topMark(tr('Không có cách nào ít lần hơn.')) : null,
    );
    const perRow = narrow.matches && n > 4 ? n / 2 : n;
    keepFocus(board, () => clear(board, h('div', { class: 'pic' }, marbleSvg(boxes, { picks, hint, fresh, perRow, onPress: win || full ? undefined : tap }))));
    clear(order, tr('Xếp từ ít đến nhiều: {list}. Đích: {n} số liên tiếp, bắt đầu từ số nào cũng được.', { list: sorted(boxes).join(', '), n }));
    clear(total, counting ? tr('Đã thêm {t} lần, tổng cộng {sum} viên. Tổng của {n} số tự nhiên liên tiếp chỉ có thể là: {list}, …', { t, sum: boxes.reduce((a, b) => a + b), n, list: range(0, 5).map((a) => rowSum(n, a)).join(', ') }) : null);
    press(sumBtn, counting);
    addBtn.hidden = win || full;
    addBtn.disabled = next >= 0;
    tipBtn.disabled = win || full;
    checkBtn.disabled = win || full || !t;
    undoBtn.disabled = !t;
    clear(note, hint ? tr('Thêm bi vào bốn hộp viền đậm, đúng số viên ghi trên mỗi hộp.') : asked && wrong < 0 ? tr('Tới đây bạn chưa sai lần nào: vẫn còn kịp theo cách nhanh nhất.') : null);
    clear(review, ...(wrong >= 0 && !(win && helped) ? firstWrong(wrong) : []));
  }

  /** Hình lúc trước lần sai đầu tiên, số bi đã bỏ vào bốn hộp được khoanh đỏ. @param {number} k */
  function firstWrong(k) {
    return [
      h('p', {}, h('strong', {}, tr('Lần sai đầu tiên là lần {k}.', { k: k + 1 })), ' ', tr('Trước lần đó vẫn còn kịp theo cách nhanh nhất, sau lần đó thì hết. Hình dưới là lúc trước lần đó; số bi bạn đã bỏ vào bốn hộp được khoanh đỏ.')),
      writeWhenSeen(h('div', { class: 'pic' }, marbleSvg(after(k), { picks: turns[k], circled: true, perRow: narrow.matches && n > 4 ? n / 2 : n, scale: 0.8 }))),
      h('p', { class: 'actions' }, btn(tr('Đi lại từ lần {k}', { k: k + 1 }), () => {
        goTo(k);
        focusBoard(board);
      })),
    ];
  }

  draw();
}
