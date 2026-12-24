import { h, s, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';

const H = 170;
const PAD = { left: 48, right: 14, top: 26, bottom: 24 };

/**
 * Tổng cả bảng leo dần sau từng bước, và trần mà nó không thể vượt.
 * Dãy số bằng chữ nằm ngay bên dưới hình, nên hình không phải là chỗ duy nhất để đọc số.
 * @param {number[]} totals tổng lúc đầu và sau từng bước @param {number} top trần @param {(x: number) => string} show
 * @param {number} room bề rộng còn trống (px): vẽ vừa khít thì chữ không bị thu nhỏ trên điện thoại
 */
export function climbChart(totals, top, show, room) {
  const W = Math.min(560, Math.max(260, room));
  const low = Math.min(...totals);
  const x = (/** @type {number} */ i) => PAD.left + ((W - PAD.left - PAD.right) * i) / Math.max(totals.length - 1, 1);
  const y = (/** @type {number} */ v) => PAD.top + ((H - PAD.top - PAD.bottom) * (top - v)) / Math.max(top - low, 1);
  const last = totals.length - 1;
  const svg = svgBox('svg', W, H, 1, { class: 'climb', role: 'img', 'aria-label': tr('Tổng cả bảng qua từng bước: {list}. Trần: {max}.', { list: totals.map(show).join(', '), max: top }) });
  svg.append(
    s('line', { x1: PAD.left, x2: W - PAD.right, y1: H - PAD.bottom, y2: H - PAD.bottom, class: 'axis' }),
    s('line', { x1: PAD.left, x2: W - PAD.right, y1: y(top), y2: y(top), class: 'top' }),
    s('text', { x: PAD.left, y: y(top) - 8, class: 'name' }, tr('Trần: {max}', { max: top })),
    s('text', { x: PAD.left - 8, y: y(totals[0]) + 4, class: 'tick' }, show(totals[0])),
    s('path', { class: 'line', d: totals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('') }),
    ...totals.map((v, i) => s('circle', { cx: x(i), cy: y(v), r: i === last ? 5.5 : 4, class: 'dot' }, s('title', {}, tr('Bước {i}: tổng {s}', { i, s: show(v) })))),
  );
  if (last) svg.append(s('text', { x: x(last), y: y(totals[last]) + 22, class: 'end' }, show(totals[last])));
  return h('figure', { class: 'climb-box' }, h('figcaption', {}, tr('Tổng cả bảng sau từng bước')), svg);
}
