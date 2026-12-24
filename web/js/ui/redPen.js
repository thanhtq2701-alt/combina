import { h, s, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';

/**
 * Bút đỏ của người chấm bài: khoanh nước sai đầu tiên, và cho điểm 10 khi không sai nước nào.
 * Nét vẽ tính bằng công thức (không ngẫu nhiên), nên lần nào cũng giống nhau.
 */

/** Đường cong mềm qua các điểm. @param {[number, number][]} pts */
const smooth = (pts) =>
  pts
    .map(([x, y], i) => {
      if (i === 0) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
      const [nx, ny] = pts[i + 1] ?? [x, y];
      return `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
    })
    .join('');

/** Vòng khoanh tay: đi quá một vòng, đầu và cuối nét không trùng nhau. @param {number} cx @param {number} cy @param {number} rx @param {number} ry */
function loop(cx, cy, rx, ry) {
  const N = 26;
  return smooth(
    Array.from({ length: N + 1 }, (_, i) => {
      const t = i / N;
      const a = -2.3 + t * (2 * Math.PI + 0.75);
      const k = 0.92 + 0.17 * t + 0.035 * Math.sin(2 * a + 0.6);
      return [cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)];
    }),
  );
}

/** Nét bút đỏ. pathLength = 1 để CSS vẽ dần nét từ đầu đến cuối. @param {string} d @param {number} [order] nét thứ mấy */
const stroke = (d, order = 0) => s('path', { d, class: 'pen', pathLength: 1, vars: { '--order': order } });

/** @type {IntersectionObserver | undefined} */
let eye;

/**
 * Nét bút trong khung này chỉ bắt đầu chạy khi khung đã vào tầm mắt, để người chơi kịp thấy máy khoanh:
 * trên điện thoại, phần kết luận thường nằm dưới mép màn hình.
 * @template {Element} E
 * @param {E} box @returns {E}
 */
export function writeWhenSeen(box) {
  eye ??= new IntersectionObserver(
    (entries) =>
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.classList.add('writing');
        eye?.unobserve(target);
      }),
    { threshold: 0.6 },
  );
  eye.observe(box);
  return box;
}

/** Vòng khoanh đỏ quanh một điểm, dùng bên trong một hình SVG. @param {number} cx @param {number} cy @param {number} [rx] @param {number} [ry] */
export const penCircle = (cx, cy, rx = 15, ry = 14) => stroke(loop(cx, cy, rx, ry));

/** Điểm 10 viết tay, kèm một dòng giải thích. @param {string} why */
export const topMark = (why) =>
  writeWhenSeen(
    h(
      'p',
      { class: 'top-mark' },
      svgBox(
        'svg',
        86,
        76,
        1,
        { class: 'mark', role: 'img', 'aria-label': tr('Điểm 10') },
        stroke('M13 24C20 20 26 14 30 7C29 22 27 37 24 53', 0),
        stroke(loop(55, 30, 14, 22), 1),
        stroke('M8 66C30 60 54 59 79 62', 2),
        stroke('M16 73C36 68 54 67 72 69', 3),
      ),
      h('span', {}, why),
    ),
  );
