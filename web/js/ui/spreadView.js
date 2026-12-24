import { spreadSteps, survey } from '../puzzles/spread.js';
import { btn, clear, field, h, s, selectBox, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { barList } from './bars.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, keepFocus } from './keys.js';
import { topMark } from './redPen.js';

/** @typedef {import('../puzzles/spread.js').Pos} Pos */

const CELL = 72;

/**
 * Hình bảng lan màu. step: số bước đã chạy (ô có bước ≤ step thì đỏ); -1 là chưa chạy.
 * @param {number} size @param {Pos[]} seeds @param {number} step @param {(r: number, c: number) => void} [onCell]
 */
export function spreadSvg(size, seeds, step, onCell) {
  const d = spreadSteps(size, size, seeds);
  const svg = svgBox('svg', size * CELL, size * CELL, Math.min(1, 5.6 / size), { class: 'spread', role: 'group', 'aria-label': tr('Bảng {rows}×{cols}', { rows: size, cols: size }) });
  d.forEach((row, r) =>
    row.forEach((when, c) => {
      const seed = when === 0;
      const red = !seed && step >= 0 && when <= step;
      const mid = { x: c * CELL + CELL / 2, y: r * CELL + CELL / 2 };
      const g = s(
        'g',
        { class: cls('scell', seed && 'seed', red && 'red', red && when === step && 'arriving'), 'data-k': `${r}-${c}`, 'data-r': r, 'data-c': c },
        s('rect', { x: c * CELL + 2, y: r * CELL + 2, width: CELL - 4, height: CELL - 4, rx: 10 }),
        red ? s('text', { x: mid.x, y: mid.y + 8 }, when) : null,
        seed ? s('circle', { cx: mid.x, cy: mid.y, r: 9 }) : null,
      );
      if (onCell) {
        const where = { r: r + 1, c: c + 1 };
        const label = seed ? tr('Ô hàng {r}, cột {c}, đang chọn', where) : red ? tr('Ô hàng {r}, cột {c}: đỏ ở bước {k}', { ...where, k: when }) : tr('Ô hàng {r}, cột {c}', where);
        clickable(g, label, () => onCell(r, c));
      }
      svg.append(g);
    }),
  );
  return onCell ? arrowKeys(svg) : svg;
}

/**
 * Câu đố: chọn m ô ban đầu, mỗi bước màu đỏ lan sang ô chung cạnh; cần bao nhiêu bước để đỏ cả bảng?
 * @param {HTMLElement} root @param {{ size: number, seeds: number }} opt
 */
export function mountSpread(root, opt) {
  let size = opt.size;
  let m = opt.seeds;
  /** @type {Pos[]} */
  let seeds = [];
  /** -1 là đang chọn ô, từ 0 trở đi là số bước đã lan. */
  let step = -1;
  let timer = 0;
  /** Kết quả vét cạn của cỡ bảng và số ô đang chọn, tính một lần. @type {ReturnType<typeof survey> | null} */
  let known = null;
  const all = () => (known ??= survey(size, size, m));

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const surveyBox = h('div', { class: 'survey' });
  const runBtn = btn(tr('Chạy'), () => run());
  clear(
    root,
    h(
      'div',
      { class: 'controls' },
      field(tr('Bảng'), selectBox([3, 4, 5, 6], size, (n) => change(() => (size = n)), tr('Kích thước bảng'), (n) => `${n}×${n}`)),
      field(tr('Số ô ban đầu'), selectBox([1, 2, 3], m, (k) => change(() => (m = k)), tr('Số ô ban đầu'))),
    ),
    status,
    board,
    h('div', { class: 'actions' }, runBtn, btn(tr('Làm lại'), () => reset(), 'ghost'), btn(tr('Máy vét cạn'), () => showSurvey(), 'ghost')),
    surveyBox,
  );

  /** @param {() => void} apply */
  function change(apply) {
    apply();
    known = null;
    clear(surveyBox);
    reset();
  }

  /** @param {Pos[]} [chosen] */
  function reset(chosen = []) {
    clearInterval(timer);
    seeds = chosen;
    step = -1;
    draw();
  }

  /** @param {number} r @param {number} c */
  function toggle(r, c) {
    // Đang xem kết quả mà bấm một ô thì bắt đầu lượt chọn mới từ ô đó.
    if (step >= 0) return reset([{ r, c }]);
    const i = seeds.findIndex((p) => p.r === r && p.c === c);
    if (i >= 0) seeds.splice(i, 1);
    else if (seeds.length < m) seeds.push({ r, c });
    draw();
  }

  const stepsNeeded = () => Math.max(...spreadSteps(size, size, seeds).flat());

  function run() {
    clearInterval(timer);
    const k = stepsNeeded();
    step = 0;
    draw();
    timer = window.setInterval(() => {
      step++;
      draw();
      if (step >= k) clearInterval(timer);
    }, 650);
  }

  function draw() {
    const k = stepsNeeded();
    const done = step >= k;
    const best = done && k === all().best;
    clear(
      status,
      h('strong', { class: best ? 'ok' : '' }, step < 0 ? tr('Bấm chọn các ô ban đầu: {k}/{m}.', { m, k: seeds.length }) : done ? tr('Cả bảng đỏ sau k = {k} bước.', { k }) : tr('Bước {s}…', { s: step })),
      h('span', {}, step < 0 ? tr('Màu đỏ lan sang ô chung cạnh. Chọn sao cho cả bảng đỏ nhanh nhất.') : done && !best ? tr('Còn cách chọn nhanh hơn.') : null),
      best ? topMark(tr('Không cách chọn nào nhanh hơn.')) : null,
    );
    runBtn.disabled = seeds.length !== m || (step >= 0 && !done);
    keepFocus(board, () => clear(board, h('div', { class: 'pic' }, spreadSvg(size, seeds, step, toggle))));
  }

  function showSurvey() {
    const { total, best, histogram, bestExamples } = all();
    clear(
      surveyBox,
      h('h3', {}, tr('Kết quả vét cạn')),
      h('p', {}, tr('Có {total} cách chọn {m} ô ban đầu trên bảng {n}×{n}. Số bước nhỏ nhất là k = {best}.', { total, m, n: size, best })),
      h('p', { class: 'src' }, tr('Số cách chọn ứng với mỗi giá trị của k:')),
      barList([...histogram].sort(([a], [b]) => a - b).map(([k, ways]) => ({ name: `k = ${k}`, value: ways }))),
      h('p', { class: 'actions' }, btn(tr('Xem một cách tốt nhất'), () => reset(bestExamples[Math.floor(Math.random() * bestExamples.length)].slice()), 'ghost')),
    );
  }

  draw();
}
