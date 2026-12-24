import { columnTops, goodStarts, hardGrid, redSteps, shuffled, sizeOf } from '../puzzles/numberSpread.js';
import { btn, clear, field, h, noteBox, press, s, segmented, selectBox, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, keepFocus } from './keys.js';
import { topMark } from './redPen.js';

/** @typedef {import('../puzzles/numberSpread.js').NumberGrid} NumberGrid */

const CELL = 72;

/**
 * Hình bảng số. step: số bước đã lan (ô có bước ≤ step thì đỏ), 0 là mới tô trước.
 * @param {NumberGrid} g @param {number[]} seeds các ô tô trước @param {number} step
 * @param {{ tops?: number[], good?: number[], onCell?: (i: number) => void }} [o] tops, good: các ô cần viền đậm
 */
export function numberGridSvg(g, seeds, step, { tops = [], good = [], onCell } = {}) {
  const n = sizeOf(g);
  const steps = redSteps(g, seeds);
  const svg = svgBox('svg', n * CELL, n * CELL, Math.min(1, 5.6 / n), { class: 'spread numbers', role: 'group', 'aria-label': tr('Bảng {rows}×{cols}', { rows: n, cols: n }) });
  g.forEach((x, i) => {
    const [r, c] = [Math.floor(i / n), i % n];
    const seed = steps[i] === 0;
    const red = !seed && steps[i] <= step;
    const mid = { x: c * CELL + CELL / 2, y: r * CELL + CELL / 2 };
    const el = s(
      'g',
      { class: cls('scell', seed && 'seed', red && 'red', red && steps[i] === step && 'arriving', tops.includes(i) && 'top', good.includes(i) && 'good'), 'data-k': i, 'data-r': r, 'data-c': c },
      s('rect', { x: c * CELL + 3, y: r * CELL + 3, width: CELL - 6, height: CELL - 6, rx: 10 }),
      s('text', { x: mid.x, y: mid.y + (red ? 2 : 8) }, x),
      red ? s('text', { x: mid.x, y: mid.y + 23, class: 'when' }, tr('bước {k}', { k: steps[i] })) : null,
    );
    if (onCell) {
      const where = { x, r: r + 1, c: c + 1, k: steps[i] };
      const label = seed ? tr('Số {x}, hàng {r}, cột {c}, tô trước', where) : red ? tr('Số {x}, hàng {r}, cột {c}: đỏ ở bước {k}', where) : tr('Số {x}, hàng {r}, cột {c}', where);
      clickable(el, label, () => onCell(i));
    }
    svg.append(el);
  });
  return onCell ? arrowKeys(svg) : svg;
}

