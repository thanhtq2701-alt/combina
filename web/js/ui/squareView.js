import { allowed, clashes, firstWrong, longest, reach } from '../puzzles/squares.js';
import { btn, clear, field, glue, h, noteBox, press, s, segmented, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, keepFocus } from './keys.js';
import { COLORS } from './rectView.js';
import { penCircle, topMark, writeWhenSeen } from './redPen.js';

/** @typedef {import('../puzzles/squares.js').Colouring} Colouring */

const CELL = 56;
const COLS = 6;

/**
 * Các số 1, 2, 3, … xếp thành hàng, mỗi số một ô.
 * @param {Colouring} c
 * @param {{ pair?: [number, number], circled?: number, notes?: number, onTap?: (n: number) => void, onKey?: (n: number, x: number) => void }} [o]
 *   pair: cặp số đang hỏng; circled: số bị bút đỏ khoanh; notes: số màu, để ghi các màu còn dùng được dưới số chưa tô.
 */
export function numbersSvg(c, { pair, circled, notes = 0, onTap, onKey } = {}) {
  const svg = svgBox('svg', COLS * CELL, Math.ceil(c.length / COLS) * CELL, 1, { class: 'numbers', role: 'group', 'aria-label': tr('Các số cần tô màu') });
  /** @param {number} n @returns {[number, number]} góc trên bên trái ô của số n */
  const corner = (n) => [((n - 1) % COLS) * CELL, Math.floor((n - 1) / COLS) * CELL];
  c.forEach((x, i) => {
    const n = i + 1;
    const [left, top] = corner(n);
    const small = x >= 0 ? COLORS[x].short() : notes ? allowed(c, n, notes).map((y) => COLORS[y].short()).join(' ') || '×' : '';
    const g = s(
      'g',
      { class: cls('ncell', x >= 0 ? COLORS[x].cls : 'blank', pair?.includes(n) && 'clash'), 'data-k': `n${n}`, 'data-r': Math.floor(i / COLS), 'data-c': i % COLS },
      s('rect', { x: left + 2, y: top + 2, width: CELL - 4, height: CELL - 4, rx: 8 }),
      s('text', { x: left + CELL / 2, y: top + (small ? 28 : 34), class: 'n' }, n),
      small ? s('text', { x: left + CELL / 2, y: top + 45, class: 'small' }, small) : null,
    );
    if (onTap) {
      clickable(g, tr('Số {n}: {color}', { n, color: x >= 0 ? COLORS[x].name() : tr('chưa tô') }), () => onTap(n));
      g.addEventListener('keydown', (e) => {
        const { key } = /** @type {KeyboardEvent} */ (e);
        if (/^[1-3]$/.test(key)) onKey?.(n, Number(key) - 1);
        else if (key === 'Backspace' || key === 'Delete') onKey?.(n, -1);
        else return;
        e.preventDefault();
      });
    }
    svg.append(g);
  });
  if (circled) {
    const [left, top] = corner(circled);
    // Nét lót màu giấy ở dưới, để bút đỏ vẫn rõ trên ô màu đỏ.
    for (const halo of [true, false]) {
      const line = penCircle(left + CELL / 2, top + CELL / 2, 27, 25);
      line.classList.toggle('halo', halo);
      svg.append(line);
    }
  }
  return svg;
}

/**
 * Câu đố: tô các số từ 1 trở đi cho xa nhất, hai số cùng màu không hơn kém nhau một số chính phương.
 * @param {HTMLElement} root @param {{ k: number }} opt k là số màu, 2 hoặc 3
 */
