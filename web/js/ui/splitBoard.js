import { clear, h } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';

/** @template S, M @typedef {import('./play.js').Board<S, M>} Board */
/** @typedef {import('../games/split.js').SplitMove} SplitMove */

/** Các số trên bảng, chỉ để xem. @param {number[]} numbers @param {(v: number, i: number) => string | false} [state] */
export const numberRow = (numbers, state = () => false) =>
  h('div', { class: 'num-row' }, ...numbers.map((v, i) => h('span', { class: cls('num-tile', v > 2 && 'big', state(v, i)) }, v)));

/** Bàn tách số: bấm một số trên bảng, rồi chọn cách tách. @type {Board<number[], SplitMove>} */
export const splitBoard = {
  render(s, o) {
    const good = o.highlight ?? [];
    const { chosen, last } = o;
    if (o.still) {
      const target = chosen ? s.indexOf(chosen.value) : -1;
      const better = good.length && !good.some((m) => m.value === chosen?.value) ? s.indexOf(good[0].value) : -1;
      return numberRow(s, (_, i) => cls(i === target && 'chosen', i === better && 'good'));
    }
    // Hai số vừa viết thêm, để làm nổi lên một lúc.
    const written = o.fresh && last ? [last.move.a, last.move.value - last.move.a] : [];
    const ways = h('div', { class: 'take-row' });
    /** @type {HTMLButtonElement[]} */
    const tiles = [];
    /** @param {number} i */
    const select = (i) => {
      const v = s[i];
      tiles.forEach((t, j) => {
        t.classList.toggle('on', i === j);
        t.setAttribute('aria-pressed', String(i === j));
      });
      clear(
        ways,
        ...Array.from({ length: Math.floor(v / 2) }, (_, k) => k + 1).map((a) =>
          h(
            'button',
            {
              type: 'button',
              class: cls('take-btn', good.some((m) => m.value === v && m.a === a) && 'good'),
              'data-k': `way-${a}`,
              disabled: !o.onMove,
              onclick: () => o.onMove?.({ value: v, a }),
            },
            `${v} = ${a} + ${v - a}`,
          ),
        ),
      );
    };
    s.forEach((v, i) => {
      const fresh = written.indexOf(v);
      if (fresh >= 0) written.splice(fresh, 1);
      tiles.push(
        h(
          'button',
          {
            type: 'button',
            class: cls('num-tile', v > 2 && 'big', good.some((m) => m.value === v) && 'good', fresh >= 0 && 'arriving'),
            'data-k': `tile-${i}`,
            disabled: v < 2 || s[0] <= 2 || !o.onMove,
            onclick: () => select(i),
          },
          v,
        ),
      );
    });
    if (s[0] > 2) select(good.length ? s.indexOf(good[0].value) : 0);
    return h('div', { class: 'split' }, h('div', { class: 'num-row', role: 'group', 'aria-label': tr('Các số trên bảng') }, ...tiles), ways);
  },
};
