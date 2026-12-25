import { EIGHT, TOP, bestOf, clashes, finish, gcd, mostEven, review, sideOf, tally } from '../puzzles/coprime.js';
import { btn, clear, field, h, noteBox, press, s, selectBox, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, scroller } from './keys.js';
import { reveal } from './motion.js';
import { CELL, drawOverlay, numberGrid, numberScale } from './numberGrid.js';
import { paintable } from './paint.js';
import { topMark } from './redPen.js';

/** @typedef {import('../puzzles/coprime.js').Coprime} Coprime */

const SMALL = 34;

/** Đường chia bảng thành các khối 2 × 2. @param {number} n @param {number} cell */
const blockLines = (n, cell) => {
  const cuts = Array.from({ length: Math.ceil(n / 2) - 1 }, (_, k) => 2 * (k + 1) * cell);
  return s('path', { class: 'block-lines', d: cuts.map((x) => `M${x} 0v${n * cell}M0 ${x}h${n * cell}`).join('') });
};

/** Bảng số chỉ để xem. @param {Coprime} g @param {{ evens?: boolean }} [opt] evens: tô vàng số chẵn và vẽ các khối 2 × 2 */
export function plainSvg(g, { evens = false } = {}) {
  const n = sideOf(g);
  const svg = svgBox('svg', n * SMALL, n * SMALL, 1, { class: 'coprime plain', role: 'img', 'aria-label': tr('Bảng {rows}×{cols}', { rows: n, cols: n }) });
  g.forEach((x, i) => {
    const [left, up] = [(i % n) * SMALL, Math.floor(i / n) * SMALL];
    svg.append(
      s('g', { class: cls('tcell', evens && x % 2 === 0 && 'must') }, s('rect', { x: left + 1.5, y: up + 1.5, width: SMALL - 3, height: SMALL - 3, rx: 5 }), s('text', { x: left + SMALL / 2, y: up + SMALL / 2 + 6 }, x)),
    );
  });
  if (evens) svg.append(blockLines(n, SMALL));
  return svg;
}

/**
 * Câu đố: điền kín bảng bằng các số từ 1 đến 8, hai ô chạm nhau là hai số nguyên tố cùng nhau, sao cho số lặp nhiều nhất
 * lặp ít lần nhất.
 * @param {HTMLElement} root @param {{ size: number }} opt
 */
