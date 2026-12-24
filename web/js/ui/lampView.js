import { SIZE, lampGrid, press as pressLamp, solveLamps, sums } from '../puzzles/lamps.js';
import { btn, clear, field, glue, h, noteBox, press, s, segmented, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, keepFocus } from './keys.js';
import { COLORS } from './rectView.js';
import { topMark } from './redPen.js';

/** Thứ tự đổi màu: xanh (0) → vàng (1) → đỏ (2). */
const CYCLE = [COLORS[2], COLORS[1], COLORS[0]];
const CELL = 74;

/**
 * Hình bảng đèn. marks: số lần nên bấm ở mỗi ô; showSums: ghi số dư của hàng và cột;
 * hit: ô vừa bấm, để đèn cùng hàng, cùng cột sáng lên lần lượt.
 * @param {number[]} g
 * @param {{ marks?: number[] | null, showSums?: boolean, hit?: { r: number, c: number } | null, onPress?: (r: number, c: number) => void }} [o]
 */
export function lampSvg(g, o = {}) {
  const side = SIZE * CELL;
  const extra = o.showSums ? 40 : 0;
  const svg = svgBox('svg', side + extra, side + extra, 1, { class: 'lamps', role: 'group', 'aria-label': tr('Bảng đèn 4×4') });
  g.forEach((x, i) => {
    const r = Math.floor(i / SIZE);
    const c = i % SIZE;
    const [cx, cy] = [c * CELL + CELL / 2, r * CELL + CELL / 2];
    const n = o.marks?.[i] ?? 0;
    const lit = o.hit && (o.hit.r === r || o.hit.c === c);
    const el = s(
      'g',
      { class: cls('lamp', CYCLE[x].cls, n > 0 && 'good', lit && 'changed'), 'data-k': i, 'data-r': r, 'data-c': c, vars: { '--i': o.hit ? Math.abs(o.hit.r - r) + Math.abs(o.hit.c - c) : 0 } },
      s('rect', { x: c * CELL + 3, y: r * CELL + 3, width: CELL - 6, height: CELL - 6, rx: 12 }),
      s('circle', { cx, cy, r: 25, class: 'bulb' }),
      s('ellipse', { cx: cx - 8, cy: cy - 11, rx: 8, ry: 4.5, class: 'shine' }),
      s('text', { x: cx, y: cy + 6 }, n ? `×${n}` : CYCLE[x].short()),
    );
    if (o.onPress) {
      const fn = o.onPress;
      const what = { r: r + 1, c: c + 1, color: CYCLE[x].name(), n };
      clickable(el, n ? tr('Đèn hàng {r}, cột {c}: {color}. Số lần nên bấm: {n}', what) : tr('Đèn hàng {r}, cột {c}: {color}', what), () => fn(r, c));
    }
    svg.append(el);
  });
  if (o.showSums) {
    const t = sums(g);
    t.rows.forEach((v, r) => svg.append(s('text', { x: side + 20, y: r * CELL + CELL / 2 + 7, class: 'sum' }, v)));
    t.cols.forEach((v, c) => svg.append(s('text', { x: c * CELL + CELL / 2, y: side + 27, class: 'sum' }, v)));
  }
  return o.onPress ? arrowKeys(svg) : svg;
}

/** @param {number[]} xs */
const total = (xs) => xs.reduce((a, b) => a + b, 0);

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

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const legend = h('p', { class: 'src' });
  const note = noteBox();
  const sumBtn = btn(tr('Hiện số dư hàng, cột'), () => ((showSums = !showSums), draw()), 'ghost');
  clear(
    root,
    h(
      'div',
      { class: 'controls' },
      field(
        tr('Đích'),
        segmented([['all', tr('Cả 16 đèn vàng')], ['corner', tr('Chỉ đèn góc')]], goal, (v) => {
          goal = v;
          reset();
        }, tr('Đích')),
      ),
    ),
    status,
    board,
    legend,
    h('div', { class: 'actions' }, btn(tr('Máy giải'), () => ask(), 'ghost'), btn(tr('Làm lại'), () => reset(), 'ghost'), sumBtn),
    note,
  );

  function reset() {
    g = lampGrid();
    count = 0;
    marks = null;
    clear(note);
    draw();
  }

  function ask() {
    marks = solveLamps(g, goals[goal]);
    clear(
      note,
      marks
        ? tr('Từ đây cần ít nhất {n} lần bấm. Bấm các ô viền đậm, đúng số lần ghi trên ô, thứ tự nào cũng được.', { n: total(marks) })
        : tr('Không tới được đích: mỗi lần bấm, số dư của mọi hàng cùng tăng 1 (chia 3 lấy dư), nên các hàng luôn có số dư bằng nhau. Ở đích thì chúng không bằng nhau.'),
    );
    if (!marks) showSums = true;
    draw();
  }

  /** @param {number} r @param {number} c */
  function hit(r, c) {
    const i = r * SIZE + c;
    g = pressLamp(g, r, c);
    count++;
    // Bấm đúng ô máy chỉ thì trừ dần, bấm ô khác thì lời chỉ dẫn không còn đúng.
    if (marks?.[i]) marks = marks.map((x, j) => (j === i ? x - 1 : x));
    else {
      marks = null;
      clear(note);
    }
    draw({ r, c });
  }

  /** @param {{ r: number, c: number } | null} [pressed] ô vừa bấm */
  function draw(pressed = null) {
    const done = g.every((x, i) => x === goals[goal][i]);
    if (done) {
      marks = null;
      clear(note);
    }
    const least = done ? total(solveLamps(lampGrid(), goals[goal]) ?? []) : 0;
    clear(
      status,
      h('strong', { class: done ? 'ok' : '' }, done ? tr('Tới đích! Số lần bấm: {n}.', { n: count }) : tr('Số lần bấm: {n}.', { n: count })),
      h('span', {}, !done ? glue(tr('Bấm một ô để đổi màu cả hàng và cột của nó: xanh → vàng → đỏ → xanh.')) : count > least ? tr('Còn cách ít lần bấm hơn.') : null),
      done && count === least ? topMark(tr('Không thể ít lần bấm hơn.')) : null,
    );
    press(sumBtn, showSums);
    clear(legend, showSums ? tr('Số ở rìa: tính xanh = 0, vàng = 1, đỏ = 2, cộng theo hàng hoặc cột rồi chia 3 lấy dư.') : null);
    keepFocus(board, () => clear(board, h('div', { class: 'pic' }, lampSvg(g, { marks, showSums, hit: pressed, onPress: hit }))));
  }
  draw();
}
