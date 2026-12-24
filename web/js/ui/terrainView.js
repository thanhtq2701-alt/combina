import { PUZZLES, borders, cliffs, crossing, finish, firstWrong, hills, opening, sideOf, tally, topOf } from '../puzzles/terrain.js';
import { btn, clear, field, h, noteBox, press, s, segmented, selectBox, svgBox } from '../lib/dom.js';
import { big, tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, scroller } from './keys.js';
import { reveal } from './motion.js';
import { paintable } from './paint.js';
import { penCircle, topMark, writeWhenSeen } from './redPen.js';

/** @typedef {import('../puzzles/terrain.js').Terrain} Terrain */
/** @typedef {import('../puzzles/terrain.js').Level} Level */

const CELL = 72;
const SMALL = 26;

/** Ghi số x vào một ô; 0 là để trống. Số càng lớn ô càng đậm, như bản đồ độ cao. @param {SVGElement} el @param {number} x @param {number} top @param {...(string | false)} names */
function dress(el, x, top, ...names) {
  el.setAttribute('class', cls('tcell', !x && 'blank', ...names));
  el.style.setProperty('--h', String(x ? 0.12 + (0.88 * (x - 1)) / (top - 1) : 0));
  const label = el.querySelector('text');
  if (label) label.textContent = x ? String(x) : '';
}

/** Bảng để điền số: các ô rời nhau. @param {Terrain} g @param {Terrain} given các số cho sẵn */
function boardSvg(g, given) {
  const n = sideOf(g);
  const svg = svgBox('svg', n * CELL, n * CELL, 1, { class: 'terrain', role: 'group', 'aria-label': tr('Bảng {rows}×{cols}', { rows: n, cols: n }) });
  g.forEach((x, i) => {
    const [r, c] = [Math.floor(i / n), i % n];
    const el = s(
      'g',
      { 'data-k': i, 'data-r': r, 'data-c': c, role: 'button', tabindex: -1 },
      s('rect', { x: c * CELL + 3, y: r * CELL + 3, width: CELL - 6, height: CELL - 6, rx: 9 }),
      s('text', { x: c * CELL + CELL / 2, y: r * CELL + CELL / 2 + 9 }),
    );
    dress(el, x, topOf(n), given[i] > 0 && 'given');
    svg.append(el);
  });
  svg.append(s('g', { class: 'overlay' }));
  return svg;
}

/**
 * Bảng số vẽ như bản đồ: các ô liền nhau, có đường ranh giữa hai số khác nhau.
 * @param {Terrain} g @param {number} [cols] @param {number} [mark] số cần tô vàng
 */
export function mapSvg(g, cols = sideOf(g), mark = 0) {
  const top = Math.max(...g);
  const rows = g.length / cols;
  const svg = svgBox('svg', cols * SMALL, rows * SMALL, 1, { class: 'terrain map', role: 'img', 'aria-label': tr('Bảng {rows}×{cols}', { rows, cols }) });
  g.forEach((x, i) => {
    const [left, up] = [(i % cols) * SMALL, Math.floor(i / cols) * SMALL];
    const el = s('g', {}, s('rect', { x: left, y: up, width: SMALL, height: SMALL }), s('text', { x: left + SMALL / 2, y: up + SMALL / 2 + 5 }));
    dress(el, x, top, x === mark && 'must');
    svg.append(el);
  });
  const lines = borders(cols, rows).filter(([i, j]) => g[i] !== g[j]);
  const d = lines.map(([i, j]) => `M${(j % cols) * SMALL} ${Math.floor(j / cols) * SMALL}${j === i + 1 ? 'v' : 'h'}${SMALL}`).join('');
  svg.append(s('path', { d, class: 'contour' }));
  return svg;
}

/**
 * Câu đố: điền kín bảng, hai ô chung cạnh hơn kém nhau không quá 1, sao cho số lặp nhiều nhất lặp ít lần nhất.
 * @param {HTMLElement} root @param {{ size: number, level: Level }} opt
 */
