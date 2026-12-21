import { clear, h } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';

/** @template S, M @typedef {import('./play.js').Board<S, M>} Board */
/** @typedef {import('../games/split.js').SplitMove} SplitMove */

/** Bàn tách số: bấm một số trên bảng, rồi chọn cách tách. @type {Board<number[], SplitMove>} */
export const splitBoard = {
  render(s, o) {
    const good = o.highlight ?? [];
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
              class: `take-btn${good.some((m) => m.value === v && m.a === a) ? ' good' : ''}`,
              disabled: !o.onMove,
              onclick: () => o.onMove?.({ value: v, a }),
            },
            `${v} = ${a} + ${v - a}`,
          ),
        ),
      );
    };
    s.forEach((v, i) =>
      tiles.push(
        h(
          'button',
          {
            type: 'button',
            class: `num-tile${v > 2 ? ' big' : ''}${good.some((m) => m.value === v) ? ' good' : ''}`,
            disabled: v < 2 || s[0] <= 2,
            onclick: () => select(i),
          },
          v,
        ),
      ),
    );
    if (s[0] > 2) {
      const g = good.length ? s.indexOf(good[0].value) : 0;
      select(g);
    }
    return h('div', {}, h('div', { class: 'num-row', role: 'group', 'aria-label': tr('Các số trên bảng') }, ...tiles), ways);
  },
};
