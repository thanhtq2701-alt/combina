import { combine, finals, firstNumbers, invariant, merge, orders, plusInverse, text } from '../puzzles/merge.js';
import { btn, clear, field, glue, h, noteBox, press, selectBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { keepFocus } from './keys.js';

/** @typedef {import('../puzzles/merge.js').Frac} Frac */

/** Phân số viết tử trên, mẫu dưới; số nguyên viết thường. @param {Frac} x */
export const fraction = (x) =>
  x.d === 1n ? h('span', {}, String(x.n)) : h('span', { class: 'frac', role: 'img', 'aria-label': text(x) }, h('span', {}, String(x.n)), h('span', {}, String(x.d)));

/**
 * Trò thay hai số bằng ab/(a + b + 1): bấm hai số để thay, tới khi còn một số.
 * @param {HTMLElement} root @param {{ N: number }} opt
 */
export function mountMerge(root, opt) {
  let N = opt.N;
  /** Bảng qua từng bước; phần tử cuối là bảng hiện tại. @type {Frac[][]} */
  let boards = [firstNumbers(N)];
  /** @type {number | null} */
  let picked = null;
  let last = '';
  let showInv = false;
  /** Số cuối cùng của các lần chơi với cùng N. @type {string[]} */
  let results = [];

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const info = h('div', {});
  const note = noteBox();
  const undoBtn = btn(tr('Lùi một bước'), () => undo(), 'ghost');
  const askBtn = btn(tr('Máy xét hết'), () => ask(), 'ghost');
  const invBtn = btn(tr('Hiện 1 + 1/x'), () => ((showInv = !showInv), draw()), 'ghost');
  clear(
    root,
    h('div', { class: 'controls' }, field(tr('Các số từ 1 đến'), selectBox([3, 4, 5, 6, 7, 8], N, (n) => ((N = n), (results = []), reset()), tr('Các số từ 1 đến')))),
    status,
    board,
    info,
    h('div', { class: 'actions' }, askBtn, btn(tr('Chơi lại'), () => reset(), 'ghost'), undoBtn, invBtn),
    note,
  );

  const now = () => boards[boards.length - 1];

  function reset() {
    boards = [firstNumbers(N)];
    picked = null;
    last = '';
    clear(note);
    draw();
  }

  function undo() {
    if (boards.length < 2) return;
    // Lùi từ bảng đã xong thì bỏ luôn kết quả vừa ghi.
    if (now().length === 1) results.pop();
    boards.pop();
    picked = null;
    last = '';
    clear(note);
    draw();
  }

  function ask() {
    const s = now();
    clear(note, tr('Từ đây có {k} thứ tự chọn cặp. Máy đã xét hết, và số cuối cùng luôn là {x}.', { k: orders(s.length), x: finals(s).join(', ') }));
  }

  /** @param {number} i */
  function pick(i) {
    const s = now();
    if (picked === null) picked = i;
    else if (picked === i) picked = null;
    else {
      last = tr('Vừa thay {a} và {b} bằng {c}.', { a: text(s[picked]), b: text(s[i]), c: text(combine(s[picked], s[i])) });
      boards.push(merge(s, picked, i));
      picked = null;
      clear(note);
      if (now().length === 1) results.push(text(now()[0]));
      draw(true);
      return;
    }
    draw();
  }

  /** @param {boolean} [fresh] số cuối bảng vừa được viết thêm */
  function draw(fresh = false) {
    const s = now();
    const done = s.length === 1;
    clear(
      status,
      h('strong', { class: done ? 'ok' : '' }, done ? tr('Số cuối cùng là {x}.', { x: text(s[0]) }) : picked === null ? glue(tr('Bấm hai số để thay chúng bằng ab/(a + b + 1).')) : tr('Đang chọn {a}. Bấm số thứ hai.', { a: text(s[picked]) })),
      h('span', {}, last && picked === null ? last : tr('Thử nhiều thứ tự khác nhau: bạn có làm cho số cuối cùng khác đi được không?')),
    );
    askBtn.disabled = done;
    undoBtn.disabled = boards.length < 2;
    press(invBtn, showInv);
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
              fraction(x),
              showInv ? h('small', {}, text(plusInverse(x))) : null,
            ),
          ),
        ),
      ),
    );
    clear(
      info,
      showInv ? h('p', { class: 'src' }, tr('Số nhỏ bên dưới là 1 + 1/x. Tích của các số nhỏ này bằng {p}.', { p: text(invariant(s)) })) : null,
      results.length ? h('p', { class: 'src' }, tr('Số cuối cùng của các lần chơi: {list}.', { list: results.join('; ') })) : null,
    );
  }
  draw();
}
