import { spreadSteps, survey } from '../puzzles/spread.js';
import { clear, field, h, s } from '../lib/dom.js';
import { clickable } from './boards.js';

/** @typedef {import('../puzzles/spread.js').Pos} Pos */

const CELL = 56;

/**
 * Hình bảng lan màu. step: số bước đã chạy (ô có bước ≤ step thì đỏ); -1 là chưa chạy.
 * @param {number} rows @param {number} cols @param {Pos[]} seeds @param {number} step
 * @param {(r: number, c: number) => void} [onCell]
 */
export function spreadSvg(rows, cols, seeds, step, onCell) {
  const d = spreadSteps(rows, cols, seeds);
  const svg = s('svg', { viewBox: `0 0 ${cols * CELL + 4} ${rows * CELL + 4}`, class: 'spread', role: 'group', 'aria-label': `Bảng ${rows}×${cols}` });
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const seed = d[r][c] === 0;
      const red = seed || (step >= 0 && d[r][c] <= step);
      const g = s(
        'g',
        { class: `scell${seed ? ' seed' : red ? ' red' : ''}` },
        s('rect', { x: c * CELL + 2, y: r * CELL + 2, width: CELL - 2, height: CELL - 2, rx: 6 }),
        red && !seed ? s('text', { x: c * CELL + 2 + CELL / 2, y: r * CELL + CELL / 2 + 8 }, d[r][c]) : null,
        seed ? s('text', { x: c * CELL + 2 + CELL / 2, y: r * CELL + CELL / 2 + 8 }, '●') : null,
      );
      if (onCell) clickable(g, `Ô hàng ${r + 1}, cột ${c + 1}${seed ? ', đang chọn' : ''}`, () => onCell(r, c));
      svg.append(g);
    }
  return svg;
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
  let step = -1;
  let timer = 0;

  const sizeSel = h('select', { 'aria-label': 'Kích thước bảng' });
  for (let n = 3; n <= 6; n++) sizeSel.append(h('option', { value: n, selected: n === size }, `${n}×${n}`));
  sizeSel.addEventListener('change', () => ((size = Number(sizeSel.value)), reset()));
  const mSel = h('select', { 'aria-label': 'Số ô ban đầu' });
  for (let k = 1; k <= 3; k++) mSel.append(h('option', { value: k, selected: k === m }, k));
  mSel.addEventListener('change', () => ((m = Number(mSel.value)), reset()));

  const status = h('p', { class: 'status', 'aria-live': 'polite' });
  const boardBox = h('div', { class: 'board' });
  const surveyBox = h('div', { class: 'survey' });
  clear(
    root,
    h(
      'div',
      { class: 'controls' },
      field('Bảng', sizeSel),
      field('Số ô ban đầu', mSel),
      h('button', { type: 'button', class: 'btn', onclick: () => run() }, 'Chạy'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => reset() }, 'Làm lại'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => doSurvey() }, 'Máy vét cạn'),
    ),
    status,
    boardBox,
    surveyBox,
  );

  function reset() {
    clearInterval(timer);
    seeds = [];
    step = -1;
    clear(surveyBox);
    draw();
  }

  /** @param {number} r @param {number} c */
  function toggle(r, c) {
    if (step >= 0) return;
    const i = seeds.findIndex((p) => p.r === r && p.c === c);
    if (i >= 0) seeds.splice(i, 1);
    else if (seeds.length < m) seeds.push({ r, c });
    draw();
  }

  function run() {
    if (seeds.length !== m) {
      status.textContent = `Chọn đủ ${m} ô ban đầu trước đã.`;
      return;
    }
    clearInterval(timer);
    const k = Math.max(...spreadSteps(size, size, seeds).flat());
    step = 0;
    draw();
    timer = window.setInterval(() => {
      step++;
      draw();
      if (step >= k) clearInterval(timer);
    }, 600);
  }

  function draw() {
    const k = Math.max(...spreadSteps(size, size, seeds).flat());
    status.textContent =
      step < 0
        ? `Bấm để chọn ${m} ô ban đầu (${seeds.length}/${m}), rồi bấm Chạy.`
        : step >= k
          ? `Cả bảng đỏ sau k = ${k} bước.`
          : `Bước ${step}…`;
    clear(boardBox, h('div', { class: 'pic' }, spreadSvg(size, size, seeds, step, toggle)));
  }

  function doSurvey() {
    const sv = survey(size, size, m);
    const ks = [...sv.histogram.keys()].sort((a, b) => a - b);
    clear(
      surveyBox,
      h('h3', {}, 'Máy vét cạn'),
      h('p', {}, `Có ${sv.total} cách chọn ${m} ô ban đầu trên bảng ${size}×${size}. Số bước nhỏ nhất là k = ${sv.best}.`),
      h('ul', {}, ...ks.map((k) => h('li', {}, `k = ${k}: ${sv.histogram.get(k)} cách`))),
      h(
        'button',
        {
          type: 'button',
          class: 'btn ghost',
          onclick: () => {
            clearInterval(timer);
            seeds = sv.bestExamples[Math.floor(Math.random() * sv.bestExamples.length)].slice();
            step = -1;
            draw();
          },
        },
        'Xem một cách tốt nhất',
      ),
    );
  }

  draw();
}
