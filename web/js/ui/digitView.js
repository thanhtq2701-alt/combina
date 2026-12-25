import { TEN, bestOf, finish, firstWrong, reach, sideOf, spread, variety } from '../puzzles/digits.js';
import { borders } from '../puzzles/terrain.js';
import { btn, clear, field, h, noteBox, press, s, segmented, selectBox, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, scroller } from './keys.js';
import { reveal } from './motion.js';
import { paintable } from './paint.js';
import { penCircle, topMark, writeWhenSeen } from './redPen.js';

/** @typedef {import('../puzzles/digits.js').Digits} Digits */

const CELL = 72;
/** Lề phải và lề dưới, chỗ ghi số các số khác nhau của từng hàng, từng cột. */
const EDGE = 30;
const SMALL = 26;

/** Con số ở cuối hàng và cuối cột. @param {number} n @param {number} cell */
const tallies = (n, cell) =>
  Array.from({ length: 2 * n }, (_, k) => {
    const mid = ((k % n) + 0.5) * cell;
    const end = n * cell + EDGE / 2;
    return s('text', { class: 'line-count', x: k < n ? end : mid, y: (k < n ? mid : end) + 8 });
  });

/** @param {SVGElement} svg @param {Digits} g @param {number} most mức cho phép */
function count(svg, g, most) {
  const kinds = variety(g);
  svg.querySelectorAll('.line-count').forEach((el, k) => {
    el.textContent = kinds[k] ? String(kinds[k]) : '';
    el.setAttribute('class', cls('line-count', kinds[k] > most && 'over'));
  });
}

/** Bảng để điền số. @param {number} n */
function boardSvg(n) {
  const svg = svgBox('svg', n * CELL + EDGE, n * CELL + EDGE, 1, { class: 'digits', role: 'group', 'aria-label': tr('Bảng {rows}×{cols}', { rows: n, cols: n }) });
  for (let i = 0; i < n * n; i++) {
    const [r, c] = [Math.floor(i / n), i % n];
    svg.append(
      s(
        'g',
        { 'data-k': i, 'data-r': r, 'data-c': c, role: 'button', tabindex: -1 },
        s('rect', { x: c * CELL + 3, y: r * CELL + 3, width: CELL - 6, height: CELL - 6, rx: 9 }),
        s('text', { x: c * CELL + CELL / 2, y: r * CELL + CELL / 2 + 9 }),
      ),
    );
  }
  svg.append(...tallies(n, CELL), s('g', { class: 'overlay' }));
  return svg;
}

/**
 * Bảng 10 × 10 vẽ thành từng mảng, có đường ranh giữa hai chữ số khác nhau. Số 10 ghi là chữ số 0.
 * @param {Digits} g @param {{ mark?: number, counted?: boolean }} [opt] mark: số cần tô vàng; counted: ghi con số ở cuối hàng, cuối cột
 */
export function patchSvg(g, { mark = 0, counted = false } = {}) {
  const n = sideOf(g);
  const size = n * SMALL + (counted ? EDGE : 0);
  const svg = svgBox('svg', size, size, 1, { class: 'digits map', role: 'img', 'aria-label': tr('Bảng {rows}×{cols}', { rows: n, cols: n }) });
  g.forEach((x, i) => {
    const [left, up] = [(i % n) * SMALL, Math.floor(i / n) * SMALL];
    svg.append(
      s('g', { class: cls('tcell', x === mark && 'must') }, s('rect', { x: left, y: up, width: SMALL, height: SMALL }), s('text', { x: left + SMALL / 2, y: up + SMALL / 2 + 5 }, x % 10)),
    );
  });
  const d = borders(n)
    .filter(([i, j]) => g[i] !== g[j])
    .map(([i, j]) => `M${(j % n) * SMALL} ${Math.floor(j / n) * SMALL}${j === i + 1 ? 'v' : 'h'}${SMALL}`)
    .join('');
  svg.append(s('path', { d: `${d}M0 0h${n * SMALL}v${n * SMALL}h${-n * SMALL}z`, class: 'contour' }));
  if (counted) {
    svg.append(...tallies(n, SMALL));
    count(svg, g, bestOf(n));
  }
  return svg;
}

