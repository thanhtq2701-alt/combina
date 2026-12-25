import { h, s, segmented, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { penCircle, writeWhenSeen } from './redPen.js';

/** Các phần chung của những bảng điền số: lưới ô, dãy nút chọn số, vòng khoanh của máy. */

/** Cạnh một ô. */
export const CELL = 72;

/**
 * Lưới n × n ô rời nhau, mỗi ô là một nút. Ô được đổi số và màu tại chỗ, không dựng lại, nên nét đang quét không bị đứt.
 * @param {number} n @param {{ name: string, edge?: number, extra?: Element[] }} opt name: lớp CSS; edge: lề phải và lề dưới; extra: các phần vẽ trên lưới
 */
export function numberGrid(n, { name, edge = 0, extra = [] }) {
  const size = n * CELL + edge;
  const svg = svgBox('svg', size, size, 1, { class: name, role: 'group', 'aria-label': tr('Bảng {rows}×{cols}', { rows: n, cols: n }) });
  for (let i = 0; i < n * n; i++) {
    const [r, c] = [Math.floor(i / n), i % n];
    svg.append(
      s(
        'g',
        { class: 'tcell', 'data-k': i, 'data-r': r, 'data-c': c, role: 'button', tabindex: -1 },
        s('rect', { x: c * CELL + 3, y: r * CELL + 3, width: CELL - 6, height: CELL - 6, rx: 9 }),
        s('text', { x: c * CELL + CELL / 2, y: r * CELL + CELL / 2 + 9 }),
      ),
    );
  }
  svg.append(...extra, s('g', { class: 'overlay' }));
  return svg;
}

/** Đường chia bảng thành các khối 2 × 2. @param {number} n @param {number} cell */
export const blockLines = (n, cell) => {
  const cuts = Array.from({ length: Math.ceil(n / 2) - 1 }, (_, k) => 2 * (k + 1) * cell);
  return s('path', { class: 'block-lines', d: cuts.map((x) => `M${x} 0v${n * cell}M0 ${x}h${n * cell}`).join('') });
};

/**
 * Dãy nút chọn số từ 1 đến top; mỗi nút có thanh đếm (.bar) và một dòng nhỏ (small) để nơi dùng tự ghi.
 * @param {number} top @param {number} pen số đang chọn @param {(x: number) => void} onPick @param {number} cols số nút một hàng khi khung hẹp
 */
export function numberScale(top, pen, onPick, cols) {
  const numbers = Array.from({ length: top }, (_, k) => String(k + 1));
  const scale = segmented(numbers.map((x) => /** @type {[string, string]} */ ([x, ''])), String(pen), (v) => onPick(Number(v)), tr('Số đang điền'));
  scale.className = 'scale';
  scale.style.setProperty('--cols', String(cols));
  scale.querySelectorAll('button').forEach((b, k) => b.append(h('b', {}, numbers[k]), h('span', { class: 'track' }, h('span', { class: 'bar' })), h('small', {})));
  return scale;
}

/**
 * Vẽ lại lớp trên cùng: các nét của nơi dùng, rồi vòng khoanh quanh ô circled (-1 là không khoanh).
 * Vòng có nét lót màu giấy ở dưới để vẫn rõ trên ô đậm.
 * @param {SVGElement} svg @param {number} n @param {number} circled @param {Element[]} [under]
 */
export function drawOverlay(svg, n, circled, under = []) {
  const rings =
    circled < 0
      ? []
      : [true, false].map((halo) => {
          const line = penCircle((circled % n) * CELL + CELL / 2, Math.floor(circled / n) * CELL + CELL / 2, 29, 27);
          line.classList.toggle('halo', halo);
          return line;
        });
  svg.querySelector('.overlay')?.replaceChildren(...under, ...rings);
  if (rings.length && svg.parentElement) writeWhenSeen(svg.parentElement);
}