export function mountSquares(root, opt) {
  let k = opt.k;
  /** Tô được xa nhất tới số này. */
  let best = 0;
  /** @type {Colouring} */
  let c = [];
  /** Số bị khoanh: chỗ tô sai đường đầu tiên. */
  let circled = 0;
  let showNotes = false;
  let byMachine = false;

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const mark = h('div', {});
  const board = h('div', { class: 'board' });
  const note = noteBox();
  const notesBtn = btn(tr('Hiện màu còn dùng được'), () => ((showNotes = !showNotes), draw()), 'ghost');
  clear(
    root,
    h('div', { class: 'controls' }, field(tr('Số màu'), segmented([['2', '2'], ['3', '3']], String(k), (v) => ((k = Number(v)), reset()), tr('Số màu')))),
    status,
    mark,
    board,
    h('div', { class: 'actions' }, btn(tr('Máy xem giúp'), () => check(), 'ghost'), btn(tr('Máy tô tiếp'), () => machine(), 'ghost'), btn(tr('Làm lại'), () => reset(), 'ghost'), notesBtn),
    note,
  );

  function reset() {
    best = longest([], k).length;
    c = Array(best + 2).fill(-1);
    byMachine = false;
    circled = 0;
    clear(note);
    draw();
  }

  /** @param {number} n @param {number} x */
  function paint(n, x) {
    if (x >= k) return;
    c[n - 1] = x;
    circled = 0;
    clear(note);
    draw();
  }

  /** Chỉ ra số tô sai đường đầu tiên, hoặc báo là vẫn đúng đường. */
  function check() {
    const wrong = firstWrong(c, k);
    circled = wrong?.at ?? 0;
    clear(
      note,
      wrong
        ? tr('Số tô sai đường đầu tiên là {at}. Trước đó còn tô được tới {before}; tô {at} màu này thì xa nhất chỉ tới {after}.', wrong)
        : reach(c) === best
          ? tr('Đã xa nhất rồi: máy thử hết mọi cách, không cách nào tô được tới {n}.', { n: best + 1 })
          : reach(c)
            ? tr('Các số từ 1 đến {m} chưa sai đường: từ đó vẫn tô được tới {best}.', { m: reach(c), best })
            : tr('Hãy tô từ số 1 và không bỏ cách, máy mới xem được.'),
    );
    draw();
  }

  /** Giữ phần đầu còn đúng đường, máy tô nốt phần sau. */
  function machine() {
    const keep = (firstWrong(c, k)?.at ?? reach(c) + 1) - 1;
    if (keep < best) byMachine = true;
    c = [...longest(c.slice(0, keep), k), -1, -1];
    circled = 0;
    clear(
      note,
      keep ? tr('Máy giữ màu các số từ 1 đến {keep} rồi tô tiếp tới {best}. Không cách nào tô được tới {n}.', { keep, best, n: best + 1 }) : tr('Một cách tô tới {best}. Máy thử hết mọi cách, không cách nào tô được tới {n}.', { best, n: best + 1 }),
    );
    draw();
  }

  function draw() {
    const m = reach(c);
    const bad = clashes(c)[0];
    const far = m === best;
    clear(
      status,
      h(
        'strong',
        { class: far ? 'ok' : bad ? 'bad' : '' },
        far
          ? tr('Đã tô từ 1 đến {m}, xa nhất có thể!', { m })
          : bad
            ? glue(tr('{a} và {b} cùng màu mà hơn kém nhau {d} = {r}².', { a: bad[0], b: bad[1], d: bad[1] - bad[0], r: Math.sqrt(bad[1] - bad[0]) }))
            : m
              ? tr('Đã tô liền từ 1 đến {m}.', { m })
              : tr('Tô màu các số từ 1 trở đi, càng xa càng tốt.'),
      ),
      h('span', {}, glue(tr('Bấm một số để đổi màu. Hai số cùng màu không được hơn kém nhau một số chính phương: 1, 4, 9, 16, 25.'))),
    );
    clear(mark, far && !byMachine ? topMark(tr('Điểm tối đa: không cách tô nào đi xa hơn.')) : null);
    press(notesBtn, showNotes);
    keepFocus(board, () => {
      const svg = numbersSvg(c, {
        pair: bad,
        circled,
        notes: showNotes ? k : 0,
        onTap: (n) => paint(n, c[n - 1] + 1 < k ? c[n - 1] + 1 : -1),
        onKey: paint,
      });
      const pic = h('div', { class: 'pic' }, arrowKeys(svg));
      clear(board, circled ? writeWhenSeen(pic) : pic);
    });
  }

  reset();
}
