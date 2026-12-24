import { clash, countStrips, missing, tail } from '../puzzles/strips.js';
import { btn, clear, field, h, noteBox, press, s, selectBox, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, keepFocus, scroller } from './keys.js';
import { topMark } from './redPen.js';

/** @typedef {import('../puzzles/strips.js').Strip} Strip */

const CELL = 56;
/** Số ô trong đề. */
const FULL = 21;

/** @param {number} x */
const colorName = (x) => (x === 1 ? tr('đen') : x === 0 ? tr('trắng') : tr('chưa tô'));

/**
 * Một hoặc nhiều hàng ô, xếp chồng lên nhau.
 * @param {Strip[]} rows
 * @param {{ scale?: number, bad?: number[] | null, onTap?: (i: number) => void }} [o] bad: các ô đang phạm luật của hàng đầu
 */
export function stripsSvg(rows, { scale = 1, bad, onTap } = {}) {
  const label = onTap ? tr('Hàng ô cần tô') : rows.map((row) => row.map(colorName).join(', ')).join('; ');
  const svg = svgBox('svg', rows[0].length * CELL, rows.length * CELL, scale, { class: 'strips', role: onTap ? 'group' : 'img', 'aria-label': label });
  rows.forEach((row, r) =>
    row.forEach((x, i) => {
      const g = s(
        'g',
        { class: cls('bcell', x === 1 ? 'black' : x === 0 ? 'white' : 'blank', bad?.includes(i) && 'clash'), 'data-k': `b${i}`, 'data-r': r, 'data-c': i },
        s('rect', { x: i * CELL + 3, y: r * CELL + 3, width: CELL - 6, height: CELL - 6, rx: 7 }),
        x < 0 ? s('text', { x: i * CELL + CELL / 2, y: r * CELL + CELL / 2 + 7 }, '?') : null,
      );
      if (onTap) clickable(g, tr('Ô {i}: {color}', { i: i + 1, color: colorName(x) }), () => onTap(i));
      svg.append(g);
    }),
  );
  return onTap ? arrowKeys(svg) : svg;
}

/**
 * Câu đố đếm: ghi cho đủ mọi hàng đúng luật dài n, rồi tự quyết lúc nào là đủ.
 * @param {HTMLElement} root @param {{ n: number }} opt
 */