/** Câu đố: tô trước càng ít ô càng tốt sao cho màu lan khắp bảng số. @param {HTMLElement} root @param {{ start: NumberGrid }} opt */
export function mountNumberSpread(root, { start }) {
  let g = start;
  let size = sizeOf(g);
  /** @type {'hard' | 'any'} */
  let kind = 'hard';
  /** @type {number[]} */
  let seeds = [];
  /** -1 là đang chọn ô, từ 0 trở đi là số bước đã lan. */
  let step = -1;
  let timer = 0;
  /** Số ô ít nhất người chơi đã dùng để lan khắp bảng này. */
  let record = Infinity;
  let showTops = false;
  /** @type {number[]} */
  let good = [];

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const note = noteBox();
  const runBtn = btn(tr('Chạy'), () => run());
  const topsBtn = btn(tr('Hiện số lớn nhất mỗi cột'), () => ((showTops = !showTops), draw()), 'ghost');
  clear(
    root,
    h(
      'div',
      { class: 'controls' },
      field(tr('Bảng'), selectBox([3, 4, 5, 6], size, (n) => ((size = n), fresh()), tr('Kích thước bảng'), (n) => `${n}×${n}`)),
      field(tr('Cách ghi số'), segmented([['hard', tr('Khó')], ['any', tr('Ngẫu nhiên')]], kind, (v) => ((kind = v), fresh()), tr('Cách ghi số'))),
    ),
    status,
    board,
    h('div', { class: 'actions' }, runBtn, btn(tr('Làm lại'), () => select([]), 'ghost'), btn(tr('Bảng khác'), () => fresh(), 'ghost')),
    h('div', { class: 'actions' }, topsBtn, btn(tr('Máy vét cạn'), () => ask(), 'ghost')),
    note,
  );

  function fresh() {
    g = kind === 'hard' ? hardGrid(size) : shuffled(size);
    record = Infinity;
    showTops = false;
    good = [];
    clear(note);
    select([]);
  }

  /** Về lúc chọn ô, với các ô tô trước cho sẵn. @param {number[]} chosen */
  function select(chosen) {
    clearInterval(timer);
    seeds = chosen;
    step = -1;
    draw();
  }

  const lastStep = () => Math.max(0, ...redSteps(g, seeds).filter(Number.isFinite));

  function run() {
    clearInterval(timer);
    const last = lastStep();
    step = Math.min(1, last);
    if (step < last)
      timer = window.setInterval(() => {
        step++;
        if (step >= last) clearInterval(timer);
        draw();
      }, 800);
    draw();
  }

  function ask() {
    good = goodStarts(g);
    const list = good.map((i) => g[i]).sort((a, b) => a - b).join(', ');
    clear(
      note,
      good.length === g.length
        ? tr('Máy tô trước thử từng ô một: trên bảng này, ô nào một mình cũng lan được khắp bảng.')
        : tr('Máy tô trước thử từng ô một. Ô một mình lan được khắp bảng: {list}. Có {k} ô như vậy trong {total} ô.', { list, k: good.length, total: g.length }),
    );
    draw();
  }

  /** Dòng trạng thái khi màu đã lan hết mức. */
  function verdict() {
    const left = redSteps(g, seeds).flatMap((x, i) => (x === Infinity ? [i] : []));
    const k = seeds.length;
    if (left.length)
      return [
        h('strong', {}, tr('Màu dừng lại. Số ô chưa đỏ: {n}.', { n: left.length })),
        h('span', {}, tr('Ví dụ số {x}: cùng hàng không có số đỏ nào nhỏ hơn, cùng cột không có số đỏ nào lớn hơn. Bấm ô để thêm hoặc bớt ô tô trước.', { x: g[left[0]] })),
      ];
    record = Math.min(record, k);
    return [
      h('strong', { class: 'ok' }, tr('Cả bảng đỏ! Số ô tô trước: k = {k}.', { k })),
      k > 1 ? h('span', {}, tr('Còn cách tô trước ít ô hơn. Bấm một ô đã chọn để bỏ nó.')) : topMark(tr('Không thể ít ô hơn.')),
    ];
  }

  function draw() {
    const done = step >= lastStep() && step >= 0;
    clear(
      status,
      ...(done
        ? verdict()
        : step >= 0
          ? [h('strong', {}, tr('Bước {s}…', { s: step }))]
          : [
              h('strong', {}, tr('Bấm chọn các ô tô trước. Đã chọn: {k}.', { k: seeds.length })),
              h('span', {}, tr('Số đỏ làm đỏ mọi số lớn hơn cùng hàng và mọi số nhỏ hơn cùng cột. Tô trước càng ít ô càng tốt.')),
              record < Infinity ? h('span', {}, tr('Ít nhất bạn đã làm được: k = {k}.', { k: record })) : null,
            ]),
    );
    runBtn.disabled = !seeds.length || (step >= 0 && !done);
    press(topsBtn, showTops);
    /** Bấm một ô: thêm hoặc bớt ô tô trước, kể cả khi đang xem kết quả. @param {number} i */
    const toggle = (i) => select(seeds.includes(i) ? seeds.filter((x) => x !== i) : [...seeds, i]);
    keepFocus(board, () => clear(board, h('div', { class: 'pic' }, numberGridSvg(g, seeds, step, { tops: showTops ? columnTops(g) : [], good, onCell: toggle }))));
  }

  draw();
}
