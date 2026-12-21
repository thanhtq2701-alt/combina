import { SIZE, lampGrid, press, solveLamps, sums } from '../puzzles/lamps.js';
import { clear, field, h, s, segmented, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { clickable } from './boards.js';
import { COLORS } from './rectView.js';

/** Thứ tự đổi màu: xanh (0) → vàng (1) → đỏ (2). */
const CYCLE = [COLORS[2], COLORS[1], COLORS[0]];
const CELL = 50;

/**
 * Hình bảng đèn. marks: số lần nên bấm ở mỗi ô; showSums: ghi số dư của hàng và cột.
 * @param {number[]} g @param {{ marks?: number[] | null, showSums?: boolean, onPress?: (r: number, c: number) => void }} [o]
 */
export function lampSvg(g, o = {}) {
  const extra = o.showSums ? 34 : 0;
  const side = SIZE * CELL + 4;
  const svg = svgBox('svg', side + extra, side + extra, 1.3, { class: 'lamps', role: 'group', 'aria-label': tr('Bảng đèn 4×4') });
  g.forEach((x, i) => {
    const r = Math.floor(i / SIZE);
    const c = i % SIZE;
    const cx = c * CELL + CELL / 2 + 2;
    const cy = r * CELL + CELL / 2 + 2;
    const n = o.marks?.[i] ?? 0;
    const el = s(
      'g',
      { class: `lamp ${CYCLE[x].cls}${n ? ' good' : ''}` },
      s('rect', { x: c * CELL + 4, y: r * CELL + 4, width: CELL - 4, height: CELL - 4, rx: 8 }),
      s('circle', { cx, cy, r: 17 }),
      s('text', { x: cx, y: cy + 5 }, n ? `×${n}` : CYCLE[x].short()),
    );
    if (o.onPress) {
      const fn = o.onPress;
      clickable(el, tr('Đèn hàng {r}, cột {c}: {color}', { r: r + 1, c: c + 1, color: CYCLE[x].name() }), () => fn(r, c));
    }
    svg.append(el);
  });
  if (o.showSums) {
    const t = sums(g);
    t.rows.forEach((v, r) => svg.append(s('text', { x: side + 14, y: r * CELL + CELL / 2 + 8, class: 'sum' }, v)));
    t.cols.forEach((v, c) => svg.append(s('text', { x: c * CELL + CELL / 2 + 2, y: side + 22, class: 'sum' }, v)));
  }
  return svg;
}

/** Bảng đèn 4×4: bấm để đổi màu theo hàng và cột, tới trạng thái đích. @param {HTMLElement} root */
export function mountLamps(root) {
  const corner = lampGrid();
  corner[0] = 1;
  const goals = { all: lampGrid(1), corner };
  /** @type {'all' | 'corner'} */
  let goal = 'all';
  let g = lampGrid();
  let count = 0;
  let showSums = false;
  /** @type {number[] | null} */
  let marks = null;

  const status = h('p', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const note = h('p', { class: 'hint', 'aria-live': 'polite' });
  const sumBtn = h('button', { type: 'button', class: 'btn ghost', 'aria-pressed': 'false', onclick: () => ((showSums = !showSums), draw()) }, tr('Hiện số dư hàng, cột'));
  clear(
    root,
    h(
      'div',
      { class: 'controls' },
      field(
        tr('Đích'),
        segmented([['all', tr('Cả 16 đèn vàng')], ['corner', tr('Chỉ đèn góc vàng')]], goal, (v) => {
          goal = v;
          reset();
        }),
      ),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => reset() }, tr('Làm lại')),
      sumBtn,
      h('button', { type: 'button', class: 'btn', onclick: () => ask() }, tr('Máy giải')),
    ),
    status,
    board,
    note,
  );

  function reset() {
    g = lampGrid();
    count = 0;
    marks = null;
    note.textContent = '';
    draw();
  }

  function ask() {
    marks = solveLamps(g, goals[goal]);
    note.textContent = marks
      ? tr('Từ đây cần ít nhất {n} lần bấm. Bấm các ô viền đậm, đúng số lần ghi trên ô, thứ tự nào cũng được.', { n: marks.reduce((a, b) => a + b, 0) })
      : tr('Không tới được đích: mỗi lần bấm, số dư của mọi hàng cùng tăng 1 (chia 3 lấy dư), nên các hàng luôn có số dư bằng nhau. Ở đích thì chúng không bằng nhau.');
    if (!marks) showSums = true;
    draw();
  }

  /** @param {number} r @param {number} c */
  function hit(r, c) {
    const i = r * SIZE + c;
    g = press(g, r, c);
    count++;
    // Bấm đúng ô máy chỉ thì trừ dần, bấm ô khác thì lời chỉ dẫn không còn đúng.
    if (marks?.[i]) marks = marks.map((x, j) => (j === i ? x - 1 : x));
    else {
      marks = null;
      note.textContent = '';
    }
    draw();
  }

  function draw() {
    const done = g.every((x, i) => x === goals[goal][i]);
    if (done) {
      marks = null;
      note.textContent = '';
    }
    status.className = `status${done ? ' ok' : ''}`;
    status.textContent = done ? tr('Tới đích! Số lần bấm: {n}.', { n: count }) : tr('Số lần bấm: {n}. Bấm một ô để đổi màu cả hàng và cột của nó.', { n: count });
    sumBtn.setAttribute('aria-pressed', String(showSums));
    clear(board, h('div', { class: 'pic' }, lampSvg(g, { marks, showSums, onPress: hit })));
    if (showSums) board.append(h('p', { class: 'src' }, tr('Số ở rìa: tính xanh = 0, vàng = 1, đỏ = 2, cộng theo hàng hoặc cột rồi chia 3 lấy dư.')));
  }
  draw();
}
