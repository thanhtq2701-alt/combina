import { combine, finals, firstNumbers, invariant, merge, orders, plusInverse, text } from '../puzzles/merge.js';
import { clear, field, h } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';

/** @typedef {import('../puzzles/merge.js').Frac} Frac */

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

  const sizeSel = h('select', { 'aria-label': tr('Các số từ 1 đến') });
  for (let n = 3; n <= 8; n++) sizeSel.append(h('option', { value: n, selected: n === N }, n));
  sizeSel.addEventListener('change', () => {
    N = Number(sizeSel.value);
    results = [];
    reset();
  });
  const status = h('p', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'num-row board', role: 'group', 'aria-label': tr('Các số trên bảng') });
  const info = h('div', {});
  const note = h('p', { class: 'hint', 'aria-live': 'polite' });
  const undoBtn = h('button', { type: 'button', class: 'btn ghost', onclick: () => undo() }, tr('Lùi một bước'));
  const askBtn = h('button', { type: 'button', class: 'btn', onclick: () => ask() }, tr('Máy xét hết'));
  const invBtn = h('button', { type: 'button', class: 'btn ghost', onclick: () => ((showInv = !showInv), draw()) }, tr('Hiện 1 + 1/x'));
  clear(
    root,
    h(
      'div',
      { class: 'controls' },
      field(tr('Các số từ 1 đến'), sizeSel),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => reset() }, tr('Chơi lại')),
      undoBtn,
      invBtn,
      askBtn,
    ),
    h('p', {}, tr('Thử thách: chơi vài lần với thứ tự khác nhau. Bạn có làm cho số cuối cùng khác đi được không?')),
    status,
    board,
    info,
    note,
  );

  const now = () => boards[boards.length - 1];

  function reset() {
    boards = [firstNumbers(N)];
    picked = null;
    last = '';
    note.textContent = '';
    draw();
  }

  function undo() {
    if (boards.length < 2) return;
    // Lùi từ bảng đã xong thì bỏ luôn kết quả vừa ghi.
    if (now().length === 1) results.pop();
    boards.pop();
    picked = null;
    last = '';
    note.textContent = '';
    draw();
  }

  function ask() {
    const s = now();
    const out = finals(s);
    note.textContent = tr('Từ đây có {k} thứ tự chọn cặp. Máy đã xét hết, và số cuối cùng luôn là {x}.', { k: orders(s.length), x: out.join(', ') });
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
      note.textContent = '';
      if (now().length === 1) results.push(text(now()[0]));
    }
    draw();
  }

  function draw() {
    const s = now();
    const done = s.length === 1;
    status.className = `status${done ? ' ok' : ''}`;
    const next = done
      ? tr('Số cuối cùng là {x}.', { x: text(s[0]) })
      : picked === null
        ? tr('Bấm hai số để thay chúng bằng ab/(a + b + 1).')
        : tr('Đang chọn {a}. Bấm số thứ hai.', { a: text(s[picked]) });
    status.textContent = last && picked === null ? `${last} ${next}` : next;
    askBtn.toggleAttribute('disabled', done);
    undoBtn.toggleAttribute('disabled', boards.length < 2);
    invBtn.setAttribute('aria-pressed', String(showInv));
    clear(
      board,
      ...s.map((x, i) =>
        h(
          'button',
          { type: 'button', class: `num-tile big${picked === i ? ' on' : ''}`, 'aria-pressed': String(picked === i), disabled: done, onclick: () => pick(i) },
          text(x),
          showInv ? h('small', {}, text(plusInverse(x))) : null,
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
