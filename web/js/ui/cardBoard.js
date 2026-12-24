import { pairs, partner, usable } from '../games/cards.js';
import { clear, h } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, scroller } from './keys.js';
import { revealInside } from './motion.js';

/** @template S, M @typedef {import('./play.js').Board<S, M>} Board */
/** @typedef {import('../games/cards.js').CardState} CardState */
/** @typedef {import('../games/cards.js').CardMove} CardMove */

/**
 * Tình trạng của từng thẻ: held đang giữ, gone không còn trong ván, banned bị cấm,
 * free nhặt được, lone chưa bị cấm nhưng không còn thẻ liền kề để nhặt cùng.
 * @param {CardState} s
 */
function look(s) {
  const low = new Set(pairs(s));
  return {
    /** @param {number} x */
    state: (x) => (s.kept.includes(x) ? 'held' : s.dropped.includes(x) ? 'gone' : !usable(s, x) ? 'banned' : low.has(x) || low.has(x - 1) ? 'free' : 'lone'),
    /** Hai thẻ này nhặt cùng nhau được không? @param {number} x @param {number} y */
    together: (x, y) => Math.abs(x - y) === 1 && low.has(Math.min(x, y)),
  };
}

/** Trong nước m, thẻ x được giữ hay bị bỏ. @param {CardMove | undefined} m @param {number} x */
const role = (m, x) => (m?.keep === x ? 'keep' : m?.drop === x ? 'drop' : '');

/** Hai mươi thẻ của dải thứ k: một chục thẻ, rồi chục thẻ đối diện theo đúng thứ tự cột. @param {number} n @param {number} k */
const bandOf = (n, k) => Array.from({ length: 20 }, (_, i) => (i < 10 ? 10 * k + i + 1 : n - 10 * k - i + 10));

/** Một mẩu bàn thẻ để làm hình minh hoạ: các thẻ từ a đến b, và thẻ đối diện ngay bên dưới. @param {CardState} s @param {number} a @param {number} b */
export function cardPiece(s, a, b) {
  const { state } = look(s);
  const xs = Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const tiles = [...xs, ...xs.map((x) => s.n + 1 - x)].map((x) => h('span', { class: cls('tcard', state(x)) }, state(x) === 'gone' ? null : h('b', {}, x)));
  return h('div', { class: 'deck piece' }, h('div', { class: 'band', vars: { '--cols': xs.length } }, ...tiles));
}

/**
 * Bàn thẻ: mỗi chục thẻ nằm ngay trên chục thẻ đối diện nó, nên hai thẻ cùng cột có tổng n + 1.
 * Khung hẹp thì CSS dựng đứng từng dải để thẻ vẫn đủ to, hai thẻ đối diện khi đó nằm cạnh nhau.
 * Bấm thẻ muốn giữ, rồi bấm thẻ liền kề muốn bỏ.
 * @param {{ mates?: () => boolean }} [opt] mates: có hiện số của thẻ ghép đôi trên từng thẻ không
 * @returns {Board<CardState, CardMove>}
 */