export function mountTerrain(root, opt) {
  let { size, level } = opt;
  let start = opening(size, level);
  let g = [...start];
  /** Các ô đã điền, theo thứ tự điền. @type {number[]} */
  let order = [];
  /** Số đang điền. */
  let pen = 2;
  /** Ô bị khoanh: số điền sai đường đầu tiên; -1 là không khoanh. */
  let circled = -1;
  let showMust = false;
  let byMachine = false;
  /** Bảng 20×20 đang xem. @type {Terrain | null} */
  let map = null;
  let svg = boardSvg(g, start);
  /** Mỗi số một nút, kèm thanh dài theo số lần nó đã xuất hiện. */
  let scale = h('div', {});

  const status = h('div', { class: 'status steady', 'aria-live': 'polite' });
  const board = h('div', { class: 'board paintable' });
  const note = noteBox();
  const mapBox = h('div', { class: 'map-box' });
  const mustBtn = btn(tr('Số nào phải lặp?'), () => must(), 'ghost');
  const mapBtn = btn(tr('Xem bảng 20×20'), () => ((map = map ? null : hills(20)), drawMap()), 'ghost');
  clear(
    root,
    h(
      'div',
      { class: 'controls' },
      field(tr('Bảng'), selectBox([3, 4, 5], size, (n) => ((size = n), reset()), tr('Kích thước bảng'), (n) => `${n}×${n}`)),
      field(tr('Câu đố'), segmented([['easy', tr('Dễ')], ['medium', tr('Vừa')], ['hard', tr('Khó')], ['none', tr('Tự do')]], level, (v) => ((level = v), reset()), tr('Câu đố'))),
    ),
    status,
    board,
    h('div', { class: 'actions' }, btn(tr('Máy xem giúp'), () => check(), 'ghost'), btn(tr('Máy điền tiếp'), () => machine(), 'ghost'), btn(tr('Làm lại'), () => reset(), 'ghost')),
    h('div', { class: 'actions' }, mustBtn, mapBtn),
    note,
    mapBox,
  );

  /** Về bảng lúc đầu của câu đố đang chọn. */
  function reset() {
    start = opening(size, level);
    g = [...start];
    order = [];
    byMachine = false;
    forget();
    svg = boardSvg(g, start);
    paintable(svg, { pick, paint: ({ r, c }, x) => write(r * size + c, x), digit: (d) => (d >= 1 && d <= topOf(size) ? d : undefined), blank: 0 });
    pen = Math.min(pen, topOf(size));
    const numbers = Array.from({ length: topOf(size) }, (_, k) => String(k + 1));
    scale = segmented(numbers.map((x) => /** @type {[string, string]} */ ([x, ''])), String(pen), (v) => (pen = Number(v)), tr('Số đang điền'));
    scale.className = 'scale';
    scale.style.setProperty('--cols', String(numbers.length > 7 ? 5 : numbers.length));
    scale.querySelectorAll('button').forEach((b, k) => b.append(h('b', {}, numbers[k]), h('span', { class: 'track' }, h('span', { class: 'bar' })), h('small', {})));
    clear(board, h('div', { class: 'with-scale' }, h('div', {}, h('div', { class: 'pic' }, arrowKeys(svg)), scale)));
    draw();
  }

  /** Bỏ lời nhắn, vòng khoanh và số đang chỉ ra. */
  function forget() {
    circled = -1;
    showMust = false;
    clear(note);
  }

  /** Nét bắt đầu từ ô đã có đúng số đang điền thì là xoá. @param {import('./paint.js').Spot} at */
  function pick({ r, c }) {
    const i = r * size + c;
    if (start[i]) clear(note, tr('Số cho sẵn không đổi được.'));
    return g[i] === pen && !start[i] ? 0 : pen;
  }

  /** @param {number} i @param {number} x */
  function write(i, x) {
    if (start[i] || g[i] === x) return;
    g[i] = x;
    order = order.filter((k) => k !== i);
    if (x) order.push(i);
    forget();
    draw();
  }

  const entries = () => order.map((i) => /** @type {[number, number]} */ ([i, g[i]]));

  /** Khoanh số điền sai đường đầu tiên, hoặc báo là chưa sai. */
  function check() {
    forget();
    const k = firstWrong(start, entries());
    circled = order[k] ?? -1;
    clear(
      note,
      k >= 0
        ? tr('Số sai đường đầu tiên là số {x} ở hàng {r}, cột {c}. Trước khi điền nó, bạn vẫn còn cách đạt mức tốt nhất.', { x: g[circled], r: Math.floor(circled / size) + 1, c: (circled % size) + 1 })
        : g.includes(0)
          ? tr('Chưa sai: từ đây vẫn còn cách đạt mức tốt nhất.')
          : tr('Đã tốt nhất rồi: bảng nào cũng có số lặp ít nhất {n} lần.', { n: size }),
    );
    draw();
  }

  /** Giữ các số còn đúng đường, máy điền nốt. */
  function machine() {
    forget();
    const wrong = firstWrong(start, entries());
    const keep = wrong < 0 ? order : order.slice(0, wrong);
    const base = [...start];
    for (const i of keep) base[i] = g[i];
    if (base.includes(0)) byMachine = true;
    g = finish(base) ?? base;
    order = [...keep, ...g.flatMap((_, i) => (base[i] ? [] : [i]))];
    clear(note, keep.length ? tr('Máy giữ các số còn đúng đường của bạn (số ô: {k}) rồi điền nốt.', { k: keep.length }) : tr('Máy điền một cách đạt mức tốt nhất.'));
    draw();
  }

  /** Chỉ ra số có ở mọi hàng hoặc mọi cột: ý chính của lời giải. */
  function must() {
    if (g.includes(0) || cliffs(g).length) return clear(note, tr('Hãy điền kín bảng cho đúng luật trước, rồi máy chỉ ra số đó.'));
    const on = !showMust;
    forget();
    showMust = on;
    const { x, rows } = crossing(g);
    if (on) clear(note, tr('Số {x} (ô vàng) có ở {where}, nên lặp ít nhất {n} lần. Bảng nào điền kín đúng luật cũng có một số như vậy.', { x, where: rows ? tr('mọi hàng') : tr('mọi cột'), n: size }));
    draw();
  }

  function drawMap() {
    press(mapBtn, Boolean(map));
    if (!map) return clear(mapBox);
    const { x, rows } = crossing(map);
    const k = map.filter((y) => y === x).length;
    clear(
      mapBox,
      h('p', {}, tr('Một bảng 20×20 đúng luật, máy điền ngẫu nhiên. Số {x} (ô vàng) có ở {where}, nên lặp ít nhất 20 lần. Ở bảng này nó lặp {k} lần.', { x, where: rows ? tr('mọi hàng') : tr('mọi cột'), k })),
      h('div', { class: 'board' }, scroller(mapSvg(map, 20, x))),
      h('p', {}, btn(tr('Bảng khác'), () => ((map = hills(20)), drawMap()), 'ghost')),
    );
    reveal(mapBtn, mapBox);
  }

  /** Vẽ lại mọi thứ theo bảng g. Các ô chỉ đổi số và màu, không dựng lại, nên nét đang quét không bị đứt. */
  function draw() {
    const top = topOf(size);
    const times = tally(g, top);
    const most = Math.max(...times);
    const list = times.flatMap((m, x) => (m === most ? [x] : [])).join(', ');
    const blanks = g.filter((x) => !x).length;
    const bad = cliffs(g);
    const done = !blanks && !bad.length;
    const best = done && most === size;
    const marked = showMust ? crossing(g).x : 0;

    const { legal, best: ways } = PUZZLES[size][level];
    const rare = tr('Trong {legal} cách điền đúng luật, chỉ {ways} cách làm được vậy.', { legal: big(legal), ways: big(ways) });
    clear(
      status,
      ...(bad.length
        ? [
            h('strong', { class: 'bad' }, tr('{a} và {b} ở hai ô chung cạnh mà hơn kém nhau {d}.', { a: g[bad[0][0]], b: g[bad[0][1]], d: Math.abs(g[bad[0][0]] - g[bad[0][1]]) })),
            h('span', {}, tr('Chỉ được hơn kém nhau không quá 1. Số cặp ô phạm luật: {k}.', { k: bad.length })),
          ]
        : best
          ? [h('strong', { class: 'ok' }, tr('Kín bảng mà không số nào lặp quá {m} lần!', { m: most })), byMachine ? h('span', {}, rare) : topMark(rare)]
          : done
            ? [h('strong', {}, tr('Đúng luật. Lặp nhiều nhất: {m} lần (số {list}).', { m: most, list })), h('span', {}, tr('Vẫn còn cách điền ít lặp hơn.'))]
            : order.length
              ? [h('strong', {}, tr('Ô trống: {k}.', { k: blanks })), h('span', {}, tr('Lặp nhiều nhất: {m} lần (số {list}). Hai ô chung cạnh hơn kém nhau không quá 1.', { m: most, list }))]
              : [
                  h('strong', {}, tr('Điền kín bảng, đừng để số nào lặp nhiều quá.')),
                  h('span', {}, tr('Hai ô chung cạnh hơn kém không quá 1. Chọn số rồi bấm hoặc quét vào ô.')),
                ]),
    );

    svg.querySelectorAll('.tcell').forEach((el, i) => {
      dress(/** @type {SVGElement} */ (el), g[i], top, start[i] > 0 && 'given', g[i] === marked && marked > 0 && 'must');
      const at = { r: Math.floor(i / size) + 1, c: (i % size) + 1, x: g[i] };
      el.setAttribute('aria-label', start[i] ? tr('Số {x}, hàng {r}, cột {c}, cho sẵn', at) : g[i] ? tr('Số {x}, hàng {r}, cột {c}', at) : tr('Ô trống, hàng {r}, cột {c}', at));
    });
    const longest = Math.max(2 * size, most);
    scale.querySelectorAll('button').forEach((b, k) => {
      const m = times[k + 1];
      b.classList.toggle('most', m === most && m > 1);
      b.setAttribute('aria-label', tr('Số {x}, số ô đã có: {m}', { x: k + 1, m }));
      /** @type {HTMLElement} */ (b.querySelector('.bar')).style.setProperty('--w', `${(100 * m) / longest}%`);
      /** @type {HTMLElement} */ (b.querySelector('small')).textContent = m ? `×${m}` : '';
    });
    press(mustBtn, showMust);

    // Vạch chắn giữa hai ô phạm luật, và vòng khoanh của máy. Nét lót màu giấy ở dưới để vẫn rõ trên ô đậm.
    const walls = bad.map(([i, j]) => `M${(j % size) * CELL + (j === i + 1 ? 0 : 18)} ${Math.floor(j / size) * CELL + (j === i + 1 ? 18 : 0)}${j === i + 1 ? 'v' : 'h'}${CELL - 36}`).join('');
    const ring = [true, false].map((halo) => {
      const line = penCircle((circled % size) * CELL + CELL / 2, Math.floor(circled / size) * CELL + CELL / 2, 29, 27);
      line.classList.toggle('halo', halo);
      return line;
    });
    svg.querySelector('.overlay')?.replaceChildren(...(walls ? [s('path', { d: walls, class: 'wall halo' }), s('path', { d: walls, class: 'wall' })] : []), ...(circled < 0 ? [] : ring));
    if (circled >= 0 && svg.parentElement) writeWhenSeen(svg.parentElement);
  }

  reset();
}