export function mountCoprime(root, opt) {
  let { size } = opt;
  /** @type {Coprime} */
  let g = [];
  /** Các ô đã điền, theo thứ tự điền. @type {number[]} */
  let order = [];
  /** Số đang điền. */
  let pen = 1;
  /** Ô bị khoanh: số điền sai đường đầu tiên; -1 là không khoanh. */
  let circled = -1;
  let byMachine = false;
  let blocks = false;
  let eight = false;
  let svg = numberGrid(size, { name: 'coprime' });
  /** Mỗi số một nút, kèm thanh dài theo số lần nó đã xuất hiện. */
  let scale = h('div', {});

  const status = h('div', { class: 'status steady', 'aria-live': 'polite' });
  const board = h('div', { class: 'board paintable' });
  const note = noteBox();
  const blockNote = h('p', { class: 'src', 'aria-live': 'polite' });
  const eightBox = h('div', { class: 'map-box' });
  const blockBtn = btn(tr('Chia khối 2×2'), () => ((blocks = !blocks), draw()), 'ghost');
  const eightBtn = btn(tr('Xem bảng 8×8'), () => ((eight = !eight), drawEight()), 'ghost');
  clear(
    root,
    h('div', { class: 'controls' }, field(tr('Bảng'), selectBox([4, 5, 6], size, (n) => ((size = n), reset()), tr('Kích thước bảng'), (n) => `${n}×${n}`))),
    status,
    board,
    blockNote,
    h('div', { class: 'actions' }, btn(tr('Máy xem giúp'), () => check(), 'ghost'), btn(tr('Máy điền tiếp'), () => machine(), 'ghost'), btn(tr('Làm lại'), () => reset(), 'ghost')),
    h('div', { class: 'actions' }, blockBtn, eightBtn),
    note,
    eightBox,
  );

  function reset() {
    g = Array(size * size).fill(0);
    order = [];
    byMachine = false;
    forget();
    svg = numberGrid(size, { name: 'coprime' });
    paintable(svg, { pick, paint: ({ r, c }, x) => write(r * size + c, x), digit: (d) => (d >= 1 && d <= TOP ? d : undefined), blank: 0 });
    scale = numberScale(TOP, pen, (x) => ((pen = x), draw()), 4);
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
    g[i] = x;
    order = order.filter((k) => k !== i);
    if (x) order.push(i);
    if (!order.length) byMachine = false;
    forget();
    draw();
  }

  const entries = () => order.map((i) => /** @type {[number, number]} */ ([i, g[i]]));

  /** Khoanh số điền sai đường đầu tiên, hoặc báo là chưa sai. */
  function check() {
    forget();
    const { wrong, sure } = review(size, entries());
    circled = order[wrong] ?? -1;
    clear(
      note,
      !sure
        ? tr('Máy chưa chắc: thế này phải xét quá lâu. Hãy điền thêm hoặc bớt vài ô rồi bấm lại.')
        : wrong >= 0
          ? tr('Số sai đường đầu tiên là số {x} ở hàng {r}, cột {c}. Trước khi điền nó, bạn vẫn còn cách đạt mức tốt nhất.', { x: g[circled], r: Math.floor(circled / size) + 1, c: (circled % size) + 1 })
          : g.includes(0)
            ? tr('Chưa sai: từ đây vẫn còn cách đạt mức tốt nhất.')
            : tr('Đã tốt nhất rồi: bảng nào cũng có số lặp ít nhất {n} lần.', { n: bestOf(size) }),
    );
    draw();
  }

  /** Giữ các số còn đúng đường, máy điền nốt. */
  function machine() {
    forget();
    const keep = order.slice(0, review(size, entries()).good);
    const base = Array(size * size).fill(0);
    for (const i of keep) base[i] = g[i];
    if (base.includes(0)) byMachine = true;
    g = finish(base) ?? base;
    order = [...keep, ...g.flatMap((x, i) => (x && !base[i] ? [i] : []))];
    clear(note, keep.length ? tr('Máy giữ các số còn đúng đường của bạn (số ô: {k}) rồi điền nốt.', { k: keep.length }) : tr('Máy điền một cách đạt mức tốt nhất.'));
    draw();
  }

  function drawEight() {
    press(eightBtn, eight);
    if (!eight) return clear(eightBox);
    clear(
      eightBox,
      h('p', {}, tr('Bảng 8×8 này đúng luật, và không số nào lặp quá {k} lần. Ô vàng là số chẵn: mỗi khối 2×2 có đúng một ô.', { k: bestOf(8) })),
      h('div', { class: 'board' }, scroller(plainSvg(EIGHT, { evens: true }))),
    );
    reveal(eightBtn, eightBox);
  }

  /** Vạch đỏ nối hai ô phạm luật, chỉ vẽ quãng giữa hai ô. @param {[number, number]} pair */
  function link([i, j]) {
    const [x1, y1, x2, y2] = [i % size, Math.floor(i / size), j % size, Math.floor(j / size)].map((k) => (k + 0.5) * CELL);
    /** @param {number} k */
    const at = (k) => `${x1 + (x2 - x1) * k} ${y1 + (y2 - y1) * k}`;
    return `M${at(0.34)}L${at(0.66)}`;
  }

  /** Vẽ lại mọi thứ theo bảng g. */
  function draw() {
    const least = bestOf(size);
    const times = tally(g);
    const most = Math.max(...times);
    const list = times.flatMap((m, x) => (m === most ? [x] : [])).join(', ');
    const blanks = g.filter((x) => !x).length;
    const bad = clashes(g);
    const done = !blanks && !bad.length;
    const [a, b] = bad.length ? bad[0].map((i) => g[i]) : [0, 0];
    clear(
      status,
      ...(bad.length
        ? [
            h('strong', { class: 'bad' }, tr('{a} và {b} chạm nhau mà cùng chia hết cho {d}.', { a, b, d: gcd(a, b) })),
            h('span', {}, tr('Hai ô chạm nhau phải là hai số nguyên tố cùng nhau. Số cặp ô phạm luật: {k}.', { k: bad.length })),
          ]
        : done && most === least
          ? [
              h('strong', { class: 'ok' }, tr('Kín bảng mà không số nào lặp quá {m} lần!', { m: most })),
              byMachine ? h('span', {}, tr('Lần này có máy giúp. Bấm "Làm lại" để tự thử.')) : topMark(tr('Không thể ít hơn {k} được nữa.', { k: least })),
            ]
          : done
            ? [h('strong', {}, tr('Đúng luật. Lặp nhiều nhất: {m} lần (số {list}).', { m: most, list })), h('span', {}, tr('Vẫn còn cách điền ít lặp hơn.'))]
            : order.length
              ? [h('strong', {}, tr('Ô trống: {k}.', { k: blanks })), h('span', {}, tr('Lặp nhiều nhất: {m} lần (số {list}). Hai ô chạm nhau phải là hai số nguyên tố cùng nhau.', { m: most, list }))]
              : [
                  h('strong', {}, tr('Điền kín bảng, đừng để số nào lặp nhiều quá.')),
                  h('span', {}, tr('Hai ô chạm nhau, kể cả chạm ở góc, phải là hai số nguyên tố cùng nhau. Chọn số rồi bấm hoặc quét vào ô.')),
                ]),
    );

    svg.querySelectorAll('.tcell').forEach((el, i) => {
      const x = g[i];
      el.setAttribute('class', cls('tcell', !x && 'blank', x === pen && 'same', blocks && x > 0 && x % 2 === 0 && 'must'));
      /** @type {Element} */ (el.querySelector('text')).textContent = x ? String(x) : '';
      const at = { r: Math.floor(i / size) + 1, c: (i % size) + 1, x };
      el.setAttribute('aria-label', x ? tr('Số {x}, hàng {r}, cột {c}', at) : tr('Ô trống, hàng {r}, cột {c}', at));
    });
    const longest = Math.max(least, most);
    scale.querySelectorAll('button').forEach((el, k) => {
      const m = times[k + 1];
      el.classList.toggle('most', m === most && m > 1);
      el.setAttribute('aria-label', tr('Số {x}, số ô đã có: {m}', { x: k + 1, m }));
      /** @type {HTMLElement} */ (el.querySelector('.bar')).style.setProperty('--w', `${(100 * m) / longest}%`);
      /** @type {HTMLElement} */ (el.querySelector('small')).textContent = m ? `×${m}` : '';
    });

    press(blockBtn, blocks);
    const evens = g.filter((x) => x && x % 2 === 0).length;
    clear(blockNote, blocks ? tr('Các ô trong một khối đều chạm nhau, nên mỗi khối có nhiều nhất một số chẵn. Số khối: {b}. Số ô chẵn hiện có: {e}. Vậy ít nhất {o} ô phải là 1, 3, 5 hoặc 7.', { b: mostEven(size), e: evens, o: size * size - mostEven(size) }) : null);

    const d = bad.map(link).join('');
    drawOverlay(svg, size, circled, [...(blocks ? [blockLines(size, CELL)] : []), ...(d ? [s('path', { d, class: 'wall halo' }), s('path', { d, class: 'wall' })] : [])]);
  }

  reset();
}
