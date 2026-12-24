import { h, s, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { holders } from '../core/review.js';
import { cls } from './boards.js';
import { scroller } from './keys.js';
import { penCircle, writeWhenSeen } from './redPen.js';

/** @typedef {import('../core/game.js').Player} Player */

const STEP = 36;
const LEFT = 16;
const LANES = [24, 84];
const HEIGHT = 128;

/**
 * Đường thế thắng: ở phía ai thì người đó đang nắm thế thắng. Đường chỉ đổi bên ở những nước sai,
 * và nước sai đầu tiên được khoanh đỏ. Danh sách nước đi bên dưới là bản chữ của cùng dữ liệu này.
 * @param {import('../core/review.js').Analysis<any, any>} a
 * @param {{ names: [string, string], circled: number[], describe: (i: number) => string, onPick?: (i: number) => void }} o
 */
export function advantageView(a, o) {
  const side = holders(a);
  const n = a.plies.length;
  const x = (/** @type {number} */ i) => LEFT + i * STEP;
  const y = (/** @type {number} */ i) => LANES[side[i]];
  const width = x(n) + 74;
  const svg = svgBox('svg', width, HEIGHT, 1, {
    class: 'advantage',
    role: 'img',
    'aria-label': tr('Người nắm thế thắng qua từng nước: {list}', { list: side.map((p, i) => `${i}. ${o.names[p]}`).join(', ') }),
  });
  for (const lane of LANES) svg.append(s('line', { x1: 0, x2: width, y1: lane, y2: lane, class: 'lane' }));
  const cols = a.plies.map((_, i) => s('rect', { x: x(i + 1) - STEP / 2, y: 0, width: STEP, height: HEIGHT, rx: 8, class: 'col' }));
  svg.append(...cols);
  svg.append(s('path', { class: 'holds', d: side.map((_, i) => `${i ? 'L' : 'M'}${x(i)} ${y(i)}`).join('') }));
  // Đoạn đổi bên vẽ trước, để các chấm tròn nằm trên.
  a.plies.forEach((p, i) => {
    if (p.mark === 'sai') svg.append(s('path', { class: 'slip', d: `M${x(i)} ${y(i)}L${x(i + 1)} ${y(i + 1)}` }));
  });
  a.plies.forEach((p, i) => {
    const wrong = p.mark === 'sai';
    const every = n <= 14 || (i + 1) % 5 === 0 || o.circled.includes(i);
    svg.append(s('circle', { cx: x(i + 1), cy: y(i + 1), r: 5.5, class: cls('dot', wrong && 'wrong') }));
    if (every) svg.append(s('text', { x: x(i + 1), y: HEIGHT - 8, class: cls('tick', o.circled.includes(i) && 'wrong') }, i + 1));
  });
  svg.append(s('circle', { cx: x(0), cy: y(0), r: 3.5, class: 'dot from' }));
  svg.append(s('text', { x: x(n) + 14, y: y(n) + 5, class: 'end' }, tr('thắng')));
  for (const i of o.circled) svg.append(penCircle(x(i + 1), y(i + 1), 16, 15));
  // Vùng bấm phủ cả cột, to hơn hẳn chấm tròn.
  a.plies.forEach((_, i) => {
    const hit = s('rect', { x: x(i + 1) - STEP / 2, y: 0, width: STEP, height: HEIGHT, class: 'touch' }, s('title', {}, o.describe(i)));
    if (o.onPick) {
      const pick = o.onPick;
      hit.classList.add('hit');
      hit.addEventListener('click', () => pick(i));
    }
    svg.append(hit);
  });
  const view = scroller(svg);
  /** Ván dài hơn khung thì cuộn ngang tới nước đang xem; đợi một nhịp vì lúc này hình có thể chưa nằm trong trang. @param {number} i */
  const reveal = (i) => requestAnimationFrame(() => (view.scrollLeft = x(i + 1) - view.clientWidth / 2));
  if (o.circled.length) reveal(o.circled[0]);
  const el = h(
    'figure',
    { class: 'advantage-box' },
    h('figcaption', {}, tr('Ai đang nắm thế thắng?')),
    h('div', { class: 'advantage-plot' }, h('div', { class: 'lane-names', 'aria-hidden': 'true' }, h('span', {}, o.names[0]), h('span', {}, o.names[1])), view),
    h('p', { class: 'src' }, tr('Đường này ở phía ai thì người đó đang nắm thế thắng. Nó chỉ đổi bên khi có người đi sai.')),
  );
  /** @param {number} i */
  const select = (i) => {
    cols.forEach((c, j) => c.classList.toggle('sel', i === j));
    reveal(i);
  };
  return { el: writeWhenSeen(el), select };
}
