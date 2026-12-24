import { btn, clear, field, h, noteBox, press, selectBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { keepFocus } from './keys.js';
import { topMark } from './redPen.js';

/**
 * Luật của một trò "thay hai số bằng một số": khung chơi bên dưới dùng chung cho mọi luật.
 * @template X Một số trên bảng.
 * @typedef {object} MergeRule
 * @property {(N: number) => X[]} first Bảng lúc đầu.
 * @property {(a: X, b: X) => X} combine Số viết thay cho a và b.
 * @property {(x: X) => string} text
 * @property {(x: X) => Node | string} face Mặt ô số.
 * @property {() => string} prompt Dòng trạng thái khi chưa chọn số nào.
 * @property {() => string} question Câu gợi tò mò bên dưới, không lộ ý chính của lời giải.
 * @property {(s: X[]) => string} ask Máy xét hết từ bảng s.
 * @property {{ label: () => string, small: (x: X) => string | null, info: (boards: X[][]) => string }} peek
 *   Nút gợi ý: chữ nhỏ dưới mỗi số, và một dòng nói về các bảng từ đầu tới giờ.
 * @property {{ all: (s: X[]) => X[], why: () => string }} [goal] Trò tìm cho đủ mọi số cuối cùng có thể có; đủ thì được điểm 10.
 */

/**
 * Bấm hai số để thay, tới khi còn một số.
 * @template X
 * @param {HTMLElement} root @param {{ rule: MergeRule<X>, N: number, sizes: number[] }} opt
 */
export function mountMerge(root, { rule, N: start, sizes }) {
  const { text, goal } = rule;
  let N = start;
  /** Bảng qua từng bước; phần tử cuối là bảng hiện tại. @type {X[][]} */
  let boards = [rule.first(N)];
  /** @type {number | null} */
  let picked = null;
  let last = '';
  let peeking = false;
  /** Số cuối cùng của các lần chơi với cùng N. @type {string[]} */
  let results = [];

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const mark = h('div', {});
  const board = h('div', { class: 'board' });
  const info = h('div', {});
  const note = noteBox();
  const undoBtn = btn(tr('Lùi một bước'), () => undo(), 'ghost');
  const askBtn = btn(tr('Máy xét hết'), () => clear(note, rule.ask(now())), 'ghost');
  const peekBtn = btn(rule.peek.label(), () => ((peeking = !peeking), draw()), 'ghost');
  clear(
    root,
    h('div', { class: 'controls' }, field(tr('Các số từ 1 đến'), selectBox(sizes, N, (n) => ((N = n), (results = []), reset()), tr('Các số từ 1 đến')))),
    status,
    mark,
    board,
    info,
    h('div', { class: 'actions' }, askBtn, btn(tr('Chơi lại'), () => reset(), 'ghost'), undoBtn, peekBtn),
    note,
  );

  const now = () => boards[boards.length - 1];

  function reset() {
    boards = [rule.first(N)];
    picked = null;
    last = '';
    clear(note);
    draw();
  }

  function undo() {
    if (boards.length < 2) return;
    // Lùi từ bảng đã xong thì bỏ kết quả vừa ghi; trò tìm cho đủ thì số đã gặp vẫn tính.
    if (now().length === 1 && !goal) results.pop();
    boards.pop();
    picked = null;
    last = '';
    clear(note);
    draw();
  }

  /** @param {number} i */
  function pick(i) {
    const s = now();
    if (picked === null) picked = i;
    else if (picked === i) picked = null;
    else {
      const a = s[picked];
      const b = s[i];
      const c = rule.combine(a, b);
      last = tr('Vừa thay {a} và {b} bằng {c}.', { a: text(a), b: text(b), c: text(c) });
      boards.push([...s.filter((_, k) => k !== picked && k !== i), c]);
      picked = null;
      clear(note);
      if (now().length === 1 && !(goal && results.includes(text(c)))) results.push(text(c));
      draw(true);
      return;
    }
    draw();
  }

  /** Đang ở cuối một lần chơi và đã gặp mọi số cuối cùng có thể có. */
  const foundAll = () => goal && now().length === 1 && goal.all(boards[0]).every((x) => results.includes(text(x)));

  /** @param {boolean} [fresh] số cuối bảng vừa được viết thêm */
  function draw(fresh = false) {
    const s = now();
    const done = s.length === 1;
    clear(
      status,
      h('strong', { class: done ? 'ok' : '' }, done ? tr('Số cuối cùng là {x}.', { x: text(s[0]) }) : picked === null ? rule.prompt() : tr('Đang chọn {a}. Bấm số thứ hai.', { a: text(s[picked]) })),
      h('span', {}, last && picked === null ? last : rule.question()),
    );
    clear(mark, foundAll() ? topMark(/** @type {NonNullable<typeof goal>} */ (goal).why()) : null);
    askBtn.disabled = done;
    undoBtn.disabled = boards.length < 2;
    press(peekBtn, peeking);
    keepFocus(board, () =>
      clear(
        board,
        h(
          'div',
          { class: 'num-row', role: 'group', 'aria-label': tr('Các số trên bảng') },
          ...s.map((x, i) =>
            h(
              'button',
              {
                type: 'button',
                class: cls('num-tile big', picked === i && 'on', fresh && i === s.length - 1 && 'arriving'),
                'data-k': `tile-${i}`,
                'aria-pressed': String(picked === i),
                disabled: done,
                onclick: () => pick(i),
              },
              rule.face(x),
              peeking ? h('small', {}, rule.peek.small(x)) : null,
            ),
          ),
        ),
      ),
    );
    const found = goal ? [...results].sort((a, b) => Number(a) - Number(b)).join(', ') : results.join('; ');
    clear(
      info,
      peeking ? h('p', { class: 'src' }, rule.peek.info(boards)) : null,
      results.length ? h('p', { class: 'src' }, goal ? tr('Các số cuối cùng đã gặp: {list}.', { list: found }) : tr('Số cuối cùng của các lần chơi: {list}.', { list: found })) : null,
    );
  }
  draw();
}