export function mountStrips(root, opt) {
  let n = opt.n;
  /** @type {Strip} */
  let row = [];
  /** @type {Strip[]} */
  let found = [];
  let done = false;
  let grouped = false;
  let counting = false;
  /** Máy đã chỉ một hàng, hoặc bảng đếm đã mở. */
  let helped = false;

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const mark = h('div', {});
  const board = h('div', { class: 'board' });
  const note = noteBox();
  const list = h('div', { class: 'strip-list' });
  const table = h('div', { class: 'survey' });
  const groupBtn = btn(tr('Xếp theo ô cuối'), () => ((grouped = !grouped), draw()), 'ghost');
  const countBtn = btn(tr('Máy đếm tới 21 ô'), () => ((counting = !counting), (helped ||= counting), draw()), 'ghost');
  clear(
    root,
    h('div', { class: 'controls' }, field(tr('Số ô trong hàng'), selectBox([3, 4, 5, 6, 7], n, (v) => ((n = v), reset()), tr('Số ô trong hàng')))),
    status,
    mark,
    board,
    h('div', { class: 'actions' }, btn(tr('Ghi hàng này'), () => record()), btn(tr('Đã đủ mọi hàng'), () => claim(), 'ghost')),
    note,
    list,
    h('div', { class: 'actions' }, btn(tr('Chỉ một hàng còn thiếu'), () => hint(), 'ghost'), groupBtn, countBtn, btn(tr('Làm lại'), () => reset(), 'ghost')),
    table,
  );

  function reset() {
    row = Array(n).fill(-1);
    found = [];
    done = false;
    helped = counting;
    clear(note);
    draw();
  }

  /** @param {number} i */
  function tap(i) {
    row = row.map((x, j) => (j === i ? (x === 1 ? 0 : 1) : x));
    clear(note);
    draw();
  }

  const isFound = () => found.some((r) => String(r) === String(row));

  function record() {
    if (row.includes(-1)) clear(note, tr('Còn ô chưa tô, nên chưa ghi được.'));
    else if (clash(row)) clear(note, tr('Hàng này phạm luật, nên không ghi.'));
    else if (isFound()) clear(note, tr('Hàng này đã có trong danh sách.'));
    else {
      found.push(row);
      clear(note);
    }
    draw();
  }

  function claim() {
    done = !missing(found, n);
    clear(note, done ? null : tr('Chưa đủ: vẫn còn hàng đúng luật chưa ghi.'));
    draw();
  }

  function hint() {
    const r = missing(found, n);
    helped = helped || !done;
    if (r) row = r;
    clear(note, r ? tr('Hàng trên bàn đúng luật mà bạn chưa ghi.') : tr('Không còn hàng nào thiếu.'));
    draw();
  }

  function draw() {
    const bad = clash(row);
    clear(
      status,
      h(
        'strong',
        { class: done ? 'ok' : bad ? 'bad' : '' },
        done
          ? tr('Đủ rồi! Số hàng đúng luật: {k}.', { k: found.length })
          : bad
            ? bad.length === 2
              ? tr('Có 2 ô đen liền nhau.')
              : tr('Có 3 ô trắng liền nhau.')
            : row.includes(-1)
              ? tr('Bấm từng ô để tô đen hoặc trắng.')
              : isFound()
                ? tr('Đã ghi. Đổi màu vài ô để tìm hàng khác.')
                : tr('Hàng này đúng luật và chưa ghi.'),
      ),
      h('span', {}, tr('Không có 2 ô đen liền nhau, cũng không có 3 ô trắng liền nhau. Tìm cho đủ mọi hàng như vậy.')),
    );
    clear(mark, done && !helped ? topMark(tr('Tìm đủ mà không cần máy giúp.')) : null);
    press(groupBtn, grouped);
    press(countBtn, counting);
    keepFocus(board, () => clear(board, h('div', { class: 'pic' }, stripsSvg([row], { bad, onTap: tap }))));
    clear(list, h('h3', {}, tr('Số hàng đã ghi: {k}', { k: found.length })), ...(grouped ? groups() : [rowList(found)]), grouped ? h('p', { class: 'src' }, tr('Che các ô trắng ở cuối mỗi hàng: phần còn lại luôn kết thúc bằng ô đen. Vậy đếm được từ các hàng ngắn hơn không?')) : null);
    clear(table, ...(counting ? countTable() : []));
  }

  /** @param {Strip[]} rows */
  const rowList = (rows) => (rows.length ? h('ul', {}, ...rows.map((r) => h('li', {}, stripsSvg([r], { scale: 0.38 })))) : null);

  function groups() {
    const names = [tr('Cuối là ô đen'), tr('Cuối là 1 ô trắng'), tr('Cuối là 2 ô trắng')];
    return names.map((name, t) => {
      const rows = found.filter((r) => tail(r) === t);
      return h('div', { class: 'group' }, h('p', {}, `${name}: ${rows.length}`), rowList(rows));
    });
  }

  function countTable() {
    const rows = Array.from({ length: FULL }, (_, i) => ({ size: i + 1, ...countStrips(i + 1) }));
    return [
      h('h3', {}, tr('Số hàng đúng luật theo độ dài')),
      scroller(
        h(
          'table',
          { class: 'count-table' },
          h('thead', {}, h('tr', {}, ...[tr('Số ô'), tr('Cuối đen'), tr('Cuối 1 trắng'), tr('Cuối 2 trắng'), tr('Tất cả')].map((t) => h('th', { scope: 'col' }, t)))),
          h('tbody', {}, ...rows.map((r) => h('tr', { class: cls(r.size === FULL && 'final') }, h('th', { scope: 'row' }, r.size), ...r.byTail.map((x) => h('td', {}, x)), h('td', { class: 'sum' }, r.total)))),
        ),
      ),
    ];
  }

  reset();
}