/**
 * Câu đố: viết mỗi số từ 1 đến n đúng n lần vào bảng n × n, sao cho hàng nào, cột nào cũng có thật ít số khác nhau.
 * @param {HTMLElement} root @param {{ size: number }} opt
 */
export function mountDigits(root, opt) {
  let { size } = opt;
  /** @type {Digits} */
  let g = [];
  /** Các ô đã điền, theo thứ tự điền. @type {number[]} */
  let order = [];
  /** Số đang điền. */
  let pen = 1;
  /** Ô bị khoanh: số điền sai đường đầu tiên; -1 là không khoanh. */
  let circled = -1;
  let byMachine = false;
  let counting = false;
  /** Số đang xem trên bảng 10×10; 0 là chưa mở bảng. */
  let shown = 0;
  let svg = boardSvg(size);
  /** Mỗi số một nút, kèm thanh dài theo số ô đã viết. */
  let scale = h('div', {});

  const status = h('div', { class: 'status steady', 'aria-live': 'polite' });
  const board = h('div', { class: 'board paintable' });
  const note = noteBox();
  const countBox = h('div', { class: 'map-box' });
  const tenBox = h('div', { class: 'map-box' });
  const tenPic = h('div', { class: 'board' });
  const tenNote = h('p', { 'aria-live': 'polite' });
  const countBtn = btn(tr('Đếm hàng và cột của từng số'), () => {
    counting = !counting;
    draw();
    if (counting) reveal(countBtn, countBox);
  }, 'ghost');
  const tenBtn = btn(tr('Xem bảng 10×10'), () => openTen(), 'ghost');
  clear(
    root,
    h('div', { class: 'controls' }, field(tr('Bảng'), selectBox([4, 5, 6, 7], size, (n) => ((size = n), reset()), tr('Kích thước bảng'), (n) => `${n}×${n}`))),
    status,
    board,
    h('div', { class: 'actions' }, btn(tr('Máy xem giúp'), () => check(), 'ghost'), btn(tr('Máy điền tiếp'), () => machine(), 'ghost'), btn(tr('Làm lại'), () => reset(), 'ghost')),
    h('div', { class: 'actions' }, countBtn, tenBtn),
    note,
    countBox,
    tenBox,
  );

  function reset() {
    g = Array(size * size).fill(0);
    order = [];
    byMachine = false;
    forget();
    svg = boardSvg(size);
    paintable(svg, { pick, paint: ({ r, c }, x) => write(r * size + c, x), digit: (d) => (d >= 1 && d <= size ? d : undefined), blank: 0 });
    pen = Math.min(pen, size);
    const numbers = Array.from({ length: size }, (_, k) => String(k + 1));
    scale = segmented(numbers.map((x) => /** @type {[string, string]} */ ([x, ''])), String(pen), (v) => ((pen = Number(v)), draw()), tr('Số đang điền'));
    scale.className = 'scale quota';
    scale.style.setProperty('--cols', String(size > 5 ? 4 : size));
    scale.querySelectorAll('button').forEach((b, k) => b.append(h('b', {}, numbers[k]), h('span', { class: 'track' }, h('span', { class: 'bar' })), h('small', {})));
    clear(board, h('div', { class: 'with-scale' }, h('div', {}, h('div', { class: 'pic' }, arrowKeys(svg)), scale)));
    draw();
  }

  function forget() {
    circled = -1;
    clear(note);
  }

  /** Nét bắt đầu từ ô đã có đúng số đang điền thì là xoá. @param {import('./paint.js').Spot} at */
  const pick = ({ r, c }) => (g[r * size + c] === pen ? 0 : pen);

  /** @param {number} i @param {number} x */
  function write(i, x) {
    if (g[i] === x) return;
    forget();
    if (x && spread(g, x).cells === size) clear(note, tr('Số {x} đã đủ {n} ô. Chọn số khác, hoặc xoá bớt một ô.', { x, n: size }));
    else {
      g[i] = x;
      order = order.filter((k) => k !== i);
      if (x) order.push(i);
      if (!order.length) byMachine = false;
    }
    draw();
  }

  const entries = () => order.map((i) => /** @type {[number, number]} */ ([i, g[i]]));

  /** Khoanh số điền sai đường đầu tiên, hoặc báo là chưa sai. */
  function check() {
    forget();
    const k = firstWrong(size, entries());
    circled = order[k] ?? -1;
    clear(
      note,
      k >= 0
        ? tr('Số sai đường đầu tiên là số {x} ở hàng {r}, cột {c}. Trước khi điền nó, bạn vẫn còn cách đạt mức tốt nhất.', { x: g[circled], r: Math.floor(circled / size) + 1, c: (circled % size) + 1 })
        : g.includes(0)
          ? tr('Chưa sai: từ đây vẫn còn cách đạt mức tốt nhất.')
          : tr('Đã tốt nhất rồi: bảng nào cũng có một hàng hoặc một cột có ít nhất {k} số khác nhau.', { k: bestOf(size) }),
    );
    draw();
  }

  /** Giữ các số còn đúng đường, máy điền nốt. */
  function machine() {
    forget();
    const wrong = firstWrong(size, entries());
    const keep = wrong < 0 ? order : order.slice(0, wrong);
    const base = Array(size * size).fill(0);
    for (const i of keep) base[i] = g[i];
    if (base.includes(0)) byMachine = true;
    g = finish(base) ?? base;
    order = [...keep, ...g.flatMap((_, i) => (base[i] ? [] : [i]))];
    clear(note, keep.length ? tr('Máy giữ các số còn đúng đường của bạn (số ô: {k}) rồi điền nốt.', { k: keep.length }) : tr('Máy điền một cách đạt mức tốt nhất.'));
    draw();
  }

  /** Bảng đếm hàng và cột của từng số: ý chính của lời giải. */
  function drawCount() {
    press(countBtn, counting);
    if (!counting) return clear(countBox);
    const rows = Array.from({ length: size }, (_, k) => ({ x: k + 1, ...spread(g, k + 1) }));
    const sum = rows.reduce((a, r) => a + r.rows + r.cols, 0);
    clear(
      countBox,
      scroller(
        h(
          'table',
          { class: 'count-table' },
          h('thead', {}, h('tr', {}, ...[tr('Số'), tr('Số ô'), tr('Số hàng'), tr('Số cột'), tr('Hàng + cột')].map((t) => h('th', { scope: 'col' }, t)))),
          h(
            'tbody',
            {},
            ...rows.map((r) => h('tr', {}, h('th', { scope: 'row' }, r.x), h('td', {}, r.cells), h('td', {}, r.rows), h('td', {}, r.cols), h('td', { class: 'sum' }, r.rows + r.cols))),
            h('tr', { class: 'final' }, h('th', { scope: 'row', colspan: 4 }, tr('Tổng')), h('td', {}, sum)),
          ),
        ),
      ),
      h('p', {}, tr('Cộng các con số ở cuối mọi hàng và mọi cột của bảng cũng được {sum}. Một số đã đủ {n} ô thì hàng + cột ít nhất là {least}.', { sum, n: size, least: reach(size) })),
    );
  }

  function openTen() {
    shown = shown ? 0 : 1;
    press(tenBtn, Boolean(shown));
    if (!shown) return clear(tenBox);
    const digits = Array.from({ length: 10 }, (_, d) => /** @type {[string, string]} */ ([String(d), String(d)]));
    clear(
      tenBox,
      h('p', {}, tr('Bảng này trả lời câu a: hàng nào, cột nào cũng có không quá bốn chữ số khác nhau. Chọn một chữ số để xem nó nằm ở đâu.')),
      h('div', { class: 'digit-pick' }, segmented(digits, String(shown), (d) => ((shown = Number(d) || 10), drawTen()), tr('Chữ số'))),
      tenPic,
      tenNote,
    );
    drawTen();
    reveal(tenBtn, tenBox);
  }

  function drawTen() {
    const { rows, cols } = spread(TEN, shown);
    clear(tenPic, scroller(patchSvg(TEN, { mark: shown, counted: true })));
    const total = variety(TEN).reduce((a, b) => a + b);
    clear(tenNote, tr('Chữ số {x} nằm trên {r} hàng và {c} cột, cộng lại là {sum}. Cả mười chữ số cộng lại là {total}.', { x: shown % 10, r: rows, c: cols, sum: rows + cols, total }));
  }

  /** Vẽ lại mọi thứ theo bảng g. Các ô chỉ đổi số và màu, không dựng lại, nên nét đang quét không bị đứt. */
  function draw() {
    const most = bestOf(size);
    const kinds = variety(g);
    const over = kinds.flatMap((m, k) => (m > most ? [k] : []));
    const blanks = g.filter((x) => !x).length;
    const line = { i: (over[0] % size) + 1, m: kinds[over[0]] };
    clear(
      status,
      ...(over.length
        ? [
            h('strong', { class: 'bad' }, over[0] < size ? tr('Hàng {i} có {m} số khác nhau.', line) : tr('Cột {i} có {m} số khác nhau.', line)),
            h('span', {}, tr('Chỉ được nhiều nhất {k}. Số hàng và cột vượt mức: {c}.', { k: most, c: over.length })),
          ]
        : !blanks
          ? [
              h('strong', { class: 'ok' }, tr('Kín bảng mà không hàng, cột nào có quá {k} số khác nhau!', { k: most })),
              byMachine ? h('span', {}, tr('Lần này có máy giúp. Bấm "Làm lại" để tự thử.')) : topMark(tr('Không thể ít hơn {k} được nữa.', { k: most })),
            ]
          : order.length
            ? [h('strong', {}, tr('Ô trống: {k}.', { k: blanks })), h('span', {}, tr('Con số ở cuối hàng, cuối cột đếm số các số khác nhau ở đó. Đừng để vượt quá {k}.', { k: most }))]
            : [
                h('strong', {}, tr('Viết mỗi số từ 1 đến {n} đúng {n} lần.', { n: size })),
                h('span', {}, tr('Đừng để hàng hay cột nào có quá {k} số khác nhau. Chọn số rồi bấm hoặc quét vào ô.', { k: most })),
              ]),
    );

    svg.querySelectorAll('[data-k]').forEach((el, i) => {
      const x = g[i];
      el.setAttribute('class', cls('tcell', !x && 'blank', x === pen && 'same'));
      /** @type {Element} */ (el.querySelector('text')).textContent = x ? String(x) : '';
      const at = { r: Math.floor(i / size) + 1, c: (i % size) + 1, x };
      el.setAttribute('aria-label', x ? tr('Số {x}, hàng {r}, cột {c}', at) : tr('Ô trống, hàng {r}, cột {c}', at));
    });
    count(svg, g, most);
    scale.querySelectorAll('button').forEach((b, k) => {
      const m = spread(g, k + 1).cells;
      b.classList.toggle('most', m === size);
      b.setAttribute('aria-label', tr('Số {x}, đã viết {m} trên {n} ô', { x: k + 1, m, n: size }));
      /** @type {HTMLElement} */ (b.querySelector('.bar')).style.setProperty('--w', `${(100 * m) / size}%`);
      /** @type {HTMLElement} */ (b.querySelector('small')).textContent = `${m}/${size}`;
    });
    drawCount();

    // Vòng khoanh của máy, có nét lót màu giấy ở dưới để vẫn rõ trên ô đậm.
    const ring = [true, false].map((halo) => {
      const pen = penCircle((circled % size) * CELL + CELL / 2, Math.floor(circled / size) * CELL + CELL / 2, 29, 27);
      pen.classList.toggle('halo', halo);
      return pen;
    });
    svg.querySelector('.overlay')?.replaceChildren(...(circled < 0 ? [] : ring));
    if (circled >= 0 && svg.parentElement) writeWhenSeen(svg.parentElement);
  }

  reset();
}