export function cardBoard({ mates = () => false } = {}) {
  /** Bàn được vẽ lại sau mỗi nước, nên phải nhớ khung đang kéo ngang tới đâu. */
  let left = 0;
  return {
    wide: true,
    render(s, o) {
      const { n } = s;
      const { chosen, onMove, still } = o;
      const { state, together } = look(s);
      const last = o.last?.move;
      // Nước đã đi mà cũng là nước đúng thì chỉ đánh dấu một lần.
      const best = o.highlight?.some((m) => m.keep === chosen?.keep && m.drop === chosen.drop) ? undefined : o.highlight?.[0];
      let fresh = Boolean(o.fresh && last);
      /** Thẻ đang chọn để giữ, 0 nếu chưa chọn. */
      let picked = 0;

      /** @type {Map<number, HTMLElement>} */
      const tiles = new Map();
      const rows = h(
        'div',
        { class: 'bands', vars: { '--bands': n / 20 } },
        ...Array.from({ length: n / 20 }, (_, k) =>
          h(
            'div',
            { class: 'band' },
            ...bandOf(n, k).map((x, i) => {
              const place = { 'data-k': `c${x}`, 'data-r': 2 * k + Math.floor(i / 10), 'data-c': i % 10 };
              const el = onMove ? h('button', { type: 'button', tabindex: -1, onclick: () => press(x), ...place }) : h('span', {});
              tiles.set(x, el);
              return el;
            }),
          ),
        ),
      );
      const say = h('p', { class: 'deck-say', 'aria-live': 'polite' }, pairs(s).length ? null : tr('Không còn cặp nào nhặt được.'));

      /** @param {number} x */
      function label(x) {
        const st = state(x);
        const mate = mates() ? partner(n, x) : 0;
        if (x === picked) return tr('Thẻ {x}, sắp giữ', { x });
        if (picked && together(x, picked)) return tr('Bỏ thẻ {x}', { x });
        if (st === 'held') return tr('Thẻ {x}, đang giữ', { x });
        if (st === 'gone') return tr('Thẻ {x}, không còn trên bàn', { x });
        if (st === 'banned') return tr('Thẻ {x}, bị cấm', { x });
        if (st === 'lone') return tr('Thẻ {x}, không còn thẻ liền kề', { x });
        return mate ? tr('Thẻ {x}, ghép đôi với thẻ {y}', { x, y: mate }) : tr('Thẻ {x}', { x });
      }

      function paint() {
        for (const [x, el] of tiles) {
          const st = state(x);
          const asked = x === picked ? 'keep' : picked && together(x, picked) ? 'drop' : '';
          const [taken, good, just] = [role(chosen, x), role(best, x), role(last, x)];
          const part = asked || taken || good || just;
          const banned = fresh && last && x === n + 1 - last.keep;
          const mate = mates() && !still ? partner(n, x) : 0;
          el.className = cls('tcard', st, part, asked && 'on', taken && 'chosen', good && 'good', just && 'last', fresh && (just || banned) && 'arriving');
          const note = asked === 'drop' ? tr('bỏ?') : mate && !asked ? `→${mate}` : part === 'keep' ? tr('giữ') : part === 'drop' ? tr('bỏ') : '';
          clear(el, st === 'gone' && !just ? null : h('b', {}, x), still || !note || (st === 'gone' && !just) ? null : h('small', {}, note));
          if (onMove) {
            el.setAttribute('aria-label', label(x));
            el.setAttribute('aria-disabled', String(st !== 'free'));
          }
        }
        fresh = false;
      }

      /** Bấm một thẻ: chọn thẻ để giữ, bỏ thẻ liền kề, hoặc nghe giải thích vì sao thẻ này không dùng được. @param {number} x */
      function press(x) {
        const st = state(x);
        if (picked && together(x, picked)) return onMove?.({ keep: picked, drop: x });
        picked = st === 'free' && x !== picked ? x : 0;
        paint();
        clear(
          say,
          picked
            ? tr('Giữ {x}. Giờ bấm thẻ liền kề muốn bỏ.', { x })
            : st === 'banned'
              ? tr('Thẻ {x} bị cấm: {x} + {y} = {sum}, mà thẻ {y} đang có người giữ.', { x, y: n + 1 - x, sum: n + 1 })
              : st === 'lone'
                ? tr('Thẻ {x} không còn thẻ liền kề nào để nhặt cùng.', { x })
                : tr('Bấm thẻ bạn muốn giữ.'),
        );
      }

      paint();
      if (still) return h('div', { class: 'deck still', role: 'img', 'aria-label': tr('Các thẻ đang giữ: {list}', { list: s.kept.join(', ') || '–' }) }, rows);
      if (onMove) {
        clear(say, tr('Bấm thẻ bạn muốn giữ.'));
        // Dải dựng đứng thì hàng và cột trên màn hình đổi chỗ cho nhau.
        arrowKeys(rows, () => getComputedStyle(/** @type {Element} */ (rows.firstElementChild)).gridAutoFlow === 'column');
      }
      const frame = scroller(rows);
      frame.addEventListener('scroll', () => (left = frame.scrollLeft), { passive: true });
      // Chạy ngay sau khi bàn được gắn vào trang: về chỗ đang xem, rồi kéo tới nước vừa đi nếu nó nằm ngoài khung.
      queueMicrotask(() => {
        frame.scrollLeft = left;
        const moved = o.fresh && last && tiles.get(last.keep);
        if (moved) revealInside(frame, moved);
      });
      return h('div', { class: 'deck', role: 'group', 'aria-label': tr('Bàn thẻ') }, say, frame, h('p', { class: 'src' }, tr('Hai thẻ đối diện có tổng {sum}. Giữ thẻ này thì thẻ kia bị cấm.', { sum: n + 1 })));
    },
  };
}
